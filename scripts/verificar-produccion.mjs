/**
 * Verificación de producción después de CADA push (lecciones 2026-12-28: Helpsi y enautobus).
 * Comprueba el HTML real del dominio: GTM, indexación, Stripe activo, noindex en
 * rutas privadas, sin GTM en /entrar, cabeceras de seguridad y endpoints base.
 *
 * Uso: npm run verify:prod
 * Opcional: SITE_URL=https://... GTM_ID=GTM-... VERIFY_PATHS="/,/apoya/" node scripts/verificar-produccion.mjs
 */
const BASE = (process.env.SITE_URL || 'https://latinoyp.com').replace(/\/+$/, '');
const GTM = process.env.GTM_ID || 'GTM-P443GR8Z';
const PATHS = (process.env.VERIFY_PATHS || '/,/para-negocios/,/servicios/,/apoya/,/crear-ficha/,/buscar/')
  .split(',')
  .map((p) => p.trim())
  .filter(Boolean);

let fail = false;
const ok = (cond, label, detalle = '') => {
  console.log(`${cond ? 'OK  ' : 'FAIL'} ${label}${detalle ? ` · ${detalle}` : ''}`);
  if (!cond) fail = true;
};

const cacheBust = (path) => `${BASE}${path}${path.includes('?') ? '&' : '?'}verify=${Date.now()}`;

async function get(path) {
  const res = await fetch(cacheBust(path), {
    redirect: 'manual',
    headers: { 'cache-control': 'no-cache' },
  });
  const html = await res.text().catch(() => '');
  return { res, html };
}

// 1) Páginas públicas: 200, GTM y meta robots index,follow.
for (const path of PATHS) {
  try {
    const { res, html } = await get(path);
    const gtm = html.includes(`googletagmanager.com/gtm.js?id=${GTM}`) || html.includes(GTM);
    const robots = (html.match(/<meta name="robots" content="([^"]+)"/i) || [])[1] || '(sin meta robots)';
    const cache = res.headers.get('cf-cache-status') || '-';
    ok(
      res.status === 200 && gtm && robots.toLowerCase() === 'index, follow',
      `pública ${path}`,
      `status=${res.status} gtm=${gtm} robots="${robots}" cf-cache=${cache}`
    );
  } catch (err) {
    ok(false, `pública ${path}`, `error=${err instanceof Error ? err.message : 'error'}`);
  }
}

// 2) Stripe activo (si falta STRIPE_SECRET_KEY la UI vuelve a «Muy pronto»).
const pagosProduccion = [
  ['/para-negocios/', (html) => html.includes('/api/stripe/checkout?plan=propina&monto=1000') && html.includes('$79 USD/mes')],
  ['/apoya/', (html) => html.includes('plan=propina') && html.includes('monto=1000') && html.includes('monto=5000') && html.includes('Apoyar con $10 USD/mes')],
];
for (const [path, revisarPago] of pagosProduccion) {
  try {
    const { res, html } = await get(path);
    const activo = revisarPago(html) && !html.includes('Muy pronto');
    ok(res.status === 200 && activo, `Stripe activo en ${path}`, `status=${res.status}`);
  } catch (err) {
    ok(false, `Stripe activo en ${path}`, `error=${err instanceof Error ? err.message : 'error'}`);
  }
}


// 2b) Servicios (/servicios/): página pública con precios publicados y sin MXN.
try {
  const { res, html } = await get('/servicios/');
  ok(
    res.status === 200 && html.includes('$397') && html.includes('$897') && html.includes('$1,197') && html.includes('$49 USD/mes') && !html.includes('MXN') && !html.includes('81 3573 0084') && !html.includes('tuwebeconomica.com') && html.includes('wa.me/528135730084') && html.includes('data-wa-cta') && !html.includes('form-servicios'),
    'página /servicios/ con precios y formulario',
    `status=${res.status}`
  );
} catch (err) {
  ok(false, 'página /servicios/ con precios y formulario', `error=${err instanceof Error ? err.message : 'error'}`);
}

// 3) Rutas privadas: sin sesión deben redirigir a /entrar.
for (const path of ['/admin', '/mi-negocio']) {
  try {
    const res = await fetch(cacheBust(path), { redirect: 'manual', headers: { 'cache-control': 'no-cache' } });
    const loc = res.headers.get('location') || '';
    ok(res.status === 303 && loc.startsWith('/entrar?next='), `privada ${path}`, `status=${res.status} location=${loc}`);
  } catch (err) {
    ok(false, `privada ${path}`, `error=${err instanceof Error ? err.message : 'error'}`);
  }
}

// 4) /entrar: noindex, sin GTM/GA (no expone tokens) y sin caché.
try {
  const { res, html } = await get('/entrar');
  const robots = (html.match(/<meta name="robots" content="([^"]+)"/i) || [])[1] || '';
  const cache = res.headers.get('cache-control') || '';
  ok(
    res.status === 200 && robots.toLowerCase() === 'noindex, nofollow' && !html.includes(GTM) && cache.includes('no-store'),
    '/entrar privado y sin GTM',
    `status=${res.status} robots="${robots}" cache="${cache}"`
  );
} catch (err) {
  ok(false, '/entrar privado y sin GTM', `error=${err instanceof Error ? err.message : 'error'}`);
}

// 5) Cabeceras de seguridad en la portada.
try {
  const { res } = await get('/');
  const h = res.headers;
  ok(
    String(h.get('strict-transport-security') || '').includes('max-age=') &&
      String(h.get('content-security-policy') || '').includes("frame-ancestors 'none'") &&
      h.get('x-frame-options') === 'DENY' &&
      h.get('x-content-type-options') === 'nosniff',
    'cabeceras de seguridad',
    `hsts=${Boolean(h.get('strict-transport-security'))} csp=${Boolean(h.get('content-security-policy'))} xfo=${h.get('x-frame-options')}`
  );
} catch (err) {
  ok(false, 'cabeceras de seguridad', `error=${err instanceof Error ? err.message : 'error'}`);
}

// 5b) Tracker first-party del hub interno: presente en portada, ausente en /entrar.
try {
  const { res, html } = await get('/');
  ok(res.status === 200 && html.includes('__tweTrackerLoaded') && html.includes('/api/track'), 'tracker del hub en portada');
} catch (err) {
  ok(false, 'tracker del hub en portada', `error=${err instanceof Error ? err.message : 'error'}`);
}
try {
  const { res, html } = await get('/entrar');
  ok(res.status === 200 && !html.includes('__tweTrackerLoaded'), '/entrar sin tracker del hub');
} catch (err) {
  ok(false, '/entrar sin tracker del hub', `error=${err instanceof Error ? err.message : 'error'}`);
}

// 6) Salud y atajo de desarrollo apagado en producción.
try {
  const salud = await fetch(cacheBust('/api/salud'), { headers: { 'cache-control': 'no-cache' } });
  const datos = await salud.json().catch(() => ({}));
  ok(salud.status === 200 && datos.ok === true, '/api/salud', `status=${salud.status}`);
} catch (err) {
  ok(false, '/api/salud', `error=${err instanceof Error ? err.message : 'error'}`);
}
try {
  const dev = await fetch(`${BASE}/api/dev/demo`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: '',
  });
  ok(dev.status === 404, '/api/dev/demo apagado en producción', `status=${dev.status}`);
} catch (err) {
  ok(false, '/api/dev/demo apagado en producción', `error=${err instanceof Error ? err.message : 'error'}`);
}

if (fail) {
  console.error('\nVerificación de producción: HAY FALLAS.');
  process.exit(1);
}
console.log('\nVerificación de producción: todo OK.');
