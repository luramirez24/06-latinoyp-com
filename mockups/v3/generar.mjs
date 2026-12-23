/**
 * Genera los mockups navegables de las 3 direcciones de diseño v3 de LatinoYP.com.
 * Mismo contenido (Houston, TX · 77023), mismos datos y mismas rutas en las tres;
 * cambia el mundo visual. Uso: node mockups/v3/generar.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = dirname(fileURLToPath(import.meta.url));
const e = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ------------------------------------------------------------------ */
/* Iconos (mismos trazos que el sitio)                                 */
/* ------------------------------------------------------------------ */
const TRAZOS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  pin: '<path d="M12 21s-7-5.3-7-11a7 7 0 0 1 14 0c0 5.7-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  camion: '<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>',
  comida: '<path d="M7 3v7a2 2 0 0 0 4 0V3"/><path d="M9 10v11"/><path d="M17 3c-2 2-2 5 0 7v11"/>',
  taller: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5 2.5-2.5Z"/>',
  construccion: '<path d="M14.5 3.5 20.5 9.5 18 12 12 6z"/><path d="m11 7 6 6-8.5 8.5H5v-3.5L11 7Z"/>',
  servicios: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5A2.5 2.5 0 0 1 11 3h2a2.5 2.5 0 0 1 2.5 2.5V7"/><path d="M3 13h18"/>',
  tienda: '<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  telefono: '<path d="M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>',
  whatsapp: '<path d="M3 21l1.7-4.9A8.5 8.5 0 1 1 8 19.3L3 21Z"/><path d="M9 8.5c.5 3 2.5 5 5.5 6l1-1.5 1.8.8c-.2 1.6-1.4 2.4-2.8 2.2-4-.6-7-3.6-7.6-7.6-.2-1.4.6-2.6 2.2-2.8l.8 1.8L9 8.5Z"/>',
  sms: '<path d="M4 5h16v11H8.5L4 20V5Z"/><path d="M8 9.5h8M8 12.5h5"/>',
  ruta: '<path d="M12 2 3.5 21l8.5-4.6L20.5 21 12 2Z"/>',
  estrella: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8L12 3Z"/>',
  compartir: '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.4 10.8 7.2-4.4M8.4 13.2l7.2 4.4"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.4"/><circle cx="17" cy="7" r=".9" fill="currentColor"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  sobre: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.7 7.5 8.3 5.8 8.3-5.8"/>',
  cafe: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z"/><path d="M16 10h1.4a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3v2.2M12 3v2.2"/>',
  flecha: '<path d="m9 6 6 6-6 6"/>',
  abajo: '<path d="m6 9 6 6 6-6"/>',
};
const copa = (t = 14) => `<span class="copa" aria-hidden="true">${ico('cafe', t)}</span>`;
const ico = (n, t = 18) =>
  `<svg class="ico" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAZOS[n] || TRAZOS.pin}</svg>`;

/* ------------------------------------------------------------------ */
/* Contenido compartido (Houston, TX · 77023)                          */
/* ------------------------------------------------------------------ */
const NEG = {
  tacosol: { nombre: 'Taquería El Sol de Houston', cat: 'Comida / Antojitos', ini: 'TS', dist: '0.8', precio: 'Desde $12', abierto: true, cierre: '10:00 PM', domicilio: true, apoyo: true, dest: true, desc: 'Tacos al pastor, quesabirria y antojitos hechos al momento en el East End.' },
  panaderia: { nombre: 'Panadería La Espiga de Oro', cat: 'Comida / Antojitos', ini: 'PE', dist: '1.1', precio: 'Desde $8', abierto: true, cierre: '8:00 PM', apoyo: true, desc: 'Pan dulce recién horneado, pasteles por encargo y bolillos.' },
  abarrotes: { nombre: 'Abarrotes La Mexicana', cat: 'Tiendas', ini: 'LM', dist: '0.9', precio: 'Desde $5', abierto: true, cierre: '9:00 PM', desc: 'Abarrotes, tortillas hechas a mano, cremería y dulces mexicanos.' },
  primos: { nombre: 'Taquería Los Primos', cat: 'Comida / Antojitos', ini: 'LP', dist: '1.4', precio: 'Desde $10', abierto: true, cierre: '10:00 PM', domicilio: true, desc: 'Tacos de carnitas, suadero y al pastor con salsas caseras.' },
  guero: { nombre: 'Tacos y Más El Güero', cat: 'Comida / Antojitos', ini: 'TG', dist: '2.3', precio: 'Desde $9', abierto: false, detalle: 'Abre hoy a las 5:00 PM', domicilio: true, desc: 'Tacos de barbacoa, quesadillas y consomé los fines de semana.' },
  llantas: { nombre: 'Llantas y Frenos Rápido', cat: 'Talleres / Mecánica', ini: 'LR', dist: '6.2', precio: 'Desde $45', abierto: false, detalle: 'Abre mañana a las 8:00 AM', apoyo: true, desc: 'Llantas nuevas y usadas, alineación, balanceo y frenos el mismo día.' },
  rayo: { nombre: 'Carrocería y Pintura El Rayo', cat: 'Talleres / Mecánica', ini: 'CR', dist: '8.1', precio: 'Desde $150', abierto: false, detalle: 'Abre mañana a las 8:00 AM', dest: true, desc: 'Hojalatería, pintura automotriz y reparación de golpes para aseguranza.' },
  compadres: { nombre: 'Handyman Los Compadres', cat: 'Construcción / Handyman', ini: 'HC', dist: '8.4', precio: 'Desde $75', abierto: true, cierre: '6:00 PM', domicilio: true, desc: 'Reparaciones del hogar: plomería menor, electricidad, puertas y muebles.' },
  flor: { nombre: 'Salón de Belleza Flor de Mayo', cat: 'Servicios', ini: 'FM', dist: '6.5', precio: 'Desde $35', abierto: true, cierre: '8:00 PM', desc: 'Uñas acrílicas, corte, tinte y peinados para fiesta.' },
};
const DESTACADOS = [NEG.tacosol, NEG.rayo];
const CERCANOS = [NEG.abarrotes, NEG.panaderia, NEG.llantas, NEG.flor, NEG.compadres, NEG.primos];
const RESULTADOS = [NEG.tacosol, NEG.primos, NEG.guero];
const HORARIO = [['Lunes', '9:00 AM – 10:00 PM'], ['Martes', '9:00 AM – 10:00 PM'], ['Miércoles', '9:00 AM – 10:00 PM'], ['Jueves', '9:00 AM – 10:00 PM'], ['Viernes', '9:00 AM – 10:00 PM'], ['Sábado', '9:00 AM – 10:00 PM'], ['Domingo', '9:00 AM – 10:00 PM']];
const HORARIO_A = HORARIO.map(([d, h]) => [d, h.replace('–', 'a')]);
const SOBRE = 'Somos una taquería familiar en el East End de Houston. Nuestra especialidad es el pastor hecho en trompo y las quesabirria con consomé. Aceptamos efectivo y tarjeta; hay estacionamiento en la parte trasera.';
const TIP = 'Tu ficha ya está activa gratis. LatinoYP no tiene anuncios invasivos y se sostiene gracias a nuestra comunidad: ¿nos invitas un café de $5 USD/mes para mantener tu ficha con insignia de Apoyo Comunitario?';
const COPY = '© 2026 LatinoYP.com · De latinos para latinos en Estados Unidos';
const LEMA = 'De latinos para latinos en EE. UU.';

const FILTROS = [['check', 'Se habla español'], ['reloj', 'Abierto 24/7'], ['camion', 'A domicilio']];
const CATS = [['comida', 'Comida / Antojitos'], ['taller', 'Talleres / Mecánica'], ['construccion', 'Construcción / Handyman'], ['servicios', 'Servicios'], ['tienda', 'Tiendas']];
function chips(cls, activa = '') {
  const items = [...FILTROS.map(([i, t]) => [i, t, false]), ...CATS.map(([i, t]) => [i, t, t === activa])];
  return items
    .map(([i, t, on]) => `<a class="${cls}${on ? ` ${cls}--on` : ''}" href="buscar.html"${on ? ' aria-current="true"' : ''}>${ico(i, 16)}<span>${e(t)}</span></a>`)
    .join('');
}

/* ------------------------------------------------------------------ */
/* Barra de propuestas y documento                                     */
/* ------------------------------------------------------------------ */
const DIRS = { 1: 'Mercado', 2: 'Ruta', 3: 'Edición' };
const PAGS = { inicio: 'Inicio', buscar: 'Buscar', ficha: 'Ficha', alta: 'Alta' };
const ARCH = { inicio: 'inicio.html', buscar: 'buscar.html', ficha: 'ficha.html', alta: 'alta.html' };

function barra(dir, pag) {
  const dis = [1, 2, 3]
    .map((n) => `<a href="../direccion-${n}/${ARCH[pag]}"${n === dir ? ' aria-current="true"' : ''}>${n === 2 ? '<span class="star" aria-hidden="true">★</span>' : ''}${n} ${DIRS[n]}</a>`)
    .join('');
  const pags = Object.keys(PAGS)
    .map((p) => `<a href="${ARCH[p]}"${p === pag ? ' aria-current="page"' : ''}>${PAGS[p]}</a>`)
    .join('');
  return `<header id="propbar"><div class="pb-in"><a class="pb-brand" href="../index.html"><strong>LatinoYP</strong><span>Propuestas v3</span></a><nav class="pb-designs" aria-label="Direcciones de diseño">${dis}</nav><nav class="pb-pages" aria-label="Pantallas de la propuesta">${pags}</nav><a class="pb-index" href="../index.html">Índice</a></div></header>`;
}

const DESCS = {
  inicio: 'Portada del directorio LatinoYP.com: buscador, ubicación por ZIP y negocios latinos cerca de ti.',
  buscar: 'Resultados de búsqueda en LatinoYP.com ordenados por cercanía, con distancia en millas.',
  ficha: 'Ficha de negocio en LatinoYP.com: horario, ubicación, WhatsApp, llamada y cómo llegar.',
  alta: 'Alta gratuita de un negocio latino en LatinoYP.com, con la tarjeta de apoyo comunitario.',
};

function documento(dir, pag, titulo, cuerpo) {
  return `<!doctype html>
<html lang="es-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="${e(DESCS[pag] || '')}">
<title>${e(titulo)} · LatinoYP · Dirección ${dir} (${DIRS[dir]})</title>
<link rel="stylesheet" href="../barra.css">
<link rel="stylesheet" href="estilo.css">
</head>
<body class="d${dir} pag-${pag}">
<a class="sr" href="#contenido">Saltar al contenido</a>
${barra(dir, pag)}
${cuerpo}
</body>
</html>
`;
}

/* ================================================================== */
/* DIRECCIÓN 1 · MERCADO (Fraunces + Hanken Grotesk)                   */
/* ================================================================== */
const d1 = {
  header: () => `<header class="h1"><div class="wrap h1-in">
  <a class="h1-logo" href="inicio.html">Latino<span>YP</span><small>.com</small></a>
  <nav class="h1-nav" aria-label="Principal"><a href="buscar.html">Buscar</a><a href="inicio.html#secciones">Secciones</a><a href="alta.html">Para negocios</a></nav>
  <a class="btn-1" href="alta.html">Agregar mi negocio</a>
</div></header>`,
  footer: () => `<footer class="f1"><div class="wrap">
  <div class="f1-grid">
    <div><p class="f1-marca">Latino<span>YP</span>.com</p><p class="f1-lema">${LEMA}</p><p class="f1-txt">Directorio de negocios latinos en Estados Unidos. Busca por ZIP Code, encuentra cerca de ti y contacta sin registrarte.</p></div>
    <div><h3>Directorio</h3><ul><li><a href="buscar.html">Buscar negocios</a></li><li><a href="inicio.html#secciones">Secciones</a></li><li><a href="../index.html">Índice de propuestas</a></li></ul></div>
    <div><h3>Para dueños</h3><ul><li><a href="alta.html">Agregar mi negocio</a></li><li><a href="../index.html">Planes y apoyos</a></li></ul></div>
    <div><h3>Legal y ayuda</h3><ul><li><a href="../index.html">Términos de uso</a></li><li><a href="../index.html">Aviso de privacidad</a></li><li><a href="../index.html">Cancelaciones y reembolsos</a></li><li><a href="mailto:soporte@latinoyp.com">soporte@latinoyp.com</a></li></ul></div>
  </div>
  <div class="f1-legal"><span>${COPY}</span><span>Tu ubicación: Houston, TX 77023 (por defecto) · <button type="button" class="linkbtn">Cambiar ubicación</button></span></div>
</div></footer>`,
  card: (n, { dest = false } = {}) => `<article class="t1">
  <span class="t1-logo" aria-hidden="true">${e(n.ini)}</span>
  <div class="t1-body">
    <div class="t1-top"><h3><a href="ficha.html">${e(n.nombre)}</a></h3>${dest ? '<span class="sello-dest">Destacado</span>' : ''}</div>
    <p class="t1-meta">${e(n.cat)} · a ${e(n.dist)} mi · <em>${e(n.precio)}</em></p>
    <p class="t1-desc">${e(n.desc)}</p>
    <p class="t1-pie">${n.abierto ? '<span class="abierto"><i></i>Abierto ahora</span>' : '<span class="cerrado"><i></i>Cerrado</span>'}${n.domicilio ? '<span class="etq">A domicilio</span>' : ''}${n.apoyo ? '<span class="etq etq-apoyo">☕ Apoya la comunidad</span>' : ''}</p>
  </div>
</article>`,
  inicio: () => `${d1.header()}<main id="contenido">
<section class="d1-hero"><div class="wrap d1-hero-in">
  <div class="d1-hero-txt">
    <h1>¿Qué necesitas <em>hoy</em>?</h1>
    <p class="d1-lema">${LEMA}</p>
    <p class="d1-lead">Encuentra negocios cerca de ti en Houston y en todo Estados Unidos. Busca por ZIP Code y contacta por WhatsApp, llamada o SMS sin registrarte.</p>
    <form class="d1-busca" action="buscar.html" method="get" role="search">
      ${ico('search', 22)}<label class="sr" for="q1">Qué buscas</label>
      <input id="q1" name="q" type="search" placeholder="Ej. Plomero, tacos, mecánico en Houston…">
      <button class="btn-1" type="submit">Buscar</button>
    </form>
    <div class="d1-bajo">
      <button type="button" class="d1-ubi">${ico('pin', 20)}<span>En Houston, TX</span><b>Cambiar</b></button>
      <p class="d1-ej">Prueba: <a href="buscar.html">tacos</a> · <a href="buscar.html">plomero</a> · <a href="buscar.html">llantas</a> · <a href="buscar.html">handyman</a></p>
    </div>
  </div>
  <aside class="d1-cartel" aria-label="Hoy en Houston">
    <p class="d1-cartel-top">Hoy en Houston <span>77023</span></p>
    <p class="d1-cartel-num">8</p>
    <p class="d1-cartel-lbl">negocios latinos cerca de ti</p>
    <ul class="d1-cartel-list">
      <li><span>Comida / Antojitos</span><b>3</b></li><li><span>Talleres / Mecánica</span><b>2</b></li><li><span>Servicios</span><b>1</b></li><li><span>Construcción / Handyman</span><b>1</b></li><li><span>Tiendas</span><b>1</b></li>
    </ul>
  </aside>
</div></section>
<div class="wrap d1-chips" id="secciones" aria-label="Filtros y secciones">${chips('chip1')}</div>
<section class="wrap bloque"><div class="bloque-cab"><h2>Destacados</h2><span class="nota">${ico('info', 16)} Pagan por aparecer aquí</span></div><div class="rejilla-2">${DESTACADOS.map((n) => d1.card(n, { dest: true })).join('')}</div></section>
<section class="wrap bloque"><div class="bloque-cab"><h2>Negocios cerca de Houston, TX</h2><a class="ver" href="buscar.html">Ver todos</a></div><div class="rejilla-2">${CERCANOS.map((n) => d1.card(n)).join('')}</div></section>
<section class="wrap"><div class="d1-banda"><div><h2>¿Tienes un negocio? Tu ficha es gratis.</h2><p>Publícala en 2 minutos, sin tarjeta de crédito. Aparece cuando alguien busque lo que vendes en tu ZIP Code.</p></div><a class="btn-maiz" href="alta.html">Agregar mi negocio</a></div></section>
</main>${d1.footer()}`,
  buscar: () => `${d1.header()}<main id="contenido" class="wrap pagina">
  <nav class="migas" aria-label="Miga de pan"><a href="inicio.html">Inicio</a> / Buscar</nav>
  <h1 class="p-titulo">Resultados para «tacos»</h1>
  <p class="p-sub">3 negocios encontrados en Houston, TX 77023. Estás viendo Houston, TX por defecto: <button type="button" class="linkbtn">cambia tu ubicación</button> para ordenar por tu zona.</p>
  <form class="d1-busca d1-busca--pag" action="buscar.html" method="get" role="search">${ico('search', 20)}<label class="sr" for="q2">Qué buscas</label><input id="q2" name="q" type="search" value="tacos"><button class="btn-1" type="submit">Buscar</button></form>
  <div class="d1-chips d1-chips--pag">${chips('chip1', 'Comida / Antojitos')}</div>
  <h2 class="res-cuenta">3 resultados · ordenados por cercanía</h2>
  <div class="rejilla-2">${RESULTADOS.map((n) => d1.card(n, { dest: !!n.dest })).join('')}</div>
  <p class="d1-ayuda">¿Tienes un negocio y no apareces? <a href="alta.html">Agrégalo gratis en 2 minutos</a>.</p>
</main>${d1.footer()}`,
  ficha: () => `${d1.header()}<main id="contenido" class="wrap pagina">
  <nav class="migas" aria-label="Miga de pan"><a href="inicio.html">Inicio</a> / <a href="buscar.html">Comida / Antojitos</a> / Taquería El Sol de Houston</nav>
  <div class="ficha-grid">
    <article>
      <header class="f1-cab">
        <div class="f1-logo" aria-hidden="true">TS</div>
        <div class="f1-cab-txt">
          <h1>Taquería El Sol de Houston</h1>
          <p class="f1-meta"><a href="buscar.html">Comida / Antojitos</a><span>a 0.8 mi de Houston, TX</span><span>Houston, TX 77023</span></p>
          <p class="f1-estado"><span class="abierto"><i></i>Abierto ahora</span><span>Cierra a las 10:00 PM</span><span>Desde $12</span></p>
          <div class="f1-sellos"><span class="sello-dest">Destacado · Pagan por aparecer aquí</span><span class="etq etq-apoyo">☕ Apoya la comunidad</span><span class="etq">Se habla español</span><span class="etq">A domicilio</span></div>
        </div>
      </header>
      <p class="f1-desc">Tacos al pastor, quesabirria y antojitos hechos al momento en el East End.</p>
      <section class="f1-bloque"><h2>Quiénes somos</h2><p>${SOBRE}</p></section>
      <details class="f1-horario"><summary><span>${ico('reloj', 18)} Hoy: <strong>9:00 AM – 10:00 PM</strong></span><span class="f1-ver">Ver la semana</span></summary><table><caption class="sr">Horario de atención</caption><tbody>${HORARIO.map(([d, h], i) => `<tr${i === 0 ? ' class="hoy"' : ''}><th scope="row">${d}</th><td>${h}</td></tr>`).join('')}</tbody></table></details>
      <section class="f1-bloque"><h2>Fotos</h2><div class="f1-fotos"><div class="foto-ph" role="img" aria-label="Foto pendiente: fachada del negocio"><span>Foto 1 · Fachada</span></div><div class="foto-ph" role="img" aria-label="Foto pendiente: platillo de la casa"><span>Foto 2 · Platillo</span></div><div class="foto-ph" role="img" aria-label="Foto pendiente: interior del local"><span>Foto 3 · Interior</span></div></div></section>
      <section class="f1-bloque"><h2>Información</h2><ul class="f1-info"><li>${ico('pin', 18)}<span>1001 Navigation Blvd, Houston, TX 77023</span></li><li>${ico('telefono', 18)}<span>(713) 555-0101</span></li><li>${ico('reloj', 18)}<span>Zona horaria: America/Chicago</span></li></ul><p class="f1-reporte">¿Datos incorrectos? <a href="../index.html">Repórtala aquí</a>.</p></section>
    </article>
    <aside class="f1-contacto" aria-label="Contacto">
      <h2>Contacta a Taquería El Sol de Houston</h2>
      <button type="button" class="btn-wa">${ico('whatsapp', 20)} WhatsApp</button>
      <button type="button" class="btn-llamar">${ico('telefono', 18)} Llamar (713) 555-0101</button>
      <button type="button" class="btn-linea">${ico('sms', 18)} Enviar SMS</button>
      <button type="button" class="btn-linea">${ico('ruta', 18)} Cómo llegar</button>
      <p class="nota-contacto">Contacto directo, sin registro ni intermediarios.</p>
      <a class="chip1" href="../index.html">${ico('instagram', 16)}<span>Instagram</span></a>
    </aside>
  </div>
</main>
<div class="barra-fija" role="group" aria-label="Contacto rápido">
  <button type="button" class="bf-1">${ico('estrella', 20)}<span>Guardar</span></button>
  <button type="button" class="bf-1 bf-wa">${ico('whatsapp', 20)}<span>WhatsApp</span></button>
  <button type="button" class="bf-1">${ico('telefono', 20)}<span>Llamar</span></button>
  <button type="button" class="bf-1">${ico('ruta', 20)}<span>Cómo llegar</span></button>
  <button type="button" class="bf-1">${ico('compartir', 20)}<span>Compartir</span></button>
</div>${d1.footer()}`,
  alta: () => `${d1.header()}<main id="contenido" class="wrap pagina pagina-angosta">
  <div class="pasos" aria-label="Pasos del alta"><span class="paso paso--on"><b>1</b> Verifica tu correo</span><span class="paso"><b>2</b> Datos de tu negocio</span><span class="paso"><b>3</b> ¡Publicada!</span></div>
  <h1 class="p-titulo">Agrega tu negocio gratis</h1>
  <p class="p-sub">En 2 minutos y sin tarjeta de crédito. Primero confirma que el correo es tuyo.</p>
  <div class="alta-grid">
    <form class="f1-form" action="inicio.html" method="get">
      <h2>Paso 1 · Verifica tu correo</h2>
      <div class="campo"><label for="a1-nombre">Tu nombre</label><input id="a1-nombre" name="nombre" type="text" placeholder="Ej. María López"></div>
      <div class="campo"><label for="a1-correo">Correo electrónico</label><input id="a1-correo" name="correo" type="email" placeholder="tucorreo@ejemplo.com"><p class="ayuda">Ahí te llega un código de 6 dígitos. Si no lo ves, revisa spam o promociones.</p></div>
      <button class="btn-1" type="submit">Enviar código</button>
      <p class="ayuda">¿Ya tienes cuenta? <a href="inicio.html">Entra aquí</a>.</p>
    </form>
    <aside class="propina propina-1" aria-label="Apoya la comunidad">
      <p class="propina-lema">${LEMA}</p>
      <h2><span aria-hidden="true">☕</span> ¿Nos invitas un café?</h2>
      <p>${TIP}</p>
      <div class="montos"><button type="button">$3 USD</button><button type="button" class="on" aria-pressed="true">$5 USD</button><button type="button">$10 USD</button><button type="button">$25 USD</button></div>
      <button type="button" class="btn-1">Invitar un café de $5 USD/mes</button>
      <p class="ayuda">Tú eliges el monto (mínimo $3 USD). Cancelas cuando quieras.</p>
    </aside>
  </div>
</main>${d1.footer()}`,
};

/* ================================================================== */
/* DIRECCIÓN 2 · RUTA (Bricolage Grotesque + Figtree)                  */
/* ================================================================== */
const d2 = {
  header: () => `<header class="h2"><div class="wrap h2-in">
  <a class="h2-logo" href="inicio.html"><span class="h2-escudo" aria-hidden="true">YP</span><span class="h2-marca">LatinoYP<span class="h2-punto">.com</span></span></a>
  <nav class="h2-nav" aria-label="Principal"><a href="buscar.html">Buscar</a><a href="inicio.html#secciones">Secciones</a><a href="alta.html">Para negocios</a></nav>
  <a class="btn-2" href="alta.html">+ Agregar<span class="largo"> mi negocio</span></a>
</div></header>`,
  footer: () => `<footer class="f2"><div class="wrap">
  <div class="f2-grid">
    <div><p class="f2-marca">Latino<span>YP</span><small>.com</small></p><p class="f2-lema">${LEMA}</p></div>
    <div><h3>Directorio</h3><ul><li><a href="buscar.html">Buscar negocios</a></li><li><a href="inicio.html#secciones">Secciones</a></li></ul></div>
    <div><h3>Para dueños</h3><ul><li><a href="alta.html">Agregar mi negocio</a></li><li><a href="../index.html">Planes y apoyos</a></li></ul></div>
    <div><h3>Legal y ayuda</h3><ul><li><a href="../index.html">Términos y privacidad</a></li><li><a href="mailto:soporte@latinoyp.com">soporte@latinoyp.com</a></li></ul></div>
  </div>
  <div class="f2-legal"><span>${COPY}</span><span>Tu ubicación: Houston, TX 77023. <button type="button" class="linkbtn">Cambiar</button></span></div>
</div></footer>`,
  card: (n, { dest = false } = {}) => `<article class="t2">
  <div class="t2-cabeza">
    <h3><a href="ficha.html">${e(n.nombre)}</a></h3>
    <div class="t2-milla" aria-label="A ${e(n.dist)} millas"><strong>${e(n.dist)}</strong><span>MI</span></div>
  </div>
  <p class="t2-meta">${dest ? '<span class="t2-dest">Destacado</span>' : ''}<span>${e(n.cat)}</span><span class="t2-precio">${e(n.precio)}</span></p>
  <p class="t2-desc">${e(d2.DESC[n.ini] || n.desc)}</p>
  <p class="t2-pie">${n.abierto ? '<span class="abierto"><i></i>Abierto ahora</span>' : '<span class="cerrado"><i></i>Cerrado</span>'}${n.domicilio ? '<span class="etq">A domicilio</span>' : ''}${n.apoyo ? `<span class="etq etq-apoyo">${copa(14)}<span>Apoya la comunidad</span></span>` : ''}<span class="t2-ver" aria-hidden="true">Ver ficha ${ico('flecha', 16)}</span></p>
</article>`,
  inicio: () => `${d2.header()}<main id="contenido">
<section class="d2-hero"><div class="wrap">
  <h1>¿Qué necesitas <em>hoy?</em></h1>
  <p class="d2-lema">${LEMA}</p>
  <form class="d2-busca" action="buscar.html" method="get" role="search">${ico('search', 22)}<label class="sr" for="q1">Qué buscas</label><input id="q1" name="q" type="search" placeholder="Ej. tacos, plomero…"><button class="btn-2" type="submit">Buscar</button></form>
  <p class="d2-placa">${ico('pin', 16)}<span class="d2-placa-txt"><small>Tu ubicación</small><strong>Houston, TX 77023</strong></span><button type="button" class="d2-cambiar">Cambiar</button></p>
</div></section>
<nav class="wrap d2-cats" id="secciones" aria-label="Categorías">${CATS.map(([i, t]) => `<a class="cat2" href="buscar.html">${ico(i, 20)}<span>${e(t.replace(' / Antojitos', '').replace(' / Mecánica', '').replace(' / Handyman', ''))}</span></a>`).join('')}</nav>
<section class="wrap bloque"><div class="bloque-cab"><h2>Destacados</h2><span class="nota">${ico('info', 15)} Pagan por aparecer aquí</span></div><div class="rejilla-2">${DESTACADOS.map((n) => d2.card(n, { dest: true })).join('')}</div></section>
<section class="wrap bloque"><div class="bloque-cab"><h2>Negocios cerca de ti</h2><a class="ver" href="buscar.html">Ver todos</a></div><div class="rejilla-2">${[NEG.abarrotes, NEG.panaderia, NEG.llantas, NEG.flor].map((n) => d2.card(n)).join('')}</div></section>
<section class="wrap"><div class="d2-banda"><h2>¿Tienes un negocio? Tu ficha es gratis.</h2><a class="btn-2" href="alta.html">Agregar mi negocio</a></div></section>
</main>${d2.footer()}`,
  buscar: () => `${d2.header()}<main id="contenido" class="wrap pagina pagina-buscar">
  <nav class="migas" aria-label="Miga de pan"><a href="inicio.html">Inicio</a> / Buscar</nav>
  <h1 class="p-titulo">Resultados para «tacos»</h1>
  <p class="p-sub"><strong>3</strong> negocios en <strong>Houston, TX 77023</strong>. <button type="button" class="linkbtn">Cambiar</button></p>
  <form class="d2-busca d2-busca--pag" action="buscar.html" method="get" role="search">${ico('search', 20)}<label class="sr" for="q2">Qué buscas</label><input id="q2" name="q" type="search" value="tacos"><button class="btn-2" type="submit">Buscar</button></form>
  <div class="d2-filtros">
    <div class="d2-chips d2-chips--pag">${FILTROS.map(([i, t]) => `<a class="chip2" href="buscar.html">${ico(i, 14)}<span>${e(t)}</span></a>`).join('')}</div>
    <details class="d2-select"><summary><span class="d2-select-lbl">Categoría</span><span class="d2-select-val">Comida / Antojitos</span>${ico('abajo', 18)}</summary><div class="d2-select-opts">${CATS.map(([i, t]) => `<a class="opt2${t === 'Comida / Antojitos' ? ' opt2--on' : ''}" href="buscar.html"${t === 'Comida / Antojitos' ? ' aria-current="true"' : ''}>${ico(i, 18)}<span>${e(t)}</span>${t === 'Comida / Antojitos' ? ico('check', 18) : ''}</a>`).join('')}</div></details>
  </div>
  <h2 class="sr">Negocios encontrados</h2>
  <div class="rejilla-2">${RESULTADOS.map((n) => d2.card(n, { dest: !!n.dest })).join('')}</div>
  <p class="d2-ayuda">¿Tienes un negocio? <a href="alta.html">Agrégalo gratis</a>.</p>
</main>${d2.footer()}`,
  ficha: () => `${d2.header()}<main id="contenido" class="wrap pagina pagina-ficha">
  <nav class="migas" aria-label="Miga de pan"><a href="inicio.html">Inicio</a> / <a href="buscar.html">Comida / Antojitos</a> / Taquería El Sol de Houston</nav>
  <header class="f2-panel">
    <div class="f2-panel-txt">
      <h1>Taquería El Sol de Houston</h1>
      <p class="f2-ruta">${ico('comida', 16)} <span>Comida / Antojitos</span><span class="f2-precio">Desde $12</span></p>
      <p class="f2-panel-meta">${ico('pin', 16)} 1001 Navigation Blvd, Houston, TX 77023</p>
      <p class="f2-panel-estado"><span class="abierto"><i></i>Abierto ahora</span><span>Cierra 10:00 PM</span></p>
    </div>
    <div class="f2-panel-milla" aria-label="A 0.8 millas"><strong>0.8</strong><span>MI</span></div>
  </header>
  <div class="f2-sellos"><span class="t2-dest">Destacado, pagan por aparecer aquí</span><span class="etq etq-apoyo">${copa(15)}<span>Apoya la comunidad</span></span><span class="etq">Se habla español</span><span class="etq">A domicilio</span></div>
  <div class="ficha-grid">
    <article>
      <p class="f2-desc">Tacos al pastor, quesabirria y antojitos hechos al momento en el East End.</p>
      <details class="f2-horario"><summary><span>${ico('reloj', 18)} Hoy: <strong>9:00 AM a 10:00 PM</strong></span><span class="f2-ver">Ver la semana</span></summary><table><caption class="sr">Horario de atención</caption><tbody>${HORARIO_A.map(([d, h], i) => `<tr${i === 0 ? ' class="hoy"' : ''}><th scope="row">${d}</th><td>${h}</td></tr>`).join('')}</tbody></table></details>
      <section class="f2-bloque"><h2>Quiénes somos</h2><p>Taquería familiar del East End. Especialidad: pastor al trompo y quesabirria. Aceptamos efectivo y tarjeta.</p></section>
      <section class="f2-bloque"><h2>Fotos</h2><div class="f2-fotos"><div class="foto-ph" role="img" aria-label="Foto pendiente: fachada del negocio"><span>Fachada</span></div><div class="foto-ph" role="img" aria-label="Foto pendiente: platillo de la casa"><span>Platillo</span></div><div class="foto-ph" role="img" aria-label="Foto pendiente: interior del local"><span>Interior</span></div></div></section>
      <section class="f2-bloque"><h2>Información</h2><ul class="f2-info"><li>${ico('pin', 18)}<span>1001 Navigation Blvd, Houston, TX 77023</span></li><li>${ico('telefono', 18)}<span>(713) 555-0101</span></li></ul><p class="f2-reporte">¿Datos incorrectos? <a href="../index.html">Repórtala aquí</a>.</p></section>
    </article>
    <aside class="f2-contacto" aria-label="Contacto">
      <h2>Contacta a Taquería El Sol de Houston</h2>
      <button type="button" class="btn-wa">${ico('whatsapp', 20)} WhatsApp</button>
      <button type="button" class="btn-llamar">${ico('telefono', 18)} Llamar (713) 555-0101</button>
      <button type="button" class="btn-linea">${ico('sms', 18)} Enviar SMS</button>
      <button type="button" class="btn-linea">${ico('ruta', 18)} Cómo llegar</button>
      <p class="nota-contacto">Contacto directo, sin registro.</p>
    </aside>
  </div>
</main>
<div class="barra-fija" role="group" aria-label="Contacto rápido">
  <button type="button" class="bf-2">${ico('estrella', 20)}<span>Guardar</span></button>
  <button type="button" class="bf-2 bf-wa">${ico('whatsapp', 20)}<span>WhatsApp</span></button>
  <button type="button" class="bf-2">${ico('telefono', 20)}<span>Llamar</span></button>
  <button type="button" class="bf-2">${ico('ruta', 20)}<span>Cómo llegar</span></button>
  <button type="button" class="bf-2">${ico('compartir', 20)}<span>Compartir</span></button>
</div>${d2.footer()}`,
  alta: () => `${d2.header()}<main id="contenido" class="wrap pagina pagina-angosta">
  <div class="pasos" aria-label="Paso 1 de 3">
    <p class="pasos-txt"><strong>Paso 1 de 3</strong><span>Verifica tu correo</span></p>
    <div class="pasos-barra" aria-hidden="true"><i class="on"></i><i></i><i></i></div>
  </div>
  <h1 class="p-titulo">Agrega tu negocio gratis</h1>
  <p class="p-sub">Gratis y sin tarjeta. Publicas en 2 minutos.</p>
  <div class="alta-grid">
    <form class="f2-form" action="inicio.html" method="get">
      <h2>Verifica tu correo</h2>
      <div class="campo"><label for="a1-nombre">Tu nombre</label><input id="a1-nombre" name="nombre" type="text" placeholder="Ej. María López"></div>
      <div class="campo"><label for="a1-correo">Correo electrónico</label><input id="a1-correo" name="correo" type="email" placeholder="tucorreo@ejemplo.com"><p class="ayuda">Te enviamos un código de 6 dígitos.</p></div>
      <button class="btn-2" type="submit">Enviar código</button>
      <p class="ayuda">¿Ya tienes cuenta? <a href="inicio.html">Entra aquí</a>.</p>
    </form>
    <aside class="propina propina-2" aria-label="Apoya la comunidad">
      <p class="propina-lema">${LEMA}</p>
      <h2>${ico('cafe', 22)}<span>¿Nos invitas un café?</span></h2>
      <p>${TIP}</p>
      <div class="montos"><button type="button">$3 USD</button><button type="button" class="on" aria-pressed="true">$5 USD</button><button type="button">$10 USD</button><button type="button">$25 USD</button></div>
      <button type="button" class="btn-2">Invitar un café de $5 USD/mes</button>
      <p class="ayuda">Tú eliges el monto (mínimo $3 USD). Cancelas cuando quieras.</p>
    </aside>
  </div>
</main>${d2.footer()}`,
};
d2.DESC = {
  TS: 'Tacos al pastor, quesabirria y antojitos.',
  PE: 'Pan dulce, pasteles por encargo y bolillos.',
  LM: 'Abarrotes, tortillas a mano y cremería.',
  LP: 'Carnitas, suadero y al pastor.',
  TG: 'Barbacoa, quesadillas y consomé.',
  LR: 'Llantas, alineación, balanceo y frenos.',
  CR: 'Hojalatería, pintura y golpes.',
  HC: 'Reparaciones del hogar y plomería menor.',
  FM: 'Uñas, corte, tinte y peinados.',
};

/* ================================================================== */
/* DIRECCIÓN 3 · EDICIÓN (Petrona + Onest)                             */
/* ================================================================== */
const d3 = {
  header: (conMasthead = false) =>
    conMasthead
      ? `<header class="h3 h3--masthead"><div class="wrap">
  <p class="h3-vol">Houston, TX · Edición de hoy · ${LEMA}</p>
  <a class="h3-masthead" href="inicio.html">LatinoYP.com</a>
  <div class="h3-barra"><nav class="h3-nav" aria-label="Principal"><a href="buscar.html">Buscar</a><a href="inicio.html#secciones">Secciones</a><a href="alta.html">Para negocios</a></nav><a class="btn-3" href="alta.html">Agregar mi negocio</a></div>
</div></header>`
      : `<header class="h3"><div class="wrap h3-in"><a class="h3-logo" href="inicio.html">LatinoYP.com</a><p class="h3-ed">Houston, TX · Edición de hoy</p><nav class="h3-nav" aria-label="Principal"><a href="buscar.html">Buscar</a><a href="inicio.html#secciones">Secciones</a><a class="btn-3" href="alta.html">Agregar mi negocio</a></nav></div></header>`,
  footer: () => `<footer class="f3"><div class="wrap">
  <div class="f3-grid">
    <div><p class="f3-marca">LatinoYP.com</p><p class="f3-lema">${LEMA}</p><p class="f3-txt">Directorio de negocios latinos en Estados Unidos. Busca por ZIP Code, encuentra cerca de ti y contacta sin registrarte.</p></div>
    <div><h3>Directorio</h3><ul><li><a href="buscar.html">Buscar negocios</a></li><li><a href="inicio.html#secciones">Secciones</a></li><li><a href="../index.html">Índice de propuestas</a></li></ul></div>
    <div><h3>Para dueños</h3><ul><li><a href="alta.html">Agregar mi negocio</a></li><li><a href="../index.html">Planes y apoyos</a></li></ul></div>
    <div><h3>Legal y ayuda</h3><ul><li><a href="../index.html">Términos de uso</a></li><li><a href="../index.html">Aviso de privacidad</a></li><li><a href="../index.html">Cancelaciones y reembolsos</a></li><li><a href="mailto:soporte@latinoyp.com">soporte@latinoyp.com</a></li></ul></div>
  </div>
  <div class="f3-legal"><span>${COPY}</span><span>Tu ubicación: Houston, TX 77023 (por defecto) · <button type="button" class="linkbtn">Cambiar ubicación</button></span></div>
</div></footer>`,
  card: (n, { dest = false } = {}) => `<article class="t3">
  <span class="t3-logo" aria-hidden="true">${e(n.ini)}</span>
  <div class="t3-body">
    <h3><a href="ficha.html">${e(n.nombre)}</a></h3>
    <p class="t3-meta">${e(n.cat)} · ${e(n.precio)} · <strong>a ${e(n.dist)} mi</strong></p>
    <p class="t3-desc">${e(n.desc)}</p>
    <p class="t3-sellos">${dest ? '<span class="t3-dest">Destacado</span>' : ''}${n.abierto ? '<span class="t3-abierto">● Abierto ahora</span>' : `<span class="t3-cerrado">○ Cerrado · ${e(n.detalle)}</span>`}${n.domicilio ? '<span>A domicilio</span>' : ''}${n.apoyo ? '<span>☕ Apoya la comunidad</span>' : ''}</p>
  </div>
</article>`,
  inicio: () => `${d3.header(true)}<main id="contenido" class="wrap pagina">
  <div class="d3-plana">
    <div class="d3-principal">
      <h1>¿Qué necesitas <em>hoy</em>?</h1>
      <p class="d3-lema">${LEMA}</p>
      <p class="d3-lead">Encuentra negocios cerca de ti en Houston y en todo Estados Unidos. Busca por ZIP Code y contacta por WhatsApp, llamada o SMS sin registrarte.</p>
      <form class="d3-busca" action="buscar.html" method="get" role="search">${ico('search', 20)}<label class="sr" for="q1">Qué buscas</label><input id="q1" name="q" type="search" placeholder="Ej. Plomero, tacos, mecánico en Houston…"><button class="btn-3" type="submit">Buscar</button></form>
      <p class="d3-ubi">${ico('pin', 16)} <strong>En Houston, TX</strong> · <button type="button" class="linkbtn">Cambiar ubicación</button> <span>· Prueba: <a href="buscar.html">tacos</a>, <a href="buscar.html">plomero</a>, <a href="buscar.html">llantas</a></span></p>
    </div>
    <aside class="d3-destacados" aria-label="Destacados">
      <div class="d3-dest-cab"><h2>Destacados</h2><span class="nota">${ico('info', 15)} Pagan por aparecer aquí</span></div>
      ${DESTACADOS.map((n) => `<article class="d3-dest"><h3><a href="ficha.html">${e(n.nombre)}</a></h3><p class="d3-dest-meta">${e(n.cat)} · a ${e(n.dist)} mi · ${e(n.precio)}</p><p class="d3-dest-desc">${e(n.desc)}</p></article>`).join('')}
    </aside>
  </div>
  <nav class="d3-secciones" id="secciones" aria-label="Secciones y filtros"><span class="d3-sec-t">Secciones:</span>${chips('chip3')}</nav>
  <section class="bloque"><div class="bloque-cab"><h2>Negocios cerca de Houston, TX</h2><a class="ver" href="buscar.html">Ver todos</a></div><div class="rejilla-2">${CERCANOS.map((n) => d3.card(n)).join('')}</div></section>
  <section class="d3-aviso"><div><h2>¿Tienes un negocio? Tu ficha es gratis.</h2><p>Publícala en 2 minutos, sin tarjeta de crédito. Aparece cuando alguien busque lo que vendes en tu ZIP Code.</p></div><a class="btn-3" href="alta.html">Agregar mi negocio</a></section>
</main>${d3.footer()}`,
  buscar: () => `${d3.header()}<main id="contenido" class="wrap pagina">
  <nav class="migas" aria-label="Miga de pan"><a href="inicio.html">Inicio</a> / Buscar</nav>
  <h1 class="p-titulo">Resultados para «tacos»</h1>
  <p class="p-sub">3 negocios encontrados en Houston, TX 77023. Estás viendo Houston, TX por defecto: <button type="button" class="linkbtn">cambia tu ubicación</button> para ordenar por tu zona.</p>
  <form class="d3-busca d3-busca--pag" action="buscar.html" method="get" role="search">${ico('search', 20)}<label class="sr" for="q2">Qué buscas</label><input id="q2" name="q" type="search" value="tacos"><button class="btn-3" type="submit">Buscar</button></form>
  <div class="d3-secciones d3-secciones--pag">${chips('chip3', 'Comida / Antojitos')}</div>
  <h2 class="res-cuenta"><b>3</b> resultados · ordenados por cercanía</h2>
  <div class="rejilla-2">${RESULTADOS.map((n) => d3.card(n, { dest: !!n.dest })).join('')}</div>
  <p class="d3-ayuda">¿Tienes un negocio y no apareces? <a href="alta.html">Agrégalo gratis en 2 minutos</a>.</p>
</main>${d3.footer()}`,
  ficha: () => `${d3.header()}<main id="contenido" class="wrap pagina">
  <nav class="migas" aria-label="Miga de pan"><a href="inicio.html">Inicio</a> / <a href="buscar.html">Comida / Antojitos</a> / Taquería El Sol de Houston</nav>
  <header class="f3-cab">
    <h1>Taquería El Sol de Houston</h1>
    <p class="f3-deck">Tacos al pastor, quesabirria y antojitos hechos al momento en el East End.</p>
    <p class="f3-estado"><strong>Comida / Antojitos</strong> · a 0.8 mi de Houston, TX · Houston, TX 77023 · <span class="t3-abierto">● Abierto ahora</span> · Cierra a las 10:00 PM · Desde $12 <span class="t3-dest">Destacado · Pagan por aparecer aquí</span> <span class="etq etq-apoyo">☕ Apoya la comunidad</span> Se habla español · A domicilio</p>
  </header>
  <div class="ficha-grid">
    <article>
      <section class="f3-bloque"><h2>Quiénes somos</h2><p>${SOBRE}</p></section>
      <section class="f3-bloque"><h2>Fotos</h2><div class="f3-fotos"><div class="foto-ph" role="img" aria-label="Foto pendiente: fachada del negocio"><span>Foto 1 · Fachada</span></div><div class="foto-ph" role="img" aria-label="Foto pendiente: platillo de la casa"><span>Foto 2 · Platillo</span></div></div></section>
      <section class="f3-bloque"><h2>Horario</h2><details class="f3-horario"><summary><span>Hoy: <strong>9:00 AM – 10:00 PM</strong></span><span class="f3-ver">Ver la semana</span></summary><table><caption class="sr">Horario de atención</caption><tbody>${HORARIO.map(([d, h], i) => `<tr${i === 0 ? ' class="hoy"' : ''}><th scope="row">${d}</th><td>${h}</td></tr>`).join('')}</tbody></table></details></section>
      <section class="f3-bloque"><h2>Información</h2><p class="f3-info">${ico('pin', 16)} 1001 Navigation Blvd, Houston, TX 77023<br>${ico('telefono', 16)} (713) 555-0101</p><p class="f3-reporte">¿Datos incorrectos? <a href="../index.html">Repórtala aquí</a>.</p></section>
    </article>
    <aside class="f3-contacto" aria-label="Contacto">
      <h2>Contacta a Taquería El Sol de Houston</h2>
      <p class="f3-tel">(713) 555-0101</p>
      <button type="button" class="btn-wa">${ico('whatsapp', 20)} WhatsApp</button>
      <button type="button" class="btn-linea">${ico('telefono', 18)} Llamar</button>
      <button type="button" class="btn-linea">${ico('sms', 18)} Enviar SMS</button>
      <button type="button" class="btn-linea">${ico('ruta', 18)} Cómo llegar</button>
      <p class="nota-contacto">Contacto directo, sin registro ni intermediarios.</p>
    </aside>
  </div>
</main>
<div class="barra-fija barra-fija--3" role="group" aria-label="Contacto rápido">
  <button type="button" class="bf-3">${ico('estrella', 20)}<span>Guardar</span></button>
  <button type="button" class="bf-3 bf-wa">${ico('whatsapp', 20)}<span>WhatsApp</span></button>
  <button type="button" class="bf-3">${ico('telefono', 20)}<span>Llamar</span></button>
  <button type="button" class="bf-3">${ico('ruta', 20)}<span>Cómo llegar</span></button>
  <button type="button" class="bf-3">${ico('compartir', 20)}<span>Compartir</span></button>
</div>${d3.footer()}`,
  alta: () => `${d3.header()}<main id="contenido" class="wrap pagina pagina-angosta">
  <div class="pasos" aria-label="Pasos del alta"><span class="paso paso--on"><b>1</b> Verifica tu correo</span><span class="paso"><b>2</b> Datos de tu negocio</span><span class="paso"><b>3</b> ¡Publicada!</span></div>
  <h1 class="p-titulo">Agrega tu negocio gratis</h1>
  <p class="p-sub">En 2 minutos y sin tarjeta de crédito. Primero confirma que el correo es tuyo.</p>
  <div class="alta-grid">
    <form class="f3-form" action="inicio.html" method="get">
      <h2>Paso 1 · Verifica tu correo</h2>
      <div class="campo"><label for="a1-nombre">Tu nombre</label><input id="a1-nombre" name="nombre" type="text" placeholder="Ej. María López"></div>
      <div class="campo"><label for="a1-correo">Correo electrónico</label><input id="a1-correo" name="correo" type="email" placeholder="tucorreo@ejemplo.com"><p class="ayuda">Ahí te llega un código de 6 dígitos. Si no lo ves, revisa spam o promociones.</p></div>
      <button class="btn-3" type="submit">Enviar código</button>
      <p class="ayuda">¿Ya tienes cuenta? <a href="inicio.html">Entra aquí</a>.</p>
    </form>
    <aside class="propina propina-3" aria-label="Apoya la comunidad">
      <p class="propina-lema">${LEMA}</p>
      <h2><span aria-hidden="true">☕</span> ¿Nos invitas un café?</h2>
      <p>${TIP}</p>
      <div class="montos"><button type="button">$3 USD</button><button type="button" class="on" aria-pressed="true">$5 USD</button><button type="button">$10 USD</button><button type="button">$25 USD</button></div>
      <button type="button" class="btn-3">Invitar un café de $5 USD/mes</button>
      <p class="ayuda">Tú eliges el monto (mínimo $3 USD). Cancelas cuando quieras.</p>
    </aside>
  </div>
</main>${d3.footer()}`,
};

/* ------------------------------------------------------------------ */
/* Escritura                                                           */
/* ------------------------------------------------------------------ */
const DIRECCIONES = { 1: d1, 2: d2, 3: d3 };
const TITULOS = {
  inicio: '¿Qué necesitas hoy?',
  buscar: 'Resultados para «tacos»',
  ficha: 'Taquería El Sol de Houston',
  alta: 'Agrega tu negocio gratis',
};

let total = 0;
for (const [n, dir] of Object.entries(DIRECCIONES)) {
  const carpeta = join(RAIZ, `direccion-${n}`);
  mkdirSync(carpeta, { recursive: true });
  for (const pag of Object.keys(PAGS)) {
    const html = documento(Number(n), pag, TITULOS[pag], dir[pag]());
    writeFileSync(join(carpeta, ARCH[pag]), html, 'utf8');
    total += 1;
  }
}
console.log(`Generadas ${total} páginas en 3 direcciones (mockups/v3).`);
