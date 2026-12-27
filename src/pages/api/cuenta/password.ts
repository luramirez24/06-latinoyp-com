import type { APIRoute } from 'astro';
import { esHoneypot } from '../../../lib/antispam';
import { entorno } from '../../../lib/entorno';
import { bandera, json, leerJson } from '../../../lib/http';
import { hashPassword, sha256 } from '../../../lib/seguridad';
import { usuarioActual } from '../../../lib/sesion';
import { COOKIE_SESION } from '../../../lib/tipos';

type Cuerpo = {
  password?: string;
  password_confirm?: string;
  quitar_password?: boolean | string | number;
  empresa?: string;
};

/**
 * Cambia (o quita) solo la contraseña de la cuenta con sesión activa.
 * No exige los datos personales del administrador, para que la contraseña
 * se pueda definir o cambiar aunque el perfil esté incompleto.
 */
export const POST: APIRoute = async ({ request, cookies }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const usuario = await usuarioActual(db, cookies).catch(() => null);
  if (!usuario) return json({ ok: false, error: 'Tu sesión expiró. Vuelve a entrar.' }, 401);

  const cuerpo = await leerJson<Cuerpo>(request);
  if (!cuerpo) return json({ ok: false, error: 'Solicitud inválida.' }, 400);
  if (esHoneypot(cuerpo as Record<string, unknown>)) return json({ ok: true });

  const password = typeof cuerpo.password === 'string' ? cuerpo.password : '';
  const passwordConfirm = typeof cuerpo.password_confirm === 'string' ? cuerpo.password_confirm : '';
  const quitar = bandera(cuerpo.quitar_password);

  let error = '';
  let nuevoHash: string | null = null;

  if (quitar) {
    if (password) error = 'Deja la contraseña vacía si quieres quitarla.';
    else nuevoHash = null;
  } else if (!password && !passwordConfirm) {
    error = 'Escribe la contraseña nueva en ambos campos.';
  } else if (password.length < 8) {
    error = 'La contraseña debe tener al menos 8 caracteres.';
  } else if (password.length > 100) {
    error = 'La contraseña no puede pasar de 100 caracteres.';
  } else if (password !== passwordConfirm) {
    error = 'Las contraseñas no coinciden.';
  } else {
    nuevoHash = await hashPassword(password);
  }

  if (error) {
    return json({ ok: false, error: 'Revisa la contraseña.', campos: { password: error } }, 422);
  }

  await db
    .prepare('UPDATE usuarios SET password_hash = ?, actualizado = ? WHERE id = ?')
    .bind(nuevoHash, new Date().toISOString(), usuario.id)
    .run();

  // Cerrar las demás sesiones de la cuenta al cambiar o quitar la contraseña.
  const tokenActual = cookies.get(COOKIE_SESION)?.value;
  if (tokenActual) {
    const hashActual = await sha256(tokenActual);
    await db
      .prepare('DELETE FROM sesiones WHERE usuario_id = ? AND token_hash <> ?')
      .bind(usuario.id, hashActual)
      .run();
  }

  return json({
    ok: true,
    mensaje: nuevoHash ? 'Contraseña actualizada.' : 'Contraseña eliminada.',
    tiene_password: Boolean(nuevoHash),
  });
};
