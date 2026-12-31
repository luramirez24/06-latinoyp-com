import { contarEnlaces } from './antispam';
import { escaparHtml, texto, bandera } from './http';
import type { CorreoSalida } from './resend';
import { correoValido } from './seguridad';

export const SERVICIOS_OPCIONES = {
  logo: 'Logo profesional ($397)',
  landing: 'Página web de 1 página ($897)',
  combo: 'Combo logo + página web ($1,197)',
  mantenimiento: 'Mantenimiento web ($29–$49 USD/mes)',
  'no-se': 'Todavía no sé; quiero orientación',
} as const;

export type ServicioOpcion = keyof typeof SERVICIOS_OPCIONES;

export type SolicitudServicio = {
  nombre: string;
  negocio: string;
  whatsapp: string;
  correo: string;
  servicio: ServicioOpcion;
  mensaje: string;
  consent: boolean;
};

const RE_ENLACE = /(https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:com|net|org|info|biz|xyz|io|co|us)\b/gi;
const RE_PITCH =
  /(backlink|guest post|link building|posicionamiento web|lead generation|agencia de marketing|aumentar tu tráfico|aumentar tu trafico|nuestros servicios|agendar una llamada|\bseo\b|seo services|digital marketing agency|boost your traffic|ganar dinero|ingresos extra)/i;
const RE_VENTA = /(precio|oferta|barato|promoci[oó]n|descuento|comprar|vender|clientes|tr[aá]fico|posicionar|cotizaci[oó]n especial)/i;

/** Descarta solicitudes tipo agencia/pitch (se responde ok:true en silencio, sin guardar ni enviar). */
export function esPitchServicio(mensaje: string): boolean {
  const t = String(mensaje || '');
  if (!t) return false;
  const enlaces = Math.max(contarEnlaces(t), (t.match(RE_ENLACE) || []).length);
  if (enlaces >= 2) return true;
  if (enlaces >= 1 && RE_VENTA.test(t)) return true;
  return RE_PITCH.test(t);
}

export function validarSolicitudServicio(cuerpo: Record<string, unknown>):
  | { datos: SolicitudServicio; errores: null }
  | { datos: null; errores: Record<string, string> } {
  const errores: Record<string, string> = {};
  const nombre = texto(cuerpo.nombre, 120);
  const negocio = texto(cuerpo.negocio, 160);
  const whatsapp = texto(cuerpo.whatsapp, 40);
  const correo = texto(cuerpo.correo, 180).toLowerCase();
  const servicioCrudo = texto(cuerpo.servicio, 30) as ServicioOpcion;
  const mensaje = texto(cuerpo.mensaje, 1000);
  const consent = bandera(cuerpo.consent);

  if (nombre.length < 2) errores.nombre = 'Escribe tu nombre (mínimo 2 caracteres).';
  if (negocio.length < 2) errores.negocio = 'Escribe el nombre de tu negocio.';
  const digitos = whatsapp.replace(/\D/g, '');
  if (digitos.length < 10 || digitos.length > 15) errores.whatsapp = 'Escribe un WhatsApp válido de 10 a 15 dígitos.';
  if (!correoValido(correo)) errores.correo = 'Escribe un correo válido.';
  if (!(servicioCrudo in SERVICIOS_OPCIONES)) errores.servicio = 'Elige el servicio que te interesa.';
  if (!consent) errores.consent = 'Acepta el aviso de privacidad para que podamos contactarte.';

  if (Object.keys(errores).length > 0) return { datos: null, errores };
  return {
    datos: {
      nombre,
      negocio,
      whatsapp,
      correo,
      servicio: servicioCrudo,
      mensaje,
      consent,
    },
    errores: null,
  };
}

/** Correo interno al equipo (no al cliente) con reply_to del visitante y todos los campos escapados. */
export function mensajeLeadServicio(datos: SolicitudServicio, para: string): CorreoSalida {
  const servicio = SERVICIOS_OPCIONES[datos.servicio];
  const fila = (etiqueta: string, valor: string) =>
    `<tr>
      <td style="padding:7px 10px 7px 0;vertical-align:top;font:600 12px/1.5 'Figtree',-apple-system,Segoe UI,Roboto,sans-serif;color:#74626c;white-space:nowrap;">${escaparHtml(etiqueta)}</td>
      <td style="padding:7px 0;vertical-align:top;font:400 15px/1.5 'Figtree',-apple-system,Segoe UI,Roboto,sans-serif;color:#1d1720;">${escaparHtml(valor)}</td>
    </tr>`;
  const html = `<!doctype html>
<html lang="es-US"><body style="margin:0;background:#fbf4ea;padding:24px 12px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;margin:0 auto;background:#fffdf9;border:1px solid #eadccf;border-radius:20px;overflow:hidden;">
    <tr><td style="padding:20px 24px;border-bottom:3px solid #c41d56;">
      <p style="margin:0;font:800 20px/1 'Bricolage Grotesque','Trebuchet MS',Arial,sans-serif;letter-spacing:-.05em;color:#1d1720;">LatinoYP<span style="color:#c41d56;font-weight:700;font-size:.68em;">.com</span></p>
      <p style="margin:6px 0 0;font:600 10px/1 'Figtree',-apple-system,Segoe UI,Roboto,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#74626c;">Nueva solicitud de servicios</p>
    </td></tr>
    <tr><td style="padding:18px 24px 22px;">
      <p style="margin:0 0 12px;font:400 15px/1.6 'Figtree',-apple-system,Segoe UI,Roboto,sans-serif;color:#1d1720;">Entró una solicitud desde <strong>/servicios/</strong>. Responde directo al correo del visitante (reply_to configurado).</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${fila('Servicio', servicio)}
        ${fila('Nombre', datos.nombre)}
        ${fila('Negocio', datos.negocio)}
        ${fila('WhatsApp', datos.whatsapp)}
        ${fila('Correo', datos.correo)}
        ${datos.mensaje ? fila('Mensaje', datos.mensaje) : ''}
      </table>
    </td></tr>
    <tr><td style="padding:13px 24px;border-top:1px solid #eadccf;background:#fbf4ea;font:400 11px/1.6 'Figtree',-apple-system,Segoe UI,Roboto,sans-serif;color:#74626c;">
      LatinoYP.com · De latinos para latinos en EE. UU. · Formulario /servicios/
    </td></tr>
  </table>
</body></html>`;

  const textoPlano = [
    'Nueva solicitud de servicios desde /servicios/',
    '',
    `Servicio: ${servicio}`,
    `Nombre: ${datos.nombre}`,
    `Negocio: ${datos.negocio}`,
    `WhatsApp: ${datos.whatsapp}`,
    `Correo: ${datos.correo}`,
    datos.mensaje ? `Mensaje: ${datos.mensaje}` : '',
    '',
    'LatinoYP.com',
  ]
    .filter(Boolean)
    .join('\n');

  return {
    para,
    asunto: `Solicitud de servicios: ${servicio} · ${datos.negocio}`,
    html,
    texto: textoPlano,
    responderA: datos.correo,
  };
}
