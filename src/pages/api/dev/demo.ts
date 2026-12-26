import type { APIRoute } from 'astro';
import { entorno } from '../../../lib/entorno';
import { destinoTrasEntrar, rutaInternaSegura } from '../../../lib/redireccion';
import { crearSesion } from '../../../lib/sesion';
import type { Usuario } from '../../../lib/tipos';

/**
 * Atajo SOLO de desarrollo local: inicia sesi��n como el due��o demo (demo@latinoyp.com)
 * para revisar el panel sin pasar por el c��digo de 6 d��gitos.
 * En producci��n (import.meta.env.DEV === false) responde 404.
 */
export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  if (!import.meta.env.DEV) {
    return new Response('No disponible.', { status: 404 });
  }
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!db) return new Response('Sin base local.', { status: 503 });

  const formulario = await request.formData().catch(() => null);
  const next = rutaInternaSegura(formulario?.get('next'));

  const usuario = await db
    .prepare('SELECT id, correo, rol FROM usuarios WHERE correo = ?')
    .bind('demo@latinoyp.com')
    .first<Pick<Usuario, 'id' | 'correo' | 'rol'>>();
  if (!usuario) {
    return new Response('No existe demo@latinoyp.com. Ejecuta npm run seed:local.', { status: 404 });
  }

  await crearSesion(db, cookies, usuario.id, false);
  return redirect(destinoTrasEntrar(env, usuario, next), 303);
};
