# Capacidad y costos Cloudflare · 10,000 negocios (28 dic 2026)

Cálculo rápido con los precios publicados por Cloudflare al 28 dic 2026 y la arquitectura real de
LatinoYP: **Worker `latinoyp-com`** (Astro SSR) + **D1 `latinoyp_db`** + **R2 `latinoyp-publico`**.
No incluye Resend/SES, dominio ni comisiones de Stripe (van aparte).

## Precios usados

| Producto | Incluido | Excedente |
|---|---|---|
| Workers Paid | $5 USD/mes: 10 M solicitudes y 30 M ms de CPU | Solicitudes $0.30/M · CPU $0.02/M-ms |
| Assets estáticos | Gratis e ilimitado | — |
| D1 (incluido en Workers Paid) | 25,000 M filas leídas/mes · 50 M filas escritas/mes · 5 GB | $0.001/M filas leídas · $1/M escritas · $0.75/GB-mes |
| R2 Standard | 10 GB-mes · 1 M ops Clase A · 10 M ops Clase B · egreso gratis | $0.0185/GB-mes (desde 1 ene 2027) · Clase B $0.36/M |

## 1. Espacio necesario para 10,000 negocios

| Dato | Estimado por negocio | 10,000 negocios |
|---|---|---|
| Fila `negocios` + `negocios_fts` + índices | 4–6 KB | ~40–60 MB |
| `productos` (hasta 25 términos) | 0.2–1 KB | ~2–10 MB |
| `negocio_metricas` (una fila por ficha/día con actividad) | ~150 B por día activo | ~20–50 MB/mes si todas se visitan a diario; ~0.3–0.6 GB/año |
| Búsquedas sin resultado (`busquedas_sin_resultado`, upsert por día/zona) | variable | decenas de MB al año |
| **Total D1 estimado** | | **~0.1 GB inicial; ~0.5–1 GB al año** (incluido en 5 GB) |
| R2: logo 320 px + hasta 4 fotos 1200 px WebP | 0.4–1.1 MB | **4–11 GB** (casi todo dentro de los 10 GB gratis) |

- **D1:** el catálogo de 10,000 negocios es pequeño (~50–100 MB). Aun con métricas diarias, tarda
  años en acercarse a los 5 GB incluidos. Si se superaran: $0.75 por GB-mes (10 GB ≈ $3.75/mes).
- **R2:** 10 GB gratis; 10,000 negocios con logo y 2–3 fotos promedio caen alrededor de 5–7 GB.
  En el peor caso (4 fotos pesadas en todos) ~11–12 GB → menos de $0.05/mes de excedente.
- **R2 operaciones:** cada lectura de imagen (Clase B) es gratis hasta 10 M/mes. Si el tráfico de
  fichas supera eso, conviene configurar `MEDIA_URL` con dominio propio de R2 para que las imágenes
  no pasen por el Worker (ahorra solicitudes al Worker y ops de R2).

## 2. Solicitudes y tráfico regular

Supuestos conservadores por solicitud de páginas:

- 1 página HTML = 1 solicitud al Worker. CSS, JS, fuentes y assets estáticos no cuentan.
- Interacción media: ~0.5 solicitudes extra por página (ubicación, ZIP, métricas `sendBeacon`,
  login/panel). Búsquedas y fichas suman ~1 request cada una.
- Las tarjetas de resultados no cargan logo; una ficha sí carga logo + fotos vía `/media/…`
  (1 solicitud al Worker por imagen; el navegador las cachea con `immutable`).
- Estimado práctico: **~1.5–2.2 solicitudes al Worker por página vista** (sin contar caché de
  navegador para imágenes).

| Escenario mensual | Páginas vistas | Solicitudes Worker (aprox.) | Costo Cloudflare aprox. |
|---|---|---|---|
| Arranque (10k fichas, tráfico ligero) | 60,000 | 0.12 M | **$5/mes** (Workers Paid, todo incluido) |
| Crecimiento (≈100k visitantes) | 300,000 | 0.6 M | **$5/mes** |
| Tracción (≈500k visitantes) | 1.5 M | 3.0 M | **$5/mes** (CPU cerca del límite incluido) |
| Alto (≈1 M visitantes) | 3.0 M | 6.0 M | **$5–7/mes** (≈$0.6–1.2 de CPU extra; solicitudes dentro de 10 M) |
| Muy alto (≈5 M visitantes) | 15 M | 30 M | **~$18–25/mes** ($5 base + ≈$6 de solicitudes + ≈$5–8 de CPU + R2 ops) |

- **Workers:** hasta ~10 M solicitudes/mes y 30 M ms de CPU se paga solo el plan de **$5/mes**.
  Pasado eso, el costo crece linealmente y sigue siendo muy bajo para un directorio.
- **D1:** con la búsqueda actual, cada búsqueda sin texto hace `ORDER BY creado DESC LIMIT 400` y
  puede leer hasta 10,000 filas si no hay índice compuesto; 1 M de búsquedas/mes ≈ 10,000 M filas
  leídas (aún dentro de las 25,000 M incluidas, pero conviene optimizar). Con el índice y prefiltro
  por zona, las lecturas bajarían a decenas de filas por búsqueda.
- **CPU:** el límite incluido son 30 M ms/mes. Un SSR de ficha/búsqueda ronda 10–30 ms; el generador
  de OG (`/og/[slug].png`, `workers-og`) es más pesado: no debe ser ruta de tráfico masivo (los
  scrapers sociales lo piden poco; se puede cachear si hiciera falta).
- **Plan Free:** 100k solicitudes/día, 5 M filas leídas/día, 100k escritas/día y 10 ms de CPU por
  invocación. Con el SSR actual el límite de CPU de 10 ms es ajustado; **Workers Paid ($5/mes)** es
  el punto de partida recomendado para 10k negocios.

## 3. Cuello de botella real antes que el costo

1. **`LIMIT 400` global en búsquedas/cercanos:** hoy `buscarNegocios()` trae hasta 400 fichas
   recientes ordenadas por `creado` y filtra el radio en el Worker. Con 10,000 negocios en todo EE. UU.,
   una búsqueda sin texto puede dejar fuera fichas cercanas más antiguas. Antes de crecer hay que
   prefiltar en SQL por caja de lat/lon (o estado/ZIP) y añadir índice `(estado, creado)` /
   `(estado, categoria_id, creado)`.
2. **Imágenes por `/media/`:** cada lectura pasa por el Worker; configurar `MEDIA_URL` con dominio
   propio de R2 elimina esas solicitudes del Worker y reduce operaciones Clase B.
3. **`/og/[slug].png`:** CPU de `workers-og` por render; cachear o servir estático si el tráfico de
   redes sociales crece.
4. **Métricas por ficha/día:** una escritura por vista de ficha; a 3 M páginas vistas/mes sigue
   dentro de 50 M filas escritas/mes. Se puede muestrear o agregar en lote si el tráfico se dispara.

## Conclusión rápida

Para **10,000 negocios con tráfico regular (decenas a cientos de miles de visitas al mes)**,
Cloudflare cuesta alrededor de **$5 USD/mes** (Workers Paid; incluso ~1 M de visitantes/mes ronda
$5–7), el almacenamiento D1/R2 está dentro de los mínimos incluidos por varios años y el primer
límite a vigilar es el **CPU de 30 M ms/mes** (no el espacio ni las solicitudes). El trabajo previo
importante no es pagar más infraestructura, sino **cambiar el prefiltro de búsqueda de `LIMIT 400`
global a una consulta por zona** para que la búsqueda siga siendo correcta a esa escala.

## Disparadores para revisar en el futuro (anotado el 28 dic 2026)

No hacer nada de esto por anticipación; revisar cuando se cumpla el disparador:

| Disparador | Acción |
|---|---|
| **Más de ~400 fichas activas a nivel nacional** (el `LIMIT 400` global puede dejar fuera fichas cercanas antiguas) | Corregir `buscarNegocios()`: prefiltro SQL por caja `lat/lon` + índices `(estado, creado)` y `(estado, categoria_id, creado)` |
| Primeras fichas con fotos reales / tráfico público | Configurar `MEDIA_URL` con dominio propio de R2 (`media.latinoyp.com`) para que las imágenes no pasen por el Worker |
| Lanzamiento con tráfico real o **cualquier error de CPU en Free** (10 ms por invocación) | Pasar a **Workers Paid ($5/mes)**; incluye 10 M solicitudes y 30 M ms de CPU |
| **60 % del Free:** 60k solicitudes/día, 3 M filas leídas/día, 60k filas escritas/día, 3 GB D1, 6 GB R2, 6 M ops R2 Clase B/mes | Revisar métricas de Cloudflare y decidir upgrade u optimización antes de llegar al 100 % |
| R2 supera ~6 GB (~7k–15k fichas según número de fotos) | No es urgente: el excedente cuesta centavos ($0.0185/GB-mes); solo monitorear |
| R2 supera 10 GB o las fotos pasan de 4 por ficha | Revisar compresión/calidad; el excedente sigue siendo barato |
| `/og/[slug].png` o `/kit/[slug]/historia.png` con mucho tráfico o errores de CPU | Cachear la imagen generada (R2/Cache API) o servirla estática |
| Búsquedas sin resultados cercanos o lentitud al crecer | Revisar `rows_read` de D1 por búsqueda y aplicar el prefiltro por zona |
| Cualquier trimestre con tráfico establecido | Revisar Workers/D1 metrics y alertas de Cloudflare; el gasto serio recién aparece a millones de páginas vistas/mes (~$18–25/mes a 15 M PV) |

**Nota:** con fotos optimizadas en el navegador (WebP, logo ≤320 px, fotos ≤1200 px, hasta 4), 10,000
fichas usan ~35–60 % de los 10 GB gratis de R2 y ~2 % de D1; 10,000 cuentas registradas son
irrelevantes para el límite. El primer límite realista es el **CPU de 10 ms del plan Free** y, en
segundo lugar, las lecturas D1 mientras la búsqueda conserve el `LIMIT 400` global.
