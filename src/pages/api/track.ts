export const prerender = false;

import type { APIRoute } from 'astro';
import { entorno } from '../../lib/entorno';
import {
  HUB_EVENTOS_CLIENTE,
  HUB_HOSTS,
  HUB_SITE_ID,
  cleanHub,
  diaMonterrey,
  hashIpHub,
  metaClienteHub,
  permitirHub,
  rutaPublicaHub,
} from '../../lib/hub';

function sinContenido(): Response {
  return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
}

/** Colector first-party del hub para latinoyp. Responde siempre 204. */
export const POST: APIRoute = async ({ request }) => {
  try {
    const db = entorno()?.HUB_DB;
    if (!db) return sinContenido();

    const host = new URL(request.url).hostname.toLowerCase();
    if (!HUB_HOSTS.has(host)) return sinContenido();

    const origin = request.headers.get('origin');
    if (origin) {
      try {
        if (new URL(origin).hostname.toLowerCase() !== host) return sinContenido();
      } catch {
        return sinContenido();
      }
    }

    const largo = Number(request.headers.get('content-length') || 0);
    if (Number.isFinite(largo) && largo > 4096) return sinContenido();

    const tipoContenido = request.headers.get('content-type') || '';
    if (!tipoContenido.toLowerCase().includes('application/json')) return sinContenido();

    const ip =
      request.headers.get('cf-connecting-ip') ||
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      'desconocida';
    const hash = await hashIpHub(ip);
    if (!(await permitirHub(db, 'track:' + HUB_SITE_ID + ':' + hash, 120, 60 * 1000))) return sinContenido();

    const data = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!data || typeof data !== 'object' || Array.isArray(data)) return sinContenido();
    if (data.site !== undefined && cleanHub(data.site, 30).toLowerCase() !== HUB_SITE_ID) return sinContenido();

    const name = cleanHub(data.name, 40);
    if (!HUB_EVENTOS_CLIENTE.has(name)) return sinContenido();
    const path = rutaPublicaHub(data.path);
    if (!path) return sinContenido();

    const referrer = cleanHub(data.referrer, 120);
    const deviceRaw = cleanHub(data.device, 12).toLowerCase();
    const device = ['mobile', 'tablet', 'desktop'].includes(deviceRaw) ? deviceRaw : '';
    const visitor = cleanHub(data.visitor, 64);
    const session = cleanHub(data.session, 64);
    const meta = JSON.stringify(metaClienteHub(data.meta));

    await db
      .prepare(
        `INSERT INTO events (site_id, name, path, referrer, device, visitor_id, session_id, meta_json, day, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(HUB_SITE_ID, name, path, referrer, device, visitor, session, meta, diaMonterrey(), new Date().toISOString())
      .run();
  } catch (error) {
    console.error('[track latinoyp]', error instanceof Error ? error.message : 'error');
  }
  return sinContenido();
};
