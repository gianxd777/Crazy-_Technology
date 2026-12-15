// Panel privado (admin.html). Datos y costos viven solo en IndexedDB de este navegador.


    // ---------------------------------------------------------------------
    // 2. PATRÓN REPOSITORIO CON INDEXEDDB (database.js - Punto 8.6 y 19)
    // ---------------------------------------------------------------------
    const DB_NAME = "CrazyTechnologyDB_v1";

    const DB_VERSION = 2;

    const STORE_PRODUCTS = "products";

    const STORE_DAILY_SALES = "daily_sales";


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


    // ---------------------------------------------------------------------
    // 10. PANEL ADMINISTRATIVO (admin.js - Costos, Ganancias y Corte Diario)
    // ---------------------------------------------------------------------
    function unlockAdminPanel(e) {
      e.preventDefault();
      document.getElementById("admin-login-gate").classList.add("hidden");
      document.getElementById("admin-workspace").classList.remove("hidden");
      refreshDataAndUI();
    }


    function lockAdminPanel() {
      document.getElementById("admin-workspace").classList.add("hidden");
      document.getElementById("admin-login-gate").classList.remove("hidden");
    }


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


    async function saveAdminProduct(e) {
      e.preventDefault();
      const id = document.getElementById("prod-id").value || `prod_${Date.now()}`;
      const sku = document.getElementById("prod-sku").value.trim().toUpperCase();

      // Validar SKU duplicado
      const duplicate = productsCache.find(p => p.sku.toUpperCase() === sku && p.id !== id);
      if (duplicate) {
        showToast(`El código SKU "${sku}" ya está registrado.`, "error");
        return;
      }

      const stockVal = parseInt(document.getElementById("prod-stock").value, 10) || 0;
      let statusVal = document.getElementById("prod-status").value;
      if (stockVal === 0 && statusVal === "activo") statusVal = "agotado";

      const offerRaw = document.getElementById("prod-offer-price").value;
      const productObj = {
        id,
        sku,
        brand: document.getElementById("prod-brand").value.trim(),
        name: document.getElementById("prod-name").value.trim(),
        category: document.getElementById("prod-category").value,
        desc: document.getElementById("prod-desc").value.trim(),
        costPrice: parseFloat(document.getElementById("prod-cost-price").value) || 0,
        price: parseFloat(document.getElementById("prod-price").value) || 0,
        offerPrice: offerRaw ? parseFloat(offerRaw) : null,
        stock: stockVal,
        status: statusVal,
        image: document.getElementById("prod-image-data").value || "",
        createdAt: Date.now()
      };

      await ProductRepository.save(productObj);
      closeProductFormModal();
      await refreshDataAndUI();
      showToast("Producto guardado y sincronizado con la tienda.");
    }


    function editAdminProduct(id) {
      const p = productsCache.find(item => item.id === id);
      if (!p) return;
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
      document.getElementById("prod-image-data").value = p.image || "";
      updateLiveProfitPreview();

      const modal = document.getElementById("product-form-modal");
      modal.classList.remove("hidden");
      modal.classList.add("flex");
    }


    async function adjustStock(id, delta) {
      const p = productsCache.find(item => item.id === id);
      if (!p) return;
      p.stock = Math.max(0, Number(p.stock) + delta);
      if (p.stock === 0 && p.status === "activo") p.status = "agotado";
      if (p.stock > 0 && p.status === "agotado") p.status = "activo";
      await ProductRepository.save(p);
      await refreshDataAndUI();
    }


    async function toggleProductStatus(id) {
      const p = productsCache.find(item => item.id === id);
      if (!p) return;
      const order = ["activo", "agotado", "inactivo"];
      p.status = order[(order.indexOf(p.status) + 1) % order.length];
      await ProductRepository.save(p);
      await refreshDataAndUI();
    }


    async function deleteAdminProduct(id) {
      await ProductRepository.delete(id);
      await refreshDataAndUI();
      showToast("Producto eliminado del inventario y validado en carritos.");
    }


    // ---------------------------------------------------------------------
    // 11. PRESUPUESTO Y CORTE DIARIO DE VENTAS / GANANCIAS
    // ---------------------------------------------------------------------
    function populateSaleProductSelect() {
      const sel = document.getElementById("sale-product-select");
      if (!sel) return;
      sel.innerHTML = `<option value="">Selecciona un producto del inventario...</option>` +
        productsCache.map(p => `<option value="${p.id}">[${p.sku}] ${p.name} (Stock: ${p.stock})</option>`).join("");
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
      const costUnit = Number(prod.costPrice) || 0;
      const deduct = document.getElementById("sale-deduct-stock").checked;

      if (deduct && qty > Number(prod.stock)) {
        showToast(`Stock insuficiente (${prod.stock} disponibles).`, "error");
        return;
      }

      const selectedDate = document.getElementById("daily-report-date").value || new Date().toISOString().slice(0, 10);
      const nowTime = new Date().toTimeString().slice(0, 5);

      const saleRecord = {
        id: `sale_${Date.now()}`,
        date: selectedDate,
        time: nowTime,
        productId: prod.id,
        sku: prod.sku,
        name: prod.name,
        qty,
        costUnit,
        saleUnit,
        profitUnit: saleUnit - costUnit,
        totalCost: costUnit * qty,
        totalRevenue: saleUnit * qty,
        totalProfit: (saleUnit - costUnit) * qty
      };

      await ProductRepository.saveSale(saleRecord);

      if (deduct) {
        await adjustStock(prod.id, -qty);
      } else {
        await refreshDataAndUI();
      }

      document.getElementById("sale-qty").value = 1;
      showToast("Venta confirmada agregada al presupuesto del día.");
    }


    async function deleteDailySale(id) {
      await ProductRepository.deleteSale(id);
      await refreshDataAndUI();
      showToast("Registro eliminado del corte diario.");
    }


    function renderDailyBudget() {
      const dateFilter = document.getElementById("daily-report-date").value;
      const daySales = dailySalesCache.filter(s => s.date === dateFilter);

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
      document.getElementById("day-records-count").textContent = `${daySales.length} registros`;

      const tbody = document.getElementById("daily-sales-table-body");
      if (daySales.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="9" class="py-8 px-4 text-center text-zinc-400">
              No hay ventas confirmadas registradas para la fecha <strong>${dateFilter}</strong>.
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = daySales.map(s => `
        <tr class="hover:bg-white/[0.02]">
          <td class="py-3 px-4 font-mono text-zinc-400">${s.time}</td>
          <td class="py-3 px-4">
            <span class="font-mono text-[10px] text-ct-lime block">${s.sku}</span>
            <strong class="text-white">${s.name}</strong>
          </td>
          <td class="py-3 px-4 font-mono font-bold text-white">${s.qty}</td>
          <td class="py-3 px-4 font-mono text-amber-300">S/ ${Number(s.costUnit).toFixed(2)}</td>
          <td class="py-3 px-4 font-mono text-white">S/ ${Number(s.saleUnit).toFixed(2)}</td>
          <td class="py-3 px-4 font-mono text-ct-lime">S/ ${Number(s.profitUnit).toFixed(2)}</td>
          <td class="py-3 px-4 font-mono font-bold text-white">S/ ${Number(s.totalRevenue).toFixed(2)}</td>
          <td class="py-3 px-4 font-mono font-bold text-ct-lime">S/ ${Number(s.totalProfit).toFixed(2)}</td>
          <td class="py-3 px-4 text-right">
            <button onclick="deleteDailySale('${s.id}')" class="text-zinc-500 hover:text-red-400 p-1.5">
              <i class="fa-solid fa-trash"></i>
            </button>
          </td>
        </tr>
      `).join("");
    }


    function exportDailyBudgetCSV() {
      const dateFilter = document.getElementById("daily-report-date").value;
      const daySales = dailySalesCache.filter(s => s.date === dateFilter);
      const headers = ["Fecha", "Hora", "SKU", "Producto", "Cantidad", "Costo_Unit_Soles", "Venta_Unit_Soles", "Ganancia_Unit_Soles", "Total_Venta_Soles", "Ganancia_Total_Soles"];
      const rows = daySales.map(s => [
        s.date,
        s.time,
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
    // 12. IMPORTACIÓN / EXPORTACIÓN JSON Y CSV (Punto 8.5)
    // ---------------------------------------------------------------------
    function markBackupDone() {
      const stamp = new Date().toLocaleString("es-PE");
      localStorage.setItem("ct_last_backup_date", stamp);
      document.getElementById("admin-last-backup").textContent = stamp;
    }


    function exportPrivateFullBackup() {
      const backup = {
        store: "Crazy Technology",
        type: "PRIVATE_FULL_BACKUP",
        version: "1.0",
        exportedAt: new Date().toISOString(),
        products: productsCache,
        dailySales: dailySalesCache
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `respaldo-privado-crazy-technology-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      markBackupDone();
      showToast("Respaldo privado completo descargado.");
    }


    function exportPublicCatalogJSON() {
      // Elimina costPrice antes de exportar catalogo.json para GitHub Pages
      const sanitizedProducts = productsCache.map(({ costPrice, ...publicFields }) => publicFields);
      const publicPayload = {
        store: "Crazy Technology",
        type: "PUBLIC_CATALOG",
        version: "1.0",
        updatedAt: new Date().toISOString(),
        products: sanitizedProducts
      };
      const blob = new Blob([JSON.stringify(publicPayload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `catalogo.json`;
      a.click();
      URL.revokeObjectURL(url);
      markBackupDone();
      showToast("catalogo.json público exportado (sin costos privados).");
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

          if (parsed.type === "PUBLIC_CATALOG") {
            // catalogo.json no trae costos: se fusiona por SKU y se conservan
            // costo, id y productos locales. Nunca se borra inventario.
            const bySku = new Map(productsCache.map(p => [p.sku, p]));
            let updated = 0;
            let added = 0;
            for (const incoming of validItems) {
              const local = bySku.get(incoming.sku);
              if (local) {
                await ProductRepository.save({ ...local, ...incoming, id: local.id, costPrice: local.costPrice });
                updated++;
              } else {
                await ProductRepository.save({ ...incoming, costPrice: 0 });
                added++;
              }
            }
            await refreshDataAndUI();
            showToast(`Catálogo fusionado: ${updated} actualizados (costos conservados), ${added} nuevos con costo S/ 0.00 — revisa sus costos.`);
            e.target.value = "";
            return;
          }

          if (!confirm("Restaurar el respaldo privado REEMPLAZARÁ todo el inventario y las ventas actuales. ¿Continuar?")) {
            e.target.value = "";
            return;
          }

          const validSales = Array.isArray(parsed.dailySales) ? parsed.dailySales : null;
          await ProductRepository.replaceAll(validItems, validSales);
          await refreshDataAndUI();
          showToast(`Se importaron ${validItems.length} productos correctamente.`);
        } catch (err) {
          showToast("Error al validar el archivo JSON.", "error");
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
// INICIO DEL ADMIN: datos privados desde IndexedDB del navegador
// ---------------------------------------------------------------------
async function refreshDataAndUI() {
  productsCache = await ProductRepository.getAll();
  dailySalesCache = await ProductRepository.getAllSales();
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

function initAdmin() {
  populateAdminCategories();
  const todayStr = new Date().toISOString().slice(0, 10);
  document.getElementById("daily-report-date").value = todayStr;
  const savedBackupDate = localStorage.getItem("ct_last_backup_date");
  if (savedBackupDate) document.getElementById("admin-last-backup").textContent = savedBackupDate;
}

initAdmin();

