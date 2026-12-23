import type { APIRoute } from 'astro';
import { entorno } from '../../../lib/entorno';
import { buscarZip, zipValido } from '../../../lib/geo';
import { json } from '../../../lib/http';

/** GET /api/geo/zip?zip=90011 → ciudad, estado y zona horaria del ZIP. */
export const GET: APIRoute = async ({ url }) => {
  const db = entorno()?.LATINOYP_DB;
  if (!db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const zip = url.searchParams.get('zip') || '';
  if (!zipValido(zip)) return json({ ok: false, error: 'El ZIP Code debe tener 5 dígitos.' }, 422);

  const fila = await buscarZip(db, zip);
  if (!fila) return json({ ok: false, error: 'No reconocemos ese ZIP Code.' }, 404);

  return new Response(
    JSON.stringify({
      ok: true,
      zip: { zip: fila.zip, ciudad: fila.ciudad, estado_us: fila.estado_us, zona_horaria: fila.zona_horaria },
    }),
    {
      status: 200,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=86400' },
    }
  );
};
