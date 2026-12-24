-- LatinoYP.com — datos personales del administrador del panel y acceso opcional con contraseña
-- Aplicar con: npx wrangler d1 migrations apply latinoyp_db --local | --remote

ALTER TABLE usuarios ADD COLUMN direccion_personal TEXT;
ALTER TABLE usuarios ADD COLUMN genero TEXT CHECK (genero IS NULL OR genero IN ('hombre', 'mujer'));
ALTER TABLE usuarios ADD COLUMN password_hash TEXT;
