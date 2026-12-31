export const prerender = false;

import type { APIRoute } from 'astro';
import { esHoneypot, esTrampaTiempo } from '../../lib/antispam';
import { entorno } from '../../lib/entorno';
import { registrarLeadServicioHub } from '../../lib/hub';
import { ipDe, json, leerJson } from '../../lib/http';
import { limitar } from '../../lib/limites';
import { enviarResend } from '../../lib/resend';
import { esPitchServicio, mensajeLeadServicio, validarSolicitudServicio } from '../../lib/servicios';
import { hashIp } from '../../lib/sesion';

/**
 * Formulario de /servicios/ (logo y página web).
 * Anti-spam: honeypot, trampa de tiempo, límite 6/h por IP hasheada, filtro de pitch,
 * validación en servidor y escape HTML en el correo. Si algo se descarta, responde ok:true en silencio.
 */
export const POST: APIRoute = async ({ request }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const cuerpo = await leerJson<Record<string, unknown>>(request);
  if (!cuerpo) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  if (esHoneypot(cuerpo) || esTrampaTiempo(cuerpo.ts)) return json({ ok: true });

  const ipHash = await hashIp(env, ipDe(request));
  const permitido = await limitar(db, ipHash, 'servicios:ip', 6, 60);
  if (!permitido) {
    return json(
      { ok: false, error: 'Demasiadas solicitudes seguidas. Espera una hora o escríbenos a soporte@latinoyp.com.' },
      429
    );
  }

  const { datos, errores } = validarSolicitudServicio(cuerpo);
  if (!datos) return json({ ok: false, error: 'Revisa los campos marcados.', campos: errores }, 422);

  if (esPitchServicio(datos.mensaje)) return json({ ok: true });

  if (!env.RESEND_API_KEY) {
    return json(
      { ok: false, error: 'El formulario no está disponible en este momento. Escríbenos a soporte@latinoyp.com.' },
      503
    );
  }

  const destino = env.CONTACT_EMAIL || 'soporte@latinoyp.com';
  const envio = await enviarResend(env, mensajeLeadServicio(datos, destino));
  if (!envio.ok) {
    console.error('[servicios]', envio.detalle.slice(0, 160));
    return json(
      { ok: false, error: 'No pudimos enviar tu solicitud. Inténtalo de nuevo o escríbenos a soporte@latinoyp.com.' },
      502
    );
  }

  await registrarLeadServicioHub(env, {
    nombre: datos.nombre,
    negocio: datos.negocio,
    whatsapp: datos.whatsapp,
    correo: datos.correo,
    servicio: datos.servicio,
    mensaje: datos.mensaje,
    visitorId: cuerpo.visitor_id,
    sessionId: cuerpo.session_id,
    device: cuerpo.device,
    pagina: cuerpo.pagina,
  });

  return json({ ok: true });
};
