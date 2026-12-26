import type { APIRoute } from 'astro';
import { esHoneypot, esTrampaTiempo } from '../../../lib/antispam';
import { entorno, secretoApp } from '../../../lib/entorno';
import { ipDe, json, leerJson, texto } from '../../../lib/http';
import { limitar } from '../../../lib/limites';
import { correoValido, hmacHex, normalizarCorreo, verificarPassword } from '../../../lib/seguridad';
import { crearSesion, hashIp } from '../../../lib/sesion';
import { destinoTrasEntrar } from '../../../lib/redireccion';
import type { Usuario } from '../../../lib/tipos';

type Cuerpo = {
  correo?: string;
  password?: string;
  empresa?: string;
  ts?: number | string;
  next?: string;
};

/** Acceso opcional con correo y contraseña (solo si la cuenta definió una en Mi cuenta). */
export const POST: APIRoute = async ({ request, cookies, url }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const cuerpo = await leerJson<Cuerpo>(request);
  if (!cuerpo) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  if (esHoneypot(cuerpo as Record<string, unknown>) || esTrampaTiempo(cuerpo.ts)) {
    return json({ ok: true });
  }

  const correo = normalizarCorreo(texto(cuerpo.correo, 120));
  const password = typeof cuerpo.password === 'string' ? cuerpo.password.slice(0, 200) : '';
  if (!correoValido(correo) || !password) {
    return json({ ok: false, error: 'Escribe tu correo y tu contraseña.' }, 422);
  }

  const ipHash = await hashIp(env, ipDe(request));
  const okIp = await limitar(db, ipHash, 'password:ip', 20, 15);
  const okCorreo = await limitar(
    db,
    await hmacHex(secretoApp(env), `correo:${correo}`),
    'password:correo',
    8,
    15
  );
  if (!okIp || !okCorreo) {
    return json({ ok: false, error: 'Demasiados intentos. Espera 15 minutos e inténtalo de nuevo.' }, 429);
  }

  const usuario = await db
    .prepare(
      'SELECT id, correo, nombre, telefono, rol, correo_verificado, password_hash FROM usuarios WHERE correo = ?'
    )
    .bind(correo)
    .first<Usuario>();

  const valida = usuario?.password_hash ? await verificarPassword(password, usuario.password_hash) : false;
  if (!usuario || !valida) {
    return json(
      { ok: false, error: 'Correo o contraseña incorrectos. Si aún no defines contraseña, entra con código o enlace mágico.' },
      401
    );
  }

  await crearSesion(db, cookies, usuario.id, url.protocol === 'https:');
  return json({ ok: true, siguiente: destinoTrasEntrar(env, usuario, cuerpo.next) });
};
