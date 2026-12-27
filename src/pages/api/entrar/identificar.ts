import type { APIRoute } from 'astro';
import { esHoneypot, esTrampaTiempo } from '../../../lib/antispam';
import { entorno, secretoApp } from '../../../lib/entorno';
import { ipDe, json, leerJson, texto } from '../../../lib/http';
import { limitar } from '../../../lib/limites';
import { correoValido, hmacHex, normalizarCorreo } from '../../../lib/seguridad';
import { hashIp } from '../../../lib/sesion';

type Cuerpo = { correo?: string; empresa?: string; ts?: number | string };

/**
 * Primer paso de /entrar: dice si el correo ya tiene cuenta para mostrar
 * las opciones de acceso sin volver a pedirlo.
 * Honeypot y trampa de tiempo se descartan en silencio (sin `existe`).
 */
export const POST: APIRoute = async ({ request }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const cuerpo = await leerJson<Cuerpo>(request);
  if (!cuerpo) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  if (esHoneypot(cuerpo as Record<string, unknown>) || esTrampaTiempo(cuerpo.ts)) {
    return json({ ok: true });
  }

  const correo = normalizarCorreo(texto(cuerpo.correo, 120));
  if (!correoValido(correo)) return json({ ok: false, error: 'Escribe un correo válido.' }, 422);

  const ipHash = await hashIp(env, ipDe(request));
  const okIp = await limitar(db, ipHash, 'identificar:ip', 60, 15);
  const okCorreo = await limitar(
    db,
    await hmacHex(secretoApp(env), `correo:${correo}`),
    'identificar:correo',
    20,
    15
  );
  if (!okIp || !okCorreo) {
    return json({ ok: false, error: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.' }, 429);
  }

  const usuario = await db
    .prepare('SELECT id, password_hash FROM usuarios WHERE correo = ?')
    .bind(correo)
    .first<{ id: string; password_hash: string | null }>();

  if (!usuario) return json({ ok: true, existe: false });
  return json({ ok: true, existe: true, tiene_password: Boolean(usuario.password_hash) });
};
