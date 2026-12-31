/**
 * Revisión visual y de desborde horizontal con Chrome/Edge headless (CDP).
 *
 *   npm run dev -- --port 4326      (en otra terminal)
 *   node scripts/qa-visual.mjs [--capturas]
 *
 * Mide 320, 360, 390, 430, 768, 1024 y 1440 px en portada, búsqueda, ficha,
 * alta, panel del dueño, entrar y planes. Falla si document.scrollWidth supera
 * el ancho de ventana. Con --capturas guarda PNG en docs/capturas/.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.env.QA_BASE || 'http://localhost:4326';
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const CAPTURAS = join(RAIZ, 'docs', 'capturas');
const PERFIL = join(RAIZ, '.datos', 'chrome-perfil');
const PUERTO = Number(process.env.QA_CDP_PORT || 9333);
const GUARDAR = process.argv.includes('--capturas');

if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(BASE)) {
  console.error('qa-visual solo corre contra localhost.');
  process.exit(1);
}

const candidatos = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const navegador = candidatos.find((p) => existsSync(p));
if (!navegador) {
  console.error('No se encontró Chrome ni Edge. Define CHROME_PATH.');
  process.exit(1);
}

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

async function iniciarNavegador() {
  mkdirSync(PERFIL, { recursive: true });
  const proceso = spawn(
    navegador,
    [
      '--headless=new',
      `--remote-debugging-port=${PUERTO}`,
      `--user-data-dir=${PERFIL}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      '--hide-scrollbars',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );
  for (let i = 0; i < 60; i += 1) {
    try {
      const r = await fetch(`http://127.0.0.1:${PUERTO}/json/list`);
      const lista = await r.json();
      const pagina = lista.find((t) => t.type === 'page');
      if (pagina?.webSocketDebuggerUrl) return { proceso, wsUrl: pagina.webSocketDebuggerUrl };
    } catch {
      /* todavía no abre el puerto */
    }
    await dormir(250);
  }
  throw new Error('Chrome no abrió el puerto de depuración');
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pendientes = new Map();
    this.oyentes = new Map();
  }
  async abrir() {
    await new Promise((res, rej) => {
      this.ws.onopen = () => res();
      this.ws.onerror = (e) => rej(new Error('WS error: ' + (e.message || 'desconocido')));
    });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pendientes.has(msg.id)) {
        const { res, rej } = this.pendientes.get(msg.id);
        this.pendientes.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      } else if (msg.method) {
        for (const fn of this.oyentes.get(msg.method) || []) fn(msg.params);
      }
    };
  }
  enviar(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pendientes.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  esperar(method, timeout = 20000) {
    return new Promise((res, rej) => {
      const lista = this.oyentes.get(method) || [];
      const fn = (p) => {
        clearTimeout(t);
        const i = lista.indexOf(fn);
        if (i >= 0) lista.splice(i, 1);
        res(p);
      };
      lista.push(fn);
      this.oyentes.set(method, lista);
      const t = setTimeout(() => rej(new Error('timeout esperando ' + method)), timeout);
    });
  }
}

async function obtenerCookiesDemo() {
  const cookies = new Map();
  const absorber = (r) => {
    for (const linea of r.headers.getSetCookie?.() || []) {
      const par = linea.split(';')[0];
      const i = par.indexOf('=');
      if (i > 0) cookies.set(par.slice(0, i).trim(), par.slice(i + 1).trim());
    }
  };
  try {
    const c = await fetch(BASE + '/api/codigo', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ correo: 'demo@latinoyp.com', proposito: 'entrar', ts: Date.now() - 8000 }),
    });
    absorber(c);
    const dc = await c.json();
    if (!dc.devCodigo) return cookies;
    const v = await fetch(BASE + '/api/verificar', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ correo: 'demo@latinoyp.com', codigo: dc.devCodigo, proposito: 'entrar', ts: Date.now() - 8000 }),
    });
    absorber(v);
  } catch {
    /* sin sesión demo: el panel se omite */
  }
  return cookies;
}

const MEDIR = `(() => {
  const iw = window.innerWidth;
  const sw = document.documentElement.scrollWidth;
  const malos = [];
  const vistos = new Set();
  const excluir = (el) => el.closest('.campo-oculto, .sr-only, .saltar, dialog, [hidden]');
  for (const el of document.querySelectorAll('body *')) {
    if (excluir(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.right > iw + 1 || r.left < -1) {
      let p = el.parentElement, recortado = false;
      while (p && p !== document.body) {
        const s = getComputedStyle(p);
        if (/(hidden|auto|scroll|clip)/.test(s.overflowX)) { recortado = true; break; }
        p = p.parentElement;
      }
      if (recortado) continue;
      const clase = typeof el.className === 'string' ? el.className : '';
      const clave = el.tagName + '.' + clase;
      if (vistos.has(clave)) continue;
      vistos.add(clave);
      malos.push({ el: el.tagName.toLowerCase(), clase: clase.slice(0, 70), izq: Math.round(r.left), der: Math.round(r.right) });
      if (malos.length >= 5) break;
    }
  }
  return { iw, sw, overflow: sw > iw + 1, malos };
})()`;

const PAGINAS = [
  { nombre: 'portada', ruta: '/', sesion: false, capturas: [320, 390, 768, 1440] },
  { nombre: 'buscar', ruta: '/buscar', sesion: false, capturas: [390, 1440] },
  { nombre: 'buscar-vacio', ruta: '/buscar?q=zzzqqq', sesion: false, capturas: [390, 1440] },
  { nombre: 'categorias', ruta: '/categorias/', sesion: false, capturas: [390, 1440] },
  { nombre: 'categoria', ruta: '/categoria/comida-antojitos/', sesion: false, capturas: [390, 1440] },
  { nombre: 'ficha', ruta: '/taqueria-el-buen-pastor/', sesion: true, capturas: [320, 390, 1440] },
  { nombre: 'favoritos', ruta: '/favoritos/', sesion: false, capturas: [390, 1440] },
  { nombre: 'crear-ficha', ruta: '/crear-ficha/', sesion: false, capturas: [390] },
  { nombre: 'alta-negocio', ruta: '/crear-ficha/negocio', sesion: true, capturas: [390, 1440] },
  { nombre: 'alta-listo', ruta: '/crear-ficha/listo?n=taqueria-el-buen-pastor', sesion: true, capturas: [390, 1440] },
  { nombre: 'entrar', ruta: '/entrar/', sesion: false, capturas: [390] },
  { nombre: 'planes', ruta: '/para-negocios/', sesion: false, capturas: [320, 390, 768, 1440] },
  { nombre: 'servicios', ruta: '/servicios/', sesion: false, capturas: [320, 390, 768, 1440] },
  { nombre: 'apoya', ruta: '/apoya/', sesion: false, capturas: [390, 1440] },
  { nombre: 'terminos', ruta: '/terminos/', sesion: false, capturas: [390] },
  { nombre: 'privacidad', ruta: '/aviso-de-privacidad/', sesion: false, capturas: [390] },
  { nombre: 'reembolsos', ruta: '/politica-de-reembolsos/', sesion: false, capturas: [390] },
  { nombre: 'no-encontrada', ruta: '/pagina-que-no-existe/', sesion: false, capturas: [390] },
  { nombre: 'panel', ruta: '/mi-negocio/demo-01', sesion: true, capturas: [390, 1440] },
  { nombre: 'panel-inicio', ruta: '/mi-negocio', sesion: true, capturas: [320, 390, 768, 1440] },
  { nombre: 'panel-oportunidades', ruta: '/mi-negocio/oportunidades', sesion: true, capturas: [390, 1440] },
  { nombre: 'panel-cuenta', ruta: '/mi-negocio/cuenta', sesion: true, capturas: [390, 1440] },
  { nombre: 'panel-nuevo', ruta: '/mi-negocio/nuevo', sesion: true, capturas: [390, 1440] },
  { nombre: 'admin-pulso', ruta: '/admin', sesion: true, capturas: [390, 1440] },
  { nombre: 'admin-negocios', ruta: '/admin/negocios', sesion: true, capturas: [390, 1440] },
  { nombre: 'admin-moderacion', ruta: '/admin/moderacion', sesion: true, capturas: [390, 1440] },
  { nombre: 'admin-usuarios', ruta: '/admin/usuarios', sesion: true, capturas: [390, 1440] },
  { nombre: 'admin-demanda', ruta: '/admin/demanda', sesion: true, capturas: [390, 1440] },
  { nombre: 'admin-cuenta', ruta: '/admin/cuenta', sesion: true, capturas: [390, 1440] },
  { nombre: 'admin-monetizacion', ruta: '/admin/monetizacion', sesion: true, capturas: [320, 390, 768, 1440] },
  { nombre: 'admin-alta', ruta: '/admin/negocios/nuevo', sesion: true, capturas: [390, 1440] },
];
const ANCHOS = [320, 360, 390, 430, 768, 1024, 1440];

const { proceso, wsUrl } = await iniciarNavegador();
const cdp = new CDP(wsUrl);
let fallas = 0;

try {
  await cdp.abrir();
  await cdp.enviar('Page.enable');
  await cdp.enviar('Runtime.enable');
  await cdp.enviar('Network.enable');

  const cookies = await obtenerCookiesDemo();
  const ubi = encodeURIComponent(
    JSON.stringify({ zip: '90011', ciudad: 'Los Angeles', estado_us: 'CA', lat: 34.0079, lon: -118.2582, origen: 'zip' })
  );

  for (const pagina of PAGINAS) {
    if (pagina.sesion && !cookies.has('lyp_sesion')) {
      console.log(`  omite ${pagina.nombre}: no se pudo iniciar sesión demo (¿corriste «npm run seed:local»?)`);
      continue;
    }
    await cdp.enviar('Network.clearBrowserCookies');
    // La portada se revisa SIN cookie de ubicación para ver el estado por defecto (Houston, TX).
    if (pagina.nombre !== 'portada') {
      await cdp.enviar('Network.setCookie', { name: 'lyp_ubi', value: ubi, url: BASE + '/' });
    }
    if (pagina.sesion) {
      for (const [nombre, valor] of cookies) {
        await cdp.enviar('Network.setCookie', { name: nombre, value: valor, url: BASE + '/', httpOnly: nombre === 'lyp_sesion' });
      }
    }

    const resultados = [];
    for (const ancho of ANCHOS) {
      await cdp.enviar('Emulation.setDeviceMetricsOverride', {
        width: ancho,
        height: ancho < 768 ? 800 : 900,
        deviceScaleFactor: 1,
        mobile: ancho < 768,
      });
      const carga = cdp.esperar('Page.loadEventFired');
      await cdp.enviar('Page.navigate', { url: BASE + pagina.ruta });
      await carga;
      await dormir(250);
      const ev = await cdp.enviar('Runtime.evaluate', { expression: MEDIR, returnByValue: true });
      const m = ev.result.value;
      const ok = !m.overflow && m.malos.length === 0;
      if (!ok) fallas += 1;
      resultados.push(`${ancho}:${ok ? 'ok' : 'DESBORDE'}`);

      if (GUARDAR && pagina.capturas.includes(ancho)) {
        mkdirSync(CAPTURAS, { recursive: true });
        const shot = await cdp.enviar('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
        writeFileSync(join(CAPTURAS, `${pagina.nombre}-${ancho}.png`), Buffer.from(shot.data, 'base64'));
      }
      if (!ok) {
        console.log(`  FALLA ${pagina.nombre} @ ${ancho}px · scrollWidth=${m.sw} viewport=${m.iw}`);
        for (const x of m.malos) console.log(`        <${x.el} class="${x.clase}"> izq=${x.izq} der=${x.der}`);
      }
    }
    console.log(`  ${fallas === 0 ? 'ok   ' : '     '} ${pagina.nombre.padEnd(12)} ${resultados.join('  ')}`);
  }
} finally {
  try {
    cdp.ws.close();
  } catch {
    /* ya cerrado */
  }
  proceso.kill();
}

console.log(`\nQA visual: ${fallas === 0 ? 'sin desbordes horizontales en 7 anchos' : `${fallas} fallas de desborde`}.`);
process.exit(fallas ? 1 : 0);
