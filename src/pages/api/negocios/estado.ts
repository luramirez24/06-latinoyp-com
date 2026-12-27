import type { APIRoute } from 'astro';
import { esAdminGeneral } from '../../../lib/admin';
import { entorno } from '../../../lib/entorno';
import { json, leerJson, texto } from '../../../lib/http';
import { negocioDePropietario } from '../../../lib/negocios';
import { usuarioActual } from '../../../lib/sesion';

/** Pausa o reactiva una ficha propia (activo ↔ pausado). Una ficha rechazada no se auto-reactiva. */
export const POST: APIRoute = async ({ request, cookies }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const usuario = await usuarioActual(db, cookies);
  if (!usuario) return json({ ok: false, error: 'Tu sesión expiró. Vuelve a entrar.' }, 401);
  if (esAdminGeneral(env, usuario)) {
    return json({ ok: false, error: 'La cuenta de administración no publica ni modifica fichas de dueño.' }, 403);
  }

  const cuerpo = await leerJson<{ id?: string; estado?: string }>(request);
  const id = texto(cuerpo?.id, 60);
  const estado = cuerpo?.estado === 'pausado' ? 'pausado' : cuerpo?.estado === 'activo' ? 'activo' : null;
  if (!id || !estado) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  const negocio = await negocioDePropietario(db, id, usuario.id);
  if (!negocio) return json({ ok: false, error: 'No encontramos esa ficha en tu cuenta.' }, 404);
  if (negocio.estado === 'rechazado') {
    return json({ ok: false, error: 'Esta ficha fue retirada por moderación. Escríbenos para revisarla.' }, 403);
  }

  await db
    .prepare('UPDATE negocios SET estado = ?, actualizado = ? WHERE id = ? AND propietario_id = ?')
    .bind(estado, new Date().toISOString(), id, usuario.id)
    .run();

  return json({ ok: true, estado });
};
