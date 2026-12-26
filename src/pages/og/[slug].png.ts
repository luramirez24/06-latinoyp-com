import type { APIRoute } from 'astro';
import { ImageResponse } from 'workers-og';
import { entorno } from '../../lib/entorno';
import { obtenerNegocioPorSlug } from '../../lib/negocios';
import { fuentesOg, htmlOgNegocio } from '../../lib/og';

/** Tarjeta Open Graph 1200×630 por negocio (WhatsApp, Facebook, X, LinkedIn…). */
export const GET: APIRoute = async ({ params, request }) => {
  const db = entorno()?.LATINOYP_DB;
  const slug = params.slug || '';
  const negocio = db && slug ? await obtenerNegocioPorSlug(db, slug).catch(() => null) : null;

  if (!negocio || negocio.estado !== 'activo') {
    return Response.redirect(new URL('/marca/og.png', request.url).toString(), 302);
  }

  try {
    const fuentes = await fuentesOg(new URL(request.url).origin);
    return new ImageResponse(htmlOgNegocio(negocio), {
      width: 1200,
      height: 630,
      fonts: fuentes,
      headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400' },
    });
  } catch {
    return Response.redirect(new URL('/marca/og.png', request.url).toString(), 302);
  }
};
