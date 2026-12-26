-- LatinoYP.com — métrica de veces que se comparte una ficha (30 días en el panel)
-- Aplicar con: npx wrangler d1 migrations apply latinoyp_db --local | --remote

ALTER TABLE negocio_metricas ADD COLUMN compartidos INTEGER NOT NULL DEFAULT 0;
