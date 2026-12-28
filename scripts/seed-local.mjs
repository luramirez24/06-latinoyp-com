/**
 * Datos demo para desarrollo local (NUNCA para producción).
 *
 *   node scripts/seed-local.mjs
 *
 * Crea al dueño demo y 25 fichas ficticias con teléfonos de la serie 555-01xx
 * (reservada para ficción en EE. UU.). Ciudad, estado, coordenadas y zona horaria
 * se copian de la tabla `zips`, así que los datos son coherentes con el mapa real.
 * Todo se inserta con prefijo `demo-` y se puede borrar sin tocar datos reales.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATOS = join(RAIZ, '.datos');
mkdirSync(DATOS, { recursive: true });

const AHORA = new Date();
const enDias = (dias) => new Date(AHORA.getTime() + dias * 86400000).toISOString();
const haceDias = (dias) => new Date(AHORA.getTime() - dias * 86400000).toISOString();

const H = (obj) => JSON.stringify(obj);
const TODOS = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'];

function horario(dias, abre, cierra) {
  const o = {};
  for (const d of dias) o[d] = [abre, cierra];
  return H(o);
}

const NEGOCIOS = [
  {
    slug: 'taqueria-el-buen-pastor', nombre: 'Taquería El Buen Pastor', categoria: 'comida-antojitos', zip: '90011',
    descripcion: 'Tacos al pastor, quesabirria y antojitos hechos al momento. Servimos desayunos, comidas y cenas todos los días.',
    sobre: 'Somos una taquería familiar en el sur de Los Ángeles. Nuestra especialidad es el pastor hecho en trompo y las quesabirria con consomé.\nAceptamos efectivo y tarjeta. Hay estacionamiento en la parte trasera.',
    productos: ['tacos al pastor', 'quesabirria', 'antojitos', 'tortas'],
    tel: '2135550142', wa: '2135550142', dir: '4520 S Avalon Blvd', precio: 12, domicilio: 1, apoyo: 1, apoyoMonto: 500,
    destacadoDias: 26, horario: horario(TODOS, '09:00', '22:00'), sitio: null, ig: '@taqueriaelbuenpastor', fb: null,
  },
  {
    slug: 'panaderia-la-espiga-de-oro', nombre: 'Panadería La Espiga de Oro', categoria: 'comida-antojitos', zip: '90011',
    descripcion: 'Pan dulce recién horneado, pasteles por encargo, bolillos y gelatinas. Tradición mexicana desde 1998.',
    sobre: 'Cada mañana horneamos conchas, cuernitos, orejas y pan de muerto en temporada. Hacemos pasteles personalizados con 48 horas de anticipación.',
    productos: ['pan dulce', 'pasteles por encargo', 'bolillos', 'gelatinas'],
    tel: '2135550177', wa: null, dir: '10920 S Central Ave', precio: 8, domicilio: 0, apoyo: 1, apoyoMonto: 300,
    destacadoDias: null, horario: horario(['mar', 'mie', 'jue', 'vie', 'sab', 'dom'], '06:00', '20:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'mariscos-el-puerto-nuevo', nombre: 'Mariscos El Puerto Nuevo', categoria: 'comida-antojitos', zip: '90015',
    descripcion: 'Cocteles de camarón, ceviches, pescado frito y mariscadas estilo Sinaloa. Ambiente familiar y servicio a domicilio.',
    sobre: 'Pescado y marisco fresco todos los días. Prueba nuestro coctel campechana y las tostadas de ceviche de callo.',
    productos: ['cocteles de camarón', 'ceviches', 'pescado frito', 'mariscadas'],
    tel: '2135550188', wa: '2135550190', dir: '1200 S Maple Ave', precio: 18, domicilio: 1, apoyo: 0,
    destacadoDias: 18, horario: horario(['mie', 'jue', 'vie', 'sab', 'dom', 'lun'], '11:00', '21:00'), sitio: 'mariscoselpuertonuevo.com', ig: null, fb: null,
  },
  {
    slug: 'taller-mecanico-hermanos-garcia', nombre: 'Taller Mecánico Hermanos García', categoria: 'talleres-mecanica', zip: '90022',
    descripcion: 'Mecánica general, afinaciones, frenos, clutch y diagnóstico por computadora. Presupuesto sin compromiso.',
    sobre: 'Más de 20 años reparando autos y trocas. Hablamos español y explicamos cada reparación antes de empezar.',
    productos: ['frenos', 'clutch', 'afinaciones', 'diagnóstico por computadora'],
    tel: '3235550111', wa: '3235550111', dir: '5812 E Olympic Blvd', precio: 60, domicilio: 0, apoyo: 0,
    destacadoDias: null, horario: H({ lun: ['08:00', '18:00'], mar: ['08:00', '18:00'], mie: ['08:00', '18:00'], jue: ['08:00', '18:00'], vie: ['08:00', '18:00'], sab: ['08:00', '14:00'] }), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'llantas-y-frenos-rapido', nombre: 'Llantas y Frenos Rápido', categoria: 'talleres-mecanica', zip: '77036',
    descripcion: 'Venta y montaje de llantas nuevas y usadas, alineación, balanceo y cambio de frenos el mismo día.',
    sobre: 'Atendemos sin cita. Contamos con llantas para auto, camioneta y troca. Aceptamos efectivo y tarjeta.',
    tel: '7135550133', wa: '7135550133', dir: '6900 Corporate Dr', precio: 45, domicilio: 0, apoyo: 1, apoyoMonto: 500,
    destacadoDias: null, horario: horario(['lun', 'mar', 'mie', 'jue', 'vie', 'sab'], '08:00', '19:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'carroceria-y-pintura-el-rayo', nombre: 'Carrocería y Pintura El Rayo', categoria: 'talleres-mecanica', zip: '77081',
    descripcion: 'Hojalatería, pintura automotriz, reparación de golpes y trabajos para aseguranza. Entrega puntual.',
    sobre: 'Cabina de pintura profesional y técnicos certificados. Trabajamos con todas las aseguradoras.',
    tel: '7135550150', wa: '7135550151', dir: '5900 Hillcroft St', precio: 150, domicilio: 0, apoyo: 0,
    destacadoDias: 21, horario: horario(['lun', 'mar', 'mie', 'jue', 'vie'], '08:00', '18:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'construccion-y-remodelaciones-hernandez', nombre: 'Construcción y Remodelaciones Hernández', categoria: 'construccion-handyman', zip: '75211',
    descripcion: 'Remodelación de cocinas y baños, pisos, azulejo, tablaroca, pintura y ampliaciones. Cotización gratis.',
    sobre: 'Contratistas con licencia y seguro. Trabajamos en Dallas y DFW. Presupuesto claro y contrato por escrito.',
    tel: '2145550161', wa: '2145550161', dir: '2800 W Davis St', precio: 500, domicilio: 1, apoyo: 1, apoyoMonto: 1000,
    destacadoDias: null, horario: horario(['lun', 'mar', 'mie', 'jue', 'vie', 'sab'], '07:00', '19:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'handyman-los-compadres', nombre: 'Handyman Los Compadres', categoria: 'construccion-handyman', zip: '75220',
    descripcion: 'Reparaciones del hogar: plomería menor, electricidad, puertas, closets, muebles y mantenimiento general.',
    sobre: 'Somos dos hermanos con 15 años de experiencia. Vamos a tu casa, revisamos el problema y te damos precio antes de trabajar.',
    tel: '2145550124', wa: '2145550124', dir: '8700 Harry Hines Blvd', precio: 75, domicilio: 1, apoyo: 0,
    destacadoDias: null, horario: horario(['lun', 'mar', 'mie', 'jue', 'vie'], '08:00', '18:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'plomeria-el-buen-servicio', nombre: 'Plomería El Buen Servicio', categoria: 'construccion-handyman', zip: '78207',
    descripcion: 'Fugas de agua, destapes, calentadores, baños completos y reparaciones de emergencia las 24 horas.',
    sobre: 'Servicio de emergencia 24/7 en San Antonio. Llegamos en menos de una hora en la mayoría de los casos.',
    tel: '2105550199', wa: '2105550199', dir: '1200 Guadalupe St', precio: 90, domicilio: 1, apoyo: 0, veinticuatro: 1,
    destacadoDias: 14, horario: null, sitio: null, ig: null, fb: null,
  },
  {
    slug: 'electricidad-y-climas-san-antonio', nombre: 'Electricidad y Climas San Antonio', categoria: 'construccion-handyman', zip: '78228',
    descripcion: 'Instalación y reparación eléctrica, aire acondicionado, calefacción y ventilación para casas y negocios.',
    sobre: 'Técnicos con licencia. Damos garantía por escrito de 90 días en mano de obra.',
    tel: '2105550176', wa: '2105550176', dir: '2500 Culebra Rd', precio: 120, domicilio: 1, apoyo: 0,
    destacadoDias: null, horario: horario(['lun', 'mar', 'mie', 'jue', 'vie', 'sab'], '08:00', '18:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'limpieza-brillante', nombre: 'Limpieza Brillante', categoria: 'servicios', zip: '60609',
    descripcion: 'Limpieza profunda de casas, departamentos y oficinas. Servicio semanal, quincenal o por evento.',
    sobre: 'Llevamos nuestros propios productos. Precios por tamaño de la casa y frecuencia del servicio.',
    tel: '3125550118', wa: '3125550118', dir: '4700 S Ashland Ave', precio: 80, domicilio: 1, apoyo: 1, apoyoMonto: 500,
    destacadoDias: null, horario: horario(['lun', 'mar', 'mie', 'jue', 'vie', 'sab'], '08:00', '18:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'barberia-el-rey', nombre: 'Barbería El Rey', categoria: 'servicios', zip: '60629',
    descripcion: 'Cortes clásicos y modernos, fade, barba y afeitado con toalla caliente. Atención sin cita.',
    sobre: 'Barberos con estilo y plática buena. Niños, jóvenes y adultos. Cita disponible por WhatsApp.',
    tel: '7735550129', wa: '7735550129', dir: '3600 W 63rd St', precio: 25, domicilio: 0, apoyo: 0,
    destacadoDias: null, horario: horario(['mar', 'mie', 'jue', 'vie', 'sab', 'dom'], '10:00', '20:00'), sitio: null, ig: '@barberiaelrey', fb: null,
  },
  {
    slug: 'salon-de-belleza-flor-de-mayo', nombre: 'Salón de Belleza Flor de Mayo', categoria: 'servicios', zip: '33135',
    descripcion: 'Uñas acrílicas, pedicure, cortes, tintes, peinados para fiesta y maquillaje profesional.',
    sobre: 'Un espacio cómodo y limpio en el corazón de La Pequeña Habana. Atendemos con y sin cita.',
    tel: '3055550143', wa: '3055550143', dir: '1500 SW 8th St', precio: 35, domicilio: 0, apoyo: 1, apoyoMonto: 300,
    destacadoDias: 25, horario: H({ mar: ['09:00', '19:00'], mie: ['09:00', '19:00'], jue: ['09:00', '19:00'], vie: ['09:00', '19:00'], sab: ['09:00', '19:00'], dom: ['10:00', '16:00'] }), sitio: null, ig: '@flordemayosalon', fb: null,
  },
  {
    slug: 'mudanzas-latinas-express', nombre: 'Mudanzas Latinas Express', categoria: 'servicios', zip: '33125',
    descripcion: 'Mudanzas locales y de larga distancia, fletes, carga y descarga. Camión con rampa y equipo completo.',
    sobre: 'Trabajamos todos los días. Cotización por teléfono en minutos y precio cerrado antes de empezar.',
    tel: '3055550154', wa: '3055550154', dir: '2100 NW 22nd St', precio: 120, domicilio: 1, apoyo: 0,
    destacadoDias: null, horario: horario(TODOS, '07:00', '20:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'abarrotes-la-mexicana', nombre: 'Abarrotes La Mexicana', categoria: 'tiendas', zip: '85033',
    descripcion: 'Abarrotes, tortillas hechas a mano, cremería, dulces mexicanos, piñatas y recargas de celular.',
    sobre: 'Tu tienda de confianza en Phoenix. Surtimos mandado por WhatsApp dentro de la misma zona.',
    tel: '6025550137', wa: '6025550137', dir: '7500 W Indian School Rd', precio: 5, domicilio: 0, apoyo: 0,
    destacadoDias: null, horario: horario(TODOS, '07:00', '21:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'carniceria-y-taqueria-el-torito', nombre: 'Carnicería El Torito', categoria: 'tiendas', zip: '85015',
    descripcion: 'Carne fresca de res, cerdo y pollo, cortes para asada, chorizo hecho en casa y marinados preparados.',
    sobre: 'Cortamos al momento. Paquetes para carne asada y mandado por encargo.',
    tel: '6025550168', wa: null, dir: '1800 W Camelback Rd', precio: 10, domicilio: 0, apoyo: 1, apoyoMonto: 500,
    destacadoDias: null, horario: H({ lun: ['07:00', '20:00'], mar: ['07:00', '20:00'], mie: ['07:00', '20:00'], jue: ['07:00', '20:00'], vie: ['07:00', '20:00'], sab: ['07:00', '20:00'], dom: ['07:00', '15:00'] }), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'tienda-de-regalos-mi-tierra', nombre: 'Tienda de Regalos Mi Tierra', categoria: 'tiendas', zip: '30310',
    descripcion: 'Artesanías, ropa típica, dulces, piñatas y regalos para quinceañeras, bautizos y posadas.',
    sobre: 'Traemos productos de México y Centroamérica. Hacemos arreglos y canastas por encargo.',
    tel: '4045550119', wa: '4045550119', dir: '900 Metropolitan Pkwy SW', precio: 15, domicilio: 0, apoyo: 0,
    destacadoDias: null, horario: horario(['lun', 'mar', 'mie', 'jue', 'vie', 'sab'], '10:00', '19:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'restaurante-sabor-catracho', nombre: 'Restaurante Sabor Catracho', categoria: 'comida-antojitos', zip: '30318',
    descripcion: 'Pupusas, baleadas, pollo con tajadas, sopa de caracol y desayunos típicos hondureños.',
    sobre: 'Recetas de familia desde 2010. Porciones generosas y café de altura de Marcala.',
    tel: '4045550172', wa: '4045550172', dir: '1200 Marietta St NW', precio: 14, domicilio: 1, apoyo: 1, apoyoMonto: 500,
    destacadoDias: null, horario: horario(['mar', 'mie', 'jue', 'vie', 'sab', 'dom'], '10:00', '21:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'costura-y-arreglos-yolanda', nombre: 'Costura y Arreglos Yolanda', categoria: 'servicios', zip: '11220',
    descripcion: 'Arreglos de ropa, bastillas, cierres, vestidos de fiesta a medida y composturas en general.',
    sobre: 'Más de 25 años cosiendo para la comunidad. Entregas rápidas y trato personal.',
    tel: '7185550146', wa: null, dir: '5401 5th Ave', precio: 15, domicilio: 0, apoyo: 0,
    destacadoDias: null, horario: H({ lun: ['09:00', '18:00'], mar: ['09:00', '18:00'], mie: ['09:00', '18:00'], jue: ['09:00', '18:00'], vie: ['09:00', '18:00'], sab: ['09:00', '14:00'] }), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'multiservicios-el-progreso', nombre: 'Multiservicios El Progreso', categoria: 'servicios', zip: '11232',
    descripcion: 'Envíos de dinero, giros, recargas, copias, impresiones, notarías y trámites en general.',
    sobre: 'Atendemos en español todos los días. Envíos a México, Centroamérica y Sudamérica.',
    tel: '7185550181', wa: '7185550181', dir: '4102 5th Ave', precio: 5, domicilio: 0, apoyo: 0,
    destacadoDias: null, horario: horario(['lun', 'mar', 'mie', 'jue', 'vie', 'sab'], '09:00', '19:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'taqueria-los-primos', nombre: 'Taquería Los Primos', categoria: 'comida-antojitos', zip: '19140',
    descripcion: 'Tacos de carnitas, suadero, al pastor y quesadillas. Salsas caseras y aguas frescas del día.',
    sobre: 'Taquería de barrio con sazón de casa. Servicio a domicilio en un radio de 5 millas.',
    tel: '2155550135', wa: '2155550135', dir: '2800 N 5th St', precio: 10, domicilio: 1, apoyo: 0,
    destacadoDias: 20, horario: horario(TODOS, '10:00', '22:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'taller-automotriz-filadelfia', nombre: 'Taller Automotriz Filadelfia', categoria: 'talleres-mecanica', zip: '19134',
    descripcion: 'Reparación de motores, transmisiones, suspensión, frenos e inspección estatal. Servicio de grúa.',
    sobre: 'Diagnóstico honesto y precios justos. Presupuesto por escrito antes de cualquier reparación.',
    tel: '2155550167', wa: '2155550167', dir: '3100 Kensington Ave', precio: 55, domicilio: 0, apoyo: 0,
    destacadoDias: null, horario: horario(['lun', 'mar', 'mie', 'jue', 'vie'], '08:00', '18:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'taqueria-y-mariscos-la-perla', nombre: 'Taquería y Mariscos La Perla', categoria: 'comida-antojitos', zip: '92113',
    descripcion: 'Tacos de pescado estilo Ensenada, cocteles, mariscadas y carnes asadas los fines de semana.',
    sobre: 'A un costado del mercado. Especialidad en filete de pescado empanizado y salsas de la casa.',
    tel: '6195550114', wa: '6195550114', dir: '2100 Logan Ave', precio: 13, domicilio: 1, apoyo: 0,
    destacadoDias: null, horario: horario(['mie', 'jue', 'vie', 'sab', 'dom', 'lun'], '09:00', '21:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'jardineria-green-latinos', nombre: 'Jardinería Green Latinos', categoria: 'servicios', zip: '79936',
    descripcion: 'Corte de pasto, limpieza de jardín, poda de árboles, sistema de riego y diseño de jardines.',
    sobre: 'Servicio semanal o por visita en El Paso. Traemos nuestro propio equipo.',
    tel: '9155550158', wa: '9155550158', dir: '11300 Montwood Dr', precio: 60, domicilio: 1, apoyo: 0,
    destacadoDias: null, horario: horario(['lun', 'mar', 'mie', 'jue', 'vie', 'sab'], '07:00', '17:00'), sitio: null, ig: null, fb: null,
  },
  {
    slug: 'botanica-y-farmacia-la-fe', nombre: 'Botánica y Farmacia La Fe', categoria: 'tiendas', zip: '93701',
    descripcion: 'Remedios naturales, hierbas, veladoras, aceites y productos de cuidado personal. Atención en español.',
    sobre: 'Un rincón de tradición y bienestar en Fresno. Encontrarás tés, pomadas y artículos para el hogar.',
    productos: ['insulina', 'glucómetro', 'vitaminas', 'remedios naturales', 'veladoras'],
    tel: '5595550123', wa: null, dir: '1200 Fulton St', precio: 12, domicilio: 0, apoyo: 0,
    destacadoDias: null, horario: horario(['lun', 'mar', 'mie', 'jue', 'vie', 'sab'], '09:00', '19:00'), sitio: null, ig: null, fb: null,
  },
];

const esc = (v) => (v == null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);
const urlWeb = (v) => (!v ? null : /^https?:\/\//i.test(v) ? v : `https://${v}`);
const urlRed = (v, red) =>
  !v ? null : /^https?:\/\//i.test(v) ? v : v.includes('.') ? urlWeb(v) : `https://${red}.com/${String(v).replace(/^@/, '')}`;

const lineas = [
  '-- LatinoYP.com · datos demo SOLO para desarrollo local (teléfonos ficticios 555-01xx)',
  "DELETE FROM negocios WHERE id LIKE 'demo-%';",
  "DELETE FROM usuarios WHERE id = 'demo-dueno';",
  "INSERT INTO usuarios (id, correo, nombre, telefono, rol, correo_verificado, creado, actualizado) VALUES ('demo-dueno', 'demo@latinoyp.com', 'María López', '+12135550100', 'admin', 1, '2026-12-01T10:00:00.000Z', '2026-12-01T10:00:00.000Z');",
  '',
];

NEGOCIOS.forEach((n, i) => {
  const id = `demo-${String(i + 1).padStart(2, '0')}`;
  const creado = haceDias(30 - i);
  const tel = `+1${n.tel}`;
  const wa = n.wa ? `+1${n.wa}` : null;
  lineas.push(
    `INSERT INTO negocios (
  id, slug, propietario_id, categoria_id, nombre, descripcion, sobre, productos,
  telefono, whatsapp, correo_publico, sitio_web, facebook, instagram,
  direccion, ciudad, estado_us, zip, lat, lon, zona_horaria,
  precio_desde, habla_espanol, abierto_24h, a_domicilio, horario,
  logo_clave, fotos, estado, apoya_comunidad, apoyo_monto_centavos, apoyo_desde, destacado_hasta,
  creado, actualizado
)
SELECT
  ${esc(id)}, ${esc(n.slug)}, 'demo-dueno', ${esc(n.categoria)}, ${esc(n.nombre)}, ${esc(n.descripcion)}, ${esc(n.sobre)}, ${esc(n.productos ? JSON.stringify(n.productos) : null)},
  ${esc(tel)}, ${esc(wa)}, NULL, ${esc(urlWeb(n.sitio))}, ${esc(urlRed(n.fb, 'facebook'))}, ${esc(urlRed(n.ig, 'instagram'))},
  ${esc(n.dir || null)}, z.ciudad, z.estado_us, z.zip, z.lat, z.lon, z.zona_horaria,
  ${n.precio ?? 'NULL'}, 1, ${n.veinticuatro || 0}, ${n.domicilio || 0}, ${esc(n.horario || null)},
  NULL, '[]', 'activo', ${n.apoyo || 0}, ${n.apoyo ? n.apoyoMonto : 'NULL'}, ${n.apoyo ? esc(haceDias(10)) : 'NULL'}, ${n.destacadoDias ? esc(enDias(n.destacadoDias)) : 'NULL'},
  ${esc(creado)}, ${esc(haceDias(i % 7))}
FROM zips z WHERE z.zip = ${esc(n.zip)};`
  );
});

const sql = `${lineas.join('\n')}\n`;
const archivo = join(DATOS, 'seed.sql');
writeFileSync(archivo, sql, 'utf8');
console.log(`Seed generado: ${archivo} (${NEGOCIOS.length} fichas demo)`);

if (!process.argv.includes('--solo-generar')) {
  execFileSync('npx', ['wrangler', 'd1', 'execute', 'latinoyp_db', '--local', '--file=.datos/seed.sql'], {
    cwd: RAIZ,
    stdio: ['ignore', 'ignore', 'inherit'],
    shell: true,
  });
  console.log('Seed aplicado a la D1 local.');
}
