import type { APIRoute } from 'astro';
import { esHoneypot, esTrampaTiempo } from '../../../lib/antispam';
import { enviarTransaccional, mensajeMagico } from '../../../lib/correo';
import { urlSitio } from '../../../data/siteConfig';
import { entorno, secretoApp } from '../../../lib/entorno';
import { ipDe, json, leerJson, texto } from '../../../lib/http';
import { limitar } from '../../../lib/limites';
import { aleatorio, correoValido, hmacHex, normalizarCorreo } from '../../../lib/seguridad';
import { hashIp } from '../../../lib/sesion';
import { rutaInternaSegura } from '../../../lib/redireccion';

type Cuerpo = { correo?: string; empresa?: string; ts?: number | string; next?: string };

/**
 * Solicita un enlace mágico de un solo uso para entrar al panel (30 minutos).
 * Se envía por Resend. La respuesta es genérica para no revelar si el correo existe.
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
  const okIp = await limitar(db, ipHash, 'enlace:ip', 15, 60);
  const okCorreo = await limitar(db, await hmacHex(secretoApp(env), `correo:${correo}`), 'enlace:correo', 4, 15);
  if (!okIp || !okCorreo) {
    return json({ ok: false, error: 'Demasiadas solicitudes. Espera unos minutos e inténtalo de nuevo.' }, 429);
  }

  const usuario = await db
    .prepare('SELECT id, nombre FROM usuarios WHERE correo = ?')
    .bind(correo)
    .first<{ id: string; nombre: string | null }>();

  if (!usuario) return json({ ok: true });

  const token = aleatorio(32);
  const id = crypto.randomUUID();
  const ahora = new Date();
  const expira = new Date(ahora.getTime() + 30 * 60 * 1000).toISOString();
  const hash = await hmacHex(secretoApp(env), `magico:${token}`);

  await db
    .prepare("UPDATE codigos SET usado_en = ? WHERE correo = ? AND tipo = 'magico' AND usado_en IS NULL")
    .bind(ahora.toISOString(), correo)
    .run();
  await db
    .prepare(
      "INSERT INTO codigos (id, correo, tipo, proposito, token_hash, expira, creado, ip_hash) VALUES (?, ?, 'magico', 'panel', ?, ?, ?, ?)"
    )
    .bind(id, correo, hash, expira, ahora.toISOString(), ipHash)
    .run();

  const siguiente = rutaInternaSegura(cuerpo.next);
  const enlace = `${urlSitio(env)}/entrar/enlace?token=${token}${siguiente ? `&next=${encodeURIComponent(siguiente)}` : ''}`;
  const resultado = await enviarTransaccional(env, db, {
    tipo: 'magico',
    para: correo,
    mensaje: mensajeMagico(enlace, usuario.nombre),
  });

  if (!resultado.ok) {
    if (import.meta.env.DEV) return json({ ok: true, devEnlace: enlace });
    return json(
      { ok: false, error: 'No pudimos enviar el correo en este momento. Inténtalo de nuevo en unos minutos.' },
      502
    );
  }
  return json({ ok: true });
};
