-- LatinoYP.com — Stripe Fase 2: cliente Stripe por usuario, billetera de impulsos y activaciones
-- Las tablas suscripciones, pagos y stripe_eventos ya existen en 0001_esquema.sql.
-- Aplicar con: npx wrangler d1 migrations apply latinoyp_db --local | --remote

ALTER TABLE usuarios ADD COLUMN stripe_customer_id TEXT;

CREATE TABLE IF NOT EXISTS creditos_impulsos (
  usuario_id TEXT PRIMARY KEY,
  saldo INTEGER NOT NULL DEFAULT 0 CHECK (saldo >= 0),
  actualizado TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS movimientos_impulsos (
  id TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL,
  negocio_id TEXT,
  tipo TEXT NOT NULL CHECK (tipo IN ('compra', 'consumo', 'ajuste')),
  cantidad INTEGER NOT NULL,
  motivo TEXT,
  referencia TEXT,
  creado TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_mov_impulsos_usuario ON movimientos_impulsos (usuario_id, creado);

CREATE TABLE IF NOT EXISTS impulsos_activos (
  negocio_id TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL,
  inicio TEXT NOT NULL,
  fin TEXT NOT NULL,
  actualizado TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_impulsos_fin ON impulsos_activos (fin);
