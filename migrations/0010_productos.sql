-- Productos y marcas (JSON opcional) por negocio.
-- Alimenta la búsqueda FTS, la ficha pública y el bloque citable de SEO/IA.
ALTER TABLE negocios ADD COLUMN productos TEXT;

DROP TRIGGER IF EXISTS negocios_fts_ai;
DROP TRIGGER IF EXISTS negocios_fts_ad;
DROP TRIGGER IF EXISTS negocios_fts_au;
DROP TABLE IF EXISTS negocios_fts;

CREATE VIRTUAL TABLE negocios_fts USING fts5(
  negocio_id UNINDEXED, nombre, descripcion, sobre, productos, ciudad, categoria,
  tokenize = 'unicode61 remove_diacritics 2'
);
CREATE TRIGGER negocios_fts_ai AFTER INSERT ON negocios BEGIN
  INSERT INTO negocios_fts(negocio_id, nombre, descripcion, sobre, productos, ciudad, categoria)
  VALUES (new.id, new.nombre, new.descripcion, new.sobre, COALESCE(new.productos, ''), new.ciudad, new.categoria_id);
END;
CREATE TRIGGER negocios_fts_ad AFTER DELETE ON negocios BEGIN
  DELETE FROM negocios_fts WHERE negocio_id = old.id;
END;
CREATE TRIGGER negocios_fts_au AFTER UPDATE OF nombre, descripcion, sobre, productos, ciudad, categoria_id ON negocios BEGIN
  DELETE FROM negocios_fts WHERE negocio_id = old.id;
  INSERT INTO negocios_fts(negocio_id, nombre, descripcion, sobre, productos, ciudad, categoria)
  VALUES (new.id, new.nombre, new.descripcion, new.sobre, COALESCE(new.productos, ''), new.ciudad, new.categoria_id);
END;

-- Reconstruye el índice con las fichas existentes (productos = NULL por ahora).
INSERT INTO negocios_fts(negocio_id, nombre, descripcion, sobre, productos, ciudad, categoria)
SELECT id, nombre, descripcion, sobre, COALESCE(productos, ''), ciudad, categoria_id FROM negocios;
