/**
 * Genera las 3 propuestas de header y marca (Ruta v3.1) para revisión visual.
 * Uso: node mockups/v3/header/generar.mjs  → a.html, b.html, c.html
 * Mockups estáticos noindex; no forman parte del build de producción.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = dirname(fileURLToPath(import.meta.url));

const TRAZOS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  pin: '<path d="M12 21s-7-5.3-7-11a7 7 0 0 1 14 0c0 5.7-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  lapiz: '<path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="m13.5 6.5 3 3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  camion: '<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>',
  comida: '<path d="M7 3v7a2 2 0 0 0 4 0V3"/><path d="M9 10v11"/><path d="M17 3c-2 2-2 5 0 7v11"/>',
  taller: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5 2.5-2.5Z"/>',
  construccion: '<path d="M14.5 3.5 20.5 9.5 18 12 12 6z"/><path d="m11 7 6 6-8.5 8.5H5v-3.5L11 7Z"/>',
  servicios: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5A2.5 2.5 0 0 1 11 3h2a2.5 2.5 0 0 1 2.5 2.5V7"/><path d="M3 13h18"/>',
  tienda: '<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  flecha: '<path d="m9 6 6 6-6 6"/>',
  cafe: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z"/><path d="M16 10h1.4a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3v2.2M12 3v2.2"/>',
};

const ico = (n, t = 18, cls = '') =>
  `<svg class="ico${cls ? ' ' + cls : ''}" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAZOS[n] || ''}</svg>`;

const copa = `<span class="copa" aria-hidden="true">${ico('cafe', 14)}</span>`;

const LOGOS = {
  a: `<span class="word">LatinoYP<span class="com"><span class="dot">.</span>com</span></span>`,
  b: `<span class="word">Latino<span class="yp">YP<span class="ruta" aria-hidden="true"></span></span><span class="com">.com</span></span>`,
  c: `<span class="word">latino<span class="yp">yp</span><span class="com"><span class="dot">.</span>com</span></span>`,
};

const PILLS = [
  ['comida', 'Restaurante / comida', true],
  ['taller', 'Taller / Autos', true],
  ['construccion', 'Construcción / Handyman', true],
  ['servicios', 'Servicios', true],
  ['tienda', 'Tiendas', true],
  ['reloj', 'Abierto 24/7', false],
  ['camion', 'A domicilio', false],
];

const NEG = [
  { nombre: 'Taquería El Sol de Houston', cat: 'Restaurante / comida', dist: '0.8', precio: 'Desde $12', abierto: true, domicilio: true, apoyo: true, dest: true, desc: 'Tacos al pastor, quesabirria y antojitos.' },
  { nombre: 'Panadería La Espiga de Oro', cat: 'Restaurante / comida', dist: '1.1', precio: 'Desde $8', abierto: true, apoyo: true, desc: 'Pan dulce, pasteles por encargo y bolillos.' },
  { nombre: 'Taller y Frenos Rápido', cat: 'Taller / Autos', dist: '2.1', precio: 'Desde $45', abierto: true, desc: 'Llantas, alineación, balanceo y frenos.' },
  { nombre: 'Abarrotes La Mexicana', cat: 'Tiendas', dist: '0.9', precio: 'Desde $5', abierto: true, desc: 'Abarrotes, tortillas a mano y cremería.' },
  { nombre: 'Handyman Los Compadres', cat: 'Construcción / Handyman', dist: '3.4', precio: 'Desde $75', abierto: false, domicilio: true, desc: 'Plomería menor, electricidad y reparaciones.' },
  { nombre: 'Salón de Belleza Flor de Mayo', cat: 'Servicios', dist: '1.8', precio: 'Desde $35', abierto: true, desc: 'Uñas, corte, tinte y peinados.' },
];

function tarjeta(n) {
  return `<article class="t2">
  <div class="t2-cabeza"><h3><a href="#">${n.nombre}</a></h3><div class="t2-milla" aria-label="A ${n.dist} millas"><strong>${n.dist}</strong><span>MI</span></div></div>
  <p class="t2-meta">${n.dest ? '<span class="t2-dest">Destacado</span>' : ''}<span>${n.cat}</span><span class="t2-precio">${n.precio}</span></p>
  <p class="t2-desc">${n.desc}</p>
  <p class="t2-pie">${n.abierto ? '<span class="abierto"><i></i>Abierto ahora</span>' : '<span class="cerrado"><i></i>Cerrado</span>'}${n.domicilio ? '<span class="etq">A domicilio</span>' : ''}${n.apoyo ? `<span class="etq etq-apoyo">${copa}<span>Apoya la comunidad</span></span>` : ''}<span class="t2-ver">Ver ficha ${ico('flecha', 15)}</span></p>
</article>`;
}

function documento(prop, nombre, c) {
  return `<!doctype html>
<html lang="es-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="Propuesta de header y marca ${prop.toUpperCase()} para LatinoYP.com (mockup noindex).">
<title>Header ${prop.toUpperCase()} · ${nombre} · LatinoYP.com</title>
<link rel="stylesheet" href="estilo.css">
</head>
<body class="prop-${prop}">
<header class="cab">
  <div class="wrap cab-in">
    <a class="logo logo-${prop}" href="#" aria-label="LatinoYP.com">${LOGOS[prop]}</a>
    <div class="cab-centro">
      <p class="cab-lema">De latinos para latinos en EE. UU.</p>
      <form class="cab-busca" role="search" action="#">
        ${ico('search', 18)}<label class="sr" for="q-cab">Buscar negocios</label><input id="q-cab" type="search" placeholder="Busca tacos, plomero, taller…"><button class="btn-buscar" type="submit">Buscar</button>
      </form>
    </div>
    <button class="cab-lupa" type="button" data-abrir-busca aria-label="Abrir búsqueda">${ico('search', 20)}</button>
    <a class="cta" href="#"><span class="mas" aria-hidden="true">${ico('plus', 14)}</span><span>Mi negocio</span></a>
  </div>
</header>

<main>
  <section class="hero">
    <div class="wrap">
      <div class="hero-ubi">
        <button class="ubi" type="button" aria-label="Cambiar ubicación: 77023, Houston, TX">${ico('pin', 14)}<span><strong>77023</strong>, Houston, TX</span>${ico('lapiz', 14, 'lapiz')}</button>
      </div>
      <h1>¿Qué necesitas <em>hoy?</em></h1>
      <p class="lema">De latinos para latinos en EE. UU.</p>
      <form class="hero-busca" role="search" action="#">
        ${ico('search', 20)}<label class="sr" for="q-hero">Buscar negocios</label><input id="q-hero" type="search" placeholder="Ej. tacos, plomero…"><button class="btn-buscar" type="submit">Buscar</button>
      </form>
    </div>
  </section>

  <nav class="wrap pastillas" aria-label="Categorías y filtros">
    ${PILLS.map(([i, t, cat]) => `<a class="pastilla${cat ? ' pastilla--cat' : ''}" href="#">${ico(i, 16)}<span>${t}</span></a>`).join('\n    ')}
  </nav>

  <section class="wrap listado">
    <div class="lista-cab"><h2>Negocios cerca de ti</h2><span>En 77023, a 10 mi · los más recientes</span></div>
    <div class="filas">${NEG.map(tarjeta).join('')}</div>
  </section>
  <p class="fin-mock wrap">Propuesta ${prop.toUpperCase()} · ${nombre} · mockup noindex · datos demo de Houston (77023)</p>
</main>

<div class="busca-overlay" id="overlay" hidden>
  <div class="bo-cab">
    <form class="hero-busca bo-busca" role="search" action="#">
      ${ico('search', 20)}<label class="sr" for="q-over">Buscar negocios</label><input id="q-over" type="search" placeholder="¿Qué necesitas?"><button class="btn-buscar" type="submit">Buscar</button>
    </form>
    <button class="bo-cerrar" type="button" data-cerrar aria-label="Cerrar búsqueda">${ico('x', 20)}</button>
  </div>
  <p class="bo-tit">Búsquedas rápidas en tu zona</p>
  <div class="bo-chips"><button type="button">tacos</button><button type="button">plomero</button><button type="button">taller</button><button type="button">handyman</button><button type="button">tienda</button></div>
</div>

<script>
(function () {
  var body = document.body;
  var toggle = function () { body.classList.toggle('is-scrolled', window.scrollY > 180); };
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
  var ov = document.getElementById('overlay');
  var abrir = function () {
    ov.hidden = false;
    body.style.overflow = 'hidden';
    var i = ov.querySelector('input');
    if (i) i.focus();
  };
  var cerrar = function () { ov.hidden = true; body.style.overflow = ''; };
  document.querySelectorAll('[data-abrir-busca]').forEach(function (b) { b.addEventListener('click', abrir); });
  var c = document.querySelector('[data-cerrar]');
  if (c) c.addEventListener('click', cerrar);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ov.hidden) cerrar(); });
})();
</script>
</body>
</html>
`;
}

const PROPS = {
  a: 'Ruta continua',
  b: 'Dos pesos',
  c: 'Dirección',
};

for (const [k, nombre] of Object.entries(PROPS)) {
  writeFileSync(join(RAIZ, `${k}.html`), documento(k, nombre), 'utf8');
}
console.log('Generadas 3 propuestas de header: a.html, b.html, c.html');
