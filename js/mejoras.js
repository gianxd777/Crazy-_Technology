// Mejoras de la tienda: tema claro/oscuro, navegación con historial, filtros móviles,
// notificación superior, "Seguir comprando", servicio técnico con imágenes y sedes con mapa.
// Se carga DESPUÉS de core.js, store.js e ilustraciones.js y reemplaza las funciones que cambian.

// =====================================================================
// 0. DATOS EDITABLES DE LAS SEDES
// =====================================================================
const STORE_PHONE = "933088912";
const STORE_PHONE_LABEL = "933 088 912";
const STORE_HOURS = "Lunes a sábado · 9:00 a. m. – 8:00 p. m.";
const MAP_CITY = "Huancayo, Perú";   // <- cambia la ciudad si no es esta

const SEDES = [
  {
    id: "principal",
    nombre: "Sede principal",
    etiqueta: "Principal",
    lugar: "Cooperativa Santa Isabel",
    direccion: "",                                  // opcional: calle y número exactos
    mapQuery: `Cooperativa Santa Isabel, ${MAP_CITY}` // si pones la dirección exacta aquí, el mapa será más preciso
  },
  {
    id: "real",
    nombre: "Segunda sede",
    etiqueta: "Sede 2",
    lugar: "Real y Mariátegui",
    direccion: "",
    mapQuery: `Real y Mariátegui, ${MAP_CITY}`
  }
];


// =====================================================================
// 1. UTILIDADES
// =====================================================================
const $id = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function safeStorage(fn) { try { return fn(); } catch (e) { return null; } }


// =====================================================================
// 2. TEMA OSCURO / CLARO
// =====================================================================
function applyTheme(theme) {
  const light = theme === "light";
  document.documentElement.classList.toggle("light", light);
  document.documentElement.classList.toggle("dark", !light);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", light ? "#f4f4f5" : "#080808");
  document.querySelectorAll(".theme-toggle").forEach((b) => {
    b.setAttribute("aria-label", light ? "Cambiar a modo oscuro" : "Cambiar a modo claro");
    b.setAttribute("title", light ? "Modo oscuro" : "Modo claro");
  });
}

function toggleTheme() {
  const next = document.documentElement.classList.contains("light") ? "dark" : "light";
  document.documentElement.classList.add("theme-anim");
  applyTheme(next);
  safeStorage(() => localStorage.setItem("ct_theme", next));
  setTimeout(() => document.documentElement.classList.remove("theme-anim"), 350);
}


// =====================================================================
// 3. NOTIFICACIÓN ARRIBA AL CENTRO (reemplaza a showToast de core.js en la tienda)
// =====================================================================
let _toastTimer = null;

function dismissToast(el) {
  if (!el || el.classList.contains("leaving")) return;
  el.classList.add("leaving");
  setTimeout(() => el.remove(), 200);
}

function showToast(message, type = "success", opts = {}) {
  const container = $id("toast-container");
  if (!container) return;
  const header = $id("store-header");
  container.style.top = ((header ? header.getBoundingClientRect().bottom : 68) + 8) + "px";

  clearTimeout(_toastTimer);
  container.innerHTML = ""; // una sola notificación a la vez: la nueva reemplaza a la anterior

  const isError = type === "error";
  const el = document.createElement("div");
  el.className = "toast-item relative overflow-hidden rounded-2xl border shadow-2xl backdrop-blur " +
    (isError ? "bg-red-950/95 border-red-500/50 text-red-100" : "bg-ct-card/95 border-ct-lime/70 text-white");

  const thumb = opts.img
    ? `<div class="w-11 h-11 rounded-xl bg-ct-black border border-ct-border overflow-hidden shrink-0"><img src="${opts.img}" alt="" class="w-full h-full object-contain p-0.5" /></div>`
    : `<div class="w-9 h-9 rounded-full ${isError ? "bg-red-500/20" : "bg-ct-lime/20"} flex items-center justify-center shrink-0"><i class="fa-solid ${isError ? "fa-circle-exclamation text-red-400" : "fa-circle-check text-ct-lime"}"></i></div>`;

  el.innerHTML = `
    <div class="flex items-center gap-3 p-3">
      ${thumb}
      <div class="min-w-0 flex-1">
        ${opts.title ? `<p class="text-[13px] font-bold leading-tight">${isError ? "" : `<i class="fa-solid fa-circle-check text-ct-lime mr-1.5"></i>`}${esc(opts.title)}</p>` : ""}
        <p class="text-xs ${opts.title ? "text-zinc-400 mt-0.5" : "font-semibold"} line-clamp-2">${esc(message)}</p>
      </div>
      ${opts.action ? `<button type="button" class="toast-action shrink-0 px-3 py-1.5 rounded-lg bg-ct-lime text-black text-[11px] font-bold whitespace-nowrap">${esc(opts.action.label)}</button>` : ""}
    </div>
    <div class="toast-bar absolute left-0 bottom-0 h-0.5 w-full ${isError ? "bg-red-400" : "bg-ct-lime"}" style="animation-duration:${isError ? 3.5 : 2.5}s"></div>`;

  el.addEventListener("click", () => dismissToast(el));
  const actionBtn = el.querySelector(".toast-action");
  if (actionBtn) actionBtn.addEventListener("click", (e) => { e.stopPropagation(); dismissToast(el); opts.action.fn(); });

  container.appendChild(el);
  _toastTimer = setTimeout(() => dismissToast(el), isError ? 3500 : 2500);
}


// =====================================================================
// 4. NAVEGACIÓN CON HISTORIAL (botón atrás, gestos, enlaces compartibles)
//    Las direcciones usan #/ para funcionar en GitHub Pages sin errores 404.
// =====================================================================
const KNOWN_VIEWS = ["inicio", "catalogo", "ofertas", "carrito", "servicio-tecnico", "nosotros", "terminos", "libro-reclamaciones"];
const SHOP_KEY = "ct_last_shop";
let _urlSync = false;      // se activa cuando la tienda terminó de cargar
let _activeGroup = "";     // grupo de categorías activo (viene de "Ver grupo")
let _currentView = "inicio";

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [path, qs = ""] = raw.split("?");
  return { path: decodeURIComponent(path || "inicio"), params: new URLSearchParams(qs) };
}

function buildHash(path, params) {
  const qs = params && params.toString() ? "?" + params.toString() : "";
  return "#/" + path + qs;
}

function saveScroll() {
  history.replaceState({ ...(history.state || {}), y: window.scrollY }, "", location.href);
}

function go(path, params) {
  const hash = buildHash(path, params instanceof URLSearchParams ? params : new URLSearchParams(params || {}));
  if (location.hash === hash) { renderRoute(); return; }
  saveScroll();
  history.pushState({ y: 0 }, "", hash);
  renderRoute();
}

function goReplace(path, params) {
  history.replaceState({ y: 0 }, "", buildHash(path, params));
  renderRoute();
}

function showView(name) {
  document.querySelectorAll(".view-section").forEach((s) => s.classList.add("hidden"));
  _currentView = name;
  if (name === "ofertas" || name === "catalogo") {
    currentCatalogMode = name === "ofertas" ? "offers" : "all";
    $id("view-catalogo").classList.remove("hidden");
    $id("catalog-page-title").textContent = name === "ofertas" ? "Ofertas Destacadas" : "Catálogo de Productos";
    const grp = CATALOG_GROUPS.find((g) => g.group === _activeGroup);
    $id("catalog-page-subtitle").textContent = name === "ofertas"
      ? "Productos con precio promocional vigente en Soles (S/)"
      : grp ? `Grupo: ${grp.group} (${grp.categories.length} categorías)` : "Explora las 40 categorías organizadas en 9 grupos tecnológicos";
  } else {
    const target = $id(`view-${name}`);
    if (target) target.classList.remove("hidden");
  }
}

function setSelectValue(id, value, fallback) {
  const el = $id(id);
  el.value = value;
  if (el.value !== value) el.value = fallback;   // si la opción no existe, vuelve al valor por defecto
}

function applyParamsToFilters(params, isOffers) {
  _activeGroup = CATALOG_GROUPS.some((g) => g.group === params.get("grupo")) ? params.get("grupo") : "";
  $id("filter-search").value = params.get("q") || "";
  $id("m-search").value = params.get("q") || "";
  setSelectValue("filter-category", params.get("cat") || "Todas", "Todas");
  setSelectValue("filter-brand", params.get("marca") || "Todas", "Todas");
  $id("filter-min-price").value = params.get("min") || "";
  $id("filter-max-price").value = params.get("max") || "";
  setSelectValue("filter-availability", isOffers ? "offer" : (params.get("disp") || "all"), "all");
  setSelectValue("filter-sort", params.get("orden") || "newest", "newest");
  $id("m-sort").value = $id("filter-sort").value;
}

function filtersToParams() {
  const p = new URLSearchParams();
  const v = (id) => $id(id).value;
  if (v("filter-search").trim()) p.set("q", v("filter-search").trim());
  if (_activeGroup) p.set("grupo", _activeGroup);
  if (v("filter-category") !== "Todas") p.set("cat", v("filter-category"));
  if (v("filter-brand") !== "Todas") p.set("marca", v("filter-brand"));
  if (v("filter-min-price")) p.set("min", v("filter-min-price"));
  if (v("filter-max-price")) p.set("max", v("filter-max-price"));
  if (_currentView !== "ofertas" && v("filter-availability") !== "all") p.set("disp", v("filter-availability"));
  if (v("filter-sort") !== "newest") p.set("orden", v("filter-sort"));
  return p;
}

// Cambiar un filtro NO crea una entrada nueva en el historial: solo actualiza la dirección
function syncUrlReplace() {
  if (!_urlSync || (_currentView !== "catalogo" && _currentView !== "ofertas")) return;
  history.replaceState({ ...(history.state || {}), y: window.scrollY }, "", buildHash(_currentView, filtersToParams()));
}

function rememberShop() {
  safeStorage(() => sessionStorage.setItem(SHOP_KEY, location.hash));
}

function seguirComprando() {
  const saved = safeStorage(() => sessionStorage.getItem(SHOP_KEY)) || "#/catalogo";
  const [path, qs = ""] = saved.replace(/^#\//, "").split("?");
  go(KNOWN_VIEWS.includes(path) ? path : "catalogo", new URLSearchParams(qs));
}

function hideProductModal() {
  const m = $id("product-detail-modal");
  m.classList.add("hidden");
  m.classList.remove("flex");
}

function renderRoute(opts = {}) {
  const { path, params } = parseHash();
  const [view, arg] = path.split("/");

  closeFilterSheet();

  if (view === "producto") {
    if (!document.querySelector(".view-section:not(.hidden)")) showView("inicio");
    if (productsCache.some((p) => p.id === arg)) openProductDetail(arg, true);
    return;
  }
  hideProductModal();

  const v = KNOWN_VIEWS.includes(view) ? view : "inicio";
  if (v === "catalogo" || v === "ofertas") applyParamsToFilters(params, v === "ofertas");
  showView(v);
  if (v === "catalogo" || v === "ofertas") { applyCatalogFilters(true); rememberShop(); }
  if (v === "carrito") renderCartView();

  if (!opts.keepScroll) window.scrollTo(0, typeof opts.y === "number" ? opts.y : 0);
}

// Reemplazos de las funciones de navegación de store.js
navigateTo = function (viewName) { go(KNOWN_VIEWS.includes(viewName) ? viewName : "inicio"); };
filterByCategory = function (cat) { go("catalogo", { cat }); };
filterByGroup = function (group) { go("catalogo", { grupo: group }); };
executeSearchPage = function () {
  const val = $id("header-search-input").value.trim();
  $id("live-search-dropdown").classList.add("hidden");
  go("catalogo", val ? { q: val } : {});
};

// Detalle de producto: abre con su propia dirección (#/producto/ID) y atrás lo cierra
const _openProductDetailOriginal = openProductDetail;
openProductDetail = function (id, fromRoute) {
  _openProductDetailOriginal(id);
  if (!fromRoute) {
    saveScroll();
    history.pushState({ y: 0 }, "", "#/producto/" + encodeURIComponent(id));
  }
};
// Si el cliente cierra el detalle con la X o al agregar, se vuelve un paso atrás en el historial
new MutationObserver(() => {
  if ($id("product-detail-modal").classList.contains("hidden") && parseHash().path.startsWith("producto")) history.back();
}).observe($id("product-detail-modal"), { attributes: true, attributeFilter: ["class"] });

window.addEventListener("popstate", (e) => renderRoute({ y: e.state && e.state.y }));
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!$id("product-detail-modal").classList.contains("hidden")) hideProductModal();
  else closeFilterSheet();
});


// =====================================================================
// 5. FILTROS: PANEL INFERIOR EN MÓVIL, ETIQUETAS ACTIVAS Y RESULTADOS
// =====================================================================
function openFilterSheet() {
  $id("filter-panel").classList.add("open");
  const bd = $id("filter-backdrop");
  bd.classList.remove("hidden");
  requestAnimationFrame(() => bd.classList.add("open"));
  document.body.style.overflow = "hidden";
  const btn = $id("btn-open-filters");
  if (btn) btn.setAttribute("aria-expanded", "true");
}

function closeFilterSheet() {
  const panel = $id("filter-panel");
  if (!panel || !panel.classList.contains("open")) return;
  panel.classList.remove("open");
  const bd = $id("filter-backdrop");
  bd.classList.remove("open");
  setTimeout(() => bd.classList.add("hidden"), 250);
  document.body.style.overflow = "";
  const btn = $id("btn-open-filters");
  if (btn) btn.setAttribute("aria-expanded", "false");
}

let _filterTimer = null;
function debouncedFilters() {            // evita redibujar el catálogo en cada letra
  clearTimeout(_filterTimer);
  _filterTimer = setTimeout(() => applyCatalogFilters(), 180);
}

function syncMobileSearch(value) {
  $id("filter-search").value = value;
  debouncedFilters();
}

function syncMobileSort(value) {
  $id("filter-sort").value = value;
  applyCatalogFilters();
}

function getActiveFilters() {
  const list = [];
  const v = (id) => $id(id).value;
  if (_activeGroup) list.push({ key: "grupo", label: `Grupo: ${_activeGroup}` });
  if (v("filter-category") !== "Todas") list.push({ key: "cat", label: v("filter-category") });
  if (v("filter-brand") !== "Todas") list.push({ key: "marca", label: v("filter-brand") });
  const min = v("filter-min-price"), max = v("filter-max-price");
  if (min || max) list.push({ key: "precio", label: `S/ ${min || "0"} – ${max ? max : "más"}` });
  if (_currentView !== "ofertas" && v("filter-availability") !== "all") {
    const sel = $id("filter-availability");
    list.push({ key: "disp", label: sel.options[sel.selectedIndex].text });
  }
  return list;
}

function clearFilter(key) {
  if (key === "grupo") _activeGroup = "";
  if (key === "cat") $id("filter-category").value = "Todas";
  if (key === "marca") $id("filter-brand").value = "Todas";
  if (key === "precio") { $id("filter-min-price").value = ""; $id("filter-max-price").value = ""; }
  if (key === "disp") $id("filter-availability").value = "all";
  showView(_currentView);   // actualiza el subtítulo del grupo
  applyCatalogFilters();
}

function updateFilterUI(total) {
  const active = getActiveFilters();
  const chips = $id("active-chips");
  chips.innerHTML = active.map((f) => `
    <button type="button" onclick="clearFilter('${f.key}')" class="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ct-lime/15 border border-ct-lime/40 text-ct-lime text-[11px] font-semibold">
      ${esc(f.label)}<i class="fa-solid fa-xmark text-[9px]"></i>
    </button>`).join("");
  chips.classList.toggle("hidden", active.length === 0);

  const badge = $id("filter-badge");
  badge.textContent = active.length;
  badge.classList.toggle("hidden", active.length === 0);

  const apply = $id("sheet-apply");
  if (apply) apply.textContent = total === 1 ? "Ver 1 resultado" : `Ver ${total} resultados`;
}

resetCatalogFilters = function () {
  goReplace(_currentView === "ofertas" ? "ofertas" : "catalogo", new URLSearchParams());
};

applyCatalogFilters = function (fromRoute) {
  const grid = $id("catalog-products-grid");
  const countEl = $id("catalog-count");
  const publicItems = getPublicProducts();

  if (publicItems.length === 0) {
    countEl.textContent = "0 (Mostrando plantillas estructurales)";
    grid.innerHTML = STRUCTURAL_PLACEHOLDERS.map(createProductCardHTML).join("");
    updateFilterUI(0);
    return;
  }

  const search = $id("filter-search").value.trim().toLowerCase();
  const cat = $id("filter-category").value;
  const brand = $id("filter-brand").value;
  const minP = parseFloat($id("filter-min-price").value);
  const maxP = parseFloat($id("filter-max-price").value);
  const avail = $id("filter-availability").value;
  const sort = $id("filter-sort").value;
  const groupCats = _activeGroup ? (CATALOG_GROUPS.find((g) => g.group === _activeGroup) || { categories: [] }).categories : null;

  const effective = (p) => (p.offerPrice && Number(p.offerPrice) > 0) ? Number(p.offerPrice) : Number(p.price);
  const filtered = publicItems.filter((p) => {
    const price = effective(p);
    if (search && !(p.name.toLowerCase().includes(search) || p.brand.toLowerCase().includes(search) || p.sku.toLowerCase().includes(search))) return false;
    if (groupCats && !groupCats.includes(p.category)) return false;
    if (cat !== "Todas" && p.category !== cat) return false;
    if (brand !== "Todas" && p.brand !== brand) return false;
    if (!isNaN(minP) && price < minP) return false;
    if (!isNaN(maxP) && price > maxP) return false;
    if (avail === "in_stock" && (p.status === "agotado" || Number(p.stock) <= 0)) return false;
    if (avail === "low_stock" && (Number(p.stock) <= 0 || Number(p.stock) > 3)) return false;
    if (avail === "offer" && !(p.offerPrice && Number(p.offerPrice) > 0 && Number(p.offerPrice) < Number(p.price))) return false;
    return true;
  });

  if (sort === "price_asc") filtered.sort((a, b) => effective(a) - effective(b));
  else if (sort === "price_desc") filtered.sort((a, b) => effective(b) - effective(a));
  else filtered.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  countEl.textContent = filtered.length;
  grid.innerHTML = filtered.length === 0
    ? `<div class="col-span-full p-8 rounded-2xl bg-ct-card border border-ct-border text-center text-sm text-zinc-400">
         No existen productos que coincidan con los filtros seleccionados.
         <button type="button" onclick="resetCatalogFilters()" class="block mx-auto mt-3 px-4 py-2 rounded-xl bg-ct-lime text-black font-bold text-xs">Limpiar filtros</button>
       </div>`
    : filtered.map(createProductCardHTML).join("");

  updateFilterUI(filtered.length);
  if (fromRoute !== true) syncUrlReplace();
};


// =====================================================================
// 6. CARRITO: aviso con miniatura y botón "Ver carrito"
// =====================================================================
addToCart = function (productId) {
  const prod = productsCache.find((p) => p.id === productId);
  if (!prod || prod.status !== "activo" || Number(prod.stock) <= 0) {
    showToast("Este producto no tiene stock disponible.", "error");
    return;
  }
  const existing = cart.find((c) => c.id === productId);
  if (existing) {
    if (existing.qty + 1 > Number(prod.stock)) {
      showToast(`Stock máximo disponible: ${prod.stock} unidades.`, "error");
      return;
    }
    existing.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }
  saveCartStorage();
  renderCartView();
  showToast(`${prod.name} agregado correctamente.`, "success", {
    title: "Agregado al carrito",
    img: prod.image,
    action: { label: "Ver carrito →", fn: () => go("carrito") }
  });
};


// =====================================================================
// 7. SERVICIO TÉCNICO CON IMÁGENES
// =====================================================================
renderTechServices = function () {
  $id("tech-services-grid").innerHTML = TECH_SERVICES.map((srv) => {
    const msg = encodeURIComponent(`Hola Crazy Technology, solicito cotización para el servicio técnico:\n• *${srv.title}*`);
    return `
      <article class="rounded-2xl bg-ct-card border border-ct-border hover:border-ct-lime/60 overflow-hidden flex flex-col transition shadow-lg">
        <div class="aspect-[2/1] bg-ct-black border-b border-ct-border">${serviceArtHTML(srv.id)}</div>
        <div class="p-5 flex-1 flex flex-col justify-between gap-4">
          <div>
            <div class="flex items-center gap-2.5 mb-2">
              <span class="w-8 h-8 rounded-lg bg-ct-lime/15 text-ct-lime flex items-center justify-center shrink-0"><i class="${srv.brand ? "fa-brands" : "fa-solid"} ${srv.icon} text-sm"></i></span>
              <h3 class="font-bold text-white text-sm sm:text-base leading-tight">${srv.title}</h3>
            </div>
            <p class="text-xs text-zinc-400 leading-relaxed">${srv.desc}</p>
          </div>
          <a href="https://wa.me/51${STORE_PHONE}?text=${msg}" target="_blank" rel="noopener" class="w-full py-2.5 px-4 rounded-xl bg-ct-black hover:bg-ct-lime border border-ct-lime/40 text-ct-lime hover:text-black font-bold text-xs text-center transition flex items-center justify-center gap-2">
            <i class="fa-brands fa-whatsapp text-sm"></i><span>Solicitar cotización por WhatsApp</span>
          </a>
        </div>
      </article>`;
  }).join("");
};


// =====================================================================
// 8. SOBRE NOSOTROS: imagen principal y locales con mapa de Google
// =====================================================================
let _sedeActiva = SEDES[0].id;

function mapEmbedURL(q) { return `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`; }
function mapOpenURL(q) { return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`; }
function mapRouteURL(q) { return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`; }

function selectSede(id) {
  const s = SEDES.find((x) => x.id === id) || SEDES[0];
  _sedeActiva = s.id;
  $id("sede-map").src = mapEmbedURL(s.mapQuery);
  $id("sede-map-open").href = mapOpenURL(s.mapQuery);
  document.querySelectorAll("[data-sede]").forEach((el) => {
    const on = el.dataset.sede === s.id;
    el.classList.toggle("border-ct-lime", on);
    el.classList.toggle("border-ct-border", !on);
    el.classList.toggle("ring-1", on);
    el.classList.toggle("ring-ct-lime/40", on);
  });
}

function renderAbout() {
  $id("about-hero").innerHTML = `
    <div class="relative rounded-2xl overflow-hidden border border-ct-border aspect-[64/30] bg-ct-black">${aboutHeroHTML()}</div>`;

  const cards = SEDES.map((s) => {
    const wa = encodeURIComponent(`Hola Crazy Technology, quisiera consultar por la ${s.nombre.toLowerCase()} (${s.lugar}).`);
    return `
      <article data-sede="${s.id}" onclick="selectSede('${s.id}')" class="cursor-pointer rounded-2xl bg-ct-card border border-ct-border p-5 space-y-3 transition">
        <div class="flex items-center justify-between gap-2">
          <h3 class="font-bold text-white text-base">${s.nombre}</h3>
          <span class="px-2.5 py-0.5 rounded-full bg-ct-lime text-black text-[10px] font-extrabold uppercase">${s.etiqueta}</span>
        </div>
        <ul class="text-xs text-zinc-400 space-y-1.5">
          <li class="flex gap-2"><i class="fa-solid fa-location-dot text-ct-lime mt-0.5 w-3.5"></i><span>${esc(s.lugar)}${s.direccion ? `<br>${esc(s.direccion)}` : ""}</span></li>
          <li class="flex gap-2"><i class="fa-regular fa-clock text-ct-lime mt-0.5 w-3.5"></i><span>${STORE_HOURS}</span></li>
          <li class="flex gap-2"><i class="fa-brands fa-whatsapp text-ct-lime mt-0.5 w-3.5"></i><span>${STORE_PHONE_LABEL}</span></li>
        </ul>
        <div class="grid grid-cols-3 gap-2 pt-1" onclick="event.stopPropagation()">
          <a href="${mapRouteURL(s.mapQuery)}" target="_blank" rel="noopener" class="py-2 rounded-xl bg-ct-lime text-black font-bold text-[11px] text-center hover:bg-ct-limeBright transition"><i class="fa-solid fa-route mr-1"></i>Cómo llegar</a>
          <a href="tel:+51${STORE_PHONE}" class="py-2 rounded-xl bg-ct-black border border-ct-border text-zinc-200 font-semibold text-[11px] text-center hover:border-ct-lime transition"><i class="fa-solid fa-phone mr-1"></i>Llamar</a>
          <a href="https://wa.me/51${STORE_PHONE}?text=${wa}" target="_blank" rel="noopener" class="py-2 rounded-xl bg-ct-black border border-ct-border text-zinc-200 font-semibold text-[11px] text-center hover:border-ct-lime transition"><i class="fa-brands fa-whatsapp mr-1"></i>WhatsApp</a>
        </div>
      </article>`;
  }).join("");

  $id("sedes-section").innerHTML = `
    <div class="space-y-4">
      <div class="border-b border-ct-border pb-3">
        <span class="text-xs font-bold uppercase tracking-wider text-ct-lime">Visítanos</span>
        <h2 class="text-xl sm:text-2xl font-extrabold text-white mt-1">Nuestros locales</h2>
      </div>
      <div class="grid md:grid-cols-2 gap-4">${cards}</div>
      <div class="rounded-2xl overflow-hidden border border-ct-border bg-ct-card">
        <div class="grid grid-cols-2 gap-2 p-3 border-b border-ct-border">
          ${SEDES.map((s) => `<button type="button" data-sede="${s.id}" onclick="selectSede('${s.id}')" class="min-w-0 truncate px-3 py-2 rounded-full border text-xs font-semibold text-zinc-200 transition border-ct-border"><i class="fa-solid fa-location-dot text-ct-lime mr-1.5"></i>${esc(s.lugar)}</button>`).join("")}
        </div>
        <iframe id="sede-map" class="map-frame" title="Mapa de nuestros locales" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
        <div class="p-3 border-t border-ct-border text-right">
          <a id="sede-map-open" target="_blank" rel="noopener" class="text-xs font-semibold text-ct-lime hover:underline">Abrir en Google Maps <i class="fa-solid fa-arrow-up-right-from-square ml-1 text-[10px]"></i></a>
        </div>
      </div>
    </div>`;
  selectSede(_sedeActiva);
}


// =====================================================================
// 9. ARRANQUE
// =====================================================================
(async function startStore() {
  applyTheme(document.documentElement.classList.contains("light") ? "light" : "dark");
  history.scrollRestoration = "manual";

  // Si abren un enlace directo a un producto, "atrás" debe llevar a la tienda y no salir de la página
  const first = parseHash();
  if (first.path.startsWith("producto")) {
    const direct = location.hash;
    history.replaceState({ y: 0 }, "", "#/catalogo");
    history.pushState({ y: 0 }, "", direct);
  } else if (!location.hash) {
    history.replaceState({ y: 0 }, "", "#/inicio");
  }

  renderAbout();
  renderRoute();
  await initStore();            // carga catalogo.json y dibuja la tienda
  _urlSync = true;
  renderRoute({ keepScroll: true });
})();
