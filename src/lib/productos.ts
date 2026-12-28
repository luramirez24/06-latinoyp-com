/**
 * Productos y marcas: campo opcional de texto libre (separado por comas o líneas)
 * que alimenta la búsqueda FTS, la ficha pública y el bloque citable «Información
 * del negocio». No sustituye una lista estructurada de servicios/precios.
 */
import { contarEnlaces } from './antispam';

export const MAX_PRODUCTOS = 25;
export const MAX_LARGO_PRODUCTO = 40;

const claveProducto = (valor: string) =>
  valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Lee la lista guardada (JSON) sin confiar en el contenido de la base. */
export function productosDe(valor: string | null | undefined): string[] {
  if (!valor) return [];
  try {
    const lista = JSON.parse(valor);
    if (!Array.isArray(lista)) return [];
    return lista
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length >= 2)
      .slice(0, MAX_PRODUCTOS);
  } catch {
    return [];
  }
}

/** Normaliza el campo del formulario/API a JSON y aplica los límites anti-spam. */
export function normalizarProductos(valor: unknown): { productos: string | null; error?: string } {
  let brutos: string[] = [];
  if (Array.isArray(valor)) {
    brutos = valor.filter((item): item is string => typeof item === 'string');
  } else if (typeof valor === 'string') {
    brutos = valor.split(/[,;\n\r]+/);
  } else if (valor != null) {
    return { productos: null, error: 'Revisa la lista de productos y marcas.' };
  }

  const salida: string[] = [];
  const vistos = new Set<string>();
  for (const bruto of brutos) {
    const termino = bruto
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!termino) continue;
    if (contarEnlaces(termino) > 0 || /(?:https?:\/\/|www\.)/i.test(termino)) {
      return { productos: null, error: 'Los productos y marcas no pueden incluir enlaces.' };
    }
    if (termino.length < 2) {
      return { productos: null, error: 'Cada producto o marca debe tener al menos 2 caracteres.' };
    }
    if (termino.length > MAX_LARGO_PRODUCTO) {
      return { productos: null, error: `Cada producto o marca admite hasta ${MAX_LARGO_PRODUCTO} caracteres.` };
    }
    const clave = claveProducto(termino);
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    salida.push(termino);
    if (salida.length > MAX_PRODUCTOS) {
      return { productos: null, error: `Agrega hasta ${MAX_PRODUCTOS} productos o marcas.` };
    }
  }
  return { productos: salida.length ? JSON.stringify(salida) : null };
}

/** Lista separada por comas para el bloque citable de la ficha. */
export function textoProductos(productos: string[]): string {
  return productos.join(', ');
}
