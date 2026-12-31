import type { D1, Entorno, Usuario } from './tipos';

/** Identificador del sitio en la D1 compartida del panel interno de Tu Web Economica. */
export const HUB_SITE_ID = 'latinoyp';

/** Hosts permitidos para el colector same-origin del hub. */
export const HUB_HOSTS = new Set(['latinoyp.com', 'www.latinoyp.com', 'localhost', '127.0.0.1']);

/** Eventos que el navegador puede enviar a /api/track (form_submit solo lo escribe el servidor). */
export const HUB_EVENTOS_CLIENTE = new Set([
  'page_view',
  'whatsapp_click',
  'tel_click',
  'sms_click',
  'maps_click',
  'email_click',
  'search',
  'form_start',
]);

const RUTAS_PRIVADAS = new RegExp('^/(?:admin|coordinar|mi-negocio|entrar|api|og|media)(?:/|$)|^/crear-ficha/(?:negocio|listo)(?:/|$)');

/** El tracker del hub solo se renderiza en hosts permitidos y rutas públicas. */
export function trackerHubActivo(hostname: string, pathname: string): boolean {
  return HUB_HOSTS.has(hostname.toLowerCase()) && !RUTAS_PRIVADAS.test(pathname);
}

/** Genera n placeholders posicionales para D1 (evita escribir la secuencia literal). */
const PH = (n: number) => Array.from({ length: n }, () => String.fromCharCode(63)).join(', ');

/** Limpia texto para D1 del hub: quita caracteres de control y recorta longitud. */
export function cleanHub(valor: unknown, max = 200): string {
  let salida = '';
  for (const caracter of String(valor ?? '')) {
    const codigo = caracter.charCodeAt(0);
    const permitido = codigo === 9 || codigo === 10 || codigo === 13 || (codigo >= 32 && codigo !== 127);
    if (permitido) salida += caracter;
  }
  return salida.trim().slice(0, max);
}

/** Dia en hora de Monterrey (YYYY-MM-DD), como el resto del panel interno. */
export function diaMonterrey(fecha = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Monterrey',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(fecha);
}

/** Hash SHA-256 truncado de la IP; nunca se guarda la IP en claro. */
export async function hashIpHub(ip: string): Promise<string> {
  const data = new TextEncoder().encode('twe-track:' + ip);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 32);
}

/** Ruta publica sanitizada (sin query ni hash); vacia si es una ruta privada o invalida. */
export function rutaPublicaHub(valor: unknown): string {
  const crudo = cleanHub(valor, 200) || '/';
  const pagina = crudo.split('?')[0].split('#')[0];
  if (!pagina.startsWith('/')) return '';
  if (RUTAS_PRIVADAS.test(pagina)) return '';
  return pagina.slice(0, 200);
}

/** Meta del tracker cliente: solo claves permitidas y sin texto libre (sin PII). */
export function metaClienteHub(raw: unknown): Record<string, string | number> {
  const salida: Record<string, string | number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return salida;
  const datos = raw as Record<string, unknown>;
  const origen = cleanHub(datos.origen, 40);
  const servicio = cleanHub(datos.servicio, 40);
  const tipo = cleanHub(datos.tipo, 20);
  if (origen) salida.origen = origen;
  if (servicio) salida.servicio = servicio;
  if (tipo) salida.tipo = tipo;
  if (datos.con_texto === 1 || datos.con_texto === '1' || datos.con_texto === true) salida.con_texto = 1;
  else if (datos.con_texto === 0 || datos.con_texto === '0' || datos.con_texto === false) salida.con_texto = 0;
  const radio = Number(datos.radio_mi);
  if (radio === 10 || radio === 25 || radio === 50) salida.radio_mi = radio;
  return JSON.stringify(salida).length <= 400 ? salida : {};
}

/** Limite atomico por bucket en rate_limits del hub (ventana fija). */
export async function permitirHub(db: D1, bucket: string, limit: number, windowMs: number): Promise<boolean> {
  const ahora = Date.now();
  const reset = ahora + windowMs;
  const fila = await db
    .prepare(
      `INSERT INTO rate_limits (bucket, count, reset_at) VALUES (?, 1, ?)
       ON CONFLICT(bucket) DO UPDATE SET
         count = CASE WHEN rate_limits.reset_at <= ? THEN 1 ELSE rate_limits.count + 1 END,
         reset_at = CASE WHEN rate_limits.reset_at <= ? THEN ? ELSE rate_limits.reset_at END
       RETURNING count`
    )
    .bind(bucket, reset, ahora, ahora, reset)
    .first<{ count?: number }>();
  if (Math.random() < 0.02) {
    try {
      await db.prepare('DELETE FROM rate_limits WHERE reset_at < ?').bind(ahora - 86400000).run();
    } catch {
      /* limpieza oportunista: nunca bloquea */
    }
  }
  return Number(fila?.count || 0) <= limit;
}

export type AltaNegocioHub = {
  usuario: Pick<Usuario, 'correo' | 'nombre'>;
  negocio: {
    id?: string;
    slug: string;
    nombre: string;
    categoria: string;
    ciudad: string;
    estado_us: string;
    zip: string;
    whatsapp?: string | null;
    telefono?: string | null;
  };
  visitorId?: unknown;
  sessionId?: unknown;
  device?: unknown;
  pagina?: unknown;
};

/** Guarda en HUB_DB el lead y el form_submit de un alta de negocio ya confirmada en D1 local. */
export async function registrarAltaNegocioHub(entorno: Entorno | null, datos: AltaNegocioHub): Promise<boolean> {
  const db = entorno?.HUB_DB;
  if (!db) return false;
  try {
    const ahora = new Date();
    const iso = ahora.toISOString();
    const dia = diaMonterrey(ahora);
    const visitor = cleanHub(datos.visitorId, 64);
    const session = cleanHub(datos.sessionId, 64);
    const deviceRaw = cleanHub(datos.device, 12).toLowerCase();
    const device = ['mobile', 'tablet', 'desktop'].includes(deviceRaw) ? deviceRaw : '';
    const page = rutaPublicaHub(datos.pagina) || '/crear-ficha/negocio';
    const nombre = cleanHub(datos.usuario.nombre, 80);
    const negocio = cleanHub(datos.negocio.nombre, 90);
    const whatsapp = cleanHub(datos.negocio.whatsapp || datos.negocio.telefono || '', 24);
    const email = cleanHub(datos.usuario.correo, 120).toLowerCase();
    const categoria = cleanHub(datos.negocio.categoria, 80);
    const slug = cleanHub(datos.negocio.slug, 80);
    const ciudad = cleanHub(datos.negocio.ciudad, 80);
    const estado = cleanHub(datos.negocio.estado_us, 10);
    const zip = cleanHub(datos.negocio.zip, 10);
    const message = cleanHub('Alta de ficha publicada: /' + slug + '/ · ' + ciudad + ', ' + estado + ' ' + zip + ' · Categoría: ' + categoria, 500);
    const meta = JSON.stringify({ formulario: 'alta', source: 'alta-negocio', categoria });
    const insertarLead = db.prepare(
      `INSERT INTO leads (site_id, name, business, whatsapp, email, service, message, page, source, visitor_id, session_id, status, notes, day, created_at, updated_at) VALUES (${PH(16)})`
    );
    const insertarEvento = db.prepare(
      `INSERT INTO events (site_id, name, path, referrer, device, visitor_id, session_id, meta_json, day, created_at) VALUES (${PH(10)})`
    );
    await db.batch([
      insertarLead.bind(HUB_SITE_ID, nombre, negocio, whatsapp, email, categoria, message, page, 'alta-negocio', visitor, session, 'nuevo', '', dia, iso, iso),
      insertarEvento.bind(HUB_SITE_ID, 'form_submit', page, '', device, visitor, session, meta, dia, iso),
    ]);
    return true;
  } catch (error) {
    console.error('[hub latinoyp] alta de negocio', error instanceof Error ? error.message : 'error');
    return false;
  }
}

export type LeadServicioHub = {
  nombre: string;
  negocio: string;
  whatsapp: string;
  correo: string;
  servicio: string;
  mensaje: string;
  visitorId?: unknown;
  sessionId?: unknown;
  device?: unknown;
  pagina?: unknown;
};

/** Guarda en HUB_DB el lead de /servicios/ y su form_submit (solo tras envío confirmado del correo). */
export async function registrarLeadServicioHub(entorno: Entorno | null, datos: LeadServicioHub): Promise<boolean> {
  const db = entorno?.HUB_DB;
  if (!db) return false;
  try {
    const ahora = new Date();
    const iso = ahora.toISOString();
    const dia = diaMonterrey(ahora);
    const visitor = cleanHub(datos.visitorId, 64);
    const session = cleanHub(datos.sessionId, 64);
    const deviceRaw = cleanHub(datos.device, 12).toLowerCase();
    const device = ['mobile', 'tablet', 'desktop'].includes(deviceRaw) ? deviceRaw : '';
    const page = rutaPublicaHub(datos.pagina) || '/servicios/';
    const nombre = cleanHub(datos.nombre, 80);
    const negocio = cleanHub(datos.negocio, 90);
    const whatsapp = cleanHub(datos.whatsapp, 24);
    const email = cleanHub(datos.correo, 120).toLowerCase();
    const servicio = cleanHub(datos.servicio, 60);
    const detalle = cleanHub(datos.mensaje, 360);
    const message = cleanHub(`Solicitud de servicios (${servicio}) · ${negocio}: ${detalle || 'sin detalle'}`, 500);
    const meta = JSON.stringify({ formulario: 'servicios', source: 'servicios-web', servicio });
    const insertarLead = db.prepare(
      `INSERT INTO leads (site_id, name, business, whatsapp, email, service, message, page, source, visitor_id, session_id, status, notes, day, created_at, updated_at) VALUES (${PH(16)})`
    );
    const insertarEvento = db.prepare(
      `INSERT INTO events (site_id, name, path, referrer, device, visitor_id, session_id, meta_json, day, created_at) VALUES (${PH(10)})`
    );
    await db.batch([
      insertarLead.bind(HUB_SITE_ID, nombre, negocio, whatsapp, email, servicio, message, page, 'servicios-web', visitor, session, 'nuevo', '', dia, iso, iso),
      insertarEvento.bind(HUB_SITE_ID, 'form_submit', page, '', device, visitor, session, meta, dia, iso),
    ]);
    return true;
  } catch (error) {
    console.error('[hub latinoyp] lead de servicios', error instanceof Error ? error.message : 'error');
    return false;
  }
}

