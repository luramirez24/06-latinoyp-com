import { defineMiddleware } from 'astro:middleware';

const CABECERAS: Record<string, string> = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'content-security-policy': "base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(self)',
};

const RUTAS_PRIVADAS = /^\/(api\/|admin(?:\/|$)|mi-negocio(?:\/|$)|entrar(?:\/|$)|crear-ficha\/listo(?:\/|$))/;

/**
 * 1) www.latinoyp.com → latinoyp.com (301, dominio canónico).
 * 2) Cabeceras mínimas de seguridad en todas las respuestas.
 * La CSP se deja para la Fase 3 (hay estilos y scripts inline de Astro que hay
 * que inventariar antes de activarla sin romper el sitio).
 */
export const onRequest = defineMiddleware(async (contexto, siguiente) => {
  const url = contexto.url;
  if (url.hostname === 'www.latinoyp.com') {
    return Response.redirect(new URL(url.pathname + url.search, 'https://latinoyp.com').toString(), 301);
  }

  const respuesta = await siguiente();
  const headers = new Headers(respuesta.headers);
  for (const [clave, valor] of Object.entries(CABECERAS)) {
    if (!headers.has(clave)) headers.set(clave, valor);
  }
  if (RUTAS_PRIVADAS.test(url.pathname) && !headers.has('cache-control')) {
    headers.set('cache-control', 'private, no-store');
  }

  return new Response(respuesta.body, {
    status: respuesta.status,
    statusText: respuesta.statusText,
    headers,
  });
});
