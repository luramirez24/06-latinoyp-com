-- LatinoYP.com · híbrido: etiquetas visibles de categorías (mismos slugs) y atributo «Previa cita»
-- Aplicar con: npx wrangler d1 migrations apply latinoyp_db --local | --remote

UPDATE categorias SET nombre = 'Restaurante / comida' WHERE id = 'comida-antojitos';
UPDATE categorias SET nombre = 'Taller / Autos' WHERE id = 'talleres-mecanica';
ALTER TABLE negocios ADD COLUMN cita_previa INTEGER NOT NULL DEFAULT 0;
