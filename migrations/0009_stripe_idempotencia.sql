-- LatinoYP.com — Stripe Fase 2: idempotencia de compras de impulsos
-- Una referencia de compra (checkout session cs_...) solo puede acreditar una vez.
CREATE UNIQUE INDEX IF NOT EXISTS idx_mov_impulsos_compra_ref
  ON movimientos_impulsos(referencia)
  WHERE tipo = 'compra' AND referencia IS NOT NULL;

-- Búsqueda rápida de suscripciones por cliente Stripe (portal y diagnóstico).
CREATE INDEX IF NOT EXISTS idx_suscripciones_stripe_customer
  ON suscripciones(stripe_customer_id);
