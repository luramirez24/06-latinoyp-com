import type { APIRoute } from 'astro';
import { esAdminGeneral } from '../../../lib/admin';
import { entorno } from '../../../lib/entorno';
import { json, leerJson } from '../../../lib/http';
import { aplicarImpulsos } from '../../../lib/impulsos';
import { limitar } from '../../../lib/limites';
import { usuarioActual } from '../../../lib/sesion';

/** Aplica 1 impulso de 24 h a una ficha (`negocio_id`) o a todas las fichas (`todos: true`). */
export const POST: APIRoute = async ({ request, cookies }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const usuario = await usuarioActual(db, cookies).catch(() => null);
  if (!usuario) return json({ ok: false, error: 'Tu sesión expiró. Vuelve a entrar.' }, 401);
  if (esAdminGeneral(env, usuario)) {
    return json({ ok: false, error: 'La cuenta de administración no publica ni modifica fichas de dueño.' }, 403);
  }

  const cuerpo = await leerJson<{ negocio_id?: string; todos?: boolean }>(request);
  if (!cuerpo) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  const permitido = await limitar(db, `u:${usuario.id}`, 'impulsos', 40, 60);
  if (!permitido) return json({ ok: false, error: 'Demasiados intentos seguidos. Espera un momento.' }, 429);

  const resultado = await aplicarImpulsos(db, usuario.id, {
    negocioId: typeof cuerpo.negocio_id === 'string' ? cuerpo.negocio_id.trim().slice(0, 80) : undefined,
    todos: cuerpo.todos === true,
  });
  if (!resultado.ok) return json({ ok: false, error: resultado.error }, resultado.status);

  return json({
    ok: true,
    saldo: resultado.saldo,
    aplicados: resultado.aplicados,
    fin: resultado.fin,
    mensaje:
      resultado.aplicados === 1
        ? 'Impulso aplicado: tu ficha tendrá más visibilidad por 24 horas.'
        : `Impulsos aplicados a ${resultado.aplicados} fichas por 24 horas.`,
  });
};
