const codificador = new TextEncoder();

export const hex = (buffer: ArrayBuffer) =>
  [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');

export async function sha256(texto: string) {
  return hex(await crypto.subtle.digest('SHA-256', codificador.encode(texto)));
}

const hmac = async (clave: ArrayBuffer | Uint8Array, datos: string) => {
  const llave = await crypto.subtle.importKey(
    'raw',
    clave as BufferSource,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  return crypto.subtle.sign('HMAC', llave, codificador.encode(datos));
};

export const hmacBinario = hmac;

export async function hmacHex(clave: string, datos: string) {
  return hex(await hmac(codificador.encode(clave), datos));
}

export function aleatorio(bytes = 32) {
  const buffer = new Uint8Array(bytes);
  crypto.getRandomValues(buffer);
  return hex(buffer.buffer);
}

export function codigo6() {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return String(buffer[0] % 1000000).padStart(6, '0');
}

/** Comparación en tiempo constante para cadenas de la misma longitud. */
export function iguales(a: string, b: string) {
  if (a.length !== b.length) return false;
  let salida = 0;
  for (let i = 0; i < a.length; i++) salida |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return salida === 0;
}

export const correoValido = (correo: string) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(correo.trim());

export const normalizarCorreo = (correo: string) => correo.trim().toLowerCase();

export const soloDigitos = (texto: string) => String(texto || '').replace(/\D/g, '');

/**
 * Normaliza teléfonos de EE. UU. a E.164 (+1XXXXXXXXXX).
 * Acepta 10 dígitos, 11 con 1 al inicio, o con +1. Devuelve null si no es válido.
 */
export function telefonoE164(valor: string): string | null {
  const d = soloDigitos(valor);
  const diez = d.length === 11 && d.startsWith('1') ? d.slice(1) : d;
  // En EE. UU. ni el código de área ni la central empiezan con 0 o 1.
  if (diez.length === 10 && /^[2-9]\d{2}[2-9]\d{6}$/.test(diez)) return `+1${diez}`;
  return null;
}

/** (213) 555-0123 a partir de +12135550123 */
export function formatearTelefono(e164: string | null | undefined) {
  const d = soloDigitos(String(e164 || ''));
  const diez = d.length === 11 && d.startsWith('1') ? d.slice(1) : d;
  if (diez.length !== 10) return e164 || '';
  return `(${diez.slice(0, 3)}) ${diez.slice(3, 6)}-${diez.slice(6)}`;
}

/** Solo los dígitos nacionales de 10, para wa.me / sms / tel. */
export function digitosTelefono(e164: string | null | undefined) {
  const d = soloDigitos(String(e164 || ''));
  if (d.length === 11 && d.startsWith('1')) return d.slice(1);
  return d;
}

/** Slug URL: minúsculas, sin acentos, guiones. */
export function slugify(texto: string, max = 64) {
  const limpio = String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (limpio.length <= max) return limpio;
  const corte = limpio.slice(0, max);
  const ultimo = corte.lastIndexOf('-');
  return (ultimo > max * 0.6 ? corte.slice(0, ultimo) : corte).replace(/-+$/g, '');
}

/* --------------------------------------------------------------------------
   Contraseña opcional para entrar al panel (PBKDF2-SHA256 con Web Crypto)
   -------------------------------------------------------------------------- */
const PBKDF2_ITERACIONES = 100_000;
const bytesDeHex = (h: string) =>
  new Uint8Array((h.match(/.{2}/g) || []).map((par) => parseInt(par, 16)));

async function derivarPassword(password: string, salt: Uint8Array, iteraciones: number) {
  const llave = await crypto.subtle.importKey(
    'raw',
    codificador.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: iteraciones, hash: 'SHA-256' },
    llave,
    256
  );
  return hex(bits);
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const derivado = await derivarPassword(password, salt, PBKDF2_ITERACIONES);
  return `pbkdf2$${PBKDF2_ITERACIONES}$${hex(salt.buffer)}$${derivado}`;
}

export async function verificarPassword(password: string, guardado: string | null | undefined) {
  if (!guardado) return false;
  const partes = String(guardado).split('$');
  if (partes.length !== 4 || partes[0] !== 'pbkdf2') return false;
  const iteraciones = Number(partes[1]);
  if (!Number.isInteger(iteraciones) || iteraciones < 10_000 || iteraciones > 1_000_000) return false;
  if (!/^[0-9a-f]+$/i.test(partes[2]) || !/^[0-9a-f]+$/i.test(partes[3])) return false;
  const salt = bytesDeHex(partes[2]);
  if (salt.length < 8) return false;
  const derivado = await derivarPassword(password, salt, iteraciones);
  return iguales(derivado, partes[3].toLowerCase());
}
