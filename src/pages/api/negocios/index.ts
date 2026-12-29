import type { APIRoute } from 'astro';
import { esHoneypot, esTrampaTiempo } from '../../../lib/antispam';
import { enviarTransaccional, mensajeBienvenida } from '../../../lib/correo';
import { urlSitio } from '../../../data/siteConfig';
import { esAdminGeneral } from '../../../lib/admin';
import { entorno, secretoApp } from '../../../lib/entorno';
import { registrarAltaNegocioHub } from '../../../lib/hub';
import { buscarZip } from '../../../lib/geo';
import { ipDe, json, leerJson, texto } from '../../../lib/http';
import { limitar } from '../../../lib/limites';
import {
  insertarNegocio,
  listarCategorias,
  validarNegocio,
} from '../../../lib/negocios';
import { aleatorio, hmacHex } from '../../../lib/seguridad';
import { hashIp, usuarioActual } from '../../../lib/sesion';

/**
 * Alta gratuita de una ficha (requiere sesión verificada con código).
 * Publica de inmediato y envía el correo de bienvenida con enlace mágico al panel.
 */
export const POST: APIRoute = async ({ request, cookies }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const usuario = await usuarioActual(db, cookies);
  if (!usuario) return json({ ok: false, error: 'Tu sesión expiró. Vuelve a verificar tu correo.' }, 401);
  if (esAdminGeneral(env, usuario)) {
    return json({ ok: false, error: 'La cuenta de administración no publica ni modifica fichas de dueño.' }, 403);
  }

  const cuerpo = await leerJson<Record<string, unknown>>(request);
  if (!cuerpo) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  // Descarte silencioso para bots.
  if (esHoneypot(cuerpo) || esTrampaTiempo(cuerpo.ts)) return json({ ok: true });

  const ipHash = await hashIp(env, ipDe(request));
  const okIp = await limitar(db, ipHash, 'alta:ip', 6, 60);
  const okUsuario = await limitar(db, `u:${usuario.id}`, 'alta:usuario', 8, 60);
  if (!okIp || !okUsuario) {
    return json({ ok: false, error: 'Demasiadas altas seguidas. Espera una hora e inténtalo de nuevo.' }, 429);
  }

  const categorias = await listarCategorias(db);
  const zipTexto = texto(cuerpo.zip, 10);
  const zip = /^\d{5}$/.test(zipTexto) ? await buscarZip(db, zipTexto) : null;
  const { datos, errores } = validarNegocio(cuerpo, categorias, zip);
  if (!datos) {
    return json({ ok: false, error: 'Revisa los campos marcados.', campos: errores }, 422);
  }

  const { id, slug } = await insertarNegocio(db, usuario.id, datos);

  // Panel interno de Tu Web Económica (D1 HUB_DB): guarda el lead del alta y su form_submit.
  // Solo se ejecuta cuando la ficha ya quedó insertada en D1 local; si el hub falla, el alta sigue.
  const categoriaNombre = categorias.find((c) => c.id === datos.categoria_id)?.nombre || datos.categoria_id;
  await registrarAltaNegocioHub(env, {
    usuario,
    negocio: {
      id,
      slug,
      nombre: datos.nombre,
      categoria: categoriaNombre,
      ciudad: datos.ciudad,
      estado_us: datos.estado_us,
      zip: datos.zip,
      whatsapp: datos.whatsapp,
      telefono: datos.telefono,
    },
    visitorId: cuerpo.visitor_id,
    sessionId: cuerpo.session_id,
    device: cuerpo.device,
    pagina: cuerpo.pagina,
  });

  // Enlace mágico de edición (un solo uso, 30 minutos) para el correo de bienvenida.
  const token = aleatorio(32);
  const ahora = new Date();
  const expira = new Date(ahora.getTime() + 30 * 60 * 1000).toISOString();
  const hash = await hmacHex(secretoApp(env), `magico:${token}`);
  await db
    .prepare(
      "INSERT INTO codigos (id, correo, tipo, proposito, token_hash, negocio_id, expira, creado, ip_hash) VALUES (?, ?, 'magico', 'panel', ?, ?, ?, ?, ?)"
    )
    .bind(crypto.randomUUID(), usuario.correo, hash, id, expira, ahora.toISOString(), ipHash)
    .run();

  const sitio = urlSitio(env);
  await enviarTransaccional(env, db, {
    tipo: 'bienvenida',
    para: usuario.correo,
    negocioId: id,
    mensaje: mensajeBienvenida({
      negocio: datos.nombre,
      fichaUrl: `${sitio}/${slug}/`,
      panelUrl: `${sitio}/entrar/enlace?token=${token}`,
    }),
  });

  return json({ ok: true, id, slug });
};
