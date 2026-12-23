import type { Entorno } from './tipos';

export type CorreoSalida = {
  para: string;
  asunto: string;
  html: string;
  texto: string;
  responderA?: string;
};

export type ResultadoEnvio = { ok: boolean; id?: string; detalle: string };

/**
 * Correo transaccional inmediato con Resend (código de 6 dígitos, enlace mágico
 * y confirmación de alta). Remitente por defecto: LatinoYP <notificaciones@tuwebeconomica.com>.
 */
export async function enviarResend(env: Entorno | null, correo: CorreoSalida): Promise<ResultadoEnvio> {
  const apiKey = env?.RESEND_API_KEY;
  if (!apiKey) return { ok: false, detalle: 'Resend sin credenciales configuradas' };

  const from = env?.RESEND_FROM || 'LatinoYP <notificaciones@tuwebeconomica.com>';
  const cuerpo: Record<string, unknown> = {
    from,
    to: [correo.para],
    subject: correo.asunto,
    html: correo.html,
    text: correo.texto,
  };
  if (correo.responderA) cuerpo.reply_to = correo.responderA;
  if (env?.CONTACT_EMAIL) cuerpo.reply_to = cuerpo.reply_to || env.CONTACT_EMAIL;

  try {
    const respuesta = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify(cuerpo),
    });

    if (!respuesta.ok) {
      const detalle = (await respuesta.text().catch(() => '')).slice(0, 300);
      return { ok: false, detalle: `Resend ${respuesta.status}: ${detalle}` };
    }
    const datos = (await respuesta.json().catch(() => ({}))) as { id?: string };
    return { ok: true, id: datos.id, detalle: 'enviado' };
  } catch (error) {
    return { ok: false, detalle: error instanceof Error ? error.message : 'error de red' };
  }
}
