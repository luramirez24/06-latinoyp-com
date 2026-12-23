import type { APIRoute } from 'astro';
import { entorno } from '../../../lib/entorno';
import { crearSesion } from '../../../lib/sesion';

/**
 * Atajo SOLO de desarrollo local: inicia sesión como el dueño demo (demo@latinoyp.com)
 * para revisar el panel sin pasar por el código de 6 dígitos.
 * En producción (import.meta.env.DEV === false) responde 404.
 */
export const POST: APIRoute = async ({ cookies, redirect }) => {
  if (!import.meta.env.DEV) {
    return new Response('No disponible.', { status: 404 });
  }
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!db) return new Response('Sin base local.', { status: 503 });

  const usuario = await db
    .prepare('SELECT id FROM usuarios WHERE correo = ?')
    .bind('demo@latinoyp.com')
    .first<{ id: string }>();
  if (!usuario) {
    return new Response('No existe demo@latinoyp.com. Ejecuta npm run seed:local.', { status: 404 });
  }

  await crearSesion(db, cookies, usuario.id, false);
  return redirect('/mi-negocio', 303);
};
