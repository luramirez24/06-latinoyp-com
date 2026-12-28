/**
 * Configuración central de LatinoYP.com.
 * Marca, textos de planes y navegación. Lo que cambia por entorno (IDs de
 * medición, remitentes, URLs de Stripe) vive en variables del Worker.
 *
 * Regla de marca: usar exclusivamente «LatinoYP» o «LatinoYP.com».
 */

export const SITIO = {
  nombre: 'LatinoYP',
  dominio: 'LatinoYP.com',
  url: 'https://latinoyp.com',
  locale: 'es-US',
  idioma: 'es-US',
  titulo: 'LatinoYP.com · Negocios latinos cerca de ti en EE. UU.',
  descripcion:
    'Encuentra negocios latinos cerca de ti en Estados Unidos: restaurantes, talleres, handyman, servicios y tiendas. Busca por ZIP Code, llama o escribe por WhatsApp sin registrarte.',
  tema: '#1d1720',
  /** Entidad operadora y contacto oficial (términos, privacidad, correos y reportes). */
  entidad: 'LatinoYP.com',
  correo: 'soporte@latinoyp.com',
  /** Lema oficial del directorio (elegido entre las dos opciones propuestas). */
  lema: 'De latinos para latinos en EE. UU.',
  lemaLargo: 'Negocios de latinos para latinos en Estados Unidos.',
  copyright: '© 2026 LatinoYP.com · De latinos para latinos en Estados Unidos',
  /** Dirección postal del titular: obligatoria en el pie de los correos promocionales (CAN-SPAM). */
  direccionPostal: '',
} as const;

export const TEXTO_INVITACION =
  'Estoy usando LatinoYP.com para encontrar negocios de latinos para latinos en EE. UU. Si tienes un negocio, publícalo gratis aquí: https://latinoyp.com/crear-ficha/';

export const PLANES = {
  ficha: {
    nombre: 'Ficha básica',
    precio: 'Gratis',
    detalle: 'Publica tu negocio en 2 minutos, sin tarjeta de crédito.',
  },
  propina: {
    nombre: 'Solidario',
    etiqueta: 'Solidario',
    lema: 'De latinos para latinos en EE. UU.',
    moneda: 'USD',
    minimoCentavos: 300,
    sugeridoCentavos: 500,
    sugerencias: [3, 5, 10, 25],
    texto:
      'Tu ficha ya está activa totalmente gratis. LatinoYP se sostiene gracias a nuestra comunidad: ¿nos invitas un café y apareces con la insignia Solidario?',
    detalle: 'Aporte mensual voluntario desde $3 USD. Tú eliges el monto; puedes cancelar cuando quieras.',
  },
  destacado: {
    nombre: 'Destacados',
    precio: '$29 USD/mes',
    precioCentavos: 2900,
    detalle: 'Aparece en el bloque superior de tu ZIP Code y tu ciudad, con la etiqueta «Destacado».',
  },
  etiquetaDestacados: 'Pagan por aparecer aquí',
} as const;

/** Medición: GTM activo; GA4 se configura dentro del contenedor. Respaldo si falta la var del Worker. */
export const MEDICION = {
  gtmId: 'GTM-P443GR8Z',
} as const;

/** Dominio público que sí se mide (evita visitas de prueba desde local, previews y *.workers.dev). */
export function esDominioPublico(hostname: string) {
  const host = hostname.toLowerCase();
  return host === 'latinoyp.com' || host.endsWith('.latinoyp.com');
}

/**
 * GTM/GA solo se carga en el build de producción y en el dominio público.
 * En local, previews y *.workers.dev no se mide para no ensuciar GA4/Ads.
 */
export function medicionActiva(hostname: string) {
  return Boolean(import.meta.env.PROD && esDominioPublico(hostname));
}

export function urlSitio(env: { SITE_URL?: string } | null | undefined) {
  return (env?.SITE_URL || SITIO.url).replace(/\/+$/, '');
}
