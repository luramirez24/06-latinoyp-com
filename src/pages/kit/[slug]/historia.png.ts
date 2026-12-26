import type { APIRoute } from 'astro';
import { ImageResponse } from 'workers-og';
import { entorno } from '../../../lib/entorno';
import { obtenerNegocioPorSlug } from '../../../lib/negocios';
import { fuentesOg, htmlHistoriaNegocio } from '../../../lib/og';

/** Tarjeta vertical 1080×1920 para WhatsApp Status / Instagram Stories del dueño. */
export const GET: APIRoute = async ({ params, request }) => {
  const db = entorno()?.LATINOYP_DB;
  const slug = params.slug || '';
  const negocio = db && slug ? await obtenerNegocioPorSlug(db, slug).catch(() => null) : null;

  if (!negocio || negocio.estado !== 'activo') {
    return Response.redirect(new URL('/marca/og.png', request.url).toString(), 302);
  }

  try {
    const fuentes = await fuentesOg(new URL(request.url).origin);
    return new ImageResponse(htmlHistoriaNegocio(negocio), {
      width: 1080,
      height: 1920,
      fonts: fuentes,
      headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400' },
    });
  } catch {
    return Response.redirect(new URL('/marca/og.png', request.url).toString(), 302);
  }
};
