import type { APIRoute } from 'astro';
import { urlSitio } from '../data/siteConfig';
import { entorno } from '../lib/entorno';
import { listarCategorias } from '../lib/negocios';

const escaparXml = (texto: string) =>
  texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export const GET: APIRoute = async () => {
  const env = entorno();
  const db = env?.LATINOYP_DB || null;
  const base = urlSitio(env);

  const estaticas = ['/', '/buscar/', '/categorias/', '/para-negocios/', '/servicios/', '/apoya/', '/crear-ficha/', '/terminos/', '/aviso-de-privacidad/', '/politica-de-reembolsos/'];

  let categorias: Array<{ id: string }> = [];
  let negocios: Array<{ slug: string; actualizado: string }> = [];

  if (db) {
    try {
      categorias = await listarCategorias(db);
      const res = await db
        .prepare("SELECT slug, actualizado FROM negocios WHERE estado = 'activo' ORDER BY actualizado DESC LIMIT 45000")
        .all<{ slug: string; actualizado: string }>();
      negocios = res.results;
    } catch {
      /* sin base disponible: al menos se publican las rutas estáticas */
    }
  }

  const hoy = new Date().toISOString().slice(0, 10);
  const url = (ruta: string, lastmod?: string, prioridad = '0.6') =>
    `  <url>\n    <loc>${escaparXml(`${base}${ruta}`)}</loc>\n    <lastmod>${escaparXml((lastmod || hoy).slice(0, 10))}</lastmod>\n    <changefreq>${ruta === '/' ? 'daily' : 'weekly'}</changefreq>\n    <priority>${prioridad}</priority>\n  </url>`;

  const cuerpo = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...estaticas.map((r) => url(r, hoy, r === '/' ? '1.0' : '0.5')),
    ...categorias.map((c) => url(`/categoria/${c.id}/`, hoy, '0.8')),
    ...negocios.map((n) => url(`/${n.slug}/`, n.actualizado, '0.7')),
    '</urlset>',
    '',
  ].join('\n');

  return new Response(cuerpo, {
    status: 200,
    headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=1800' },
  });
};
