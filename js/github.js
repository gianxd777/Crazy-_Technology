// Nombres de los locales (aparecen al conectar cada dispositivo y en los reportes). Cámbialos aquí si hace falta.
const CT_LOCALES = ["Local 1", "Local 2"];

// Conexión con GitHub para admin.html y venta.html.
// - Repositorio público (la web): catalogo.json (datos fijos), stock.json (precio, oferta, stock, estado), img/ (fotos).
// - Repositorio privado (ventas): ventas/AAAA-MM-DD.json (un archivo por día).
// El token se guarda SOLO en este navegador (localStorage). Nunca va escrito en el código.
const CTGH = (() => {
  const CFG_KEY = "ct_cfg_v1";
  const PENDING_KEY = "ct_pending_sales_v1";
  const API = "https://api.github.com";

  // ---------- utilidades ----------
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pad = (n) => String(n).padStart(2, "0");
  const localDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const localTime = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
  const money = (n) => `S/ ${(Number(n) || 0).toFixed(2)}`;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const newId = (prefix) => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function b64encodeUtf8(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function b64decodeUtf8(b64) {
    const bin = atob(String(b64).replace(/\s/g, ""));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  // ---------- configuración del dispositivo ----------
  function detect() {
    const m = location.hostname.match(/^([^.]+)\.github\.io$/i);
    if (!m) return { owner: "", repo: "" };
    const seg = location.pathname.split("/").filter(Boolean)[0];
    const repo = seg && !/\.html?$/i.test(seg) ? seg : location.hostname;
    return { owner: m[1], repo };
  }
  function getConfig() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(CFG_KEY) || "{}"); } catch (e) {}
    const d = detect();
    return {
      owner: saved.owner || d.owner,
      repo: saved.repo || d.repo,
      salesRepo: saved.salesRepo || "crazy-technology-ventas",
      token: saved.token || "",
      local: saved.local || "",
      seller: saved.seller || ""
    };
  }
  function saveConfig(cfg) { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); }
  function clearToken() {
    const c = getConfig(); c.token = ""; saveConfig(c);
  }
  const isConfigured = () => { const c = getConfig(); return !!(c.token && c.owner && c.repo && c.salesRepo); };

  // ---------- API ----------
  async function gh(method, path, body) {
    const cfg = getConfig();
    const sep = path.includes("?") ? "&" : "?";
    const url = API + path + (method === "GET" ? `${sep}_=${Date.now()}` : "");
    const res = await fetch(url, {
      method,
      cache: "no-store",
      headers: Object.assign(
        { Accept: "application/vnd.github+json", Authorization: `Bearer ${cfg.token}` },
        body ? { "Content-Type": "application/json" } : {}
      ),
      body: body ? JSON.stringify(body) : undefined
    });
    let json = null;
    try { json = await res.json(); } catch (e) {}
    if (!res.ok) {
      let msg = (json && json.message) || `HTTP ${res.status}`;
      if (res.status === 401) msg = "Token inválido o vencido.";
      if (res.status === 403 && /rate limit/i.test(msg)) msg = "GitHub pidió esperar un momento (límite de consultas). Reintenta en un minuto.";
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    return json;
  }

  const filePath = (repo, path) => `/repos/${getConfig().owner}/${repo}/contents/${path.split("/").map(encodeURIComponent).join("/")}`;

  // Devuelve { data, sha } o null si no existe
  async function getFile(repo, path) {
    try {
      const j = await gh("GET", filePath(repo, path));
      if (Array.isArray(j) || !j.content) throw new Error(`No se pudo leer ${path}`);
      return { data: JSON.parse(b64decodeUtf8(j.content)), sha: j.sha };
    } catch (e) {
      if (e.status === 404) return null;
      throw e;
    }
  }

  async function putJson(repo, path, obj, sha, message) {
    const body = { message: message || `Actualiza ${path}`, content: b64encodeUtf8(JSON.stringify(obj, null, 1)) };
    if (sha) body.sha = sha;
    return gh("PUT", filePath(repo, path), body);
  }

  // Lee, modifica y guarda un JSON. Si otra persona lo cambió al mismo tiempo (conflicto),
  // vuelve a leer la versión más reciente y aplica el cambio de nuevo. Así los descuentos de stock no se pisan.
  // mutate(data) puede: devolver un objeto nuevo, devolver undefined (se guarda 'data' modificado) o devolver null (no guardar).
  async function updateJson(repo, path, mutate, opts = {}) {
    for (let i = 0; i < 8; i++) {
      const cur = await getFile(repo, path);
      let data = cur ? cur.data : opts.createWith ? opts.createWith() : null;
      if (data == null) throw new Error(`No existe ${path} en el repositorio.`);
      let next = await mutate(data, !!cur);
      if (next === null) return { data, written: false };
      if (next === undefined) next = data;
      try {
        await putJson(repo, path, next, cur ? cur.sha : undefined, opts.message);
        return { data: next, written: true };
      } catch (e) {
        if (e.status === 409 || e.status === 422) { await sleep(300 + Math.random() * 600 * (i + 1)); continue; }
        throw e;
      }
    }
    throw new Error("GitHub está ocupado con otros cambios. Intenta de nuevo.");
  }

  // Sube un archivo binario (foto). base64 sin el prefijo "data:...".
  async function putBinary(repo, path, base64, message) {
    for (let i = 0; i < 5; i++) {
      let sha;
      try { sha = (await gh("GET", filePath(repo, path))).sha; } catch (e) { if (e.status !== 404) throw e; }
      try {
        await gh("PUT", filePath(repo, path), { message: message || `Foto ${path}`, content: base64, ...(sha ? { sha } : {}) });
        return;
      } catch (e) {
        if (e.status === 409 || e.status === 422) { await sleep(300 + Math.random() * 500 * (i + 1)); continue; }
        throw e;
      }
    }
    throw new Error("No se pudo subir la foto.");
  }

  // ---------- verificación de la conexión ----------
  async function verify(cfg) {
    const prev = localStorage.getItem(CFG_KEY);
    saveConfig(cfg);
    try {
      const user = await gh("GET", "/user");
      let pub, priv;
      try { pub = await gh("GET", `/repos/${cfg.owner}/${cfg.repo}`); }
      catch (e) { throw new Error(e.status === 404 ? `El token no ve el repositorio público "${cfg.owner}/${cfg.repo}". Revisa el nombre o los permisos del token.` : e.message); }
      try { priv = await gh("GET", `/repos/${cfg.owner}/${cfg.salesRepo}`); }
      catch (e) { throw new Error(e.status === 404 ? `El token no ve el repositorio de ventas "${cfg.owner}/${cfg.salesRepo}". Créalo (privado) o revisa los permisos del token.` : e.message); }
      if (pub.permissions && pub.permissions.push === false) throw new Error("El token no tiene permiso de escritura (Contents: Read and write) en el repositorio público.");
      if (priv.permissions && priv.permissions.push === false) throw new Error("El token no tiene permiso de escritura (Contents: Read and write) en el repositorio de ventas.");
      if (!priv.private) throw new Error(`El repositorio "${cfg.salesRepo}" es PÚBLICO. Ponlo en privado antes de seguir: cualquiera vería tus ventas.`);
      return { login: user.login };
    } catch (e) {
      if (prev === null) localStorage.removeItem(CFG_KEY); else localStorage.setItem(CFG_KEY, prev);
      throw e;
    }
  }

  // ---------- catálogo + stock ----------
  const PUB = () => getConfig().repo;
  const SALES = () => getConfig().salesRepo;

  async function loadProducts() {
    const [c, s] = await Promise.all([getFile(PUB(), "catalogo.json"), getFile(PUB(), "stock.json")]);
    const items = (s && s.data && s.data.items) || {};
    const products = ((c && c.data && c.data.products) || []).map((p) => {
      const st = items[p.id] || { price: 0, offerPrice: null, stock: 0, status: "agotado" };
      return Object.assign({}, p, st);
    });
    return { products, stockUpdatedAt: s && s.data && s.data.updatedAt };
  }

  const emptyStock = () => ({ updatedAt: new Date().toISOString(), items: {} });
  const emptyCatalog = () => ({ store: "Crazy Technology", type: "PUBLIC_CATALOG", version: "2.0", updatedAt: new Date().toISOString(), products: [] });

  // ---------- ventas ----------
  async function loadSales(date) {
    const f = await getFile(SALES(), `ventas/${date}.json`);
    return (f && f.data && f.data.sales) || [];
  }

  async function appendSale(ticket) {
    await updateJson(SALES(), `ventas/${ticket.date}.json`, (d) => {
      d.sales = d.sales || [];
      if (d.sales.some((t) => t.id === ticket.id)) return null; // ya estaba guardada
      d.sales.push(ticket);
    }, { createWith: () => ({ date: ticket.date, sales: [] }), message: `Venta ${ticket.id} (${ticket.channel})` });
  }

  const readPending = () => { try { return JSON.parse(localStorage.getItem(PENDING_KEY) || "[]"); } catch (e) { return []; } };
  const writePending = (list) => localStorage.setItem(PENDING_KEY, JSON.stringify(list));
  const pendingCount = () => readPending().length;

  async function flushPending() {
    const list = readPending();
    let left = [];
    for (const t of list) {
      try { await appendSale(t); } catch (e) { left.push(t); }
    }
    writePending(left);
    return { sent: list.length - left.length, left: left.length };
  }

  // lines: [{ productId, sku, name, qty, listPrice, priceUnit }]
  // 1) descuenta el stock en stock.json (con la versión más reciente, nunca deja negativos)
  // 2) guarda el ticket en el repositorio privado (si falla, queda en cola en este dispositivo y se reintenta)
  // Opciones: date (AAAA-MM-DD, por defecto hoy), deductStock (por defecto true)
  async function sell({ lines, channel, local, seller, ref, note, date, deductStock }) {
    if (!lines.length) throw new Error("No hay productos en la venta.");
    const now = new Date();
    const ticket = {
      id: newId("t_"),
      ts: now.toISOString(),
      date: date || localDate(now),
      time: localTime(now),
      channel,
      local: local || "",
      seller: seller || "",
      ref: ref || "",
      note: note || "",
      lines: lines.map((l) => ({
        productId: l.productId, sku: l.sku, name: l.name,
        qty: Number(l.qty), listPrice: round2(l.listPrice), priceUnit: round2(l.priceUnit),
        ...(l.costUnit !== undefined ? { costUnit: round2(l.costUnit) } : {})
      })),
      status: "ok"
    };
    ticket.total = round2(ticket.lines.reduce((a, l) => a + l.qty * l.priceUnit, 0));

    if (deductStock !== false) await updateJson(PUB(), "stock.json", (st) => {
      const short = [];
      const need = {};
      ticket.lines.forEach((l) => { need[l.productId] = (need[l.productId] || 0) + l.qty; });
      for (const [id, qty] of Object.entries(need)) {
        const it = st.items && st.items[id];
        const have = it ? Number(it.stock) || 0 : 0;
        if (have < qty) short.push({ productId: id, name: (ticket.lines.find((l) => l.productId === id) || {}).name, requested: qty, available: have });
      }
      if (short.length) { const e = new Error("Stock insuficiente"); e.code = "STOCK"; e.shortages = short; throw e; }
      for (const [id, qty] of Object.entries(need)) {
        const it = st.items[id];
        it.stock = Number(it.stock) - qty;
        if (it.stock <= 0) { it.stock = 0; if (it.status === "activo") it.status = "agotado"; }
      }
      st.updatedAt = new Date().toISOString();
    }, { createWith: emptyStock, message: `Stock: venta ${ticket.id}` });

    let pending = false;
    try { await appendSale(ticket); }
    catch (e) { const list = readPending(); list.push(ticket); writePending(list); pending = true; }
    return { ticket, pending };
  }

  // Anula un ticket (solo admin). Marca el ticket y, si se pide, devuelve las unidades al stock.
  async function annulTicket(date, ticketId, restoreStock) {
    let target = null;
    await updateJson(SALES(), `ventas/${date}.json`, (d) => {
      const t = (d.sales || []).find((x) => x.id === ticketId);
      if (!t) throw new Error("No se encontró la venta.");
      if (t.status === "anulada") return null;
      t.status = "anulada";
      t.annulledAt = new Date().toISOString();
      target = t;
    }, { message: `Anula venta ${ticketId}` });
    if (target && restoreStock) {
      await updateJson(PUB(), "stock.json", (st) => {
        target.lines.forEach((l) => {
          const it = st.items && st.items[l.productId];
          if (!it) return;
          it.stock = (Number(it.stock) || 0) + Number(l.qty);
          if (it.stock > 0 && it.status === "agotado") it.status = "activo";
        });
        st.updatedAt = new Date().toISOString();
      }, { message: `Stock: anulación ${ticketId}` });
    }
    return target;
  }

  return {
    getConfig, saveConfig, clearToken, isConfigured, verify,
    getFile, putJson, updateJson, putBinary,
    loadProducts, loadSales, sell, annulTicket, flushPending, pendingCount,
    emptyStock, emptyCatalog,
    localDate, localTime, round2, money, esc, newId, sleep
  };
})();
