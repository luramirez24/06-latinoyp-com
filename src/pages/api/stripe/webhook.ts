import type { APIRoute } from 'astro';
import { entorno } from '../../../lib/entorno';
import { json } from '../../../lib/http';
import { acreditarImpulsos } from '../../../lib/impulsos';
import { precioSolidario, stripeApi, verificarFirmaStripe } from '../../../lib/stripe';
import {
  procesarFactura,
  sincronizarSuscripcion,
  type FacturaStripe,
  type SuscripcionStripe,
} from '../../../lib/suscripciones';

type SesionCheckout = {
  id?: string;
  mode?: string;
  payment_status?: string;
  amount_total?: number;
  currency?: string;
  customer?: string | { id?: string } | null;
  subscription?: string | { id?: string } | null;
  metadata?: Record<string, string>;
};

type CargoStripe = {
  id?: string;
  invoice?: string | { id?: string } | null;
};

type DisputaStripe = {
  id?: string;
  charge?: string | { id?: string } | null;
};

const idDe = (valor: string | { id?: string } | null | undefined): string =>
  typeof valor === 'string' ? valor : valor?.id || '';

/**
 * Webhook de Stripe (POST, cuerpo crudo + cabecera `stripe-signature`).
 * Idempotente por `evt_...` en `stripe_eventos`; las compras de impulsos además
 * tienen referencia única por sesión de Checkout.
 */
export const POST: APIRoute = async ({ request }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const secreto = env.STRIPE_WEBHOOK_SECRET;
  if (!secreto) return json({ ok: false, error: 'Webhook no configurado.' }, 503);

  const largoCabecera = Number(request.headers.get('content-length') || 0);
  if (largoCabecera > 1024 * 1024) {
    return json({ ok: false, error: 'Evento demasiado grande.' }, 413);
  }
  const crudo = await request.text();
  if (crudo.length > 1024 * 1024) {
    return json({ ok: false, error: 'Evento demasiado grande.' }, 413);
  }
  const firma = request.headers.get('stripe-signature') || '';
  if (!(await verificarFirmaStripe(secreto, firma, crudo))) {
    return json({ ok: false, error: 'Firma inválida.' }, 400);
  }

  let evento: { id?: unknown; type?: unknown; data?: { object?: unknown } };
  try {
    evento = JSON.parse(crudo);
  } catch {
    return json({ ok: false, error: 'JSON inválido.' }, 400);
  }

  const id = typeof evento?.id === 'string' ? evento.id : '';
  const tipo = typeof evento?.type === 'string' ? evento.type : '';
  if (!/^evt_[A-Za-z0-9_]+$/.test(id) || !tipo) {
    return json({ ok: false, error: 'Evento inválido.' }, 400);
  }

  const previo = await db
    .prepare('SELECT procesado_en FROM stripe_eventos WHERE id = ?')
    .bind(id)
    .first<{ procesado_en: string | null }>();
  if (previo?.procesado_en) return json({ ok: true, recibido: true, duplicado: true });

  const ahoraIso = new Date().toISOString();
  if (!previo) {
    await db
      .prepare('INSERT OR IGNORE INTO stripe_eventos (id, tipo, creado) VALUES (?, ?, ?)')
      .bind(id, tipo, ahoraIso)
      .run();
  }

  try {
    const objeto = (evento.data?.object || {}) as Record<string, unknown>;
    let negocioId: string | null = null;
    let resultado = 'ignorado';

    switch (tipo) {
      case 'checkout.session.completed': {
        const sesion = objeto as SesionCheckout;
        const meta = sesion.metadata || {};
        const tipoMeta = String(meta.lyp_tipo || '').toLowerCase();
        negocioId = meta.lyp_negocio_id || null;

        if (sesion.mode === 'payment' && tipoMeta === 'impulsos') {
          if (sesion.payment_status !== 'paid') {
            resultado = 'pago_pendiente';
            break;
          }
          const usuarioId = String(meta.lyp_usuario_id || '');
          const creditos = Number(meta.lyp_creditos);
          const esperado = creditos === 5 ? 1900 : creditos === 10 ? 2900 : 0;
          const monto = Number(sesion.amount_total ?? -1);
          const moneda = String(sesion.currency || '').toLowerCase();
          if (!usuarioId || !esperado || monto !== esperado || moneda !== 'usd') {
            resultado = 'impulsos_invalidos';
            break;
          }
          const usuario = await db.prepare('SELECT id FROM usuarios WHERE id = ?').bind(usuarioId).first<{ id: string }>();
          const referencia = String(sesion.id || '');
          if (!usuario) {
            resultado = 'usuario_inexistente';
            break;
          }
          if (!referencia) {
            resultado = 'sesion_sin_id';
            break;
          }
          const credito = await acreditarImpulsos(
            db,
            usuarioId,
            creditos,
            referencia,
            `Compra de ${creditos} impulsos (Stripe)`
          );
          resultado = credito.acreditado ? `impulsos+${creditos}` : 'impulsos_duplicado';
          break;
        }

        if (
          sesion.mode === 'subscription' &&
          (tipoMeta === 'propina' || tipoMeta === 'solidario' || tipoMeta === 'destacado')
        ) {
          const subId = idDe(sesion.subscription);
          if (!subId) {
            resultado = 'sin_suscripcion';
            break;
          }
          let sincronizada: { negocioId: string | null; resultado: string };
          try {
            const sub = await stripeApi<SuscripcionStripe>(env, 'GET', `/subscriptions/${encodeURIComponent(subId)}`);
            sincronizada = await sincronizarSuscripcion(db, env, sub);
          } catch (err) {
            // Si Stripe no responde, activamos con los metadatos de la sesión; subscription.created lo confirmará después.
            console.error('[stripe/checkout-session]', err instanceof Error ? err.message : 'error');
            const monto = Number(meta.lyp_monto_centavos || (tipoMeta === 'destacado' ? 7900 : 1000));
            const priceId =
              tipoMeta === 'destacado' ? env.STRIPE_PRICE_DESTACADO : precioSolidario(env, monto) || undefined;
            const status =
              sesion.payment_status === 'paid' || sesion.payment_status === 'no_payment_required'
                ? 'active'
                : 'incomplete';
            const pseudo: SuscripcionStripe = {
              id: subId,
              customer: idDe(sesion.customer),
              status,
              metadata: meta,
              created: Math.floor(Date.now() / 1000),
              items: {
                data: [
                  {
                    price: { id: priceId, unit_amount: monto, currency: 'usd' },
                    current_period_end: Math.floor(Date.now() / 1000) + 30 * 86400,
                  },
                ],
              },
            };
            sincronizada = await sincronizarSuscripcion(db, env, pseudo);
          }
          negocioId = sincronizada.negocioId;
          resultado = `suscripcion:${sincronizada.resultado}`;
          break;
        }
        resultado = 'ignorado';
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const sincronizada = await sincronizarSuscripcion(db, env, objeto as SuscripcionStripe);
        negocioId = sincronizada.negocioId;
        resultado = sincronizada.resultado;
        break;
      }

      case 'invoice.payment_succeeded':
      case 'invoice.payment_failed': {
        const pagado = tipo === 'invoice.payment_succeeded';
        const factura = await procesarFactura(db, env, objeto as FacturaStripe, pagado);
        negocioId = factura.negocioId;
        resultado = factura.resultado;
        break;
      }

      case 'charge.refunded':
      case 'charge.dispute.created': {
        const objetoCargo = objeto as CargoStripe & DisputaStripe;
        let facturaId = idDe(objetoCargo.invoice);
        if (!facturaId && idDe(objetoCargo.charge)) {
          try {
            const cargo = await stripeApi<CargoStripe>(
              env,
              'GET',
              `/charges/${encodeURIComponent(idDe(objetoCargo.charge))}`
            );
            facturaId = idDe(cargo.invoice);
          } catch {
            /* el registro del evento no depende de consultar el cargo */
          }
        }
        if (facturaId) {
          const pago = await db
            .prepare('SELECT negocio_id FROM pagos WHERE id = ?')
            .bind(facturaId)
            .first<{ negocio_id: string }>();
          negocioId = pago?.negocio_id || null;
        }
        resultado = tipo === 'charge.refunded' ? 'reembolso_registrado' : 'disputa_registrada';
        break;
      }

      default:
        resultado = 'ignorado';
    }

    await db
      .prepare('UPDATE stripe_eventos SET negocio_id = ?, procesado_en = ?, resultado = ? WHERE id = ?')
      .bind(negocioId, new Date().toISOString(), resultado, id)
      .run();
    return json({ ok: true, recibido: true, resultado });
  } catch (err) {
    console.error('[stripe/webhook]', tipo, err instanceof Error ? err.message : 'error');
    return json({ ok: false, error: 'Error al procesar el evento.' }, 500);
  }
};
