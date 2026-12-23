-- LatinoYP.com · categorías base (los 5 slugs que usan los chips y /categoria/[slug])
-- Aplicar con: npx wrangler d1 migrations apply latinoyp_db --local | --remote

INSERT OR IGNORE INTO categorias (id, nombre, descripcion, icono, orden, activa) VALUES
  ('comida-antojitos', 'Comida / Antojitos', 'Restaurantes, taquerías, food trucks, panaderías, repostería y antojitos latinos.', 'comida', 1, 1),
  ('talleres-mecanica', 'Talleres / Mecánica', 'Talleres mecánicos, hojalatería, llantas, frenos y servicio automotriz.', 'taller', 2, 1),
  ('construccion-handyman', 'Construcción / Handyman', 'Contratistas, albañilería, plomería, electricidad, pintura y reparaciones del hogar.', 'construccion', 3, 1),
  ('servicios', 'Servicios', 'Limpieza, jardinería, belleza, mudanzas, contabilidad, inmobiliaria y más.', 'servicios', 4, 1),
  ('tiendas', 'Tiendas', 'Abarrotes, carnicerías, tiendas de ropa, regalos y productos latinos.', 'tienda', 5, 1);
