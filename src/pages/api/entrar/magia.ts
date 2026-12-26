import type { APIRoute } from 'astro';
import { entorno, secretoApp } from '../../../lib/entorno';
import { hmacHex } from '../../../lib/seguridad';
import { crearSesion } from '../../../lib/sesion';
import { destinoTrasEntrar, rutaInternaSegura, urlEntrar } from '../../../lib/redireccion';
import type { Usuario } from '../../../lib/tipos';

/**
 * Consume el enlace mágico (POST del botón «Entrar a mi panel»).
 * Es POST para que los escáneres de enlaces del correo no quemen el token de un solo uso.
 */
export const POST: APIRoute = async ({ request, cookies, url, redirect }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return redirect(urlEntrar(), 303);

  const formulario = await request.formData().catch(() => null);
  if (!formulario) return redirect(urlEntrar(undefined, 'enlace'), 303);

  const token = String(formulario.get('token') || '').trim();
  const trampa = String(formulario.get('empresa') || '').trim();
  const siguiente = rutaInternaSegura(formulario.get('next'));
  const volver = urlEntrar(siguiente, 'enlace');

  // Sin trampa de tiempo aquí: el token es aleatorio de un solo uso y la persona
  // puede hacer clic en «Entrar a mi panel» apenas carga la página.
  if (trampa || !/^[a-f0-9]{64}$/i.test(token)) {
    return redirect(volver, 303);
  }

  const hash = await hmacHex(secretoApp(env), `magico:${token}`);
  const ahora = new Date().toISOString();
  const fila = await db
    .prepare(
      `SELECT id, correo FROM codigos
        WHERE token_hash = ? AND tipo = 'magico' AND usado_en IS NULL AND expira > ?
        LIMIT 1`
    )
    .bind(hash, ahora)
    .first<{ id: string; correo: string }>();

  if (!fila) return redirect(volver, 303);

  const usuario = await db
    .prepare('SELECT id, correo, nombre, telefono, rol, correo_verificado FROM usuarios WHERE correo = ?')
    .bind(fila.correo)
    .first<Usuario>();
  if (!usuario) return redirect(volver, 303);

  await db.prepare('UPDATE codigos SET usado_en = ? WHERE id = ?').bind(ahora, fila.id).run();
  await crearSesion(db, cookies, usuario.id, url.protocol === 'https:');

  return redirect(destinoTrasEntrar(env, usuario, siguiente), 303);
};
