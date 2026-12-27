import type { APIRoute } from 'astro';
import { entorno } from '../../../lib/entorno';
import { json, leerJson, texto } from '../../../lib/http';
import { esAdminGeneral, registrarAccionAdmin } from '../../../lib/admin';
import { usuarioActual } from '../../../lib/sesion';

const ACCIONES = new Set(['resolver', 'descartar', 'pausar', 'retirar', 'reabrir']);

/** Resuelve o descarta un reporte y, si aplica, pausa/retira la ficha reportada. */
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

  const reporte = await db
    .prepare(
      `SELECT r.id, r.negocio_id, r.motivo, r.estado, n.nombre AS negocio_nombre
         FROM reportes r
         LEFT JOIN negocios n ON n.id = r.negocio_id
        WHERE r.id = ?`
    )
    .bind(id)
    .first<{ id: string; negocio_id: string; motivo: string; estado: string; negocio_nombre: string | null }>();
  if (!reporte) return json({ ok: false, error: 'No encontramos ese reporte.' }, 404);

  const ahora = new Date().toISOString();
  if (accion === 'reabrir') {
    await db
      .prepare("UPDATE reportes SET estado = 'nuevo', resuelto_en = NULL, resuelto_por = NULL WHERE id = ?")
      .bind(id)
      .run();
  } else if (accion === 'resolver' || accion === 'descartar') {
    const estado = accion === 'resolver' ? 'atendido' : 'descartado';
    await db
      .prepare('UPDATE reportes SET estado = ?, resuelto_en = ?, resuelto_por = ? WHERE id = ?')
      .bind(estado, ahora, admin.correo, id)
      .run();
  } else {
    const nuevoEstado = accion === 'pausar' ? 'pausado' : 'rechazado';
    await db
      .prepare('UPDATE negocios SET estado = ?, actualizado = ? WHERE id = ?')
      .bind(nuevoEstado, ahora, reporte.negocio_id)
      .run();
    await db
      .prepare('UPDATE reportes SET estado = ?, resuelto_en = ?, resuelto_por = ? WHERE id = ?')
      .bind('atendido', ahora, admin.correo, id)
      .run();
  }

  const motivoTexto = reporte.motivo.replace(/_/g, ' ');
  const detalleLog = `${reporte.negocio_nombre || reporte.negocio_id} · ${motivoTexto}`;
  await registrarAccionAdmin(db, admin, `moderacion:${accion}`, 'reporte', id, detalleLog);
  return json({ ok: true });
};
