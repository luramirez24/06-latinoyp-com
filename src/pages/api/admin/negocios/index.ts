import type { APIRoute } from 'astro';
import { esHoneypot, esTrampaTiempo } from '../../../../lib/antispam';
import { esAdminGeneral, registrarAccionAdmin } from '../../../../lib/admin';
import { entorno } from '../../../../lib/entorno';
import { buscarZip } from '../../../../lib/geo';
import { json, leerJson, texto } from '../../../../lib/http';
import { limitar } from '../../../../lib/limites';
import { insertarNegocio, listarCategorias, validarNegocio } from '../../../../lib/negocios';
import { usuarioActual } from '../../../../lib/sesion';

/**
 * Alta de negocio desde /admin/negocios/nuevo.
 * Solo administradores generales. La ficha queda a nombre de la cuenta admin y se publica al instante.
 */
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

  const permitido = await limitar(db, `admin:${admin.id}`, 'alta:admin', 30, 60);
  if (!permitido) return json({ ok: false, error: 'Demasiadas altas seguidas. Espera unos minutos.' }, 429);

  const categorias = await listarCategorias(db);
  const zipTexto = texto(cuerpo.zip, 10);
  const zip = /^\d{5}$/.test(zipTexto) ? await buscarZip(db, zipTexto) : null;
  const { datos, errores } = validarNegocio(cuerpo, categorias, zip);
  if (!datos) return json({ ok: false, error: 'Revisa los campos marcados.', campos: errores }, 422);

  const { id, slug } = await insertarNegocio(db, admin.id, datos);
  await registrarAccionAdmin(db, admin, 'negocio:crear', 'negocio', id, datos.nombre);
  return json({ ok: true, id, slug });
};
