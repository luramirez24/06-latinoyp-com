import type { APIRoute } from 'astro';
import qrcode from 'qrcode-generator';
import { urlSitio } from '../../data/siteConfig';
import { entorno } from '../../lib/entorno';
import { obtenerNegocioPorSlug } from '../../lib/negocios';

/** Código QR descargable (SVG) con el enlace público de la ficha. */
export const GET: APIRoute = async ({ params }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  const slug = params.slug || '';
  const negocio = db && slug ? await obtenerNegocioPorSlug(db, slug).catch(() => null) : null;

  if (!negocio || negocio.estado !== 'activo') {
    return new Response('No encontrado', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }

  const url = `${urlSitio(env)}/${negocio.slug}/?ref=qr`;
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();

  const modulos = qr.getModuleCount();
  const margen = 4;
  const lado = modulos + margen * 2;
  let trazo = '';
  for (let fila = 0; fila < modulos; fila += 1) {
    for (let col = 0; col < modulos; col += 1) {
      if (qr.isDark(fila, col)) {
        trazo += `M${col + margen} ${fila + margen}h1v1h-1z`;
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}" width="1024" height="1024" shape-rendering="crispEdges"><rect width="${lado}" height="${lado}" fill="#fffdf9"/><path d="${trazo}" fill="#1d1720"/></svg>`;

  return new Response(svg, {
    headers: {
      'content-type': 'image/svg+xml; charset=utf-8',
      'cache-control': 'public, max-age=3600, s-maxage=86400',
    },
  });
};
