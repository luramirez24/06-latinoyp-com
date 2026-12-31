import type { APIRoute } from 'astro';
import { esHoneypot, esTrampaTiempo } from '../../../../lib/antispam';
import { esAdminGeneral, registrarAccionAdmin } from '../../../../lib/admin';
import { entorno } from '../../../../lib/entorno';
import { buscarZip } from '../../../../lib/geo';
import { json, leerJson, texto } from '../../../../lib/http';
import { actualizarNegocio, listarCategorias, obtenerNegocioPorId, validarNegocio } from '../../../../lib/negocios';
import { usuarioActual } from '../../../../lib/sesion';

/** Edición de cualquier ficha desde /admin/negocios/[id]. Solo administradores generales. */
export const POST: APIRoute = async ({ request, cookies }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const admin = await usuarioActual(db, cookies).catch(() => null);
  if (!admin) return json({ ok: false, error: 'Sesión requerida.' }, 401);
  if (!esAdminGeneral(env, admin)) return json({ ok: false, error: 'No autorizado.' }, 403);

  const cuerpo = await leerJson<Record<string, unknown>>(request);
  if (!cuerpo) return json({ ok: false, error: 'Solicitud inválida.' }, 400);
  if (esHoneypot(cuerpo) || esTrampaTiempo(cuerpo.ts)) return json({ ok: true });

  const id = texto(cuerpo.id, 80);
  const negocio = id ? await obtenerNegocioPorId(db, id) : null;
  if (!negocio) return json({ ok: false, error: 'No encontramos esa ficha.' }, 404);

  const categorias = await listarCategorias(db);
  const zipTexto = texto(cuerpo.zip, 10);
  const zip = /^\d{5}$/.test(zipTexto) ? await buscarZip(db, zipTexto) : null;
  const { datos, errores } = validarNegocio(cuerpo, categorias, zip);
  if (!datos) return json({ ok: false, error: 'Revisa los campos marcados.', campos: errores }, 422);

  await actualizarNegocio(db, negocio.id, negocio.propietario_id, datos);
  await registrarAccionAdmin(db, admin, 'negocio:editar', 'negocio', negocio.id, datos.nombre);
  return json({ ok: true });
};
