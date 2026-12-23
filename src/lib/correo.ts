import { SITIO, urlSitio } from '../data/siteConfig';
import { escaparHtml } from './http';
import { enviarResend, type CorreoSalida, type ResultadoEnvio } from './resend';
import { enviarSES } from './ses';
import type { D1, Entorno } from './tipos';

/* ------------------------------------------------------------------ */
/* Plantilla visual                                                    */
/* ------------------------------------------------------------------ */

type Bloque = { titulo?: string; html: string };

const boton = (url: string, etiqueta: string, color = '#c4471f') =>
  `<a href="${escaparHtml(url)}" target="_blank" rel="noopener" style="display:inline-block;padding:13px 22px;border-radius:12px;background:${color};color:#ffffff;font:700 15px/1.2 -apple-system,Segoe UI,Roboto,sans-serif;text-decoration:none;">${escaparHtml(etiqueta)}</a>`;

const parrafo = (html: string) =>
  `<p style="margin:0 0 12px;font:400 15px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;color:#16211d;">${html}</p>`;

export function plantilla(titulo: string, bloques: Bloque[], pieHtml = '') {
  const cuerpo = bloques
    .map(
      (b) => `
      <tr><td style="padding:16px 0 0;">
        ${b.titulo ? `<p style="margin:0 0 8px;font:700 11px/1.2 -apple-system,Segoe UI,Roboto,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#0e4a42;">${escaparHtml(b.titulo)}</p>` : ''}
        ${b.html}
      </td></tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="es-US"><body style="margin:0;background:#faf7f1;padding:24px 12px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e4ded3;border-radius:16px;overflow:hidden;">
    <tr><td style="padding:20px 24px;border-bottom:3px solid #c4471f;background:#ffffff;">
      <a href="${escaparHtml(urlSitio(null))}" target="_blank" rel="noopener" style="font:700 20px/1 Georgia,'Times New Roman',serif;letter-spacing:-.02em;color:#16211d;text-decoration:none;">Latino<span style="color:#c4471f;">YP</span><span style="color:#5f6d66;font-weight:400;">.com</span></a>
      <p style="margin:6px 0 0;font:600 10px/1 -apple-system,Segoe UI,Roboto,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#5f6d66;">${escaparHtml(titulo)}</p>
    </td></tr>
    <tr><td style="padding:8px 24px 20px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${cuerpo}</table>
      ${pieHtml ? `<p style="margin:16px 0 0;font:400 12px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;color:#5f6d66;">${pieHtml}</p>` : ''}
    </td></tr>
    <tr><td style="padding:14px 24px;border-top:1px solid #e4ded3;background:#faf7f1;font:400 11px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;color:#5f6d66;">
      <a href="${escaparHtml(urlSitio(null))}" target="_blank" rel="noopener" style="color:#0e4a42;text-decoration:underline;">LatinoYP.com</a> · Directorio de negocios latinos en Estados Unidos.<br>
      ¿Dudas o comentarios? Escríbenos a <a href="mailto:${SITIO.correo}" style="color:#0e4a42;">${SITIO.correo}</a>.
    </td></tr>
  </table>
</body></html>`;
}

/* ------------------------------------------------------------------ */
/* Plantillas por tipo                                                 */
/* ------------------------------------------------------------------ */

export type Mensaje = Omit<CorreoSalida, 'para'>;

export function mensajeCodigo(codigo: string, proposito: string): Mensaje {
  const intro =
    proposito === 'alta'
      ? 'Confirma tu correo para publicar tu ficha gratis en LatinoYP.com.'
      : proposito === 'resena'
        ? 'Usa este código para publicar tu reseña en LatinoYP.com.'
        : 'Usa este código para entrar a tu panel de LatinoYP.com.';

  const html = plantilla('Tu código de verificación', [
    {
      html: parrafo(intro) + `
      <div style="margin:14px 0;padding:16px;border-radius:12px;background:#fdf3dc;border:1px solid #f2d79a;text-align:center;">
        <span style="font:800 34px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.28em;color:#16211d;">${escaparHtml(codigo)}</span>
      </div>
      <p style="margin:0;font:400 13px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;color:#5f6d66;">El código vence en 10 minutos y se puede usar una sola vez. Si no lo pediste, ignora este correo.</p>`,
    },
  ]);

  return {
    asunto: `Tu código para LatinoYP: ${codigo}`,
    html,
    texto: `${intro}\n\nTu código: ${codigo}\n\nVence en 10 minutos. Si no lo pediste, ignora este correo.`,
  };
}

export function mensajeMagico(url: string, nombre?: string | null): Mensaje {
  const saludo = nombre ? `Hola, ${escaparHtml(nombre)}:` : 'Hola:';
  const html = plantilla('Entra a tu panel', [
    {
      html:
        parrafo(`${saludo} pide este enlace para entrar a tu panel de LatinoYP sin contraseña.`) +
        `<div style="margin:16px 0 14px;">${boton(url, 'Entrar a mi panel')}</div>
        <p style="margin:0;font:400 13px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;color:#5f6d66;">El enlace vence en 30 minutos y se puede usar una sola vez. Si no lo pediste, ignora este correo.</p>
        <p style="margin:8px 0 0;font:400 12px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;color:#5f6d66;word-break:break-all;">${escaparHtml(url)}</p>`,
    },
  ]);
  return {
    asunto: 'Tu enlace para entrar a LatinoYP',
    html,
    texto: `Entra a tu panel de LatinoYP con este enlace (vence en 30 minutos, un solo uso):\n\n${url}\n\nSi no lo pediste, ignora este correo.`,
  };
}

export function mensajeBienvenida(datos: { negocio: string; fichaUrl: string; panelUrl: string }): Mensaje {
  const html = plantilla('Tu ficha ya está activa', [
    {
      html:
        parrafo(`¡Listo! La ficha de <strong>${escaparHtml(datos.negocio)}</strong> ya está publicada en LatinoYP.com y cualquier persona puede encontrarla, llamarte o escribirte por WhatsApp sin registrarse.`) +
        `<div style="margin:16px 0 6px;display:flex;gap:10px;flex-wrap:wrap;">${boton(datos.fichaUrl, 'Ver mi ficha')}&nbsp;&nbsp;${boton(datos.panelUrl, 'Ir a mi panel', '#0e4a42')}</div>`,
    },
    {
      titulo: 'Para que tu ficha rinda más',
      html: `<ul style="margin:0;padding:0 0 0 18px;font:400 15px/1.7 -apple-system,Segoe UI,Roboto,sans-serif;color:#16211d;">
        <li>Entra a tu panel con el botón de arriba (el enlace vence en 30 minutos; si caduca, pide otro en LatinoYP.com/entrar).</li>
        <li>Agrega tu logo y hasta 6 fotos de tu negocio.</li>
        <li>Completa tu horario para que aparezca «Abierto ahora» cuando te toca.</li>
        <li>Comparte tu ficha con tus clientes por WhatsApp.</li>
      </ul>`,
    },
    {
      titulo: 'Una comunidad que se sostiene junta',
      html: parrafo(
        'LatinoYP no tiene anuncios invasivos: se sostiene con el apoyo voluntario de los negocios. Muy pronto vas a poder invitarnos un café desde tu panel (tú eliges el monto, desde $3 USD al mes) y llevar la insignia ☕ Apoya la comunidad. Es totalmente opcional: tu ficha sigue gratis.'
      ),
    },
  ]);

  return {
    asunto: `Tu ficha «${datos.negocio}» ya está activa en LatinoYP`,
    html,
    texto:
      `¡Listo! La ficha de ${datos.negocio} ya está publicada en LatinoYP.com.\n\nVer mi ficha: ${datos.fichaUrl}\nIr a mi panel (vence en 30 minutos): ${datos.panelUrl}\n\nAgrega tu logo, fotos y horario desde tu panel.`,
  };
}

export function mensajeRecordatorio(datos: {
  negocio: string;
  panelUrl: string;
  fichaUrl: string;
  apoyoUrl: string;
  bajaUrl: string;
  yaApoya: boolean;
}): Mensaje {
  const html = plantilla('Tu ficha sigue activa', [
    {
      html: parrafo(
        datos.yaApoya
          ? `Gracias por apoyar a la comunidad. Tu ficha <strong>${escaparHtml(datos.negocio)}</strong> sigue activa en LatinoYP.com. Si cambió tu horario, tus fotos o tu teléfono, puedes actualizarla en un minuto.`
          : `Tu ficha <strong>${escaparHtml(datos.negocio)}</strong> sigue activa en LatinoYP.com. Si cambió tu horario, tus fotos o tu teléfono, puedes actualizarla en un minuto.`
      ) + `<div style="margin:16px 0 6px;">${boton(datos.panelUrl, 'Revisar mi ficha', '#0e4a42')}</div>`,
    },
    ...(datos.yaApoya
      ? []
      : [
          {
            titulo: '¿Nos invitas un café?',
            html:
              parrafo(
                'LatinoYP no tiene anuncios invasivos y se sostiene gracias a nuestra comunidad: ¿nos invitas un café desde $3 USD/mes (sugerido $5 USD) para mantener tu ficha con la insignia ☕ Apoya la comunidad? Tú eliges el monto y puedes cancelar cuando quieras.'
              ) + `<div style="margin:14px 0 6px;">${boton(datos.apoyoUrl, 'Apoyar a la comunidad')}</div>`,
          },
        ]),
  ]);

  const htmlConBaja = html.replace(
    '¿Dudas o comentarios?',
    `<a href="${escaparHtml(datos.bajaUrl)}" target="_blank" rel="noopener" style="color:#5f6d66;text-decoration:underline;">Dejar de recibir recordatorios</a> · ¿Dudas o comentarios?`
  );

  return {
    asunto: datos.yaApoya ? `Tu ficha «${datos.negocio}» sigue activa` : `Tu ficha sigue activa · ¿nos invitas un café?`,
    html: htmlConBaja,
    texto:
      `Tu ficha ${datos.negocio} sigue activa en LatinoYP.com.\n\nRevisar mi ficha: ${datos.panelUrl}\n` +
      (datos.yaApoya ? '' : `\n¿Nos invitas un café desde $3 USD/mes (sugerido $5 USD)? ${datos.apoyoUrl}\n`) +
      `\nDejar de recibir recordatorios: ${datos.bajaUrl}\nLatinoYP.com${SITIO.direccionPostal ? ` · ${SITIO.direccionPostal}` : ''}`,
  };
}

/* ------------------------------------------------------------------ */
/* Registro y envío                                                    */
/* ------------------------------------------------------------------ */

export type RegistroEnvio = {
  tipo: string;
  proveedor: 'resend' | 'ses';
  destino: string;
  negocioId?: string | null;
  periodo?: string | null;
  estado: 'enviado' | 'error' | 'omitido';
  proveedorId?: string | null;
  detalle?: string | null;
};

export async function registrarEnvio(db: D1, r: RegistroEnvio) {
  try {
    await db
      .prepare(
        `INSERT INTO envios (id, tipo, proveedor, destino, negocio_id, periodo, estado, proveedor_id, detalle, creado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        crypto.randomUUID(),
        r.tipo,
        r.proveedor,
        r.destino,
        r.negocioId || null,
        r.periodo || null,
        r.estado,
        r.proveedorId || null,
        (r.detalle || '').slice(0, 300) || null,
        new Date().toISOString()
      )
      .run();
  } catch {
    /* el registro de correo nunca debe tumbar el flujo principal */
  }
}

/** Envío transaccional inmediato por Resend, con registro en `envios`. */
export async function enviarTransaccional(
  env: Entorno | null,
  db: D1,
  datos: { tipo: string; para: string; negocioId?: string | null; mensaje: Mensaje }
): Promise<ResultadoEnvio> {
  const resultado = await enviarResend(env, { para: datos.para, ...datos.mensaje });
  await registrarEnvio(db, {
    tipo: datos.tipo,
    proveedor: 'resend',
    destino: datos.para,
    negocioId: datos.negocioId || null,
    estado: resultado.ok ? 'enviado' : 'error',
    proveedorId: resultado.id || null,
    detalle: resultado.detalle,
  });
  return resultado;
}

/** Envío del recordatorio mensual por Amazon SES v2, con registro en `envios`. */
export async function enviarPorSES(
  env: Entorno | null,
  db: D1,
  datos: { tipo: string; para: string; negocioId?: string | null; periodo?: string | null; mensaje: Mensaje }
): Promise<ResultadoEnvio> {
  const resultado = await enviarSES(env, { para: datos.para, ...datos.mensaje });
  await registrarEnvio(db, {
    tipo: datos.tipo,
    proveedor: 'ses',
    destino: datos.para,
    negocioId: datos.negocioId || null,
    periodo: datos.periodo || null,
    estado: resultado.ok ? 'enviado' : 'error',
    proveedorId: resultado.id || null,
    detalle: resultado.detalle,
  });
  return resultado;
}
