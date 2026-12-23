import { contarEnlaces } from './antispam';
import { escaparLike, expresionFts, gruposBusqueda, normalizarBusqueda } from './busqueda';
import { diaEnZona, distanciaMi } from './geo';
import { DIAS, parsearHorario, type Horario } from './horario';
import {
  bandera,
  texto,
} from './http';
import {
  correoValido,
  slugify,
  telefonoE164,
} from './seguridad';
import type { Categoria, D1, Negocio, Ubicacion, Zip } from './tipos';

export type NegocioTarjeta = Negocio & { distancia_mi: number | null };

export type DatosNegocio = {
  nombre: string;
  categoria_id: string;
  descripcion: string;
  sobre: string | null;
  telefono: string;
  whatsapp: string;
  correo_publico: string | null;
  sitio_web: string | null;
  facebook: string | null;
  instagram: string | null;
  direccion: string | null;
  ciudad: string;
  estado_us: string;
  zip: string;
  lat: number;
  lon: number;
  zona_horaria: string;
  precio_desde: number | null;
  habla_espanol: number;
  abierto_24h: number;
  a_domicilio: number;
  cita_previa: number;
  horario: string | null;
};

const CAMPOS = `n.*, c.nombre AS categoria_nombre`;
const JOIN = `FROM negocios n JOIN categorias c ON c.id = n.categoria_id`;

const RESERVADOS = new Set([
  'buscar', 'categoria', 'negocio', 'negocios', 'crear-ficha', 'entrar', 'salir', 'mi-negocio',
  'favoritos', 'admin', 'api', 'media', 'terminos', 'aviso-de-privacidad', 'politica-de-reembolsos',
  'para-negocios', 'apoya', 'sitemap.xml', 'robots.txt', '404', 'inicio', 'assets', 'fuentes', 'marca',
]);

export const ESTADOS_US: Record<string, string> = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado',
  CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia',
  HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky',
  LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota',
  MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire',
  NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota',
  OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island',
  SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont',
  VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
  PR: 'Puerto Rico',
};

/* ------------------------------------------------------------------ */
/* Catálogo y lectura                                                  */
/* ------------------------------------------------------------------ */

const NOMBRES_CATEGORIA: Record<string, string> = {
  'comida-antojitos': 'Restaurante / comida',
  'talleres-mecanica': 'Taller / Autos',
};

/** Compatibilidad temporal: true cuando la migración 0003 (cita_previa) ya está aplicada. */
async function tieneColumnaCita(db: D1): Promise<boolean> {
  try {
    const res = await db.prepare('PRAGMA table_info(negocios)').all<{ name: string }>();
    return res.results.some((c) => c.name === 'cita_previa');
  } catch {
    return false;
  }
}

export async function listarCategorias(db: D1) {
  const res = await db
    .prepare('SELECT id, nombre, descripcion, icono, orden, activa FROM categorias WHERE activa = 1 ORDER BY orden, nombre')
    .all<Categoria>();
  return res.results.map((c) => ({ ...c, nombre: NOMBRES_CATEGORIA[c.id] || c.nombre }));
}

export async function obtenerCategoria(db: D1, id: string) {
  const fila = await db
    .prepare('SELECT id, nombre, descripcion, icono, orden, activa FROM categorias WHERE id = ? AND activa = 1')
    .bind(id)
    .first<Categoria>();
  return fila ? { ...fila, nombre: NOMBRES_CATEGORIA[fila.id] || fila.nombre } : null;
}

export async function obtenerNegocioPorSlug(db: D1, slug: string) {
  return db.prepare(`SELECT ${CAMPOS} ${JOIN} WHERE n.slug = ?`).bind(slug).first<Negocio>();
}

export async function obtenerNegocioPorId(db: D1, id: string) {
  return db.prepare(`SELECT ${CAMPOS} ${JOIN} WHERE n.id = ?`).bind(id).first<Negocio>();
}

export async function negocioDePropietario(db: D1, id: string, propietarioId: string) {
  return db
    .prepare(`SELECT ${CAMPOS} ${JOIN} WHERE n.id = ? AND n.propietario_id = ?`)
    .bind(id, propietarioId)
    .first<Negocio>();
}

export async function negociosDePropietario(db: D1, propietarioId: string) {
  const res = await db
    .prepare(`SELECT ${CAMPOS} ${JOIN} WHERE n.propietario_id = ? ORDER BY n.creado DESC`)
    .bind(propietarioId)
    .all<Negocio>();
  return res.results;
}

export async function contarNegociosActivos(db: D1) {
  const fila = await db
    .prepare("SELECT COUNT(*) AS total FROM negocios WHERE estado = 'activo'")
    .first<{ total: number }>();
  return fila?.total || 0;
}

/** Cuántas fichas activas tiene cada categoría (para /categorias). */
export async function conteosPorCategoria(db: D1) {
  const res = await db
    .prepare("SELECT categoria_id, COUNT(*) AS total FROM negocios WHERE estado = 'activo' GROUP BY categoria_id")
    .all<{ categoria_id: string; total: number }>();
  const mapa: Record<string, number> = {};
  for (const r of res.results) mapa[r.categoria_id] = r.total;
  return mapa;
}

/* ------------------------------------------------------------------ */
/* Búsqueda y listados                                                 */
/* ------------------------------------------------------------------ */

export type FiltrosBusqueda = {
  q?: string;
  categoria?: string | null;
  espanol?: boolean;
  veinticuatro?: boolean;
  domicilio?: boolean;
  cita?: boolean;
  radioMi?: number | null;
  ubi?: Ubicacion | null;
  pagina?: number;
  porPagina?: number;
  /** 'cercania' ordena por distancia (requiere ubi); 'recientes' por fecha; 'relevancia' por reseñas. */
  orden?: 'cercania' | 'recientes' | 'relevancia' | 'hibrido';
  maximo?: number;
};

export type ResultadoBusqueda = {
  items: NegocioTarjeta[];
  total: number;
  pagina: number;
  paginas: number;
  porPagina: number;
};

function ordenar(items: NegocioTarjeta[], orden: FiltrosBusqueda['orden']) {
  const porNombre = (a: NegocioTarjeta, b: NegocioTarjeta) => a.nombre.localeCompare(b.nombre, 'es');
  if (orden === 'cercania') {
    items.sort(
      (a, b) =>
        (a.distancia_mi ?? Infinity) - (b.distancia_mi ?? Infinity) ||
        b.resenas_promedio - a.resenas_promedio ||
        porNombre(a, b)
    );
  } else if (orden === 'recientes') {
    items.sort((a, b) => b.creado.localeCompare(a.creado) || porNombre(a, b));
  } else if (orden === 'hibrido') {
    const ahora = new Date().toISOString();
    const esDest = (n: NegocioTarjeta) => (!!n.destacado_hasta && n.destacado_hasta > ahora ? 1 : 0);
    items.sort((a, b) => esDest(b) - esDest(a) || b.creado.localeCompare(a.creado) || porNombre(a, b));
  } else {
    items.sort(
      (a, b) =>
        b.resenas_promedio - a.resenas_promedio ||
        b.resenas_conteo - a.resenas_conteo ||
        b.creado.localeCompare(a.creado) ||
        porNombre(a, b)
    );
  }
  return items;
}

export async function buscarNegocios(db: D1, filtros: FiltrosBusqueda): Promise<ResultadoBusqueda> {
  const ubi = filtros.ubi || null;
  const porPagina = Math.min(24, Math.max(1, filtros.pagina ? filtros.porPagina || 12 : filtros.porPagina || 12));
  const pagina = Math.max(1, Math.floor(filtros.pagina || 1));
  const maximo = filtros.maximo || 400;

  const where: string[] = ["n.estado = 'activo'"];
  const binds: unknown[] = [];

  if (filtros.categoria) {
    where.push('n.categoria_id = ?');
    binds.push(filtros.categoria);
  }
  if (filtros.espanol) where.push('n.habla_espanol = 1');
  if (filtros.veinticuatro) where.push('n.abierto_24h = 1');
  if (filtros.domicilio) where.push('n.a_domicilio = 1');
  if (filtros.cita) {
    if (!(await tieneColumnaCita(db))) {
      return { items: [], total: 0, pagina: 1, paginas: 1, porPagina };
    }
    where.push('n.cita_previa = 1');
  }

  const q = (filtros.q || '').trim().slice(0, 80);
  if (q) {
    const grupos = gruposBusqueda(q);
    const expr = expresionFts(grupos);
    if (expr) {
      where.push('n.id IN (SELECT negocio_id FROM negocios_fts WHERE negocios_fts MATCH ?)');
      binds.push(expr);
    } else {
      const like = `%${escaparLike(normalizarBusqueda(q))}%`;
      where.push(
        "(lower(n.nombre) LIKE ? ESCAPE '\\' OR lower(n.descripcion) LIKE ? ESCAPE '\\' OR lower(n.ciudad) LIKE ? ESCAPE '\\' OR n.categoria_id LIKE ? ESCAPE '\\')"
      );
      binds.push(like, like, like, like);
    }
  }

  const res = await db
    .prepare(`SELECT ${CAMPOS} ${JOIN} WHERE ${where.join(' AND ')} ORDER BY n.creado DESC LIMIT ?`)
    .bind(...binds, maximo)
    .all<Negocio>();

  let items: NegocioTarjeta[] = res.results.map((n) => ({
    ...n,
    distancia_mi: ubi ? distanciaMi(ubi.lat, ubi.lon, n.lat, n.lon) : null,
  }));

  if (ubi && filtros.radioMi && filtros.radioMi > 0) {
    items = items.filter((n) => (n.distancia_mi ?? Infinity) <= filtros.radioMi!);
  }

  const ordenEfectivo: FiltrosBusqueda['orden'] = filtros.orden || (ubi ? 'hibrido' : 'relevancia');
  ordenar(items, ordenEfectivo);

  const total = items.length;
  const paginas = Math.max(1, Math.ceil(total / porPagina));
  const paginaReal = Math.min(pagina, paginas);
  const inicio = (paginaReal - 1) * porPagina;

  return {
    items: items.slice(inicio, inicio + porPagina),
    total,
    pagina: paginaReal,
    paginas,
    porPagina,
  };
}

/**
 * Destacados activos para la zona del visitante: su ZIP exacto, su ciudad o su
 * prefijo ZIP de 3 dígitos (área metropolitana). Si hay más que el límite, se
 * rota el bloque una vez al día para repartir impresiones.
 */
export async function destacadosDeZona(
  db: D1,
  ubi: Ubicacion | null,
  limite = 6
): Promise<NegocioTarjeta[]> {
  const ahora = new Date().toISOString();

  if (!ubi) {
    const res = await db
      .prepare(
        `SELECT ${CAMPOS} ${JOIN}
          WHERE n.estado = 'activo' AND n.destacado_hasta IS NOT NULL AND n.destacado_hasta > ?
          ORDER BY n.creado DESC LIMIT ?`
      )
      .bind(ahora, limite)
      .all<Negocio>();
    return res.results.map((n) => ({ ...n, distancia_mi: null }));
  }

  const prefijo = ubi.zip.slice(0, 3);
  const res = await db
    .prepare(
      `SELECT ${CAMPOS} ${JOIN}
        WHERE n.estado = 'activo' AND n.destacado_hasta IS NOT NULL AND n.destacado_hasta > ?
          AND (n.zip = ? OR (n.ciudad = ? AND n.estado_us = ?) OR substr(n.zip, 1, 3) = ?)
        LIMIT 60`
    )
    .bind(ahora, ubi.zip, ubi.ciudad, ubi.estado_us, prefijo)
    .all<Negocio>();

  const conRank = res.results
    .map((n) => ({
      n,
      rank: n.zip === ubi.zip ? 0 : n.ciudad === ubi.ciudad && n.estado_us === ubi.estado_us ? 1 : 2,
      d: distanciaMi(ubi.lat, ubi.lon, n.lat, n.lon),
    }))
    .sort(
      (a, b) =>
        a.rank - b.rank || a.d - b.d || a.n.nombre.localeCompare(b.n.nombre, 'es')
    );

  const items: NegocioTarjeta[] = conRank.map((x) => ({ ...x.n, distancia_mi: x.d }));
  if (items.length > limite) {
    const dia = Math.floor(Date.now() / 86400000);
    const k = dia % items.length;
    return [...items.slice(k), ...items.slice(0, k)].slice(0, limite);
  }
  return items.slice(0, limite);
}

export type Oportunidad = { consulta: string; veces: number; ultima: string; tendencia: 'sube' | 'baja' | 'igual' };

/** Búsquedas sin resultados agregadas por día en la zona del negocio (ZIP o ciudad) para el panel. */
export async function oportunidadesDeZona(
  db: D1,
  negocio: Pick<Negocio, 'zip' | 'ciudad' | 'estado_us'>,
  dias = 30
): Promise<Oportunidad[]> {
  const hoy = new Date();
  const desde = new Date(hoy.getTime() - (dias - 1) * 86400000).toISOString().slice(0, 10);
  const desdePrev = new Date(hoy.getTime() - (2 * dias - 1) * 86400000).toISOString().slice(0, 10);
  let filas: Array<{ consulta: string; dia: string; conteo: number }> = [];
  try {
    const res = await db
      .prepare(
        "SELECT consulta, dia, conteo FROM busquedas_sin_resultado WHERE (zip = ? OR (ciudad = ? AND estado_us = ?)) AND dia >= ? ORDER BY dia DESC"
      )
      .bind(negocio.zip, negocio.ciudad, negocio.estado_us, desdePrev)
      .all<{ consulta: string; dia: string; conteo: number }>();
    filas = res.results;
  } catch {
    return [];
  }
  const mapa = new Map<string, { actual: number; previo: number; ultima: string }>();
  for (const r of filas) {
    const m = mapa.get(r.consulta) || { actual: 0, previo: 0, ultima: '' };
    if (r.dia >= desde) {
      m.actual += r.conteo;
      if (r.dia > m.ultima) m.ultima = r.dia;
    } else {
      m.previo += r.conteo;
    }
    mapa.set(r.consulta, m);
  }
  return [...mapa.entries()]
    .filter(([, v]) => v.actual > 0)
    .map(([consulta, v]) => ({
      consulta,
      veces: v.actual,
      ultima: v.ultima,
      tendencia: (v.actual > v.previo ? 'sube' : v.actual < v.previo ? 'baja' : 'igual') as Oportunidad['tendencia'],
    }))
    .sort((a, b) => b.veces - a.veces || b.ultima.localeCompare(a.ultima))
    .slice(0, 15);
}

/** Registra una búsqueda de texto sin resultados (agregado anónimo; nunca rompe la página). */
export async function registrarBusquedaSinResultado(
  db: D1,
  consulta: string,
  ubi: Pick<Ubicacion, 'zip' | 'ciudad' | 'estado_us'>
) {
  const texto = consulta.trim().toLowerCase().slice(0, 80);
  if (texto.length < 3) return;
  const dia = new Date().toISOString().slice(0, 10);
  try {
    await db
      .prepare(
        `INSERT INTO busquedas_sin_resultado (consulta, zip, ciudad, estado_us, dia, conteo) VALUES (?, ?, ?, ?, ?, 1)
         ON CONFLICT(consulta, zip, dia) DO UPDATE SET conteo = conteo + 1`
      )
      .bind(texto, ubi.zip, ubi.ciudad, ubi.estado_us, dia)
      .run();
  } catch {
    /* la tabla puede no existir en una base vieja; nunca bloquea la búsqueda */
  }
}

/** Posición del negocio dentro de su zona (ZIP, radio de 10 mi, orden híbrido). */
export async function posicionDeNegocio(
  db: D1,
  negocio: Pick<Negocio, 'id' | 'zip' | 'ciudad' | 'estado_us' | 'lat' | 'lon'>
): Promise<{ puesto: number; total: number }> {
  const ubi: Ubicacion = { zip: negocio.zip, ciudad: negocio.ciudad, estado_us: negocio.estado_us, lat: negocio.lat, lon: negocio.lon, origen: 'zip', porDefecto: false };
  try {
    const res = await buscarNegocios(db, { ubi, radioMi: 10, orden: 'hibrido', porPagina: 24 });
    const idx = res.items.findIndex((x) => x.id === negocio.id);
    return { puesto: idx >= 0 ? idx + 1 : 0, total: res.total };
  } catch {
    return { puesto: 0, total: 0 };
  }
}

/* ------------------------------------------------------------------ */
/* Validación y escritura                                              */
/* ------------------------------------------------------------------ */

const colapsar = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '';

const colapsarLargo = (v: unknown, max: number) =>
  typeof v === 'string'
    ? v.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max)
    : '';

function normalizarUrlSitio(valor: unknown): { ok: boolean; url: string | null } {
  const v = texto(valor, 240);
  if (!v) return { ok: true, url: null };
  const conEsquema = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(conEsquema);
    if (!/^https?:$/.test(u.protocol)) return { ok: false, url: null };
    if (!u.hostname.includes('.') || u.hostname.includes(' ')) return { ok: false, url: null };
    return { ok: true, url: u.href.slice(0, 240) };
  } catch {
    return { ok: false, url: null };
  }
}

function normalizarRed(valor: unknown, red: 'instagram' | 'facebook'): { ok: boolean; url: string | null } {
  const v = texto(valor, 240);
  if (!v) return { ok: true, url: null };
  if (/^https?:\/\//i.test(v) || v.includes('.')) {
    const r = normalizarUrlSitio(v);
    if (!r.url) return r;
    const host = new URL(r.url).hostname.replace(/^www\./, '').toLowerCase();
    const esperado = red === 'instagram' ? 'instagram.com' : 'facebook.com';
    return { ok: host === esperado || host.endsWith(`.${esperado}`), url: r.url };
  }
  const handle = v.replace(/^@/, '');
  if (!/^[A-Za-z0-9._-]{2,60}$/.test(handle)) return { ok: false, url: null };
  return {
    ok: true,
    url: red === 'instagram' ? `https://instagram.com/${handle}` : `https://facebook.com/${handle}`,
  };
}

function normalizarHorarioCuerpo(valor: unknown): string | null {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return null;
  const obj = valor as Record<string, unknown>;
  const salida: Horario = {};
  for (const dia of DIAS) {
    const r = obj[dia];
    if (Array.isArray(r) && r.length === 2) {
      const a = texto(r[0], 5);
      const c = texto(r[1], 5);
      if (/^([01]\d|2[0-3]):[0-5]\d$/.test(a) && /^([01]\d|2[0-3]):[0-5]\d$/.test(c) && a !== c) {
        salida[dia] = [a, c];
      }
    }
  }
  return Object.keys(salida).length ? JSON.stringify(salida) : null;
}

export function validarNegocio(
  cuerpo: Record<string, unknown>,
  categorias: Categoria[],
  zip: Zip | null
): { datos: DatosNegocio | null; errores: Record<string, string> } {
  const errores: Record<string, string> = {};

  const nombre = colapsar(cuerpo.nombre, 90);
  if (nombre.length < 2) errores.nombre = 'Escribe el nombre de tu negocio (mínimo 2 caracteres).';
  else if (contarEnlaces(nombre) > 0) errores.nombre = 'El nombre no puede incluir enlaces.';

  const categoria_id = texto(cuerpo.categoria_id, 40);
  if (!categorias.some((c) => c.id === categoria_id)) errores.categoria_id = 'Elige una categoría.';

  const descripcion = colapsar(cuerpo.descripcion, 400);
  if (descripcion.length < 40) errores.descripcion = 'Describe tu negocio en al menos 40 caracteres.';
  else if (descripcion.length > 280) errores.descripcion = 'La descripción corta admite hasta 280 caracteres.';
  else if (contarEnlaces(descripcion) > 0) errores.descripcion = 'Quita los enlaces de la descripción; usa el campo de sitio web.';

  const sobreCrudo = colapsarLargo(cuerpo.sobre, 1300);
  let sobre: string | null = sobreCrudo || null;
  if (sobre && sobre.length > 1200) errores.sobre = '«Quiénes somos» admite hasta 1200 caracteres.';
  else if (sobre && contarEnlaces(sobre) > 0) errores.sobre = '«Quiénes somos» no puede incluir enlaces.';

  const telefono = telefonoE164(texto(cuerpo.telefono, 30));
  if (!telefono) errores.telefono = 'Escribe un teléfono válido de EE. UU. (10 dígitos).';

  const whatsappCrudo = texto(cuerpo.whatsapp, 30);
  let whatsapp = telefono || '';
  if (whatsappCrudo) {
    const w = telefonoE164(whatsappCrudo);
    if (!w) errores.whatsapp = 'El WhatsApp debe ser un número de EE. UU. válido.';
    else whatsapp = w;
  }

  const correo_publico = texto(cuerpo.correo_publico, 120).toLowerCase() || null;
  if (correo_publico && !correoValido(correo_publico)) errores.correo_publico = 'Revisa el correo público.';

  const sitio = normalizarUrlSitio(cuerpo.sitio_web);
  if (!sitio.ok) errores.sitio_web = 'Escribe una dirección web válida (ej. https://minegocio.com).';
  const instagram = normalizarRed(cuerpo.instagram, 'instagram');
  if (!instagram.ok) errores.instagram = 'Escribe tu usuario o enlace de Instagram.';
  const facebook = normalizarRed(cuerpo.facebook, 'facebook');
  if (!facebook.ok) errores.facebook = 'Escribe tu usuario o enlace de Facebook.';

  const direccion = colapsar(cuerpo.direccion, 130) || null;

  const zipTexto = texto(cuerpo.zip, 10);
  if (!/^\d{5}$/.test(zipTexto)) errores.zip = 'El ZIP Code debe tener 5 dígitos.';
  else if (!zip || zip.zip !== zipTexto) errores.zip = 'No reconocemos ese ZIP Code. Revisa que sea de EE. UU.';

  let precio_desde: number | null = null;
  const precioCrudo = cuerpo.precio_desde;
  if (precioCrudo !== '' && precioCrudo != null) {
    const n = Number(precioCrudo);
    if (!Number.isFinite(n) || n < 0 || n > 1000000) errores.precio_desde = 'Escribe un precio válido en dólares (solo números).';
    else precio_desde = Math.round(n);
  }

  const abierto_24h = bandera(cuerpo.abierto_24h) ? 1 : 0;
  const a_domicilio = bandera(cuerpo.a_domicilio) ? 1 : 0;
  const cita_previa = bandera(cuerpo.cita_previa) ? 1 : 0;
  const habla_espanol = cuerpo.habla_espanol === undefined ? 1 : bandera(cuerpo.habla_espanol) ? 1 : 0;
  const horario = abierto_24h ? null : normalizarHorarioCuerpo(cuerpo.horario);

  if (Object.keys(errores).length || !telefono || !zip) {
    return { datos: null, errores };
  }

  return {
    datos: {
      nombre,
      categoria_id,
      descripcion,
      sobre,
      telefono,
      whatsapp,
      correo_publico,
      sitio_web: sitio.url,
      facebook: facebook.url,
      instagram: instagram.url,
      direccion,
      ciudad: zip.ciudad,
      estado_us: zip.estado_us,
      zip: zip.zip,
      lat: zip.lat,
      lon: zip.lon,
      zona_horaria: zip.zona_horaria,
      precio_desde,
      habla_espanol,
      abierto_24h,
      a_domicilio,
      cita_previa,
      horario,
    },
    errores,
  };
}

export async function slugUnico(db: D1, nombre: string) {
  let base = slugify(nombre) || 'negocio';
  if (base.length < 3) base = `negocio-${base}`.slice(0, 40);
  if (RESERVADOS.has(base)) base = `negocio-${base}`;
  base = base.slice(0, 56).replace(/-+$/g, '');

  for (let i = 1; i <= 30; i += 1) {
    const candidato = i === 1 ? base : `${base}-${i}`;
    const existe = await db.prepare('SELECT 1 AS x FROM negocios WHERE slug = ?').bind(candidato).first();
    if (!existe) return candidato;
  }
  return `${base}-${Math.floor(Math.random() * 9000 + 1000)}`;
}

export async function insertarNegocio(db: D1, propietarioId: string, datos: DatosNegocio) {
  const id = crypto.randomUUID();
  const slug = await slugUnico(db, datos.nombre);
  const ahora = new Date().toISOString();

  const bases = [
    id, slug, propietarioId, datos.categoria_id, datos.nombre, datos.descripcion, datos.sobre,
    datos.telefono, datos.whatsapp, datos.correo_publico, datos.sitio_web, datos.facebook, datos.instagram,
    datos.direccion, datos.ciudad, datos.estado_us, datos.zip, datos.lat, datos.lon, datos.zona_horaria,
    datos.precio_desde, datos.habla_espanol, datos.abierto_24h, datos.a_domicilio,
  ];
  if (await tieneColumnaCita(db)) {
    await db
      .prepare(
        `INSERT INTO negocios (
          id, slug, propietario_id, categoria_id, nombre, descripcion, sobre,
          telefono, whatsapp, correo_publico, sitio_web, facebook, instagram,
          direccion, ciudad, estado_us, zip, lat, lon, zona_horaria,
          precio_desde, habla_espanol, abierto_24h, a_domicilio, cita_previa, horario,
          fotos, estado, creado, actualizado
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(...bases, datos.cita_previa, datos.horario, '[]', 'activo', ahora, ahora)
      .run();
  } else {
    await db
      .prepare(
        `INSERT INTO negocios (
          id, slug, propietario_id, categoria_id, nombre, descripcion, sobre,
          telefono, whatsapp, correo_publico, sitio_web, facebook, instagram,
          direccion, ciudad, estado_us, zip, lat, lon, zona_horaria,
          precio_desde, habla_espanol, abierto_24h, a_domicilio, horario,
          fotos, estado, creado, actualizado
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(...bases, datos.horario, '[]', 'activo', ahora, ahora)
      .run();
  }

  return { id, slug };
}

export async function actualizarNegocio(
  db: D1,
  negocioId: string,
  propietarioId: string,
  datos: DatosNegocio
) {
  const ahora = new Date().toISOString();
  const bases = [
    datos.categoria_id, datos.nombre, datos.descripcion, datos.sobre,
    datos.telefono, datos.whatsapp, datos.correo_publico, datos.sitio_web, datos.facebook, datos.instagram,
    datos.direccion, datos.ciudad, datos.estado_us, datos.zip, datos.lat, datos.lon, datos.zona_horaria,
    datos.precio_desde, datos.habla_espanol, datos.abierto_24h, datos.a_domicilio,
  ];
  if (await tieneColumnaCita(db)) {
    return db
      .prepare(
        `UPDATE negocios SET
          categoria_id = ?, nombre = ?, descripcion = ?, sobre = ?,
          telefono = ?, whatsapp = ?, correo_publico = ?, sitio_web = ?, facebook = ?, instagram = ?,
          direccion = ?, ciudad = ?, estado_us = ?, zip = ?, lat = ?, lon = ?, zona_horaria = ?,
          precio_desde = ?, habla_espanol = ?, abierto_24h = ?, a_domicilio = ?, cita_previa = ?, horario = ?,
          actualizado = ?
        WHERE id = ? AND propietario_id = ?`
      )
      .bind(...bases, datos.cita_previa, datos.horario, ahora, negocioId, propietarioId)
      .run();
  }
  return db
    .prepare(
      `UPDATE negocios SET
        categoria_id = ?, nombre = ?, descripcion = ?, sobre = ?,
        telefono = ?, whatsapp = ?, correo_publico = ?, sitio_web = ?, facebook = ?, instagram = ?,
        direccion = ?, ciudad = ?, estado_us = ?, zip = ?, lat = ?, lon = ?, zona_horaria = ?,
        precio_desde = ?, habla_espanol = ?, abierto_24h = ?, a_domicilio = ?, horario = ?,
        actualizado = ?
      WHERE id = ? AND propietario_id = ?`
    )
    .bind(...bases, datos.horario, ahora, negocioId, propietarioId)
    .run();
}

/* ------------------------------------------------------------------ */
/* Métricas ligeras (sin cookies)                                      */
/* ------------------------------------------------------------------ */

const COLUMNA_CLIC: Record<string, string> = {
  whatsapp: 'clics_whatsapp',
  telefono: 'clics_telefono',
  sms: 'clics_sms',
  como_llegar: 'clics_como_llegar',
};

export async function registrarVista(db: D1, negocio: Pick<Negocio, 'id' | 'zona_horaria'>) {
  const dia = diaEnZona(negocio.zona_horaria);
  await db
    .prepare(
      `INSERT INTO negocio_metricas (negocio_id, dia, vistas) VALUES (?, ?, 1)
       ON CONFLICT(negocio_id, dia) DO UPDATE SET vistas = vistas + 1`
    )
    .bind(negocio.id, dia)
    .run();
}

export async function registrarClic(
  db: D1,
  negocio: Pick<Negocio, 'id' | 'zona_horaria'>,
  tipo: string
) {
  const columna = COLUMNA_CLIC[tipo];
  if (!columna) return false;
  const dia = diaEnZona(negocio.zona_horaria);
  await db
    .prepare(
      `INSERT INTO negocio_metricas (negocio_id, dia, ${columna}) VALUES (?, ?, 1)
       ON CONFLICT(negocio_id, dia) DO UPDATE SET ${columna} = ${columna} + 1`
    )
    .bind(negocio.id, dia)
    .run();
  return true;
}

export type MetricasResumen = {
  vistas: number;
  clics_whatsapp: number;
  clics_telefono: number;
  clics_sms: number;
  clics_como_llegar: number;
};

export async function resumenMetricas(db: D1, negocioId: string, zona: string, dias = 30): Promise<MetricasResumen> {
  const desde = diaEnZona(zona, new Date(Date.now() - (dias - 1) * 86400000));
  const fila = await db
    .prepare(
      `SELECT COALESCE(SUM(vistas), 0) AS vistas,
              COALESCE(SUM(clics_whatsapp), 0) AS clics_whatsapp,
              COALESCE(SUM(clics_telefono), 0) AS clics_telefono,
              COALESCE(SUM(clics_sms), 0) AS clics_sms,
              COALESCE(SUM(clics_como_llegar), 0) AS clics_como_llegar
         FROM negocio_metricas WHERE negocio_id = ? AND dia >= ?`
    )
    .bind(negocioId, desde)
    .first<MetricasResumen>();
  return {
    vistas: fila?.vistas || 0,
    clics_whatsapp: fila?.clics_whatsapp || 0,
    clics_telefono: fila?.clics_telefono || 0,
    clics_sms: fila?.clics_sms || 0,
    clics_como_llegar: fila?.clics_como_llegar || 0,
  };
}

/** Datos mínimos de varias fichas para la página de favoritos (solo activas). */
export async function resumenFavoritos(db: D1, slugs: string[]) {
  const limpios = [...new Set(slugs.map((s) => s.trim()).filter((s) => /^[a-z0-9-]{1,80}$/.test(s)))].slice(0, 60);
  if (!limpios.length) return [];
  const marcas = limpios.map(() => '?').join(',');
  const res = await db
    .prepare(
      `SELECT n.slug, n.nombre, n.descripcion, n.ciudad, n.estado_us, n.zip, n.precio_desde,
              n.logo_clave, n.abierto_24h, n.a_domicilio, n.apoya_comunidad, n.horario, n.zona_horaria,
              c.nombre AS categoria_nombre
         FROM negocios n JOIN categorias c ON c.id = n.categoria_id
        WHERE n.estado = 'activo' AND n.slug IN (${marcas})`
    )
    .bind(...limpios)
    .all<Record<string, unknown>>();
  return res.results;
}

/** Normaliza el horario guardado para el formulario de edición. */
export const horarioDeNegocio = (negocio: Pick<Negocio, 'horario'> | null) =>
  parsearHorario(negocio?.horario ?? null);
