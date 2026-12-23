export const DIAS = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'] as const;
export type Dia = (typeof DIAS)[number];
export type Rango = [string, string];
export type Horario = Partial<Record<Dia, Rango>>;

export const NOMBRE_DIA: Record<Dia, string> = {
  lun: 'Lunes',
  mar: 'Martes',
  mie: 'Miércoles',
  jue: 'Jueves',
  vie: 'Viernes',
  sab: 'Sábado',
  dom: 'Domingo',
};

// getDay(): 0 = domingo … 6 = sábado
const DIA_POR_INDICE: Dia[] = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'];
const HORA_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function parsearHorario(valor: unknown): Horario | null {
  if (typeof valor !== 'string' || !valor.trim()) return null;
  try {
    const obj = JSON.parse(valor) as Record<string, unknown>;
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
    const salida: Horario = {};
    for (const dia of DIAS) {
      const r = obj[dia];
      if (
        Array.isArray(r) &&
        r.length === 2 &&
        typeof r[0] === 'string' &&
        typeof r[1] === 'string' &&
        HORA_RE.test(r[0]) &&
        HORA_RE.test(r[1]) &&
        r[0] !== r[1]
      ) {
        salida[dia] = [r[0], r[1]];
      }
    }
    return Object.keys(salida).length ? salida : null;
  } catch {
    return null;
  }
}

export function formatearHora(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  const sufijo = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${sufijo}`;
}

const aMinutos = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

function ahoraEnZona(zona: string, ahora: Date) {
  try {
    const partes = new Intl.DateTimeFormat('en-US', {
      timeZone: zona,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(ahora);
    const mapa: Record<string, string> = {};
    for (const p of partes) mapa[p.type] = p.value;
    const idx = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(mapa.weekday);
    return { diaIdx: idx >= 0 ? idx : 0, minutos: Number(mapa.hour) * 60 + Number(mapa.minute) };
  } catch {
    return { diaIdx: ahora.getUTCDay(), minutos: ahora.getUTCHours() * 60 + ahora.getUTCMinutes() };
  }
}

export type EstadoHorario = {
  conocido: boolean;
  abierto: boolean;
  texto: string;
  detalle: string;
};

/**
 * ¿Está abierto ahora? Calcula la hora local con la zona horaria del ZIP.
 * Soporta horarios que cruzan la medianoche (ej. 18:00–02:00).
 */
export function estadoHorario(
  horario: Horario | null,
  abierto24h: boolean,
  zona: string,
  ahora = new Date()
): EstadoHorario {
  if (abierto24h) return { conocido: true, abierto: true, texto: 'Abierto 24 h', detalle: 'Abierto las 24 horas' };
  if (!horario || !Object.keys(horario).length) {
    return { conocido: false, abierto: false, texto: 'Horario no especificado', detalle: '' };
  }

  const { diaIdx, minutos } = ahoraEnZona(zona, ahora);
  const diaHoy = DIA_POR_INDICE[diaIdx];
  const diaAyer = DIA_POR_INDICE[(diaIdx + 6) % 7];

  // Turnos de ayer que cruzan medianoche y siguen abiertos hoy.
  const ayer = horario[diaAyer];
  if (ayer && aMinutos(ayer[1]) < aMinutos(ayer[0]) && minutos < aMinutos(ayer[1])) {
    return { conocido: true, abierto: true, texto: 'Abierto ahora', detalle: `Cierra a las ${formatearHora(ayer[1])}` };
  }

  const rangosHoy = horario[diaHoy] ? [horario[diaHoy] as Rango] : [];
  for (const [abre, cierra] of rangosHoy) {
    const a = aMinutos(abre);
    const c = aMinutos(cierra);
    const abierto = c > a ? minutos >= a && minutos < c : minutos >= a;
    if (abierto) {
      return { conocido: true, abierto: true, texto: 'Abierto ahora', detalle: `Cierra a las ${formatearHora(cierra)}` };
    }
  }

  // Cerrado: buscar la próxima apertura.
  for (const [abre] of rangosHoy) {
    if (aMinutos(abre) > minutos) {
      return { conocido: true, abierto: false, texto: 'Cerrado', detalle: `Abre hoy a las ${formatearHora(abre)}` };
    }
  }
  for (let k = 1; k <= 7; k += 1) {
    const dia = DIA_POR_INDICE[(diaIdx + k) % 7];
    const r = horario[dia];
    if (r) {
      const cuando = k === 1 ? 'mañana' : `el ${NOMBRE_DIA[dia].toLowerCase()}`;
      return { conocido: true, abierto: false, texto: 'Cerrado', detalle: `Abre ${cuando} a las ${formatearHora(r[0])}` };
    }
  }
  return { conocido: true, abierto: false, texto: 'Cerrado', detalle: '' };
}

/** Filas para la tabla de horario de la ficha. */
export function horarioSemanal(horario: Horario | null, abierto24h: boolean) {
  return DIAS.map((dia) => ({
    dia,
    nombre: NOMBRE_DIA[dia],
    horas: abierto24h ? '24 horas' : horario?.[dia] ? `${formatearHora(horario[dia][0])} – ${formatearHora(horario[dia][1])}` : 'Cerrado',
    rangos: horario?.[dia] || null,
  }));
}

/** Índice del día de hoy (0 = lunes … 6 = domingo) en la zona horaria dada. */
export function indiceDiaHoy(zona: string, ahora = new Date()) {
  const { diaIdx } = ahoraEnZona(zona, ahora);
  return (diaIdx + 6) % 7;
}
