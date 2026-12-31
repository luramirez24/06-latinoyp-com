/**
 * Pruebas de humo contra el servidor local:
 *
 *   npm run dev -- --port 4326     (en otra terminal)
 *   node scripts/qa.mjs
 *
 * Cubre rutas públicas, geo/ZIP, anti-spam (honeypot, trampa de tiempo, límites),
 * alta completa con código de 6 dígitos (modo dev), edición, pausa, fotos en R2,
 * enlace mágico, cierre de sesión y favoritos. Solo corre contra localhost.
 */
import { createHmac } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.QA_BASE || 'http://localhost:4326';

if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(BASE) && process.env.QA_ALLOW_REMOTE !== '1') {
  console.error('\nQA corre solo contra local. Si de verdad quieres apuntar a otro host, usa QA_ALLOW_REMOTE=1.\n');
  process.exit(1);
}

let pasaron = 0;
const fallaron = [];
const ok = (nombre, detalle = '') => {
  pasaron += 1;
  console.log(`  ok    ${nombre}${detalle ? ' · ' + detalle : ''}`);
};
const mal = (nombre, detalle = '') => {
  fallaron.push(`${nombre}${detalle ? ' · ' + detalle : ''}`);
  console.log(`  FALLA ${nombre}${detalle ? ' · ' + detalle : ''}`);
};
const revisar = (nombre, condicion, detalle = '') => (condicion ? ok(nombre, detalle) : mal(nombre, detalle));

class Sesion {
  constructor() {
    this.cookies = new Map();
  }
  cabecera() {
    return [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
  }
  absorber(respuesta) {
    const lista = typeof respuesta.headers.getSetCookie === 'function' ? respuesta.headers.getSetCookie() : [];
    for (const linea of lista) {
      const par = linea.split(';')[0];
      const i = par.indexOf('=');
      if (i <= 0) continue;
      const nombre = par.slice(0, i).trim();
      const valor = par.slice(i + 1).trim();
      if (!valor || /max-age=0/i.test(linea) || /expires=thu, 01 jan 1970/i.test(linea)) this.cookies.delete(nombre);
      else this.cookies.set(nombre, valor);
    }
  }
}

async function pedir(ruta, opciones = {}) {
  const { metodo = 'GET', json, form, multipart, sesion, headers = {} } = opciones;
  const cabeceras = { ...headers };
  if (!Object.keys(cabeceras).some((k) => k.toLowerCase() === 'user-agent')) {
    cabeceras['user-agent'] = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
  }
  if (sesion && sesion.cookies.size) cabeceras.cookie = sesion.cabecera();

  let cuerpo;
  if (json !== undefined) {
    cabeceras['content-type'] = 'application/json';
    cuerpo = JSON.stringify(json);
  } else if (form !== undefined) {
    cabeceras['content-type'] = 'application/x-www-form-urlencoded';
    cuerpo = new URLSearchParams(form).toString();
  } else if (multipart !== undefined) {
    cuerpo = multipart;
  }

  const respuesta = await fetch(BASE + ruta, { method: metodo, headers: cabeceras, body: cuerpo, redirect: 'manual' });
  if (sesion) sesion.absorber(respuesta);
  const texto = await respuesta.text().catch(() => '');
  let datos = null;
  try {
    datos = JSON.parse(texto);
  } catch {
    /* no es JSON */
  }
  return { estado: respuesta.status, texto, datos, headers: respuesta.headers, ubicacion: respuesta.headers.get('location') };
}

const hace = (ms) => Date.now() - ms;

// Higiene del HTML servido: lang es-US, todas las <img> con alt, sin src/href vacíos,
// sin IDs duplicados y sin términos de México (km, MXN, facturan, colonia).
const TERMINOS_MX = [/\bkm\b/i, /\bMXN\b/i, /\bfacturan\b/i, /\bcolonia\b/i];
function higiene(html, nombre) {
  const fallos = [];
  if (!/<html[^>]+lang="es-US"/.test(html)) fallos.push('sin lang="es-US"');
  if (/<img\b(?![^>]*\balt=)[^>]*>/i.test(html)) fallos.push('<img> sin alt');
  if (/\b(?:src|href)=""(?=[\s>])/i.test(html)) fallos.push('src/href vacío');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const duplicados = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  if (duplicados.length) fallos.push(`IDs duplicados: ${duplicados.slice(0, 4).join(', ')}`);
  const visible = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  for (const re of TERMINOS_MX) {
    const m = visible.match(re);
    if (m) fallos.push(`término de México: «${m[0]}»`);
  }
  revisar(`Higiene HTML · ${nombre}`, fallos.length === 0, fallos.join('; '));
}

const sufijo = Date.now().toString(36).slice(-5);
const correoNuevo = `qa.dueno.${sufijo}@latinoyp.com`;
const sello = hace(8000);

console.log('\n1) Portada y páginas públicas');
{
  const home = await pedir('/');
  revisar('GET / responde 200', home.estado === 200, String(home.estado));
  revisar('Portada con H1 y lema', home.texto.includes('¿Qué necesitas') && home.texto.includes('De latinos para latinos en EE. UU.'));
  revisar('html lang="es-US"', home.texto.includes('<html lang="es-US">'));
  revisar('Portada sin negocios en 10 mi muestra estado vacío con ampliar radio e invitar', home.texto.includes('No encontramos negocios en') && home.texto.includes('Ampliar a 25 mi') && home.texto.includes('Invitar a un negocio amigo'));
  revisar('Sin cookie, la ubicación por defecto es Houston, TX (77023) con icono de editar', home.texto.includes('77023') && home.texto.includes('Houston, TX') && home.texto.includes('data-abrir-ubicacion') && home.texto.includes('value="77023"'));
  revisar('Buscador de portada con ejemplo puntual', home.texto.includes('Ej. tacos, plomero'));
  revisar('Portada con pastillas nuevas y sin «Se habla español»', home.texto.includes('Restaurante / comida') && home.texto.includes('Taller / Autos') && home.texto.includes('Previa cita') && !home.texto.includes('Se habla español'));
  revisar('Portada con lista dentro de 10 mi (sin negocios de otros estados)', !home.texto.includes('Llantas y Frenos Rápido'));
  revisar('Footer con lema y copyright oficiales', home.texto.includes('© 2026 LatinoYP.com · De latinos para latinos en Estados Unidos'));
  revisar('Contacto oficial soporte@latinoyp.com en el pie', home.texto.includes('soporte@latinoyp.com'));
  revisar('Cabeceras de seguridad (HSTS, CSP frame-ancestors, X-Frame-Options DENY, nosniff)', String(home.headers.get('strict-transport-security') || '').includes('max-age=') && String(home.headers.get('content-security-policy') || '').includes("frame-ancestors 'none'") && home.headers.get('x-frame-options') === 'DENY' && home.headers.get('x-content-type-options') === 'nosniff');
  revisar('En local no se carga GTM/GA (sin visitas de prueba a GA4)', !home.texto.includes('googletagmanager') && !home.texto.includes('GTM-P443GR8Z') && !home.texto.includes('gtm.js'));
  revisar('Portada carga el tracker first-party del hub (separado de GTM)', home.texto.includes('__tweTrackerLoaded') && home.texto.includes('/api/track') && home.texto.includes('twe_vid'));
  revisar('Búsquedas rápidas no se exponen como enlaces en el HTML (se crean al abrir el menú)', !home.texto.includes('/buscar?q=tacos') && home.texto.includes('data-chips-rapidas'));
  higiene(home.texto, 'portada');

  const sDefault = new Sesion();
  const buscarDefault = await pedir('/buscar', { sesion: sDefault });
  revisar('/buscar sin cookie usa Houston, TX 77023 por defecto y oculta pastillas sin resultados', buscarDefault.estado === 200 && buscarDefault.texto.includes('77023') && buscarDefault.texto.includes('a 10 mi') && buscarDefault.texto.includes('No encontramos negocios en 77023 ni a 10 mi') && !buscarDefault.texto.includes('Categorías y filtros'));
  higiene(buscarDefault.texto, 'búsqueda por defecto');

  const s = new Sesion();
  const buscar = await pedir('/buscar?zip=90011', { sesion: s });
  revisar('GET /buscar?zip=90011 responde 200', buscar.estado === 200, String(buscar.estado));
  revisar('Guarda cookie de ubicación lyp_ubi', s.cookies.has('lyp_ubi'));
  revisar('Ordena por cercanía y muestra millas', buscar.texto.includes(' mi') && buscar.texto.includes('Los Angeles'));
  revisar('Lista negocios de 90011', buscar.texto.includes('Taquería El Buen Pastor') || buscar.texto.includes('Panadería La Espiga de Oro'));

  const tacos = await pedir('/buscar?zip=90011&q=tacos', { sesion: s });
  revisar('Búsqueda «tacos» encuentra taquería (FTS + sinónimos)', tacos.estado === 200 && tacos.texto.includes('Taquería El Buen Pastor'));
  revisar('Búsqueda con q es noindex', tacos.texto.includes('noindex, nofollow'));

  const plomero = await pedir('/buscar?q=plomero&zip=78207', { sesion: s });
  revisar('Búsqueda «plomero» encuentra Plomería El Buen Servicio', plomero.texto.includes('Plomería El Buen Servicio'));

  const filtros = await pedir('/buscar?zip=90011&domicilio=1&cita=1', { sesion: s });
  revisar('Filtros sin resultados responden 200 y ofrecen ampliar radio o quitar filtros', filtros.estado === 200 && filtros.texto.includes('Quitar filtros') && filtros.texto.includes('Ampliar a 25 mi'));
  revisar('Sin resultados no muestra pastillas ni fallback nacional', !filtros.texto.includes('Categorías y filtros') && !filtros.texto.includes('Plomería El Buen Servicio'));
  const sinNada = await pedir('/buscar?q=zzzqzzzq&zip=90011', { sesion: s });
  revisar('Búsqueda sin coincidencias muestra estado vacío con aviso de oportunidades', sinNada.texto.includes('No encontramos «zzzqzzzq» en 90011 ni a 10 mi.') && sinNada.texto.includes('Tu búsqueda nos ayuda a detectar qué servicios faltan en tu zona.'));
  const ampliado = await pedir('/buscar?zip=90011&radio=25', { sesion: s });
  revisar('Radio de 25 mi se refleja en el resumen', ampliado.texto.includes('a 25 mi'));
  await pedir('/buscar?q=zzzqzzzq&zip=77036', { sesion: s });

  const cat = await pedir('/categoria/comida-antojitos/');
  revisar('GET /categoria/comida-antojitos/ 200 con etiqueta nueva', cat.estado === 200 && cat.texto.includes('Restaurante / comida'));
  const catCerca = await pedir('/categoria/comida-antojitos/?zip=90011', { sesion: s });
  revisar('Categoría con resultados muestra pastillas', catCerca.texto.includes('Categorías y filtros') && catCerca.texto.includes('Restaurante / comida'));
  const cat404 = await pedir('/categoria/no-existe/');
  revisar('Categoría inexistente responde 404', cat404.estado === 404, String(cat404.estado));

  const ficha = await pedir('/taqueria-el-buen-pastor/');
  revisar('Ficha pública responde 200', ficha.estado === 200);
  higiene(ficha.texto, 'ficha de negocio');
  higiene(tacos.texto, 'resultados de búsqueda');
  higiene(cat.texto, 'categoría');
  higiene((await pedir('/crear-ficha/')).texto, 'crear-ficha');
  higiene((await pedir('/entrar/')).texto, 'entrar');
  revisar('Ficha con JSON-LD LocalBusiness', ficha.texto.includes('"@type":"LocalBusiness"'));
  revisar('Ficha con WhatsApp, teléfono y SMS directos', ficha.texto.includes('wa.me/12135550142') && ficha.texto.includes('tel:+12135550142') && ficha.texto.includes('sms:+12135550142'));
  revisar('Ficha con insignia Solidario', ficha.texto.includes('Solidario'));
  revisar('Ficha con «Cómo llegar» a Google Maps', ficha.texto.includes('google.com/maps/dir/'));
  revisar('Ficha con barra fija móvil de 5 acciones y vuelta a resultados', ficha.texto.includes('h-barra') && ficha.texto.includes('Volver a resultados') && ficha.texto.includes('Previa cita') === false);

  const ficha404 = await pedir('/no-existe-xyz/');
  revisar('Ficha inexistente responde 404', ficha404.estado === 404, String(ficha404.estado));

  for (const ruta of ['/categorias/', '/crear-ficha/', '/entrar/', '/para-negocios/', '/servicios/', '/apoya/', '/terminos/', '/aviso-de-privacidad/', '/politica-de-reembolsos/']) {
    const r = await pedir(ruta);
    revisar(`GET ${ruta} 200`, r.estado === 200, String(r.estado));
  }
  const noExiste = await pedir('/esta-ruta-no-existe-qa/');
  revisar('Ruta inexistente responde 404', noExiste.estado === 404, String(noExiste.estado));

  const terminos = await pedir('/terminos/');
  revisar('Términos: entidad operadora LatinoYP.com y contacto soporte@latinoyp.com', terminos.texto.includes('operado') && terminos.texto.includes('LatinoYP.com') && terminos.texto.includes('soporte@latinoyp.com'));
  const privacidad = await pedir('/aviso-de-privacidad/');
  revisar('Privacidad: contacto oficial soporte@latinoyp.com', privacidad.texto.includes('soporte@latinoyp.com'));

  const sitemap = await pedir('/sitemap.xml');
  revisar('Sitemap incluye fichas activas', sitemap.estado === 200 && sitemap.texto.includes('/taqueria-el-buen-pastor/'));
  const robots = await pedir('/robots.txt');
  revisar('robots.txt con Sitemap y rutas privadas bloqueadas', robots.texto.includes('Sitemap:') && robots.texto.includes('Disallow: /mi-negocio'));
  const salud = await pedir('/api/salud');
  revisar('/api/salud ok', salud.estado === 200 && salud.datos?.ok === true);
}


  // Página de servicios (embudo) y API del formulario.
  const servicios = await pedir('/servicios/');
  revisar('GET /servicios/ 200 con precio fijo de logo, página y combo', servicios.estado === 200 && servicios.texto.includes('$397') && servicios.texto.includes('$897') && servicios.texto.includes('$1,197'));
  revisar('Servicios con JSON-LD de Service y FAQPage', servicios.texto.includes('"@type":"Service"') && servicios.texto.includes('"@type":"FAQPage"'));
  revisar('Servicios con enlace a WhatsApp y formulario propios', servicios.texto.includes('data-wa') && servicios.texto.includes('id="form-servicios"') && servicios.texto.includes('/api/servicios'));
  higiene(servicios.texto, 'servicios');

  const ipServ = `203.0.113.${(parseInt(sufijo, 36) % 200) + 10}`;
  const serviciosInvalido = await pedir('/api/servicios', { metodo: 'POST', headers: { 'cf-connecting-ip': ipServ }, json: { nombre: 'A', negocio: '', whatsapp: '123', correo: 'mal', servicio: 'otro', ts: hace(8000) } });
  revisar('API /api/servicios rechaza campos inválidos → 422', serviciosInvalido.estado === 422 && serviciosInvalido.datos?.ok === false && Boolean(serviciosInvalido.datos?.campos));
  const serviciosHoneypot = await pedir('/api/servicios', { metodo: 'POST', headers: { 'cf-connecting-ip': ipServ }, json: { nombre: 'Ana', negocio: 'Taquería', whatsapp: '7135550100', correo: 'ana@ejemplo.com', servicio: 'logo', consent: true, empresa: 'bot', ts: hace(8000) } });
  revisar('API /api/servicios descarta honeypot en silencio → 200 ok', serviciosHoneypot.estado === 200 && serviciosHoneypot.datos?.ok === true);
  const serviciosRapido = await pedir('/api/servicios', { metodo: 'POST', headers: { 'cf-connecting-ip': ipServ }, json: { nombre: 'Ana', negocio: 'Taquería', whatsapp: '7135550100', correo: 'ana@ejemplo.com', servicio: 'logo', consent: true, ts: Date.now() } });
  revisar('API /api/servicios descarta trampa de tiempo (<3 s) → 200 ok', serviciosRapido.estado === 200 && serviciosRapido.datos?.ok === true);
  const serviciosPitch = await pedir('/api/servicios', { metodo: 'POST', headers: { 'cf-connecting-ip': ipServ }, json: { nombre: 'Ana', negocio: 'Agencia', whatsapp: '7135550100', correo: 'ana@ejemplo.com', servicio: 'logo', mensaje: 'Ofrecemos SEO y backlinks para aumentar tu tráfico, visita www.ejemplo.com y www.otro.com', consent: true, ts: hace(8000) } });
  revisar('API /api/servicios descarta pitch en silencio → 200 ok', serviciosPitch.estado === 200 && serviciosPitch.datos?.ok === true);
  const ipLimite = `198.51.100.${(parseInt(sufijo, 36) % 200) + 10}`;
  const estadosLimite = [];
  for (let i = 0; i < 7; i += 1) {
    const r = await pedir('/api/servicios', { metodo: 'POST', headers: { 'cf-connecting-ip': ipLimite }, json: { nombre: 'A', negocio: '', whatsapp: '1', correo: 'x', servicio: 'otro', ts: hace(8000) } });
    estadosLimite.push(r.estado);
  }
  revisar('API /api/servicios limita a 6 intentos por hora y el 7.º → 429', estadosLimite.slice(0, 6).every((e) => e === 422) && estadosLimite[6] === 429, estadosLimite.join(','));

console.log('\n2) ZIP, geolocalización y ubicación');
{
  const z = await pedir('/api/geo/zip?zip=90011');
  revisar('ZIP 90011 → Los Angeles, CA, America/Los_Angeles', z.datos?.ok === true && z.datos.zip.ciudad === 'Los Angeles' && z.datos.zip.estado_us === 'CA' && z.datos.zip.zona_horaria === 'America/Los_Angeles');
  revisar('ZIP inválido → 422', (await pedir('/api/geo/zip?zip=abc')).estado === 422);
  revisar('ZIP inexistente → 404', (await pedir('/api/geo/zip?zip=00000')).estado === 404);

  const cerca = await pedir('/api/geo/cerca?lat=34.05&lon=-118.24');
  revisar('ZIP más cercano a Los Ángeles', cerca.datos?.ok === true && /^\d{5}$/.test(cerca.datos.zip.zip) && cerca.datos.zip.estado_us === 'CA', cerca.datos?.zip?.zip);

  const s = new Sesion();
  const ubi = await pedir('/api/ubicacion', { metodo: 'POST', json: { zip: '77036' }, sesion: s });
  revisar('POST /api/ubicacion guarda ZIP 77036', ubi.datos?.ok === true && ubi.datos.etiqueta === 'Houston, TX 77036' && s.cookies.has('lyp_ubi'));
  const home = await pedir('/', { sesion: s });
  revisar('Portada recuerda Houston, TX 77036', home.texto.includes('Houston, TX 77036'));
  revisar('POST /api/ubicacion con ZIP inválido → 422', (await pedir('/api/ubicacion', { metodo: 'POST', json: { zip: '12' } })).estado === 422);
}

console.log('\n3) Anti-spam y verificación de correo');
const sesionDueno = new Sesion();
let codigoAlta = '';
{
  const invalido = await pedir('/api/codigo', { metodo: 'POST', json: { correo: 'no-es-correo', proposito: 'alta', ts: sello } });
  revisar('Correo inválido → 422', invalido.estado === 422);

  const honeypot = await pedir('/api/codigo', { metodo: 'POST', json: { correo: correoNuevo, proposito: 'alta', empresa: 'bot', ts: sello } });
  revisar('Honeypot → 200 silencioso y sin enviar código', honeypot.estado === 200 && honeypot.datos?.ok === true && !honeypot.datos?.devCodigo);

  const rapido = await pedir('/api/codigo', { metodo: 'POST', json: { correo: correoNuevo, proposito: 'alta', ts: Date.now() } });
  revisar('Trampa de tiempo (< 3 s) → 200 silencioso y sin código', rapido.estado === 200 && rapido.datos?.ok === true && !rapido.datos?.devCodigo);

  const enviado = await pedir('/api/codigo', { metodo: 'POST', json: { correo: correoNuevo, nombre: 'Dueño QA', proposito: 'alta', ts: sello } });
  codigoAlta = String(enviado.datos?.devCodigo || '');
  revisar('Código de 6 dígitos emitido (modo dev)', enviado.estado === 200 && /^\d{6}$/.test(codigoAlta), enviado.datos?.aviso || '');

  const malo = await pedir('/api/verificar', { metodo: 'POST', json: { correo: correoNuevo, codigo: '000000', proposito: 'alta', ts: sello } });
  revisar('Código incorrecto → 401', malo.estado === 401);

  const bueno = await pedir('/api/verificar', { metodo: 'POST', json: { correo: correoNuevo, nombre: 'Dueño QA', codigo: codigoAlta, proposito: 'alta', ts: sello }, sesion: sesionDueno });
  revisar('Código correcto → 200 y sesión creada', bueno.estado === 200 && bueno.datos?.ok === true && bueno.datos?.siguiente === '/crear-ficha/negocio' && sesionDueno.cookies.has('lyp_sesion'));

  const reuso = await pedir('/api/verificar', { metodo: 'POST', json: { correo: correoNuevo, codigo: codigoAlta, proposito: 'alta', ts: sello } });
  revisar('Código de un solo uso → 401 al reutilizar', reuso.estado === 401);
  const reuso2 = await pedir('/api/verificar', { metodo: 'POST', json: { correo: correoNuevo, codigo: codigoAlta, proposito: 'alta', ts: sello } });
  revisar('Reutilización responde 401 (sin filtrar estado)', reuso2.estado === 401);
}

console.log('\n4) Alta de ficha, edición, pausa, fotos y métricas');
let negocioId = '';
let negocioSlug = '';
{
  const pagina = await pedir('/crear-ficha/negocio', { sesion: sesionDueno });
  revisar('Formulario de alta accesible con sesión', pagina.estado === 200 && pagina.texto.includes('Datos de tu negocio') && pagina.texto.includes('Los campos con') && !pagina.texto.includes('Se habla español'));
  revisar('Formulario de alta incluye Productos y marcas (opcional)', pagina.texto.includes('id="f-productos"') && pagina.texto.includes('Productos y marcas'));
  revisar('Formulario privado de alta no carga el tracker del hub', !pagina.texto.includes('__tweTrackerLoaded'));

  const base = {
    nombre: `Taquería QA ${sufijo}`,
    categoria_id: 'comida-antojitos',
    descripcion: 'Tacos de prueba automatizada con sazón casero y servicio amable todos los días.',
    sobre: '',
    telefono: '7135550199',
    whatsapp: '',
    correo_publico: '',
    sitio_web: 'miqa.com',
    facebook: '',
    instagram: '',
    zip: '77036',
    direccion: '1234 Kirby Dr',
    precio_desde: '25',
    abierto_24h: false,
    a_domicilio: true,
    cita_previa: true,
    horario: { lun: ['09:00', '18:00'], mar: ['09:00', '18:00'] },
    empresa: '',
    ts: sello,
    // Vínculo del alta con el tracker first-party del hub (se guarda en HUB_DB.leads).
    visitor_id: `qa-hub-vis-${sufijo}`,
    session_id: `qa-hub-ses-${sufijo}`,
    device: 'desktop',
    pagina: '/crear-ficha/negocio',
  };

  revisar('Alta sin sesión → 401', (await pedir('/api/negocios', { metodo: 'POST', json: base })).estado === 401);

  const invalido = await pedir('/api/negocios', {
    metodo: 'POST',
    sesion: sesionDueno,
    json: { ...base, nombre: 'X', descripcion: 'corta', telefono: '123', zip: '00000' },
  });
  revisar('Alta inválida → 422 con campos', invalido.estado === 422 && Boolean(invalido.datos?.campos?.nombre && invalido.datos?.campos?.descripcion && invalido.datos?.campos?.telefono && invalido.datos?.campos?.zip));
  const corta = await pedir('/api/negocios', { metodo: 'POST', sesion: sesionDueno, json: { ...base, descripcion: 'Tacos ricos de Houston' } });
  revisar('Descripción de menos de 40 caracteres → 422', corta.estado === 422 && Boolean(corta.datos?.campos?.descripcion));

  const enlaces = await pedir('/api/negocios', {
    metodo: 'POST',
    sesion: sesionDueno,
    json: { ...base, descripcion: 'Visita https://spam-uno.com y también https://spam-dos.com para ofertas increíbles de temporada.' },
  });
  revisar('Descripción con enlaces → 422', enlaces.estado === 422 && Boolean(enlaces.datos?.campos?.descripcion));

  const creado = await pedir('/api/negocios', { metodo: 'POST', sesion: sesionDueno, json: base });
  negocioId = String(creado.datos?.id || '');
  negocioSlug = String(creado.datos?.slug || '');
  revisar('Alta válida publica la ficha al instante', creado.estado === 200 && creado.datos?.ok === true && Boolean(negocioId && negocioSlug), negocioSlug);

  // El dueño elige su ZIP (Houston 77036) para ver distancias en su ficha.
  await pedir('/api/ubicacion', { metodo: 'POST', sesion: sesionDueno, json: { zip: '77036' } });
  const ficha = await pedir(`/${negocioSlug}/`, { sesion: sesionDueno });
  revisar('Ficha nueva visible con precio y atributos', ficha.estado === 200 && ficha.texto.includes(`Taquería QA ${sufijo}`) && ficha.texto.includes('Desde $25') && ficha.texto.includes('A domicilio') && ficha.texto.includes('Previa cita'));
  const fichaDemo = await pedir('/taqueria-el-buen-pastor/');
  revisar('Ficha normaliza enlaces sociales y web', fichaDemo.texto.includes('href="https://instagram.com/taqueriaelbuenpastor"') && ficha.texto.includes('href="https://miqa.com/"'));
  const ogR = await fetch(BASE + '/og/taqueria-el-buen-pastor.png');
  const ogBuf = await ogR.arrayBuffer();
  revisar('OG por negocio genera PNG', ogR.status === 200 && (ogR.headers.get('content-type') || '').startsWith('image/png') && ogBuf.byteLength > 15000);
  const historiaR = await fetch(BASE + '/kit/taqueria-el-buen-pastor/historia.png');
  const historiaBuf = await historiaR.arrayBuffer();
  revisar('Historia vertical 1080×1920 por negocio', historiaR.status === 200 && (historiaR.headers.get('content-type') || '').startsWith('image/png') && historiaBuf.byteLength > 20000);
  const qrR = await pedir('/qr/taqueria-el-buen-pastor.svg');
  revisar('QR SVG descargable por negocio', qrR.estado === 200 && (qrR.headers.get('content-type') || '').includes('image/svg+xml') && qrR.texto.includes('<svg'));
  revisar('Ficha usa OG por negocio, compartir por WhatsApp y enlace en el mensaje', fichaDemo.texto.includes('/og/taqueria-el-buen-pastor.png') && fichaDemo.texto.includes('Compartir por WhatsApp') && fichaDemo.texto.includes('ref%3Dcompartir') && fichaDemo.texto.includes(encodeURIComponent('https://latinoyp.com/taqueria-el-buen-pastor/')));
  revisar('Ficha nueva muestra distancia en millas (mismo ZIP)', ficha.texto.includes('A 0.0 millas'));

  const busqueda = await pedir(`/buscar?q=${sufijo}&zip=77036`, { sesion: sesionDueno });
  revisar('Ficha nueva aparece en la búsqueda por texto', busqueda.texto.includes(`Taquería QA ${sufijo}`));
  const busquedaCita = await pedir(`/buscar?q=${sufijo}&zip=77036&cita=1`, { sesion: sesionDueno });
  revisar('Filtro Previa cita encuentra la ficha nueva', busquedaCita.texto.includes(`Taquería QA ${sufijo}`));

  const prodEnlace = await pedir('/api/negocios/actualizar', {
    metodo: 'POST',
    sesion: sesionDueno,
    json: { ...base, id: negocioId, productos: 'insulina, https://spam.com', ts: sello },
  });
  revisar('Productos con enlace → 422', prodEnlace.estado === 422 && Boolean(prodEnlace.datos?.campos?.productos));
  const prodLargo = await pedir('/api/negocios/actualizar', {
    metodo: 'POST',
    sesion: sesionDueno,
    json: { ...base, id: negocioId, productos: 'x'.repeat(41), ts: sello },
  });
  revisar('Producto de más de 40 caracteres → 422', prodLargo.estado === 422 && Boolean(prodLargo.datos?.campos?.productos));
  const prodMuchos = await pedir('/api/negocios/actualizar', {
    metodo: 'POST',
    sesion: sesionDueno,
    json: { ...base, id: negocioId, productos: Array.from({ length: 26 }, (_, i) => `Producto ${i + 1}`).join(', '), ts: sello },
  });
  revisar('Más de 25 productos o marcas → 422', prodMuchos.estado === 422 && Boolean(prodMuchos.datos?.campos?.productos));

  const listo = await pedir(`/crear-ficha/listo?n=${negocioSlug}`, { sesion: sesionDueno });
  revisar('Confirmación de alta con vista de ficha, Ir a mi panel y Hazte Solidario', listo.estado === 200 && listo.texto.includes('Tu ficha ya está publicada') && listo.texto.includes('Ir a mi panel') && listo.texto.includes('De latinos para latinos en EE. UU.') && listo.texto.includes('Hazte Solidario') && listo.texto.includes('No es obligatorio'));
  higiene(listo.texto, 'confirmación de alta');

  const editar = await pedir('/api/negocios/actualizar', {
    metodo: 'POST',
    sesion: sesionDueno,
    json: { ...base, id: negocioId, nombre: `Taquería QA ${sufijo} Actualizada`, productos: 'insulina, glucómetro, insulina, Truper', ts: sello },
  });
  revisar('Edición de ficha → 200', editar.estado === 200 && editar.datos?.ok === true);
  const fichaEditada = await pedir(`/${negocioSlug}/`);
  revisar('Cambios visibles en la ficha', fichaEditada.texto.includes(`Taquería QA ${sufijo} Actualizada`));
  revisar('Ficha muestra Productos y marcas (sin duplicados)', fichaEditada.texto.includes('Productos y marcas') && fichaEditada.texto.includes('insulina') && fichaEditada.texto.includes('glucómetro') && fichaEditada.texto.includes('Truper') && (fichaEditada.texto.match(/>insulina</g) || []).length === 1);
  revisar('Ficha genera bloque citable «Información del negocio» con productos', fichaEditada.texto.includes('Información del negocio') && fichaEditada.texto.includes('Productos y marcas: insulina, glucómetro, Truper.'));
  revisar('JSON-LD incluye knowsAbout con productos y marcas', fichaEditada.texto.includes('"knowsAbout":["insulina","glucómetro","Truper"]'));
  const busqProducto = await pedir('/buscar?q=insulina&zip=77036', { sesion: sesionDueno });
  revisar('Búsqueda por producto encuentra la ficha', busqProducto.texto.includes(`Taquería QA ${sufijo} Actualizada`));
  const busqProductoAcento = await pedir('/buscar?q=glucometro&zip=77036', { sesion: sesionDueno });
  revisar('Búsqueda por producto sin acento encuentra la ficha', busqProductoAcento.texto.includes(`Taquería QA ${sufijo} Actualizada`));

  const sinDueno = await pedir('/api/negocios/actualizar', { metodo: 'POST', json: { ...base, id: negocioId, ts: sello } });
  revisar('Editar sin sesión → 401', sinDueno.estado === 401);

  const pausar = await pedir('/api/negocios/estado', { metodo: 'POST', sesion: sesionDueno, json: { id: negocioId, estado: 'pausado' } });
  revisar('Pausar ficha → 200', pausar.estado === 200 && pausar.datos?.ok === true);
  revisar('Ficha pausada no es pública (404)', (await pedir(`/${negocioSlug}/`)).estado === 404);
  const activar = await pedir('/api/negocios/estado', { metodo: 'POST', sesion: sesionDueno, json: { id: negocioId, estado: 'activo' } });
  revisar('Reactivar ficha → 200 y visible', activar.estado === 200 && (await pedir(`/${negocioSlug}/`)).estado === 200);

  // Logo: PNG 1×1 válido (68 bytes) en R2 local.
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=', 'base64');
  const fd = new FormData();
  fd.append('id', negocioId);
  fd.append('tipo', 'logo');
  fd.append('archivo', new File([png], 'logo.png', { type: 'image/png' }));
  const subida = await pedir('/api/negocios/fotos', { metodo: 'POST', sesion: sesionDueno, multipart: fd });
  const logoUrl = String(subida.datos?.url || '');
  const logoClave = String(subida.datos?.clave || '');
  revisar('Subir logo a R2 → 200', subida.estado === 200 && Boolean(logoUrl && logoClave), logoUrl);
  const media = await fetch(BASE + logoUrl);
  revisar('Logo servido desde R2 con image/png', media.status === 200 && (media.headers.get('content-type') || '').startsWith('image/png'));

  const fdFalso = new FormData();
  fdFalso.append('id', negocioId);
  fdFalso.append('tipo', 'foto');
  fdFalso.append('archivo', new File([Buffer.from('esto no es una imagen, es texto plano para probar la firma mágica del servidor')], 'falso.png', { type: 'image/png' }));
  const rechazada = await pedir('/api/negocios/fotos', { metodo: 'POST', sesion: sesionDueno, multipart: fdFalso });
  revisar('Archivo con firma falsa → 422', rechazada.estado === 422);

  const borrar = await pedir('/api/negocios/fotos/eliminar', { metodo: 'POST', sesion: sesionDueno, json: { id: negocioId, clave: logoClave } });
  revisar('Eliminar logo → 200 y ya no se sirve', borrar.estado === 200 && (await fetch(BASE + logoUrl)).status === 404);

  const metrica = await pedir('/api/metrica', { metodo: 'POST', json: { negocio: negocioId, tipo: 'whatsapp' } });
  revisar('Métrica de clic registra sin error (204)', metrica.estado === 204);
  const metricaCompartir = await pedir('/api/metrica', { metodo: 'POST', json: { negocio: negocioId, tipo: 'compartir' } });
  revisar('Métrica de compartir registra sin error (204)', metricaCompartir.estado === 204);

  const panel = await pedir('/mi-negocio', { sesion: sesionDueno });
  revisar('Panel del dueño carga su ficha', panel.estado === 200 && panel.texto.includes(`Taquería QA ${sufijo} Actualizada`) && panel.texto.includes('Estadísticas de los últimos 30 días'));
  revisar('Panel de control con shell propio y acciones superiores', panel.texto.includes('class="pbar"') && panel.texto.includes('Ver sitio público') && panel.texto.includes('Salir') && panel.texto.includes('Oportunidades') && !panel.texto.includes('<footer') && !panel.texto.includes('class="h-cab"'));
  revisar('Panel en local no carga GTM/GA', !panel.texto.includes('googletagmanager') && !panel.texto.includes('GTM-P443GR8Z') && !panel.texto.includes('gtm.js'));
  revisar('Panel privado del dueño no carga el tracker del hub', !panel.texto.includes('__tweTrackerLoaded'));
  revisar('Panel muestra KPI de compartidos', panel.texto.includes('Compartidos · 30 días'));
  revisar('Listado con acciones Editar, Ver ficha, Boost y Pausar con tooltip', panel.texto.includes('Editar') && panel.texto.includes('Ver ficha') && panel.texto.includes(`href="/${negocioSlug}/"`) && !panel.texto.includes(`href="/negocio/${negocioSlug}/"`) && panel.texto.includes('Boost') && panel.texto.includes('Pausar') && (panel.texto.includes('Comprar') || panel.texto.includes('Aplicar (1)') || panel.texto.includes('Muy pronto')) && panel.texto.includes('data-tip='));
  revisar('Columna de calidad con porcentaje, color y campos faltantes', panel.texto.includes('pd-fila__calidad') && panel.texto.includes('64%') && panel.texto.includes('Mejorable') && panel.texto.includes('pd-calidad--medio') && panel.texto.includes('Faltan: Logo, Fotos'));
  revisar('Oportunidades ya no vive al final del inicio del panel', !panel.texto.includes('Lo que buscan en tu zona y no encuentran'));
  const oportunidades = await pedir('/mi-negocio/oportunidades', { sesion: sesionDueno });
  revisar('Oportunidades tiene su propia pantalla con búsquedas y CTA', oportunidades.estado === 200 && oportunidades.texto.includes('Lo que buscan en tu zona y no encuentran') && oportunidades.texto.includes('zzzqzzzq') && oportunidades.texto.includes('Agregar negocio') && oportunidades.texto.includes('Compartir con un negocio conocido') && oportunidades.texto.includes('class="pbar"') && oportunidades.texto.includes('aria-current="page"'));
  higiene(oportunidades.texto, 'oportunidades del panel');
  const nuevoPanel = await pedir('/mi-negocio/nuevo', { sesion: sesionDueno });
  revisar('Agregar negocio desde el panel usa el shell del panel', nuevoPanel.estado === 200 && nuevoPanel.texto.includes('class="pbar"') && nuevoPanel.texto.includes('Nuevo negocio') && nuevoPanel.texto.includes('id="form-negocio"') && nuevoPanel.texto.includes('data-panel="1"') && panel.texto.includes('href="/mi-negocio/nuevo"') && !nuevoPanel.texto.includes('<footer') && !nuevoPanel.texto.includes('class="h-cab"'));
  higiene(nuevoPanel.texto, 'nuevo negocio en panel');
  const panel7 = await pedir('/mi-negocio/oportunidades?dias=7', { sesion: sesionDueno });
  revisar('Oportunidades cambia el periodo con ?dias=', panel7.texto.includes('últimos 7 días'));
  higiene(panel.texto, 'panel del dueño');
  const panelId = await pedir(`/mi-negocio/${negocioId}`, { sesion: sesionDueno });
  revisar('Edición simple con datos, calidad, boost y kit para compartir', panelId.estado === 200 && panelId.texto.includes('Editar ficha') && panelId.texto.includes('id="boost"') && panelId.texto.includes('Calidad de tu ficha') && panelId.texto.includes('Tu ficha se puede mejorar') && panelId.texto.includes('Comparte tu ficha') && panelId.texto.includes('1</strong> vez compartida') && panelId.texto.includes(`/kit/${negocioSlug}/historia.png`) && panelId.texto.includes(`/qr/${negocioSlug}.svg`) && panelId.texto.includes('Mis negocios') && !panelId.texto.includes('Tu posición hoy') && !panelId.texto.includes('Lo que buscan en tu zona'));

  const adminNoAutorizado = await pedir('/admin', { sesion: sesionDueno });
  revisar('Admin: dueño normal es redirigido a su panel', adminNoAutorizado.estado === 303 && adminNoAutorizado.ubicacion === '/mi-negocio');
  const adminApiNoAutorizada = await pedir('/api/admin/negocio', { metodo: 'POST', sesion: sesionDueno, json: { id: negocioId, accion: 'pausar' } });
  revisar('API admin rechaza a dueño normal → 403', adminApiNoAutorizada.estado === 403);
  const sesionAdmin = new Sesion();
  const demoAdmin = await pedir('/api/dev/demo', { metodo: 'POST', sesion: sesionAdmin });
  revisar('Sesión demo local de administrador', demoAdmin.estado === 303 && sesionAdmin.cookies.has('lyp_sesion'));
  const adminPulso = await pedir('/admin', { sesion: sesionAdmin });
  revisar('Admin: filas del Pulso son enlaces de fila completa', adminPulso.texto.includes('class="ad-aviso-link" href="/admin/moderacion"') && adminPulso.texto.includes('class="ad-aviso-link" href="/admin/demanda"') && adminPulso.texto.includes('class="ad-aviso-link" href="/admin/usuarios"') && adminPulso.texto.includes('class="ad-mini-link"') && !adminPulso.texto.includes('<a class="enlace" href="/admin/demanda">'));
  revisar('Admin: Pulso con KPIs y shell propio', adminPulso.estado === 200 && adminPulso.texto.includes('Pulso de LatinoYP') && adminPulso.texto.includes('class="pbar"') && adminPulso.texto.includes('Negocios') && adminPulso.texto.includes('Moderación') && adminPulso.texto.includes('Demanda') && !adminPulso.texto.includes('<footer'));
  const adminNegocios = await pedir('/admin/negocios', { sesion: sesionAdmin });
  revisar('Admin: Negocios con filtros y acciones', adminNegocios.estado === 200 && adminNegocios.texto.includes('Filtrar') && adminNegocios.texto.includes('Destacar 30 días') && adminNegocios.texto.includes('Pausar'));
  const adminUsuarios = await pedir('/admin/usuarios', { sesion: sesionAdmin });
  revisar('Admin: Usuarios lista cuentas', adminUsuarios.estado === 200 && adminUsuarios.texto.includes('Buscar usuario') && adminUsuarios.texto.includes('Demo') === false && adminUsuarios.texto.includes('Dueño'));
  const adminDemanda = await pedir('/admin/demanda', { sesion: sesionAdmin });
  revisar('Admin: Demanda con periodo y CTA de invitación', adminDemanda.estado === 200 && adminDemanda.texto.includes('Qué buscan y no encuentran') && adminDemanda.texto.includes('Invitar negocios') && adminDemanda.texto.includes('?dias=7'));
  higiene(adminPulso.texto, 'admin pulso');
  higiene(adminNegocios.texto, 'admin negocios');

  const adminMonetizacion = await pedir('/admin/monetizacion', { sesion: sesionAdmin });
  revisar('Admin: Monetización con KPIs, paquetes y suscripciones', adminMonetizacion.estado === 200 && adminMonetizacion.texto.includes('Monetización') && adminMonetizacion.texto.includes('MRR estimado') && adminMonetizacion.texto.includes('Paquetes publicados') && adminMonetizacion.texto.includes('$79 USD/mes') && adminMonetizacion.texto.includes('$397 USD') && adminMonetizacion.texto.includes('$897 USD'));
  higiene(adminMonetizacion.texto, 'admin monetización');
  const adminAltaNueva = await pedir('/admin/negocios/nuevo', { sesion: sesionAdmin });
  revisar('Admin: alta de negocio abre formulario propio', adminAltaNueva.estado === 200 && adminAltaNueva.texto.includes('Alta de negocio') && adminAltaNueva.texto.includes('action="/api/admin/negocios"') && adminAltaNueva.texto.includes('data-destino="admin"'));
  higiene(adminAltaNueva.texto, 'admin alta de negocio');
  const ownerAltaAdmin = await pedir('/admin/negocios/nuevo', { sesion: sesionDueno });
  revisar('Admin: dueño normal no entra al alta de admin → /mi-negocio', ownerAltaAdmin.estado === 303 && ownerAltaAdmin.ubicacion === '/mi-negocio');
  const payloadAdmin = {
    nombre: 'QA Admin Servicios ' + sufijo,
    categoria_id: 'servicios',
    descripcion: 'Ficha creada desde administración para validar el alta interna con datos completos y publicación inmediata.',
    sobre: '',
    productos: '',
    telefono: '2125550199',
    whatsapp: '',
    correo_publico: '',
    sitio_web: '',
    facebook: '',
    instagram: '',
    zip: '10001',
    direccion: '350 5th Ave',
    precio_desde: '',
    habla_espanol: true,
    abierto_24h: false,
    a_domicilio: false,
    cita_previa: false,
    horario: {},
    empresa: '',
    ts: sello,
  };
  const ownerAltaApi = await pedir('/api/admin/negocios', { metodo: 'POST', sesion: sesionDueno, json: payloadAdmin });
  revisar('API admin de alta rechaza a dueño normal → 403', ownerAltaApi.estado === 403);
  const adminAltaInvalida = await pedir('/api/admin/negocios', { metodo: 'POST', sesion: sesionAdmin, json: { nombre: 'A', empresa: '', ts: sello } });
  revisar('API admin de alta valida campos → 422', adminAltaInvalida.estado === 422 && Boolean(adminAltaInvalida.datos?.campos));
  const adminAltaOk = await pedir('/api/admin/negocios', { metodo: 'POST', sesion: sesionAdmin, json: payloadAdmin });
  const adminNegocioId = String(adminAltaOk.datos?.id || '');
  const adminNegocioSlug = String(adminAltaOk.datos?.slug || '');
  revisar('Admin: alta de negocio publica al instante', adminAltaOk.estado === 200 && adminAltaOk.datos?.ok === true && Boolean(adminNegocioId) && Boolean(adminNegocioSlug));
  const adminCreada = await pedir('/admin/negocios?creada=' + encodeURIComponent(adminNegocioSlug), { sesion: sesionAdmin });
  revisar('Admin: aviso de ficha creada y aparece en Negocios', adminCreada.estado === 200 && adminCreada.texto.includes('Ficha publicada correctamente') && adminCreada.texto.includes(payloadAdmin.nombre));
  const adminEditarPagina = await pedir('/admin/negocios/' + encodeURIComponent(adminNegocioId), { sesion: sesionAdmin });
  revisar('Admin: página de edición de ficha carga el formulario', adminEditarPagina.estado === 200 && adminEditarPagina.texto.includes('Editar ficha') && adminEditarPagina.texto.includes('action="/api/admin/negocios/actualizar"'));
  const adminEditarApi = await pedir('/api/admin/negocios/actualizar', { metodo: 'POST', sesion: sesionAdmin, json: { ...payloadAdmin, id: adminNegocioId, descripcion: 'Descripción editada desde administración para confirmar que los cambios se guardan y se publican en la ficha.' } });
  revisar('Admin: editar ficha desde administración → 200', adminEditarApi.estado === 200 && adminEditarApi.datos?.ok === true);
  const fichaAdmin = await pedir('/' + adminNegocioSlug + '/');
  revisar('Admin: ficha creada es pública y muestra la edición', fichaAdmin.estado === 200 && fichaAdmin.texto.includes('Descripción editada desde administración'));
  await pedir('/api/admin/negocio', { metodo: 'POST', sesion: sesionAdmin, json: { id: adminNegocioId, accion: 'retirar' } });

  const reportePublico = await pedir('/api/reportar', { metodo: 'POST', json: { negocio: negocioId, motivo: 'datos_falsos', detalle: 'Reporte QA automatizado', empresa: '', ts: sello } });
  revisar('Reporte público de ficha → 200', reportePublico.estado === 200 && reportePublico.datos?.ok === true);
  const moderacion = await pedir('/admin/moderacion', { sesion: sesionAdmin });
  revisar('Admin: Moderación muestra el reporte pendiente', moderacion.estado === 200 && moderacion.texto.includes('Reporte QA automatizado') && moderacion.texto.includes('Datos incorrectos') && moderacion.texto.includes('Pendientes'));
  const reporteId = (moderacion.texto.match(/data-reporte-id="([^"]+)"/) || [])[1] || '';
  const resolverReporte = await pedir('/api/admin/moderacion', { metodo: 'POST', sesion: sesionAdmin, json: { id: reporteId, accion: 'resolver' } });
  revisar('Admin: resolver reporte → 200', resolverReporte.estado === 200 && resolverReporte.datos?.ok === true);
  const adminPausa = await pedir('/api/admin/negocio', { metodo: 'POST', sesion: sesionAdmin, json: { id: negocioId, accion: 'pausar' } });
  revisar('Admin: pausar ficha → 200 y 404 público', adminPausa.estado === 200 && (await pedir(`/${negocioSlug}/`)).estado === 404);
  const adminActiva = await pedir('/api/admin/negocio', { metodo: 'POST', sesion: sesionAdmin, json: { id: negocioId, accion: 'activar' } });
  revisar('Admin: reactivar ficha → 200 y vuelve a ser pública', adminActiva.estado === 200 && (await pedir(`/${negocioSlug}/`)).estado === 200);

  const cuenta = await pedir('/mi-negocio/cuenta', { sesion: sesionDueno });
  revisar('Mi cuenta: datos del administrador con género Hombre/Mujer', cuenta.estado === 200 && cuenta.texto.includes('Datos del administrador') && cuenta.texto.includes('Dirección personal') && cuenta.texto.includes('value="hombre"') && cuenta.texto.includes('value="mujer"') && cuenta.texto.includes('class="pbar"') && !cuenta.texto.includes('<footer'));
  higiene(cuenta.texto, 'mi cuenta del panel');
  revisar('Mi cuenta separa contraseña de datos personales', cuenta.texto.includes('id="form-password"') && cuenta.texto.includes('action="/api/cuenta/password"') && cuenta.texto.includes('Guardar contraseña') && cuenta.texto.includes('Guardar datos personales'));
  const cuentaSinSesion = await pedir('/api/cuenta', { metodo: 'POST', json: { nombre: 'Sin sesión' } });
  revisar('API de cuenta sin sesión → 401', cuentaSinSesion.estado === 401);
  const cuentaGeneroMalo = await pedir('/api/cuenta', {
    metodo: 'POST',
    sesion: sesionDueno,
    json: { nombre: 'Dueño QA', correo: correoNuevo, telefono: '(213) 555-0142', direccion_personal: '123 Main St, Los Angeles, CA 90011', genero: 'otro', empresa: '' },
  });
  revisar('Cuenta rechaza género fuera de hombre/mujer → 422', cuentaGeneroMalo.estado === 422 && Boolean(cuentaGeneroMalo.datos?.campos?.genero));
  const passQA = 'ClaveSeguraQA2026';
  const cuentaOk = await pedir('/api/cuenta', {
    metodo: 'POST',
    sesion: sesionDueno,
    json: { nombre: 'Dueño QA', correo: correoNuevo, telefono: '(213) 555-0142', direccion_personal: '123 Main St, Los Angeles, CA 90011', genero: 'hombre', password: passQA, password_confirm: passQA, empresa: '' },
  });
  revisar('Cuenta guarda datos personales y contraseña opcional', cuentaOk.estado === 200 && cuentaOk.datos?.ok === true && cuentaOk.datos?.tiene_password === true);
  const cuentaDespues = await pedir('/mi-negocio/cuenta?guardado=1', { sesion: sesionDueno });
  revisar('Mi cuenta muestra datos guardados y contraseña activa', cuentaDespues.texto.includes('Dueño QA') && cuentaDespues.texto.includes('123 Main St, Los Angeles, CA 90011') && cuentaDespues.texto.includes('Tienes una contraseña activa') && cuentaDespues.texto.includes('Datos guardados'));
  const passMala = await pedir('/api/entrar/password', { metodo: 'POST', json: { correo: correoNuevo, password: 'incorrecta', empresa: '', ts: sello } });
  revisar('Contraseña incorrecta → 401', passMala.estado === 401 && !passMala.datos?.ok);
  const sesionPassword = new Sesion();
  const passOk = await pedir('/api/entrar/password', { metodo: 'POST', sesion: sesionPassword, json: { correo: correoNuevo, password: passQA, empresa: '', ts: sello } });
  revisar('Acceso con correo y contraseña → 200 con sesión', passOk.estado === 200 && passOk.datos?.ok === true && sesionPassword.cookies.has('lyp_sesion'));

  const passSinSesion = await pedir('/api/cuenta/password', { metodo: 'POST', json: { password: 'NuevaClaveQA2026', password_confirm: 'NuevaClaveQA2026', empresa: '' } });
  revisar('API de contraseña sin sesión → 401', passSinSesion.estado === 401);
  const passNoCoincide = await pedir('/api/cuenta/password', { metodo: 'POST', sesion: sesionDueno, json: { password: 'NuevaClaveQA2026', password_confirm: 'OtraClaveQA2026', empresa: '' } });
  revisar('Cambio de contraseña rechaza confirmación distinta → 422', passNoCoincide.estado === 422 && Boolean(passNoCoincide.datos?.campos?.password));
  const passCorta = await pedir('/api/cuenta/password', { metodo: 'POST', sesion: sesionDueno, json: { password: 'corta', password_confirm: 'corta', empresa: '' } });
  revisar('Cambio de contraseña rechaza menos de 8 caracteres → 422', passCorta.estado === 422);
  const passQA2 = 'NuevaClaveQA2026';
  const passCambio = await pedir('/api/cuenta/password', { metodo: 'POST', sesion: sesionDueno, json: { password: passQA2, password_confirm: passQA2, empresa: '' } });
  revisar('Cambio de contraseña solo con contraseña (sin datos personales) → 200', passCambio.estado === 200 && passCambio.datos?.ok === true && passCambio.datos?.tiene_password === true);
  const sesionVieja = await pedir('/api/negocios/estado', { metodo: 'POST', sesion: sesionPassword, json: {} });
  revisar('Cambiar contraseña cierra las otras sesiones → 401', sesionVieja.estado === 401);
  const sesionActualSigue = await pedir('/api/negocios/estado', { metodo: 'POST', sesion: sesionDueno, json: {} });
  revisar('La sesión actual sigue activa tras cambiar contraseña', sesionActualSigue.estado === 400);
  const cuentaCorreoAdmin = await pedir('/api/cuenta', {
    metodo: 'POST',
    sesion: sesionDueno,
    json: { nombre: 'Dueño QA', correo: 'applogmx@gmail.com', telefono: '(213) 555-0142', direccion_personal: '123 Main St, Los Angeles, CA 90011', genero: 'hombre', empresa: '' },
  });
  revisar('Dueño no puede cambiar su correo a uno de ADMIN_EMAILS → 422', cuentaCorreoAdmin.estado === 422 && String(cuentaCorreoAdmin.datos?.campos?.correo || '').toLowerCase().includes('reservado'));
  const passVieja = await pedir('/api/entrar/password', { metodo: 'POST', json: { correo: correoNuevo, password: passQA, empresa: '', ts: sello } });
  revisar('La contraseña anterior deja de funcionar tras el cambio', passVieja.estado === 401);
  const sesionPassword2 = new Sesion();
  const passNuevaOk = await pedir('/api/entrar/password', { metodo: 'POST', sesion: sesionPassword2, json: { correo: correoNuevo, password: passQA2, empresa: '', ts: sello, next: '/mi-negocio' } });
  revisar('La contraseña nueva inicia sesión', passNuevaOk.estado === 200 && passNuevaOk.datos?.ok === true && sesionPassword2.cookies.has('lyp_sesion'));
  revisar('Dueño con next=/mi-negocio va a /mi-negocio', passNuevaOk.datos?.siguiente === '/mi-negocio');
  const passHoneypot = await pedir('/api/entrar/password', { metodo: 'POST', json: { correo: correoNuevo, password: passQA2, empresa: 'autocompletado', ts: sello } });
  const cookiesHoneypot = typeof passHoneypot.headers.getSetCookie === 'function' ? passHoneypot.headers.getSetCookie() : [];
  revisar('Honeypot en login: 200 silencioso sin sesión ni destino', passHoneypot.estado === 200 && passHoneypot.datos?.ok === true && passHoneypot.datos?.siguiente === undefined && cookiesHoneypot.length === 0);

  const fav = await pedir(`/api/favoritos/resumen?slugs=${negocioSlug}`);
  revisar('Favoritos: resumen devuelve la ficha', fav.datos?.ok === true && fav.datos.items?.[0]?.slug === negocioSlug);
}

console.log('\n5) Enlace mágico y sesión');
{
  const entrarPagina = await pedir('/entrar');
  revisar('/entrar pide un solo correo y ofrece los 3 métodos', entrarPagina.estado === 200 && (entrarPagina.texto.match(/type="email"/g) || []).length === 1 && entrarPagina.texto.includes('id="form-identificar"') && entrarPagina.texto.includes('data-metodo="enlace"') && entrarPagina.texto.includes('data-metodo="codigo"') && entrarPagina.texto.includes('data-metodo="password"') && entrarPagina.texto.includes('id="paso-acceso"'));
  revisar('/entrar nunca incluye GTM/GA', !entrarPagina.texto.includes('googletagmanager') && !entrarPagina.texto.includes('GTM-P443GR8Z') && !entrarPagina.texto.includes('gtm.js'));
  revisar('/entrar no carga el tracker del hub', !entrarPagina.texto.includes('__tweTrackerLoaded'));
  revisar('/entrar honeypots readonly (evita que el autollenado bloquee el acceso)', /<input[^>]*id="e-empresa"[^>]*readonly/.test(entrarPagina.texto) && /<input[^>]*id="lp-empresa"[^>]*readonly/.test(entrarPagina.texto) && /<input[^>]*id="lv-empresa"[^>]*readonly/.test(entrarPagina.texto));
  const privacidad = await pedir('/aviso-de-privacidad/');
  revisar('Aviso de privacidad menciona el panel interno (D1) y la medición propia', privacidad.estado === 200 && privacidad.texto.includes('tuwebeconomica_admin') && privacidad.texto.includes('Medición propia') && privacidad.texto.includes('twe_vid'));
  const identNoExiste = await pedir('/api/entrar/identificar', { metodo: 'POST', json: { correo: `qa.nadie.${sufijo}@latinoyp.com`, empresa: '', ts: sello } });
  revisar('Identificar correo inexistente → existe:false (crear cuenta)', identNoExiste.estado === 200 && identNoExiste.datos?.ok === true && identNoExiste.datos?.existe === false);
  const identExiste = await pedir('/api/entrar/identificar', { metodo: 'POST', json: { correo: correoNuevo, empresa: '', ts: sello } });
  revisar('Identificar correo existente con contraseña → existe:true y tiene_password:true', identExiste.estado === 200 && identExiste.datos?.ok === true && identExiste.datos?.existe === true && identExiste.datos?.tiene_password === true);
  const identDemo = await pedir('/api/entrar/identificar', { metodo: 'POST', json: { correo: 'demo@latinoyp.com', empresa: '', ts: sello } });
  revisar('Identificar cuenta sin contraseña → existe:true y tiene_password:false', identDemo.estado === 200 && identDemo.datos?.existe === true && identDemo.datos?.tiene_password === false);
  const identHoneypot = await pedir('/api/entrar/identificar', { metodo: 'POST', json: { correo: correoNuevo, empresa: 'bot', ts: sello } });
  revisar('Identificar honeypot no revela existencia', identHoneypot.estado === 200 && identHoneypot.datos?.ok === true && identHoneypot.datos?.existe === undefined);
  const identRapido = await pedir('/api/entrar/identificar', { metodo: 'POST', json: { correo: correoNuevo, empresa: '', ts: Date.now() } });
  revisar('Identificar trampa de tiempo no revela existencia', identRapido.estado === 200 && identRapido.datos?.ok === true && identRapido.datos?.existe === undefined);
  const identInvalido = await pedir('/api/entrar/identificar', { metodo: 'POST', json: { correo: 'no-es-correo', empresa: '', ts: sello } });
  revisar('Identificar correo inválido → 422', identInvalido.estado === 422);
  const altaPrefill = await pedir(`/crear-ficha/?correo=${encodeURIComponent(correoNuevo)}&nueva=1`);
  revisar('/crear-ficha prefiltra el correo y avisa que la cuenta no existe', altaPrefill.estado === 200 && altaPrefill.texto.includes(`value="${correoNuevo}"`) && altaPrefill.texto.includes('No encontramos una cuenta con ese correo'));
  higiene(entrarPagina.texto, 'entrar (paso correo)');

  const enlace = await pedir('/api/entrar/enlace', { metodo: 'POST', json: { correo: correoNuevo, empresa: '', ts: sello } });
  const url = String(enlace.datos?.devEnlace || '');
  revisar('Solicitar enlace mágico (modo dev)', enlace.estado === 200 && url.includes('/entrar/enlace?token='), url ? 'con enlace' : '');
  const token = new URL(url).searchParams.get('token') || '';

  const pagina = await pedir(`/entrar/enlace?token=${token}`);
  revisar('Página de enlace mágico carga', pagina.estado === 200 && pagina.texto.includes('Entrar a mi panel'));

  const sesionMagica = new Sesion();
  const entrar = await pedir('/api/entrar/magia', { metodo: 'POST', form: { token, empresa: '' }, sesion: sesionMagica });
  revisar('Consumir enlace mágico → 303 a /mi-negocio con sesión', entrar.estado === 303 && entrar.ubicacion === '/mi-negocio' && sesionMagica.cookies.has('lyp_sesion'));
  const reuso = await pedir('/api/entrar/magia', { metodo: 'POST', form: { token, empresa: '' }, sesion: new Sesion() });
  revisar('Enlace mágico de un solo uso', reuso.estado === 303 && reuso.ubicacion === '/entrar?error=enlace');

  const conSesion = await pedir('/mi-negocio', { sesion: sesionMagica });
  revisar('Sesión mágica entra al panel', conSesion.estado === 200 && conSesion.texto.includes('Estadísticas de los últimos 30 días'));

  const salir = await pedir('/api/salir', { metodo: 'POST', sesion: sesionMagica });
  revisar('Cerrar sesión → 303 a /', salir.estado === 303 && salir.ubicacion === '/');
  const despues = await pedir('/mi-negocio', { sesion: sesionMagica });
  revisar('Sin sesión, /mi-negocio en local entra como dueño demo', despues.estado === 200 && despues.texto.includes('Mis negocios'));
  const anonimo = await pedir('/api/negocios/actualizar', { metodo: 'POST', json: { id: negocioId } });
  revisar('API de edición sin sesión → 401', anonimo.estado === 401);

  // Acceso de administrador: el enlace mágico respeta `next` y /entrar manda a /admin por defecto.
  const enlaceAdmin = await pedir('/api/entrar/enlace', {
    metodo: 'POST',
    json: { correo: 'demo@latinoyp.com', empresa: '', ts: sello, next: '/admin/negocios?estado=activo' },
  });
  const urlAdmin = String(enlaceAdmin.datos?.devEnlace || '');
  revisar('Enlace mágico admin conserva next', enlaceAdmin.estado === 200 && urlAdmin.includes('next=%2Fadmin%2Fnegocios%3Festado%3Dactivo'));
  const tokenAdmin = new URL(urlAdmin).searchParams.get('token') || '';
  const paginaAdmin = await pedir(`/entrar/enlace?token=${tokenAdmin}&next=%2Fadmin%2Fnegocios%3Festado%3Dactivo`);
  revisar('Página de enlace admin conserva next', paginaAdmin.estado === 200 && paginaAdmin.texto.includes('name="next" value="/admin/negocios?estado=activo"'));
  const sesionAdminMagica = new Sesion();
  const entrarAdmin = await pedir('/api/entrar/magia', {
    metodo: 'POST',
    form: { token: tokenAdmin, next: '/admin/negocios?estado=activo', empresa: '' },
    sesion: sesionAdminMagica,
  });
  revisar('Enlace mágico admin con next → /admin/negocios?estado=activo', entrarAdmin.estado === 303 && entrarAdmin.ubicacion === '/admin/negocios?estado=activo');
  const adminConSesion = await pedir('/admin/negocios?estado=activo', { sesion: sesionAdminMagica });
  revisar('Sesión mágica admin entra directo a Negocios', adminConSesion.estado === 200 && adminConSesion.texto.includes('Negocios'));
  const entrarAdminOtraVez = await pedir('/entrar', { sesion: sesionAdminMagica });
  revisar('/entrar con sesión admin → /admin', entrarAdminOtraVez.estado === 303 && entrarAdminOtraVez.ubicacion === '/admin');
  const entrarAdminNext = await pedir('/entrar?next=%2Fadmin%2Fusuarios', { sesion: sesionAdminMagica });
  revisar('/entrar admin respeta next interno', entrarAdminNext.estado === 303 && entrarAdminNext.ubicacion === '/admin/usuarios');
  const entrarAdminExterno = await pedir('/entrar?next=//evil.com', { sesion: sesionAdminMagica });
  revisar('/entrar admin ignora next externo', entrarAdminExterno.estado === 303 && entrarAdminExterno.ubicacion === '/admin');
  const entrarAdminPanel = await pedir('/entrar?next=%2Fmi-negocio', { sesion: sesionAdminMagica });
  revisar('Admin con next=/mi-negocio va a /admin (no al panel de dueño)', entrarAdminPanel.estado === 303 && entrarAdminPanel.ubicacion === '/admin');
  const entrarAdminCuenta = await pedir('/entrar?next=%2Fmi-negocio%2Fcuenta', { sesion: sesionAdminMagica });
  revisar('Admin con next=/mi-negocio/cuenta va a /admin/cuenta', entrarAdminCuenta.estado === 303 && entrarAdminCuenta.ubicacion === '/admin/cuenta');
  // Admin con contraseña: crear cuenta local con correo de ADMIN_EMAILS, definir contraseña y entrar con next=/mi-negocio.
  const codigoAdminClave = await pedir('/api/codigo', { metodo: 'POST', json: { correo: 'applogmx@gmail.com', nombre: 'Admin QA', proposito: 'alta', empresa: '', ts: sello } });
  const sesionAdminClave = new Sesion();
  const verificarAdminClave = await pedir('/api/verificar', {
    metodo: 'POST',
    sesion: sesionAdminClave,
    json: { correo: 'applogmx@gmail.com', codigo: String(codigoAdminClave.datos?.devCodigo || ''), proposito: 'alta', nombre: 'Admin QA', empresa: '', ts: sello },
  });
  const passAdminClave = 'AdminClaveQA2026';
  const setPassAdminClave = await pedir('/api/cuenta/password', {
    metodo: 'POST',
    sesion: sesionAdminClave,
    json: { password: passAdminClave, password_confirm: passAdminClave, empresa: '' },
  });
  const sesionAdminPassword = new Sesion();
  const loginAdminPassword = await pedir('/api/entrar/password', {
    metodo: 'POST',
    sesion: sesionAdminPassword,
    json: { correo: 'applogmx@gmail.com', password: passAdminClave, empresa: '', ts: sello, next: '/mi-negocio' },
  });
  revisar('Admin por contraseña con next=/mi-negocio → /admin', verificarAdminClave.estado === 200 && setPassAdminClave.estado === 200 && loginAdminPassword.estado === 200 && loginAdminPassword.datos?.ok === true && loginAdminPassword.datos?.siguiente === '/admin' && sesionAdminPassword.cookies.has('lyp_sesion'));
  const adminPulsoPassword = await pedir('/admin', { sesion: sesionAdminPassword });
  revisar('La sesión admin por contraseña entra directo al Pulso', adminPulsoPassword.estado === 200 && adminPulsoPassword.texto.includes('Pulso de LatinoYP'));
  const adminMiNegocioPassword = await pedir('/mi-negocio', { sesion: sesionAdminPassword });
  revisar('Admin por contraseña: /mi-negocio en prod redirige a /admin (en DEV local permite revisión)', adminMiNegocioPassword.estado === 200 || (adminMiNegocioPassword.estado === 303 && adminMiNegocioPassword.ubicacion === '/admin'));
  const adminCrearFicha = await pedir('/crear-ficha/', { sesion: sesionAdminPassword });
  revisar('Admin en /crear-ficha redirige a /admin (no al alta de dueño)', adminCrearFicha.estado === 303 && adminCrearFicha.ubicacion === '/admin');
  const ownerNextAdmin = await pedir('/entrar?next=%2Fadmin%2Fnegocios', { sesion: sesionDueno });
  revisar('Dueño con next de /admin va a su panel', ownerNextAdmin.estado === 303 && ownerNextAdmin.ubicacion === '/mi-negocio');
  const adminCuenta = await pedir('/admin/cuenta', { sesion: sesionAdminMagica });
  revisar('Admin tiene Mi cuenta en /admin/cuenta con contraseña separada', adminCuenta.estado === 200 && adminCuenta.texto.includes('Datos del administrador') && adminCuenta.texto.includes('id="form-password"') && adminCuenta.texto.includes('class="pbar"') && adminCuenta.texto.includes('Volver al pulso'));
  revisar('/admin y /entrar no se cachean (private, no-store)', String(adminCuenta.headers.get('cache-control') || '').includes('no-store') && String(entrarPagina.headers.get('cache-control') || '').includes('no-store'));
  higiene(adminCuenta.texto, 'admin cuenta');
  const adminCuentaNoAutorizada = await pedir('/admin/cuenta', { sesion: sesionDueno });
  revisar('Dueño normal no entra a /admin/cuenta', adminCuentaNoAutorizada.estado === 303 && adminCuentaNoAutorizada.ubicacion === '/mi-negocio');
  const adminApiDueno = await pedir('/api/negocios/estado', { metodo: 'POST', sesion: sesionAdminMagica, json: { id: negocioId, estado: 'pausado' } });
  revisar('API de dueño rechaza a la cuenta admin → 403', adminApiDueno.estado === 403);
  const adminApiImpulso = await pedir('/api/impulsos/aplicar', { metodo: 'POST', sesion: sesionAdminMagica, json: { negocio_id: negocioId } });
  revisar('API de impulsos rechaza a la cuenta admin → 403', adminApiImpulso.estado === 403);
  const paginaAdminAnon = await pedir('/entrar?next=%2Fadmin%2Fmoderacion');
  revisar('Página /entrar con next de admin muestra encabezado de administración', paginaAdminAnon.estado === 200 && paginaAdminAnon.texto.includes('Entra a Administración general') && paginaAdminAnon.texto.includes('name="next" value="/admin/moderacion"'));
}

console.log('\n6) Límite de códigos por correo');
{
  const correoLimite = `qa.limite.${sufijo}@latinoyp.com`;
  const estados = [];
  for (let i = 0; i < 6; i += 1) {
    const r = await pedir('/api/codigo', { metodo: 'POST', json: { correo: correoLimite, proposito: 'alta', ts: sello } });
    estados.push(r.estado);
  }
  revisar('5 códigos permitidos y el 6.º se rechaza con 429', estados.slice(0, 5).every((e) => e === 200) && estados[5] === 429, estados.join(','));
}

console.log('\n7) Stripe Fase 2 (si está configurado en local)');
{
  const checkoutImp = await pedir(`/api/stripe/checkout?plan=impulsos&pack=5&negocio_id=${negocioId}`, { sesion: sesionDueno });
  const stripeOn =
    checkoutImp.estado === 303 && String(checkoutImp.ubicacion || '').startsWith('https://checkout.stripe.com/');
  if (!stripeOn) {
    console.log('  (omitido: Stripe no está configurado en este entorno local)');
    revisar('Checkout sin Stripe redirige al panel con aviso', checkoutImp.estado === 303 && String(checkoutImp.ubicacion || '').includes('pago=no-disponible'));
  } else {
    revisar('Checkout de impulsos 5 crea sesión real de Stripe', stripeOn);
    const checkoutSol = await pedir(`/api/stripe/checkout?plan=propina&monto=1000&negocio_id=${negocioId}`, { sesion: sesionDueno });
    revisar('Checkout Solidario $10 crea sesión real de Stripe', checkoutSol.estado === 303 && String(checkoutSol.ubicacion || '').startsWith('https://checkout.stripe.com/'));
    const checkoutDest = await pedir(`/api/stripe/checkout?plan=destacado&negocio_id=${negocioId}`, { sesion: sesionDueno });
    revisar('Checkout Destacado $79 crea sesión real de Stripe', checkoutDest.estado === 303 && String(checkoutDest.ubicacion || '').startsWith('https://checkout.stripe.com/'));
    const checkoutMalo = await pedir(`/api/stripe/checkout?plan=propina&monto=123&negocio_id=${negocioId}`, { sesion: sesionDueno });
    revisar('Checkout rechaza monto no permitido', checkoutMalo.estado === 303 && String(checkoutMalo.ubicacion || '').includes('pago=error'));
    const checkoutAjeno = await pedir('/api/stripe/checkout?plan=destacado&negocio_id=no-existe', { sesion: sesionDueno });
    revisar('Checkout rechaza ficha ajena', checkoutAjeno.estado === 303 && String(checkoutAjeno.ubicacion || '').includes('pago=negocio'));
    const checkoutAnon = await pedir(`/api/stripe/checkout?plan=impulsos&pack=5&negocio_id=${negocioId}`);
    revisar('Checkout sin sesión manda a /entrar con next', checkoutAnon.estado === 303 && String(checkoutAnon.ubicacion || '').startsWith('/entrar?next='));
    const portal = await pedir('/api/stripe/portal', { metodo: 'POST', sesion: sesionDueno, form: { negocio_id: negocioId } });
    revisar('Portal de pagos de Stripe abre para el cliente', portal.estado === 303 && String(portal.ubicacion || '').startsWith('https://billing.stripe.com/'));
    const panelStripe = await pedir(`/mi-negocio/${negocioId}`, { sesion: sesionDueno });
    revisar('Panel Boost muestra Solidario, Destacado, impulsos y portal', panelStripe.estado === 200 && panelStripe.texto.includes('Hazte Solidario') && panelStripe.texto.includes(`negocio_id=${negocioId}`) && panelStripe.texto.includes('Comprar 5 impulsos') && panelStripe.texto.includes('Comprar 10 impulsos') && panelStripe.texto.includes('Destacar mi negocio') && panelStripe.texto.includes('Administrar mis pagos y suscripciones'));
    const planes = await pedir('/para-negocios');
    revisar('Planes muestra botones activos de Stripe y precios nuevos', planes.estado === 200 && planes.texto.includes('/api/stripe/checkout?plan=propina&monto=1000') && planes.texto.includes('$79 USD/mes') && planes.texto.includes('$19') && planes.texto.includes('$29') && !planes.texto.includes('Muy pronto'));
    const apoya = await pedir('/apoya');
    revisar('/apoya muestra botón activo de Solidario', apoya.estado === 200 && apoya.texto.includes('plan=propina') && apoya.texto.includes('monto=1000') && apoya.texto.includes('Apoyar con $10 USD/mes') && apoya.texto.includes('monto=5000'));
    const sinFirma = await pedir('/api/stripe/webhook', { metodo: 'POST', json: { id: 'evt_qa', type: 'customer.created' } });
    revisar('Webhook sin firma → 400', sinFirma.estado === 400);
    const rutaVars = join(process.cwd(), '.dev.vars');
    let secreto = '';
    if (existsSync(rutaVars)) {
      const linea = readFileSync(rutaVars, 'utf8').split(/\r?\n/).find((l) => l.startsWith('STRIPE_WEBHOOK_SECRET='));
      secreto = (linea || '').slice('STRIPE_WEBHOOK_SECRET='.length).trim();
    }
    if (secreto) {
      const evento = {
        id: `evt_qa_${sufijo}_imp`,
        type: 'checkout.session.completed',
        data: {
          object: {
            id: 'cs_test_qa',
            mode: 'payment',
            payment_status: 'paid',
            amount_total: 1900,
            currency: 'usd',
            metadata: { lyp_tipo: 'impulsos', lyp_usuario_id: 'usuario-inexistente-qa', lyp_creditos: '5' },
          },
        },
      };
      const raw = JSON.stringify(evento);
      const t = Math.floor(Date.now() / 1000);
      const firma = createHmac('sha256', secreto).update(`${t}.${raw}`).digest('hex');
      const resWebhook = await fetch(BASE + '/api/stripe/webhook', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'stripe-signature': `t=${t},v1=${firma}` },
        body: raw,
      });
      const datosWebhook = await resWebhook.json().catch(() => ({}));
      revisar('Webhook firmado de impulsos se procesa (usuario inexistente)', resWebhook.status === 200 && datosWebhook.resultado === 'usuario_inexistente', JSON.stringify(datosWebhook));
      const rep = await fetch(BASE + '/api/stripe/webhook', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'stripe-signature': `t=${t},v1=${firma}` },
        body: raw,
      });
      const datosRep = await rep.json().catch(() => ({}));
      revisar('Webhook firmado repetido es idempotente', rep.status === 200 && datosRep.duplicado === true);
    } else {
      console.log('  (omitido: sin STRIPE_WEBHOOK_SECRET local para firmar webhook)');
    }
  }
}

console.log('\n8) Colector first-party del hub (/api/track)');
{
  const marcaHub = `qa-hub-${sufijo}`;
  const rutaHub = `/qa-hub-${sufijo}/`;
  const aceptado = await pedir('/api/track', {
    metodo: 'POST',
    headers: { origin: BASE },
    json: { site: 'latinoyp', name: 'page_view', path: rutaHub, referrer: '', device: 'desktop', visitor: marcaHub, session: `ses-${marcaHub}`, meta: {} },
  });
  revisar('/api/track acepta page_view del mismo origen → 204', aceptado.estado === 204 && aceptado.texto === '');
  const ajeno = await pedir('/api/track', {
    metodo: 'POST',
    headers: { origin: 'https://origen-ajeno.example' },
    json: { site: 'latinoyp', name: 'page_view', path: `${rutaHub}ajeno/`, visitor: `${marcaHub}-ajeno`, session: 'x', meta: {} },
  });
  revisar('/api/track ignora un origen ajeno → 204', ajeno.estado === 204 && ajeno.texto === '');
  const formCliente = await pedir('/api/track', {
    metodo: 'POST',
    headers: { origin: BASE },
    json: { site: 'latinoyp', name: 'form_submit', path: rutaHub, visitor: marcaHub, session: `ses-${marcaHub}` },
  });
  revisar('/api/track ignora form_submit enviado por el cliente → 204', formCliente.estado === 204);
  const rutaPrivada = await pedir('/api/track', {
    metodo: 'POST',
    headers: { origin: BASE },
    json: { site: 'latinoyp', name: 'page_view', path: '/mi-negocio', visitor: marcaHub, session: `ses-${marcaHub}` },
  });
  revisar('/api/track ignora rutas privadas → 204', rutaPrivada.estado === 204);
  const busqueda = await pedir('/api/track', {
    metodo: 'POST',
    headers: { origin: BASE },
    json: { site: 'latinoyp', name: 'search', path: '/buscar', visitor: marcaHub, session: `ses-${marcaHub}`, meta: { tipo: 'texto', con_texto: 1, radio_mi: 10, q: 'no debe guardarse' } },
  });
  revisar('/api/track acepta search con meta acotada → 204', busqueda.estado === 204);
  const noJson = await pedir('/api/track', { metodo: 'POST', headers: { origin: BASE }, form: { name: 'page_view' } });
  revisar('/api/track exige JSON → 204', noJson.estado === 204);
}

console.log(`\nQA: ${pasaron} pruebas aprobadas, ${fallaron.length} fallas.`);
if (fallaron.length) {
  console.log('Fallaron:');
  for (const f of fallaron) console.log(`  · ${f}`);
  process.exit(1);
}
