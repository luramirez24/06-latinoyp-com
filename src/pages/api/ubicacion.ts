import type { APIRoute } from 'astro';
import { entorno } from '../../lib/entorno';
import { buscarZip, guardarUbicacion, textoUbicacion, ubicacionDesdeZip, zipMasCercano, zipValido } from '../../lib/geo';
import { json, leerJson } from '../../lib/http';

type Cuerpo = { zip?: string; lat?: number | string; lon?: number | string };

/**
 * Guarda la ubicación del visitante en la cookie `lyp_ubi` (180 días).
 * Acepta { zip } o { lat, lon } (geolocalización del navegador → ZIP más cercano).
 */
export const POST: APIRoute = async ({ request, cookies, url }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const cuerpo = await leerJson<Cuerpo>(request);
  if (!cuerpo) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  if (cuerpo.zip !== undefined) {
    if (!zipValido(cuerpo.zip)) return json({ ok: false, error: 'El ZIP Code debe tener 5 dígitos.' }, 422);
    const fila = await buscarZip(db, cuerpo.zip);
    if (!fila) return json({ ok: false, error: 'No reconocemos ese ZIP Code. Revisa que sea de EE. UU.' }, 404);
    const ubi = ubicacionDesdeZip(fila, 'zip');
    guardarUbicacion(cookies, ubi, url.protocol === 'https:');
    return json({ ok: true, ubicacion: ubi, etiqueta: textoUbicacion(ubi) });
  }

  const lat = Number(cuerpo.lat);
  const lon = Number(cuerpo.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return json({ ok: false, error: 'No pudimos leer tu ubicación.' }, 422);
  }
  const fila = await zipMasCercano(db, lat, lon);
  if (!fila) return json({ ok: false, error: 'No encontramos un ZIP cercano a tu ubicación.' }, 404);
  const ubi = ubicacionDesdeZip(fila, 'gps');
  guardarUbicacion(cookies, ubi, url.protocol === 'https:');
  return json({ ok: true, ubicacion: ubi, etiqueta: textoUbicacion(ubi) });
};
