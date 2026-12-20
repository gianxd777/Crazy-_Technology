// Panel privado (admin.html).
// Productos, precios y stock viven en GitHub (stock.json / catalogo.json) y se ven al instante en la caja y en la tienda.
// Las ventas viven en el repositorio privado. Los COSTOS viven solo en el IndexedDB de este navegador (nunca se suben).


    // ---------------------------------------------------------------------
    // 2. IndexedDB local: costos (privados) + datos antiguos de versiones previas
    // ---------------------------------------------------------------------
    const DB_NAME = "CrazyTechnologyDB_v1";

    const DB_VERSION = 3;

    const STORE_PRODUCTS = "products";

    const STORE_DAILY_SALES = "daily_sales";

    const STORE_COSTS = "costs";   // costos privados por producto (solo en este navegador)


    const ProductRepository = {
      openDB() {
        return new Promise((resolve, reject) => {
          const request = indexedDB.open(DB_NAME, DB_VERSION);
          request.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(STORE_PRODUCTS)) {
              db.createObjectStore(STORE_PRODUCTS, { keyPath: "id" });
            }
            if (!db.objectStoreNames.contains(STORE_DAILY_SALES)) {
              db.createObjectStore(STORE_DAILY_SALES, { keyPath: "id" });
            }
            if (!db.objectStoreNames.contains(STORE_COSTS)) {
              db.createObjectStore(STORE_COSTS, { keyPath: "id" });
            }
          };
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
      },

      async getAllFromStore(storeName, fallbackKey) {
        try {
          const db = await this.openDB();
          return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, "readonly");
            const req = tx.objectStore(storeName).getAll();
            req.onsuccess = () => resolve(req.result || []);
            req.onerror = () => reject(req.error);
          });
        } catch (err) {
          return JSON.parse(localStorage.getItem(fallbackKey) || "[]");
        }
      },

      async putInStore(storeName, fallbackKey, item) {
        try {
          const db = await this.openDB();
          return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, "readwrite");
            tx.objectStore(storeName).put(item);
            tx.oncomplete = () => resolve(item);
            tx.onerror = () => reject(tx.error);
          });
        } catch (err) {
          const list = JSON.parse(localStorage.getItem(fallbackKey) || "[]");
          const idx = list.findIndex(p => p.id === item.id);
          if (idx >= 0) list[idx] = item; else list.push(item);
          localStorage.setItem(fallbackKey, JSON.stringify(list));
          return item;
        }
      },

      async deleteFromStore(storeName, fallbackKey, id) {
        try {
          const db = await this.openDB();
          return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, "readwrite");
            tx.objectStore(storeName).delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
          });
        } catch (err) {
          const list = JSON.parse(localStorage.getItem(fallbackKey) || "[]").filter(p => p.id !== id);
          localStorage.setItem(fallbackKey, JSON.stringify(list));
        }
      },

      getAll() {
        return this.getAllFromStore(STORE_PRODUCTS, "ct_products_fallback");
      },
      save(product) {
        return this.putInStore(STORE_PRODUCTS, "ct_products_fallback", product);
      },
      delete(id) {
        return this.deleteFromStore(STORE_PRODUCTS, "ct_products_fallback", id);
      },
      getAllSales() {
        return this.getAllFromStore(STORE_DAILY_SALES, "ct_sales_fallback");
      },
      saveSale(sale) {
        return this.putInStore(STORE_DAILY_SALES, "ct_sales_fallback", sale);
      },
      deleteSale(id) {
        return this.deleteFromStore(STORE_DAILY_SALES, "ct_sales_fallback", id);
      },

      async replaceAll(items, sales = null) {
        const db = await this.openDB();
        return new Promise((resolve, reject) => {
          const stores = sales ? [STORE_PRODUCTS, STORE_DAILY_SALES] : [STORE_PRODUCTS];
          const tx = db.transaction(stores, "readwrite");
          const prodStore = tx.objectStore(STORE_PRODUCTS);
          prodStore.clear();
          items.forEach(item => prodStore.put(item));
          if (sales) {
            const saleStore = tx.objectStore(STORE_DAILY_SALES);
            saleStore.clear();
            sales.forEach(s => saleStore.put(s));
          }
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      }
    };


    function switchAdminTab(tabName) {
      ["inventory", "daily-budget", "backups"].forEach(t => {
        document.getElementById(`admin-tab-${t}`).classList.add("hidden");
        const btn = document.getElementById(`admin-tab-btn-${t}`);
        btn.className = "px-4 py-2 rounded-xl bg-ct-card border border-ct-border text-zinc-300 hover:border-ct-lime transition";
      });
      document.getElementById(`admin-tab-${tabName}`).classList.remove("hidden");
      document.getElementById(`admin-tab-btn-${tabName}`).className = "px-4 py-2 rounded-xl bg-ct-lime text-black font-bold transition";
    }


    function renderAdminDashboard() {
      const total = productsCache.length;
      const active = productsCache.filter(p => p.status === "activo").length;
      const out = productsCache.filter(p => p.status === "agotado" || Number(p.stock) <= 0).length;
      const low = productsCache.filter(p => p.status === "activo" && Number(p.stock) > 0 && Number(p.stock) <= 3).length;
      const offers = productsCache.filter(p => p.offerPrice && Number(p.offerPrice) > 0 && Number(p.offerPrice) < Number(p.price)).length;

      let totalCost = 0;
      let totalSaleValue = 0;

      productsCache.forEach(p => {
        const qty = Number(p.stock) || 0;
        const cost = Number(p.costPrice) || 0;
        const effSale = (p.offerPrice && Number(p.offerPrice) > 0 && Number(p.offerPrice) < Number(p.price))
          ? Number(p.offerPrice)
          : (Number(p.price) || 0);
        totalCost += cost * qty;
        totalSaleValue += effSale * qty;
      });

      const projectedProfit = totalSaleValue - totalCost;

      document.getElementById("kpi-total").textContent = total;
      document.getElementById("kpi-active").textContent = active;
      document.getElementById("kpi-out").textContent = out;
      document.getElementById("kpi-low").textContent = low;
      document.getElementById("kpi-offers").textContent = offers;
      document.getElementById("kpi-cost-total").textContent = `S/ ${totalCost.toFixed(2)}`;
      document.getElementById("kpi-value").textContent = `S/ ${totalSaleValue.toFixed(2)}`;
      document.getElementById("kpi-profit-total").textContent = `S/ ${projectedProfit.toFixed(2)}`;
    }


    function renderAdminTable() {
      const tbody = document.getElementById("admin-table-body");
      const q = (document.getElementById("admin-search").value || "").trim().toLowerCase();
      const cat = document.getElementById("admin-filter-category").value;
      const status = document.getElementById("admin-filter-status").value;

      const filtered = productsCache.filter(p => {
        if (q && !(p.sku.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q))) return false;
        if (cat !== "Todas" && p.category !== cat) return false;
        if (status === "activo" && p.status !== "activo") return false;
        if (status === "agotado" && !(p.status === "agotado" || Number(p.stock) <= 0)) return false;
        if (status === "inactivo" && p.status !== "inactivo") return false;
        if (status === "low" && !(Number(p.stock) > 0 && Number(p.stock) <= 3)) return false;
        return true;
      });

      if (filtered.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="8" class="py-10 px-4 text-center text-zinc-400">
              No hay productos registrados todavía. Haz clic en <strong class="text-ct-lime">"+ Nuevo Producto"</strong> para cargar tu inventario con costo de compra, precio de venta y margen de ganancia.
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = filtered.map(p => {
        const isLow = Number(p.stock) > 0 && Number(p.stock) <= 3;
        const cost = Number(p.costPrice) || 0;
        const hasOffer = p.offerPrice && Number(p.offerPrice) > 0 && Number(p.offerPrice) < Number(p.price);
        const activePrice = hasOffer ? Number(p.offerPrice) : Number(p.price);
        const unitProfit = activePrice - cost;
        const marginPct = activePrice > 0 ? ((unitProfit / activePrice) * 100).toFixed(1) : "0.0";

        return `
          <tr class="hover:bg-white/[0.02]">
            <td class="py-3 px-4">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-ct-black border border-ct-border flex items-center justify-center shrink-0 overflow-hidden">
                  ${p.image ? `<img src="${p.image}" class="w-full h-full object-contain" />` : `<i class="fa-solid fa-image text-zinc-600"></i>`}
                </div>
                <div>
                  <span class="font-mono text-[10px] text-ct-lime block">${p.sku}</span>
                  <strong class="text-white block">${p.name}</strong>
                  <span class="text-[10px] text-zinc-500">${p.brand}</span>
                </div>
              </div>
            </td>
            <td class="py-3 px-4 text-[11px] text-zinc-400">${p.category}</td>
            <td class="py-3 px-4 font-mono text-amber-300">S/ ${cost.toFixed(2)}</td>
            <td class="py-3 px-4 font-mono">
              ${hasOffer
                ? `<span class="text-[10px] text-zinc-500 line-through block">S/ ${Number(p.price).toFixed(2)}</span><span class="text-ct-lime font-bold">S/ ${Number(p.offerPrice).toFixed(2)}</span>`
                : `<span class="text-white">S/ ${Number(p.price).toFixed(2)}</span>`
              }
            </td>
            <td class="py-3 px-4 font-mono">
              <span class="${unitProfit >= 0 ? 'text-ct-lime' : 'text-red-400'} font-bold block">S/ ${unitProfit.toFixed(2)}</span>
              <span class="text-[10px] text-zinc-500">${marginPct}% margen</span>
            </td>
            <td class="py-3 px-4">
              <div class="inline-flex items-center gap-1.5 bg-ct-black border border-ct-border rounded-lg p-1">
                <button onclick="adjustStock('${p.id}', -1)" class="w-6 h-6 rounded bg-ct-card hover:text-ct-lime font-bold">-</button>
                <span class="w-8 text-center font-mono font-bold ${isLow ? 'text-amber-400' : 'text-white'}">${p.stock}</span>
                <button onclick="adjustStock('${p.id}', 1)" class="w-6 h-6 rounded bg-ct-card hover:text-ct-lime font-bold">+</button>
              </div>
            </td>
            <td class="py-3 px-4">
              <button onclick="toggleProductStatus('${p.id}')" class="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                p.status === 'activo' ? 'bg-ct-lime/15 text-ct-lime border border-ct-lime/40' :
                p.status === 'agotado' ? 'bg-red-500/15 text-red-400 border border-red-500/40' :
                'bg-zinc-800 text-zinc-400'
              }">
                ${p.status}
              </button>
            </td>
            <td class="py-3 px-4 text-right space-x-1">
              <button onclick="editAdminProduct('${p.id}')" title="Editar" class="p-2 rounded-lg bg-ct-black border border-ct-border hover:border-ct-lime text-zinc-300 hover:text-ct-lime">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button onclick="deleteAdminProduct('${p.id}')" title="Eliminar" class="p-2 rounded-lg bg-ct-black border border-ct-border hover:border-red-500 text-zinc-300 hover:text-red-400">
                <i class="fa-solid fa-trash"></i>
              </button>
            </td>
          </tr>
        `;
      }).join("");
    }


    function updateLiveProfitPreview() {
      const cost = parseFloat(document.getElementById("prod-cost-price").value) || 0;
      const normal = parseFloat(document.getElementById("prod-price").value) || 0;
      const offer = parseFloat(document.getElementById("prod-offer-price").value) || 0;
      const sale = (offer > 0 && offer < normal) ? offer : normal;
      const profit = sale - cost;
      const margin = sale > 0 ? ((profit / sale) * 100).toFixed(1) : "0.0";

      const el = document.getElementById("live-profit-preview");
      el.textContent = `Ganancia unitaria: S/ ${profit.toFixed(2)} (${margin}%)`;
      el.className = `font-mono font-bold ${profit >= 0 ? "text-ct-lime" : "text-red-400"}`;
    }

    // Compresión automática de fotografía a WebP mediante HTML5 Canvas
    function handleImageCompress(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_SIZE = 700;
          let w = img.width;
          let h = img.height;
          if (w > h && w > MAX_SIZE) { h *= MAX_SIZE / w; w = MAX_SIZE; }
          else if (h > MAX_SIZE) { w *= MAX_SIZE / h; h = MAX_SIZE; }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          const webpDataUrl = canvas.toDataURL("image/webp", 0.8);
          document.getElementById("prod-image-data").value = webpDataUrl;
          showToast("Fotografía optimizada a WebP correctamente.");
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }


    function openProductFormModal() {
      document.getElementById("product-modal-title").textContent = "Registrar Nuevo Producto";
      document.getElementById("admin-product-form").reset();
      document.getElementById("prod-id").value = "";
      document.getElementById("prod-image-data").value = "";
      editOrig = null;
      updateLiveProfitPreview();
      const modal = document.getElementById("product-form-modal");
      modal.classList.remove("hidden");
      modal.classList.add("flex");
    }


    function closeProductFormModal() {
      const modal = document.getElementById("product-form-modal");
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    }


    // ---------------------------------------------------------------------
    // Guardar / editar / eliminar productos (escribe en GitHub)
    // ---------------------------------------------------------------------
    let editOrig = null; // valores de stock y estado cuando se abrió el formulario (para no pisar ventas hechas mientras tanto)

    function cfgRepo() { return CTGH.getConfig().repo; }

    function setBusy(on, text) {
      const el = document.getElementById("admin-busy");
      if (!el) return;
      el.textContent = text || "";
      el.classList.toggle("hidden", !on);
    }

    async function saveAdminProduct(e) {
      e.preventDefault();
      const idField = document.getElementById("prod-id").value;
      const isNew = !idField;
      const id = idField || `prod_${Date.now()}`;
      const sku = document.getElementById("prod-sku").value.trim().toUpperCase();

      const duplicate = productsCache.find(p => p.sku.toUpperCase() === sku && p.id !== id);
      if (duplicate) {
        showToast(`El código SKU "${sku}" ya está registrado.`, "error");
        return;
      }

      const stockVal = parseInt(document.getElementById("prod-stock").value, 10) || 0;
      const statusVal = document.getElementById("prod-status").value;
      const stockChanged = isNew || !editOrig || stockVal !== editOrig.stock;
      const statusChanged = isNew || !editOrig || statusVal !== editOrig.status;
      const offerRaw = document.getElementById("prod-offer-price").value;
      const price = parseFloat(document.getElementById("prod-price").value) || 0;
      const offerPrice = offerRaw ? parseFloat(offerRaw) : null;
      const costPrice = parseFloat(document.getElementById("prod-cost-price").value) || 0;
      let image = document.getElementById("prod-image-data").value || "";

      const submitBtn = document.querySelector("#admin-product-form button[type=submit]");
      submitBtn.disabled = true;
      try {
        if (image.startsWith("data:")) {
          setBusy(true, "Subiendo foto...");
          const mime = (image.match(/^data:image\/(\w+);/) || [])[1] || "webp";
          const ext = mime === "jpeg" ? "jpg" : mime;
          await CTGH.putBinary(cfgRepo(), `img/${id}.${ext}`, image.split(",")[1], `Foto de ${sku}`);
          image = `img/${id}.${ext}?v=${Date.now()}`;
        }

        setBusy(true, "Guardando en GitHub...");
        const existing = productsCache.find(p => p.id === id);
        if (!image && existing) image = existing.image || "";   // sin foto nueva: se conserva la actual
        const catalogEntry = {
          id, sku,
          brand: document.getElementById("prod-brand").value.trim(),
          name: document.getElementById("prod-name").value.trim(),
          category: document.getElementById("prod-category").value,
          desc: document.getElementById("prod-desc").value.trim(),
          image,
          createdAt: (existing && existing.createdAt) || Date.now()
        };
        await CTGH.updateJson(cfgRepo(), "catalogo.json", (cat) => {
          cat.products = cat.products || [];
          const i = cat.products.findIndex(p => p.id === id);
          if (i >= 0) cat.products[i] = catalogEntry; else cat.products.push(catalogEntry);
          cat.updatedAt = new Date().toISOString();
        }, { createWith: CTGH.emptyCatalog, message: `Producto ${sku}` });

        await CTGH.updateJson(cfgRepo(), "stock.json", (st) => {
          st.items = st.items || {};
          const prev = st.items[id];
          const stock = (stockChanged || !prev) ? stockVal : Number(prev.stock) || 0;
          let status = (statusChanged || !prev) ? statusVal : prev.status;
          if (stock === 0 && status === "activo") status = "agotado";
          st.items[id] = { price, offerPrice, stock, status };
          st.updatedAt = new Date().toISOString();
        }, { createWith: CTGH.emptyStock, message: `Precio/stock ${sku}` });

        await saveCost(id, sku, costPrice);
        closeProductFormModal();
        await refreshDataAndUI();
        showToast("Producto guardado. Ya se ve en la caja y en la tienda.");
      } catch (err) {
        showToast("No se pudo guardar: " + err.message, "error");
      } finally {
        submitBtn.disabled = false;
        setBusy(false);
      }
    }


    function editAdminProduct(id) {
      const p = productsCache.find(item => item.id === id);
      if (!p) return;
      editOrig = { stock: Number(p.stock) || 0, status: p.status };
      document.getElementById("product-modal-title").textContent = `Editar Producto (${p.sku})`;
      document.getElementById("prod-id").value = p.id;
      document.getElementById("prod-sku").value = p.sku;
      document.getElementById("prod-brand").value = p.brand;
      document.getElementById("prod-name").value = p.name;
      document.getElementById("prod-category").value = p.category;
      document.getElementById("prod-status").value = p.status;
      document.getElementById("prod-cost-price").value = p.costPrice || 0;
      document.getElementById("prod-price").value = p.price;
      document.getElementById("prod-offer-price").value = p.offerPrice || "";
      document.getElementById("prod-stock").value = p.stock;
      document.getElementById("prod-desc").value = p.desc || "";
      document.getElementById("prod-image-data").value = "";   // vacío = se conserva la foto actual
      updateLiveProfitPreview();

      const modal = document.getElementById("product-form-modal");
      modal.classList.remove("hidden");
      modal.classList.add("flex");
    }


    // Cambia el stock con la versión más reciente de stock.json (no pisa ventas de otros locales)
    async function adjustStock(id, delta) {
      const p = productsCache.find(item => item.id === id);
      if (!p) return;
      try {
        const { data } = await CTGH.updateJson(cfgRepo(), "stock.json", (st) => {
          const it = st.items && st.items[id];
          if (!it) throw new Error("El producto no está en stock.json");
          it.stock = Math.max(0, (Number(it.stock) || 0) + delta);
          if (it.stock === 0 && it.status === "activo") it.status = "agotado";
          if (it.stock > 0 && it.status === "agotado") it.status = "activo";
          st.updatedAt = new Date().toISOString();
        }, { message: `Stock ${p.sku} ${delta > 0 ? "+" : ""}${delta}` });
        Object.assign(p, data.items[id]);
        renderAdminDashboard(); renderAdminTable(); populateSaleProductSelect();
      } catch (err) {
        showToast("No se pudo cambiar el stock: " + err.message, "error");
      }
    }


    async function toggleProductStatus(id) {
      const p = productsCache.find(item => item.id === id);
      if (!p) return;
      const order = ["activo", "agotado", "inactivo"];
      try {
        const { data } = await CTGH.updateJson(cfgRepo(), "stock.json", (st) => {
          const it = st.items && st.items[id];
          if (!it) throw new Error("El producto no está en stock.json");
          it.status = order[(order.indexOf(it.status) + 1) % order.length];
          st.updatedAt = new Date().toISOString();
        }, { message: `Estado ${p.sku}` });
        Object.assign(p, data.items[id]);
        renderAdminDashboard(); renderAdminTable();
      } catch (err) {
        showToast("No se pudo cambiar el estado: " + err.message, "error");
      }
    }


    async function deleteAdminProduct(id) {
      const p = productsCache.find(item => item.id === id);
      if (!p) return;
      if (!confirm(`¿Eliminar "${p.name}" (${p.sku}) de la tienda, la caja y el inventario? Si solo quieres ocultarlo, cámbialo a Inactivo.`)) return;
      try {
        await CTGH.updateJson(cfgRepo(), "catalogo.json", (cat) => { cat.products = (cat.products || []).filter(x => x.id !== id); cat.updatedAt = new Date().toISOString(); }, { message: `Elimina ${p.sku}` });
        await CTGH.updateJson(cfgRepo(), "stock.json", (st) => { if (st.items) delete st.items[id]; st.updatedAt = new Date().toISOString(); }, { message: `Elimina ${p.sku}` });
        // el costo se conserva a propósito: sirve para calcular la ganancia de ventas pasadas
        await refreshDataAndUI();
        showToast("Producto eliminado.");
      } catch (err) {
        showToast("No se pudo eliminar: " + err.message, "error");
      }
    }


    // ---------------------------------------------------------------------
    // 11. PRESUPUESTO Y CORTE DIARIO (ventas guardadas en el repositorio privado)
    // ---------------------------------------------------------------------
    function populateSaleProductSelect() {
      const sel = document.getElementById("sale-product-select");
      if (!sel) return;
      const keep = sel.value;
      sel.innerHTML = `<option value="">Selecciona un producto del inventario...</option>` +
        productsCache.map(p => `<option value="${p.id}">[${p.sku}] ${p.name} (Stock: ${p.stock})</option>`).join("");
      sel.value = keep;
      const loc = document.getElementById("sale-local");
      if (loc && !loc.options.length) loc.innerHTML = CT_LOCALES.map(l => `<option>${l}</option>`).join("");
    }


    function onSaleProductChange() {
      const id = document.getElementById("sale-product-select").value;
      const prod = productsCache.find(p => p.id === id);
      if (!prod) return;
      const effPrice = (prod.offerPrice && Number(prod.offerPrice) > 0 && Number(prod.offerPrice) < Number(prod.price))
        ? Number(prod.offerPrice)
        : Number(prod.price);
      document.getElementById("sale-unit-price").value = effPrice.toFixed(2);
    }


    async function registerDailySale(e) {
      e.preventDefault();
      const prodId = document.getElementById("sale-product-select").value;
      const prod = productsCache.find(p => p.id === prodId);
      if (!prod) return;

      const qty = parseInt(document.getElementById("sale-qty").value, 10) || 1;
      const saleUnit = parseFloat(document.getElementById("sale-unit-price").value) || 0;
      const deduct = document.getElementById("sale-deduct-stock").checked;
      const listPrice = (prod.offerPrice && Number(prod.offerPrice) > 0 && Number(prod.offerPrice) < Number(prod.price)) ? Number(prod.offerPrice) : Number(prod.price);
      const selectedDate = document.getElementById("daily-report-date").value || CTGH.localDate();

      try {
        await CTGH.sell({
          lines: [{ productId: prod.id, sku: prod.sku, name: prod.name, qty, listPrice, priceUnit: saleUnit, costUnit: Number(prod.costPrice) || 0 }],
          channel: document.getElementById("sale-channel").value,
          local: document.getElementById("sale-local").value,
          seller: "Admin",
          date: selectedDate,
          deductStock: deduct
        });
        document.getElementById("sale-qty").value = 1;
        await refreshDataAndUI();
        showToast("Venta confirmada agregada al presupuesto del día.");
      } catch (err) {
        if (err.code === "STOCK") showToast(`Stock insuficiente (${err.shortages[0].available} disponibles).`, "error");
        else showToast("No se pudo registrar: " + err.message, "error");
      }
    }


    // Venta antigua guardada solo en este navegador (versión anterior del admin)
    async function deleteDailySale(id) {
      await ProductRepository.deleteSale(id);
      await refreshDataAndUI();
      showToast("Registro eliminado del corte diario.");
    }


    // Anula la venta completa (todas sus líneas) y, si quieres, devuelve las unidades al stock
    async function annulSale(ticketId, date) {
      if (!confirm("¿Anular esta venta completa? Quedará marcada como anulada y no sumará al corte.")) return;
      const restore = confirm("¿Devolver las unidades al stock?\n\nAceptar = sí, vuelven al stock.\nCancelar = no, solo se anula la venta.");
      try {
        await CTGH.annulTicket(date, ticketId, restore);
        await refreshDataAndUI();
        showToast(restore ? "Venta anulada y stock devuelto." : "Venta anulada.");
      } catch (err) {
        showToast("No se pudo anular: " + err.message, "error");
      }
    }


    // Une ventas del repositorio privado (+ costo de este equipo) con las antiguas guardadas en el navegador
    async function loadSalesForDate(date) {
      const flat = [];
      let remote = [];
      try { remote = await CTGH.loadSales(date); } catch (err) { showToast("No se pudieron leer las ventas: " + err.message, "error"); }
      remote.forEach(t => t.lines.forEach((l, i) => {
        const cost = l.costUnit !== undefined ? Number(l.costUnit) : costOf(l.productId, l.sku);
        const unit = Number(l.priceUnit);
        const qty = Number(l.qty);
        flat.push({
          id: `${t.id}#${i}`, ticketId: t.id, remote: true, date: t.date, time: t.time,
          channel: t.channel, local: t.local, seller: t.seller, status: t.status, ref: t.ref,
          productId: l.productId, sku: l.sku, name: l.name, qty,
          costUnit: cost, saleUnit: unit, profitUnit: unit - cost,
          totalCost: cost * qty, totalRevenue: unit * qty, totalProfit: (unit - cost) * qty,
          discount: Number(l.listPrice) > unit
        });
      }));
      const legacy = (await ProductRepository.getAllSales()).filter(s => s.date === date).map(s => ({ ...s, remote: false, channel: s.channel || "local", local: s.local || "—" }));
      return flat.concat(legacy).sort((a, b) => String(a.time).localeCompare(String(b.time)));
    }


    async function changeReportDate() {
      dailySalesCache = await loadSalesForDate(document.getElementById("daily-report-date").value);
      renderDailyBudget();
    }


    function renderDailyBudget() {
      const dateFilter = document.getElementById("daily-report-date").value;
      const all = dailySalesCache.filter(s => s.date === dateFilter);
      const daySales = all.filter(s => s.status !== "anulada");

      const units = daySales.reduce((acc, s) => acc + Number(s.qty), 0);
      const cost = daySales.reduce((acc, s) => acc + Number(s.totalCost), 0);
      const revenue = daySales.reduce((acc, s) => acc + Number(s.totalRevenue), 0);
      const profit = daySales.reduce((acc, s) => acc + Number(s.totalProfit), 0);
      const margin = revenue > 0 ? ((profit / revenue) * 100).toFixed(1) : "0.0";

      document.getElementById("day-units").textContent = units;
      document.getElementById("day-cost").textContent = `S/ ${cost.toFixed(2)}`;
      document.getElementById("day-revenue").textContent = `S/ ${revenue.toFixed(2)}`;
      document.getElementById("day-profit").textContent = `S/ ${profit.toFixed(2)}`;
      document.getElementById("day-margin").textContent = `Margen: ${margin}%`;
      document.getElementById("day-records-count").textContent = `${all.length} registros`;

      // Resumen por canal y local
      const split = {};
      daySales.forEach(s => {
        const k = `${s.channel === "web" ? "Web" : "Presencial"} · ${s.local}`;
        split[k] = (split[k] || 0) + Number(s.totalRevenue);
      });
      const splitEl = document.getElementById("day-split");
      if (splitEl) {
        splitEl.innerHTML = Object.keys(split).length
          ? Object.entries(split).map(([k, v]) => `<span class="px-2.5 py-1 rounded-full bg-ct-black border border-ct-border text-zinc-300">${k}: <strong class="font-mono text-white">S/ ${v.toFixed(2)}</strong></span>`).join("")
          : "";
      }

      const tbody = document.getElementById("daily-sales-table-body");
      if (all.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="10" class="py-8 px-4 text-center text-zinc-400">
              No hay ventas confirmadas registradas para la fecha <strong>${dateFilter}</strong>.
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = all.map(s => {
        const annulled = s.status === "anulada";
        return `
        <tr class="hover:bg-white/[0.02] ${annulled ? "opacity-50" : ""}">
          <td class="py-3 px-4 font-mono text-zinc-400">${s.time}</td>
          <td class="py-3 px-4 text-[11px] text-zinc-300">
            ${s.channel === "web" ? '<i class="fa-brands fa-whatsapp text-ct-lime mr-1"></i>Web' : '<i class="fa-solid fa-store text-ct-lime mr-1"></i>Presencial'}
            <span class="block text-[10px] text-zinc-500">${s.local}${s.seller ? " · " + s.seller : ""}${s.ref ? " · " + s.ref : ""}</span>
            ${annulled ? '<span class="text-[10px] font-bold text-red-400">ANULADA</span>' : ""}
          </td>
          <td class="py-3 px-4">
            <span class="font-mono text-[10px] text-ct-lime block">${s.sku}</span>
            <strong class="text-white ${annulled ? "line-through" : ""}">${s.name}</strong>
          </td>
          <td class="py-3 px-4 font-mono font-bold text-white">${s.qty}</td>
          <td class="py-3 px-4 font-mono text-amber-300">S/ ${Number(s.costUnit).toFixed(2)}</td>
          <td class="py-3 px-4 font-mono text-white">S/ ${Number(s.saleUnit).toFixed(2)}${s.discount ? '<span class="block text-[10px] text-amber-400">con descuento</span>' : ""}</td>
          <td class="py-3 px-4 font-mono text-ct-lime">S/ ${Number(s.profitUnit).toFixed(2)}</td>
          <td class="py-3 px-4 font-mono font-bold text-white">S/ ${Number(s.totalRevenue).toFixed(2)}</td>
          <td class="py-3 px-4 font-mono font-bold text-ct-lime">S/ ${Number(s.totalProfit).toFixed(2)}</td>
          <td class="py-3 px-4 text-right">
            ${annulled ? "" : s.remote
              ? `<button onclick="annulSale('${s.ticketId}','${s.date}')" title="Anular venta" class="text-zinc-500 hover:text-red-400 p-1.5"><i class="fa-solid fa-ban"></i></button>`
              : `<button onclick="deleteDailySale('${s.id}')" title="Quitar" class="text-zinc-500 hover:text-red-400 p-1.5"><i class="fa-solid fa-trash"></i></button>`}
          </td>
        </tr>`;
      }).join("");
    }


    function exportDailyBudgetCSV() {
      const dateFilter = document.getElementById("daily-report-date").value;
      const daySales = dailySalesCache.filter(s => s.date === dateFilter && s.status !== "anulada");
      const headers = ["Fecha", "Hora", "Canal", "Local", "Vendedor", "SKU", "Producto", "Cantidad", "Costo_Unit_Soles", "Venta_Unit_Soles", "Ganancia_Unit_Soles", "Total_Venta_Soles", "Ganancia_Total_Soles"];
      const rows = daySales.map(s => [
        s.date,
        s.time,
        s.channel === "web" ? "Web" : "Presencial",
        `"${s.local || ""}"`,
        `"${s.seller || ""}"`,
        `"${s.sku}"`,
        `"${s.name.replace(/"/g, '""')}"`,
        s.qty,
        Number(s.costUnit).toFixed(2),
        Number(s.saleUnit).toFixed(2),
        Number(s.profitUnit).toFixed(2),
        Number(s.totalRevenue).toFixed(2),
        Number(s.totalProfit).toFixed(2)
      ].join(","));

      const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `presupuesto-diario-crazy-technology-${dateFilter}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Presupuesto del día ${dateFilter} exportado a CSV.`);
    }


    // ---------------------------------------------------------------------
    // 12. IMPORTACIÓN / EXPORTACIÓN JSON Y CSV
    // ---------------------------------------------------------------------
    function markBackupDone() {
      const stamp = new Date().toLocaleString("es-PE");
      localStorage.setItem("ct_last_backup_date", stamp);
      document.getElementById("admin-last-backup").textContent = stamp;
    }


    // Respaldo con costos. Las fotos se guardan como ruta (están en tu repositorio, carpeta img/).
    async function exportPrivateFullBackup() {
      const backup = {
        store: "Crazy Technology",
        type: "PRIVATE_FULL_BACKUP",
        version: "2.0",
        exportedAt: new Date().toISOString(),
        products: productsCache,
        dailySales: await ProductRepository.getAllSales()
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `respaldo-privado-crazy-technology-${CTGH.localDate()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      markBackupDone();
      showToast("Respaldo privado completo descargado.");
    }


    function exportPublicCatalogJSON() {
      // Copia del catálogo público (sin costos). Ya no hace falta subirlo: la web lo lee directo del repositorio.
      const sanitizedProducts = productsCache.map(({ costPrice, ...publicFields }) => publicFields);
      const publicPayload = {
        store: "Crazy Technology",
        type: "PUBLIC_CATALOG",
        version: "2.0",
        updatedAt: new Date().toISOString(),
        products: sanitizedProducts
      };
      const blob = new Blob([JSON.stringify(publicPayload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `catalogo-copia.json`;
      a.click();
      URL.revokeObjectURL(url);
      markBackupDone();
      showToast("Copia del catálogo descargada (sin costos privados).");
    }


    // Publica una lista de productos en GitHub. replace=true reemplaza todo el catálogo; false fusiona por SKU.
    async function publishProducts(items, replace) {
      const repo = cfgRepo();
      const bySku = new Map(productsCache.map(p => [String(p.sku).toUpperCase(), p]));
      const prepared = items.map(it => {
        const known = !replace && bySku.get(String(it.sku).toUpperCase());
        return { ...it, id: known ? known.id : it.id };
      });

      // fotos que vengan incrustadas (base64) se suben como archivo
      let n = 0;
      for (const it of prepared) {
        if (it.image && it.image.startsWith("data:")) {
          n++; setBusy(true, `Subiendo fotos (${n})...`);
          const mime = (it.image.match(/^data:image\/(\w+);/) || [])[1] || "webp";
          const ext = mime === "jpeg" ? "jpg" : mime;
          await CTGH.putBinary(repo, `img/${it.id}.${ext}`, it.image.split(",")[1], `Foto de ${it.sku}`);
          it.image = `img/${it.id}.${ext}?v=${Date.now()}`;
        }
      }

      setBusy(true, "Guardando catálogo y stock...");
      await CTGH.updateJson(repo, "catalogo.json", (cat) => {
        cat.products = replace ? [] : (cat.products || []);
        prepared.forEach(it => {
          const entry = { id: it.id, sku: it.sku, brand: it.brand, name: it.name, category: it.category, desc: it.desc, image: it.image || "", createdAt: it.createdAt || Date.now() };
          const i = cat.products.findIndex(p => p.id === it.id);
          if (i >= 0) cat.products[i] = entry; else cat.products.push(entry);
        });
        cat.updatedAt = new Date().toISOString();
      }, { createWith: CTGH.emptyCatalog, message: replace ? "Restaura catálogo" : "Importa catálogo" });

      await CTGH.updateJson(repo, "stock.json", (st) => {
        st.items = replace ? {} : (st.items || {});
        prepared.forEach(it => { st.items[it.id] = { price: it.price, offerPrice: it.offerPrice, stock: it.stock, status: it.status }; });
        st.updatedAt = new Date().toISOString();
      }, { createWith: CTGH.emptyStock, message: replace ? "Restaura stock" : "Importa stock" });

      return prepared;
    }


    function importInventoryJSON(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          const list = Array.isArray(parsed) ? parsed : parsed.products;
          if (!Array.isArray(list)) throw new Error("Estructura JSON inválida");

          const validItems = list.filter(item => item && item.sku && item.name).map((item, idx) => ({
            id: item.id || `imp_${Date.now()}_${idx}`,
            sku: String(item.sku),
            brand: String(item.brand || ""),
            name: String(item.name),
            category: String(item.category || "Otros"),
            desc: String(item.desc || ""),
            costPrice: Number(item.costPrice) || 0,
            price: Number(item.price) || 0,
            offerPrice: item.offerPrice ? Number(item.offerPrice) : null,
            stock: Number(item.stock) || 0,
            status: item.status || "activo",
            image: item.image || "",
            createdAt: item.createdAt || Date.now()
          }));

          const isPublic = parsed.type === "PUBLIC_CATALOG";
          const msg = isPublic
            ? "Importar este catálogo ACTUALIZARÁ en GitHub los productos con el mismo SKU (precio, stock, fotos) y agregará los nuevos. Los costos se conservan. ¿Continuar?"
            : "Restaurar el respaldo privado REEMPLAZARÁ todo el catálogo, precios y stock que hay ahora en GitHub y los costos de este equipo. ¿Continuar?";
          if (!confirm(msg)) return;

          const prepared = await publishProducts(validItems, !isPublic);
          for (const it of prepared) {
            const local = costsById.get(it.id);
            if (isPublic && local) continue;           // el catálogo público no trae costos: se conservan
            await saveCost(it.id, it.sku, it.costPrice);
          }
          if (!isPublic && Array.isArray(parsed.dailySales)) {
            for (const s of parsed.dailySales) await ProductRepository.saveSale(s);
          }
          await refreshDataAndUI();
          showToast(`Se importaron ${prepared.length} productos.`);
        } catch (err) {
          showToast("Error al importar: " + err.message, "error");
        } finally {
          setBusy(false);
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    }


    function exportInventoryCSV() {
      const headers = ["SKU", "Marca", "Nombre", "Categoria", "Costo_Compra_Soles", "Precio_Venta_Soles", "Precio_Oferta_Soles", "Ganancia_Unit_Soles", "Stock", "Estado"];
      const rows = productsCache.map(p => {
        const cost = Number(p.costPrice) || 0;
        const eff = (p.offerPrice && Number(p.offerPrice) > 0) ? Number(p.offerPrice) : Number(p.price);
        return [
          `"${p.sku}"`,
          `"${p.brand}"`,
          `"${p.name.replace(/"/g, '""')}"`,
          `"${p.category}"`,
          cost.toFixed(2),
          Number(p.price).toFixed(2),
          p.offerPrice ? Number(p.offerPrice).toFixed(2) : "",
          (eff - cost).toFixed(2),
          p.stock,
          p.status
        ].join(",");
      });

      const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `inventario-privado-crazy-technology-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Listado CSV con costos y ganancias exportado.");
    }


    // ---------------------------------------------------------------------
    // Costos privados (solo en este navegador) y carga de datos
    // ---------------------------------------------------------------------
    let costsById = new Map();
    let costsBySku = new Map();

    async function loadCosts(products) {
      const recs = await ProductRepository.getAllFromStore(STORE_COSTS, "ct_costs_fallback");
      costsById = new Map(recs.map(r => [r.id, r]));

      // Migración: costos que ya tenías guardados en la versión anterior del admin (por id o por SKU)
      const legacy = await ProductRepository.getAll();
      const legacyById = new Map(legacy.map(p => [p.id, p]));
      const legacyBySku = new Map(legacy.map(p => [String(p.sku).toUpperCase(), p]));
      for (const p of products) {
        if (costsById.has(p.id)) continue;
        const l = legacyById.get(p.id) || legacyBySku.get(String(p.sku).toUpperCase());
        if (l && Number(l.costPrice)) await saveCost(p.id, p.sku, Number(l.costPrice));
      }
      costsBySku = new Map([...costsById.values()].map(r => [String(r.sku).toUpperCase(), r]));
    }

    function costOf(productId, sku) {
      const r = costsById.get(productId) || costsBySku.get(String(sku || "").toUpperCase());
      return r ? Number(r.costPrice) || 0 : 0;
    }

    async function saveCost(id, sku, costPrice) {
      const rec = { id, sku, costPrice: Number(costPrice) || 0 };
      await ProductRepository.putInStore(STORE_COSTS, "ct_costs_fallback", rec);
      costsById.set(id, rec);
      costsBySku.set(String(sku).toUpperCase(), rec);
    }


    let refreshing = false;
    async function refreshDataAndUI(silent) {
      if (refreshing) {
        if (silent) return;
        while (refreshing) await CTGH.sleep(100);
      }
      refreshing = true;
      const syncEl = document.getElementById("admin-sync");
      try {
        const { products } = await CTGH.loadProducts();
        await loadCosts(products);
        productsCache = products.map(p => ({ ...p, costPrice: costOf(p.id, p.sku) }));
        dailySalesCache = await loadSalesForDate(document.getElementById("daily-report-date").value);
        if (syncEl) { syncEl.textContent = "Sincronizado " + new Date().toLocaleTimeString("es-PE"); syncEl.className = "text-ct-lime font-mono"; }
        if (CTGH.pendingCount()) CTGH.flushPending();
      } catch (err) {
        if (err.status === 401) { refreshing = false; lockAdminPanel("El token venció o fue revocado. Pega uno nuevo."); return; }
        if (!silent) showToast("No se pudo actualizar desde GitHub: " + err.message, "error");
        if (syncEl) { syncEl.textContent = "Sin conexión con GitHub"; syncEl.className = "text-red-400 font-mono"; }
      } finally {
        refreshing = false;
      }
      renderAdminDashboard();
      renderAdminTable();
      populateSaleProductSelect();
      renderDailyBudget();
    }

    function populateAdminCategories() {
      const allCategories = CATALOG_GROUPS.flatMap(g => g.categories);
      const adminCatSelect = document.getElementById("prod-category");
      const adminFilterCat = document.getElementById("admin-filter-category");
      if (adminCatSelect) {
        adminCatSelect.innerHTML = allCategories.map(cat => `<option value="${cat}">${cat}</option>`).join("");
      }
      if (adminFilterCat) {
        adminFilterCat.innerHTML = `<option value="Todas">Todas las categorías (40)</option>` +
          allCategories.map(cat => `<option value="${cat}">${cat}</option>`).join("");
      }
    }


    // ---------------------------------------------------------------------
    // Acceso: el token de GitHub es la llave (ya no existe la clave falsa)
    // ---------------------------------------------------------------------
    let autoTimer = null;

    function showAdminGate(error) {
      clearInterval(autoTimer);
      document.getElementById("admin-workspace").classList.add("hidden");
      document.getElementById("admin-login-gate").classList.remove("hidden");
      const c = CTGH.getConfig();
      document.getElementById("adm-owner").value = c.owner;
      document.getElementById("adm-repo").value = c.repo;
      document.getElementById("adm-sales").value = c.salesRepo;
      document.getElementById("adm-token").value = "";
      document.getElementById("adm-token").required = !c.token;
      document.getElementById("adm-token-hint").classList.toggle("hidden", !c.token);
      const er = document.getElementById("adm-gate-error");
      er.classList.toggle("hidden", !error);
      er.textContent = error || "";
    }

    async function connectAdmin(e) {
      e.preventDefault();
      const old = CTGH.getConfig();
      const cfg = {
        ...old,
        owner: document.getElementById("adm-owner").value.trim(),
        repo: document.getElementById("adm-repo").value.trim(),
        salesRepo: document.getElementById("adm-sales").value.trim(),
        token: document.getElementById("adm-token").value.trim() || old.token
      };
      const btn = document.getElementById("adm-submit");
      btn.disabled = true; btn.textContent = "Verificando...";
      try {
        await CTGH.verify(cfg);
        await enterWorkspace();
      } catch (err) {
        showAdminGate(err.message);
      } finally {
        btn.disabled = false; btn.textContent = "Conectar al panel";
      }
    }

    async function enterWorkspace() {
      document.getElementById("admin-login-gate").classList.add("hidden");
      document.getElementById("admin-workspace").classList.remove("hidden");
      await refreshDataAndUI();
      clearInterval(autoTimer);
      // Se actualiza solo cada 30 s para ver las ventas de los locales casi en tiempo real
      autoTimer = setInterval(() => {
        const modalOpen = !document.getElementById("product-form-modal").classList.contains("hidden");
        if (document.hidden || modalOpen) return;
        refreshDataAndUI(true);
      }, 30000);
    }

    // "Bloquear" ahora borra el token de este navegador: para volver a entrar hay que pegarlo otra vez
    function lockAdminPanel(msg) {
      CTGH.clearToken();
      productsCache = [];
      showAdminGate(typeof msg === "string" ? msg : "");
    }

    function initAdmin() {
      populateAdminCategories();
      document.getElementById("daily-report-date").value = CTGH.localDate();
      const savedBackupDate = localStorage.getItem("ct_last_backup_date");
      if (savedBackupDate) document.getElementById("admin-last-backup").textContent = savedBackupDate;

      if (!CTGH.isConfigured()) { showAdminGate(); return; }
      CTGH.verify(CTGH.getConfig()).then(enterWorkspace).catch((err) => {
        if (err.status === 401) CTGH.clearToken();
        showAdminGate(err.message);
      });
    }

    initAdmin();
