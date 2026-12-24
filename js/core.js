// Núcleo compartido: taxonomía, estado y avisos

    // ---------------------------------------------------------------------
    // 1. TAXONOMÍA OFICIAL: 9 GRUPOS Y 40 CATEGORÍAS (Punto 4)
    // ---------------------------------------------------------------------
    const CATALOG_GROUPS = [
      {
        group: "Periféricos",
        icon: "fa-keyboard",
        categories: [
          "Teclados de PC",
          "Mouse",
          "Pad mouse",
          "Audífonos y parlantes",
          "Soporte de audífono",
          "Cámaras web",
          "Micrófonos",
          "Silla gamer"
        ]
      },
      {
        group: "Monitores y proyección",
        icon: "fa-desktop",
        categories: [
          "Monitores",
          "Proyectores"
        ]
      },
      {
        group: "Laptops",
        icon: "fa-laptop",
        categories: [
          "Laptops",
          "Accesorios de laptops",
          "Baterías",
          "Pantalla de laptop",
          "Teclado de laptop",
          "Protectores de pantalla laptop",
          "Mochilas y fundas"
        ]
      },
      {
        group: "Computadoras",
        icon: "fa-computer",
        categories: [
          "Computadoras",
          "CPU - Desktop"
        ]
      },
      {
        group: "Componentes de PC",
        icon: "fa-microchip",
        categories: [
          "Procesadores",
          "Placas madre",
          "Memorias RAM",
          "Tarjeta de video",
          "Fuente de poder",
          "Case gamer",
          "Disipador de PC",
          "Pasta térmica"
        ]
      },
      {
        group: "Almacenamiento",
        icon: "fa-hard-drive",
        categories: [
          "Almacenamiento",
          "Discos sólidos",
          "Memoria flash"
        ]
      },
      {
        group: "Impresión",
        icon: "fa-print",
        categories: [
          "Impresoras",
          "Tintas de impresora"
        ]
      },
      {
        group: "Redes y energía",
        icon: "fa-network-wired",
        categories: [
          "Redes",
          "Racks",
          "UPS - Estabilizadores",
          "Cargadores",
          "Cables y Adaptadores (Cat. #40)"
        ]
      },
      {
        group: "Software y otros",
        icon: "fa-compact-disc",
        categories: [
          "Antivirus",
          "Accesorios",
          "Otros"
        ]
      }
    ];


    // Lista de los 7 Servicios Técnicos (Punto 11)
    const TECH_SERVICES = [
      {
        id: 1,
        title: "Mantenimiento preventivo y correctivo",
        icon: "fa-screwdriver-wrench",
        desc: "Limpieza profunda interna y externa, revisión de temperaturas, optimización de flujo de aire y corrección de fallas operativas."
      },
      {
        id: 2,
        title: "Formateo e instalación de Windows",
        icon: "fa-windows",
        brand: true,
        desc: "Instalación limpia y optimizada del sistema operativo, particionamiento seguro y respaldo previo de información importante."
      },
      {
        id: 3,
        title: "Reparación de laptops y PC",
        icon: "fa-laptop-medical",
        desc: "Solución de fallas de encendido, bisagras, teclados, pantallas, puertos de carga y componentes electrónicos."
      },
      {
        id: 4,
        title: "Limpieza y cambio de pasta térmica",
        icon: "fa-temperature-arrow-down",
        desc: "Remoción de polvo acumulado en disipadores y aplicación de pasta térmica de alto rendimiento para procesador y GPU."
      },
      {
        id: 5,
        title: "Instalación de programas y drivers",
        icon: "fa-download",
        desc: "Configuración completa de controladores oficiales, suite ofimática, herramientas de diseño y utilidades esenciales."
      },
      {
        id: 6,
        title: "Ampliación de RAM y SSD",
        icon: "fa-memory",
        desc: "Asesoría de compatibilidad e instalación de memoria RAM y unidades de estado sólido para acelerar tu equipo."
      },
      {
        id: 7,
        title: "Diagnóstico de hardware",
        icon: "fa-stethoscope",
        desc: "Evaluación integral de placa madre, fuente de poder, almacenamiento, memorias y tarjeta gráfica con informe técnico."
      }
    ];


    // Plantillas estructurales vacías (NO son productos reales inventados; sirven como guía visual hasta que el propietario cargue los reales)
    const STRUCTURAL_PLACEHOLDERS = [
      {
        isPlaceholder: true,
        sku: "[ESPACIO SKU-01]",
        brand: "Marca por definir",
        name: "Espacio reservado para producto real",
        category: "Periféricos",
        desc: "El propietario cargará aquí el nombre, fotografía, precio en soles y stock real desde el Panel Administrativo.",
        price: 0,
        offerPrice: null,
        stock: 0,
        status: "placeholder"
      },
      {
        isPlaceholder: true,
        sku: "[ESPACIO SKU-02]",
        brand: "Marca por definir",
        name: "Espacio reservado para producto real",
        category: "Componentes de PC",
        desc: "Arquitectura lista para recibir hasta ~120 productos reales distribuidos en las 40 categorías del catálogo.",
        price: 0,
        offerPrice: null,
        stock: 0,
        status: "placeholder"
      },
      {
        isPlaceholder: true,
        sku: "[ESPACIO SKU-03]",
        brand: "Marca por definir",
        name: "Espacio reservado para producto real",
        category: "Laptops",
        desc: "Registra productos de prueba en admin.html para ver cómo se actualizan automáticamente en esta cuadrícula.",
        price: 0,
        offerPrice: null,
        stock: 0,
        status: "placeholder"
      },
      {
        isPlaceholder: true,
        sku: "[ESPACIO SKU-04]",
        brand: "Marca por definir",
        name: "Espacio reservado para producto real",
        category: "Monitores",
        desc: "Compatible con exportación e importación JSON para publicación en GitHub Pages sin servidor.",
        price: 0,
        offerPrice: null,
        stock: 0,
        status: "placeholder"
      }
    ];


    // Una oferta vale si el precio es menor al normal y no pasó su fecha límite (hora de Perú)
    function offerEndTime(p) {
      return p && p.offerEnds ? new Date(p.offerEnds + "T23:59:59-05:00").getTime() : null;
    }
    function offerActive(p) {
      const offer = Number(p && p.offerPrice), end = offerEndTime(p);
      return offer > 0 && offer < Number(p.price) && (!end || Date.now() <= end);
    }
    function priceOf(p) { return offerActive(p) ? Number(p.offerPrice) : Number(p.price) || 0; }

    let productsCache = [];

    let dailySalesCache = [];

    let cart = JSON.parse(localStorage.getItem("ct_cart_v1") || "[]");

    let currentCatalogMode = "all"; // 'all' | 'offers'


    function showToast(message, type = "success") {
      const container = document.getElementById("toast-container");
      const el = document.createElement("div");
      el.className = `px-4 py-3 rounded-xl border text-xs font-semibold shadow-2xl fade-in ${
        type === "error"
          ? "bg-red-950/95 border-red-500/50 text-red-200"
          : "bg-ct-card/95 border-ct-lime/60 text-white"
      }`;
      el.innerHTML = `<i class="fa-solid ${type === "error" ? "fa-circle-exclamation text-red-400" : "fa-circle-check text-ct-lime"} mr-2"></i>${message}`;
      container.appendChild(el);
      setTimeout(() => el.remove(), 3200);
    }

    

