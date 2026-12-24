// Fotos de categorías, carrusel de marcas, ofertas por tiempo limitado y pedido por WhatsApp.
// Se carga después de store.js y antes de mejoras.js.

// =====================================================================
// DATOS EDITABLES
// =====================================================================
// Imagen propia para un grupo (si lo dejas vacío usa la foto de un producto o un dibujo)
//   Ej: "Laptops": "img/categorias/laptops.jpg"
const GROUP_IMAGES = {};
// Logos oficiales de marcas (si no hay, se muestra el nombre)
//   Ej: "LOGITECH": "img/marcas/logitech.png"
const BRAND_LOGOS = {};
// Nombres que no son marcas o que están mal escritos en el catálogo
const BRAND_FIXES = { UNMIVERSAL: "UNIVERSAL" };
const NOT_BRANDS = ["UNIVERSAL", "WEBCAM", "GENERICO", "GENÉRICO"];

// =====================================================================
// CATEGORÍAS CON IMÁGENES
// =====================================================================
const svgArt = (body) => `<svg viewBox="0 0 160 120" class="w-full h-full" aria-hidden="true">${body}</svg>`;
const GROUP_ART = {
  "Periféricos": svgArt('<rect x="18" y="45" width="100" height="40" rx="6" fill="#27272a"/><path d="M26 55h84M26 65h84M42 75h52" stroke="#84cc16" stroke-width="5" stroke-dasharray="7 5"/><rect x="126" y="50" width="20" height="32" rx="10" fill="#3f3f46"/>'),
  "Monitores y proyección": svgArt('<rect x="22" y="18" width="116" height="70" rx="6" fill="#27272a"/><rect x="28" y="24" width="104" height="58" fill="#84cc16"/><path d="M72 88h16l4 14H68zM52 104h56" stroke="#3f3f46" stroke-width="6" fill="#3f3f46"/>'),
  "Laptops": svgArt('<rect x="34" y="22" width="92" height="62" rx="6" fill="#27272a"/><rect x="40" y="28" width="80" height="50" fill="#84cc16"/><path d="M40 78l80-50v50z" fill="#65a30d"/><path d="M18 88h124l-8 10H26z" fill="#52525b"/>'),
  "Computadoras": svgArt('<rect x="14" y="30" width="86" height="56" rx="5" fill="#27272a"/><rect x="20" y="36" width="74" height="44" fill="#84cc16"/><path d="M48 86h18v12h14H34h14z" stroke="#3f3f46" stroke-width="5" fill="#3f3f46"/><rect x="108" y="18" width="38" height="82" rx="5" fill="#3f3f46"/><circle cx="127" cy="40" r="10" fill="none" stroke="#84cc16" stroke-width="4"/><path d="M116 66h22M116 76h22" stroke="#a1a1aa" stroke-width="3"/>'),
  "Componentes de PC": svgArt('<rect x="14" y="32" width="132" height="56" rx="7" fill="#27272a"/><g fill="none" stroke="#84cc16" stroke-width="5"><circle cx="52" cy="60" r="19"/><circle cx="108" cy="60" r="19"/></g><path d="M52 44v32M36 60h32M108 44v32M92 60h32" stroke="#71717a" stroke-width="4"/><path d="M32 94h60" stroke="#eab308" stroke-width="10" stroke-dasharray="4 2"/>'),
  "Almacenamiento": svgArt('<rect x="30" y="20" width="100" height="80" rx="8" fill="#27272a"/><rect x="40" y="34" width="80" height="34" rx="4" fill="#84cc16"/><text x="80" y="57" text-anchor="middle" font-size="18" font-weight="800" fill="#111">SSD</text><circle cx="42" cy="88" r="4" fill="#84cc16"/><path d="M84 88h34" stroke="#eab308" stroke-width="7" stroke-dasharray="3 2"/>'),
  "Impresión": svgArt('<rect x="48" y="14" width="64" height="34" fill="#e4e4e7"/><rect x="24" y="42" width="112" height="44" rx="8" fill="#27272a"/><rect x="46" y="70" width="68" height="36" fill="#fafafa" stroke="#a1a1aa"/><path d="M56 82h48M56 92h34" stroke="#84cc16" stroke-width="4"/><circle cx="120" cy="55" r="5" fill="#84cc16"/>'),
  "Redes y energía": svgArt('<path d="M48 62V22M112 62V22" stroke="#3f3f46" stroke-width="6"/><rect x="26" y="60" width="108" height="30" rx="7" fill="#27272a"/><path d="M42 75h50" stroke="#84cc16" stroke-width="6" stroke-dasharray="6 8"/>'),
  "Software y otros": svgArt('<circle cx="80" cy="60" r="44" fill="#a1a1aa"/><circle cx="80" cy="60" r="28" fill="#84cc16"/><circle cx="80" cy="60" r="10" fill="#fafafa"/>')
};

function groupPhoto(group) {
  if (GROUP_IMAGES[group.group]) return GROUP_IMAGES[group.group];
  for (const cat of group.categories) {   // respeta el orden de importancia de las categorías
    const hit = getPublicProducts().filter((p) => p.category === cat && p.image)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))[0];
    if (hit) return hit.image;
  }
  return "";
}

renderHomeGroups = function () {
  document.getElementById("home-featured-groups").innerHTML = CATALOG_GROUPS.map((g) => {
    const img = groupPhoto(g);
    const count = getPublicProducts().filter((p) => g.categories.includes(p.category)).length;
    return `
      <button onclick="filterByGroup('${g.group}')" class="group rounded-2xl bg-ct-card border border-ct-border hover:border-ct-lime text-left overflow-hidden transition">
        <div class="aspect-[4/3] bg-white overflow-hidden p-3">
          ${img ? `<img src="${img}" alt="${g.group}" loading="lazy" class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" />` : GROUP_ART[g.group]}
        </div>
        <div class="p-3 border-t border-ct-border">
          <h3 class="font-bold text-white text-xs sm:text-sm group-hover:text-ct-lime transition"><i class="fa-solid ${g.icon} text-ct-lime mr-1.5"></i>${g.group}</h3>
          <span class="text-[11px] text-zinc-500">${count ? `${count} producto${count === 1 ? "" : "s"}` : `${g.categories.length} categorías`}</span>
        </div>
      </button>`;
  }).join("");
};

// =====================================================================
// MARCAS
// =====================================================================
function normalizeBrands() {
  productsCache.forEach((p) => {
    const b = String(p.brand || "").trim().toUpperCase();
    p.brand = BRAND_FIXES[b] || b;
  });
}

function renderBrands() {
  const brands = [...new Set(getPublicProducts().map((p) => p.brand))].filter((b) => b && !NOT_BRANDS.includes(b)).sort();
  document.getElementById("brands-section").classList.toggle("hidden", brands.length === 0);
  if (!brands.length) return;
  // Se repite la lista para llenar la pantalla y que el giro no tenga cortes
  const half = [];
  while (half.length < 14) half.push(...brands);
  const item = (b, i) => `
    <button type="button" class="brand-item" ${i < brands.length ? "" : 'tabindex="-1" aria-hidden="true"'} onclick="go('catalogo', { marca: '${b.replace(/'/g, "\\'")}' })" title="Ver productos ${b}">
      ${BRAND_LOGOS[b] ? `<img src="${BRAND_LOGOS[b]}" alt="${b}" />` : b}
    </button>`;
  const track = document.getElementById("brands-track");
  track.innerHTML = half.concat(half).map(item).join("");
  track.style.animationDuration = half.length * 2.8 + "s";
}

// =====================================================================
// OFERTAS POR TIEMPO LIMITADO
// =====================================================================
function countdownHTML(end) {
  const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
  return [[Math.floor(s / 86400), "Días"], [Math.floor(s / 3600) % 24, "Hrs"], [Math.floor(s / 60) % 60, "Min"], [s % 60, "Seg"]]
    .map(([n, l]) => `<span class="block w-12 py-1.5 rounded-lg bg-white/10 border border-white/15 text-center"><b class="block text-base leading-none font-mono">${String(n).padStart(2, "0")}</b><small class="text-[9px] uppercase opacity-70">${l}</small></span>`).join("");
}

function offerCardHTML(p) {
  const end = offerEndTime(p);
  const save = Number(p.price) - Number(p.offerPrice);
  const soldOut = p.status !== "activo" || Number(p.stock) <= 0;
  return `
    <article class="rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 shadow-xl" style="background:linear-gradient(115deg,#0b1a12,#1f2a24 45%,#07110b);color:#fff">
      <button onclick="openProductDetail('${p.id}')" class="shrink-0 w-full sm:w-40 h-40 rounded-xl bg-white p-2"><img src="${p.image}" alt="" class="w-full h-full object-contain" /></button>
      <div class="flex-1 min-w-0 space-y-2">
        <span class="inline-block px-2 py-0.5 rounded bg-red-600 text-[11px] font-extrabold">-${Math.round(save / Number(p.price) * 100)}%</span>
        <h3 class="font-bold text-sm sm:text-base">${p.name}</h3>
        <p><span class="text-2xl font-extrabold font-mono">S/ ${Number(p.offerPrice).toFixed(2)}</span> <s class="text-xs opacity-60 font-mono">S/ ${Number(p.price).toFixed(2)}</s></p>
        ${end ? `<div class="flex gap-1.5" data-offer-end="${end}">${countdownHTML(end)}</div>` : ""}
        <span class="inline-block text-[11px] font-bold text-amber-200" style="color:#fde68a">Ahorras S/ ${save.toFixed(2)}</span>
      </div>
      <button onclick="addToCart('${p.id}')" ${soldOut ? "disabled" : ""} class="shrink-0 px-5 py-3 rounded-xl bg-ct-lime hover:bg-ct-limeBright text-black font-extrabold text-xs disabled:opacity-40">
        <i class="fa-solid fa-cart-plus mr-1.5"></i>${soldOut ? "Agotado" : "Añadir al carrito"}
      </button>
    </article>`;
}

function renderLimitedOffers() {
  const list = getPublicProducts().filter(offerActive)
    .sort((a, b) => (offerEndTime(a) || Infinity) - (offerEndTime(b) || Infinity)).slice(0, 3);
  document.getElementById("home-offers-grid").innerHTML = list.length
    ? list.map(offerCardHTML).join("")
    : `<div class="p-6 rounded-xl bg-ct-black border border-dashed border-ct-border text-center text-xs text-zinc-400">Muy pronto nuevas ofertas. ¡Vuelve a visitarnos!</div>`;
}

setInterval(() => {
  let expired = false;
  document.querySelectorAll("[data-offer-end]").forEach((el) => {
    const end = Number(el.dataset.offerEnd);
    if (end <= Date.now()) expired = true;
    el.innerHTML = countdownHTML(end);
  });
  if (expired) { renderHomeProducts(); applyCatalogFilters(); renderCartView(); }
}, 1000);

const _renderHomeProductsBase = renderHomeProducts;
renderHomeProducts = function () {
  normalizeBrands();
  _renderHomeProductsBase();
  renderHomeGroups();
  renderBrands();
  renderLimitedOffers();
};

// =====================================================================
// PEDIDO POR WHATSAPP
// =====================================================================
const orderValue = (id) => document.getElementById(id).value.trim();
const orderChoice = (name) => document.querySelector(`input[name="${name}"]:checked`).value;

function updateOrderForm() {
  const pickup = orderChoice("delivery") === "tienda";
  document.getElementById("order-address-fields").classList.toggle("hidden", pickup);
  document.getElementById("order-store-field").classList.toggle("hidden", !pickup);
  document.getElementById("pay-cash").classList.toggle("hidden", !pickup);
  if (!pickup && orderChoice("payment") === "Efectivo") document.querySelector('input[name="payment"][value="Yape"]').checked = true;
  const sel = document.getElementById("order-store");
  if (!sel.options.length) sel.innerHTML = SEDES.map((s) => `<option>${s.nombre} - ${s.lugar}</option>`).join("");
}

function validateOrder() {
  const rules = [
    ["order-name", (v) => v.split(/\s+/).length >= 2, "Escribe tu nombre y apellido."],
    ["order-dni", (v) => /^\d{8}$/.test(v), "El DNI debe tener 8 dígitos."],
    ["order-phone", (v) => /^9\d{8}$/.test(v), "El celular debe tener 9 dígitos y empezar en 9."]
  ];
  if (orderChoice("delivery") === "envio") rules.push(
    ["order-address", (v) => v.length >= 5, "Escribe la dirección de envío."],
    ["order-city", (v) => v.length >= 3, "Escribe el distrito o ciudad."]
  );
  document.querySelectorAll("#order-form [aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  const error = document.getElementById("order-error");
  const bad = rules.find(([id, ok]) => !ok(orderValue(id)));
  error.classList.toggle("hidden", !bad);
  if (!bad) return true;
  error.textContent = bad[2];
  const field = document.getElementById(bad[0]);
  field.setAttribute("aria-invalid", "true");
  field.focus();
  return false;
}

function checkoutWhatsApp() {
  validateCartAgainstInventory();
  renderCartView();
  if (cart.length === 0) { showToast("Agrega al menos un producto disponible antes de finalizar.", "error"); return; }
  if (!validateOrder()) return;

  const pickup = orderChoice("delivery") === "tienda";
  const now = new Date();
  const code = `CT-${now.getFullYear()}-${String(now.getTime()).slice(-6)}`;
  let total = 0;
  const lines = ["*PEDIDO WEB - CRAZY TECHNOLOGY*", `Código: ${code}`, "", "*PRODUCTOS*"];
  cart.forEach((c, i) => {
    const p = productsCache.find((x) => x.id === c.id);
    const unit = priceOf(p), sub = unit * c.qty;
    total += sub;
    lines.push(`${i + 1}. ${p.name} (SKU: ${p.sku})`, `   ${c.qty} x S/ ${unit.toFixed(2)} = S/ ${sub.toFixed(2)}`);
  });
  lines.push("", `*TOTAL: S/ ${total.toFixed(2)}*${pickup ? "" : " + envío por coordinar"}`, "",
    "*CLIENTE*", `Nombre: ${orderValue("order-name")}`, `DNI: ${orderValue("order-dni")}`, `Teléfono: ${orderValue("order-phone")}`, "",
    "*ENTREGA*");
  if (pickup) lines.push(`Recojo en tienda: ${orderValue("order-store")}`);
  else {
    lines.push("Envío a domicilio", `Dirección: ${orderValue("order-address")}`, `Distrito/ciudad: ${orderValue("order-city")}`);
    if (orderValue("order-reference")) lines.push(`Referencia: ${orderValue("order-reference")}`);
  }
  lines.push("", `*PAGO:* ${orderChoice("payment")}`);
  if (orderValue("order-notes")) lines.push(`Comentarios: ${orderValue("order-notes")}`);

  window.open(`https://wa.me/51933088912?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
}
