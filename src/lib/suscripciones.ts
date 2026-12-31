import type { D1, Entorno } from './tipos';
import { stripeApi } from './stripe';

type Metadata = Record<string, string | undefined>;

export type SuscripcionStripe = {
  id?: string;
  customer?: string | { id?: string } | null;
  status?: string;
  metadata?: Metadata;
  created?: number;
  canceled_at?: number | null;
  cancel_at_period_end?: boolean;
  current_period_end?: number;
  current_period_start?: number;
  items?: { data?: { price?: { id?: string; unit_amount?: number | null; currency?: string }; current_period_end?: number }[] };
};

export type FacturaStripe = {
  id?: string;
  subscription?: string | { id?: string } | null;
  customer?: string | { id?: string } | null;
  parent?: { subscription_details?: { subscription?: string | { id?: string } | null } };
  lines?: {
    data?: {
      period?: { start?: number; end?: number };
      subscription?: string | { id?: string } | null;
    }[];
  };
  amount_paid?: number;
  amount_due?: number;
  currency?: string;
  period_start?: number;
  period_end?: number;
  status_transitions?: { paid_at?: number };
};

const ESTADOS: Record<string, string> = {
  active: 'activa',
  trialing: 'activa',
  past_due: 'pago_pendiente',
  incomplete: 'incompleta',
  canceled: 'cancelada',
  unpaid: 'vencida',
  incomplete_expired: 'vencida',
  paused: 'vencida',
};

export function estadoSuscripcion(status: string | undefined): string {
  return ESTADOS[String(status || '').toLowerCase()] || 'incompleta';
}

function idDe(valor: string | { id?: string } | null | undefined): string | null {
  if (!valor) return null;
  return typeof valor === 'string' ? valor : valor.id || null;
}

/** Procesa una suscripción de Stripe (created/updated/deleted) y sincroniza suscripciones + ficha. */
export async function sincronizarSuscripcion(
  db: D1,
  env: Entorno,
  sub: SuscripcionStripe
): Promise<{ negocioId: string | null; resultado: string }> {
  const subId = typeof sub.id === 'string' ? sub.id : '';
  if (!subId) return { negocioId: null, resultado: 'sin_id' };

  const existente = await db
    .prepare('SELECT id, negocio_id, tipo FROM suscripciones WHERE stripe_subscription_id = ?')
    .bind(subId)
    .first<{ id: string; negocio_id: string; tipo: string }>();

  const metadata = sub.metadata || {};
  const precio = sub.items?.data?.[0]?.price;
  const priceId = precio?.id || null;

  let tipoDb: 'propina' | 'destacado' | null = null;
  const tipoMeta = String(metadata.lyp_tipo || '').toLowerCase();
  if (tipoMeta === 'destacado') tipoDb = 'destacado';
  else if (tipoMeta === 'propina' || tipoMeta === 'solidario') tipoDb = 'propina';
  else if (priceId && priceId === env.STRIPE_PRICE_DESTACADO) tipoDb = 'destacado';
  else if (
    priceId &&
    [env.STRIPE_PRICE_SOLIDARIO_5, env.STRIPE_PRICE_SOLIDARIO_10, env.STRIPE_PRICE_SOLIDARIO_25, env.STRIPE_PRICE_SOLIDARIO_50].includes(
      priceId
    )
  ) {
    tipoDb = 'propina';
  } else if (existente) {
    tipoDb = existente.tipo === 'destacado' ? 'destacado' : 'propina';
  }

  const negocioId = String(metadata.lyp_negocio_id || existente?.negocio_id || '').trim();
  if (!negocioId || !tipoDb) return { negocioId: negocioId || null, resultado: 'sin_datos' };

  const negocio = await db.prepare('SELECT id FROM negocios WHERE id = ?').bind(negocioId).first<{ id: string }>();
  if (!negocio) return { negocioId: null, resultado: 'negocio_inexistente' };

  const estado = estadoSuscripcion(sub.status);
  const ahoraIso = new Date().toISOString();
  const periodoFinMs =
    typeof sub.current_period_end === 'number' ? sub.current_period_end : sub.items?.data?.[0]?.current_period_end;
  const periodoFin = typeof periodoFinMs === 'number' ? new Date(periodoFinMs * 1000).toISOString() : null;
  const inicio = typeof sub.created === 'number' ? new Date(sub.created * 1000).toISOString() : ahoraIso;
  const canceladaEn =
    estado === 'cancelada'
      ? typeof sub.canceled_at === 'number'
        ? new Date(sub.canceled_at * 1000).toISOString()
        : ahoraIso
      : null;

  let monto = typeof precio?.unit_amount === 'number' && precio.unit_amount > 0 ? precio.unit_amount : 0;
  if (!monto) monto = Number(metadata.lyp_monto_centavos || 0);
  if (!Number.isFinite(monto) || monto <= 0) monto = tipoDb === 'destacado' ? 7900 : 1000;
  const moneda = String(precio?.currency || 'usd').toLowerCase();
  const customerId = idDe(sub.customer);
  const plan = tipoDb === 'destacado' ? 'destacado_mensual' : 'propina_mensual';

  if (!existente) {
    // Si había otra suscripción activa del mismo negocio y tipo, se marca cancelada para liberar el índice único.
    await db
      .prepare(
        `UPDATE suscripciones
            SET estado = 'cancelada', cancelada_en = COALESCE(cancelada_en, ?), actualizado = ?
          WHERE negocio_id = ? AND tipo = ? AND stripe_subscription_id <> ?
            AND estado IN ('activa', 'pago_pendiente', 'incompleta')`
      )
      .bind(ahoraIso, ahoraIso, negocioId, tipoDb, subId)
      .run();
    await db
      .prepare(
        `INSERT INTO suscripciones
          (id, negocio_id, tipo, plan, monto_centavos, moneda, stripe_customer_id, stripe_subscription_id,
           stripe_price_id, estado, inicio, periodo_fin, cancelada_en, creado, actualizado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        crypto.randomUUID(),
        negocioId,
        tipoDb,
        plan,
        monto,
        moneda,
        customerId,
        subId,
        priceId,
        estado,
        inicio,
        periodoFin,
        canceladaEn,
        ahoraIso,
        ahoraIso
      )
      .run();
  } else {
    await db
      .prepare(
        `UPDATE suscripciones
            SET plan = ?, monto_centavos = ?, moneda = ?, stripe_customer_id = ?, stripe_price_id = ?,
                estado = ?, inicio = COALESCE(inicio, ?), periodo_fin = ?, cancelada_en = ?, actualizado = ?
          WHERE stripe_subscription_id = ?`
      )
      .bind(
        plan,
        monto,
        moneda,
        customerId,
        priceId,
        estado,
        inicio,
        periodoFin,
        canceladaEn,
        ahoraIso,
        subId
      )
      .run();
  }

  if (tipoDb === 'propina') {
    if (estado === 'activa' || estado === 'pago_pendiente') {
      await db
        .prepare(
          `UPDATE negocios
              SET apoya_comunidad = 1, apoyo_monto_centavos = ?, apoyo_desde = COALESCE(apoyo_desde, ?), actualizado = ?
            WHERE id = ?`
        )
        .bind(monto, inicio, ahoraIso, negocioId)
        .run();
    } else if (estado === 'cancelada' || estado === 'vencida') {
      await db
        .prepare(
          `UPDATE negocios
              SET apoya_comunidad = 0, apoyo_monto_centavos = NULL, apoyo_desde = NULL, actualizado = ?
            WHERE id = ?`
        )
        .bind(ahoraIso, negocioId)
        .run();
    }
  } else if (estado === 'activa' || estado === 'pago_pendiente') {
    const hasta = periodoFin || new Date(Date.now() + 30 * 86400000).toISOString();
    await db
      .prepare(
        `UPDATE negocios
            SET destacado_hasta = CASE WHEN destacado_hasta IS NOT NULL AND destacado_hasta > ? THEN destacado_hasta ELSE ? END,
                actualizado = ?
          WHERE id = ?`
      )
      .bind(hasta, hasta, ahoraIso, negocioId)
      .run();
  } else if (estado === 'cancelada' || estado === 'vencida') {
    await db
      .prepare('UPDATE negocios SET destacado_hasta = NULL, actualizado = ? WHERE id = ?')
      .bind(ahoraIso, negocioId)
      .run();
  }

  return { negocioId, resultado: `${tipoDb}:${estado}` };
}

export function idSuscripcionDeFactura(inv: FacturaStripe): string | null {
  const directo = idDe(inv.subscription);
  if (directo) return directo;
  const padre = idDe(inv.parent?.subscription_details?.subscription);
  if (padre) return padre;
  return idDe(inv.lines?.data?.[0]?.subscription);
}

function periodoDeFactura(inv: FacturaStripe): { inicio: string | null; fin: string | null } {
  const linea = inv.lines?.data?.[0]?.period;
  const inicioMs = typeof linea?.start === 'number' ? linea.start : inv.period_start;
  const finMs = typeof linea?.end === 'number' ? linea.end : inv.period_end;
  return {
    inicio: typeof inicioMs === 'number' ? new Date(inicioMs * 1000).toISOString() : null,
    fin: typeof finMs === 'number' ? new Date(finMs * 1000).toISOString() : null,
  };
}

/** Registra una factura pagada o fallida y actualiza la suscripción/ficha correspondiente. */
export async function procesarFactura(
  db: D1,
  env: Entorno,
  factura: FacturaStripe,
  pagado: boolean
): Promise<{ negocioId: string | null; resultado: string }> {
  const subId = idSuscripcionDeFactura(factura);
  if (!subId) return { negocioId: null, resultado: 'sin_suscripcion' };

  let suscripcion = await db
    .prepare('SELECT id, negocio_id, tipo FROM suscripciones WHERE stripe_subscription_id = ?')
    .bind(subId)
    .first<{ id: string; negocio_id: string; tipo: string }>();

  // Si la factura llegó antes que subscription.created, traemos la suscripción desde Stripe.
  if (!suscripcion && env.STRIPE_SECRET_KEY) {
    try {
      const sub = await stripeApi<SuscripcionStripe>(env, 'GET', `/subscriptions/${encodeURIComponent(subId)}`);
      await sincronizarSuscripcion(db, env, sub);
      suscripcion = await db
        .prepare('SELECT id, negocio_id, tipo FROM suscripciones WHERE stripe_subscription_id = ?')
        .bind(subId)
        .first<{ id: string; negocio_id: string; tipo: string }>();
    } catch (err) {
      console.error('[stripe/factura]', err instanceof Error ? err.message : 'error');
    }
  }
  if (!suscripcion) return { negocioId: null, resultado: 'sin_suscripcion' };

  const ahoraIso = new Date().toISOString();
  const periodo = periodoDeFactura(factura);
  const periodoMes = (periodo.inicio || ahoraIso).slice(0, 7);
  const monto = pagado
    ? Number(factura.amount_paid || 0)
    : Number(factura.amount_due || factura.amount_paid || 0);
  const moneda = String(factura.currency || 'usd').toLowerCase();
  const pagadoEn =
    pagado && typeof factura.status_transitions?.paid_at === 'number'
      ? new Date(factura.status_transitions.paid_at * 1000).toISOString()
      : pagado
        ? ahoraIso
        : null;
  const facturaId = factura.id || crypto.randomUUID();

  await db
    .prepare(
      `INSERT INTO pagos (id, negocio_id, suscripcion_id, monto_centavos, moneda, estado, periodo, pagado_en, creado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         monto_centavos = excluded.monto_centavos,
         estado = excluded.estado,
         periodo = excluded.periodo,
         pagado_en = excluded.pagado_en`
    )
    .bind(
      facturaId,
      suscripcion.negocio_id,
      suscripcion.id,
      Number.isFinite(monto) && monto >= 0 ? Math.round(monto) : 0,
      moneda,
      pagado ? 'pagado' : 'fallido',
      periodoMes,
      pagadoEn,
      ahoraIso
    )
    .run();

  if (!pagado) {
    await db
      .prepare(
        `UPDATE suscripciones SET estado = 'pago_pendiente', actualizado = ?
          WHERE stripe_subscription_id = ? AND estado IN ('activa', 'pago_pendiente')`
      )
      .bind(ahoraIso, subId)
      .run();
    return { negocioId: suscripcion.negocio_id, resultado: 'pago_fallido' };
  }

  await db
    .prepare(
      `UPDATE suscripciones
          SET estado = 'activa',
              periodo_fin = CASE WHEN ? IS NOT NULL AND (periodo_fin IS NULL OR periodo_fin < ?) THEN ? ELSE periodo_fin END,
              cancelada_en = NULL,
              actualizado = ?
        WHERE stripe_subscription_id = ?`
    )
    .bind(periodo.fin, periodo.fin, periodo.fin, ahoraIso, subId)
    .run();

  if (suscripcion.tipo === 'destacado') {
    if (periodo.fin) {
      await db
        .prepare(
          `UPDATE negocios
              SET destacado_hasta = CASE WHEN destacado_hasta IS NOT NULL AND destacado_hasta > ? THEN destacado_hasta ELSE ? END,
                  actualizado = ?
            WHERE id = ?`
        )
        .bind(periodo.fin, periodo.fin, ahoraIso, suscripcion.negocio_id)
        .run();
    }
  } else {
    await db
      .prepare(
        `UPDATE negocios
            SET apoya_comunidad = 1,
                apoyo_monto_centavos = COALESCE(apoyo_monto_centavos, ?),
                apoyo_desde = COALESCE(apoyo_desde, ?),
                actualizado = ?
          WHERE id = ?`
      )
      .bind(monto > 0 ? Math.round(monto) : 500, periodo.inicio || ahoraIso, ahoraIso, suscripcion.negocio_id)
      .run();
  }

  return { negocioId: suscripcion.negocio_id, resultado: 'pago_ok' };
}
