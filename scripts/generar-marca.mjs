/**
 * Genera los activos de marca de LatinoYP.com con Chrome/Edge en modo headless:
 *   public/favicon.svg
 *   public/marca/isotipo-32.png, isotipo-180.png, isotipo-512.png
 *   public/marca/og.png (1200×630)
 *
 * Usa la dirección vigente: crema/espresso/magenta, Bricolage Grotesque en la
 * marca y Figtree en el resto.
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

const PIN = `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M32 9C21.5 9 13 17.1 13 27.1 13 39.6 32 56 32 56s19-16.4 19-28.9C51 17.1 42.5 9 32 9Z" fill="#E22E6D"/><circle cx="32" cy="26.6" r="7.2" fill="#FBF4EA"/></svg>`;
const PIN_URI =
  'url("data:image/svg+xml,' +
  PIN.replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E') +
  '")';

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#1d1720"/>${PIN.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>\n`;

// Chrome headless impone un ancho mínimo de ventana; por eso el icono se dibuja
// con tamaño fijo en píxeles en la esquina superior izquierda.
const iconoHtml = (size) => `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;padding:0;background:transparent;overflow:hidden}
  .fondo{width:${size}px;height:${size}px;border-radius:${Math.round(size * 0.23)}px;background:${PIN_URI} center/${Math.round(size * 0.72)}px no-repeat, radial-gradient(120% 120% at 20% 12%, #30222f 0%, #1d1720 58%, #120e15 100%);overflow:hidden}
</style></head><body><div class="fondo"></div></body></html>`;

const bricolage = pathToFileURL(join(PUBLIC, 'fuentes', 'bricolage.woff2')).href;
const figtree = pathToFileURL(join(PUBLIC, 'fuentes', 'figtree.woff2')).href;

const ogHtml = `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
  @font-face{font-family:'Bricolage';src:url('${bricolage}') format('woff2');font-weight:400 800;font-display:block}
  @font-face{font-family:'Figtree';src:url('${figtree}') format('woff2');font-weight:400 800;font-display:block}
  *{box-sizing:border-box;margin:0;padding:0}
  body{width:1200px;height:630px;overflow:hidden;font-family:'Figtree',sans-serif;color:#1d1720;
    background:radial-gradient(42rem 26rem at 96% -8%, rgba(226,46,109,.14), transparent 62%),radial-gradient(32rem 22rem at -4% 105%, rgba(196,29,86,.08), transparent 60%),#fbf4ea;padding:52px 64px;position:relative}
  .marca{display:flex;align-items:center;gap:16px}
  .icono{width:66px;height:66px;border-radius:17px;background:${PIN_URI} center/70% no-repeat, radial-gradient(120% 120% at 20% 12%, #30222f 0%, #1d1720 58%, #120e15 100%)}
  .wordmark{font-family:'Bricolage',sans-serif;font-weight:800;font-size:48px;letter-spacing:-.05em;line-height:1}
  .wordmark .com{font-weight:700;font-size:.66em;letter-spacing:-.02em;color:#c41d56;margin-left:2px}
  .wordmark .dot{color:#e22e6d}
  .lema{margin-top:10px;font-weight:600;font-size:17px;letter-spacing:.14em;text-transform:uppercase;color:#473a44}
  h1{margin-top:46px;font-family:'Figtree',sans-serif;font-weight:800;font-size:86px;line-height:1.01;letter-spacing:-.045em;max-width:12ch}
  h1 em{font-style:normal;color:#e22e6d}
  .sub{margin-top:20px;font-size:25px;line-height:1.38;color:#473a44;max-width:35ch}
  .chips{position:absolute;left:64px;bottom:52px;display:flex;gap:10px;flex-wrap:wrap}
  .chip{padding:11px 20px;border-radius:999px;background:#fffdf9;border:1.5px solid #e6d6c8;font-weight:600;font-size:18px;color:#473a44}
  .chip.uno{background:#c41d56;border-color:#c41d56;color:#fff}
  .buscador{position:absolute;right:64px;bottom:52px;width:430px;height:64px;border-radius:999px;background:#fffdf9;border:2px solid #1d1720;box-shadow:0 18px 40px -24px rgba(29,23,32,.5);display:flex;align-items:center;gap:10px;padding:0 5px 0 20px}
  .buscador span{flex:1;font-size:20px;color:#74626c}
  .buscador b{background:#c41d56;color:#fff;border-radius:999px;height:50px;padding:0 24px;display:grid;place-items:center;font-size:18px;font-weight:700}
</style></head><body>
  <div class="marca">
    <div class="icono"></div>
    <div>
      <div class="wordmark">LatinoYP<span class="com"><span class="dot">.</span>com</span></div>
      <p class="lema">De latinos para latinos en EE. UU.</p>
    </div>
  </div>
  <h1>¿Qué necesitas <em>hoy</em>?</h1>
  <p class="sub">Negocios latinos cerca de ti en Estados Unidos. Busca por ZIP Code y contacta sin registrarte.</p>
  <div class="chips">
    <div class="chip uno">Restaurante / comida</div>
    <div class="chip">Taller / Autos</div>
    <div class="chip">Previa cita</div>
  </div>
  <div class="buscador"><span>Busca tacos, plomero, taller…</span><b>Buscar</b></div>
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

const isotipoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 64 64" role="img" aria-label="LatinoYP.com"><rect width="64" height="64" rx="15" fill="#1d1720"/>${PIN.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>\n`;
const simboloSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 64 64" role="img" aria-label="LatinoYP.com">${PIN.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>\n`;

const simboloHtml = (size) => `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;padding:0;background:transparent;overflow:hidden}
  .pin{width:${size}px;height:${size}px;background:${PIN_URI} center/contain no-repeat}
</style></head><body><div class="pin"></div></body></html>`;

const logoHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face{font-family:'Bricolage';src:url('${bricolage}') format('woff2');font-weight:400 800;font-display:block}
  html,body{margin:0;padding:0;background:transparent;overflow:hidden}
  .logo{display:flex;align-items:center;gap:18px;width:640px;height:140px;padding:18px 24px;box-sizing:border-box}
  .icono{width:92px;height:92px;border-radius:24px;background:${PIN_URI} center/72% no-repeat, radial-gradient(120% 120% at 20% 12%, #30222f 0%, #1d1720 58%, #120e15 100%);flex:none}
  .wordmark{font-family:'Bricolage',sans-serif;font-weight:800;font-size:62px;letter-spacing:-.05em;line-height:1;color:#1d1720;white-space:nowrap}
  .wordmark .com{font-weight:700;font-size:.66em;letter-spacing:-.02em;color:#c41d56;margin-left:2px}
  .wordmark .dot{color:#e22e6d}
</style></head><body><div class="logo"><div class="icono"></div><div class="wordmark">LatinoYP<span class="com"><span class="dot">.</span>com</span></div></div></body></html>`;

writeFileSync(join(PUBLIC, 'marca', 'isotipo.svg'), isotipoSvg, 'utf8');
writeFileSync(join(PUBLIC, 'marca', 'isotipo-simbolo.svg'), simboloSvg, 'utf8');
console.log('ok isotipo.svg');
console.log('ok isotipo-simbolo.svg');

writeFileSync(join(PUBLIC, 'favicon.svg'), favicon, 'utf8');
console.log('ok favicon.svg');

capturar(iconoHtml(1024), 'isotipo-1024.png', 1024, 1024);
capturar(iconoHtml(512), 'isotipo-512.png', 512, 512);
capturar(iconoHtml(300), 'isotipo-300.png', 300, 300);
capturar(iconoHtml(200), 'isotipo-200.png', 200, 200);
capturar(iconoHtml(180), 'isotipo-180.png', 180, 180);
capturar(iconoHtml(32), 'isotipo-32.png', 32, 32);
capturar(simboloHtml(512), 'isotipo-simbolo-512.png', 512, 512);
capturar(logoHtml, 'logotipo.png', 640, 140, true);
capturar(ogHtml, 'og.png', 1200, 630, false);
