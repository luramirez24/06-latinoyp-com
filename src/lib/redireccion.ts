import type { Entorno, Usuario } from './tipos';
import { esCorreoAdmin } from './sesion';

type UsuarioMinimo = Pick<Usuario, 'correo' | 'rol'>;

/**
 * Devuelve una ruta interna segura para usar como `next` después de entrar.
 * Rechaza URLs absolutas, protocol-relative, barras invertidas, saltos de línea,
 * endpoints de API y las propias pantallas de acceso para evitar bucles.
 */
export function rutaInternaSegura(valor: unknown): string | null {
  if (typeof valor !== 'string') return null;
  const ruta = valor.trim();
  if (!ruta || ruta.length > 300) return null;
  if (!ruta.startsWith('/') || ruta.startsWith('//')) return null;
  if (ruta.includes('\\') || /[\r\n\t]/.test(ruta)) return null;
  const esCheckout = ruta === '/api/stripe/checkout' || ruta.startsWith('/api/stripe/checkout?');
  if ((ruta === '/api' || ruta.startsWith('/api/')) && !esCheckout) return null;
  if (ruta === '/entrar' || ruta.startsWith('/entrar/') || ruta.startsWith('/entrar?') || ruta.startsWith('/entrar#')) {
    return null;
  }
  return ruta;
}

/** ¿La cuenta es administradora general (rol admin o correo en ADMIN_EMAILS)? */
export function esAdminUsuario(env: Entorno | null, usuario: UsuarioMinimo | null | undefined): boolean {
  if (!usuario) return false;
  return usuario.rol === 'admin' || esCorreoAdmin(env, usuario.correo);
}

/** A dónde va cada cuenta al entrar si no pidió otra ruta: admin → /admin, dueño → /mi-negocio. */
export function inicioPorRol(env: Entorno | null, usuario: UsuarioMinimo): string {
  return esAdminUsuario(env, usuario) ? '/admin' : '/mi-negocio';
}

/**
 * Destino tras iniciar sesión: respeta `next` si es una ruta interna válida;
 * si no viene, manda a los administradores a /admin y a los dueños a /mi-negocio.
 */
export function destinoTrasEntrar(env: Entorno | null, usuario: UsuarioMinimo, next?: unknown): string {
  return rutaInternaSegura(next) || inicioPorRol(env, usuario);
}

/** URL de /entrar conservando la ruta de origen y, si aplica, un código de error. */
export function urlEntrar(next?: unknown, error?: string): string {
  const params = new URLSearchParams();
  const ruta = rutaInternaSegura(next);
  if (ruta) params.set('next', ruta);
  if (error) params.set('error', error);
  const qs = params.toString();
  return qs ? `/entrar?${qs}` : '/entrar';
}
