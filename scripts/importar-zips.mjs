/**
 * Importa los ZIP Codes de EE. UU. a la tabla `zips` de D1.
 *
 *   node scripts/importar-zips.mjs --local     (por defecto)
 *   node scripts/importar-zips.mjs --remote    (requiere database_id en wrangler.jsonc)
 *   node scripts/importar-zips.mjs --solo-generar
 *
 * Fuente: GeoNames «US postal codes» (https://download.geonames.org/export/zip/), CC BY 4.0.
 * La zona horaria se calcula con tz-lookup a partir de lat/lon. No se usa ninguna API de pago.
 * Cobertura: 50 estados + DC + Puerto Rico. Un registro por ZIP (se prefiere el de mejor precisión).
 */
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { strFromU8, unzipSync } from 'fflate';
import tzlookup from 'tz-lookup';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATOS = join(RAIZ, '.datos');
const URL_FUENTE = 'https://download.geonames.org/export/zip/US.zip';

const ESTADOS = new Set([
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA',
  'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM',
  'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA',
  'WV', 'WI', 'WY', 'PR',
]);

const argumentos = new Set(process.argv.slice(2));
const destino = argumentos.has('--remote') ? '--remote' : '--local';
const soloGenerar = argumentos.has('--solo-generar');

const escapar = (texto) => String(texto).replace(/'/g, "''");

function precision(accuracy) {
  // GeoNames: 6 = más preciso (SSA), 4 = centro del ZIP, 3/1 = estimado.
  if (accuracy === 6) return 3;
  if (accuracy === 4) return 2;
  if (accuracy === 3) return 1;
  return 0;
}

async function obtenerTexto() {
  mkdirSync(DATOS, { recursive: true });
  const cacheZip = join(DATOS, 'US.zip');
  if (!existsSync(cacheZip)) {
    console.log('Descargando GeoNames US.zip…');
    const respuesta = await fetch(URL_FUENTE, { headers: { 'user-agent': 'LatinoYP/1.0 (importar-zips)' } });
    if (!respuesta.ok) throw new Error(`No se pudo descargar ${URL_FUENTE}: HTTP ${respuesta.status}`);
    writeFileSync(cacheZip, new Uint8Array(await respuesta.arrayBuffer()));
  }
  const archivos = unzipSync(new Uint8Array(readFileSync(cacheZip)));
  const nombre = Object.keys(archivos).find((n) => n.endsWith('US.txt'));
  if (!nombre) throw new Error('US.zip no contiene US.txt');
  return strFromU8(archivos[nombre]);
}

function construirFilas(texto) {
  const porZip = new Map();
  let descartadas = 0;

  for (const linea of texto.split(/\r?\n/)) {
    if (!linea.trim()) continue;
    const c = linea.split('\t');
    if (c[0] !== 'US') continue;
    const zip = (c[1] || '').trim();
    const ciudad = (c[2] || '').trim();
    const estado = (c[4] || '').trim().toUpperCase();
    const lat = Number(c[9]);
    const lon = Number(c[10]);
    const acc = precision(Number(c[11] || 1));
    if (!/^\d{5}$/.test(zip) || !ciudad || !ESTADOS.has(estado) || !Number.isFinite(lat) || !Number.isFinite(lon)) {
      descartadas += 1;
      continue;
    }
    const previa = porZip.get(zip);
    if (!previa || acc > previa.acc) {
      porZip.set(zip, { zip, ciudad, estado, lat, lon, acc });
    }
  }

  const filas = [...porZip.values()].sort((a, b) => a.zip.localeCompare(b.zip));
  return { filas, descartadas };
}

function generarSql(filas) {
  const lineas = [
    '-- LatinoYP.com · carga de ZIP Codes de EE. UU. (GeoNames, CC BY 4.0)',
    '-- Generado por scripts/importar-zips.mjs. No editar a mano.',
    '',
  ];
  const LOTE = 200;
  let sinZona = 0;

  for (let i = 0; i < filas.length; i += LOTE) {
    const lote = filas.slice(i, i + LOTE);
    const valores = lote.map((f) => {
      let zona = '';
      try {
        zona = tzlookup(f.lat, f.lon) || '';
      } catch {
        zona = '';
      }
      if (!zona) {
        sinZona += 1;
        zona = 'America/Chicago';
      }
      return `('${f.zip}','${escapar(f.ciudad)}','${f.estado}',${f.lat},${f.lon},'${zona}')`;
    });
    lineas.push(
      'INSERT INTO zips (zip, ciudad, estado_us, lat, lon, zona_horaria) VALUES\n  ' +
        valores.join(',\n  ') +
        '\nON CONFLICT(zip) DO UPDATE SET ciudad = excluded.ciudad, estado_us = excluded.estado_us, lat = excluded.lat, lon = excluded.lon, zona_horaria = excluded.zona_horaria;'
    );
    lineas.push('');
  }

  return { sql: lineas.join('\n'), sinZona };
}

const texto = await obtenerTexto();
const { filas, descartadas } = construirFilas(texto);
if (filas.length < 30000) throw new Error(`Solo se leyeron ${filas.length} ZIP; algo salió mal con la fuente.`);

const { sql, sinZona } = generarSql(filas);
const salida = join(DATOS, 'zips.sql');
writeFileSync(salida, sql, 'utf8');

console.log(`ZIPs únicos: ${filas.length} · descartados: ${descartadas} · sin zona horaria: ${sinZona}`);
console.log(`SQL generado: ${salida} (${(sql.length / 1024 / 1024).toFixed(2)} MB)`);

if (!soloGenerar) {
  console.log(`Aplicando migraciones (${destino})…`);
  execSync(`npx wrangler d1 migrations apply latinoyp_db ${destino}`, { cwd: RAIZ, stdio: 'inherit' });
  console.log(`Cargando zips en D1 (${destino})…`);
  execSync(`npx wrangler d1 execute latinoyp_db ${destino} --file=.datos/zips.sql`, { cwd: RAIZ, stdio: 'inherit' });
  console.log('Listo. Prueba: SELECT ciudad, estado_us, zona_horaria FROM zips WHERE zip = \'90011\';');
}
