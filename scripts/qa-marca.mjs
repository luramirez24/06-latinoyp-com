/**
 * QA de marca e idioma (estático, sin servidor):
 *
 *   node scripts/qa-marca.mjs
 *
 * 1) Falla si aparece la frase prohibida de marca (se construye por partes para
 *    que este archivo no la contenga literalmente) en src/, public/, migrations/ o dist/.
 * 2) En el HTML de dist/ revisa unidades y términos que no corresponden a EE. UU.
 * 3) Higiene HTML: lang="es-US", sin src="" ni href="", todas las <img> con alt,
 *    sin IDs duplicados en una misma página.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');

// Se arma por partes: el archivo no debe contener la frase prohibida ni en su código.
const MARCA_PROHIBIDA = new RegExp(
  ['yel' + 'low\\s*pages?', 'yel' + 'lowpages', 'p[aá]ginas\\s+amarillas'].join('|'),
  'i'
);
const TERMINOS_MX = [/\bkm\b/i, /\bMXN\b/i, /\bfacturan\b/i, /\bcolonia\b/i];

const OMITIR_DIR = new Set(['node_modules', '.astro', '.wrangler', '.datos', '.git', 'dist', 'docs']);
const TEXTO_EXT = new Set(['.ts', '.astro', '.mjs', '.js', '.json', '.jsonc', '.sql', '.css', '.html', '.svg', '.txt', '.xml', '.md', '.webmanifest']);

function* recorrer(dir) {
  if (!existsSync(dir)) return;
  for (const nombre of readdirSync(dir)) {
    if (OMITIR_DIR.has(nombre)) continue;
    const ruta = join(dir, nombre);
    const info = statSync(ruta);
    if (info.isDirectory()) yield* recorrer(ruta);
    else yield ruta;
  }
}

let fallas = 0;
let revisiones = 0;
const fallo = (mensaje) => {
  fallas += 1;
  console.log(`  FALLA ${mensaje}`);
};
const ok = (mensaje) => {
  revisiones += 1;
  console.log(`  ok    ${mensaje}`);
};

/* 1) Frase prohibida de marca en el contenido que llega al usuario */
const raices = ['src', 'public', 'migrations', 'scripts', 'dist'].map((d) => join(RAIZ, d));
let conProhibida = 0;
for (const raiz of raices) {
  for (const ruta of recorrer(raiz)) {
    const ext = extname(ruta).toLowerCase();
    if (!TEXTO_EXT.has(ext)) continue;
    if (relative(RAIZ, ruta).replace(/\\/g, '/') === 'scripts/qa-marca.mjs') continue;
    const contenido = readFileSync(ruta, 'utf8');
    if (MARCA_PROHIBIDA.test(contenido)) {
      conProhibida += 1;
      fallo(`frase de marca prohibida en ${relative(RAIZ, ruta)}`);
    }
  }
}
if (conProhibida === 0) ok('sin frases de marca prohibidas en src/, public/, migrations/, scripts/ y dist/');

/* 2) y 3) Revisión del HTML construido */
const dist = join(RAIZ, 'dist');
if (!existsSync(dist)) {
  console.log('  aviso dist/ no existe todavía; corre «npm run build» para la revisión completa del HTML.');
} else {
  let paginas = 0;
  let malIdioma = 0;
  let malUnidades = 0;
  let malSrc = 0;
  let malAlt = 0;
  let malIds = 0;

  for (const ruta of recorrer(dist)) {
    if (!ruta.endsWith('.html')) continue;
    paginas += 1;
    const html = readFileSync(ruta, 'utf8');
    const rel = relative(dist, ruta);

    if (!/<html[^>]+lang="es-US"/.test(html)) {
      malIdioma += 1;
      fallo(`sin lang="es-US" en ${rel}`);
    }

    if (/<img\b(?![^>]*\balt=)[^>]*>/i.test(html)) {
      malAlt += 1;
      fallo(`<img> sin alt en ${rel}`);
    }
    if (/\b(?:src|href)=""(?=[\s>])/i.test(html)) {
      malSrc += 1;
      fallo(`src="" o href="" en ${rel}`);
    }

    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    const duplicados = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (duplicados.length) {
      malIds += 1;
      fallo(`IDs duplicados en ${rel}: ${[...new Set(duplicados)].slice(0, 5).join(', ')}`);
    }

    const visible = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ');
    for (const re of TERMINOS_MX) {
      const m = visible.match(re);
      if (m) {
        malUnidades += 1;
        fallo(`término no adaptado a EE. UU. («${m[0]}») en ${rel}`);
      }
    }
  }

  if (paginas === 0) {
    ok('dist/ sin HTML estático (sitio SSR): la higiene del HTML se valida en vivo con «npm run qa»');
  } else {
    ok(`HTML revisado: ${paginas} páginas · lang es-US ${malIdioma ? 'con fallas' : 'ok'} · unidades ${malUnidades ? 'con fallas' : 'ok'} · img alt ${malAlt ? 'con fallas' : 'ok'} · src/href vacíos ${malSrc ? 'con fallas' : 'ok'} · IDs ${malIds ? 'con fallas' : 'ok'}`);
  }
}

console.log(`\nQA de marca: ${revisiones} revisiones aprobadas, ${fallas} fallas.`);
process.exit(fallas ? 1 : 0);
