import type { APIRoute } from 'astro';
import { entorno } from '../../../lib/entorno';
import { json } from '../../../lib/http';
import { urlMedia } from '../../../lib/media';
import { resumenFavoritos } from '../../../lib/negocios';

/** GET /api/favoritos/resumen?slugs=a,b,c → fichas activas guardadas en el dispositivo. */
export const GET: APIRoute = async ({ url }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const slugs = (url.searchParams.get('slugs') || '').split(',').slice(0, 60);
  const filas = await resumenFavoritos(db, slugs);

  const items = filas.map((f) => ({
    slug: f.slug,
    nombre: f.nombre,
    descripcion: f.descripcion,
    categoria_nombre: f.categoria_nombre,
    ciudad: f.ciudad,
    estado_us: f.estado_us,
    zip: f.zip,
    precio_desde: f.precio_desde,
    logo_url: f.logo_clave ? urlMedia(env, String(f.logo_clave)) : '',
    abierto_24h: f.abierto_24h,
    a_domicilio: f.a_domicilio,
    apoya_comunidad: f.apoya_comunidad,
  }));

  return json({ ok: true, items });
};
