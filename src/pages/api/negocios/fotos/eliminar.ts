import type { APIRoute } from 'astro';
import { esAdminGeneral } from '../../../../lib/admin';
import { entorno } from '../../../../lib/entorno';
import { json, leerJson, texto } from '../../../../lib/http';
import { eliminarArchivo } from '../../../../lib/media';
import { negocioDePropietario } from '../../../../lib/negocios';
import { usuarioActual } from '../../../../lib/sesion';

/** Elimina el logo o una foto propia: { id, clave }. */
export const POST: APIRoute = async ({ request, cookies }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const usuario = await usuarioActual(db, cookies);
  if (!usuario) return json({ ok: false, error: 'Tu sesión expiró. Vuelve a entrar.' }, 401);
  if (esAdminGeneral(env, usuario)) {
    return json({ ok: false, error: 'La cuenta de administración no publica ni modifica fichas de dueño.' }, 403);
  }

  const cuerpo = await leerJson<{ id?: string; clave?: string }>(request);
  const id = texto(cuerpo?.id, 60);
  const clave = texto(cuerpo?.clave, 200);
  if (!id || !clave) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  const negocio = await negocioDePropietario(db, id, usuario.id);
  if (!negocio) return json({ ok: false, error: 'No encontramos esa ficha en tu cuenta.' }, 404);

  const resultado = await eliminarArchivo(env, db, negocio, clave);
  if (!resultado.ok) return json({ ok: false, error: resultado.error || 'No pudimos eliminar la imagen.' }, 422);

  return json({ ok: true });
};
