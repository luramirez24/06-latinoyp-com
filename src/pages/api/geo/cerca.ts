import type { APIRoute } from 'astro';
import { entorno } from '../../../lib/entorno';
import { zipMasCercano } from '../../../lib/geo';
import { json } from '../../../lib/http';

/** GET /api/geo/cerca?lat=&lon= → ZIP más cercano a la ubicación del navegador. */
export const GET: APIRoute = async ({ url }) => {
  const db = entorno()?.LATINOYP_DB;
  if (!db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const lat = Number(url.searchParams.get('lat'));
  const lon = Number(url.searchParams.get('lon'));
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return json({ ok: false, error: 'Ubicación inválida.' }, 422);
  }

  const fila = await zipMasCercano(db, lat, lon);
  if (!fila) return json({ ok: false, error: 'No encontramos un ZIP cercano.' }, 404);

  return json({
    ok: true,
    zip: { zip: fila.zip, ciudad: fila.ciudad, estado_us: fila.estado_us, zona_horaria: fila.zona_horaria },
  });
};
