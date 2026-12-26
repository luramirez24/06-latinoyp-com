import type { APIRoute } from 'astro';
import { esHoneypot, esTrampaTiempo } from '../../lib/antispam';
import { entorno } from '../../lib/entorno';
import { ipDe, json, leerJson, texto } from '../../lib/http';
import { limitar } from '../../lib/limites';
import { hashIp } from '../../lib/sesion';

const MOTIVOS = new Set(['datos_falsos', 'cerrado', 'spam', 'otro']);

/** Reporte público de una ficha (datos incorrectos, cerrado, spam). Lo revisa el admin en Moderación. */
export const POST: APIRoute = async ({ request }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const cuerpo = await leerJson<{
    negocio?: string;
    motivo?: string;
    detalle?: string;
    empresa?: string;
    ts?: number | string;
  }>(request);
  if (!cuerpo) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  if (esHoneypot(cuerpo as Record<string, unknown>) || esTrampaTiempo(cuerpo.ts)) {
    return json({ ok: true });
  }

  const negocioId = texto(cuerpo.negocio, 80);
  const motivo = texto(cuerpo.motivo, 30);
  const detalle = texto(cuerpo.detalle, 500);
  if (!negocioId || !MOTIVOS.has(motivo)) {
    return json({ ok: false, error: 'Selecciona un motivo válido.' }, 422);
  }

  const ipHash = await hashIp(env, ipDe(request));
  const permitido = await limitar(db, ipHash, 'reporte:ip', 5, 60);
  if (!permitido) return json({ ok: false, error: 'Demasiados reportes seguidos. Espera una hora.' }, 429);

  const negocio = await db
    .prepare("SELECT id FROM negocios WHERE id = ? AND estado = 'activo'")
    .bind(negocioId)
    .first<{ id: string }>();
  if (!negocio) return json({ ok: false, error: 'La ficha ya no está disponible.' }, 404);

  try {
    await db
      .prepare(
        `INSERT INTO reportes (id, negocio_id, motivo, detalle, estado, ip_hash, creado)
         VALUES (?, ?, ?, ?, 'nuevo', ?, ?)`
      )
      .bind(crypto.randomUUID(), negocioId, motivo, detalle || null, ipHash, new Date().toISOString())
      .run();
  } catch {
    return json({ ok: false, error: 'No pudimos registrar el reporte. Inténtalo de nuevo.' }, 500);
  }

  return json({ ok: true });
};
