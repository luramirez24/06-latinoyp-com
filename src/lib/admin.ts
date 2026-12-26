import type { D1, Entorno, Usuario } from './tipos';
import { esCorreoAdmin } from './sesion';

/** ¿La sesión pertenece a un administrador general? Rol admin o correo en ADMIN_EMAILS. */
export function esAdminGeneral(env: Entorno | null, usuario: Usuario | null | undefined): boolean {
  if (!usuario) return false;
  return usuario.rol === 'admin' || esCorreoAdmin(env, usuario.correo);
}

export async function contarReportesPendientes(db: D1): Promise<number> {
  try {
    const fila = await db
      .prepare("SELECT COUNT(*) AS total FROM reportes WHERE estado = 'nuevo'")
      .first<{ total: number }>();
    return fila?.total || 0;
  } catch {
    return 0;
  }
}

/** Bitácora de acciones del administrador (moderación, estados, destacados). */
export async function registrarAccionAdmin(
  db: D1,
  admin: Pick<Usuario, 'id' | 'correo'>,
  accion: string,
  entidad: string,
  entidadId: string | null,
  detalle = ''
) {
  try {
    await db
      .prepare(
        `INSERT INTO admin_acciones (id, admin_id, admin_correo, accion, entidad, entidad_id, detalle, creado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        crypto.randomUUID(),
        admin.id,
        admin.correo,
        accion.slice(0, 60),
        entidad.slice(0, 40),
        entidadId,
        detalle.slice(0, 400) || null,
        new Date().toISOString()
      )
      .run();
  } catch {
    /* la bitácora nunca debe bloquear una acción administrativa */
  }
}
