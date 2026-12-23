const usdEntero = new Intl.NumberFormat('es-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const usdCentavos = new Intl.NumberFormat('es-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** 50 → «$50»; 1200 → «$1,200» (USD, formato de EE. UU. en español). */
export function formatearUsd(dolares: number | null | undefined) {
  if (dolares == null || !Number.isFinite(dolares)) return '';
  return usdEntero.format(dolares);
}

/** 500 → «$5»; 550 → «$5.50». */
export function formatearCentavos(centavos: number | null | undefined) {
  if (centavos == null || !Number.isFinite(centavos)) return '';
  return usdCentavos.format(centavos / 100);
}

export const precioDesde = (dolares: number | null | undefined) =>
  dolares == null ? '' : `Desde ${formatearUsd(dolares)}`;

export function iniciales(nombre: string) {
  const palabras = String(nombre || '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (!palabras.length) return 'L';
  const letras = palabras.slice(0, 2).map((p) => p[0]!.toUpperCase());
  return letras.join('');
}

const fechaCortaFmt = new Intl.DateTimeFormat('es-US', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const fechaMesDiaFmt = new Intl.DateTimeFormat('es-US', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

export function fechaCorta(iso: string | null | undefined) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return fechaCortaFmt.format(d).replace('.', '');
}

export function fechaMesDia(iso: string | null | undefined) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return fechaMesDiaFmt.format(d);
}

export const recortar = (texto: string, max: number) =>
  texto.length > max ? `${texto.slice(0, max - 1).trimEnd()}…` : texto;

/** Lista legible: «a, b y c». */
export function unirLista(items: string[]) {
  if (items.length <= 1) return items[0] || '';
  return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
}
