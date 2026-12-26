import type { D1 } from './tipos';

const HORAS_IMPULSO = 24;
const MS_IMPULSO = HORAS_IMPULSO * 60 * 60 * 1000;

export async function saldoImpulsos(db: D1, usuarioId: string): Promise<number> {
  const fila = await db
    .prepare('SELECT saldo FROM creditos_impulsos WHERE usuario_id = ?')
    .bind(usuarioId)
    .first<{ saldo: number }>();
  return fila?.saldo || 0;
}

/**
 * Suma créditos de impulso a la billetera de la cuenta por una compra pagada.
 * La referencia (checkout session `cs_...`) es única: reintentos del webhook no duplican.
 */
export async function acreditarImpulsos(
  db: D1,
  usuarioId: string,
  cantidad: number,
  referencia: string,
  motivo = 'Compra de impulsos'
): Promise<{ acreditado: boolean; saldo: number }> {
  if (!Number.isInteger(cantidad) || cantidad <= 0 || cantidad > 100) {
    throw new Error('Cantidad de impulsos inválida.');
  }
  const existente = await db
    .prepare("SELECT id FROM movimientos_impulsos WHERE tipo = 'compra' AND referencia = ? LIMIT 1")
    .bind(referencia)
    .first<{ id: string }>();
  if (existente) {
    return { acreditado: false, saldo: await saldoImpulsos(db, usuarioId) };
  }

  const ahora = new Date().toISOString();
  try {
    await db.batch([
      db
        .prepare(
          `INSERT INTO movimientos_impulsos (id, usuario_id, negocio_id, tipo, cantidad, motivo, referencia, creado)
           VALUES (?, ?, NULL, 'compra', ?, ?, ?, ?)`
        )
        .bind(crypto.randomUUID(), usuarioId, cantidad, motivo, referencia, ahora),
      db
        .prepare(
          `INSERT INTO creditos_impulsos (usuario_id, saldo, actualizado)
           VALUES (?, ?, ?)
           ON CONFLICT(usuario_id) DO UPDATE SET
             saldo = saldo + excluded.saldo,
             actualizado = excluded.actualizado`
        )
        .bind(usuarioId, cantidad, ahora),
    ]);
    return { acreditado: true, saldo: await saldoImpulsos(db, usuarioId) };
  } catch (err) {
    // Si otra entrega simultánea ganó la referencia única, se trata como duplicado.
    const ya = await db
      .prepare("SELECT id FROM movimientos_impulsos WHERE tipo = 'compra' AND referencia = ? LIMIT 1")
      .bind(referencia)
      .first<{ id: string }>();
    if (ya) return { acreditado: false, saldo: await saldoImpulsos(db, usuarioId) };
    throw err;
  }
}

export type ResultadoAplicarImpulso =
  | { ok: true; saldo: number; aplicados: number; fin: string }
  | { ok: false; status: number; error: string };

/**
 * Aplica 1 impulso de 24 h a una ficha del usuario o a todas sus fichas (1 por ficha).
 * Si la ficha ya tiene impulso vigente, el nuevo crédito suma 24 h a partir de su fin.
 */
export async function aplicarImpulsos(
  db: D1,
  usuarioId: string,
  opciones: { negocioId?: string; todos?: boolean }
): Promise<ResultadoAplicarImpulso> {
  const ahora = new Date();
  const ahoraIso = ahora.toISOString();

  let destinos: { id: string }[] = [];
  if (opciones.todos) {
    const res = await db
      .prepare('SELECT id FROM negocios WHERE propietario_id = ? ORDER BY creado DESC')
      .bind(usuarioId)
      .all<{ id: string }>();
    destinos = res.results;
    if (destinos.length === 0) {
      return { ok: false, status: 404, error: 'No tienes fichas para impulsar.' };
    }
  } else {
    const id = (opciones.negocioId || '').trim();
    if (!id) return { ok: false, status: 400, error: 'Falta el negocio.' };
    const negocio = await db
      .prepare('SELECT id FROM negocios WHERE id = ? AND propietario_id = ?')
      .bind(id, usuarioId)
      .first<{ id: string }>();
    if (!negocio) return { ok: false, status: 404, error: 'No encontramos esa ficha en tu cuenta.' };
    destinos = [negocio];
  }

  const saldo = await saldoImpulsos(db, usuarioId);
  if (saldo < destinos.length) {
    return {
      ok: false,
      status: 402,
      error:
        destinos.length === 1
          ? 'No tienes impulsos disponibles. Compra un paquete para impulsar tu ficha.'
          : `Necesitas ${destinos.length} impulsos para todas tus fichas y tienes ${saldo}.`,
    };
  }

  const descuento = (await db
    .prepare(
      'UPDATE creditos_impulsos SET saldo = saldo - ?, actualizado = ? WHERE usuario_id = ? AND saldo >= ?'
    )
    .bind(destinos.length, ahoraIso, usuarioId, destinos.length)
    .run()) as { meta?: { changes?: number } };
  if ((descuento?.meta?.changes ?? 0) !== 1) {
    return { ok: false, status: 402, error: 'No tienes impulsos suficientes.' };
  }

  try {
    let finFinal = ahoraIso;
    const sentencias = [];
    for (const destino of destinos) {
      const actual = await db
        .prepare('SELECT fin FROM impulsos_activos WHERE negocio_id = ?')
        .bind(destino.id)
        .first<{ fin: string }>();
      const finActual = actual?.fin ? new Date(actual.fin).getTime() : 0;
      const base = finActual > ahora.getTime() ? finActual : ahora.getTime();
      const fin = new Date(base + MS_IMPULSO).toISOString();
      finFinal = fin;
      sentencias.push(
        db
          .prepare(
            `INSERT INTO impulsos_activos (negocio_id, usuario_id, inicio, fin, actualizado)
             VALUES (?, ?, ?, ?, ?)
             ON CONFLICT(negocio_id) DO UPDATE SET
               usuario_id = excluded.usuario_id,
               inicio = excluded.inicio,
               fin = excluded.fin,
               actualizado = excluded.actualizado`
          )
          .bind(destino.id, usuarioId, ahoraIso, fin, ahoraIso),
        db
          .prepare(
            `INSERT INTO movimientos_impulsos (id, usuario_id, negocio_id, tipo, cantidad, motivo, referencia, creado)
             VALUES (?, ?, ?, 'consumo', -1, ?, NULL, ?)`
          )
          .bind(crypto.randomUUID(), usuarioId, destino.id, `Impulso ${HORAS_IMPULSO} h`, ahoraIso)
      );
    }
    await db.batch(sentencias);
    return { ok: true, saldo: await saldoImpulsos(db, usuarioId), aplicados: destinos.length, fin: finFinal };
  } catch {
    // Si el batch falla, devolvemos los créditos descontados.
    await db
      .prepare('UPDATE creditos_impulsos SET saldo = saldo + ?, actualizado = ? WHERE usuario_id = ?')
      .bind(destinos.length, new Date().toISOString(), usuarioId)
      .run()
      .catch(() => undefined);
    return { ok: false, status: 500, error: 'No pudimos aplicar el impulso. Inténtalo de nuevo.' };
  }
}
