// Tienda pública (index.html). Lee catalogo.json + stock.json. No contiene datos privados.


    // ---------------------------------------------------------------------
    // 4. NAVEGACIÓN ENTRE VISTAS Y MÓDULOS
    // ---------------------------------------------------------------------
    function renderNavigationTaxonomy() {
      const megaGrid = document.getElementById("mega-menu-grid");
      const mobileAccordion = document.getElementById("mobile-categories-accordion");
      const filterCatSelect = document.getElementById("filter-category");
      const adminCatSelect = document.getElementById("prod-category");
      const adminFilterCat = document.getElementById("admin-filter-category");
      const footerGroups = document.getElementById("footer-groups-list");

      const allCategories = CATALOG_GROUPS.flatMap(g => g.categories);

      if (megaGrid) {
        megaGrid.innerHTML = CATALOG_GROUPS.map(g => `
          <div class="p-3 rounded-xl bg-ct-black/70 border border-ct-border/80 space-y-1.5">
            <div class="flex items-center gap-2 text-ct-lime font-bold text-xs border-b border-ct-border/60 pb-1.5">
              <i class="fa-solid ${g.icon}"></i>
              <span>${g.group}</span>
            </div>
            <ul class="space-y-1 text-[11px] text-zinc-400">
              ${g.categories.map(cat => `
                <li>
                  <button onclick="filterByCategory('${cat.replace(/'/g, "\\'")}')" class="hover:text-ct-lime text-left w-full truncate transition">
                    ${cat}
                  </button>
                </li>
              `).join("")}
            </ul>
          </div>
        `).join("");
      }

      if (mobileAccordion) {
        mobileAccordion.innerHTML = CATALOG_GROUPS.map((g, idx) => `
          <div class="rounded-xl bg-ct-card border border-ct-border overflow-hidden">
            <button type="button" onclick="document.getElementById('mob-grp-${idx}').classList.toggle('hidden')" class="w-full px-3 py-2 flex items-center justify-between text-left font-semibold text-zinc-200">
              <span><i class="fa-solid ${g.icon} text-ct-lime mr-2"></i>${g.group}</span>
              <i class="fa-solid fa-chevron-down text-[10px] text-zinc-500"></i>
            </button>
            <div id="mob-grp-${idx}" class="hidden px-3 pb-2.5 pt-1 space-y-1 border-t border-ct-border/60 text-zinc-400">
              ${g.categories.map(cat => `
                <button type="button" onclick="filterByCategory('${cat.replace(/'/g, "\\'")}'); toggleMobileMenu();" class="block w-full text-left py-1 hover:text-ct-lime truncate">
                  • ${cat}
                </button>
              `).join("")}
            </div>
          </div>
        `).join("");
      }

      if (filterCatSelect) {
        const prev = filterCatSelect.value || "Todas";
        filterCatSelect.innerHTML = `<option value="Todas">Todas (40)</option>` +
          allCategories.map(cat => `<option value="${cat}">${cat}</option>`).join("");
        filterCatSelect.value = prev;
      }

      if (adminCatSelect) {
        const prevAdmin = adminCatSelect.value;
        adminCatSelect.innerHTML = allCategories.map(cat => `<option value="${cat}">${cat}</option>`).join("");
        if (prevAdmin) adminCatSelect.value = prevAdmin;
      }

      if (adminFilterCat) {
        const prevFilter = adminFilterCat.value || "Todas";
        adminFilterCat.innerHTML = `<option value="Todas">Todas las categorías (40)</option>` +
          allCategories.map(cat => `<option value="${cat}">${cat}</option>`).join("");
        adminFilterCat.value = prevFilter;
      }

      if (footerGroups) {
        footerGroups.innerHTML = CATALOG_GROUPS.map(g => `
          <li>
            <button onclick="filterByGroup('${g.group.replace(/'/g, "\\'")}')" class="hover:text-ct-lime text-left transition">
              ${g.group}
            </button>
          </li>
        `).join("");
      }
    }


    function navigateTo(viewName) {
      document.querySelectorAll(".view-section").forEach(sec => sec.classList.add("hidden"));

      if (viewName === "ofertas") {
        currentCatalogMode = "offers";
        document.getElementById("view-catalogo").classList.remove("hidden");
        document.getElementById("catalog-page-title").textContent = "Ofertas Destacadas";
        document.getElementById("catalog-page-subtitle").textContent = "Productos con precio promocional vigente en Soles (S/)";
        document.getElementById("filter-availability").value = "offer";
        applyCatalogFilters();
      } else if (viewName === "catalogo") {
        currentCatalogMode = "all";
        document.getElementById("view-catalogo").classList.remove("hidden");
        document.getElementById("catalog-page-title").textContent = "Catálogo de Productos";
        document.getElementById("catalog-page-subtitle").textContent = "Explora las 40 categorías organizadas en 9 grupos tecnológicos";
        if (document.getElementById("filter-availability").value === "offer") {
          document.getElementById("filter-availability").value = "all";
        }
        applyCatalogFilters();
      } else {
        const target = document.getElementById(`view-${viewName}`);
        if (target) target.classList.remove("hidden");
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
    }


    function toggleMobileMenu() {
      const drawer = document.getElementById("mobile-drawer");
      drawer.classList.toggle("hidden");
    }


    function renderHomeGroups() {
      const container = document.getElementById("home-featured-groups");
      container.innerHTML = CATALOG_GROUPS.map(g => `
        <button onclick="filterByGroup('${g.group}')" class="group p-4 rounded-2xl bg-ct-card border border-ct-border hover:border-ct-lime text-left transition flex flex-col justify-between gap-3">
          <div class="w-10 h-10 rounded-xl bg-ct-black border border-ct-border group-hover:border-ct-lime/50 text-ct-lime flex items-center justify-center transition">
            <i class="fa-solid ${g.icon} text-base"></i>
          </div>
          <div>
            <h3 class="font-bold text-white text-xs sm:text-sm group-hover:text-ct-lime transition">${g.group}</h3>
            <span class="text-[11px] text-zinc-500">${g.categories.length} categorías</span>
          </div>
        </button>
      `).join("");
    }


    function filterByCategory(categoryName) {
      navigateTo("catalogo");
      document.getElementById("filter-category").value = categoryName;
      applyCatalogFilters();
    }


    function filterByGroup(groupName) {
      const grp = CATALOG_GROUPS.find(g => g.group === groupName);
      navigateTo("catalogo");
      if (grp && grp.categories.length > 0) {
        document.getElementById("filter-category").value = grp.categories[0];
        document.getElementById("catalog-page-subtitle").textContent = `Grupo: ${groupName} (${grp.categories.length} categorías)`;
      }
      applyCatalogFilters();
    }


    // ---------------------------------------------------------------------
    // 6. TARJETAS DE PRODUCTOS Y PLANTILLAS ESTRUCTURALES (Sin inventar datos)
    // ---------------------------------------------------------------------
    function getPublicProducts() {
      // Solo productos visibles (activo o agotado; los inactivos se ocultan)
      return productsCache.filter(p => p.status !== "inactivo");
    }


    function createProductCardHTML(item) {
      // Caso A: Plantilla estructural vacía (cuando aún no hay productos cargados por el propietario)
      if (item.isPlaceholder) {
        return `
          <article class="rounded-2xl bg-ct-card/70 border border-dashed border-ct-border p-2.5 sm:p-4 flex flex-col justify-between gap-2 sm:gap-3 min-w-0">
            <div>
              <div class="flex items-center justify-between text-[10px] font-mono text-zinc-500 mb-2">
                <span>${item.sku}</span>
                <span class="px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">PLANTILLA</span>
              </div>
              <div class="aspect-square rounded-xl bg-ct-black border border-ct-border flex flex-col items-center justify-center p-4 text-center mb-3">
                <i class="fa-regular fa-image text-2xl text-zinc-600 mb-2"></i>
                <span class="text-[11px] text-zinc-500">Fotografía pendiente</span>
                <span class="text-[10px] text-zinc-600 mt-0.5">${item.category}</span>
              </div>
              <span class="text-[11px] text-ct-lime font-medium">${item.brand}</span>
              <h3 class="font-bold text-zinc-200 text-sm mt-0.5">${item.name}</h3>
              <p class="text-[11px] text-zinc-500 mt-1 line-clamp-2">${item.desc}</p>
            </div>
            <div class="pt-3 border-t border-ct-border/60 flex items-center justify-between">
              <span class="font-mono text-xs text-zinc-500">S/ --.--</span>
              <span class="text-[11px] text-zinc-600">Próximamente</span>
            </div>
          </article>
        `;
      }

      // Caso B: Producto real cargado por el propietario en el Panel Administrativo
      const isOutOfStock = item.status === "agotado" || Number(item.stock) <= 0;
      const isLowStock = !isOutOfStock && Number(item.stock) <= 3;
      const hasOffer = item.offerPrice && Number(item.offerPrice) > 0 && Number(item.offerPrice) < Number(item.price);
      const effectivePrice = hasOffer ? Number(item.offerPrice) : Number(item.price);

      return `
        <article class="group rounded-2xl bg-ct-card border border-ct-border hover:border-ct-lime/60 p-2.5 sm:p-4 flex flex-col justify-between gap-2 sm:gap-3 transition shadow-lg min-w-0">
          <div>
            <!-- Badges superiores -->
            <div class="flex items-center justify-between gap-1 mb-2">
              <span class="font-mono text-[10px] text-zinc-400">${item.sku}</span>
              <div class="flex items-center gap-1">
                ${hasOffer ? `<span class="px-2 py-0.5 rounded bg-ct-lime text-black font-bold text-[10px]">OFERTA</span>` : ""}
                ${isOutOfStock ? `<span class="px-2 py-0.5 rounded bg-red-500/20 border border-red-500/40 text-red-400 font-bold text-[10px]">AGOTADO</span>` : ""}
                ${isLowStock ? `<span class="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-[10px]">STOCK BAJO (${item.stock})</span>` : ""}
              </div>
            </div>

            <!-- Fotografía -->
            <div onclick="openProductDetail('${item.id}')" class="cursor-pointer aspect-square rounded-xl bg-ct-black border border-ct-border overflow-hidden flex items-center justify-center mb-3 relative">
              ${item.image
                ? `<img src="${item.image}" alt="${item.name}" class="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300" />`
                : `<div class="text-center p-4"><i class="fa-solid fa-box-open text-3xl text-zinc-700 mb-1"></i><span class="block text-[10px] text-zinc-500">Sin foto</span></div>`
              }
            </div>

            <div class="flex items-center justify-between text-[11px]">
              <span class="text-ct-lime font-semibold uppercase tracking-wide">${item.brand}</span>
              <span class="text-zinc-500 truncate max-w-[70px] sm:max-w-[130px]">${item.category}</span>
            </div>

            <h3 onclick="openProductDetail('${item.id}')" class="cursor-pointer font-bold text-white group-hover:text-ct-lime text-xs sm:text-sm mt-1 line-clamp-2 transition">
              ${item.name}
            </h3>
          </div>

          <!-- Precios y Botón Agregar -->
          <div class="pt-2 sm:pt-3 border-t border-ct-border space-y-2 sm:space-y-2.5">
            <div class="flex items-baseline justify-between">
              <div>
                ${hasOffer ? `<span class="block text-[11px] text-zinc-500 line-through font-mono">S/ ${Number(item.price).toFixed(2)}</span>` : ""}
                <span class="text-sm sm:text-lg font-extrabold text-white font-mono">S/ ${effectivePrice.toFixed(2)}</span>
              </div>
              <span class="text-[11px] text-zinc-400">${isOutOfStock ? "0 disp." : `${item.stock} disp.`}</span>
            </div>

            <div class="flex gap-2">
              <button
                onclick="addToCart('${item.id}')"
                ${isOutOfStock ? "disabled" : ""}
                class="flex-1 min-w-0 py-2 px-2 sm:px-3 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5 ${
                  isOutOfStock
                    ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                    : "bg-ct-lime hover:bg-ct-limeBright text-black"
                }"
              >
                <i class="fa-solid fa-cart-plus"></i>
                <span>${isOutOfStock ? "Agotado" : "Agregar"}</span>
              </button>
              <button onclick="openProductDetail('${item.id}')" title="Ver detalle" class="px-2 sm:px-3 py-2 rounded-xl bg-ct-black border border-ct-border hover:border-ct-lime text-zinc-300 hover:text-ct-lime text-xs transition">
                <i class="fa-regular fa-eye"></i>
              </button>
            </div>
          </div>
        </article>
      `;
    }


    function renderHomeProducts() {
      const publicList = getPublicProducts();
      const homeGrid = document.getElementById("home-products-grid");
      const offersGrid = document.getElementById("home-offers-grid");

      // Productos destacados / nuevos
      const displayMain = publicList.length > 0 ? publicList.slice(0, 4) : STRUCTURAL_PLACEHOLDERS;
      homeGrid.innerHTML = displayMain.map(createProductCardHTML).join("");

      // Sección de ofertas
      const offerProducts = publicList.filter(p => p.offerPrice && Number(p.offerPrice) > 0 && Number(p.offerPrice) < Number(p.price));
      if (offerProducts.length > 0) {
        offersGrid.innerHTML = offerProducts.slice(0, 4).map(createProductCardHTML).join("");
      } else {
        offersGrid.innerHTML = `
          <div class="col-span-full p-6 rounded-xl bg-ct-black border border-dashed border-ct-border text-center text-xs text-zinc-400">
            Aún no hay productos con precio de oferta activo. Vuelve pronto para ver nuestras promociones.
          </div>
        `;
      }
    }


    function openProductDetail(productId) {
      const item = productsCache.find(p => p.id === productId);
      if (!item) return;

      const isOutOfStock = item.status === "agotado" || Number(item.stock) <= 0;
      const hasOffer = item.offerPrice && Number(item.offerPrice) > 0 && Number(item.offerPrice) < Number(item.price);
      const effectivePrice = hasOffer ? Number(item.offerPrice) : Number(item.price);
      const waInquiry = encodeURIComponent(`Hola Crazy Technology, consulto disponibilidad del producto:\n• SKU: ${item.sku}\n• Producto: ${item.name}\n• Precio web: S/ ${effectivePrice.toFixed(2)}`);

      const modal = document.getElementById("product-detail-modal");
      const content = document.getElementById("product-detail-content");
      content.innerHTML = `
        <div class="flex items-center justify-between border-b border-ct-border pb-3">
          <span class="font-mono text-xs text-ct-lime">SKU: ${item.sku}</span>
          <button onclick="document.getElementById('product-detail-modal').classList.add('hidden')" class="text-zinc-400 hover:text-white"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="grid sm:grid-cols-2 gap-5 items-center">
          <div class="aspect-square rounded-xl bg-ct-black border border-ct-border flex items-center justify-center overflow-hidden p-4">
            ${item.image ? `<img src="${item.image}" alt="${item.name}" class="max-h-full object-contain" />` : `<i class="fa-solid fa-box-open text-5xl text-zinc-700"></i>`}
          </div>
          <div class="space-y-3">
            <span class="text-xs font-bold uppercase text-ct-lime">${item.brand} • ${item.category}</span>
            <h2 class="text-xl font-bold text-white">${item.name}</h2>
            <p class="text-xs text-zinc-400 leading-relaxed">${item.desc || "Sin descripción detallada registrada."}</p>
            <div class="pt-2">
              ${hasOffer ? `<span class="text-xs text-zinc-500 line-through font-mono mr-2">S/ ${Number(item.price).toFixed(2)}</span>` : ""}
              <span class="text-2xl font-extrabold text-ct-lime font-mono">S/ ${effectivePrice.toFixed(2)}</span>
              <span class="block text-xs text-zinc-400 mt-1">Stock disponible: <strong>${item.stock}</strong> unidades</span>
            </div>
            <div class="flex flex-col gap-2 pt-2">
              <button onclick="addToCart('${item.id}'); document.getElementById('product-detail-modal').classList.add('hidden');" ${isOutOfStock ? "disabled" : ""} class="w-full py-2.5 rounded-xl bg-ct-lime text-black font-bold text-xs disabled:opacity-40">
                <i class="fa-solid fa-cart-plus mr-1.5"></i>${isOutOfStock ? "Producto Agotado" : "Agregar al Carrito"}
              </button>
              <a href="https://wa.me/51933088912?text=${waInquiry}" target="_blank" rel="noopener" class="w-full py-2.5 rounded-xl bg-ct-black border border-ct-lime/40 text-ct-lime hover:bg-ct-lime hover:text-black font-semibold text-xs text-center transition">
                <i class="fa-brands fa-whatsapp mr-1.5"></i>Consultar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      `;
      modal.classList.remove("hidden");
      modal.classList.add("flex");
    }


    // ---------------------------------------------------------------------
    // 7. BUSCADOR EN VIVO Y FILTROS DE CATÁLOGO (search.js - Punto 3 y 5)
    // ---------------------------------------------------------------------
    function handleLiveSearch(query, isMobile = false) {
      const dropdown = document.getElementById(isMobile ? "mobile-search-dropdown" : "live-search-dropdown");
      const resultsBox = document.getElementById(isMobile ? "mobile-search-results" : "live-search-results");
      const q = query.trim().toLowerCase();

      if (!q) {
        dropdown.classList.add("hidden");
        return;
      }

      const matches = getPublicProducts().filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );

      dropdown.classList.remove("hidden");

      if (matches.length === 0) {
        resultsBox.innerHTML = `
          <div class="p-4 text-xs text-zinc-400 text-center">
            No se encontraron productos para "<strong class="text-white">${query}</strong>".<br>
            <span class="text-[11px] text-zinc-500">Registra productos en el Panel Admin para probar el buscador.</span>
          </div>
        `;
        return;
      }

      resultsBox.innerHTML = matches.slice(0, 6).map(item => {
        const price = (item.offerPrice && Number(item.offerPrice) > 0) ? Number(item.offerPrice) : Number(item.price);
        return `
          <button onclick="openProductDetail('${item.id}'); document.getElementById('live-search-dropdown').classList.add('hidden');" class="w-full p-2.5 flex items-center gap-3 hover:bg-ct-black text-left transition">
            <div class="w-11 h-11 rounded-lg bg-ct-black border border-ct-border flex items-center justify-center shrink-0 overflow-hidden">
              ${item.image ? `<img src="${item.image}" class="w-full h-full object-contain" />` : `<i class="fa-solid fa-microchip text-zinc-600"></i>`}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-xs font-bold text-white truncate">${item.name}</p>
              <span class="text-[11px] text-zinc-400">${item.brand} • ${item.category}</span>
            </div>
            <span class="font-mono text-xs font-bold text-ct-lime shrink-0">S/ ${price.toFixed(2)}</span>
          </button>
        `;
      }).join("");
    }


    function executeSearchPage() {
      const val = document.getElementById("header-search-input").value;
      document.getElementById("live-search-dropdown").classList.add("hidden");
      navigateTo("catalogo");
      document.getElementById("filter-search").value = val;
      applyCatalogFilters();
    }


    // Cerrar dropdown de búsqueda al hacer clic fuera
    document.addEventListener("click", (e) => {
      const dd = document.getElementById("live-search-dropdown");
      const inp = document.getElementById("header-search-input");
      if (dd && inp && !dd.contains(e.target) && e.target !== inp) {
        dd.classList.add("hidden");
      }
    });


    function populateBrandFilter() {
      const brandSel = document.getElementById("filter-brand");
      const current = brandSel.value;
      const brands = [...new Set(getPublicProducts().map(p => p.brand).filter(Boolean))].sort();
      brandSel.innerHTML = `<option value="Todas">Todas las marcas</option>` +
        brands.map(b => `<option value="${b}">${b}</option>`).join("");
      if (brands.includes(current)) brandSel.value = current;
    }


    function applyCatalogFilters() {
      const grid = document.getElementById("catalog-products-grid");
      const countEl = document.getElementById("catalog-count");
      const publicItems = getPublicProducts();

      // Si no hay ningún producto real registrado aún, mostrar las plantillas estructurales
      if (publicItems.length === 0) {
        countEl.textContent = "0 (Mostrando plantillas estructurales)";
        grid.innerHTML = STRUCTURAL_PLACEHOLDERS.map(createProductCardHTML).join("");
        return;
      }

      const search = document.getElementById("filter-search").value.trim().toLowerCase();
      const cat = document.getElementById("filter-category").value;
      const brand = document.getElementById("filter-brand").value;
      const minP = parseFloat(document.getElementById("filter-min-price").value);
      const maxP = parseFloat(document.getElementById("filter-max-price").value);
      const avail = document.getElementById("filter-availability").value;
      const sort = document.getElementById("filter-sort").value;

      let filtered = publicItems.filter(p => {
        const effPrice = (p.offerPrice && Number(p.offerPrice) > 0) ? Number(p.offerPrice) : Number(p.price);
        if (search && !(p.name.toLowerCase().includes(search) || p.brand.toLowerCase().includes(search) || p.sku.toLowerCase().includes(search))) return false;
        if (cat !== "Todas" && p.category !== cat) return false;
        if (brand !== "Todas" && p.brand !== brand) return false;
        if (!isNaN(minP) && effPrice < minP) return false;
        if (!isNaN(maxP) && effPrice > maxP) return false;
        if (avail === "in_stock" && (p.status === "agotado" || Number(p.stock) <= 0)) return false;
        if (avail === "low_stock" && (Number(p.stock) <= 0 || Number(p.stock) > 3)) return false;
        if (avail === "offer" && !(p.offerPrice && Number(p.offerPrice) > 0 && Number(p.offerPrice) < Number(p.price))) return false;
        return true;
      });

      if (sort === "price_asc") {
        filtered.sort((a, b) => ((a.offerPrice || a.price) - (b.offerPrice || b.price)));
      } else if (sort === "price_desc") {
        filtered.sort((a, b) => ((b.offerPrice || b.price) - (a.offerPrice || a.price)));
      } else {
        filtered.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      }

      countEl.textContent = filtered.length;

      if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="col-span-full p-8 rounded-2xl bg-ct-card border border-ct-border text-center text-sm text-zinc-400">
            No existen productos que coincidan con los filtros seleccionados.
          </div>
        `;
      } else {
        grid.innerHTML = filtered.map(createProductCardHTML).join("");
      }
    }


    function resetCatalogFilters() {
      document.getElementById("filter-search").value = "";
      document.getElementById("filter-category").value = "Todas";
      document.getElementById("filter-brand").value = "Todas";
      document.getElementById("filter-min-price").value = "";
      document.getElementById("filter-max-price").value = "";
      document.getElementById("filter-availability").value = "all";
      document.getElementById("filter-sort").value = "newest";
      applyCatalogFilters();
    }


    // ---------------------------------------------------------------------
    // 8. CARRITO DE COMPRAS Y WHATSAPP 933088912 (cart.js + whatsapp.js - Punto 7)
    // ---------------------------------------------------------------------
    function saveCartStorage() {
      localStorage.setItem("ct_cart_v1", JSON.stringify(cart));
      updateCartBadge();
    }


    function updateCartBadge() {
      const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);
      document.getElementById("cart-badge-count").textContent = totalQty;
    }


    function validateCartAgainstInventory() {
      // Retirar productos eliminados o desactivados y ajustar si exceden stock actual
      cart = cart.filter(cItem => {
        const prod = productsCache.find(p => p.id === cItem.id && p.status === "activo" && Number(p.stock) > 0);
        if (!prod) return false;
        if (cItem.qty > Number(prod.stock)) cItem.qty = Number(prod.stock);
        return true;
      });
      saveCartStorage();
    }


    function addToCart(productId) {
      const prod = productsCache.find(p => p.id === productId);
      if (!prod || prod.status !== "activo" || Number(prod.stock) <= 0) {
        showToast("Este producto no tiene stock disponible.", "error");
        return;
      }

      const existing = cart.find(c => c.id === productId);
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
      showToast(`"${prod.name}" agregado al carrito.`);
    }


    function updateCartQty(productId, delta) {
      const idx = cart.findIndex(c => c.id === productId);
      if (idx === -1) return;
      const prod = productsCache.find(p => p.id === productId);
      if (!prod) return;

      const newQty = cart[idx].qty + delta;
      if (newQty <= 0) {
        cart.splice(idx, 1);
      } else if (newQty > Number(prod.stock)) {
        showToast(`Solo hay ${prod.stock} unidades en stock.`, "error");
        return;
      } else {
        cart[idx].qty = newQty;
      }

      saveCartStorage();
      renderCartView();
    }


    function removeFromCart(productId) {
      cart = cart.filter(c => c.id !== productId);
      saveCartStorage();
      renderCartView();
      showToast("Producto retirado del carrito.");
    }


    function clearCart() {
      cart = [];
      saveCartStorage();
      renderCartView();
      showToast("Carrito vaciado.");
    }


    function renderCartView() {
      const container = document.getElementById("cart-items-container");
      const subEl = document.getElementById("cart-subtotal");
      const totEl = document.getElementById("cart-total");

      if (cart.length === 0) {
        container.innerHTML = `
          <div class="p-10 rounded-2xl bg-ct-card border border-ct-border text-center space-y-3">
            <i class="fa-solid fa-cart-shopping text-4xl text-zinc-600"></i>
            <h3 class="font-bold text-white">Tu carrito está vacío</h3>
            <p class="text-xs text-zinc-400">Agrega productos desde el catálogo para calcular tu pedido y enviarlo por WhatsApp.</p>
            <button onclick="seguirComprando()" class="px-5 py-2.5 rounded-xl bg-ct-lime text-black font-bold text-xs">
              Ver productos
            </button>
          </div>
        `;
        subEl.textContent = "S/ 0.00";
        totEl.textContent = "S/ 0.00";
        return;
      }

      let subtotal = 0;

      container.innerHTML = cart.map(cItem => {
        const prod = productsCache.find(p => p.id === cItem.id);
        if (!prod) return "";
        const unitPrice = (prod.offerPrice && Number(prod.offerPrice) > 0) ? Number(prod.offerPrice) : Number(prod.price);
        const itemSub = unitPrice * cItem.qty;
        subtotal += itemSub;

        return `
          <div class="p-4 rounded-2xl bg-ct-card border border-ct-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div class="flex items-center gap-3.5">
              <div class="w-16 h-16 rounded-xl bg-ct-black border border-ct-border flex items-center justify-center shrink-0 overflow-hidden">
                ${prod.image ? `<img src="${prod.image}" class="w-full h-full object-contain p-1" />` : `<i class="fa-solid fa-microchip text-zinc-600"></i>`}
              </div>
              <div>
                <span class="font-mono text-[10px] text-zinc-500">${prod.sku}</span>
                <h3 class="font-bold text-white text-sm">${prod.name}</h3>
                <span class="text-xs text-ct-lime font-mono">Unitario: S/ ${unitPrice.toFixed(2)}</span>
              </div>
            </div>

            <div class="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 pt-2 sm:pt-0 border-t sm:border-0 border-ct-border">
              <div class="flex items-center gap-2 bg-ct-black border border-ct-border rounded-xl p-1">
                <button onclick="updateCartQty('${prod.id}', -1)" class="w-7 h-7 rounded-lg hover:bg-ct-card text-zinc-300 font-bold">-</button>
                <span class="w-7 text-center font-mono text-xs font-bold text-white">${cItem.qty}</span>
                <button onclick="updateCartQty('${prod.id}', 1)" class="w-7 h-7 rounded-lg hover:bg-ct-card text-ct-lime font-bold">+</button>
              </div>
              <span class="font-mono font-bold text-sm text-white min-w-[85px] text-right">S/ ${itemSub.toFixed(2)}</span>
              <button onclick="removeFromCart('${prod.id}')" title="Eliminar" class="text-zinc-500 hover:text-red-400 p-1.5">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </div>
        `;
      }).join("");

      subEl.textContent = `S/ ${subtotal.toFixed(2)}`;
      totEl.textContent = `S/ ${subtotal.toFixed(2)}`;
    }


    function checkoutWhatsApp() {
      validateCartAgainstInventory();
      if (cart.length === 0) {
        showToast("Agrega al menos un producto disponible antes de finalizar.", "error");
        return;
      }

      const payment = document.getElementById("cart-payment-method").value;
      const delivery = document.getElementById("cart-delivery-method").value;
      const orderCode = `CT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

      let total = 0;
      let lines = [
        `*PEDIDO WEB — CRAZY TECHNOLOGY*`,
        `Código Ref: ${orderCode}`,
        `--------------------------------`,
      ];

      cart.forEach((cItem, idx) => {
        const prod = productsCache.find(p => p.id === cItem.id);
        if (!prod) return;
        const unitPrice = (prod.offerPrice && Number(prod.offerPrice) > 0) ? Number(prod.offerPrice) : Number(prod.price);
        const sub = unitPrice * cItem.qty;
        total += sub;

        lines.push(`${idx + 1}. *${prod.name}* (SKU: ${prod.sku})`);
        lines.push(`   Cantidad: ${cItem.qty} x S/ ${unitPrice.toFixed(2)} = *S/ ${sub.toFixed(2)}*`);
      });

      lines.push(`--------------------------------`);
      lines.push(`*TOTAL ESTIMADO: S/ ${total.toFixed(2)}*`);
      lines.push(`Método de pago: ${payment}`);
      lines.push(`Modalidad: ${delivery}`);
      lines.push(`\n_Nota: Solicito confirmación de disponibilidad y coordinación de pago._`);

      const encodedMsg = encodeURIComponent(lines.join("\n"));
      window.open(`https://wa.me/51933088912?text=${encodedMsg}`, "_blank", "noopener");
    }


    // ---------------------------------------------------------------------
    // 9. SERVICIO TÉCNICO Y LIBRO DE RECLAMACIONES (Puntos 11 y 14)
    // ---------------------------------------------------------------------
    function renderTechServices() {
      const grid = document.getElementById("tech-services-grid");
      grid.innerHTML = TECH_SERVICES.map(srv => {
        const msg = encodeURIComponent(`Hola Crazy Technology, solicito cotización para el servicio técnico:\n• *${srv.title}*`);
        return `
          <div class="p-6 rounded-2xl bg-ct-card border border-ct-border hover:border-ct-lime/60 flex flex-col justify-between gap-4 transition">
            <div>
              <div class="w-11 h-11 rounded-xl bg-ct-lime/15 text-ct-lime flex items-center justify-center mb-4">
                <i class="${srv.brand ? "fa-brands" : "fa-solid"} ${srv.icon} text-lg"></i>
              </div>
              <h3 class="font-bold text-white text-base mb-2">${srv.title}</h3>
              <p class="text-xs text-zinc-400 leading-relaxed">${srv.desc}</p>
            </div>
            <a href="https://wa.me/51933088912?text=${msg}" target="_blank" rel="noopener" class="w-full py-2.5 px-4 rounded-xl bg-ct-black hover:bg-ct-lime border border-ct-lime/40 text-ct-lime hover:text-black font-bold text-xs text-center transition flex items-center justify-center gap-2">
              <i class="fa-brands fa-whatsapp text-sm"></i>
              <span>Solicitar cotización por WhatsApp</span>
            </a>
          </div>
        `;
      }).join("");
    }


    function submitClaimForm(e) {
      e.preventDefault();
      const code = `LR-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
      const data = {
        Consumidor: document.getElementById("claim-name").value,
        Documento: document.getElementById("claim-doc").value,
        Teléfono: document.getElementById("claim-phone").value,
        Correo: document.getElementById("claim-email").value,
        "Bien / Servicio": document.getElementById("claim-item").value,
        Tipo: document.getElementById("claim-type").value,
        Fecha: document.getElementById("claim-date").value,
        Hechos: document.getElementById("claim-facts").value,
        Pedido: document.getElementById("claim-request").value
      };

      document.getElementById("receipt-code").textContent = code;
      document.getElementById("receipt-details").innerHTML = Object.entries(data)
        .map(([k, v]) => `<div><strong class="text-white">${k}:</strong> ${v}</div>`)
        .join("");

      const box = document.getElementById("claim-receipt-box");
      box.classList.remove("hidden");

      const waText = encodeURIComponent(
        `*HOJA DE RECLAMACIÓN (${code}) — CRAZY TECHNOLOGY*\n` +
        Object.entries(data).map(([k, v]) => `• ${k}: ${v}`).join("\n")
      );
      document.getElementById("btn-send-claim-wa").onclick = () => {
        window.open(`https://wa.me/51933088912?text=${waText}`, "_blank", "noopener");
      };

      showToast(`Constancia ${code} generada localmente.`);
    }


    // ---------------------------------------------------------------------
    // 13. MODALES VISUALES Y TOASTS
    // ---------------------------------------------------------------------
    function openAuthModal() {
      const m = document.getElementById("auth-modal");
      m.classList.remove("hidden");
      m.classList.add("flex");
    }

    function closeAuthModal() {
      const m = document.getElementById("auth-modal");
      m.classList.add("hidden");
      m.classList.remove("flex");
    }

    function switchAuthTab(tab) {
      const isReg = tab === "register";
      document.getElementById("auth-name-field").classList.toggle("hidden", !isReg);
      document.getElementById("tab-login").className = !isReg ? "flex-1 py-2 rounded-lg bg-ct-lime text-black font-bold" : "flex-1 py-2 rounded-lg text-zinc-400";
      document.getElementById("tab-register").className = isReg ? "flex-1 py-2 rounded-lg bg-ct-lime text-black font-bold" : "flex-1 py-2 rounded-lg text-zinc-400";
    }

// ---------------------------------------------------------------------
// INICIO DE LA TIENDA: lee catalogo.json publicado (sin costos, sin IndexedDB)
// ---------------------------------------------------------------------
// Une catalogo.json (datos fijos) con stock.json (precio, oferta, stock y estado, que cambian seguido)
async function fetchCatalogAndStock() {
  const bust = "?v=" + Date.now();
  const [cRes, sRes] = await Promise.all([
    fetch("catalogo.json" + bust, { cache: "no-cache" }),
    fetch("stock.json" + bust, { cache: "no-cache" }).catch(() => null)
  ]);
  if (!cRes.ok) throw new Error("HTTP " + cRes.status);
  const data = await cRes.json();
  if (!Array.isArray(data.products)) throw new Error("catalogo.json sin lista de productos");
  let items = null;
  if (sRes && sRes.ok) { try { items = (await sRes.json()).items || null; } catch (e) {} }
  const merged = data.products.map((p) => {
    // Si stock.json no se pudo leer, se usan los valores que traiga catalogo.json (versión anterior)
    const st = items ? (items[p.id] || { price: 0, offerPrice: null, stock: 0, status: "agotado" }) : {};
    return Object.assign({ price: 0, offerPrice: null, stock: 0, status: "agotado" }, p, st);
  });
  return { merged, stockKey: items ? JSON.stringify(items) : "" };
}

let _stockKey = "";

async function loadStoreCatalog() {
  try {
    const { merged, stockKey } = await fetchCatalogAndStock();
    productsCache = merged;
    _stockKey = stockKey;
  } catch (err) {
    productsCache = [];
    showToast("No se pudo cargar el catálogo (catalogo.json).", "error");
  }
  validateCartAgainstInventory();
  updateCartBadge();
  renderHomeProducts();
  populateBrandFilter();
  applyCatalogFilters();
  renderCartView();
}

// Revisa stock.json cada minuto (y al volver a la pestaña). Solo redibuja si algo cambió.
async function refreshStoreStock() {
  try {
    const { merged, stockKey } = await fetchCatalogAndStock();
    if (!stockKey || stockKey === _stockKey) return;
    _stockKey = stockKey;
    productsCache = merged;
    validateCartAgainstInventory();
    updateCartBadge();
    renderHomeProducts();
    applyCatalogFilters();
    renderCartView();
    if (typeof renderRoute === "function") renderRoute({ keepScroll: true });
  } catch (e) { /* sin conexión: se mantiene lo que ya se ve */ }
}
setInterval(() => { if (!document.hidden) refreshStoreStock(); }, 60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshStoreStock(); });


async function initStore() {
  renderNavigationTaxonomy();
  renderHomeGroups();
  renderTechServices();
  document.getElementById("claim-date").value = new Date().toISOString().slice(0, 10);
  await loadStoreCatalog();
}

// initStore() se ejecuta desde js/mejoras.js
