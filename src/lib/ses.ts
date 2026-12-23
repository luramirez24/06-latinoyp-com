import { hex, hmacBinario, sha256 } from './seguridad';
import type { Entorno } from './tipos';
import type { CorreoSalida, ResultadoEnvio } from './resend';

const codificador = new TextEncoder();

type Firma = { url: string; headers: Record<string, string>; cuerpo: string };

/** Firma AWS Signature Version 4 para SES v2 (sin SDK: Web Crypto + fetch). */
async function firmarSES(region: string, accessKey: string, secretKey: string, cuerpo: string): Promise<Firma> {
  const host = `email.${region}.amazonaws.com`;
  const ruta = '/v2/email/outbound-emails';
  const amzDate = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
  const fecha = amzDate.slice(0, 8);
  const payloadHash = await sha256(cuerpo);

  const canonicos = [
    'content-type:application/json',
    `host:${host}`,
    `x-amz-content-sha256:${payloadHash}`,
    `x-amz-date:${amzDate}`,
    '',
  ].join('\n');
  const firmados = 'content-type;host;x-amz-content-sha256;x-amz-date';

  const peticion = ['POST', ruta, '', canonicos, firmados, payloadHash].join('\n');
  const alcance = `${fecha}/${region}/ses/aws4_request`;
  const paraFirmar = ['AWS4-HMAC-SHA256', amzDate, alcance, await sha256(peticion)].join('\n');

  let clave = await hmacBinario(codificador.encode(`AWS4${secretKey}`), fecha);
  clave = await hmacBinario(new Uint8Array(clave), region);
  clave = await hmacBinario(new Uint8Array(clave), 'ses');
  clave = await hmacBinario(new Uint8Array(clave), 'aws4_request');
  const firma = hex(await hmacBinario(new Uint8Array(clave), paraFirmar));

  return {
    url: `https://${host}${ruta}`,
    headers: {
      'content-type': 'application/json',
      'x-amz-date': amzDate,
      'x-amz-content-sha256': payloadHash,
      authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${alcance}, SignedHeaders=${firmados}, Signature=${firma}`,
    },
    cuerpo,
  };
}

/**
 * Amazon SES v2 (us-east-2) — se usa EXCLUSIVAMENTE para el recordatorio mensual
 * del Cron (día 1 de cada mes), para no gastar el límite diario de Resend.
 * Remitente: LatinoYP <hola@latinoyp.com>.
 */
export async function enviarSES(env: Entorno | null, correo: CorreoSalida): Promise<ResultadoEnvio> {
  if (!env?.AWS_ACCESS_KEY_ID || !env?.AWS_SECRET_ACCESS_KEY) {
    return { ok: false, detalle: 'SES sin credenciales configuradas' };
  }

  const region = env.AWS_REGION || 'us-east-2';
  const remitente = env.SES_FROM_EMAIL || 'hola@latinoyp.com';
  const nombre = env.SES_FROM_NOMBRE || 'LatinoYP';

  const cuerpo = JSON.stringify({
    FromEmailAddress: `${nombre} <${remitente}>`,
    Destination: { ToAddresses: [correo.para] },
    ReplyToAddresses: correo.responderA || env.CONTACT_EMAIL ? [correo.responderA || env.CONTACT_EMAIL!] : undefined,
    Content: {
      Simple: {
        Subject: { Data: correo.asunto, Charset: 'UTF-8' },
        Body: {
          Html: { Data: correo.html, Charset: 'UTF-8' },
          Text: { Data: correo.texto, Charset: 'UTF-8' },
        },
      },
    },
  });

  try {
    const firma = await firmarSES(region, env.AWS_ACCESS_KEY_ID, env.AWS_SECRET_ACCESS_KEY, cuerpo);
    const respuesta = await fetch(firma.url, { method: 'POST', headers: firma.headers, body: firma.cuerpo });

    if (!respuesta.ok) {
      const detalle = (await respuesta.text().catch(() => '')).slice(0, 300);
      return { ok: false, detalle: `SES ${respuesta.status}: ${detalle}` };
    }
    const datos = (await respuesta.json().catch(() => ({}))) as { MessageId?: string };
    return { ok: true, id: datos.MessageId, detalle: 'enviado' };
  } catch (error) {
    return { ok: false, detalle: error instanceof Error ? error.message : 'error de red' };
  }
}
