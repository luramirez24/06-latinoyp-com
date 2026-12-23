import type { APIRoute } from 'astro';
import { entorno } from '../../lib/entorno';

/**
 * Sirve imágenes públicas desde R2 cuando no hay dominio propio configurado
 * (MEDIA_URL vacío): /media/negocios/<id>/foto-….webp
 * En producción se recomienda MEDIA_URL = https://media.latinoyp.com (egreso $0 en R2).
 */
export const GET: APIRoute = async ({ params }) => {
  const env = entorno();
  const r2 = env?.MEDIA_R2;
  const clave = params.clave || '';
  if (!r2) return new Response('No encontrado', { status: 404 });

  if (!/^[a-z0-9][a-z0-9/_.-]{3,180}$/i.test(clave) || clave.includes('..')) {
    return new Response('No encontrado', { status: 404 });
  }

  const objeto = await r2.get(clave);
  if (!objeto) return new Response('No encontrado', { status: 404 });

  const tipo = objeto.httpMetadata?.contentType || 'application/octet-stream';
  const cabeceras = new Headers({
    'content-type': tipo,
    'cache-control': 'public, max-age=31536000, immutable',
    'x-content-type-options': 'nosniff',
    'content-security-policy': "default-src 'none'",
  });

  return new Response(objeto.body as unknown as BodyInit, { status: 200, headers: cabeceras });
};
