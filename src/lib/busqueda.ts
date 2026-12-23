/**
 * Búsqueda por necesidad: normaliza acentos, quita palabras vacías y expande
 * sinónimos. Cada palabra del usuario es obligatoria (AND); dentro de cada grupo,
 * cualquiera de sus sinónimos puede coincidir (OR). Se usa con la tabla FTS5
 * `negocios_fts` (tokenizer unicode61 con remove_diacritics).
 */

const PALABRAS_VACIAS = new Set([
  'de', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'unos', 'unas', 'y', 'o', 'en', 'para',
  'con', 'por', 'al', 'a', 'mi', 'tu', 'que', 'cerca', 'necesito', 'busco', 'donde', 'hay',
]);

export const SINONIMOS: Record<string, string[]> = {
  // Comida
  taco: ['taqueria', 'tacos', 'trompo', 'pastor', 'antojitos'],
  tacos: ['taqueria', 'taco', 'trompo', 'pastor', 'antojitos'],
  taqueria: ['tacos', 'taco', 'trompo', 'pastor', 'antojitos'],
  pastor: ['trompo', 'adobada', 'taqueria', 'tacos'],
  trompo: ['pastor', 'taqueria', 'tacos'],
  antojito: ['antojitos', 'taqueria', 'taco', 'comida', 'mexicana'],
  antojitos: ['antojito', 'taqueria', 'taco', 'comida', 'mexicana'],
  restaurante: ['comida', 'cocina', 'platillo', 'mexicana', 'mariscos'],
  comida: ['restaurante', 'cocina', 'platillo', 'antojitos', 'mexicana'],
  marisco: ['mariscos', 'coctel', 'camaron', 'pescado', 'ceviche'],
  mariscos: ['marisco', 'coctel', 'camaron', 'pescado', 'ceviche'],
  panaderia: ['pan', 'pastel', 'reposteria', 'pan dulce'],
  pastel: ['pasteleria', 'reposteria', 'panaderia', 'postre'],
  reposteria: ['pastel', 'pasteleria', 'postre', 'panaderia'],
  food: ['truck', 'taqueria', 'comida'],
  truck: ['food', 'taqueria', 'comida'],
  carniceria: ['carne', 'cerdo', 'res', 'pollo'],
  pollo: ['rostizado', 'asado', 'comida'],
  pizza: ['pizzeria', 'italiana', 'comida'],
  pupusa: ['pupuseria', 'salvadorena', 'comida'],
  pupuseria: ['pupusa', 'salvadorena', 'comida'],
  // Talleres
  mecanico: ['taller', 'mecanica', 'auto', 'carro', 'reparacion'],
  mecanica: ['taller', 'mecanico', 'auto', 'carro', 'reparacion'],
  taller: ['mecanico', 'mecanica', 'auto', 'llantas', 'hojalateria'],
  llanta: ['llantas', 'neumatico', 'rueda', 'taller'],
  llantas: ['llanta', 'neumatico', 'rueda', 'taller'],
  freno: ['frenos', 'taller', 'mecanico'],
  hojalateria: ['pintura', 'carroceria', 'auto', 'taller'],
  afinacion: ['taller', 'mecanico', 'aceite', 'auto'],
  aceite: ['cambio', 'afinacion', 'taller', 'mecanico'],
  // Construcción / handyman
  plomero: ['plomeria', 'fontanero', 'tuberia', 'fuga', 'agua'],
  plomeria: ['plomero', 'fontanero', 'tuberia', 'fuga', 'agua'],
  fontanero: ['plomero', 'plomeria', 'tuberia', 'agua'],
  electricista: ['electricidad', 'cableado', 'luz', 'instalacion'],
  electricidad: ['electricista', 'cableado', 'luz'],
  contratista: ['construccion', 'handyman', 'remodelacion', 'obra'],
  construccion: ['contratista', 'handyman', 'remodelacion', 'albanil'],
  handyman: ['reparacion', 'contratista', 'construccion', 'pintura', 'mantenimiento'],
  reparacion: ['handyman', 'arreglo', 'mantenimiento', 'tecnico'],
  pintura: ['pintor', 'handyman', 'casa', 'construccion'],
  pintor: ['pintura', 'handyman', 'casa'],
  techos: ['techo', 'roofing', 'tejado', 'construccion'],
  roofing: ['techos', 'techo', 'tejado'],
  jardinero: ['jardineria', 'yard', 'pasto', 'plantas'],
  jardineria: ['jardinero', 'yard', 'pasto'],
  albanil: ['albanileria', 'construccion', 'cemento', 'ladrillo'],
  // Servicios
  limpieza: ['limpiar', 'cleaning', 'housekeeping', 'aseo'],
  cleaning: ['limpieza', 'limpiar'],
  mudanza: ['mudanzas', 'flete', 'transporte', 'camion'],
  mudanzas: ['mudanza', 'flete', 'transporte', 'camion'],
  flete: ['mudanza', 'transporte', 'camion'],
  barberia: ['barbero', 'corte', 'peluqueria', 'cabello'],
  barbero: ['barberia', 'corte', 'peluqueria'],
  peluqueria: ['salon', 'belleza', 'corte', 'cabello', 'estilista'],
  salon: ['peluqueria', 'belleza', 'unas', 'manicure'],
  belleza: ['salon', 'peluqueria', 'unas', 'maquillaje'],
  unas: ['manicure', 'pedicure', 'nail', 'belleza'],
  uñas: ['manicure', 'pedicure', 'nail', 'belleza'],
  contador: ['contabilidad', 'impuestos', 'tax', 'taxes'],
  contabilidad: ['contador', 'impuestos', 'tax'],
  impuestos: ['taxes', 'tax', 'contador', 'contabilidad'],
  abogado: ['legal', 'licenciado', 'inmigracion', 'demanda'],
  inmigracion: ['abogado', 'legal', 'visa', 'migracion'],
  dentista: ['dental', 'odontologo', 'diente', 'muela'],
  dental: ['dentista', 'odontologo'],
  medico: ['doctor', 'clinica', 'salud', 'consultorio'],
  doctor: ['medico', 'clinica', 'salud'],
  clinica: ['medico', 'doctor', 'salud'],
  terapia: ['psicologo', 'psicologia', 'consejeria', 'mental'],
  psicologo: ['terapia', 'psicologia', 'mental'],
  veterinaria: ['veterinario', 'mascota', 'perro', 'gato'],
  veterinario: ['veterinaria', 'mascota', 'perro', 'gato'],
  gimnasio: ['gym', 'entrenador', 'ejercicio', 'fitness'],
  cerrajero: ['llave', 'cerradura', 'chapa'],
  lavanderia: ['lavado', 'ropa', 'dry', 'cleaners'],
  seguro: ['seguros', 'insurance', 'auto', 'vida'],
  seguros: ['seguro', 'insurance'],
  inmobiliaria: ['bienes', 'raices', 'casa', 'renta', 'agente'],
  taxi: ['transporte', 'viaje', 'carro', 'chofer'],
  // Tiendas
  abarrotes: ['tienda', 'super', 'market', 'supermercado', 'mexicana'],
  tienda: ['abarrotes', 'shop', 'market', 'super'],
  super: ['supermercado', 'abarrotes', 'market', 'tienda'],
  supermercado: ['super', 'abarrotes', 'market', 'tienda'],
  ropa: ['boutique', 'tienda', 'vestido', 'moda'],
  zapato: ['zapatos', 'calzado', 'tienda'],
  zapatos: ['zapato', 'calzado', 'tienda'],
  joyeria: ['joya', 'oro', 'plata', 'anillo'],
  celular: ['telefono', 'accesorios', 'reparacion', 'phone'],
  farmacia: ['medicina', 'medicamento', 'salud', 'receta'],
  regalo: ['regalos', 'tarjeta', 'flor', 'fiesta'],
  regalos: ['regalo', 'tarjeta', 'flor', 'fiesta'],
  flor: ['flores', 'floreria', 'arreglo'],
  flores: ['flor', 'floreria', 'arreglo'],
  licor: ['licores', 'vino', 'cerveza', 'tienda'],
  licores: ['licor', 'vino', 'cerveza', 'tienda'],
};

export function normalizarBusqueda(texto: string) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Devuelve un grupo de términos por cada palabra útil de la consulta. */
export function gruposBusqueda(q: string): string[][] {
  const normalizada = normalizarBusqueda(q);
  if (!normalizada) return [];

  const grupos: string[][] = [];
  for (const palabra of normalizada.split(' ')) {
    if (palabra.length < 2 || PALABRAS_VACIAS.has(palabra)) continue;
    const grupo = new Set<string>([palabra]);
    for (const t of SINONIMOS[palabra] || []) grupo.add(normalizarBusqueda(t));
    if (palabra.length > 3 && palabra.endsWith('s')) {
      const singular = palabra.slice(0, -1);
      grupo.add(singular);
      for (const t of SINONIMOS[singular] || []) grupo.add(normalizarBusqueda(t));
    }
    const limpio = [...grupo].filter((t) => /^[a-z0-9]{2,}$/.test(t)).slice(0, 8);
    if (limpio.length) grupos.push(limpio);
  }
  return grupos.slice(0, 5);
}

/** Expresión MATCH de FTS5: ("taco"* OR "taqueria"*) AND ("pastor"*). */
export function expresionFts(grupos: string[][]): string | null {
  if (!grupos.length) return null;
  const partes = grupos
    .map((grupo) => `(${grupo.map((t) => `${t}*`).join(' OR ')})`)
    .filter(Boolean);
  return partes.length ? partes.join(' AND ') : null;
}

/** Escapa comodines de LIKE para el respaldo sin FTS. */
export const escaparLike = (texto: string) => texto.replace(/[\\%_]/g, '\\$&');
