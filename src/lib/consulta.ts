import type { AstroCookies } from 'astro';
import { UBICACION_POR_DEFECTO, buscarZip, guardarUbicacion, leerUbicacion, ubicacionDesdeZip, zipValido } from './geo';
import type { D1, Ubicacion } from './tipos';

export type FiltrosUrl = {
  q: string;
  espanol: boolean;
  veinticuatro: boolean;
  domicilio: boolean;
  cita: boolean;
  radio: number;
  cat: string;
  zip: string;
  pagina: number;
};

/** Lee los filtros de la URL. `catForzada` se usa en /categoria/[slug]. */
export function leerFiltros(url: URL, catForzada?: string): FiltrosUrl {
  const p = url.searchParams;
  const pagina = Math.floor(Number(p.get('pagina')) || 1);
  return {
    q: (p.get('q') || '').trim().slice(0, 80),
    espanol: p.get('espanol') === '1',
    veinticuatro: p.get('veinticuatro') === '1',
    domicilio: p.get('domicilio') === '1',
    cita: p.get('cita') === '1',
    radio: [10, 25, 50].includes(Number(p.get('radio'))) ? Number(p.get('radio')) : 10,
    cat: catForzada ?? (p.get('cat') || '').trim().slice(0, 40),
    zip: zipValido(p.get('zip')) ? String(p.get('zip')).trim() : '',
    pagina: Math.max(1, Math.min(500, pagina)),
  };
}

/**
 * Ubicación para la página: si la URL trae ?zip= válido, se valida contra `zips`
 * y se guarda en cookie; si no, se usa la cookie existente; si tampoco hay cookie,
 * se usa la ubicación por defecto (Houston, TX · 77023).
 */
export async function resolverUbicacion(
  db: D1,
  cookies: AstroCookies,
  zipParam: string,
  seguro: boolean
): Promise<Ubicacion> {
  if (zipParam) {
    const fila = await buscarZip(db, zipParam);
    if (fila) {
      const ubi = ubicacionDesdeZip(fila, 'zip');
      guardarUbicacion(cookies, ubi, seguro);
      return ubi;
    }
  }
  return leerUbicacion(cookies) || UBICACION_POR_DEFECTO;
}

export function urlConFiltros(
  base: string,
  f: {
    q?: string;
    espanol?: boolean;
    veinticuatro?: boolean;
    domicilio?: boolean;
    cita?: boolean;
    radio?: number;
    cat?: string;
    pagina?: number;
  }
): string {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.espanol) p.set('espanol', '1');
  if (f.veinticuatro) p.set('veinticuatro', '1');
  if (f.domicilio) p.set('domicilio', '1');
  if (f.cita) p.set('cita', '1');
  if (f.radio && f.radio !== 10) p.set('radio', String(f.radio));
  if (f.cat) p.set('cat', f.cat);
  if (f.pagina && f.pagina > 1) p.set('pagina', String(f.pagina));
  const s = p.toString();
  return s ? `${base}?${s}` : base;
}
