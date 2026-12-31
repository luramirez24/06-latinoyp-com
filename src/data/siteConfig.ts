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
    minimoCentavos: 500,
    sugeridoCentavos: 1000,
    sugerencias: [5, 10, 25, 50],
    texto:
      'Tu ficha ya está activa totalmente gratis. LatinoYP se sostiene gracias a nuestra comunidad: ¿nos invitas un café y apareces con la insignia Solidario?',
    detalle:
      'Aporte mensual voluntario desde $5 USD (sugerido $10 USD). Tú eliges el monto: $5, $10, $25 o $50. No da prioridad ni descuentos; puedes cancelar cuando quieras.',
  },
  destacado: {
    nombre: 'Destacado',
    precio: '$79 USD/mes',
    precioCentavos: 7900,
    detalle:
      'Prioridad en búsqueda y categorías dentro de tu zona, tarjeta con logo o foto e insignia Destacado, y bloque de Negocios destacados en la portada y categorías.',
  },
  impulsos: [
    {
      pack: 5,
      nombre: '5 impulsos',
      precio: '$19 USD',
      precioCentavos: 1900,
      detalle: '5 créditos de impulso de 24 h para tus fichas.',
    },
    {
      pack: 10,
      nombre: '10 impulsos',
      precio: '$29 USD',
      precioCentavos: 2900,
      detalle: '10 créditos de impulso de 24 h para tus fichas.',
    },
  ],
  etiquetaDestacados: 'Pagan por aparecer aquí',
} as const;

/** Servicios acotados de logo y página web (página aparte /servicios/). */
export const SERVICIOS = {
  whatsapp: '528135730084',
  logo: {
    nombre: 'Logo profesional',
    precio: '$397',
    precioNumero: 397,
    resumen: 'Una marca clara para tu negocio, lista para usar en letreros, redes, ropa y facturas.',
  },
  landing: {
    nombre: 'Página web de 1 página',
    precio: '$897',
    precioNumero: 897,
    resumen: 'Una landing enfocada en que te escriban por WhatsApp o te llamen, sin menús ni relleno.',
  },
  combo: {
    nombre: 'Combo logo + página web',
    precio: '$1,197',
    precioNumero: 1197,
    resumen: 'Logo y landing trabajando juntos desde el primer día. Ahorras $97 frente a comprarlos por separado.',
  },
  mantenimiento: {
    nombre: 'Mantenimiento web opcional',
    precio: '$49 USD/mes',
    precioNumero: 49,
    resumen:
      'Dominio .com estándar, hosting en Cloudflare, 1 buzón de correo en MXroute y hasta 2 cambios menores al mes. Sin permanencia.',
  },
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
