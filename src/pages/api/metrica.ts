import type { APIRoute } from 'astro';
import { entorno } from '../../lib/entorno';
import { ipDe, leerJson, texto } from '../../lib/http';
import { limitar } from '../../lib/limites';
import { registrarClic } from '../../lib/negocios';
import { hashIp } from '../../lib/sesion';

const TIPOS = new Set(['whatsapp', 'telefono', 'sms', 'como_llegar', 'compartir']);

/**
 * Registro ligero de clics de contacto (sendBeacon desde la ficha).
 * Sin cookies ni datos personales: solo suma 1 al contador del día.
 * Responde siempre 204 para no estorbar la navegación.
 */
export const POST: APIRoute = async ({ request }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return new Response(null, { status: 204 });

  const cuerpo = await leerJson<{ negocio?: string; tipo?: string }>(request);
  const negocioId = texto(cuerpo?.negocio, 60);
  const tipo = texto(cuerpo?.tipo, 20);
  if (!negocioId || !TIPOS.has(tipo)) return new Response(null, { status: 204 });

  try {
    const ipHash = await hashIp(env, ipDe(request));
    const permitido = await limitar(db, ipHash, 'metrica', 240, 60);
    if (!permitido) return new Response(null, { status: 204 });

    const negocio = await db
      .prepare("SELECT id, zona_horaria FROM negocios WHERE id = ? AND estado = 'activo'")
      .bind(negocioId)
      .first<{ id: string; zona_horaria: string }>();
    if (negocio) await registrarClic(db, negocio, tipo);
  } catch {
    /* una métrica perdida nunca debe afectar al visitante */
  }
  return new Response(null, { status: 204 });
};
