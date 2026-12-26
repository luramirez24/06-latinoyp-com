import type { APIRoute } from 'astro';
import { esHoneypot, esTrampaTiempo } from '../../lib/antispam';
import { entorno, secretoApp } from '../../lib/entorno';
import { ipDe, json, leerJson, texto } from '../../lib/http';
import { limitar } from '../../lib/limites';
import { correoValido, hmacHex, iguales, normalizarCorreo } from '../../lib/seguridad';
import { crearSesion, esCorreoAdmin, hashIp } from '../../lib/sesion';
import { destinoTrasEntrar } from '../../lib/redireccion';
import type { Usuario } from '../../lib/tipos';

type Cuerpo = {
  correo?: string;
  codigo?: string;
  proposito?: string;
  nombre?: string;
  empresa?: string;
  ts?: number | string;
  next?: string;
};

const MAX_INTENTOS = 5;

/** Verifica un código de 6 dígitos, crea la sesión y dice a dónde seguir. */
export const POST: APIRoute = async ({ request, cookies, url }) => {
  const env = entorno();
  const db = env?.LATINOYP_DB;
  if (!env || !db) return json({ ok: false, error: 'Servicio no disponible.' }, 503);

  const cuerpo = await leerJson<Cuerpo>(request);
  if (!cuerpo) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  const proposito = cuerpo.proposito === 'entrar' ? 'entrar' : cuerpo.proposito === 'alta' ? 'alta' : null;
  if (!proposito) return json({ ok: false, error: 'Solicitud inválida.' }, 400);

  if (esHoneypot(cuerpo as Record<string, unknown>) || esTrampaTiempo(cuerpo.ts)) {
    return json({ ok: true });
  }

  const correo = normalizarCorreo(texto(cuerpo.correo, 120));
  const codigo = texto(cuerpo.codigo, 10).replace(/\D/g, '');
  if (!correoValido(correo)) return json({ ok: false, error: 'Escribe un correo válido.' }, 422);
  if (!/^\d{6}$/.test(codigo)) return json({ ok: false, error: 'El código tiene 6 dígitos.' }, 422);

  const ipHash = await hashIp(env, ipDe(request));
  const okIp = await limitar(db, ipHash, 'verificar:ip', 40, 15);
  const okCorreo = await limitar(db, await hmacHex(secretoApp(env), `correo:${correo}`), 'verificar:correo', 12, 15);
  if (!okIp || !okCorreo) {
    return json({ ok: false, error: 'Demasiados intentos. Espera 15 minutos e inténtalo de nuevo.' }, 429);
  }

  const ahora = new Date().toISOString();
  const fila = await db
    .prepare(
      `SELECT id, token_hash, intentos FROM codigos
        WHERE correo = ? AND proposito = ? AND tipo = 'codigo' AND usado_en IS NULL AND expira > ?
        ORDER BY creado DESC LIMIT 1`
    )
    .bind(correo, proposito, ahora)
    .first<{ id: string; token_hash: string; intentos: number }>();

  if (!fila) {
    return json({ ok: false, error: 'El código expiró o no es válido. Pide uno nuevo.' }, 401);
  }

  const calculado = await hmacHex(secretoApp(env), `codigo:${fila.id}:${codigo}`);
  if (!iguales(calculado, fila.token_hash)) {
    const intentos = (fila.intentos || 0) + 1;
    if (intentos >= MAX_INTENTOS) {
      await db.prepare('UPDATE codigos SET intentos = ?, usado_en = ? WHERE id = ?').bind(intentos, ahora, fila.id).run();
      return json({ ok: false, error: 'Demasiados intentos con ese código. Pide uno nuevo.' }, 401);
    }
    await db.prepare('UPDATE codigos SET intentos = ? WHERE id = ?').bind(intentos, fila.id).run();
    return json({ ok: false, error: `Código incorrecto. Te quedan ${MAX_INTENTOS - intentos} intentos.` }, 401);
  }

  await db.prepare('UPDATE codigos SET usado_en = ? WHERE id = ?').bind(ahora, fila.id).run();

  const esAdmin = esCorreoAdmin(env, correo);
  const nombre = texto(cuerpo.nombre, 80) || null;
  const ahoraIso = new Date().toISOString();
  const nuevoId = crypto.randomUUID();

  // Upsert: crea la cuenta si es nueva; si existe, marca el correo como verificado.
  await db
    .prepare(
      `INSERT INTO usuarios (id, correo, nombre, rol, correo_verificado, creado, actualizado)
       VALUES (?, ?, ?, ?, 1, ?, ?)
       ON CONFLICT(correo) DO UPDATE SET
         correo_verificado = 1,
         actualizado = excluded.actualizado,
         nombre = COALESCE(usuarios.nombre, excluded.nombre),
         rol = CASE WHEN excluded.rol = 'admin' THEN 'admin' ELSE usuarios.rol END`
    )
    .bind(nuevoId, correo, nombre, esAdmin ? 'admin' : 'dueno', ahoraIso, ahoraIso)
    .run();

  const usuario = await db
    .prepare('SELECT id, correo, nombre, telefono, rol, correo_verificado FROM usuarios WHERE correo = ?')
    .bind(correo)
    .first<Usuario>();
  if (!usuario) return json({ ok: false, error: 'No pudimos crear tu cuenta. Inténtalo de nuevo.' }, 500);

  await crearSesion(db, cookies, usuario.id, url.protocol === 'https:');

  return json({
    ok: true,
    siguiente: proposito === 'alta' ? '/crear-ficha/negocio' : destinoTrasEntrar(env, usuario, cuerpo.next),
  });
};
