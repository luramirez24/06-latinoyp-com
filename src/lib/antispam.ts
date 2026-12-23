/** Campos trampa que un humano nunca llena (nombre creíble para el bot). */
const CAMPOS_HONEYPOT = ['empresa', 'sitio', 'web', 'website', 'url_extra'];

export function esHoneypot(cuerpo: Record<string, unknown>) {
  return CAMPOS_HONEYPOT.some((campo) => {
    const v = cuerpo[campo];
    return typeof v === 'string' && v.trim() !== '';
  });
}

/**
 * Trampa de tiempo: el formulario debe tardar al menos `minimoMs` desde que se cargó.
 * Si falta el sello o el reloj está adelantado más de 5 minutos, también se descarta.
 */
export function esTrampaTiempo(ts: unknown, minimoMs = 3000, ahora = Date.now()) {
  const n = typeof ts === 'number' ? ts : Number(ts);
  if (!Number.isFinite(n) || n <= 0) return true;
  if (ahora - n < minimoMs) return true;
  if (n - ahora > 5 * 60 * 1000) return true;
  return false;
}

const PALABRAS_PITCH = [
  'backlink',
  'backlinks',
  'guest post',
  'link building',
  'posicionamiento web',
  'posicionamiento seo',
  'lead generation',
  'agencia de marketing',
  'agencia seo',
  'aumentar tu tráfico',
  'aumentar tu trafico',
  'nuestros servicios',
  'agendar una llamada',
  'seo',
  'marketing digital',
  'increase your traffic',
  'our services',
  'schedule a call',
  'buy backlinks',
];

const RE_PITCH = new RegExp(
  `\\b(${PALABRAS_PITCH.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`,
  'i'
);
const RE_ENLACE = /(https?:\/\/|www\.)\S+/gi;
const RE_VENTA = /\b(comprar|vender|oferta|descuento|contrata|contratar|barato|gratis|visita mi|reg[ií]strate|promoci[oó]n)\b/i;

/**
 * Filtro de contenido para textos libres (reseñas, reportes, mensajes).
 * No se aplica a la descripción de un negocio: ahí «nuestros servicios» es legítimo.
 */
export function esSpamTexto(texto: string): boolean {
  const t = String(texto || '').toLowerCase();
  const enlaces = (t.match(RE_ENLACE) || []).length;
  if (enlaces >= 2) return true;
  if (RE_PITCH.test(t)) return true;
  if (enlaces >= 1 && RE_VENTA.test(t)) return true;
  return false;
}

/** Cuenta enlaces en un texto (para descripciones de fichas: no se permiten). */
export function contarEnlaces(texto: string) {
  return (String(texto || '').match(RE_ENLACE) || []).length;
}

/** Quita etiquetas HTML y colapsa espacios (defensa extra al mostrar texto libre). */
export function limpiarTextoPlano(texto: string) {
  return String(texto || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
