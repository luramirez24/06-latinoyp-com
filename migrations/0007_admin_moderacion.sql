-- LatinoYP.com — bitácora de acciones del administrador y índices para reportes existentes
-- La tabla reportes ya existe en 0001_esquema.sql; aquí solo se indexa y se crea admin_acciones.
-- Aplicar con: npx wrangler d1 migrations apply latinoyp_db --local | --remote

CREATE INDEX IF NOT EXISTS idx_reportes_estado ON reportes (estado, creado);
CREATE INDEX IF NOT EXISTS idx_reportes_negocio ON reportes (negocio_id);

CREATE TABLE IF NOT EXISTS admin_acciones (
  id TEXT PRIMARY KEY,
  admin_id TEXT,
  admin_correo TEXT,
  accion TEXT NOT NULL,
  entidad TEXT NOT NULL,
  entidad_id TEXT,
  detalle TEXT,
  creado TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_admin_acciones_creado ON admin_acciones (creado);
