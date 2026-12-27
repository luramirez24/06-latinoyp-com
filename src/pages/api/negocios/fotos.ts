import type { APIRoute } from 'astro';
import { esAdminGeneral } from '../../../lib/admin';
import { entorno } from '../../../lib/entorno';
import { json } from '../../../lib/http';
import { limitar } from '../../../lib/limites';
import { subirArchivo } from '../../../lib/media';
import { negocioDePropietario } from '../../../lib/negocios';
import { usuarioActual } from '../../../lib/sesion';

/**
 * Sube un logo o una foto (multipart/form-data: id, tipo=logo|foto, archivo).
 * El navegador ya convirtió a WebP; el Worker valida firma real, tipo y peso.
 */
export const POST: APIRoute = async ({ request, cookies }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const usuario = await usuarioActual(db, cookies);
  if (!usuario) return json({ ok: false, error: 'Tu sesión expiró. Vuelve a entrar.' }, 401);
  if (esAdminGeneral(env, usuario)) {
    return json({ ok: false, error: 'La cuenta de administración no publica ni modifica fichas de dueño.' }, 403);
  }

  const permitido = await limitar(db, `u:${usuario.id}`, 'media', 40, 60);
  if (!permitido) return json({ ok: false, error: 'Demasiadas subidas seguidas. Espera unos minutos.' }, 429);

  const formulario = await request.formData().catch(() => null);
  if (!formulario) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  const id = String(formulario.get('id') || '');
  const tipo = String(formulario.get('tipo') || '') === 'logo' ? 'logo' : 'foto';
  const archivo = formulario.get('archivo');

  if (!id || !(archivo instanceof File)) {
    return json({ ok: false, error: 'Falta el archivo o la ficha.' }, 422);
  }

  const negocio = await negocioDePropietario(db, id, usuario.id);
  if (!negocio) return json({ ok: false, error: 'No encontramos esa ficha en tu cuenta.' }, 404);

  const resultado = await subirArchivo(env, db, negocio, archivo, tipo);
  if (!resultado.ok) return json({ ok: false, error: resultado.error || 'No pudimos guardar la imagen.' }, 422);

  return json({ ok: true, clave: resultado.clave, url: resultado.url, tipo });
};
