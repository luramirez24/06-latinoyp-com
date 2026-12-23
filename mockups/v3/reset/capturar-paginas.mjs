/**
 * Revisión y capturas de Buscar, Buscar sin resultados y Ficha (dirección híbrida).
 *   node mockups/v3/reset/capturar-paginas.mjs
 * QA de desbordes en 320/360/390/430/768/1024/1440 y capturas en capturas/:
 *   {pagina}-1440.jpg, -1440-scroll.jpg, -390.jpg, -390-scroll.jpg
 *   y ficha-390-horario.jpg (con el horario abierto)
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = dirname(fileURLToPath(import.meta.url));
const CAPTURAS = join(RAIZ, 'capturas');
const PERFIL = join(tmpdir(), 'lyp-paginas-chrome');
const PUERTO = Number(process.env.QA_CDP_PORT || 9350);

const candidatos = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const navegador = candidatos.find((p) => existsSync(p));
if (!navegador) {
  console.error('No se encontró Chrome ni Edge. Define CHROME_PATH.');
  process.exit(1);
}

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

async function iniciar() {
  mkdirSync(PERFIL, { recursive: true });
  const proceso = spawn(navegador, ['--headless=new', `--remote-debugging-port=${PUERTO}`, `--user-data-dir=${PERFIL}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 60; i += 1) {
    try {
      const lista = await (await fetch(`http://127.0.0.1:${PUERTO}/json/list`)).json();
      const pagina = lista.find((t) => t.type === 'page');
      if (pagina?.webSocketDebuggerUrl) return { proceso, wsUrl: pagina.webSocketDebuggerUrl };
    } catch { /* esperando */ }
    await dormir(250);
  }
  throw new Error('Chrome no abrió el puerto de depuración');
}

class CDP {
  constructor(wsUrl) { this.ws = new WebSocket(wsUrl); this.id = 0; this.pend = new Map(); this.oy = new Map(); }
  async abrir() {
    await new Promise((res, rej) => { this.ws.onopen = () => res(); this.ws.onerror = () => rej(new Error('WS error')); });
    this.ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pend.has(m.id)) { const { res, rej } = this.pend.get(m.id); this.pend.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
      else if (m.method) for (const fn of this.oy.get(m.method) || []) fn(m.params);
    };
  }
  enviar(method, params = {}) { const id = ++this.id; return new Promise((res, rej) => { this.pend.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  esperar(method, timeout = 15000) {
    return new Promise((res, rej) => {
      const lista = this.oy.get(method) || [];
      const fn = (p) => { clearTimeout(t); const i = lista.indexOf(fn); if (i >= 0) lista.splice(i, 1); res(p); };
      lista.push(fn); this.oy.set(method, lista);
      const t = setTimeout(() => rej(new Error('timeout ' + method)), timeout);
    });
  }
}

const MEDIR = `(() => {
  const iw = window.innerWidth, sw = document.documentElement.scrollWidth, malos = [], vistos = new Set();
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('.sr, [hidden]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.right > iw + 1 || r.left < -1) {
      let p = el.parentElement, recortado = false;
      while (p && p !== document.body) { const s = getComputedStyle(p); if (/(hidden|auto|scroll|clip)/.test(s.overflowX)) { recortado = true; break; } p = p.parentElement; }
      if (recortado) continue;
      const clave = el.tagName + '.' + (typeof el.className === 'string' ? el.className : '');
      if (vistos.has(clave)) continue; vistos.add(clave);
      malos.push(clave.slice(0, 60) + ' [' + Math.round(r.left) + '→' + Math.round(r.right) + ']');
      if (malos.length >= 4) break;
    }
  }
  return { iw, sw, overflow: sw > iw + 1, malos };
})()`;

const PAGINAS = ['buscar', 'buscar-vacio', 'ficha', 'alta', 'alta-codigo', 'alta-negocio', 'alta-listo', 'panel'];
const ANCHOS = [320, 360, 390, 430, 768, 1024, 1440];

const { proceso, wsUrl } = await iniciar();
const cdp = new CDP(wsUrl);
let fallas = 0;
mkdirSync(CAPTURAS, { recursive: true });

async function navegar(url, ancho, alto) {
  await cdp.enviar('Emulation.setDeviceMetricsOverride', { width: ancho, height: alto, deviceScaleFactor: 1, mobile: ancho < 768 });
  const carga = cdp.esperar('Page.loadEventFired');
  await cdp.enviar('Page.navigate', { url });
  await carga;
  await dormir(320);
}
async function captura(nombre) {
  const shot = await cdp.enviar('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
  writeFileSync(join(CAPTURAS, nombre), Buffer.from(shot.data, 'base64'));
}

try {
  await cdp.abrir();
  await cdp.enviar('Page.enable');
  await cdp.enviar('Runtime.enable');

  for (const p of PAGINAS) {
    const url = pathToFileURL(join(RAIZ, `${p}.html`)).href;
    const fallos = [];
    for (const ancho of ANCHOS) {
      await navegar(url, ancho, ancho < 768 ? 844 : 900);
      const ev = await cdp.enviar('Runtime.evaluate', { expression: MEDIR, returnByValue: true });
      const m = ev.result.value;
      if (m.overflow || m.malos.length) fallos.push(`${ancho}px scrollWidth=${m.sw} viewport=${m.iw} ${m.malos.join(' | ')}`);
    }
    console.log(`  ${fallos.length ? 'FALLA' : 'ok   '} ${p} · 320–1440 px${fallos.length ? ' · ' + fallos.join(' ; ') : ''}`);
    fallas += fallos.length;

    // Escritorio 1440: arriba y con scroll (el lema se vuelve buscador)
    await navegar(url, 1440, 900);
    await captura(`${p}-1440.jpg`);
    await cdp.enviar('Runtime.evaluate', { expression: "document.body.style.paddingBottom = '85vh'; window.scrollTo(0, 760);" });
    await dormir(320);
    await captura(`${p}-1440-scroll.jpg`);

    // Móvil 390: arriba y con scroll (lupa en la cabecera)
    await navegar(url, 390, 844);
    await captura(`${p}-390.jpg`);
    await cdp.enviar('Runtime.evaluate', { expression: "document.body.style.paddingBottom = '85vh'; window.scrollTo(0, 760);" });
    await dormir(320);
    await captura(`${p}-390-scroll.jpg`);

    if (p === 'ficha') {
      await navegar(url, 390, 844);
      await cdp.enviar('Runtime.evaluate', { expression: "document.querySelector('.f-horario').open = true; document.querySelector('.f-horario').scrollIntoView({ block: 'center' });" });
      await dormir(320);
      await captura('ficha-390-horario.jpg');
    }
    if (p === 'panel') {
      await navegar(url, 390, 844);
      await cdp.enviar('Runtime.evaluate', { expression: "document.querySelector('[data-impulso]').click(); document.querySelector('.p-pos').scrollIntoView({ block: 'start' });" });
      await dormir(250);
      await captura('panel-390-impulso.jpg');
      await navegar(url, 390, 844);
      await cdp.enviar('Runtime.evaluate', { expression: "document.querySelector('[data-dias=\"7\"]').click(); document.querySelector('.p-op').scrollIntoView({ block: 'start' });" });
      await dormir(250);
      await captura('panel-390-oportunidades.jpg');
    }
  }
} finally {
  try { cdp.ws.close(); } catch { /* cerrado */ }
  proceso.kill();
}
try { rmSync(PERFIL, { recursive: true, force: true }); } catch { /* perfil en uso */ }
console.log(`\nPáginas Buscar/Ficha: ${fallas === 0 ? 'sin desbordes horizontales' : fallas + ' fallas'}. Capturas en mockups/v3/reset/capturas/.`);
process.exit(fallas ? 1 : 0);
