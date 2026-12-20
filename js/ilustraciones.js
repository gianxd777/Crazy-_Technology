// Ilustraciones vectoriales propias (SVG) para Servicio técnico y Sobre nosotros.
// No usan fotos ni marcas de terceros. Para cambiarlas por fotos reales, ver SERVICE_PHOTOS más abajo.

// Si tienes fotos reales, escribe la ruta aquí y se usará en lugar de la ilustración. Ejemplo:
// const SERVICE_PHOTOS = { 1: "img/mantenimiento.jpg", 3: "img/reparacion.jpg" };
const SERVICE_PHOTOS = {};
const ABOUT_PHOTO = ""; // Ejemplo: "img/tienda.jpg"

const ART_STAR = "M0-8L2-2L8 0L2 2L0 8L-2 2L-8 0L-2-2Z";

function artFrame(uid, inner) {
  return `<svg viewBox="0 0 320 160" class="w-full h-full block" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id="g${uid}" cx=".78" cy=".15" r=".85"><stop offset="0" stop-color="#84cc16" stop-opacity=".30"/><stop offset="1" stop-color="#84cc16" stop-opacity="0"/></radialGradient>
      <pattern id="p${uid}" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#fff" stroke-opacity=".05"/></pattern>
    </defs>
    <rect width="320" height="160" fill="#101012"/>
    <rect width="320" height="160" fill="url(#p${uid})"/>
    <rect width="320" height="160" fill="url(#g${uid})"/>
    ${inner}
  </svg>`;
}

function sparkle(x, y, s = 1, o = 1) {
  return `<path d="${ART_STAR}" transform="translate(${x} ${y}) scale(${s})" fill="#a3e635" opacity="${o}"/>`;
}

const SERVICE_ART = {
  // 1. Mantenimiento: torre abierta con ventilador y brocha
  1: () => `
    <rect x="110" y="20" width="100" height="124" rx="9" fill="#1c1c20" stroke="#3a3a40" stroke-width="2"/>
    <rect x="118" y="28" width="84" height="84" rx="5" fill="#0b0b0d"/>
    <circle cx="160" cy="70" r="32" fill="none" stroke="#84cc16" stroke-width="2"/>
    <g transform="translate(160 70)" fill="#84cc16" opacity=".9">
      <ellipse rx="7" ry="19" cy="-13"/><ellipse rx="7" ry="19" cy="-13" transform="rotate(90)"/>
      <ellipse rx="7" ry="19" cy="-13" transform="rotate(180)"/><ellipse rx="7" ry="19" cy="-13" transform="rotate(270)"/>
    </g>
    <circle cx="160" cy="70" r="7" fill="#101012" stroke="#a3e635" stroke-width="2"/>
    <rect x="122" y="118" width="76" height="16" rx="3" fill="#26262a"/><circle cx="190" cy="126" r="3" fill="#a3e635"/>
    <line x1="252" y1="36" x2="226" y2="92" stroke="#d4d4d8" stroke-width="7" stroke-linecap="round"/>
    <path d="M214 90 L238 100 L232 122 L206 112 Z" fill="#84cc16"/>
    <g fill="#52525b"><circle cx="78" cy="104" r="3"/><circle cx="62" cy="118" r="2"/><circle cx="90" cy="124" r="2.5"/><circle cx="70" cy="92" r="2"/></g>
    ${sparkle(256, 108, 1)}${sparkle(86, 50, .8)}${sparkle(268, 66, .6, .8)}`,

  // 2. Formateo e instalación de Windows: monitor con instalador y USB
  2: () => `
    <rect x="62" y="22" width="156" height="98" rx="9" fill="#1c1c20" stroke="#3a3a40" stroke-width="2"/>
    <rect x="70" y="30" width="140" height="76" rx="4" fill="#0b0b0d"/>
    <rect x="70" y="30" width="140" height="12" rx="4" fill="#202024"/>
    <circle cx="79" cy="36" r="2.2" fill="#a3e635"/><circle cx="87" cy="36" r="2.2" fill="#52525b"/><circle cx="95" cy="36" r="2.2" fill="#52525b"/>
    <path d="M122 70 a18 18 0 1 1 18 18" transform="translate(-4 -14)" fill="none" stroke="#84cc16" stroke-width="5" stroke-linecap="round"/>
    <rect x="94" y="86" width="104" height="8" rx="4" fill="#26262a"/><rect x="94" y="86" width="68" height="8" rx="4" fill="#84cc16"/>
    <rect x="150" y="48" width="48" height="5" rx="2.5" fill="#3a3a40"/><rect x="150" y="59" width="36" height="5" rx="2.5" fill="#3a3a40"/>
    <rect x="134" y="120" width="24" height="14" fill="#26262a"/><rect x="112" y="132" width="68" height="7" rx="3.5" fill="#3a3a40"/>
    <rect x="244" y="82" width="32" height="52" rx="5" fill="#26262a" stroke="#84cc16" stroke-width="2"/>
    <rect x="251" y="62" width="18" height="22" rx="2" fill="#d4d4d8"/><rect x="255" y="68" width="3" height="6" fill="#52525b"/><rect x="262" y="68" width="3" height="6" fill="#52525b"/>
    <circle cx="260" cy="118" r="4" fill="#a3e635"/>
    <path d="M226 72 C236 72 240 60 250 52" fill="none" stroke="#84cc16" stroke-width="2" stroke-dasharray="4 4"/>
    ${sparkle(290, 40, .9)}${sparkle(40, 120, .7, .8)}`,

  // 3. Reparación de laptops y PC: laptop con engranaje, destornillador y llave
  3: () => `
    <rect x="92" y="26" width="136" height="86" rx="7" fill="#1c1c20" stroke="#3a3a40" stroke-width="2"/>
    <rect x="100" y="34" width="120" height="70" rx="3" fill="#0b0b0d"/>
    <circle cx="160" cy="69" r="19" fill="none" stroke="#84cc16" stroke-width="7" stroke-dasharray="5.2 5.2"/>
    <circle cx="160" cy="69" r="13" fill="#0b0b0d" stroke="#84cc16" stroke-width="3"/><circle cx="160" cy="69" r="4" fill="#a3e635"/>
    <path d="M68 118 H252 L240 134 H80 Z" fill="#26262a" stroke="#3a3a40" stroke-width="2"/>
    <rect x="140" y="123" width="40" height="4" rx="2" fill="#3a3a40"/>
    <line x1="256" y1="34" x2="246" y2="52" stroke="#a3e635" stroke-width="11" stroke-linecap="round"/>
    <line x1="246" y1="52" x2="226" y2="92" stroke="#d4d4d8" stroke-width="3.5" stroke-linecap="round"/>
    <line x1="58" y1="106" x2="82" y2="60" stroke="#d4d4d8" stroke-width="8" stroke-linecap="round"/>
    <circle cx="86" cy="52" r="12" fill="none" stroke="#84cc16" stroke-width="6"/><rect x="82" y="38" width="8" height="12" fill="#101012"/>
    ${sparkle(278, 100, 1)}${sparkle(44, 44, .7, .8)}${sparkle(238, 22, .6, .8)}`,

  // 4. Limpieza y cambio de pasta térmica: procesador con pasta y jeringa
  4: () => {
    let pins = "";
    for (let i = 0; i < 7; i++) {
      const o = 126 + i * 11;
      pins += `<rect x="${o}" y="26" width="4" height="8" fill="#a3a3ab"/><rect x="${o}" y="118" width="4" height="8" fill="#a3a3ab"/>
               <rect x="100" y="${o - 90}" width="8" height="4" fill="#a3a3ab"/><rect x="192" y="${o - 90}" width="8" height="4" fill="#a3a3ab"/>`;
    }
    return `
    ${pins}
    <rect x="106" y="34" width="88" height="84" rx="8" fill="#26262a" stroke="#3a3a40" stroke-width="2"/>
    <rect x="124" y="50" width="52" height="52" rx="5" fill="#34343a" stroke="#84cc16" stroke-width="2"/>
    <circle cx="150" cy="76" r="11" fill="#d4d4d8"/><circle cx="147" cy="73" r="4" fill="#fff" opacity=".6"/>
    <g transform="rotate(-32 246 84)">
      <rect x="196" y="76" width="64" height="16" rx="3" fill="#1c1c20" stroke="#84cc16" stroke-width="2"/>
      <rect x="260" y="80" width="22" height="8" fill="#d4d4d8"/><rect x="282" y="75" width="4" height="18" rx="2" fill="#a3a3ab"/>
      <rect x="170" y="82" width="26" height="4" fill="#d4d4d8"/><rect x="166" y="77" width="4" height="14" rx="2" fill="#a3a3ab"/>
      <rect x="206" y="80" width="30" height="8" rx="2" fill="#84cc16" opacity=".85"/>
    </g>
    <g fill="none" stroke="#84cc16" stroke-width="2.5" stroke-linecap="round">
      <path d="M36 58 q8 -8 16 0 t16 0" opacity=".95"/><path d="M36 76 q8 -8 16 0 t16 0" opacity=".65"/><path d="M36 94 q8 -8 16 0 t16 0" opacity=".35"/>
    </g>
    ${sparkle(272, 126, .9)}${sparkle(90, 138, .6, .8)}`;
  },

  // 5. Instalación de programas y drivers: ventana con descarga y checks
  5: () => `
    <rect x="64" y="24" width="168" height="112" rx="9" fill="#1c1c20" stroke="#3a3a40" stroke-width="2"/>
    <rect x="64" y="24" width="168" height="18" rx="9" fill="#26262a"/><rect x="64" y="34" width="168" height="8" fill="#26262a"/>
    <circle cx="76" cy="33" r="2.5" fill="#a3e635"/><circle cx="85" cy="33" r="2.5" fill="#52525b"/><circle cx="94" cy="33" r="2.5" fill="#52525b"/>
    <circle cx="112" cy="82" r="26" fill="#84cc16" opacity=".16" stroke="#84cc16" stroke-width="2"/>
    <path d="M112 66 V90 M101 80 L112 91 L123 80" fill="none" stroke="#a3e635" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="100" y="98" width="24" height="3" rx="1.5" fill="#a3e635"/>
    <g fill="none" stroke="#a3e635" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M156 60 l5 5 l9 -10"/><path d="M156 82 l5 5 l9 -10"/><path d="M156 104 l5 5 l9 -10"/>
    </g>
    <rect x="180" y="58" width="38" height="5" rx="2.5" fill="#3a3a40"/><rect x="180" y="80" width="30" height="5" rx="2.5" fill="#3a3a40"/><rect x="180" y="102" width="34" height="5" rx="2.5" fill="#3a3a40"/>
    <circle cx="262" cy="52" r="15" fill="none" stroke="#84cc16" stroke-width="5" stroke-dasharray="4.4 4.4"/><circle cx="262" cy="52" r="9" fill="#101012" stroke="#84cc16" stroke-width="2"/>
    ${sparkle(268, 112, 1)}${sparkle(40, 60, .7, .8)}${sparkle(40, 126, .5, .7)}`,

  // 6. Ampliación de RAM y SSD
  6: () => {
    let contacts = "";
    for (let i = 0; i < 16; i++) contacts += `<rect x="${52 + i * 8.6}" y="86" width="5" height="9" fill="#d6b34a"/>`;
    return `
    <rect x="44" y="40" width="144" height="56" rx="4" fill="#14210a" stroke="#84cc16" stroke-width="2"/>
    <rect x="58" y="50" width="26" height="24" rx="2" fill="#0b0b0d"/><rect x="90" y="50" width="26" height="24" rx="2" fill="#0b0b0d"/>
    <rect x="122" y="50" width="26" height="24" rx="2" fill="#0b0b0d"/><rect x="154" y="50" width="26" height="24" rx="2" fill="#0b0b0d"/>
    <rect x="62" y="80" width="40" height="4" rx="2" fill="#a3e635" opacity=".7"/>
    ${contacts}
    <path d="M118 96 v-5 h8 v5" fill="#101012"/>
    <rect x="196" y="72" width="84" height="58" rx="9" fill="#26262a" stroke="#3a3a40" stroke-width="2"/>
    <rect x="206" y="82" width="42" height="7" rx="3.5" fill="#84cc16"/><rect x="206" y="95" width="30" height="4" rx="2" fill="#3a3a40"/><rect x="206" y="104" width="52" height="4" rx="2" fill="#3a3a40"/>
    <circle cx="266" cy="118" r="4" fill="#a3e635"/>
    <path d="M222 30 V54 M212 44 L222 55 L232 44" fill="none" stroke="#a3e635" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="rotate(180 222 42)"/>
    ${sparkle(290, 36, .9)}${sparkle(40, 124, .7, .8)}`;
  },

  // 7. Diagnóstico de hardware: placa con pulso y lupa
  7: () => `
    <rect x="56" y="24" width="168" height="112" rx="9" fill="#14171a" stroke="#3a3a40" stroke-width="2"/>
    <rect x="84" y="44" width="44" height="44" rx="4" fill="#26262a" stroke="#84cc16" stroke-width="2"/><rect x="96" y="56" width="20" height="20" rx="2" fill="#34343a"/>
    <rect x="150" y="38" width="8" height="52" rx="2" fill="#26262a" stroke="#52525b"/><rect x="164" y="38" width="8" height="52" rx="2" fill="#26262a" stroke="#52525b"/>
    <rect x="178" y="38" width="8" height="52" rx="2" fill="#26262a" stroke="#52525b"/><rect x="192" y="38" width="8" height="52" rx="2" fill="#26262a" stroke="#52525b"/>
    <g fill="none" stroke="#3a3a40" stroke-width="2"><path d="M70 100 H110 V122"/><path d="M130 100 H200"/><path d="M84 112 H70"/></g>
    <path d="M62 114 H100 L108 98 L118 128 L128 106 L136 114 H216" fill="none" stroke="#a3e635" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="238" cy="96" r="25" fill="#101012" fill-opacity=".7" stroke="#84cc16" stroke-width="6"/>
    <line x1="256" y1="114" x2="282" y2="140" stroke="#d4d4d8" stroke-width="9" stroke-linecap="round"/>
    <path d="M226 96 l7 7 l12 -14" fill="none" stroke="#a3e635" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    ${sparkle(280, 40, .9)}${sparkle(36, 40, .6, .8)}`
};

function serviceArtHTML(id) {
  if (SERVICE_PHOTOS[id]) {
    return `<img src="${SERVICE_PHOTOS[id]}" alt="" loading="lazy" class="w-full h-full object-cover" />`;
  }
  const draw = SERVICE_ART[id];
  return draw ? artFrame("s" + id, draw()) : "";
}


// Escena: persona atendiendo en una tienda de periféricos y tecnología
function aboutHeroHTML() {
  if (ABOUT_PHOTO) {
    return `<img src="${ABOUT_PHOTO}" alt="Tienda Crazy Technology" class="w-full h-full object-cover" />`;
  }
  let keys = "";
  for (let r = 0; r < 2; r++) for (let c = 0; c < 12; c++) keys += `<rect x="${412 + c * 6.2}" y="${86 + r * 5.5}" width="4.6" height="3.8" rx=".8" fill="#52525b"/>`;
  return `
  <svg viewBox="0 0 640 300" class="w-full h-full block" role="img" aria-label="Asesor atendiendo en una tienda de periféricos y tecnología" preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id="ah-g" cx=".5" cy=".1" r=".9"><stop offset="0" stop-color="#84cc16" stop-opacity=".26"/><stop offset="1" stop-color="#84cc16" stop-opacity="0"/></radialGradient>
      <pattern id="ah-p" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#fff" stroke-opacity=".04"/></pattern>
      <filter id="ah-glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <rect width="640" height="300" fill="#0e0e10"/><rect width="640" height="300" fill="url(#ah-p)"/><rect width="640" height="300" fill="url(#ah-g)"/>
    <rect y="252" width="640" height="48" fill="#141417"/>

    <!-- letrero -->
    <text x="34" y="56" font-family="Inter, sans-serif" font-weight="800" font-size="25" letter-spacing="2" fill="#a3e635" filter="url(#ah-glow)">CRAZY TECHNOLOGY</text>
    <rect x="34" y="66" width="120" height="3" rx="1.5" fill="#84cc16" opacity=".7"/>

    <!-- monitor curvo en pared -->
    <rect x="34" y="96" width="140" height="78" rx="7" fill="#1c1c20" stroke="#3a3a40" stroke-width="2"/>
    <rect x="41" y="103" width="126" height="64" rx="3" fill="#0b0b0d"/>
    <path d="M41 150 Q70 120 96 140 T167 118 V167 H41Z" fill="#84cc16" opacity=".28"/>
    <circle cx="136" cy="126" r="9" fill="#a3e635" opacity=".85"/>
    <rect x="96" y="174" width="20" height="10" fill="#26262a"/>

    <!-- estantes -->
    <g stroke="#3a3a40" stroke-width="3" stroke-linecap="round"><line x1="396" y1="104" x2="610" y2="104"/><line x1="396" y1="164" x2="610" y2="164"/><line x1="396" y1="224" x2="610" y2="224"/></g>
    <!-- fila 1: teclado, mouse, audífonos -->
    <rect x="408" y="80" width="82" height="20" rx="4" fill="#26262a" stroke="#84cc16" stroke-width="1.5"/>${keys}
    <ellipse cx="522" cy="92" rx="13" ry="10" fill="#26262a" stroke="#84cc16" stroke-width="1.5"/><line x1="522" y1="82" x2="522" y2="92" stroke="#84cc16"/>
    <path d="M556 100 V86 a20 20 0 0 1 40 0 V100" fill="none" stroke="#d4d4d8" stroke-width="5" stroke-linecap="round"/><rect x="552" y="90" width="9" height="14" rx="3" fill="#84cc16"/><rect x="591" y="90" width="9" height="14" rx="3" fill="#84cc16"/>
    <!-- fila 2: monitor, parlante, caja -->
    <rect x="410" y="116" width="74" height="42" rx="4" fill="#1c1c20" stroke="#52525b" stroke-width="1.5"/><rect x="415" y="121" width="64" height="32" rx="2" fill="#0b0b0d"/><path d="M415 148 L436 134 L452 144 L479 126 V153 H415Z" fill="#84cc16" opacity=".35"/>
    <rect x="504" y="126" width="26" height="32" rx="4" fill="#26262a" stroke="#84cc16" stroke-width="1.5"/><circle cx="517" cy="146" r="7" fill="#101012" stroke="#a3e635"/><circle cx="517" cy="134" r="2.5" fill="#a3e635"/>
    <rect x="548" y="132" width="50" height="26" rx="3" fill="#26262a" stroke="#52525b"/><rect x="552" y="138" width="22" height="4" rx="2" fill="#84cc16"/><rect x="552" y="146" width="34" height="3" rx="1.5" fill="#52525b"/>
    <!-- fila 3: cajas -->
    <rect x="410" y="186" width="56" height="34" rx="3" fill="#1c1c20" stroke="#52525b"/><rect x="416" y="192" width="22" height="4" rx="2" fill="#84cc16"/>
    <rect x="474" y="176" width="46" height="44" rx="3" fill="#1c1c20" stroke="#84cc16" stroke-width="1.5"/><circle cx="497" cy="198" r="9" fill="none" stroke="#84cc16" stroke-width="2.5" stroke-dasharray="3.8 3.8"/>
    <rect x="530" y="190" width="64" height="30" rx="3" fill="#26262a" stroke="#52525b"/><rect x="536" y="196" width="30" height="4" rx="2" fill="#a3e635" opacity=".8"/>

    <!-- persona -->
    <path d="M238 254 V212 Q238 182 292 178 Q346 182 346 212 V254 Z" fill="#65a30d"/>
    <path d="M268 182 Q292 204 316 182 L310 176 H274 Z" fill="#4d7c0f"/>
    <rect x="280" y="150" width="24" height="30" rx="8" fill="#d9a67f"/>
    <circle cx="292" cy="138" r="30" fill="#e3b08a"/>
    <path d="M262 134 Q262 100 292 100 Q324 100 322 136 Q310 118 292 118 Q274 118 262 134Z" fill="#1a1410"/>
    <circle cx="281" cy="140" r="2.6" fill="#1a1410"/><circle cx="303" cy="140" r="2.6" fill="#1a1410"/>
    <path d="M281 153 Q292 163 303 153" fill="none" stroke="#7c3f26" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="262" cy="142" r="5" fill="#d9a67f"/><circle cx="322" cy="142" r="5" fill="#d9a67f"/>
    <path d="M240 218 Q226 238 252 246" fill="none" stroke="#65a30d" stroke-width="20" stroke-linecap="round"/>
    <path d="M344 218 Q358 238 332 246" fill="none" stroke="#65a30d" stroke-width="20" stroke-linecap="round"/>
    <rect x="266" y="204" width="34" height="14" rx="3" fill="#0b0b0d"/><text x="283" y="214.5" font-family="Inter, sans-serif" font-size="8" font-weight="800" fill="#a3e635" text-anchor="middle">CT</text>

    <!-- mostrador -->
    <rect x="150" y="236" width="300" height="64" rx="6" fill="#1c1c20" stroke="#3a3a40" stroke-width="2"/>
    <rect x="150" y="236" width="300" height="5" rx="2.5" fill="#84cc16"/>
    <rect x="186" y="262" width="228" height="6" rx="3" fill="#26262a"/>
    <!-- laptop sobre el mostrador -->
    <path d="M360 236 L368 206 H420 L428 236Z" fill="#26262a" stroke="#84cc16" stroke-width="1.5"/><rect x="374" y="212" width="40" height="18" rx="2" fill="#0b0b0d"/><path d="M376 226 L386 218 L394 224 L412 214 V228 H376Z" fill="#84cc16" opacity=".4"/>
    <!-- audífonos sobre el mostrador -->
    <path d="M168 236 V226 a14 14 0 0 1 28 0 V236" fill="none" stroke="#d4d4d8" stroke-width="4" stroke-linecap="round"/><rect x="164" y="228" width="8" height="10" rx="3" fill="#84cc16"/><rect x="192" y="228" width="8" height="10" rx="3" fill="#84cc16"/>
    <g fill="#a3e635"><path d="${ART_STAR}" transform="translate(360 60) scale(1.1)" opacity=".9"/><path d="${ART_STAR}" transform="translate(620 70) scale(.8)" opacity=".7"/><path d="${ART_STAR}" transform="translate(196 118) scale(.7)" opacity=".7"/></g>
  </svg>`;
}
