import { aleatorio, sha256 } from './seguridad';
import type { D1, Entorno, Negocio } from './tipos';

export const MAX_FOTOS = 6;
const MAX_LOGO_BYTES = 1.5 * 1024 * 1024;
const MAX_FOTO_BYTES = 3.5 * 1024 * 1024;

const TIPOS: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

/** URL pública de una clave de R2: dominio propio si MEDIA_URL existe; si no, /media/… */
export function urlMedia(env: Entorno | null, clave: string | null | undefined) {
  if (!clave) return '';
  const base = (env?.MEDIA_URL || '').replace(/\/+$/, '');
  const segura = clave.split('/').map(encodeURIComponent).join('/');
  return base ? `${base}/${segura}` : `/media/${segura}`;
}

export function fotosDe(negocio: Pick<Negocio, 'fotos'> | null | undefined): string[] {
  if (!negocio?.fotos) return [];
  try {
    const f = JSON.parse(negocio.fotos);
    return Array.isArray(f) ? f.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

const ascii = (bytes: Uint8Array, inicio: number, largo: number) =>
  String.fromCharCode(...bytes.slice(inicio, inicio + largo));

/** Verifica la firma real del archivo (no confía en el Content-Type del cliente). */
export function firmaValida(bytes: Uint8Array, tipo: string) {
  if (tipo === 'image/webp') return bytes.length > 12 && ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP';
  if (tipo === 'image/jpeg') return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (tipo === 'image/png') return bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  return false;
}

function clavePermitida(negocioId: string, clave: string) {
  return (
    typeof clave === 'string' &&
    clave.startsWith(`negocios/${negocioId}/`) &&
    /^[a-z0-9/_.-]+$/i.test(clave) &&
    !clave.includes('..')
  );
}

export type SubidaResultado = {
  ok: boolean;
  error?: string;
  clave?: string;
  url?: string;
};

export async function subirArchivo(
  env: Entorno | null,
  db: D1,
  negocio: Pick<Negocio, 'id'>,
  archivo: File,
  tipo: 'logo' | 'foto'
): Promise<SubidaResultado> {
  const r2 = env?.MEDIA_R2;
  if (!r2) return { ok: false, error: 'El almacenamiento de imágenes no está disponible por ahora.' };

  const contentType = (archivo.type || '').toLowerCase();
  if (!TIPOS[contentType]) return { ok: false, error: 'Formato no permitido. Usa WebP, JPG o PNG.' };

  const maxBytes = tipo === 'logo' ? MAX_LOGO_BYTES : MAX_FOTO_BYTES;
  if (archivo.size > maxBytes) {
    return {
      ok: false,
      error: tipo === 'logo' ? 'El logo no puede pesar más de 1.5 MB.' : 'Cada foto puede pesar hasta 3.5 MB.',
    };
  }
  if (archivo.size < 64) return { ok: false, error: 'El archivo está vacío o dañado.' };

  const bytes = new Uint8Array(await archivo.arrayBuffer());
  if (!firmaValida(bytes, contentType)) return { ok: false, error: 'El archivo no parece una imagen válida.' };

  const fila = await db
    .prepare('SELECT logo_clave, fotos FROM negocios WHERE id = ?')
    .bind(negocio.id)
    .first<{ logo_clave: string | null; fotos: string | null }>();
  if (!fila) return { ok: false, error: 'Negocio no encontrado.' };

  const ext = TIPOS[contentType];
  const huella = (await sha256(`${archivo.size}:${Date.now()}:${aleatorio(8)}`)).slice(0, 10);
  const opciones = {
    httpMetadata: { contentType, cacheControl: 'public, max-age=31536000, immutable' },
  };

  if (tipo === 'logo') {
    const clave = `negocios/${negocio.id}/logo-${huella}.${ext}`;
    await r2.put(clave, bytes, opciones);
    await db
      .prepare('UPDATE negocios SET logo_clave = ?, actualizado = ? WHERE id = ?')
      .bind(clave, new Date().toISOString(), negocio.id)
      .run();
    if (fila.logo_clave && fila.logo_clave !== clave) {
      await r2.delete(fila.logo_clave).catch(() => undefined);
    }
    return { ok: true, clave, url: urlMedia(env, clave) };
  }

  let fotos: string[] = [];
  try {
    const parsed = JSON.parse(fila.fotos || '[]');
    if (Array.isArray(parsed)) fotos = parsed.filter((x): x is string => typeof x === 'string');
  } catch {
    fotos = [];
  }
  if (fotos.length >= MAX_FOTOS) {
    return { ok: false, error: `Tu ficha ya tiene ${MAX_FOTOS} fotos. Elimina una para subir otra.` };
  }

  const clave = `negocios/${negocio.id}/foto-${Date.now()}-${huella.slice(0, 6)}.${ext}`;
  await r2.put(clave, bytes, opciones);
  fotos.push(clave);
  await db
    .prepare('UPDATE negocios SET fotos = ?, actualizado = ? WHERE id = ?')
    .bind(JSON.stringify(fotos), new Date().toISOString(), negocio.id)
    .run();
  return { ok: true, clave, url: urlMedia(env, clave) };
}

export async function eliminarArchivo(
  env: Entorno | null,
  db: D1,
  negocio: Pick<Negocio, 'id'>,
  clave: string
): Promise<{ ok: boolean; error?: string }> {
  if (!clavePermitida(negocio.id, clave)) return { ok: false, error: 'Archivo no válido.' };

  const fila = await db
    .prepare('SELECT logo_clave, fotos FROM negocios WHERE id = ?')
    .bind(negocio.id)
    .first<{ logo_clave: string | null; fotos: string | null }>();
  if (!fila) return { ok: false, error: 'Negocio no encontrado.' };

  let fotos: string[] = [];
  try {
    const parsed = JSON.parse(fila.fotos || '[]');
    if (Array.isArray(parsed)) fotos = parsed.filter((x): x is string => typeof x === 'string');
  } catch {
    fotos = [];
  }

  const esLogo = fila.logo_clave === clave;
  const esFoto = fotos.includes(clave);
  if (!esLogo && !esFoto) return { ok: false, error: 'El archivo no pertenece a tu ficha.' };

  const nuevoLogo = esLogo ? null : fila.logo_clave;
  const nuevasFotos = esFoto ? fotos.filter((f) => f !== clave) : fotos;
  await db
    .prepare('UPDATE negocios SET logo_clave = ?, fotos = ?, actualizado = ? WHERE id = ?')
    .bind(nuevoLogo, JSON.stringify(nuevasFotos), new Date().toISOString(), negocio.id)
    .run();
  await env?.MEDIA_R2?.delete(clave).catch(() => undefined);
  return { ok: true };
}
