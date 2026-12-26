import type { APIRoute } from 'astro';
import { entorno } from '../../../lib/entorno';
import { json, leerJson, texto } from '../../../lib/http';
import { esAdminGeneral, registrarAccionAdmin } from '../../../lib/admin';
import { usuarioActual } from '../../../lib/sesion';

const ACCIONES = new Set(['pausar', 'activar', 'retirar', 'destacar', 'quitar_destacado']);

/** Acciones de administración general sobre una ficha (estado y Destacado de cortesía). */
export const POST: APIRoute = async ({ request, cookies }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const admin = await usuarioActual(db, cookies).catch(() => null);
  if (!admin) return json({ ok: false, error: 'Sesión requerida.' }, 401);
  if (!esAdminGeneral(env, admin)) return json({ ok: false, error: 'No autorizado.' }, 403);

  const cuerpo = await leerJson<{ id?: string; accion?: string }>(request);
  const id = texto(cuerpo?.id, 80);
  const accion = texto(cuerpo?.accion, 30);
  if (!id || !ACCIONES.has(accion)) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  const negocio = await db
    .prepare('SELECT id, nombre, estado, destacado_hasta FROM negocios WHERE id = ?')
    .bind(id)
    .first<{ id: string; nombre: string; estado: string; destacado_hasta: string | null }>();
  if (!negocio) return json({ ok: false, error: 'No encontramos esa ficha.' }, 404);

  const ahora = new Date();
  if (accion === 'pausar') {
    await db.prepare("UPDATE negocios SET estado = 'pausado', actualizado = ? WHERE id = ?").bind(ahora.toISOString(), id).run();
  } else if (accion === 'activar') {
    await db.prepare("UPDATE negocios SET estado = 'activo', actualizado = ? WHERE id = ?").bind(ahora.toISOString(), id).run();
  } else if (accion === 'retirar') {
    await db.prepare("UPDATE negocios SET estado = 'rechazado', actualizado = ? WHERE id = ?").bind(ahora.toISOString(), id).run();
  } else if (accion === 'destacar') {
    const base = negocio.destacado_hasta && new Date(negocio.destacado_hasta).getTime() > ahora.getTime()
      ? new Date(negocio.destacado_hasta)
      : ahora;
    const hasta = new Date(base.getTime() + 30 * 86400000).toISOString();
    await db.prepare('UPDATE negocios SET destacado_hasta = ?, actualizado = ? WHERE id = ?').bind(hasta, ahora.toISOString(), id).run();
  } else if (accion === 'quitar_destacado') {
    await db.prepare('UPDATE negocios SET destacado_hasta = NULL, actualizado = ? WHERE id = ?').bind(ahora.toISOString(), id).run();
  }

  await registrarAccionAdmin(db, admin, `negocio:${accion}`, 'negocio', id, negocio.nombre);
  return json({ ok: true });
};
