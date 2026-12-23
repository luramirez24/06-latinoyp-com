-- LatinoYP.com · esquema inicial (Cloudflare D1 / SQLite)
-- Aplicar con: npx wrangler d1 migrations apply latinoyp_db --local | --remote
--
-- Convenciones:
--   · Fechas en TEXT ISO 8601 UTC (ej. 2026-12-22T15:04:05.000Z).
--   · Importes en centavos de USD (monto_centavos = 500 son $5.00).
--   · estado_us es el estado de EE. UU. (TX, CA…); estado es el estado de la ficha.

CREATE TABLE categorias (
  id TEXT PRIMARY KEY,                 -- slug: comida-antojitos
  nombre TEXT NOT NULL,
  descripcion TEXT,
  icono TEXT,                          -- clave SVG: comida | taller | construccion | servicios | tienda
  orden INTEGER NOT NULL DEFAULT 0,
  activa INTEGER NOT NULL DEFAULT 1
);

-- Coordenadas y zona horaria por ZIP Code de EE. UU. (GeoNames, CC BY 4.0).
CREATE TABLE zips (
  zip TEXT PRIMARY KEY,                -- 5 dígitos con cero inicial ('02134')
  ciudad TEXT NOT NULL,
  estado_us TEXT NOT NULL,
  lat REAL NOT NULL,
  lon REAL NOT NULL,
  zona_horaria TEXT NOT NULL           -- IANA: America/Chicago
);
CREATE INDEX idx_zips_ciudad ON zips(estado_us, ciudad);

CREATE TABLE usuarios (
  id TEXT PRIMARY KEY,
  correo TEXT NOT NULL UNIQUE,         -- minúsculas
  nombre TEXT,
  telefono TEXT,
  rol TEXT NOT NULL DEFAULT 'dueno' CHECK (rol IN ('dueno', 'admin')),
  correo_verificado INTEGER NOT NULL DEFAULT 0,
  creado TEXT NOT NULL,
  actualizado TEXT NOT NULL
);

CREATE TABLE sesiones (
  token_hash TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL,
  expira TEXT NOT NULL,
  creado TEXT NOT NULL,
  ip_hash TEXT
);
CREATE INDEX idx_sesiones_usuario ON sesiones(usuario_id);

-- Códigos de 6 dígitos y tokens de enlace mágico. Siempre se guarda el hash HMAC.
CREATE TABLE codigos (
  id TEXT PRIMARY KEY,
  correo TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('codigo', 'magico')),
  proposito TEXT NOT NULL CHECK (proposito IN ('alta', 'entrar', 'resena', 'panel')),
  token_hash TEXT NOT NULL,
  negocio_id TEXT,
  expira TEXT NOT NULL,
  usado_en TEXT,
  intentos INTEGER NOT NULL DEFAULT 0,
  creado TEXT NOT NULL,
  ip_hash TEXT
);
CREATE INDEX idx_codigos_correo ON codigos(correo, proposito, creado);
CREATE INDEX idx_codigos_hash ON codigos(token_hash);

CREATE TABLE negocios (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  propietario_id TEXT NOT NULL,        -- usuarios.id (una cuenta puede tener varias fichas)
  categoria_id TEXT NOT NULL,          -- categorias.id
  nombre TEXT NOT NULL,
  descripcion TEXT NOT NULL,           -- máx. 280 caracteres
  sobre TEXT,                          -- "Quiénes somos", opcional, máx. 1200
  telefono TEXT NOT NULL,              -- E.164 +1XXXXXXXXXX
  whatsapp TEXT,                       -- E.164; NULL = usar telefono
  correo_publico TEXT,
  sitio_web TEXT,
  facebook TEXT,
  instagram TEXT,
  direccion TEXT,                      -- calle y número (opcional)
  ciudad TEXT NOT NULL,
  estado_us TEXT NOT NULL,
  zip TEXT NOT NULL,                   -- 5 dígitos
  lat REAL NOT NULL,                   -- derivado de zips al guardar
  lon REAL NOT NULL,
  zona_horaria TEXT NOT NULL,
  precio_desde INTEGER CHECK (precio_desde IS NULL OR precio_desde >= 0),  -- USD entero
  habla_espanol INTEGER NOT NULL DEFAULT 1,
  abierto_24h INTEGER NOT NULL DEFAULT 0,
  a_domicilio INTEGER NOT NULL DEFAULT 0,
  horario TEXT,                        -- JSON {"lun":[["09:00","18:00"]],…}; NULL = no capturado
  logo_clave TEXT,                     -- key en R2
  fotos TEXT NOT NULL DEFAULT '[]',    -- JSON array de keys R2, máx. 6
  estado TEXT NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'pausado', 'rechazado')),
  apoya_comunidad INTEGER NOT NULL DEFAULT 0,
  apoyo_monto_centavos INTEGER,        -- monto real elegido por el dueño (mín. 300)
  apoyo_desde TEXT,
  destacado_hasta TEXT,                -- ISO UTC; activo si > ahora
  resenas_conteo INTEGER NOT NULL DEFAULT 0,
  resenas_promedio REAL NOT NULL DEFAULT 0,
  creado TEXT NOT NULL,
  actualizado TEXT NOT NULL
);
CREATE INDEX idx_negocios_zip ON negocios(zip, estado);
CREATE INDEX idx_negocios_ciudad ON negocios(estado_us, ciudad, estado);
CREATE INDEX idx_negocios_categoria ON negocios(categoria_id, estado);
CREATE INDEX idx_negocios_propietario ON negocios(propietario_id);
CREATE INDEX idx_negocios_destacado ON negocios(destacado_hasta);
CREATE INDEX idx_negocios_coords ON negocios(lat, lon);
CREATE INDEX idx_negocios_telefono ON negocios(telefono);

-- Búsqueda por texto (español sin acentos). Se mantiene con disparadores.
CREATE VIRTUAL TABLE negocios_fts USING fts5(
  negocio_id UNINDEXED, nombre, descripcion, sobre, ciudad, categoria,
  tokenize = 'unicode61 remove_diacritics 2'
);
CREATE TRIGGER negocios_fts_ai AFTER INSERT ON negocios BEGIN
  INSERT INTO negocios_fts(negocio_id, nombre, descripcion, sobre, ciudad, categoria)
  VALUES (new.id, new.nombre, new.descripcion, new.sobre, new.ciudad, new.categoria_id);
END;
CREATE TRIGGER negocios_fts_ad AFTER DELETE ON negocios BEGIN
  DELETE FROM negocios_fts WHERE negocio_id = old.id;
END;
CREATE TRIGGER negocios_fts_au AFTER UPDATE OF nombre, descripcion, sobre, ciudad, categoria_id ON negocios BEGIN
  DELETE FROM negocios_fts WHERE negocio_id = old.id;
  INSERT INTO negocios_fts(negocio_id, nombre, descripcion, sobre, ciudad, categoria)
  VALUES (new.id, new.nombre, new.descripcion, new.sobre, new.ciudad, new.categoria_id);
END;

-- Suscripciones de Stripe. La propina es de monto libre (customer_chosen_price):
-- monto_centavos guarda lo que realmente aporta el dueño; mínimo 300 ($3.00).
CREATE TABLE suscripciones (
  id TEXT PRIMARY KEY,
  negocio_id TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('propina', 'destacado')),
  plan TEXT NOT NULL CHECK (plan IN ('propina_mensual', 'destacado_mensual')),
  monto_centavos INTEGER NOT NULL CHECK (monto_centavos > 0),
  moneda TEXT NOT NULL DEFAULT 'usd',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT UNIQUE,
  stripe_price_id TEXT,
  estado TEXT NOT NULL DEFAULT 'incompleta'
    CHECK (estado IN ('incompleta', 'activa', 'pago_pendiente', 'cancelada', 'vencida')),
  inicio TEXT,
  periodo_fin TEXT,
  cancelada_en TEXT,
  creado TEXT NOT NULL,
  actualizado TEXT NOT NULL
);
CREATE INDEX idx_suscripciones_negocio ON suscripciones(negocio_id, tipo, estado);
-- Una sola suscripción vigente por negocio y tipo:
CREATE UNIQUE INDEX idx_suscripciones_activa ON suscripciones(negocio_id, tipo)
  WHERE estado IN ('activa', 'pago_pendiente');

CREATE TABLE stripe_eventos (
  id TEXT PRIMARY KEY,                 -- evt_… (idempotencia del webhook)
  tipo TEXT NOT NULL,
  negocio_id TEXT,
  creado TEXT NOT NULL,
  procesado_en TEXT,
  resultado TEXT
);

CREATE TABLE pagos (
  id TEXT PRIMARY KEY,                 -- in_… (invoice de Stripe)
  negocio_id TEXT NOT NULL,
  suscripcion_id TEXT,
  monto_centavos INTEGER NOT NULL,
  moneda TEXT NOT NULL DEFAULT 'usd',
  estado TEXT NOT NULL CHECK (estado IN ('pagado', 'fallido')),
  periodo TEXT,                        -- YYYY-MM
  pagado_en TEXT,
  creado TEXT NOT NULL
);
CREATE INDEX idx_pagos_negocio ON pagos(negocio_id, creado);

CREATE TABLE resenas (
  id TEXT PRIMARY KEY,
  negocio_id TEXT NOT NULL,
  autor_nombre TEXT NOT NULL,
  autor_correo_hash TEXT NOT NULL,     -- HMAC; nunca el correo en claro
  estrellas INTEGER NOT NULL CHECK (estrellas BETWEEN 1 AND 5),
  texto TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'publicada' CHECK (estado IN ('publicada', 'oculta')),
  ip_hash TEXT,
  creado TEXT NOT NULL,
  actualizado TEXT NOT NULL,
  UNIQUE (negocio_id, autor_correo_hash)
);
CREATE INDEX idx_resenas_negocio ON resenas(negocio_id, estado, creado);

CREATE TABLE favoritos (
  usuario_id TEXT NOT NULL,
  negocio_id TEXT NOT NULL,
  creado TEXT NOT NULL,
  PRIMARY KEY (usuario_id, negocio_id)
);
CREATE INDEX idx_favoritos_negocio ON favoritos(negocio_id);

CREATE TABLE reportes (
  id TEXT PRIMARY KEY,
  negocio_id TEXT,
  resena_id TEXT,
  motivo TEXT NOT NULL CHECK (motivo IN ('cerrado', 'datos_falsos', 'spam', 'ofensivo', 'derechos', 'otro')),
  detalle TEXT,
  correo TEXT,
  estado TEXT NOT NULL DEFAULT 'nuevo' CHECK (estado IN ('nuevo', 'atendido', 'descartado')),
  ip_hash TEXT,
  creado TEXT NOT NULL,
  resuelto_en TEXT,
  resuelto_por TEXT
);
CREATE INDEX idx_reportes_estado ON reportes(estado, creado);

CREATE TABLE negocio_metricas (
  negocio_id TEXT NOT NULL,
  dia TEXT NOT NULL,                   -- YYYY-MM-DD en zona horaria del negocio
  vistas INTEGER NOT NULL DEFAULT 0,
  clics_telefono INTEGER NOT NULL DEFAULT 0,
  clics_whatsapp INTEGER NOT NULL DEFAULT 0,
  clics_sms INTEGER NOT NULL DEFAULT 0,
  clics_como_llegar INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (negocio_id, dia)
);

CREATE TABLE envios (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL,                  -- codigo | bienvenida | magico | recordatorio | propina | pago_fallido | destacado
  proveedor TEXT NOT NULL DEFAULT 'resend' CHECK (proveedor IN ('resend', 'ses')),
  destino TEXT NOT NULL,
  negocio_id TEXT,
  periodo TEXT,                        -- YYYY-MM (recordatorios)
  estado TEXT NOT NULL CHECK (estado IN ('enviado', 'error', 'omitido')),
  proveedor_id TEXT,                   -- id del mensaje en Resend o SES
  detalle TEXT,
  creado TEXT NOT NULL
);
CREATE INDEX idx_envios_creado ON envios(creado);
-- Un solo recordatorio mensual enviado por negocio y periodo:
CREATE UNIQUE INDEX idx_envios_recordatorio ON envios(negocio_id, periodo)
  WHERE tipo = 'recordatorio' AND estado = 'enviado';

CREATE TABLE limites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clave TEXT NOT NULL,                 -- hash de IP o de correo
  accion TEXT NOT NULL,                -- codigo | verificar | alta | resena | reporte | checkout | geo
  creado TEXT NOT NULL
);
CREATE INDEX idx_limites_busqueda ON limites(clave, accion, creado);

CREATE TABLE auditoria (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,              -- usuario admin o 'sistema'
  accion TEXT NOT NULL,
  entidad TEXT NOT NULL,               -- negocio | resena | reporte | suscripcion | usuario
  entidad_id TEXT NOT NULL,
  detalle TEXT,
  creado TEXT NOT NULL
);
CREATE INDEX idx_auditoria_entidad ON auditoria(entidad, entidad_id, creado);
