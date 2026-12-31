import type { D1, Entorno } from './tipos';

/** Montos permitidos de Solidario en centavos (USD). */
export const MONTOS_SOLIDARIO = [500, 1000, 2500, 5000] as const;

export function stripeActivo(env: Entorno | null | undefined): boolean {
  return Boolean(env?.STRIPE_SECRET_KEY);
}

export function precioSolidario(env: Entorno | null | undefined, montoCentavos: number): string | null {
  switch (montoCentavos) {
    case 500:
      return env?.STRIPE_PRICE_SOLIDARIO_5 || null;
    case 1000:
      return env?.STRIPE_PRICE_SOLIDARIO_10 || null;
    case 2500:
      return env?.STRIPE_PRICE_SOLIDARIO_25 || null;
    case 5000:
      return env?.STRIPE_PRICE_SOLIDARIO_50 || null;
    default:
      return null;
  }
}

export function precioDestacado(env: Entorno | null | undefined): string | null {
  return env?.STRIPE_PRICE_DESTACADO || null;
}

export function precioImpulsos(
  env: Entorno | null | undefined,
  pack: number
): { priceId: string; creditos: number; montoCentavos: number } | null {
  if (pack === 5 && env?.STRIPE_PRICE_IMPULSOS_5) {
    return { priceId: env.STRIPE_PRICE_IMPULSOS_5, creditos: 5, montoCentavos: 1900 };
  }
  if (pack === 10 && env?.STRIPE_PRICE_IMPULSOS_10) {
    return { priceId: env.STRIPE_PRICE_IMPULSOS_10, creditos: 10, montoCentavos: 2900 };
  }
  return null;
}

export class StripeError extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'StripeError';
    this.estado = estado;
  }
}

function agregarFormulario(form: URLSearchParams, clave: string, valor: unknown) {
  if (valor === undefined || valor === null) return;
  if (Array.isArray(valor)) {
    valor.forEach((item, indice) => agregarFormulario(form, `${clave}[${indice}]`, item));
    return;
  }
  if (typeof valor === 'object') {
    for (const [k, v] of Object.entries(valor as Record<string, unknown>)) {
      agregarFormulario(form, `${clave}[${k}]`, v);
    }
    return;
  }
  form.append(clave, String(valor));
}

/** Llamada mínima a la API REST de Stripe con fetch nativo (compatible con Workers). */
export async function stripeApi<T = Record<string, unknown>>(
  env: Entorno | null,
  metodo: 'GET' | 'POST' | 'DELETE',
  ruta: string,
  params?: Record<string, unknown>
): Promise<T> {
  const llave = env?.STRIPE_SECRET_KEY;
  if (!llave) throw new StripeError('Stripe no está configurado.', 503);

  const form = new URLSearchParams();
  if (params) for (const [k, v] of Object.entries(params)) agregarFormulario(form, k, v);

  let url = `https://api.stripe.com/v1${ruta}`;
  const headers: Record<string, string> = { Authorization: `Bearer ${llave}` };
  const init: RequestInit = { method: metodo, headers };
  if (metodo === 'GET') {
    const qs = form.toString();
    if (qs) url += `?${qs}`;
  } else {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    init.body = form.toString();
  }

  const respuesta = await fetch(url, init);
  const datos = (await respuesta.json().catch(() => ({}))) as { error?: { message?: string } } & T;
  if (!respuesta.ok) {
    throw new StripeError(datos.error?.message || `Error de Stripe (${respuesta.status}).`, respuesta.status);
  }
  return datos;
}

/** Crea (o reutiliza) el cliente de Stripe de la cuenta y guarda el ID en usuarios. */
export async function asegurarClienteStripe(
  env: Entorno,
  db: D1,
  usuario: { id: string; correo: string; nombre: string | null; stripe_customer_id?: string | null }
): Promise<string> {
  if (usuario.stripe_customer_id) return usuario.stripe_customer_id;

  const cliente = await stripeApi<{ id?: string }>(env, 'POST', '/customers', {
    email: usuario.correo,
    ...(usuario.nombre ? { name: usuario.nombre } : {}),
    description: 'Cliente de LatinoYP.com',
    metadata: { lyp_usuario_id: usuario.id },
  });
  if (!cliente.id) throw new StripeError('Stripe no devolvió el cliente.', 502);

  await db.prepare('UPDATE usuarios SET stripe_customer_id = ? WHERE id = ?').bind(cliente.id, usuario.id).run();
  return cliente.id;
}

function mismoHex(a: string, b: string) {
  if (a.length !== b.length) return false;
  let salida = 0;
  for (let i = 0; i < a.length; i += 1) salida |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return salida === 0;
}

/**
 * Verifica la cabecera `stripe-signature` (t=...,v1=...) con HMAC-SHA256
 * sobre `${t}.${cuerpoCrudo}` y tolerancia de 5 minutos.
 */
export async function verificarFirmaStripe(
  secreto: string,
  cabecera: string,
  cuerpo: string,
  toleranciaSegundos = 300
): Promise<boolean> {
  if (!secreto || !cabecera || !cuerpo) return false;

  let marcaTiempo = '';
  const firmas: string[] = [];
  for (const parte of cabecera.split(',')) {
    const i = parte.indexOf('=');
    if (i <= 0) continue;
    const clave = parte.slice(0, i).trim();
    const valor = parte.slice(i + 1).trim();
    if (clave === 't') marcaTiempo = valor;
    else if (clave === 'v1') firmas.push(valor);
  }
  if (!/^\d+$/.test(marcaTiempo) || firmas.length === 0) return false;

  const ahora = Math.floor(Date.now() / 1000);
  if (Math.abs(ahora - Number(marcaTiempo)) > toleranciaSegundos) return false;

  const codificador = new TextEncoder();
  const llave = await crypto.subtle.importKey(
    'raw',
    codificador.encode(secreto),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const firma = await crypto.subtle.sign('HMAC', llave, codificador.encode(`${marcaTiempo}.${cuerpo}`));
  const esperado = Array.from(new Uint8Array(firma))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return firmas.some((firmaRecibida) => mismoHex(firmaRecibida.toLowerCase(), esperado));
}
