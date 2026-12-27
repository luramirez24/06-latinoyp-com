import type { APIRoute } from 'astro';
import { esHoneypot, esTrampaTiempo } from '../../../lib/antispam';
import { esAdminGeneral } from '../../../lib/admin';
import { entorno } from '../../../lib/entorno';
import { buscarZip } from '../../../lib/geo';
import { json, leerJson, texto } from '../../../lib/http';
import {
  actualizarNegocio,
  listarCategorias,
  negocioDePropietario,
  validarNegocio,
} from '../../../lib/negocios';
import { usuarioActual } from '../../../lib/sesion';

/** Edita una ficha propia. Solo el dueño autenticado; nunca toca estado, insignias ni slug. */
export const POST: APIRoute = async ({ request, cookies }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const usuario = await usuarioActual(db, cookies);
  if (!usuario) return json({ ok: false, error: 'Tu sesión expiró. Vuelve a entrar.' }, 401);
  if (esAdminGeneral(env, usuario)) {
    return json({ ok: false, error: 'La cuenta de administración no publica ni modifica fichas de dueño.' }, 403);
  }

  const cuerpo = await leerJson<Record<string, unknown>>(request);
  if (!cuerpo) return json({ ok: false, error: 'Solicitud inválida.' }, 400);
  if (esHoneypot(cuerpo) || esTrampaTiempo(cuerpo.ts)) return json({ ok: true });

  const id = texto(cuerpo.id, 60);
  const negocio = id ? await negocioDePropietario(db, id, usuario.id) : null;
  if (!negocio) return json({ ok: false, error: 'No encontramos esa ficha en tu cuenta.' }, 404);

  const categorias = await listarCategorias(db);
  const zipTexto = texto(cuerpo.zip, 10);
  const zip = /^\d{5}$/.test(zipTexto) ? await buscarZip(db, zipTexto) : null;
  const { datos, errores } = validarNegocio(cuerpo, categorias, zip);
  if (!datos) return json({ ok: false, error: 'Revisa los campos marcados.', campos: errores }, 422);

  await actualizarNegocio(db, negocio.id, usuario.id, datos);
  return json({ ok: true });
};
