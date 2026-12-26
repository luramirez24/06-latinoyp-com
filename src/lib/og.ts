import { loadGoogleFont } from 'workers-og';
import { escaparHtml } from './http';
import { formatearUsd, recortar } from './formato';
import type { Negocio } from './tipos';

type FuenteOg = { name: string; data: ArrayBuffer; weight: 500 | 700 | 800; style: 'normal' };

const ARCHIVOS: Array<{ url: string; name: string; weight: 500 | 700 | 800 }> = [
  { url: '/fuentes/og/figtree-500.ttf', name: 'Figtree', weight: 500 },
  { url: '/fuentes/og/figtree-700.ttf', name: 'Figtree', weight: 700 },
  { url: '/fuentes/og/figtree-800.ttf', name: 'Figtree', weight: 800 },
  { url: '/fuentes/og/bricolage-800.ttf', name: 'Bricolage Grotesque', weight: 800 },
];

const cacheFuentes = new Map<string, Promise<FuenteOg[]>>();

/** Carga las fuentes TTF una vez por isolate; si falla el origen propio, usa Google Fonts. */
export function fuentesOg(origen: string): Promise<FuenteOg[]> {
  const existente = cacheFuentes.get(origen);
  if (existente) return existente;

  const promesa = (async (): Promise<FuenteOg[]> => {
    try {
      const fuentes = await Promise.all(
        ARCHIVOS.map(async (archivo) => {
          const r = await fetch(`${origen}${archivo.url}`);
          if (!r.ok) throw new Error(`Fuente ${archivo.url}: ${r.status}`);
          return {
            name: archivo.name,
            data: await r.arrayBuffer(),
            weight: archivo.weight,
            style: 'normal' as const,
          };
        })
      );
      return fuentes;
    } catch {
      const [f500, f700, f800, b800] = await Promise.all([
        loadGoogleFont({ family: 'Figtree', weight: 500 }),
        loadGoogleFont({ family: 'Figtree', weight: 700 }),
        loadGoogleFont({ family: 'Figtree', weight: 800 }),
        loadGoogleFont({ family: 'Bricolage Grotesque', weight: 800 }),
      ]);
      return [
        { name: 'Figtree', data: f500, weight: 500, style: 'normal' },
        { name: 'Figtree', data: f700, weight: 700, style: 'normal' },
        { name: 'Figtree', data: f800, weight: 800, style: 'normal' },
        { name: 'Bricolage Grotesque', data: b800, weight: 800, style: 'normal' },
      ];
    }
  })().catch((error) => {
    cacheFuentes.delete(origen);
    throw error;
  });

  cacheFuentes.set(origen, promesa);
  return promesa;
}

const inicialDe = (nombre: string) => (nombre.trim().charAt(0) || 'L').toUpperCase();

/** Tarjeta 1200×630 para compartir la ficha de un negocio en WhatsApp y redes. */
export function htmlOgNegocio(n: Negocio): string {
  const nombre = escaparHtml(recortar(n.nombre.trim(), 74));
  const categoria = escaparHtml(n.categoria_nombre || 'Negocio latino');
  const lugar = escaparHtml(`${n.ciudad}, ${n.estado_us}`);
  const descripcion = escaparHtml(recortar((n.descripcion || '').trim(), 150));
  const precio = n.precio_desde != null ? ` · Desde ${formatearUsd(n.precio_desde)}` : '';
  const inicial = escaparHtml(inicialDe(n.nombre));
  const slugUrl = escaparHtml(`latinoyp.com/${n.slug}/`);
  const tamNombre = n.nombre.length > 32 ? 52 : n.nombre.length > 22 ? 62 : 76;

  return `<div style="display:flex;flex-direction:column;justify-content:space-between;width:1200px;height:630px;padding:48px 64px;background-color:#fbf4ea;font-family:Figtree;">
    <div style="display:flex;align-items:center;justify-content:space-between;">
      <div style="display:flex;align-items:center;">
        <div style="display:flex;width:44px;height:44px;border-radius:12px;background-color:#1d1720;color:#e22e6d;align-items:center;justify-content:center;font-family:'Bricolage Grotesque';font-size:21px;font-weight:800;margin-right:12px;">YP</div>
        <div style="display:flex;font-family:'Bricolage Grotesque';font-size:30px;font-weight:800;color:#1d1720;letter-spacing:-1px;">LatinoYP<span style="color:#c41d56;font-size:20px;font-weight:700;margin-left:1px;">.com</span></div>
      </div>
      <div style="display:flex;padding:8px 16px;border:1px solid #e6d6c8;border-radius:999px;background-color:#fffdf9;color:#473a44;font-size:17px;font-weight:600;">${categoria}</div>
    </div>

    <div style="display:flex;align-items:center;">
      <div style="display:flex;width:120px;height:120px;border-radius:30px;background-color:#1d1720;color:#fbf4ea;align-items:center;justify-content:center;font-family:'Bricolage Grotesque';font-size:58px;font-weight:800;margin-right:28px;">${inicial}</div>
      <div style="display:flex;flex-direction:column;max-width:840px;">
        <div style="display:flex;font-size:${tamNombre}px;font-weight:800;color:#1d1720;line-height:1.04;letter-spacing:-2px;">${nombre}</div>
        <div style="display:flex;margin-top:12px;font-size:21px;font-weight:600;color:#c41d56;">${lugar}${precio}</div>
        <div style="display:flex;margin-top:12px;font-size:21px;line-height:1.4;color:#473a44;">${descripcion}</div>
      </div>
    </div>

    <div style="display:flex;align-items:center;justify-content:space-between;border-top:1px solid #eadccf;padding-top:16px;">
      <div style="display:flex;font-size:15px;font-weight:700;letter-spacing:2px;color:#c41d56;">DE LATINOS PARA LATINOS EN EE. UU.</div>
      <div style="display:flex;font-size:17px;color:#74626c;">${slugUrl}</div>
    </div>
  </div>`;
}

/** Tarjeta vertical 1080×1920 para WhatsApp Status / Instagram Stories. */
export function htmlHistoriaNegocio(n: Negocio): string {
  const nombre = escaparHtml(recortar(n.nombre.trim(), 64));
  const categoria = escaparHtml(n.categoria_nombre || 'Negocio latino');
  const lugar = escaparHtml(`${n.ciudad}, ${n.estado_us}`);
  const descripcion = escaparHtml(recortar((n.descripcion || '').trim(), 180));
  const inicial = escaparHtml(inicialDe(n.nombre));
  const url = escaparHtml(`latinoyp.com/${n.slug}/`);
  const tamNombre = n.nombre.length > 30 ? 66 : n.nombre.length > 20 ? 78 : 90;

  return `<div style="display:flex;flex-direction:column;justify-content:space-between;width:1080px;height:1920px;padding:86px 72px;background-color:#1d1720;color:#fbf4ea;font-family:Figtree;">
    <div style="display:flex;align-items:center;justify-content:space-between;">
      <div style="display:flex;align-items:center;">
        <div style="display:flex;width:66px;height:66px;border-radius:18px;background-color:#e22e6d;color:#fff;align-items:center;justify-content:center;font-family:'Bricolage Grotesque';font-size:30px;font-weight:800;margin-right:16px;">YP</div>
        <div style="display:flex;font-family:'Bricolage Grotesque';font-size:42px;font-weight:800;color:#fbf4ea;letter-spacing:-1.5px;">LatinoYP<span style="color:#ff9ab7;font-size:28px;font-weight:700;margin-left:2px;">.com</span></div>
      </div>
      <div style="display:flex;padding:10px 20px;border:1px solid #4a3a46;border-radius:999px;color:#ffc1d3;font-size:19px;font-weight:700;letter-spacing:1px;">RECOMENDADO</div>
    </div>

    <div style="display:flex;flex-direction:column;">
      <div style="display:flex;width:190px;height:190px;border-radius:48px;background-color:#30222f;color:#e22e6d;align-items:center;justify-content:center;font-family:'Bricolage Grotesque';font-size:92px;font-weight:800;margin-bottom:52px;">${inicial}</div>
      <div style="display:flex;font-size:26px;font-weight:700;letter-spacing:2px;color:#ff9ab7;margin-bottom:18px;">${categoria} · ${lugar}</div>
      <div style="display:flex;font-size:${tamNombre}px;font-weight:800;line-height:1.04;letter-spacing:-3px;color:#ffffff;max-width:900px;">${nombre}</div>
      <div style="display:flex;margin-top:34px;font-size:31px;line-height:1.45;color:#e3d5db;max-width:900px;">${descripcion}</div>
    </div>

    <div style="display:flex;flex-direction:column;border-top:1px solid #4a3a46;padding-top:34px;">
      <div style="display:flex;font-size:24px;color:#c9b6bf;margin-bottom:8px;">Encuéntralo en LatinoYP.com</div>
      <div style="display:flex;font-size:32px;font-weight:800;color:#ffffff;margin-bottom:18px;">${url}</div>
      <div style="display:flex;font-size:22px;font-weight:600;color:#ff9ab7;">De latinos para latinos en EE. UU.</div>
    </div>
  </div>`;
}
