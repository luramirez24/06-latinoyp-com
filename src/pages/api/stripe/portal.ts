import type { APIRoute } from 'astro';
import { urlSitio } from '../../../data/siteConfig';
import { entorno } from '../../../lib/entorno';
import { negocioDePropietario } from '../../../lib/negocios';
import { urlEntrar } from '../../../lib/redireccion';
import { usuarioActual } from '../../../lib/sesion';
import { stripeApi } from '../../../lib/stripe';

/** Abre el Portal de Clientes de Stripe para administrar suscripciones, tarjetas y facturas. */
export const POST: APIRoute = async ({ request, cookies, url, redirect }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return redirect(urlEntrar('/mi-negocio'), 303);

  const usuario = await usuarioActual(db, cookies).catch(() => null);
  if (!usuario) return redirect(urlEntrar('/mi-negocio'), 303);

  const formulario = await request.formData().catch(() => null);
  const negocioParam = String(formulario?.get('negocio_id') || '').trim().slice(0, 80);
  let negocioId: string | null = null;
  if (negocioParam) {
    const negocio = await negocioDePropietario(db, negocioParam, usuario.id);
    if (negocio) negocioId = negocio.id;
  }
  const volver = `/mi-negocio${negocioId ? `/${negocioId}` : ''}`;
  const hash = negocioId ? '#boost' : '';

  if (!env.STRIPE_SECRET_KEY || !usuario.stripe_customer_id) {
    return redirect(`${volver}?portal=sin-pagos${hash}`, 303);
  }

  const origen = /^https?:\/\//i.test(url.origin) ? url.origin : urlSitio(env);
  try {
    const sesion = await stripeApi<{ url?: string }>(env, 'POST', '/billing_portal/sessions', {
      customer: usuario.stripe_customer_id,
      return_url: `${origen}${volver}?portal=regreso${hash}`,
    });
    if (!sesion.url) throw new Error('Stripe no devolvió la URL del portal.');
    return redirect(sesion.url, 303);
  } catch (err) {
    console.error('[stripe/portal]', err instanceof Error ? err.message : 'error');
    return redirect(`${volver}?portal=error${hash}`, 303);
  }
};
