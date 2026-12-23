/**
 * Dirección elegida: Vibrante × tipografía de Índice (hibrido).
 * Genera: hibrido.html (portada), buscar.html, buscar-vacio.html y ficha.html.
 * Uso: node mockups/v3/reset/generar-hibrido.mjs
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
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  camion: '<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>',
  cita: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="m9 15 2 2 4-4"/>',
  comida: '<path d="M7 3v7a2 2 0 0 0 4 0V3"/><path d="M9 10v11"/><path d="M17 3c-2 2-2 5 0 7v11"/>',
  taller: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5 2.5-2.5Z"/>',
  construccion: '<path d="M14.5 3.5 20.5 9.5 18 12 12 6z"/><path d="m11 7 6 6-8.5 8.5H5v-3.5L11 7Z"/>',
  servicios: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5A2.5 2.5 0 0 1 11 3h2a2.5 2.5 0 0 1 2.5 2.5V7"/><path d="M3 13h18"/>',
  tienda: '<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  flecha: '<path d="m9 6 6 6-6 6"/>',
  atras: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  cafe: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z"/><path d="M16 10h1.4a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3v2.2M12 3v2.2"/>',
  telefono: '<path d="M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>',
  whatsapp: '<path d="M3 21l1.7-4.9A8.5 8.5 0 1 1 8 19.3L3 21Z"/><path d="M9 8.5c.5 3 2.5 5 5.5 6l1-1.5 1.8.8c-.2 1.6-1.4 2.4-2.8 2.2-4-.6-7-3.6-7.6-7.6-.2-1.4.6-2.6 2.2-2.8l.8 1.8L9 8.5Z"/>',
  sms: '<path d="M4 5h16v11H8.5L4 20V5Z"/><path d="M8 9.5h8M8 12.5h5"/>',
  ruta: '<path d="M12 2 3.5 21l8.5-4.6L20.5 21 12 2Z"/>',
  estrella: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8L12 3Z"/>',
  compartir: '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.4 10.8 7.2-4.4M8.4 13.2l7.2 4.4"/>',
};

const ico = (n, t = 18, cls = '') =>
  `<svg class="ico${cls ? ' ' + cls : ''}" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAZOS[n] || ''}</svg>`;
const copa = `<span class="copa" aria-hidden="true">${ico('cafe', 14)}</span>`;

const PILLS = [
  ['comida', 'Restaurante / comida', true],
  ['taller', 'Taller / Autos', true],
  ['construccion', 'Construcción / Handyman', true],
  ['servicios', 'Servicios', true],
  ['tienda', 'Tiendas', true],
  ['camion', 'A domicilio', false],
  ['reloj', 'Abierto 24/7', false],
  ['cita', 'Previa cita', false],
];

const NEG = [
  { nombre: 'Taquería El Sol de Houston', cat: 'Restaurante / comida', dist: '0.8', precio: 'Desde $12', abierto: true, domicilio: true, apoyo: true, dest: true, desc: 'Tacos al pastor, quesabirria y antojitos.' },
  { nombre: 'Panadería La Espiga de Oro', cat: 'Restaurante / comida', dist: '1.1', precio: 'Desde $8', abierto: true, apoyo: true, desc: 'Pan dulce, pasteles por encargo y bolillos.' },
  { nombre: 'Taller y Frenos Rápido', cat: 'Taller / Autos', dist: '2.1', precio: 'Desde $45', abierto: true, cita: true, desc: 'Llantas, alineación, balanceo y frenos.' },
  { nombre: 'Abarrotes La Mexicana', cat: 'Tiendas', dist: '0.9', precio: 'Desde $5', abierto: true, veinticuatro: true, desc: 'Abarrotes, tortillas a mano y cremería.' },
  { nombre: 'Handyman Los Compadres', cat: 'Construcción / Handyman', dist: '3.4', precio: 'Desde $75', abierto: false, domicilio: true, desc: 'Plomería menor, electricidad y reparaciones.' },
  { nombre: 'Salón de Belleza Flor de Mayo', cat: 'Servicios', dist: '1.8', precio: 'Desde $35', abierto: true, cita: true, desc: 'Uñas, corte, tinte y peinados.' },
];

const RESULTADOS = [
  { nombre: 'Taquería El Sol de Houston', cat: 'Restaurante / comida', dist: '0.8', precio: 'Desde $12', abierto: true, domicilio: true, apoyo: true, dest: true, desc: 'Tacos al pastor, quesabirria y antojitos.' },
  { nombre: 'Taquería Los Primos', cat: 'Restaurante / comida', dist: '1.4', precio: 'Desde $10', abierto: true, domicilio: true, desc: 'Carnitas, suadero y al pastor con salsas caseras.' },
  { nombre: 'Tacos y Más El Güero', cat: 'Restaurante / comida', dist: '2.3', precio: 'Desde $9', abierto: false, domicilio: true, desc: 'Barbacoa, quesadillas y consomé los fines de semana.' },
];

const HORARIO = [['Lunes', '9:00 AM a 10:00 PM'], ['Martes', '9:00 AM a 10:00 PM'], ['Miércoles', '9:00 AM a 10:00 PM'], ['Jueves', '9:00 AM a 10:00 PM'], ['Viernes', '9:00 AM a 10:00 PM'], ['Sábado', '9:00 AM a 10:00 PM'], ['Domingo', '9:00 AM a 10:00 PM']];

const SHARE = 'Estoy usando LatinoYP.com para encontrar negocios de latinos para latinos en EE. UU. Si tienes un negocio, publícalo gratis aquí: https://latinoyp.com/crear-ficha/';

function tarjeta(n) {
  return `<article class="t">
  <div class="t-cab"><h3><a href="ficha.html">${n.nombre}</a></h3><div class="t-dist" aria-label="A ${n.dist} millas"><strong>${n.dist}</strong><span>mi</span></div></div>
  <p class="t-meta">${n.dest ? '<span class="t-dest">Destacado · pagan por aparecer aquí</span>' : ''}<span>${n.cat}</span><span class="t-precio">${n.precio}</span></p>
  <p class="t-desc">${n.desc}</p>
  <p class="t-pie">${n.veinticuatro ? '<span class="abierto"><i></i>Abierto 24/7</span>' : n.abierto ? '<span class="abierto"><i></i>Abierto ahora</span>' : '<span class="cerrado"><i></i>Cerrado</span>'}${n.domicilio ? '<span class="etq">A domicilio</span>' : ''}${n.cita ? '<span class="etq">Previa cita</span>' : ''}${n.apoyo ? `<span class="etq etq-apoyo">${copa}<span>Solidario</span></span>` : ''}<span class="t-ver">Ver ficha ${ico('flecha', 15)}</span></p>
</article>`;
}

const cabecera = () => `<header class="cab">
  <div class="wrap cab-in">
    <a class="logo" href="hibrido.html" aria-label="LatinoYP.com"><span class="word">LatinoYP<span class="com"><span class="dot">.</span>com</span></span></a>
    <div class="cab-centro">
      <p class="cab-lema">De latinos para latinos en EE. UU.</p>
      <form class="cab-busca" role="search" action="buscar.html">
        ${ico('search', 18)}<label class="sr" for="q-cab">Buscar negocios</label><input id="q-cab" name="q" type="search" placeholder="Busca tacos, plomero, taller…"><button class="btn-buscar" type="submit">Buscar</button>
      </form>
    </div>
    <button class="cab-lupa" type="button" data-abrir-busca aria-label="Abrir búsqueda">${ico('search', 20)}</button>
    <a class="cta" href="alta.html"><span class="mas" aria-hidden="true">+</span><span>Mi negocio</span></a>
  </div>
</header>`;

const pastillas = () => `<nav class="wrap pastillas" aria-label="Categorías y filtros">
    ${PILLS.map(([i, t, cat]) => `<a class="pastilla${cat ? ' pastilla--cat' : ' pastilla--filtro'}" href="buscar.html">${ico(i, 16)}<span>${t}</span></a>`).join('\n    ')}
  </nav>`;

const overlay = () => `<div class="busca-overlay" id="overlay" hidden>
  <div class="bo-cab">
    <form class="hero-busca bo-busca" role="search" action="buscar.html">
      ${ico('search', 20)}<label class="sr" for="q-over">Buscar negocios</label><input id="q-over" name="q" type="search" placeholder="¿Qué necesitas?"><button class="btn-buscar" type="submit">Buscar</button>
    </form>
    <button class="bo-cerrar" type="button" data-cerrar aria-label="Cerrar búsqueda">${ico('x', 20)}</button>
  </div>
  <p class="bo-tit">Búsquedas rápidas en tu zona</p>
  <div class="bo-chips"><button type="button">tacos</button><button type="button">plomero</button><button type="button">taller</button><button type="button">handyman</button><button type="button">tienda</button></div>
</div>`;

const script = () => `<script>
(function () {
  var body = document.body;
  var toggle = function () { body.classList.toggle('is-scrolled', window.scrollY > 180); };
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
  var ov = document.getElementById('overlay');
  var abrir = function () { ov.hidden = false; body.style.overflow = 'hidden'; var i = ov.querySelector('input'); if (i) i.focus(); };
  var cerrar = function () { ov.hidden = true; body.style.overflow = ''; };
  document.querySelectorAll('[data-abrir-busca]').forEach(function (b) { b.addEventListener('click', abrir); });
  var c = document.querySelector('[data-cerrar]');
  if (c) c.addEventListener('click', cerrar);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ov.hidden) cerrar(); });
})();
</script>`;

function documento(pag, titulo, descripcion, cuerpo) {
  return `<!doctype html>
<html lang="es-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="${descripcion}">
<title>${titulo}</title>
<link rel="stylesheet" href="base.css">
<link rel="stylesheet" href="vibrante.css">
<link rel="stylesheet" href="hibrido.css">
<link rel="stylesheet" href="paginas.css">
</head>
<body class="dir-hibrido pag-${pag}">
${cabecera()}
${cuerpo}
${overlay()}
${script()}
</body>
</html>
`;
}

/* ------------------------------ Portada ------------------------------ */
const inicio = `<!doctype html>
<html lang="es-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="Portada de LatinoYP.com, mezcla Vibrante con tipografía de Índice (mockup noindex).">
<title>LatinoYP.com · Vibrante × Índice · Reinicio visual</title>
<link rel="stylesheet" href="base.css">
<link rel="stylesheet" href="vibrante.css">
<link rel="stylesheet" href="hibrido.css">
</head>
<body class="dir-hibrido pag-inicio">
${cabecera()}
<main>
  <section class="hero">
    <div class="wrap">
      <div class="hero-ubi">
        <button class="ubi" type="button" aria-label="Cambiar ubicación: 77023, Houston, TX">${ico('pin', 14)}<span><strong>77023</strong>, Houston, TX</span>${ico('lapiz', 14, 'lapiz')}</button>
      </div>
      <h1>¿Qué necesitas hoy<span class="q">?</span></h1>
      <p class="lema">De latinos para latinos en EE. UU.</p>
      <form class="hero-busca" role="search" action="buscar.html">
        ${ico('search', 20)}<label class="sr" for="q-hero">Buscar negocios</label><input id="q-hero" name="q" type="search" placeholder="Ej. tacos, plomero…"><button class="btn-buscar" type="submit">Buscar</button>
      </form>
    </div>
  </section>
  ${pastillas()}
  <section class="wrap listado">
    <div class="lista-cab"><h2>Negocios cerca de ti</h2><span>En 77023, a 10 mi · los más recientes</span></div>
    <div class="filas">${NEG.map(tarjeta).join('')}</div>
  </section>
  <p class="fin wrap">Mezcla · Vibrante con tipografía de Índice · mockup noindex · datos demo de Houston (77023)</p>
</main>
${overlay()}
${script()}
</body>
</html>
`;

/* ------------------------------ Buscar ------------------------------ */
const buscar = documento('buscar', 'Resultados para «tacos» · LatinoYP.com', 'Resultados de búsqueda en LatinoYP.com (mockup noindex).', `<main>
  <section class="wrap pag-cab">
    <h1 class="pag-titulo">Resultados para «tacos»</h1>
    <p class="pag-resumen"><strong>3</strong> negocios en <strong>77023</strong>, a 10 mi · más recientes <button class="ubi-edit" type="button" aria-label="Cambiar ubicación">${ico('lapiz', 14)}</button></p>
  </section>
  <section class="wrap pag-busca-zone">
    <form class="hero-busca pag-busca" role="search" action="buscar.html">
      ${ico('search', 20)}<label class="sr" for="q-buscar">Buscar negocios</label><input id="q-buscar" name="q" type="search" value="tacos"><button class="btn-buscar" type="submit">Buscar</button>
    </form>
  </section>
  ${pastillas()}
  <section class="wrap listado listado--pag">
    <div class="filas">${RESULTADOS.map(tarjeta).join('')}</div>
  </section>
  <p class="fin wrap">Buscar · 3 resultados en 77023 a 10 mi · mockup noindex · datos demo</p>
</main>`);

/* --------------------------- Buscar sin resultados --------------------------- */
const buscarVacio = documento('buscar-vacio', 'Sin resultados para «tapicero» · LatinoYP.com', 'Estado sin resultados de búsqueda en LatinoYP.com (mockup noindex).', `<main>
  <section class="wrap pag-cab">
    <h1 class="pag-titulo">Resultados para «tapicero»</h1>
    <p class="pag-resumen"><strong>0</strong> negocios en <strong>77023</strong>, a 10 mi <button class="ubi-edit" type="button" aria-label="Cambiar ubicación">${ico('lapiz', 14)}</button></p>
  </section>
  <section class="wrap pag-busca-zone">
    <form class="hero-busca pag-busca" role="search" action="buscar.html">
      ${ico('search', 20)}<label class="sr" for="q-buscar">Buscar negocios</label><input id="q-buscar" name="q" type="search" value="tapicero"><button class="btn-buscar" type="submit">Buscar</button>
    </form>
  </section>
  <section class="wrap pag-vacio">
    <div class="vacio">
      <div>
        <p class="vacio-kicker">Sin resultados en tu zona</p>
        <h2>No encontramos «tapicero» en 77023 ni a 10 mi.</h2>
        <p class="vacio-txt">Tu búsqueda nos ayuda a detectar qué servicios faltan en tu zona.</p>
        <div class="vacio-acciones">
          <a class="btn-pill btn-pill--acento" href="buscar.html">Ampliar a 25 mi</a>
          <a class="btn-pill" href="buscar.html">Ampliar a 50 mi</a>
        </div>
      </div>
      <div class="vacio-comparte">
        <h3>¿Conoces un negocio que sí lo haga?</h3>
        <p class="vacio-txt">Compártele a un amigo o publica tu negocio en 2 minutos.</p>
        <div class="vacio-acciones">
          <a class="btn-pill" href="https://wa.me/?text=${encodeURIComponent(SHARE)}" target="_blank" rel="noopener">${ico('whatsapp', 16)} Invitar a un negocio amigo</a>
          <a class="btn-pill" href="#">+ Agregar mi negocio</a>
        </div>
      </div>
    </div>
  </section>
  <p class="fin wrap">Buscar sin resultados · estado vacío con radio, alta e invitación · mockup noindex</p>
</main>`);

/* ------------------------------ Ficha ------------------------------ */
const ficha = documento('ficha', 'Taquería El Sol de Houston · LatinoYP.com', 'Ficha de negocio en LatinoYP.com (mockup noindex).', `<main class="wrap pagina-ficha">
  <a class="volver" href="buscar.html">${ico('atras', 16)} Volver a resultados</a>
  <header class="f-panel">
    <div class="f-panel-txt">
      <h1>Taquería El Sol de Houston</h1>
      <p class="f-cat">${ico('comida', 16)} <span>Restaurante / comida</span><span class="f-precio">Desde $12</span></p>
      <p class="f-direccion">${ico('pin', 15)} <span>1001 Navigation Blvd, Houston, TX 77023</span></p>
      <p class="f-estado"><span class="abierto"><i></i>Abierto ahora</span><span>Cierra 10:00 PM</span></p>
    </div>
    <div class="f-dist" aria-label="A 0.8 millas"><strong>0.8</strong><span>mi</span></div>
  </header>
  <div class="f-sellos">
    <span class="f-dest">Destacado · pagan por aparecer aquí</span>
    <span class="etq etq-apoyo">${copa}<span>Solidario</span></span>
    <span class="f-atributos f-atributos--movil"><span class="etq">A domicilio</span></span>
  </div>
  <div class="f-grid">
    <article class="f-main">
      <p class="f-desc">Tacos al pastor, quesabirria y antojitos hechos al momento en el East End.</p>
      <details class="f-horario">
        <summary><span>${ico('reloj', 18)} Hoy: <strong>9:00 AM a 10:00 PM</strong></span><span class="f-ver">Ver la semana</span></summary>
        <table><caption class="sr">Horario de atención</caption><tbody>${HORARIO.map(([d, h], i) => `<tr${i === 0 ? ' class="hoy"' : ''}><th scope="row">${d}</th><td>${h}</td></tr>`).join('')}</tbody></table>
      </details>
      <section class="f-bloque">
        <h2>Quiénes somos</h2>
        <p>Taquería familiar del East End. Especialidad: pastor al trompo y quesabirria. Aceptamos efectivo y tarjeta.</p>
      </section>
      <section class="f-bloque">
        <h2>Fotos</h2>
        <div class="f-fotos">
          <div class="foto-ph" role="img" aria-label="Foto pendiente: fachada del negocio"><span>Fachada</span></div>
          <div class="foto-ph" role="img" aria-label="Foto pendiente: platillo de la casa"><span>Platillo</span></div>
          <div class="foto-ph" role="img" aria-label="Foto pendiente: interior del local"><span>Interior</span></div>
          <div class="foto-ph" role="img" aria-label="Foto pendiente: postre de la casa"><span>Postre</span></div>
        </div>
      </section>
      <p class="f-reporte">¿Datos incorrectos? <a href="mailto:soporte@latinoyp.com">Repórtalos aquí</a>.</p>
    </article>
    <aside class="f-contacto" aria-label="Contacto">
      <div class="f-atributos"><span class="etq">A domicilio</span></div>
      <h2>Contacto</h2>
      <a class="btn-contacto btn-wa" href="https://wa.me/17135550101">${ico('whatsapp', 20)} WhatsApp</a>
      <a class="btn-contacto btn-llamar" href="tel:+17135550101">${ico('telefono', 18)} Llamar (713) 555-0101</a>
      <a class="btn-contacto btn-linea" href="sms:+17135550101">${ico('sms', 18)} Enviar SMS</a>
      <a class="btn-contacto btn-linea" href="#">${ico('ruta', 18)} Cómo llegar</a>
      <p class="f-nota">Contacto directo, sin registro.</p>
    </aside>
  </div>
</main>
<div class="barra-fija" role="group" aria-label="Contacto rápido">
  <button class="bf" type="button">${ico('estrella', 20)}<span>Guardar</span></button>
  <a class="bf bf-wa" href="https://wa.me/17135550101">${ico('whatsapp', 20)}<span>WhatsApp</span></a>
  <a class="bf" href="tel:+17135550101">${ico('telefono', 20)}<span>Llamar</span></a>
  <a class="bf" href="#">${ico('ruta', 20)}<span>Cómo llegar</span></a>
  <button class="bf" type="button">${ico('compartir', 20)}<span>Compartir</span></button>
</div>`);

/* ------------------------------ Alta · paso 1 (correo) ------------------------------ */
const alta = documento('alta', 'Agrega tu negocio gratis · LatinoYP.com', 'Alta de negocio en LatinoYP.com: verifica tu correo y publica tu ficha gratis (mockup noindex).', `<main class="wrap pagina-alta">
  <div class="pasos" aria-label="Paso 1 de 3">
    <p class="pasos-txt"><strong>Paso 1 de 3</strong><span>Verifica tu correo</span></p>
    <div class="pasos-barra" aria-hidden="true"><i class="on"></i><i></i><i></i></div>
  </div>
  <h1 class="alta-titulo">Agrega tu negocio gratis</h1>
  <p class="alta-sub">Gratis y sin tarjeta. Publicas en 2 minutos.</p>
  <div class="alta-grid">
    <form class="alta-form" action="alta-codigo.html" method="get">
      <h2>Verifica tu correo</h2>
      <div class="campo">
        <label for="a-nombre">Tu nombre</label>
        <input id="a-nombre" name="nombre" type="text" autocomplete="name" placeholder="Ej. María López">
      </div>
      <div class="campo">
        <label for="a-correo">Correo electrónico</label>
        <input id="a-correo" name="correo" type="email" autocomplete="email" placeholder="tucorreo@ejemplo.com">
        <p class="ayuda">Te enviamos un código de 6 dígitos; si no lo ves, revisa spam o promociones. Si ya tienes una ficha con este correo, la nueva se suma a tu cuenta.</p>
      </div>
      <button class="cta-enviar" type="submit">Enviar código</button>
      <p class="ayuda">¿Ya tienes cuenta? <a href="#">Entra aquí</a>.</p>
    </form>
  </div>
  <p class="fin wrap">Alta · Paso 1 de 3 · mockup noindex · datos dummy</p>
</main>`);

/* ------------------------------ Alta · paso 1b (código) ------------------------------ */
const altaCodigo = documento('alta', 'Verifica tu correo · LatinoYP.com', 'Verificación por código de 6 dígitos en el alta de LatinoYP.com (mockup noindex).', `<main class="wrap pagina-alta">
  <div class="pasos" aria-label="Paso 1 de 3">
    <p class="pasos-txt"><strong>Paso 1 de 3</strong><span>Verifica tu correo</span></p>
    <div class="pasos-barra" aria-hidden="true"><i class="on"></i><i></i><i></i></div>
  </div>
  <h1 class="alta-titulo">Escribe el código que te enviamos</h1>
  <p class="alta-sub">Va a tucorreo@ejemplo.com. Si ya tienes una ficha con este correo, la nueva se suma a tu cuenta.</p>
  <div class="alta-grid">
    <form class="alta-form" action="alta-negocio.html" method="get">
      <h2>Verifica tu correo</h2>
      <div class="campo">
        <label for="a-codigo">Código de 6 dígitos</label>
        <input class="codigo" id="a-codigo" name="codigo" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" value="482913">
        <p class="ayuda">Código de demostración: 482913. En el sitio real llega a tu correo; si no lo ves, revisa spam o promociones.</p>
      </div>
      <button class="cta-enviar" type="submit">Verificar código</button>
      <p class="ayuda"><a href="alta.html">Cambiar correo</a> · <a href="#">Reenviar código</a></p>
    </form>
  </div>
  <p class="fin wrap">Alta · Paso 1 de 3 · verificación por código · mockup noindex · datos dummy</p>
</main>`);

/* ------------------------------ Alta · paso 2 (datos) ------------------------------ */
const altaNegocio = documento('alta', 'Datos de tu negocio · LatinoYP.com', 'Formulario de datos del negocio en el alta de LatinoYP.com (mockup noindex).', `<main class="wrap pagina-alta">
  <div class="pasos" aria-label="Paso 2 de 3">
    <p class="pasos-txt"><strong>Paso 2 de 3</strong><span>Datos de tu negocio</span></p>
    <div class="pasos-barra" aria-hidden="true"><i class="on"></i><i class="on"></i><i></i></div>
  </div>
  <h1 class="alta-titulo">Datos de tu negocio</h1>
  <p class="alta-sub">Así se verá tu ficha. Puedes editar todo después.</p>
  <div class="alta-grid">
    <form class="alta-form" action="alta-listo.html" method="get">
      <p class="ayuda ayuda--req">Los campos con <span class="req">*</span> son obligatorios.</p>
      <div class="campo">
        <label for="n-nombre">Nombre del negocio <span class="req">*</span></label>
        <input id="n-nombre" name="nombre" type="text" required value="Taquería El Sol de Houston">
      </div>
      <div class="campos-dos">
        <div class="campo">
          <label for="n-cat">Categoría <span class="req">*</span></label>
          <select id="n-cat" name="categoria" required><option>Restaurante / comida</option><option>Taller / Autos</option><option>Construcción / Handyman</option><option>Servicios</option><option>Tiendas</option></select>
        </div>
        <div class="campo">
          <label for="n-tel">Teléfono <span class="req">*</span></label>
          <input id="n-tel" name="telefono" type="tel" required value="(713) 555-0101">
        </div>
      </div>
      <div class="campos-dos">
        <div class="campo">
          <label for="n-wa">WhatsApp (opcional)</label>
          <input id="n-wa" name="whatsapp" type="tel" value="(713) 555-0101">
          <p class="ayuda">Si lo dejas vacío, usamos tu teléfono.</p>
        </div>
        <div class="campo">
          <label for="n-precio">Precio desde (opcional)</label>
          <div class="prefijo"><span>$</span><input id="n-precio" name="precio" type="text" inputmode="numeric" value="12"></div>
          <p class="ayuda">Se muestra «Desde $12».</p>
        </div>
      </div>
      <div class="campo">
        <div class="campo-cab"><label for="n-desc">Descripción corta <span class="req">*</span></label><span class="contador" data-contador>0/280</span></div>
        <textarea id="n-desc" name="descripcion" required minlength="40" maxlength="280">Tacos al pastor, quesabirria y antojitos.</textarea>
        <p class="ayuda">De 40 a 280 caracteres. Una línea: lo que más vendes o haces.</p>
      </div>
      <div class="campo">
        <label for="n-sobre">Cuenta más de tu negocio (opcional)</label>
        <textarea id="n-sobre" name="sobre" maxlength="1200" rows="3">Taquería familiar del East End. Especialidad: pastor al trompo y quesabirria. Aceptamos efectivo y tarjeta.</textarea>
        <p class="ayuda">Hasta 1200 caracteres. Se muestra en «Quiénes somos».</p>
      </div>
      <div class="campos-dos">
        <div class="campo">
          <label for="n-dir">Dirección (opcional)</label>
          <input id="n-dir" name="direccion" type="text" value="1001 Navigation Blvd">
          <p class="ayuda">Si la pones, tus clientes verán «Cómo llegar».</p>
        </div>
        <div class="campo">
          <label for="n-zip">Código postal (ZIP) <span class="req">*</span></label>
          <input id="n-zip" name="zip" type="text" inputmode="numeric" maxlength="5" required value="77023">
          <p class="ayuda">77023 · Houston, TX. Con tu ZIP ordenamos por cercanía (millas).</p>
        </div>
      </div>
      <div class="marcas">
        <label class="marca"><input type="checkbox" name="domicilio" checked> A domicilio</label>
        <label class="marca"><input type="checkbox" name="veinticuatro"> Abierto 24/7</label>
        <label class="marca"><input type="checkbox" name="cita"> Previa cita</label>
      </div>
      <div class="campo">
        <p class="campo-titulo">Logo y fotos <span class="opcional">(opcional)</span></p>
        <p class="ayuda">Toca un espacio para elegir una imagen. Se convierte a WebP en tu dispositivo (logo hasta 320 px, fotos hasta 1200 px) antes de subirla. Puedes cambiarlas después.</p>
        <div class="slots-fotos">
          <label class="slot-foto"><input type="file" accept="image/webp,image/jpeg,image/png" data-slot><span class="slot-mas" aria-hidden="true">+</span><span class="slot-txt">Logo</span></label>
          <label class="slot-foto"><input type="file" accept="image/webp,image/jpeg,image/png" data-slot><span class="slot-mas" aria-hidden="true">+</span><span class="slot-txt">Foto 1</span></label>
          <label class="slot-foto"><input type="file" accept="image/webp,image/jpeg,image/png" data-slot><span class="slot-mas" aria-hidden="true">+</span><span class="slot-txt">Foto 2</span></label>
          <label class="slot-foto"><input type="file" accept="image/webp,image/jpeg,image/png" data-slot><span class="slot-mas" aria-hidden="true">+</span><span class="slot-txt">Foto 3</span></label>
          <label class="slot-foto"><input type="file" accept="image/webp,image/jpeg,image/png" data-slot><span class="slot-mas" aria-hidden="true">+</span><span class="slot-txt">Foto 4</span></label>
        </div>
        <p class="ayuda">Hasta 4 fotos en total, además del logo.</p>
      </div>
      <div class="alta-acciones">
        <button class="cta-enviar" type="submit">Publicar mi negocio</button>
        <a class="alta-volver" href="alta-codigo.html">← Atrás</a>
      </div>
    </form>
  </div>
  <p class="fin wrap">Alta · Paso 2 de 3 · mockup noindex · datos de ejemplo precargados</p>
</main>
<script>
(function () {
  var desc = document.getElementById('n-desc');
  var cont = document.querySelector('[data-contador]');
  function pintar() { if (desc && cont) cont.textContent = desc.value.length + '/280'; }
  if (desc) { desc.addEventListener('input', pintar); pintar(); }
  document.querySelectorAll('[data-slot]').forEach(function (inp) {
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      var slot = inp.closest('.slot-foto');
      slot.style.backgroundImage = 'url("' + URL.createObjectURL(f) + '")';
      slot.classList.add('con-foto');
      var t = slot.querySelector('.slot-txt');
      if (t) t.textContent = 'Listo';
    });
  });
})();
</script>`);

/* ------------------------------ Alta · paso 3 (publicada) ------------------------------ */
const PUBLICADA = { ...NEG[0], dest: false, apoyo: false };

const altaListo = documento('alta-listo', 'Tu ficha ya está publicada · LatinoYP.com', 'Ficha publicada y apoyo opcional (Solidario) en LatinoYP.com (mockup noindex).', `<main class="wrap pagina-listo">
  <div class="pasos" aria-label="Paso 3 de 3">
    <p class="pasos-txt"><strong>Paso 3 de 3</strong><span>¡Publicada!</span></p>
    <div class="pasos-barra" aria-hidden="true"><i class="on"></i><i class="on"></i><i class="on"></i></div>
  </div>
  <h1 class="alta-titulo">Tu ficha ya está publicada</h1>
  <p class="alta-sub">Así la verán los clientes en LatinoYP.com.</p>
  <div class="listo-preview">${tarjeta(PUBLICADA)}</div>
  <p class="listo-nota">Ya está en línea. Desde tu panel puedes editarla, pausarla o ver tus clics.</p>
  <div class="listo-acciones">
    <a class="btn-pill btn-pill--acento" href="panel.html">Ir a mi panel</a>
  </div>
  <section class="apoyo-bloque" aria-label="Solidario">
    <p class="apoyo-lema">De latinos para latinos en EE. UU.</p>
    <h2>¿Te gustó cómo quedó? Pronto recibirás nuevos clientes</h2>
    <div class="alta-propina">
      <h2>${ico('cafe', 20)}<span>Hazte Solidario</span></h2>
      <p>Tu ficha ya está activa totalmente gratis. LatinoYP se sostiene gracias a nuestra comunidad: ¿nos invitas un café y apareces con la insignia Solidario?</p>
      <div class="montos"><button type="button">$3 USD</button><button type="button" class="on" aria-pressed="true">$5 USD</button><button type="button">$10 USD</button><button type="button">$25 USD</button></div>
      <button class="btn-propina" type="button">Invitar un café de $5 USD/mes</button>
      <p class="demo-nota" data-demo-stripe hidden>Demostración: aquí se abriría Stripe Checkout; no se hace ningún cobro.</p>
      <p class="ayuda">No es obligatorio. Tú eliges el monto (mínimo $3 USD). Cancelas cuando quieras.</p>
      <a class="btn-ahora" href="panel.html">Ahora no, gracias</a>
    </div>
  </section>
  <p class="fin wrap">Alta · Paso 3 de 3 · ficha publicada y apoyo opcional · mockup noindex</p>
</main>
<script>
(function () {
  var botones = document.querySelectorAll('.montos button');
  var cta = document.querySelector('.btn-propina');
  botones.forEach(function (b) {
    b.addEventListener('click', function () {
      botones.forEach(function (o) { o.classList.remove('on'); o.removeAttribute('aria-pressed'); });
      b.classList.add('on');
      b.setAttribute('aria-pressed', 'true');
      if (cta) cta.textContent = 'Invitar un café de ' + b.textContent.trim() + '/mes';
    });
  });
  var nota = document.querySelector('[data-demo-stripe]');
  if (cta) cta.addEventListener('click', function () { if (nota) nota.hidden = false; });
})();
</script>`);

/* ------------------------------ Panel del dueño ------------------------------ */
const OP = {
  7: [
    ['plomero', 5, 'hoy', 'sube'],
    ['tapicero', 4, 'hace 2 días', 'sube'],
    ['cerrajero 24 horas', 3, 'hace 3 días', 'sube'],
    ['comida hondureña', 2, 'hace 5 días', 'igual'],
  ],
  30: [
    ['tapicero', 14, 'hace 2 días', 'sube'],
    ['plomero', 11, 'hoy', 'sube'],
    ['comida hondureña', 8, 'hace 5 días', 'igual'],
    ['lavado de autos a domicilio', 6, 'hace 1 semana', 'sube'],
    ['cerrajero 24 horas', 5, 'hace 3 días', 'igual'],
    ['bicicletas eléctricas', 3, 'hace 2 semanas', 'baja'],
  ],
  90: [
    ['tapicero', 31, 'hace 2 días', 'sube'],
    ['plomero', 24, 'hoy', 'sube'],
    ['comida hondureña', 19, 'hace 5 días', 'igual'],
    ['lavado de autos a domicilio', 12, 'hace 1 semana', 'sube'],
    ['cerrajero 24 horas', 11, 'hace 3 días', 'igual'],
    ['bicicletas eléctricas', 7, 'hace 2 semanas', 'baja'],
    ['costurera', 5, 'hace 3 semanas', 'sube'],
    ['clases de inglés', 4, 'hace 1 mes', 'igual'],
  ],
};
const FLECHA = { sube: '↑', igual: '→', baja: '↓' };
const opRows = (dias) => OP[dias].map(([q, v, u, t]) => `<tr><td>${q}</td><td>${v}</td><td>${u}</td><td><span class="${t}" title="${t === 'sube' ? 'Al alza' : t === 'baja' ? 'A la baja' : 'Estable'}">${FLECHA[t]}</span></td></tr>`).join('');

const panel = documento('panel', 'Panel de tu negocio · LatinoYP.com', 'Panel del dueño en LatinoYP.com: posición, impulsos, oportunidades de negocio y tu ficha (mockup noindex con datos dummy).', `<main class="wrap pagina-panel">
  <header class="panel-cab">
    <div>
      <p class="panel-kicker">Panel de tu negocio <span class="demo-badge">Demo con datos dummy</span></p>
      <h1>Taquería El Sol de Houston</h1>
      <p class="panel-sub"><span class="pill-estado">Publicada</span><a href="ficha.html">Ver mi ficha →</a></p>
    </div>
  </header>
  <section class="p-card p-pos" aria-label="Posición e impulsos">
    <div>
      <h2>Tu posición hoy</h2>
      <p class="p-pos-num"><strong data-pos>#4</strong> de 18 negocios en 77023, a 10 mi</p>
      <p class="p-ayuda">Los destacados y los impulsos activos aparecen primero; luego, los más recientes.</p>
    </div>
    <div class="p-impulsos">
      <p class="p-saldo">Te quedan <strong data-saldo>3</strong> impulsos</p>
      <div class="p-acciones">
        <button class="btn-pill btn-pill--acento" type="button" data-impulso>Usar 1 impulso (24 h)</button>
        <button class="btn-pill" type="button" data-comprar="5">Comprar 5 por $5</button>
        <button class="btn-pill" type="button" data-comprar="10">Comprar 10 por $10</button>
      </div>
      <p class="demo-nota" data-demo hidden></p>
      <div class="p-destacado">
        <p><strong>Destacado</strong> · $29 USD/mes. Siempre en el bloque superior mientras dure tu mes.</p>
        <button class="btn-link" type="button" data-destacado>Activar Destacado</button>
      </div>
    </div>
  </section>
  <div class="panel-cols">
    <section class="p-card p-op" aria-label="Oportunidades de negocio">
      <div class="p-card-cab">
        <div><h2>Lo que buscan en tu zona y no encuentran</h2><p class="p-meta">77023 · 10 mi · <span data-periodo>últimos 30 días</span></p></div>
        <div class="op-tabs" aria-label="Periodo">
          <button type="button" data-dias="7" aria-pressed="false">7 días</button>
          <button type="button" data-dias="30" class="on" aria-pressed="true">30 días</button>
          <button type="button" data-dias="90" aria-pressed="false">90 días</button>
        </div>
      </div>
      <table class="op-tabla">
        <thead><tr><th scope="col">Búsqueda</th><th scope="col">Veces</th><th scope="col">Última vez</th><th scope="col">Tend.</th></tr></thead>
        <tbody data-op-body>${opRows(30)}</tbody>
      </table>
      <p class="p-ayuda">Búsquedas sin resultados en tu zona, contadas de forma anónima.</p>
    </section>
    <section class="p-card p-ficha" aria-label="Tu ficha">
      <h2>Tu ficha</h2>
      <p class="p-meta">Clics de contacto · últimos 30 días</p>
      <dl class="p-stats">
        <div><dt>WhatsApp</dt><dd>34</dd></div>
        <div><dt>Llamadas</dt><dd>18</dd></div>
        <div><dt>Cómo llegar</dt><dd>9</dd></div>
      </dl>
      <div class="p-acciones">
        <a class="btn-pill" href="alta-negocio.html">Editar ficha</a>
        <a class="btn-pill" href="ficha.html">Ver mi ficha</a>
        <button class="btn-link" type="button">Pausar</button>
      </div>
    </section>
  </div>
  <p class="fin wrap">Panel del dueño · datos dummy · mockup noindex</p>
</main>
<script>
(function () {
  var OP = ${JSON.stringify(OP)};
  var FLECHA = { sube: '↑', igual: '→', baja: '↓' };
  var tbody = document.querySelector('[data-op-body]');
  var tabs = document.querySelectorAll('.op-tabs button');
  var periodo = document.querySelector('[data-periodo]');
  function filas(dias) {
    return (OP[String(dias)] || []).map(function (f) {
      return '<tr><td>' + f[0] + '</td><td>' + f[1] + '</td><td>' + f[2] + '</td><td><span class="' + f[3] + '">' + FLECHA[f[3]] + '</span></td></tr>';
    }).join('');
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (o) { o.classList.remove('on'); o.setAttribute('aria-pressed', 'false'); });
      t.classList.add('on');
      t.setAttribute('aria-pressed', 'true');
      var d = t.getAttribute('data-dias');
      if (periodo) periodo.textContent = d === '7' ? 'últimos 7 días' : d === '90' ? 'últimos 90 días' : 'últimos 30 días';
      if (tbody) tbody.innerHTML = filas(d);
    });
  });
  var saldoEl = document.querySelector('[data-saldo]');
  var posEl = document.querySelector('[data-pos]');
  var demo = document.querySelector('[data-demo]');
  var usar = document.querySelector('[data-impulso]');
  var saldo = 3;
  function pintar() { if (saldoEl) saldoEl.textContent = String(saldo); if (usar) usar.disabled = saldo <= 0; }
  function avisar(txt) { if (demo) { demo.hidden = false; demo.textContent = txt; } }
  pintar();
  if (usar) usar.addEventListener('click', function () {
    if (saldo <= 0) return;
    saldo -= 1;
    pintar();
    if (posEl) posEl.textContent = '#1';
    avisar('Impulso activado (demo): aparecerías en el lugar #1 de tu zona durante 24 h.');
  });
  document.querySelectorAll('[data-comprar]').forEach(function (b) {
    b.addEventListener('click', function () {
      saldo += Number(b.getAttribute('data-comprar'));
      pintar();
      avisar('Demo: aquí se abriría Stripe Checkout para «' + b.textContent.trim() + '»; no se cobra nada.');
    });
  });
  var dest = document.querySelector('[data-destacado]');
  if (dest) dest.addEventListener('click', function () {
    avisar('Demo: aquí se abriría la suscripción de Destacado ($29 USD/mes); no se cobra nada.');
  });
})();
</script>`);

writeFileSync(join(RAIZ, 'hibrido.html'), inicio, 'utf8');
writeFileSync(join(RAIZ, 'buscar.html'), buscar, 'utf8');
writeFileSync(join(RAIZ, 'buscar-vacio.html'), buscarVacio, 'utf8');
writeFileSync(join(RAIZ, 'ficha.html'), ficha, 'utf8');
writeFileSync(join(RAIZ, 'alta.html'), alta, 'utf8');
writeFileSync(join(RAIZ, 'alta-codigo.html'), altaCodigo, 'utf8');
writeFileSync(join(RAIZ, 'alta-negocio.html'), altaNegocio, 'utf8');
writeFileSync(join(RAIZ, 'alta-listo.html'), altaListo, 'utf8');
writeFileSync(join(RAIZ, 'panel.html'), panel, 'utf8');
console.log('Generados: hibrido, buscar, buscar-vacio, ficha, alta, alta-codigo, alta-negocio, alta-listo, panel');
