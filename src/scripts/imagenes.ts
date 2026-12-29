/**
 * Utilidades de navegador (se empaquetan con Astro/Vite; nunca tocan el servidor).
 */

/** Redimensiona y convierte a WebP en el dispositivo antes de subir (costo $0 en el Worker). */
export async function convertirAWebp(archivo: File, maxLado: number, calidad = 0.82): Promise<File> {
  if (!archivo.type.startsWith('image/')) throw new Error('El archivo no es una imagen.');
  if (archivo.type === 'image/gif' || archivo.type === 'image/svg+xml') {
    throw new Error('Usa una foto en JPG, PNG o WebP (no GIF ni SVG).');
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(archivo);
  } catch {
    throw new Error('No pudimos leer la imagen. Prueba con otra.');
  }

  const escala = Math.min(1, maxLado / Math.max(bitmap.width, bitmap.height));
  const ancho = Math.max(1, Math.round(bitmap.width * escala));
  const alto = Math.max(1, Math.round(bitmap.height * escala));
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext('2d');
  if (!ctx) throw new Error('Tu navegador no permite procesar imágenes.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, ancho, alto);
  if (typeof bitmap.close === 'function') bitmap.close();

  // Si el navegador no sabe codificar WebP, toBlob devuelve PNG y el servidor lo acepta igual.
  const blob = await new Promise<Blob | null>((resolver) => lienzo.toBlob(resolver, 'image/webp', calidad));
  if (!blob) throw new Error('No pudimos convertir la imagen.');
  const nombre = `${archivo.name.replace(/\.[^.]+$/, '') || 'foto'}.${blob.type === 'image/webp' ? 'webp' : 'png'}`;
  return new File([blob], nombre, { type: blob.type || 'image/webp' });
}

/** POST JSON con fetch; devuelve { estado, datos } sin lanzar por respuestas 4xx. */
export async function enviarJson<T = Record<string, unknown>>(
  url: string,
  cuerpo: unknown,
  metodo: 'POST' | 'PUT' = 'POST'
): Promise<{ estado: number; datos: T }> {
  try {
    const r = await fetch(url, {
      method: metodo,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(cuerpo),
      credentials: 'same-origin',
    });
    const datos = (await r.json().catch(() => ({}))) as T;
    return { estado: r.status, datos };
  } catch {
    return { estado: 0, datos: {} as T };
  }
}

/** Sello de tiempo para la trampa anti-spam (se estampa al cargar el formulario). */
export function marcarCarga(form: HTMLFormElement) {
  const campo = form.querySelector<HTMLInputElement>('input[name="ts"]');
  if (campo) campo.value = String(Date.now());
}

declare global {
  interface Window {
    lypEvento?: (nombre: string, parametros?: Record<string, unknown>) => void;
    tweTrack?: (nombre: string, meta?: Record<string, unknown>) => void;
    tweAnalytics?: { visitorId?: string; sessionId?: string; device?: string };
  }
}

export function eventoMedicion(nombre: string, parametros: Record<string, unknown> = {}) {
  if (typeof window !== 'undefined' && typeof window.lypEvento === 'function') {
    window.lypEvento(nombre, parametros);
  }
}
