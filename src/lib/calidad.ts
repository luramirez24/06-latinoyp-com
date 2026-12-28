import { parsearHorario } from './horario';
import { fotosDe } from './media';
import { productosDe } from './productos';
import type { Negocio } from './tipos';

type NivelCalidad = 'alto' | 'medio' | 'bajo';

type ItemCalidad = {
  clave: string;
  etiqueta: string;
  peso: number;
  ok: boolean;
  pista: string;
  ancla: '#datos' | '#fotos';
};

export type Calidad = {
  porcentaje: number;
  nivel: NivelCalidad;
  estado: 'Completo' | 'Mejorable' | 'Incompleto';
  items: ItemCalidad[];
  faltan: ItemCalidad[];
};

/**
 * Calidad de la ficha: 30% por los datos obligatorios y 70% por los datos
 * recomendados que ayudan a que el cliente decida y contacte al negocio.
 */
export function calcularCalidad(n: Negocio): Calidad {
  const fotos = fotosDe(n);
  const horario = parsearHorario(n.horario);
  const descripcion = (n.descripcion || '').trim();

  const baseOk =
    !!n.nombre &&
    n.nombre.trim().length >= 2 &&
    !!n.categoria_id &&
    descripcion.length >= 40 &&
    !!n.telefono &&
    /^\d{5}$/.test(n.zip || '');

  const items: ItemCalidad[] = [
    {
      clave: 'base',
      etiqueta: 'Datos obligatorios',
      peso: 30,
      ok: baseOk,
      pista: 'Completa nombre, categoría, descripción, teléfono y ZIP.',
      ancla: '#datos',
    },
    {
      clave: 'logo',
      etiqueta: 'Logo',
      peso: 10,
      ok: !!n.logo_clave,
      pista: 'Sube un logo para que te reconozcan.',
      ancla: '#fotos',
    },
    {
      clave: 'fotos',
      etiqueta: 'Fotos',
      peso: 15,
      ok: fotos.length > 0,
      pista: 'Agrega al menos una foto (hasta 4).',
      ancla: '#fotos',
    },
    {
      clave: 'direccion',
      etiqueta: 'Dirección',
      peso: 8,
      ok: (n.direccion || '').trim().length >= 5,
      pista: 'Agrega tu dirección para que puedan llegar.',
      ancla: '#datos',
    },
    {
      clave: 'horario',
      etiqueta: 'Horario',
      peso: 12,
      ok: !!n.abierto_24h || !!horario,
      pista: 'Define tu horario o marca Abierto 24/7.',
      ancla: '#datos',
    },
    {
      clave: 'sobre',
      etiqueta: 'Quiénes somos',
      peso: 6,
      ok: (n.sobre || '').trim().length >= 20,
      pista: 'Cuenta más de tu negocio en «Quiénes somos».',
      ancla: '#datos',
    },
    {
      clave: 'productos',
      etiqueta: 'Productos y marcas',
      peso: 3,
      ok: productosDe(n.productos).length > 0,
      pista: 'Agrega productos o marcas que vendes para que te encuentren al buscarlos.',
      ancla: '#datos',
    },
    {
      clave: 'precio',
      etiqueta: 'Precio desde',
      peso: 4,
      ok: n.precio_desde !== null && n.precio_desde !== undefined,
      pista: 'Agrega un precio desde (opcional).',
      ancla: '#datos',
    },
    {
      clave: 'redes',
      etiqueta: 'Sitio web o redes',
      peso: 5,
      ok: !!(n.sitio_web || n.facebook || n.instagram),
      pista: 'Agrega tu sitio web, Facebook o Instagram.',
      ancla: '#datos',
    },
    {
      clave: 'correo',
      etiqueta: 'Correo público',
      peso: 3,
      ok: !!n.correo_publico,
      pista: 'Agrega un correo público.',
      ancla: '#datos',
    },
    {
      clave: 'atributos',
      etiqueta: 'A domicilio o previa cita',
      peso: 2,
      ok: !!n.a_domicilio || !!n.cita_previa,
      pista: 'Marca si ofreces a domicilio o previa cita.',
      ancla: '#datos',
    },
    {
      clave: 'descripcion',
      etiqueta: 'Descripción amplia',
      peso: 2,
      ok: descripcion.length >= 120,
      pista: 'Amplía tu descripción a 120 caracteres o más.',
      ancla: '#datos',
    },
  ];

  const porcentaje = items.reduce((total, item) => total + (item.ok ? item.peso : 0), 0);
  const nivel: NivelCalidad = porcentaje >= 80 ? 'alto' : porcentaje >= 50 ? 'medio' : 'bajo';
  const estado: Calidad['estado'] = nivel === 'alto' ? 'Completo' : nivel === 'medio' ? 'Mejorable' : 'Incompleto';

  return { porcentaje, nivel, estado, items, faltan: items.filter((item) => !item.ok) };
}
