# Estado del proyecto · 22 de diciembre de 2026 (cierre de lanzamiento)

Documento de arranque para la siguiente sesión. Qué está hecho, qué se probó y qué sigue.

## Resumen

- **Fases 0 y 1 completas, desplegadas y verificadas en producción.**
  **https://latinoyp.com** sirve el Worker `latinoyp-com` (con `www.latinoyp.com` → 301 al apex).
  `astro check` 0 errores / 0 warnings / 0 hints; build limpio; **100 pruebas HTTP** en local en
  verde; QA visual en 7 anchos (320–1440 px) sin desbordes en 7 páginas.
- **D1 remota `latinoyp_db`** (id `084ff44f-6d83-4541-a9e7-0ddb20b4b86f`): 40,977 ZIP, 5 categorías,
  0 negocios reales, 1 usuario admin (`applogmx@gmail.com`, verificado), sin sesiones/códigos/correos
  de prueba pendientes.
- **R2 `latinoyp-publico`** operativo (las imágenes se sirven por `https://latinoyp.com/media/…`;
  opcional conectar `media.latinoyp.com` y poner `MEDIA_URL`).
- **Secretos del Worker:** `APP_SECRET`, `RESEND_API_KEY`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`.
  **Vars:** `CONTACT_EMAIL=soporte@latinoyp.com`, `ADMIN_EMAILS=applogmx@gmail.com`, `RESEND_FROM` y
  remitentes SES según el plan.
- **Fase 2 (Stripe, reseñas, cron SES) y Fase 3 (SuperAdmin)** están diseñadas y con esquema listo,
  pero no programadas.

## Ajustes estratégicos aplicados (cierre 22 dic)

1. **Secretos y administrador:** `RESEND_API_KEY` cargado en el Worker; `ADMIN_EMAILS=applogmx@gmail.com`
   (basta separar con coma para agregar más correos). Entidad operadora en términos, privacidad y
   reembolsos: **LatinoYP.com**; contacto oficial en todo el sitio y correos: **soporte@latinoyp.com**
   (Email Routing activo).
2. **Enfoque inicial en Houston, TX:** los 40,977 ZIP siguen activos (cualquier persona en EE. UU.
   puede buscar y registrarse). Sin cookie `lyp_ubi` ni GPS, la ubicación por defecto es
   **Houston, TX (ZIP 77023, East End)** — `UBICACION_POR_DEFECTO` en `src/lib/geo.ts` espeja la fila
   de `zips` (lat 29.7242, lon -95.3178, America/Chicago). La píldora muestra **«En Houston, TX · Cambiar»**,
   el buscador de portada usa *“Ej. Plomero, tacos, mecánico en Houston…”*, y `/buscar` avisa
   «Estás viendo Houston, TX por defecto: cambia tu ubicación para ordenar por tu zona».
   En la ficha, la distancia sin ubicación elegida se lee «… de Houston, TX» (no «de ti»).
3. **Eslogan y copy:** «De latinos para latinos en EE. UU.» en el subtítulo del buscador de portada,
   en la tarjeta de propina comunitaria (como línea superior) y el footer con
   `© 2026 LatinoYP.com · De latinos para latinos en Estados Unidos`. El pie de los correos también
   lleva el lema.
4. **Lanzamiento:** `npm run check` (0/0/0), `npm run qa:marca` (0 fallas), `npm run deploy` con rutas
   `latinoyp.com` + `www.latinoyp.com` (Version ID `5d5e3bfd-e475-49b7-88fb-f2b7d49364d6`).

## Prueba real de producción (23 dic, hora UTC)

- **Resend:** `POST /api/codigo` para `applogmx@gmail.com` → 200; `envios` registró `enviado` con
  `proveedor_id`; `GET https://api.resend.com/emails/{id}` reportó **`last_event: delivered`**, remitente
  `LatinoYP <notificaciones@tuwebeconomica.com>`, asunto «Tu código para LatinoYP: …».
- **Verificación real:** el código del correo se validó en `POST /api/verificar` → 200
  `siguiente: /crear-ficha/negocio` + cookie de sesión. D1: usuario con `rol = admin` y
  `correo_verificado = 1`.
- **Ficha de prueba publicada** («Taquería Prueba Lanzamiento», Houston 77023): `POST /api/negocios` 200;
  `/negocio/taqueria-prueba-lanzamiento/` 200 con JSON-LD, `wa.me/17135550101` y «a menos de 0.1 mi de
  Houston, TX»; aparece en `/buscar?q=lanzamiento` y en la portada sin cookie.
- **Logo en R2:** `POST /api/negocios/fotos` 200 → `GET https://latinoyp.com/media/negocios/…/logo-….png`
  200 `image/png`.
- **Bienvenida + enlace mágico:** `envios` tipo `bienvenida` en `enviado`; Resend `delivered`; el enlace
  del correo abrió `/entrar/enlace`, el botón POST entró a `/mi-negocio` y el panel mostró la ficha;
  reutilizar el enlace devolvió `/entrar?error=enlace`.
- **Limpieza:** logo borrado por API; en D1 remota se eliminaron ficha, métricas, códigos, sesiones,
  envíos y límites de prueba (también los dos registros del smoke test previo `prueba@ejemplo.com`).
  Conteos finales: `negocios 0 · sesiones 0 · codigos 0 · envios 0 · limites 0 · admin 1 · categorias 5 · zips 40977`.
  `/negocio/taqueria-prueba-lanzamiento/` responde 404 y la portada ya no la muestra.
- **Sitio en vivo:** home 200 con «En Houston, TX · Cambiar», placeholder de Houston, lema, copyright y
  `soporte@latinoyp.com`; `/buscar` con aviso de Houston por defecto; legales, categorías, alta, entrar,
  robots, sitemap y `/api/salud` 200; `/negocio/no-existe/` 404; `/mi-negocio/` 303 → `/entrar`;
  `www` 301 → apex conservando ruta y query; cabeceras de seguridad presentes; CSS 200 (31.9 KB);
  honeypot en producción `{"ok":true}`.

## Verificación local (repetible)

- `npm run check`: **0 errores, 0 warnings, 0 hints**.
- `npm run build`: **OK**.
- `npm run qa:marca`: **OK** (frase de marca ajena ausente en `src/`, `public/`, `migrations/`, `scripts/` y `dist/`).
- `npm run qa`: **100 pruebas aprobadas, 0 fallas** (incluye Houston por defecto, lema en tarjeta de
  propina, contacto oficial, higiene HTML y las 4 capas anti-spam).
- `node scripts/qa-visual.mjs --capturas`: **7 páginas × 7 anchos sin desbordes**; la portada se revisa
  sin cookie para capturar el estado por defecto (Houston) y `/buscar` también. Capturas en `docs/capturas/`.
- Para repetir `qa` muchas veces en la misma hora: `npx wrangler d1 execute latinoyp_db --local --command "DELETE FROM limites;"`.

## Errores encontrados y corregidos durante la construcción

- `hidden` no ocultaba formularios con `display:flex` → `[hidden]{display:none!important}` global.
- Separadores «·» huérfanos al partir línea en móvil (ficha y panel) → separación con `gap`.
- Precio de la propina en `/para-negocios` partía “USD” → precio + nota separados.
- La imagen OG tapaba un chip → composición corregida y regenerada.
- Chrome headless impone ancho mínimo de ventana → PNG de marca con tamaño fijo en px.
- CTA «Agregar» se partía en 320 px → solo icono «+» por debajo de 360 px.
- Al agregar `database_id` real, la D1 local de Miniflare cambia de archivo y queda vacía: repetir
  `npm run db:local`, `node scripts/importar-zips.mjs --local --solo…`/`npx wrangler d1 execute latinoyp_db --local --file=.datos/zips.sql`
  y `npm run seed:local`.
- Al primer deploy con rutas, `www` tardó unos segundos en resolver DNS; ya responde 301 al apex.

## Port al sitio real · dirección híbrida «Vibrante × Índice» (23 dic 2026)

- **Producción rediseñada:** se implementó en el sitio real la dirección aprobada (crema/espresso/magenta, Figtree + monoespaciada + Bricolage solo en la marca): cabecera con lema en mayúsculas que al scroll se vuelve buscador (móvil: lupa → pantalla completa), ubicación «77023, Houston, TX ✎» solo en portada, portada/buscar/categoría con tarjetas híbridas, ficha con panel espresso, barra fija móvil de 5 acciones y «← Volver a resultados», alta en 3 pasos y «Hazte Solidario» al final.
- **Reglas de producto aplicadas:** radio de 10 mi (ampliable a 25/50) y orden destacados → más recientes; sin fallback nacional; pastillas Restaurante / comida, Taller / Autos, Construcción / Handyman, Servicios, Tiendas, A domicilio, Abierto 24/7 y **Previa cita** (campo nuevo); sin «Se habla español»; «Solidario» en todo el copy; migas de pan y JSON-LD BreadcrumbList eliminados; descripción 40–280; logo 320 px y hasta 4 fotos de 1200 px convertidas a WebP en el navegador; «Cómo llegar» solo con calle.
- **Panel del dueño:** nuevas tarjetas «Tu posición hoy» (ranking en el ZIP a 10 mi) y «Lo que buscan en tu zona y no encuentran» (tabla con periodo 7/30/90 días) alimentada por `busquedas_sin_resultado` (migración 0004) + bloque de Impulsos y Destacados en estado «Muy pronto». Se conservan estadísticas, edición, fotos y estado.
- **Migraciones:** `0003_hibrido.sql` (etiquetas de categorías + columna `cita_previa`) y `0004_oportunidades.sql`; aplicadas en local y **en remoto el 24 dic 2026 a las 00:49 UTC**, en cuanto se reinició el límite diario de D1. El commit de compatibilidad `ecaa96d` permitió desplegar antes de que existieran la columna y la tabla.
- **Deploy:** Cloudflare–Git despliega automáticamente desde `main`. El port quedó en línea el 23 dic 21:57 UTC (`bc825ded`); el panel de control quedó en línea el 24 dic 00:50 UTC (`89740c78`, commit `985da18`). Verificado en vivo: portada, `/buscar`, `/crear-ficha`, `/api/salud` y `/mi-negocio` → 303 a `/entrar` sin sesión; categorías visibles, `cita_previa` y `busquedas_sin_resultado` presentes en D1 remota.

## Panel de control del dueño (23–24 dic 2026)

- **Shell propio:** `BasePanel.astro` sustituye header/footer públicos en `/mi-negocio`, `/mi-negocio/[id]` y `/mi-negocio/nuevo`; barra espresso con logo → `/mi-negocio`, «Oportunidades», «Ver sitio público» (`_blank`) y «Salir».
- **Dashboard (`/mi-negocio`):** resumen (negocios, visitas y contactos de 30 días), listado horizontal por negocio con nombre/categoría/estado, 4 métricas y botones con tooltip **Editar**, **Ver ficha** (`_blank`), **Boost** («Muy pronto») y **Pausar/Reactivar**.
- **Oportunidades (`/mi-negocio/oportunidades`):** pantalla propia con búsquedas sin resultados agregadas por las zonas de tus negocios (periodo 7/30/90), explicación de que son oportunidades de negocio y CTA para **Agregar negocio** o **Compartir con un negocio conocido** por WhatsApp (`_blank`).
- **Alta desde el panel (`/mi-negocio/nuevo`):** usa el mismo shell y, al publicar, regresa a `/mi-negocio/[id]?publicada=1`; no sale al flujo público.
- **Edición simple (`/mi-negocio/[id]`):** solo editar ficha, logo/fotos, estado y la tarjeta Boost/Solidario al lado; sin estadísticas, posición, oportunidades ni cuenta duplicadas.
- **Mi cuenta (`/mi-negocio/cuenta`):** datos personales del administrador (nombre completo, correo, teléfono de contacto, dirección personal, género Hombre/Mujer) y contraseña opcional; enlace «Cuenta» en la barra del panel. Migración `0005_cuenta_admin.sql` (columnas `direccion_personal`, `genero`, `password_hash`), aplicada en local y remota.
- **Acceso con contraseña:** `/entrar` añade «Prefiero entrar con correo y contraseña»; `POST /api/entrar/password` valida PBKDF2-SHA256 con Web Crypto, límite por IP/correo y crea la sesión. El código de 6 dígitos y el enlace mágico siguen funcionando.
- **Enlaces:** los internos del negocio permanecen en el panel; los externos (sitio público, ficha pública, WhatsApp de invitación, checkout cuando exista) abren en pestaña nueva.
- **Calidad de la ficha:** `src/lib/calidad.ts` calcula un porcentaje (30% datos obligatorios + 70% datos recomendados: logo 10, fotos 15, dirección 8, horario 12, «Quiénes somos» 7, precio 4, web/redes 6, correo 3, atributos 2, descripción amplia 3). Niveles: **Completo** ≥80% (verde), **Mejorable** 50–79% (ámbar), **Incompleto** <50% (terracota). El dashboard muestra la columna **Calidad** con porcentaje, color, barra y tooltip de campos faltantes; la edición muestra una tarjeta de calidad con enlaces directos a los campos por completar.
- **Verificación:** `npm run check` 0/0/0; `npm run qa` **121 pruebas aprobadas, 0 fallas**; `node scripts/qa-visual.mjs --capturas` 10 páginas × 7 anchos sin desbordes; `npm run qa:marca` 2/2.
- **Producción desplegada con las migraciones aplicadas:** `0003_hibrido.sql` y `0004_oportunidades.sql` ya están en D1 remota (24 dic 00:49 UTC), por lo que `cita_previa` y `busquedas_sin_resultado` funcionan en vivo.
- **Verificación:** `npm run check` 0 errores / 0 warnings / 0 hints; `npm run qa` **110 pruebas aprobadas, 0 fallas**; `node scripts/qa-visual.mjs --capturas` 8 páginas × 7 anchos sin desbordes; `npm run qa:marca` 2/2.
- **Documentación:** `docs/DESIGN.md` con tokens, componentes y reglas; README actualizado a Figtree + Bricolage.
- **Pendiente Fase 2 (Stripe):** activar compra/uso de impulsos (5 por $5, 10 por $10), Destacado $29/mes y Solidario; hoy el panel y la tarjeta honestamente muestran «Muy pronto».

## Diseño v3 (cierre 23 dic): dirección 2 · Ruta elegida, pendiente de portar

- El cliente eligió **2 · Ruta** entre las tres rutas de `mockups/v3/` (1 Mercado, 2 Ruta ★, 3 Edición): paleta **verde caseta `#0B5E49` + asfalto `#101820` + rojo de placa `#C9243F`** (sin amarillo), Bricolage Grotesque + Figtree.
- La tarjeta decide (una línea de descripción, precio, placa de milla, estado) y toda ella abre la ficha; se quitaron WhatsApp/Llamar de las tarjetas. La ficha contacta: barra fija de 5 acciones en móvil, panel lateral en escritorio.
- Móvil recompuesto (móvil primero): ubicación en fila bajo el buscador, categorías como placas de salida 3+2, listados en filas a sangre, Buscar con 3 filtros en una línea + selector de Categoría, Alta con barra “Paso 1 de 3”, pie en 2 columnas. Escritorio: 5 placas en fila, tarjetas de 2 columnas, panel lateral.
- Verificación: `revisar.mjs` 13 páginas × 7 anchos sin desbordes; Hallmark `sloplint` 0 FAIL estático (1 REFLEX de firma «hoy?», 1 WARN falso positivo); `impeccable detect` 8 avisos (contraste en gradientes falso positivo + filete rojo waiver). Commit `1576f5e`.
- **Observaciones del cliente al cierre (hacer primero):**
  1. **Pesos tipográficos:** en móvil “todo se ve en negrita”; bajar cuerpo, meta, etiquetas y enlaces a 400–500 y reservar 700/800 para nombre del negocio, placa de milla, H1 y CTA principal. Revisar también el render de la variable font en iOS/Android.
  2. **Ficha móvil:** la sección Información (dirección, teléfono) duplica lo que ya ofrecen los accesos directos de la barra fija (Llamar, Cómo llegar); compactar, convertir en enlace directo o retirar lo duplicado.
- **Después:** con el visto bueno, portar Ruta al sitio real (`src/styles/global.css`, componentes, páginas y `docs/DESIGN.md`), “Cómo llegar” solo si hay calle, y correr `npm run check`, `npm run qa`, `node scripts/qa-visual.mjs --capturas`, `npm run qa:marca` y `npm run deploy`.

## Pendientes recomendados (no bloquean el sitio)

1. **Rotar las llaves de SES** que se compartieron por chat y volver a cargarlas con
   `npx wrangler secret put AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY`.
2. **Dirección postal del titular** (si se quiere pie de correo con dirección física para CAN-SPAM):
   llenar `SITIO.direccionPostal` en `src/data/siteConfig.ts` y la sección 1/Contacto de términos.
3. **Opcional:** conectar `media.latinoyp.com` al bucket R2 y poner `MEDIA_URL` en `wrangler.jsonc`;
   agregar más correos a `ADMIN_EMAILS`; cambiar `RESEND_FROM` a un remitente `@latinoyp.com` cuando
   `latinoyp.com` esté verificado en Resend.
4. **Search Console:** dar de alta `https://latinoyp.com/` y enviar `https://latinoyp.com/sitemap.xml`.
5. **Datos reales:** cargar los primeros negocios (idealmente Houston) con el alta normal o, en Fase 3,
   desde el importador del SuperAdmin. Los 25 negocios demo viven solo en la D1 local.

## Fase 2 (siguiente sesión): Stripe + comunidad

- **Stripe con `fetch` + Web Crypto (sin SDK de Node):**
  - Propina: `mode=subscription` con precio de monto libre del cliente (`customer_chosen_price`),
    moneda USD, mínimo 300 centavos, sugerido 500; opciones rápidas $3/$5/$10/$25. En el webhook,
    leer el monto real y guardarlo en `suscripciones.monto_centavos` y `negocios.apoyo_monto_centavos`;
    activar `apoya_comunidad = 1` para cualquier monto ≥ $3.
  - Destacados: `$29.00 USD/mes` (`destacado_mensual`); `destacado_hasta = periodo_fin`.
  - Webhook `/api/stripe/webhook` con verificación de firma (`Stripe-Signature`, HMAC-SHA256 v1,
    tolerancia 300 s, comparación en tiempo constante) e idempotencia en `stripe_eventos`.
  - Eventos: `checkout.session.completed`, `customer.subscription.created/updated/deleted`,
    `invoice.paid`, `invoice.payment_failed`. Billing Portal para cancelar/actualizar.
  - Estados → beneficios según `PRODUCT.md`; Cron diario de vencimientos.
- **Correo mensual (SES):** entrypoint `scheduled` + `triggers.crons = ["0 15 1 * *", "15 7 * * *"]` en
  `wrangler.jsonc`; `enviarPorSES` y `mensajeRecordatorio` ya existen en `src/lib/`; idempotencia con
  `idx_envios_recordatorio`; baja de recordatorios (`/baja?token=…`) pendiente. Las llaves SES ya están
  cargadas en el Worker; falta probar un envío real de SES.
- **Reseñas:** código de 6 dígitos (reutiliza `/api/codigo` y `/api/verificar` con `proposito='resena'`),
  una por correo por negocio (`UNIQUE (negocio_id, autor_correo_hash)`), moderación posterior y
  recálculo de `resenas_conteo`/`resenas_promedio`; filtro `esSpamTexto`.
- **Favoritos con cuenta:** fusionar `localStorage` con la tabla `favoritos` al iniciar sesión.
- **Reportar ficha:** formulario público con las 4 capas anti-spam → tabla `reportes`.
- **Botones reales de cobro** en `TarjetaPropina`, panel y `/apoya` cuando `STRIPE_SECRET_KEY` exista.

## Fase 3: SuperAdmin, carga inicial y crecimiento

- `/admin` con Cloudflare Access + rol `admin` (`ADMIN_EMAILS`): dashboard (fichas, destacados,
  propinas, MRR), moderación de fichas y reseñas, reportes, suscripciones, correos, auditoría,
  alta manual + importador CSV con vista previa y deduplicación por teléfono/slug.
- `auditoria` en cada acción administrativa; export de respaldo.
- Páginas de ciudad/ZIP indexables cuando exista inventario; medición GA4/Ads si el cliente da IDs.
- Checklist de entrega de AGENTS sección 9 y bitácora/`PORTAFOLIO.md`.

## Entorno local

```powershell
$env:Path = "C:\Users\luram\AppData\Local\hermes\tools\node-26.12.1-win32-x64;$env:Path"
npm run dev -- --port 4326
```

Dueño demo: `demo@latinoyp.com` (en local el código de 6 dígitos se muestra en pantalla; no hay
contraseña). Datos demo solo en D1 local. En producción el admin es `applogmx@gmail.com`.
