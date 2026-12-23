import type { APIRoute } from 'astro';
import { entorno } from '../../lib/entorno';
import { cerrarSesion } from '../../lib/sesion';

/** Cierra la sesión (form POST desde el panel o el header) y vuelve al inicio. */
export const POST: APIRoute = async ({ cookies, redirect }) => {
  const db = entorno()?.LATINOYP_DB;
  if (db) await cerrarSesion(db, cookies);
  else cookies.delete('lyp_sesion', { path: '/' });
  return redirect('/', 303);
};
