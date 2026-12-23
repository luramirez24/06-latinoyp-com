import { env } from 'cloudflare:workers';
import type { Entorno } from './tipos';

/** Variables y bindings del Worker (D1, R2, vars y secretos). */
export function entorno(): Entorno | null {
  try {
    return (env as unknown as Entorno) || null;
  } catch {
    return null;
  }
}

export function dbDe(env: Entorno | null) {
  return env?.LATINOYP_DB || null;
}

/**
 * Secreto de la aplicación para firmar códigos, enlaces y hashes de IP.
 * En producción DEBE existir APP_SECRET; el valor de desarrollo solo aplica en local.
 */
export function secretoApp(env: Entorno | null): string {
  return env?.APP_SECRET || 'desarrollo-local-latinoyp-no-usar-en-produccion';
}
