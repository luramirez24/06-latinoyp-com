import type { AstroCookies } from 'astro';
import { aleatorio, sha256, hmacHex, normalizarCorreo } from './seguridad';
import { secretoApp } from './entorno';
import { COOKIE_SESION, type D1, type Entorno, type Usuario } from './tipos';

const DIAS_SESION = 30;

export async function crearSesion(
  db: D1,
  cookies: AstroCookies,
  usuarioId: string,
  seguro = true
) {
  const token = aleatorio(32);
  const tokenHash = await sha256(token);
  const ahora = new Date();
  const expira = new Date(ahora.getTime() + DIAS_SESION * 24 * 60 * 60 * 1000);

  await db
    .prepare('INSERT INTO sesiones (token_hash, usuario_id, expira, creado) VALUES (?, ?, ?, ?)')
    .bind(tokenHash, usuarioId, expira.toISOString(), ahora.toISOString())
    .run();

  cookies.set(COOKIE_SESION, token, {
    path: '/',
    httpOnly: true,
    secure: seguro,
    sameSite: 'lax',
    maxAge: DIAS_SESION * 24 * 60 * 60,
  });
}

export async function cerrarSesion(db: D1, cookies: AstroCookies) {
  const token = cookies.get(COOKIE_SESION)?.value;
  if (token) {
    const tokenHash = await sha256(token);
    await db.prepare('DELETE FROM sesiones WHERE token_hash = ?').bind(tokenHash).run();
  }
  cookies.delete(COOKIE_SESION, { path: '/' });
}

export async function usuarioActual(db: D1, cookies: AstroCookies): Promise<Usuario | null> {
  const token = cookies.get(COOKIE_SESION)?.value;
  if (!token) return null;

  const tokenHash = await sha256(token);
  const fila = await db
    .prepare(
      `SELECT u.id, u.correo, u.nombre, u.telefono, u.rol, u.correo_verificado
         FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
        WHERE s.token_hash = ? AND s.expira > ?`
    )
    .bind(tokenHash, new Date().toISOString())
    .first<Usuario>();

  return fila || null;
}

/** ¿El correo está en la lista ADMIN_EMAILS? (bootstrap de administradores) */
export function esCorreoAdmin(env: Entorno | null, correo: string) {
  const lista = (env?.ADMIN_EMAILS || '')
    .split(',')
    .map((c) => normalizarCorreo(c))
    .filter(Boolean);
  return lista.includes(normalizarCorreo(correo));
}

export async function hashIp(env: Entorno | null, ip: string) {
  return hmacHex(secretoApp(env), `ip:${ip}`);
}
