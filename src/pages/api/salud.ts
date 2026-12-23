import type { APIRoute } from 'astro';
import { entorno } from '../../lib/entorno';
import { json } from '../../lib/http';

/** Chequeo de salud: no expone tablas, conteos ni configuración. */
export const GET: APIRoute = async () => {
  const db = entorno()?.LATINOYP_DB;
  if (!db) return json({ ok: false }, 503);
  try {
    await db.prepare('SELECT 1 AS ok').first();
    return json({ ok: true });
  } catch {
    return json({ ok: false }, 503);
  }
};
