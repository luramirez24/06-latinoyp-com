import type { APIRoute } from 'astro';
import { urlSitio } from '../data/siteConfig';
import { entorno } from '../lib/entorno';

export const GET: APIRoute = () => {
  const base = urlSitio(entorno());
  const cuerpo = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /mi-negocio',
    'Disallow: /admin',
    'Disallow: /entrar',
    'Disallow: /favoritos',
    'Disallow: /crear-ficha/listo',
    '',
    `Sitemap: ${base}/sitemap.xml`,
    '',
  ].join('\n');

  return new Response(cuerpo, {
    status: 200,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' },
  });
};
