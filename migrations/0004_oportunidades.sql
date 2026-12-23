-- LatinoYP.com · oportunidades de negocio: búsquedas con texto y 0 resultados (agregado anónimo por día y ZIP)
CREATE TABLE IF NOT EXISTS busquedas_sin_resultado (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  consulta TEXT NOT NULL,
  zip TEXT NOT NULL,
  ciudad TEXT NOT NULL,
  estado_us TEXT NOT NULL,
  dia TEXT NOT NULL,
  conteo INTEGER NOT NULL DEFAULT 1,
  UNIQUE (consulta, zip, dia)
);
CREATE INDEX IF NOT EXISTS idx_bsr_zona ON busquedas_sin_resultado (zip, dia);
CREATE INDEX IF NOT EXISTS idx_bsr_ciudad ON busquedas_sin_resultado (ciudad, estado_us, dia);
