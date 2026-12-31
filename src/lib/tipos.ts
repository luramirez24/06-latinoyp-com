type Consulta = {
  bind: (...valores: unknown[]) => Consulta;
  first: <T = Record<string, unknown>>() => Promise<T | null>;
  all: <T = Record<string, unknown>>() => Promise<{ results: T[] }>;
  run: () => Promise<unknown>;
};

export type D1 = {
  prepare: (sql: string) => Consulta;
  batch: (sentencias: Consulta[]) => Promise<unknown[]>;
};

type R2Objeto = {
  body: ReadableStream;
  size: number;
  httpMetadata?: { contentType?: string; cacheControl?: string };
  writeHttpMetadata?: (headers: Headers) => void;
};

type R2Bucket = {
  put: (
    clave: string,
    valor: ArrayBuffer | ArrayBufferView | string | ReadableStream,
    opciones?: {
      httpMetadata?: { contentType?: string; cacheControl?: string };
      customMetadata?: Record<string, string>;
    }
  ) => Promise<unknown>;
  get: (clave: string) => Promise<R2Objeto | null>;
  delete: (clave: string | string[]) => Promise<unknown>;
  list: (opciones?: { prefix?: string; limit?: number }) => Promise<{
    objects: Array<{ key: string; size?: number; uploaded?: Date | string }>;
  }>;
};

export type Entorno = {
  LATINOYP_DB: D1;
  /** D1 compartida del panel interno de Tu Web Económica (tuwebeconomica_admin). */
  HUB_DB?: D1;
  MEDIA_R2?: R2Bucket;
  SITE_URL?: string;
  APP_SECRET?: string;
  // Correo transaccional inmediato (Resend)
  RESEND_API_KEY?: string;
  RESEND_FROM?: string;
  // Recordatorio mensual (Amazon SES v2, us-east-2)
  SES_FROM_EMAIL?: string;
  SES_FROM_NOMBRE?: string;
  AWS_ACCESS_KEY_ID?: string;
  AWS_SECRET_ACCESS_KEY?: string;
  AWS_REGION?: string;
  // General
  CONTACT_EMAIL?: string;
  ADMIN_EMAILS?: string;
  MEDIA_URL?: string;
  PUBLIC_GTM_ID?: string;
  PUBLIC_GA4_ID?: string;
  PUBLIC_ADS_ID?: string;
  // Stripe (Fase 2)
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  STRIPE_PRICE_SOLIDARIO_5?: string;
  STRIPE_PRICE_SOLIDARIO_10?: string;
  STRIPE_PRICE_SOLIDARIO_25?: string;
  STRIPE_PRICE_SOLIDARIO_50?: string;
  STRIPE_PRICE_DESTACADO?: string;
  STRIPE_PRICE_IMPULSOS_5?: string;
  STRIPE_PRICE_IMPULSOS_10?: string;
};

export type Usuario = {
  id: string;
  correo: string;
  nombre: string | null;
  telefono: string | null;
  rol: 'dueno' | 'admin';
  correo_verificado: number;
  direccion_personal?: string | null;
  genero?: 'hombre' | 'mujer' | null;
  password_hash?: string | null;
  stripe_customer_id?: string | null;
};

export type Categoria = {
  id: string;
  nombre: string;
  descripcion: string | null;
  icono: string | null;
  orden: number;
  activa: number;
};

export type Zip = {
  zip: string;
  ciudad: string;
  estado_us: string;
  lat: number;
  lon: number;
  zona_horaria: string;
};

export type Negocio = {
  id: string;
  slug: string;
  propietario_id: string;
  categoria_id: string;
  nombre: string;
  descripcion: string;
  sobre: string | null;
  productos: string | null;
  telefono: string;
  whatsapp: string | null;
  correo_publico: string | null;
  sitio_web: string | null;
  facebook: string | null;
  instagram: string | null;
  direccion: string | null;
  ciudad: string;
  estado_us: string;
  zip: string;
  lat: number;
  lon: number;
  zona_horaria: string;
  precio_desde: number | null;
  habla_espanol: number;
  abierto_24h: number;
  a_domicilio: number;
  cita_previa: number;
  horario: string | null;
  logo_clave: string | null;
  fotos: string | null;
  estado: 'activo' | 'pausado' | 'rechazado';
  apoya_comunidad: number;
  apoyo_monto_centavos: number | null;
  apoyo_desde: string | null;
  destacado_hasta: string | null;
  /** Fin del impulso de 24 h vigente (subconsulta de impulsos_activos; puede no venir). */
  impulso_hasta?: string | null;
  resenas_conteo: number;
  resenas_promedio: number;
  creado: string;
  actualizado: string;
  categoria_nombre?: string;
};

export type Ubicacion = {
  zip: string;
  ciudad: string;
  estado_us: string;
  lat: number;
  lon: number;
  origen: 'zip' | 'gps';
  /** true cuando es la ubicación por defecto (Houston, TX · 77023) y no una elección del visitante. */
  porDefecto?: boolean;
};

export const COOKIE_SESION = 'lyp_sesion';
export const COOKIE_UBI = 'lyp_ubi';
