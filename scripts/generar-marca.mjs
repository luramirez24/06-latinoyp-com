/**
 * Genera los activos de marca de LatinoYP.com con Chrome/Edge en modo headless:
 *   public/favicon.svg
 *   public/marca/isotipo-32.png, isotipo-180.png, isotipo-512.png
 *   public/marca/og.png (1200×630)
 *
 * Uso: node scripts/generar-marca.mjs
 * Requiere Chrome o Edge instalado (se detecta solo; o define CHROME_PATH).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(RAIZ, 'public');
const MARCA = join(PUBLIC, 'marca');
const TMP = join(RAIZ, '.datos', 'marca');
mkdirSync(MARCA, { recursive: true });
mkdirSync(TMP, { recursive: true });

const candidatos = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);
const navegador = candidatos.find((p) => existsSync(p));
if (!navegador) {
  console.error('No se encontró Chrome ni Edge. Define CHROME_PATH y vuelve a intentar.');
  process.exit(1);
}

const PIN = `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M32 9C21.5 9 13 17.1 13 27.1 13 39.6 32 56 32 56s19-16.4 19-28.9C51 17.1 42.5 9 32 9Z" fill="#c4471f"/><circle cx="32" cy="26.6" r="7.2" fill="#fdf3dc"/></svg>`;
const PIN_URI =
  'url("data:image/svg+xml,' +
  PIN.replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E') +
  '")';

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#0e4a42"/>${PIN.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>\n`;

// Ojo: Chrome headless impone un ancho mínimo de ventana; por eso el icono se dibuja
// con tamaño fijo en píxeles (en la esquina superior izquierda) y no con 100vw/100vh.
const iconoHtml = (size) => `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;padding:0;background:transparent;overflow:hidden}
  .fondo{width:${size}px;height:${size}px;border-radius:${Math.round(size * 0.23)}px;background:${PIN_URI} center/${Math.round(size * 0.72)}px no-repeat, radial-gradient(120% 120% at 20% 12%, #14655b 0%, #0e4a42 55%, #0a3731 100%);overflow:hidden}
</style></head><body><div class="fondo"></div></body></html>`;

const ogHtml = `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
  @font-face{font-family:'Fraunces';src:url('${pathToFileURL(join(PUBLIC, 'fuentes', 'fraunces-latin-wght-normal.woff2')).href}') format('woff2-variations');font-weight:100 900;font-display:block}
  *{box-sizing:border-box;margin:0;padding:0}
  body{width:1200px;height:630px;overflow:hidden;font-family:-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#16211d;
    background:radial-gradient(46rem 26rem at 100% -12%, rgba(242,179,61,.42), transparent 62%),radial-gradient(38rem 22rem at -4% 110%, rgba(14,74,66,.16), transparent 60%),#faf7f1;padding:56px 64px;position:relative}
  .marca{display:flex;align-items:center;gap:16px}
  .icono{width:74px;height:74px;border-radius:20px;background:${PIN_URI} center/60% no-repeat, radial-gradient(120% 120% at 20% 12%, #14655b 0%, #0e4a42 55%, #0a3731 100%)}
  .wordmark{font-family:'Fraunces',Georgia,serif;font-weight:700;font-size:50px;letter-spacing:-.035em;line-height:1}
  .wordmark span{color:#c4471f}
  .wordmark small{font-family:-apple-system,'Segoe UI',Roboto,Arial,sans-serif;font-size:22px;font-weight:500;color:#5f6d66;letter-spacing:0;margin-left:2px}
  h1{font-family:'Fraunces',Georgia,serif;font-weight:640;font-size:88px;line-height:1.01;letter-spacing:-.035em;margin-top:54px;max-width:12ch}
  h1 em{font-style:italic;font-weight:520;color:#c4471f}
  .sub{margin-top:20px;font-size:26px;color:#33423c;max-width:36ch;line-height:1.35}
  .chips{position:absolute;left:64px;bottom:54px;display:flex;gap:10px;flex-wrap:wrap}
  .chip{padding:11px 20px;border-radius:999px;background:#fff;border:1.5px solid #cfc7b8;font-weight:650;font-size:19px;color:#33423c}
  .chip.uno{background:#0e4a42;border-color:#0e4a42;color:#fff}
  .buscador{position:absolute;right:64px;bottom:54px;width:420px;height:64px;border-radius:18px;background:#fff;border:1.5px solid #cfc7b8;box-shadow:0 18px 40px -22px rgba(22,33,29,.45);display:flex;align-items:center;gap:12px;padding:0 10px 0 20px}
  .buscador span{flex:1;font-size:21px;color:#5f6d66}
  .buscador b{background:#c4471f;color:#fff;border-radius:12px;height:46px;padding:0 22px;display:grid;place-items:center;font-size:19px}
</style></head><body>
  <div class="marca">
    <div class="icono"></div>
    <div class="wordmark">Latino<span>YP</span><small>.com</small></div>
  </div>
  <h1>¿Qué necesitas <em>hoy</em>?</h1>
  <p class="sub"><strong style="display:block;font-family:'Fraunces',Georgia,serif;font-style:italic;font-weight:560;font-size:30px;color:#0e4a42;margin-bottom:6px;">De latinos para latinos en EE. UU.</strong>Negocios cerca de ti en Estados Unidos. Busca por ZIP Code y contacta sin registrarte.</p>
  <div class="chips">
    <div class="chip uno">Se habla español</div>
    <div class="chip">Abierto 24/7</div>
    <div class="chip">A domicilio</div>
  </div>
  <div class="buscador"><span>Tacos, plomero, taller…</span><b>Buscar</b></div>
</body></html>`;

function capturar(html, salida, ancho, alto, transparente = true) {
  const archivoHtml = join(TMP, `${salida.replace(/[^\w-]/g, '_')}.html`);
  writeFileSync(archivoHtml, html, 'utf8');
  const rutaSalida = join(MARCA, salida);
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${join(TMP, 'perfil')}`,
    `--window-size=${ancho},${alto}`,
    '--force-device-scale-factor=1',
    '--virtual-time-budget=4000',
    ...(transparente ? ['--default-background-color=00000000'] : []),
    `--screenshot=${rutaSalida}`,
    pathToFileURL(archivoHtml).href,
  ];
  execFileSync(navegador, args, { stdio: 'ignore', timeout: 60000 });
  console.log(`ok ${salida} (${ancho}×${alto})`);
}

writeFileSync(join(PUBLIC, 'favicon.svg'), favicon, 'utf8');
console.log('ok favicon.svg');

capturar(iconoHtml(512), 'isotipo-512.png', 512, 512);
capturar(iconoHtml(180), 'isotipo-180.png', 180, 180);
capturar(iconoHtml(32), 'isotipo-32.png', 32, 32);
capturar(ogHtml, 'og.png', 1200, 630, false);
