# Estado del proyecto · 22 de diciembre de 2026

Documento de arranque para la siguiente sesión. Qué está hecho, qué se probó y qué sigue.

## Resumen

- **Fases 0 y 1 completas y verificadas.** El sitio compila, pasa `astro check` sin errores ni
  warnings (0 hints), pasa **88 pruebas HTTP** y no tiene desbordes horizontales en 7 anchos (320–1440 px).
- **Infraestructura de Cloudflare ya provisionada:** D1 `latinoyp_db` con migraciones aplicadas y
  **40,977 ZIP cargados en remoto** (0 fichas reales aún), R2 `latinoyp-publico`, Worker
  `latinoyp-com` desplegado en **https://latinoyp-com.luramirez24.workers.dev** (preview sin dominio),
  secretos `APP_SECRET`, `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY` configurados.
- **Falta para abrir latinoyp.com:** `RESEND_API_KEY` (el cliente aún no lo ha proporcionado) y
  hacer el deploy final con las rutas del dominio (ya declaradas en `wrangler.jsonc`).
- **Fase 2 (Stripe, reseñas, cron SES) y Fase 3 (SuperAdmin)** están diseñadas y con esquema listo,
  pero no programadas.

> **Ojo con la D1 local:** al agregar `database_id` real en `wrangler.jsonc`, Miniflare cambió de
> archivo local y la base local quedó vacía. Hay que repetir `npm run db:local`, `npm run zips`
> (o `npx wrangler d1 execute latinoyp_db --local --file=.datos/zips.sql`) y `npm run seed:local`.

## Lo que quedó construido (Fase 0 + Fase 1)

| Pieza | Dónde |
|---|---|
| Andamiaje Astro 7.4.14 SSR + `@astrojs/cloudflare` 14.4.10 + Wrangler 4.171.1 | `package.json`, `astro.config.mjs`, `wrangler.jsonc` |
| Esquema D1 (17 tablas + FTS5 `negocios_fts` con disparadores) y semilla de 5 categorías | `migrations/0001_esquema.sql`, `migrations/0002_semilla_categorias.sql` |
| Importación de ZIPs: **40,977** ZIP (50 estados + DC + PR), GeoNames CC BY 4.0 + `tz-lookup` | `scripts/importar-zips.mjs` → `.datos/zips.sql` (2.61 MB) |
| Seed local: dueño demo + 25 fichas ficticias (teléfonos 555-01xx) en 14 zonas | `scripts/seed-local.mjs` |
| Portada, búsqueda con FTS5 + sinónimos, categorías, ficha, 404, sitemap, robots | `src/pages/` |
| Ubicación por ZIP o GPS, cookie `lyp_ubi`, distancias en millas, aviso de resultados lejanos (> 100 mi) | `src/lib/geo.ts`, `src/lib/consulta.ts`, `ModalUbicacion.astro` |
| Alta en 2 pasos con código de 6 dígitos, publicación inmediata, bienvenida con enlace mágico | `src/pages/crear-ficha/`, `src/pages/api/codigo.ts`, `verificar.ts`, `api/negocios/index.ts` |
| Acceso por enlace mágico (30 min, un solo uso) o código; cierre de sesión | `src/pages/entrar/`, `src/pages/api/entrar/*`, `api/salir.ts` |
| Panel del dueño: estadísticas, edición, logo/fotos en R2 (WebP en el navegador), pausar/reactivar, apoyos | `PanelNegocio.astro`, `FormularioNegocio.astro`, `GestorFotos.astro`, `api/negocios/*` |
| Favoritos en `localStorage` y resumen por API | `src/pages/favoritos.astro`, `api/favoritos/resumen.ts` |
| Métricas sin cookies (vistas en servidor + clics con `sendBeacon`) | `api/metrica.ts`, `negocio_metricas` |
| Correo híbrido: Resend (código, enlace mágico, bienvenida) + módulo SES v2 listo para el Cron | `src/lib/resend.ts`, `ses.ts`, `correo.ts` |
| Legal EE. UU.: términos, aviso de privacidad (CCPA/CPRA), cancelaciones y reembolsos | `src/pages/terminos.astro`, `aviso-de-privacidad.astro`, `politica-de-reembolsos.astro` |
| Landing de planes, apoyo comunitario y categorías | `para-negocios.astro`, `apoya.astro`, `categorias.astro` |
| Marca: favicon SVG, isotipos 32/180/512, `og.png` 1200×630 (con lema) | `public/favicon.svg`, `public/marca/`, `scripts/generar-marca.mjs` |
| Guardia de marca e idioma | `scripts/qa-marca.mjs` |
| Pruebas HTTP, visuales y documentación | `scripts/qa.mjs`, `scripts/qa-visual.mjs`, `README.md`, `PRODUCT.md`, `DESIGN.md` |

## Verificación de esta sesión

- `npm run check`: **0 errores, 0 warnings, 0 hints**.
- `npm run build`: **OK** (Worker compilado en `dist/`).
- `npm run qa-marca`: **OK** (sin la frase de marca prohibida en `src/`, `public/`, `migrations/`,
  `scripts/` y `dist/`).
- `npm run qa`: **88 pruebas aprobadas, 0 fallas** (incluye higiene HTML: `lang="es-US"`, `<img>`
  con `alt`, sin `src=""`/`href=""`, sin IDs duplicados, sin “km”, “MXN”, “facturan” ni “colonia”).
- `node scripts/qa-visual.mjs --capturas`: **7 páginas × 7 anchos (320, 360, 390, 430, 768, 1024,
  1440) sin desbordes horizontales**; capturas en `docs/capturas/`.
- Nota: `qa.mjs` consume límites de la tabla `limites` en la D1 local; si se repite muchas veces en
  una hora: `npx wrangler d1 execute latinoyp_db --local --command "DELETE FROM limites;"`.

## Errores encontrados y corregidos durante la revisión visual

- `hidden` no ocultaba los formularios con `display:flex` (paso 2 del alta visible antes de tiempo).
  Se agregó `[hidden]{display:none!important}` global.
- Los separadores «·» quedaban huérfanos al partir la línea en móvil (ficha y panel). Se sustituyeron
  por separación con `gap`.
- El precio de la propina en `/para-negocios` partía “USD” a otra línea. Se separó en precio + nota.
- El bloque `OG` tapaba un chip en la imagen social. Se corrigió la composición y se regeneró.
- Chrome headless impone ancho mínimo de ventana: los iconos PNG se generan con tamaño fijo en px.

## Decisiones tomadas en esta sesión (además del plan)

- **Lema:** «De latinos para latinos en EE. UU.» (elegido entre las dos opciones propuestas).
- **Propina flexible (Stripe, Fase 2):** suscripción de monto libre con `customer_chosen_price`,
  mínimo **$3 USD/mes**, sugerido **$5 USD/mes**; el monto real se guarda en
  `suscripciones.monto_centavos` y en `negocios.apoyo_monto_centavos`. El esquema ya no limita los
  planes de propina a $3/$5/$10: `plan = 'propina_mensual'` y `monto_centavos >= 300`.
- **Correo híbrido:** Resend (`LatinoYP <notificaciones@tuwebeconomica.com>`) para código, enlace
  mágico y confirmación de alta; Amazon SES v2 (`us-east-2`, `LatinoYP <hola@latinoyp.com>`) solo
  para el recordatorio mensual del Cron (día 1, 15:00 UTC). El módulo SES y la plantilla del
  recordatorio ya existen; falta el entrypoint `scheduled` y el Cron en Fase 2.
- **Resultados lejanos:** si nada coincide a menos de 100 millas del ZIP, se avisa y se muestran los
  más cercanos del país.
- **Resend sin credenciales en local:** en desarrollo (`import.meta.env.DEV`) las APIs devuelven
  `devCodigo`/`devEnlace`; en producción nunca (y si Resend falla se responde 502).
- **Privacidad de la métrica:** vistas y clics son contadores agregados por negocio y día; no hay
  cookies de analítica ni píxeles.

## Despliegue: lo que ya se hizo (22 dic, noche)

- `npx wrangler login` autorizado en el navegador (cuenta `luramirez24@gmail.com`,
  Account ID `c67c4847eccc670fb22769c1857072cd`).
- **D1:** `latinoyp_db` creada (`database_id` `084ff44f-6d83-4541-a9e7-0ddb20b4b86f` en `wrangler.jsonc`);
  migraciones 0001 y 0002 aplicadas en remoto; `node scripts/importar-zips.mjs --remote` cargó
  **40,977 ZIP** (BD remota ~4.35 MB; 0 negocios, 5 categorías).
- **R2:** bucket `latinoyp-publico` creado.
- **Worker:** `latinoyp-com` desplegado primero en **https://latinoyp-com.luramirez24.workers.dev**
  (las rutas del dominio se dejaron comentadas en el archivo solo durante ese deploy y ya están
  restauradas en `wrangler.jsonc`, pendientes de aplicarse en el deploy final).
- **Secretos configurados en el Worker:** `APP_SECRET` (generado, 48 bytes), `AWS_ACCESS_KEY_ID`,
  `AWS_SECRET_ACCESS_KEY`. **No** se configuró `RESEND_API_KEY` porque no se ha proporcionado.
- **Prueba de humo en workers.dev:** `/api/salud` 200; `/` 200 (15 KB, CSS 31.7 KB, fuente y
  favicon 200); `/buscar?zip=90011` 200 con “Los Angeles, CA 90011” y estado vacío “El directorio
  está arrancando”; `/categoria/comida-antojitos/` 200; `/negocio/no-existe/` 404; `/mi-negocio/`
  303 → `/entrar`; `robots.txt` y `sitemap.xml` 200; cabeceras de seguridad presentes; honeypot en
  producción responde `{"ok":true}`; pedir código sin Resend responde **502** (no filtra código).
- **Seguridad:** las llaves de SES se compartieron por chat; se recomienda **rotarlas** en AWS IAM
  y volver a cargarlas con `npx wrangler secret put AWS_SECRET_ACCESS_KEY`.

## Pendiente inmediato para abrir latinoyp.com

1. **`RESEND_API_KEY`:** cargarlo con `npx wrangler secret put RESEND_API_KEY` (o pegarlo en
   `.dev.vars` para probar en local). Sin él, `/api/codigo` y `/api/entrar/enlace` responden 502 en
   producción. Verificar que el dominio `tuwebeconomica.com` esté verificado en Resend y que
   `notificaciones@tuwebeconomica.com` pueda enviar.
2. **Deploy final con dominio:** `npm run deploy` (las rutas `latinoyp.com` y `www.latinoyp.com` ya
   están activas en `wrangler.jsonc`; `www` redirige al apex por middleware). Verificar certificado,
   `https://latinoyp.com/api/salud` y `https://www.latinoyp.com` → 301.
3. **Prueba de humo real con Resend:** pedir código real, confirmar que llega a bandeja (no spam),
   verificar remitente y `reply_to`; publicar una ficha real de prueba, subir logo/foto (R2),
   confirmar correo de bienvenida con enlace mágico y borrar/ocultar la ficha de prueba.
4. **Opcional recomendado:** conectar `media.latinoyp.com` al bucket R2 y poner `MEDIA_URL` en
   `wrangler.jsonc` (hoy las imágenes se sirven por `/media/…` desde el Worker).
5. **Legal:** sustituir en términos y aviso de privacidad el titular y dirección postal
   (`<!-- PENDIENTE LEGAL -->`), y llenar `SITIO.direccionPostal` para el pie de los correos promocionales.
6. `ADMIN_EMAILS` en `wrangler.jsonc`: correo(s) del equipo que tendrán rol `admin` en Fase 3.
7. `RESEND_FROM`: hoy queda `LatinoYP <notificaciones@tuwebeconomica.com>`; cuando `latinoyp.com`
   tenga reputación en Resend se puede cambiar a un remitente `@latinoyp.com`.
8. Enviar `https://latinoyp.com/sitemap.xml` a Search Console cuando el dominio esté activo.

## Fase 2 (siguiente sesión): Stripe + comunidad

- **Stripe con `fetch` + Web Crypto (sin SDK de Node):**
  - Propina: `mode=subscription` con precio de monto libre del cliente (`customer_chosen_price`),
    moneda USD, mínimo 300 centavos, sugerido 500; opciones rápidas $3/$5/$10/$25. En el webhook,
    leer el monto real del precio/suscripción y guardarlo en `suscripciones.monto_centavos` y
    `negocios.apoyo_monto_centavos`; activar `apoya_comunidad = 1` para cualquier monto ≥ $3.
  - Destacados: `$29.00 USD/mes` (`price` fijo `destacado_mensual`); `destacado_hasta = periodo_fin`.
  - Webhook `/api/stripe/webhook` con verificación de firma (`Stripe-Signature`, HMAC-SHA256 v1,
    tolerancia 300 s, comparación en tiempo constante) e idempotencia en `stripe_eventos`.
  - Eventos: `checkout.session.completed`, `customer.subscription.created/updated/deleted`,
    `invoice.paid`, `invoice.payment_failed`. Billing Portal para cancelar/actualizar.
  - Estados → beneficios ya documentados en `PRODUCT.md`; Cron diario de vencimientos.
- **Correo mensual (SES):** entrypoint `scheduled` + `triggers.crons = ["0 15 1 * *", "15 7 * * *"]` en
  `wrangler.jsonc`; `enviarPorSES` + `mensajeRecordatorio` ya están en `src/lib/`; idempotencia con
  `idx_envios_recordatorio`; baja de recordatorios (`/baja?token=…`) pendiente.
- **Reseñas:** código de 6 dígitos (reutiliza `/api/codigo` y `/api/verificar` con `proposito='resena'`),
  una por correo por negocio (`UNIQUE (negocio_id, autor_correo_hash)`), moderación posterior y
  recálculo de `resenas_conteo`/`resenas_promedio`; filtro `esSpamTexto`.
- **Favoritos con cuenta:** fusionar `localStorage` con la tabla `favoritos` al iniciar sesión.
- **Reportar ficha:** formulario público con las 4 capas anti-spam → tabla `reportes`.
- **Landing de apoyo:** botones reales en `TarjetaPropina`, panel y `/apoya`.

## Fase 3: SuperAdmin, carga inicial y lanzamiento

- `/admin` con Cloudflare Access + rol `admin` (`ADMIN_EMAILS`): dashboard (fichas, destacados,
  propinas, MRR), moderación de fichas y reseñas, reportes, suscripciones, correos, auditoría,
  alta manual + importador CSV con vista previa y deduplicación por teléfono/slug.
- `auditoria` en cada acción administrativa; export de respaldo.
- Checklist de entrega de AGENTS sección 9 y bitácora/`PORTAFOLIO.md`.

## Entorno local

```powershell
$env:Path = "C:\Users\luram\AppData\Local\hermes\tools\node-26.12.1-win32-x64;$env:Path"
npm run dev -- --port 4326
```

Dueño demo: `demo@latinoyp.com` (en local el código de 6 dígitos se muestra en pantalla; no hay
contraseña). Datos demo solo en D1 local. `wrangler d1 execute latinoyp_db --local --command "DELETE FROM limites;"` limpia límites de pruebas.
