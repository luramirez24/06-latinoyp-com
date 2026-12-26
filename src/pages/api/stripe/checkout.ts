import type { APIRoute } from 'astro';
import { urlSitio } from '../../../data/siteConfig';
import { entorno } from '../../../lib/entorno';
import { limitar } from '../../../lib/limites';
import { negociosDePropietario, negocioDePropietario } from '../../../lib/negocios';
import { urlEntrar } from '../../../lib/redireccion';
import { usuarioActual } from '../../../lib/sesion';
import {
  MONTOS_SOLIDARIO,
  asegurarClienteStripe,
  precioDestacado,
  precioImpulsos,
  precioSolidario,
  stripeApi,
} from '../../../lib/stripe';

const panelUrl = (negocioId: string | null | undefined, consulta: string) =>
  `/mi-negocio${negocioId ? `/${encodeURIComponent(negocioId)}` : ''}?${consulta}${negocioId ? '#boost' : ''}`;

/**
 * Inicia un Checkout de Stripe (GET desde botones del panel y páginas de planes).
 * - plan=propina|solidario&monto=300|500|1000|2500 (+ negocio_id)
 * - plan=destacado (+ negocio_id)
 * - plan=impulsos&pack=5|10 (+ negocio_id opcional para volver a esa ficha)
 * Si no hay sesión, manda a /entrar conservando esta URL como `next`.
 */
export const GET: APIRoute = async ({ request: _request, cookies, url, redirect }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return new Response('Servicio no disponible.', { status: 503 });

  const usuario = await usuarioActual(db, cookies).catch(() => null);
  if (!usuario) return redirect(urlEntrar(url.pathname + url.search), 303);

  if (!env.STRIPE_SECRET_KEY) return redirect(panelUrl(null, 'pago=no-disponible'), 303);

  const permitido = await limitar(db, `u:${usuario.id}`, 'stripe:checkout', 30, 60);
  if (!permitido) return redirect(panelUrl(null, 'pago=error'), 303);

  const plan = (url.searchParams.get('plan') || '').toLowerCase();
  const esPropina = plan === 'propina' || plan === 'solidario' || plan === 'apoyo';
  const esDestacado = plan === 'destacado';
  const esImpulsos = plan === 'impulsos' || plan === 'impulso';
  if (!esPropina && !esDestacado && !esImpulsos) {
    return redirect(panelUrl(null, 'pago=error'), 303);
  }

  let priceId: string | null = null;
  let montoCentavos = 0;
  let creditos = 0;

  if (esPropina) {
    const monto = Math.trunc(Number(url.searchParams.get('monto') || 500));
    if (!(MONTOS_SOLIDARIO as readonly number[]).includes(monto)) {
      return redirect(panelUrl(null, 'pago=error'), 303);
    }
    priceId = precioSolidario(env, monto);
    montoCentavos = monto;
  } else if (esDestacado) {
    priceId = precioDestacado(env);
    montoCentavos = 2900;
  } else {
    let pack = Math.trunc(Number(url.searchParams.get('pack') || 0));
    if (pack !== 5 && pack !== 10) {
      const monto = Math.trunc(Number(url.searchParams.get('monto') || 0));
      pack = monto === 1000 ? 10 : 5;
    }
    const precio = precioImpulsos(env, pack);
    if (precio) {
      priceId = precio.priceId;
      creditos = precio.creditos;
      montoCentavos = precio.montoCentavos;
    }
  }
  if (!priceId) return redirect(panelUrl(null, 'pago=no-disponible'), 303);

  const negocioParam = (url.searchParams.get('negocio_id') || '').trim().slice(0, 80);
  let destinoId: string | null = null;

  if (esPropina || esDestacado) {
    let negocio = null;
    if (negocioParam) {
      negocio = await negocioDePropietario(db, negocioParam, usuario.id);
      if (!negocio) return redirect(panelUrl(null, 'pago=negocio'), 303);
    } else {
      const lista = await negociosDePropietario(db, usuario.id);
      if (lista.length === 0) return redirect('/mi-negocio/nuevo?pago=sin-negocio', 303);
      if (lista.length > 1) return redirect(panelUrl(null, 'pago=elige'), 303);
      negocio = lista[0];
    }
    destinoId = negocio.id;

    const ahora = Date.now();
    if (esDestacado && negocio.destacado_hasta && new Date(negocio.destacado_hasta).getTime() > ahora) {
      return redirect(panelUrl(negocio.id, 'pago=ya-activo'), 303);
    }
    if (esPropina && negocio.apoya_comunidad) {
      return redirect(panelUrl(negocio.id, 'pago=ya-activo'), 303);
    }
    const tipoDb = esDestacado ? 'destacado' : 'propina';
    const suscripcionActiva = await db
      .prepare(
        "SELECT id FROM suscripciones WHERE negocio_id = ? AND tipo = ? AND estado IN ('activa', 'pago_pendiente') LIMIT 1"
      )
      .bind(negocio.id, tipoDb)
      .first<{ id: string }>();
    if (suscripcionActiva) return redirect(panelUrl(negocio.id, 'pago=ya-activo'), 303);
  } else if (negocioParam) {
    const contexto = await negocioDePropietario(db, negocioParam, usuario.id);
    if (contexto) destinoId = contexto.id;
  }

  const origen = /^https?:\/\//i.test(url.origin) ? url.origin : urlSitio(env);
  const destinoPanel = `${origen}/mi-negocio${destinoId ? `/${destinoId}` : ''}`;
  const hash = destinoId ? '#boost' : '';
  const successUrl = `${destinoPanel}?pago=exito&sesion={CHECKOUT_SESSION_ID}${hash}`;
  const cancelUrl = `${destinoPanel}?pago=cancelado${hash}`;

  const metadata: Record<string, string> = {
    lyp_tipo: esPropina ? 'propina' : esDestacado ? 'destacado' : 'impulsos',
    lyp_usuario_id: usuario.id,
  };
  if (destinoId) metadata.lyp_negocio_id = destinoId;
  if (esPropina || esDestacado) metadata.lyp_monto_centavos = String(montoCentavos);
  if (esImpulsos) metadata.lyp_creditos = String(creditos);

  try {
    const customerId = await asegurarClienteStripe(env, db, usuario);
    const params: Record<string, unknown> = {
      mode: esImpulsos ? 'payment' : 'subscription',
      customer: customerId,
      client_reference_id: usuario.id,
      locale: 'es',
      adaptive_pricing: { enabled: false },
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata,
    };
    if (esImpulsos) {
      params.payment_intent_data = { metadata };
    } else {
      params.subscription_data = { metadata };
    }

    const sesion = await stripeApi<{ id?: string; url?: string }>(env, 'POST', '/checkout/sessions', params);
    if (!sesion.url) throw new Error('Stripe no devolvió la URL de Checkout.');
    return redirect(sesion.url, 303);
  } catch (err) {
    console.error('[stripe/checkout]', err instanceof Error ? err.message : 'error');
    return redirect(panelUrl(destinoId, 'pago=error'), 303);
  }
};
