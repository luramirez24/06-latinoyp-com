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

const RE_ENLACE = /(https?:\/\/|www\.)\S+/gi;

/** Cuenta enlaces en un texto (para descripciones de fichas: no se permiten). */
export function contarEnlaces(texto: string) {
  return (String(texto || '').match(RE_ENLACE) || []).length;
}
