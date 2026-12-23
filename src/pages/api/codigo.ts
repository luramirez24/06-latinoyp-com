import type { APIRoute } from 'astro';
import { esHoneypot, esTrampaTiempo } from '../../lib/antispam';
import { enviarTransaccional, mensajeCodigo } from '../../lib/correo';
import { entorno, secretoApp } from '../../lib/entorno';
import { ipDe, json, leerJson, texto } from '../../lib/http';
import { limitar } from '../../lib/limites';
import { codigo6, correoValido, hmacHex, normalizarCorreo } from '../../lib/seguridad';
import { hashIp } from '../../lib/sesion';

type Cuerpo = {
  correo?: string;
  nombre?: string;
  proposito?: string;
  empresa?: string;
  ts?: number | string;
};

/**
 * Envía un código de 6 dígitos por correo (Resend).
 * Propósitos públicos en Fase 1: «alta» (crear cuenta de dueño) y «entrar».
 * Respuestas: 200 ok · 422 correo inválido · 429 límite · 502 fallo de envío.
 * Honeypot y trampa de tiempo se descartan en silencio con 200.
 */
export const POST: APIRoute = async ({ request }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const cuerpo = await leerJson<Cuerpo>(request);
  if (!cuerpo) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  const proposito = cuerpo.proposito === 'entrar' ? 'entrar' : cuerpo.proposito === 'alta' ? 'alta' : null;
  if (!proposito) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  if (esHoneypot(cuerpo as Record<string, unknown>) || esTrampaTiempo(cuerpo.ts)) {
    return json({ ok: true });
  }

  const correo = normalizarCorreo(texto(cuerpo.correo, 120));
  if (!correoValido(correo)) return json({ ok: false, error: 'Escribe un correo válido.' }, 422);

  const ipHash = await hashIp(env, ipDe(request));
  const okIp = await limitar(db, ipHash, 'codigo:ip', 20, 60);
  const okCorreo = await limitar(db, await hmacHex(secretoApp(env), `correo:${correo}`), 'codigo:correo', 5, 15);
  if (!okIp || !okCorreo) {
    return json({ ok: false, error: 'Demasiadas solicitudes. Espera unos minutos e inténtalo de nuevo.' }, 429);
  }

  const usuario = await db
    .prepare('SELECT id FROM usuarios WHERE correo = ?')
    .bind(correo)
    .first<{ id: string }>();

  // En «entrar» no revelamos si el correo existe: misma respuesta siempre.
  if (proposito === 'entrar' && !usuario) return json({ ok: true });

  const id = crypto.randomUUID();
  const codigo = codigo6();
  const ahora = new Date();
  const expira = new Date(ahora.getTime() + 10 * 60 * 1000).toISOString();
  const hash = await hmacHex(secretoApp(env), `codigo:${id}:${codigo}`);

  await db
    .prepare("UPDATE codigos SET usado_en = ? WHERE correo = ? AND proposito = ? AND tipo = 'codigo' AND usado_en IS NULL")
    .bind(ahora.toISOString(), correo, proposito)
    .run();
  await db
    .prepare(
      "INSERT INTO codigos (id, correo, tipo, proposito, token_hash, expira, creado, ip_hash) VALUES (?, ?, 'codigo', ?, ?, ?, ?, ?)"
    )
    .bind(id, correo, proposito, hash, expira, ahora.toISOString(), ipHash)
    .run();

  const resultado = await enviarTransaccional(env, db, {
    tipo: 'codigo',
    para: correo,
    mensaje: mensajeCodigo(codigo, proposito),
  });

  if (!resultado.ok) {
    if (import.meta.env.DEV) {
      // En desarrollo local sin RESEND_API_KEY el código se devuelve para poder probar el flujo.
      return json({ ok: true, devCodigo: codigo, aviso: 'Resend no configurado; código visible solo en desarrollo.' });
    }
    return json(
      { ok: false, error: 'No pudimos enviar el correo en este momento. Inténtalo de nuevo en unos minutos.' },
      502
    );
  }

  return json({ ok: true });
};
