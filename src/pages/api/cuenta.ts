import type { APIRoute } from 'astro';
import { esHoneypot } from '../../lib/antispam';
import { entorno } from '../../lib/entorno';
import { bandera, json, leerJson, texto } from '../../lib/http';
import { correoValido, hashPassword, normalizarCorreo, telefonoE164 } from '../../lib/seguridad';
import { esCorreoAdmin, usuarioActual } from '../../lib/sesion';

type Cuerpo = {
  nombre?: string;
  correo?: string;
  telefono?: string;
  direccion_personal?: string;
  genero?: string;
  password?: string;
  password_confirm?: string;
  quitar_password?: boolean | string | number;
  empresa?: string;
};

/** Guarda los datos personales del administrador del panel y su contraseña opcional. */
export const POST: APIRoute = async ({ request, cookies }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const usuario = await usuarioActual(db, cookies).catch(() => null);
  if (!usuario) return json({ ok: false, error: 'Tu sesión expiró. Vuelve a entrar.' }, 401);

  const cuerpo = await leerJson<Cuerpo>(request);
  if (!cuerpo) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  // Descarte silencioso para bots.
  if (esHoneypot(cuerpo as Record<string, unknown>)) return json({ ok: true });

  const errores: Record<string, string> = {};

  const nombre = texto(cuerpo.nombre, 100).replace(/\s+/g, ' ');
  if (nombre.length < 2) errores.nombre = 'Escribe tu nombre completo.';

  const correo = normalizarCorreo(texto(cuerpo.correo, 120));
  if (!correoValido(correo)) errores.correo = 'Escribe un correo electrónico válido.';

  const telefono = telefonoE164(texto(cuerpo.telefono, 30));
  if (!telefono) errores.telefono = 'Escribe un teléfono de EE. UU. de 10 dígitos.';

  const direccion = texto(cuerpo.direccion_personal, 240).replace(/\s+/g, ' ');
  if (direccion.length < 5) errores.direccion_personal = 'Escribe tu dirección personal (no la del negocio).';

  const generoRaw = texto(cuerpo.genero, 20).toLowerCase();
  const genero: 'hombre' | 'mujer' | null = generoRaw === 'hombre' || generoRaw === 'mujer' ? generoRaw : null;
  if (!genero) errores.genero = 'Selecciona Hombre o Mujer.';

  const password = typeof cuerpo.password === 'string' ? cuerpo.password : '';
  const passwordConfirm = typeof cuerpo.password_confirm === 'string' ? cuerpo.password_confirm : '';
  const quitarPassword = bandera(cuerpo.quitar_password);
  let nuevoHash: string | null | undefined;

  if (password) {
    if (quitarPassword) {
      errores.password = 'Deja la contraseña vacía si quieres quitarla.';
    } else if (password.length < 8) {
      errores.password = 'La contraseña debe tener al menos 8 caracteres.';
    } else if (password.length > 100) {
      errores.password = 'La contraseña no puede pasar de 100 caracteres.';
    } else if (password !== passwordConfirm) {
      errores.password = 'Las contraseñas no coinciden.';
    } else {
      nuevoHash = await hashPassword(password);
    }
  } else if (passwordConfirm) {
    errores.password = 'Escribe la contraseña nueva en ambos campos o deja los dos vacíos.';
  } else if (quitarPassword) {
    nuevoHash = null;
  }

  if (!errores.correo && correo !== usuario.correo) {
    if (esCorreoAdmin(env, correo) && usuario.rol !== 'admin') {
      errores.correo = 'Ese correo está reservado para la administración.';
    } else {
      const existente = await db
        .prepare('SELECT id FROM usuarios WHERE correo = ? AND id != ?')
        .bind(correo, usuario.id)
        .first<{ id: string }>();
      if (existente) errores.correo = 'Ese correo ya está en uso por otra cuenta.';
    }
  }

  if (Object.keys(errores).length > 0) {
    return json({ ok: false, error: 'Revisa los campos marcados.', campos: errores }, 422);
  }

  const passwordHashFinal = nuevoHash === undefined ? (usuario.password_hash ?? null) : nuevoHash;
  const ahora = new Date().toISOString();

  await db
    .prepare(
      `UPDATE usuarios
          SET nombre = ?, correo = ?, telefono = ?, direccion_personal = ?, genero = ?, password_hash = ?, actualizado = ?
        WHERE id = ?`
    )
    .bind(nombre, correo, telefono, direccion, genero, passwordHashFinal, ahora, usuario.id)
    .run();

  return json({
    ok: true,
    mensaje: 'Datos guardados.',
    tiene_password: Boolean(passwordHashFinal),
  });
};
