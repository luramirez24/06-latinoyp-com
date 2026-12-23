import type { D1 } from './tipos';

/**
 * Límite por ventana deslizante: cuenta los intentos recientes de (clave, acción)
 * y, si no se superó el máximo, registra el intento. Devuelve true si se permite.
 */
export async function limitar(
  db: D1,
  clave: string,
  accion: string,
  max: number,
  ventanaMin: number
): Promise<boolean> {
  const ahora = Date.now();
  const desde = new Date(ahora - ventanaMin * 60 * 1000).toISOString();
  const fila = await db
    .prepare('SELECT COUNT(*) AS total FROM limites WHERE clave = ? AND accion = ? AND creado > ?')
    .bind(clave, accion, desde)
    .first<{ total: number }>();
  if ((fila?.total || 0) >= max) return false;

  await db
    .prepare('INSERT INTO limites (clave, accion, creado) VALUES (?, ?, ?)')
    .bind(clave, accion, new Date(ahora).toISOString())
    .run();

  // Limpieza oportunista (2 % de las llamadas) para no acumular filas viejas.
  if (Math.random() < 0.02) await limpiarCaducados(db);
  return true;
}

export async function limpiarCaducados(db: D1) {
  const ahora = Date.now();
  const hace48h = new Date(ahora - 48 * 60 * 60 * 1000).toISOString();
  const hace24h = new Date(ahora - 24 * 60 * 60 * 1000).toISOString();
  await db.batch([
    db.prepare('DELETE FROM limites WHERE creado < ?').bind(hace48h),
    db.prepare('DELETE FROM codigos WHERE expira < ?').bind(hace24h),
    db.prepare('DELETE FROM sesiones WHERE expira < ?').bind(new Date(ahora).toISOString()),
  ]);
}
