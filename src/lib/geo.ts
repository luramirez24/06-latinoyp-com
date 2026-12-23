import type { AstroCookies } from 'astro';
import { COOKIE_UBI, type D1, type Ubicacion, type Zip } from './tipos';

export const RADIO_TIERRA_MI = 3958.7613;

const aRadianes = (grados: number) => (grados * Math.PI) / 180;

/** Distancia ortodrómica (haversine) en millas terrestres. */
export function distanciaMi(lat1: number, lon1: number, lat2: number, lon2: number) {
  const dLat = aRadianes(lat2 - lat1);
  const dLon = aRadianes(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(aRadianes(lat1)) * Math.cos(aRadianes(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * RADIO_TIERRA_MI * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** «a 3.9 mi», «a 12 mi», «a menos de 0.1 mi». */
export function formatearMillas(mi: number | null | undefined) {
  if (mi == null || !Number.isFinite(mi)) return '';
  if (mi < 0.1) return 'a menos de 0.1 mi';
  if (mi < 10) return `a ${mi.toFixed(1)} mi`;
  return `a ${Math.round(mi).toLocaleString('en-US')} mi`;
}

export const zipValido = (zip: unknown): zip is string =>
  typeof zip === 'string' && /^\d{5}$/.test(zip.trim());

export async function buscarZip(db: D1, zip: string): Promise<Zip | null> {
  if (!zipValido(zip)) return null;
  const fila = await db
    .prepare('SELECT zip, ciudad, estado_us, lat, lon, zona_horaria FROM zips WHERE zip = ?')
    .bind(zip.trim())
    .first<Zip>();
  return fila || null;
}

/** ZIP más cercano a un punto (para geolocalización del navegador). */
export async function zipMasCercano(db: D1, lat: number, lon: number): Promise<Zip | null> {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  const cos = Math.max(0.2, Math.cos(aRadianes(lat)));
  for (const grados of [0.6, 2, 8, 30]) {
    const dLat = grados;
    const dLon = Math.min(180, grados / cos);
    const res = await db
      .prepare(
        `SELECT zip, ciudad, estado_us, lat, lon, zona_horaria FROM zips
          WHERE lat BETWEEN ? AND ? AND lon BETWEEN ? AND ? LIMIT 1200`
      )
      .bind(lat - dLat, lat + dLat, lon - dLon, lon + dLon)
      .all<Zip>();
    if (res.results.length) {
      let mejor = res.results[0];
      let mejorD = Infinity;
      for (const z of res.results) {
        const d = distanciaMi(lat, lon, z.lat, z.lon);
        if (d < mejorD) {
          mejorD = d;
          mejor = z;
        }
      }
      return mejor;
    }
  }
  return null;
}

export function ubicacionDesdeZip(z: Zip, origen: 'zip' | 'gps' = 'zip'): Ubicacion {
  return { zip: z.zip, ciudad: z.ciudad, estado_us: z.estado_us, lat: z.lat, lon: z.lon, origen };
}

/**
 * Ubicación por defecto para quien entra sin cookie `lyp_ubi` ni GPS:
 * Houston, TX (East End / Houston, ZIP 77023). Espeja la fila de la tabla `zips`.
 * No cierra el resto de EE. UU.: cualquier ZIP se puede buscar o capturar como dueño.
 */
export const UBICACION_POR_DEFECTO: Ubicacion = {
  zip: '77023',
  ciudad: 'Houston',
  estado_us: 'TX',
  lat: 29.7242,
  lon: -95.3178,
  origen: 'zip',
  porDefecto: true,
};

/** Cookie de ubicación si existe; si no, la ubicación por defecto (Houston, TX). */
export function leerUbicacionEfectiva(cookies: AstroCookies): Ubicacion {
  return leerUbicacion(cookies) || UBICACION_POR_DEFECTO;
}

/** Texto de la píldora de ubicación: «En Houston, TX» (por defecto) o «Los Angeles, CA 90011». */
export function textoPildora(ubi: Ubicacion) {
  return ubi.porDefecto ? `En ${ubi.ciudad}, ${ubi.estado_us}` : textoUbicacion(ubi);
}

export function leerUbicacion(cookies: AstroCookies): Ubicacion | null {
  const crudo = cookies.get(COOKIE_UBI)?.value;
  if (!crudo) return null;
  try {
    const u = JSON.parse(decodeURIComponent(crudo)) as Partial<Ubicacion>;
    if (
      typeof u.zip === 'string' &&
      /^\d{5}$/.test(u.zip) &&
      typeof u.ciudad === 'string' &&
      typeof u.estado_us === 'string' &&
      typeof u.lat === 'number' &&
      typeof u.lon === 'number'
    ) {
      return {
        zip: u.zip,
        ciudad: u.ciudad,
        estado_us: u.estado_us,
        lat: u.lat,
        lon: u.lon,
        origen: u.origen === 'gps' ? 'gps' : 'zip',
      };
    }
  } catch {
    /* cookie corrupta: se ignora */
  }
  return null;
}

export function guardarUbicacion(cookies: AstroCookies, ubi: Ubicacion, seguro = true) {
  cookies.set(COOKIE_UBI, encodeURIComponent(JSON.stringify(ubi)), {
    path: '/',
    httpOnly: false,
    secure: seguro,
    sameSite: 'lax',
    maxAge: 180 * 24 * 60 * 60,
  });
}

export function borrarUbicacion(cookies: AstroCookies) {
  cookies.delete(COOKIE_UBI, { path: '/' });
}

export const textoUbicacion = (ubi: Ubicacion) => `${ubi.ciudad}, ${ubi.estado_us} ${ubi.zip}`;

/** Día calendario (YYYY-MM-DD) en una zona horaria IANA. */
export function diaEnZona(zona: string, fecha = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: zona,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(fecha);
  } catch {
    return fecha.toISOString().slice(0, 10);
  }
}
