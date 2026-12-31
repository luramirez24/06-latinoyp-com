# LatinoYP.com · `06-latinoyp-com`

**De latinos para latinos en EE. UU.**

Directorio de negocios latinos en Estados Unidos: 100% en español (`es-US`), búsqueda por
**ZIP Code** y geolocalización del navegador, distancias en **millas (`mi`)** y contacto directo
por **WhatsApp, llamada o SMS** sin registro. Dirección visual híbrida **crema + espresso + magenta**
(Figtree + Bricolage Grotesque en la marca), adaptada por completo a EE. UU. (USD, ZIP, estados, zona
horaria, términos legales).

- **Sitio en producción:** https://latinoyp.com (Worker `latinoyp-com`; `www.latinoyp.com` → 301 al apex).
- **Enfoque inicial:** sin cookie de ubicación ni GPS, la ubicación por defecto es **Houston, TX
  (ZIP 77023, East End)**; los 40,977 ZIP siguen activos para buscar y registrarse en todo EE. UU.
- **Entidad operadora:** LatinoYP.com · **Contacto oficial:** soporte@latinoyp.com · **Admin:** `ADMIN_EMAILS` (`applogmx@gmail.com`).

> **Regla de marca:** usar exclusivamente **LatinoYP** o **LatinoYP.com**. Está prohibida la frase
> de marca ajena que se excluyó del proyecto; `npm run qa:marca` falla si aparece en `src/`,
> `public/`, `migrations/`, `scripts/` o `dist/` (la regla se construye por partes en el script para
> no escribirla literalmente).

## Stack

| Pieza | Valor |
|---|---|
| Framework | Astro **7.4.14** SSR (`output: 'server'`) + `@astrojs/cloudflare` **14.4.10** |
| Runtime | Cloudflare Workers `latinoyp-com` (deploy con `npm run deploy` → `astro build && wrangler deploy`) |
| Base de datos | Cloudflare D1 `latinoyp_db` (binding `LATINOYP_DB`), migraciones en `migrations/` |
| Imágenes | Cloudflare R2 `latinoyp-publico` (binding `MEDIA_R2`); en local se sirven por `/media/…` |
| Correo inmediato | **Resend** · `LatinoYP <notificaciones@tuwebeconomica.com>` · código de 6 dígitos, enlace mágico y bienvenida |
| Recordatorio mensual | **Amazon SES v2** (`us-east-2`) · `LatinoYP <hola@latinoyp.com>` · solo el Cron del día 1 (Fase 2) |
| Cobros | **Stripe** (**modo LIVE**): Solidario $5/$10/$25/$50 USD/mes, Destacado $79 USD/mes e Impulsos 5/$19 y 10/$29 USD (pago único, créditos por cuenta). **Todo en USD** (`adaptive_pricing` desactivado) |
| Tipografía | `Figtree` (texto y titulares) + `Bricolage Grotesque` (solo la marca LatinoYP.com), autoalojadas en `public/fuentes/` (OFL) |
| ZIPs | GeoNames (CC BY 4.0) + `tz-lookup` en script de importación; sin APIs de pago |

## Estado

- **Fase 0 (andamiaje, esquema D1, ZIPs, QA de marca):** completa.
- **Fase 1 (MVP público + alta de fichas + panel del dueño + Admin MVP):** completa, **en producción** en
  https://latinoyp.com (`astro check` 0/0/0, build limpio, **246 pruebas HTTP** en local, 31 pantallas ×
  7 anchos sin desbordes; Resend, R2, enlace mágico y Stripe live verificados). Incluye panel de control
  con shell propio, oportunidades, Mi cuenta con contraseña opcional, calidad de ficha, campos
  **Productos y marcas** (búsqueda FTS + bloque citable), kit para compartir con URL corta/OG/QR/historia
  y administración general (`/admin`) con moderación de reportes.
- **Infraestructura Cloudflare:** D1 `latinoyp_db` con migraciones 0001–0010 y **40,977 ZIP en remoto**
  (0 negocios reales, 5 categorías, 1 admin `applogmx@gmail.com`); binding `HUB_DB` → D1 compartida
  `tuwebeconomica_admin` (panel interno de Tu Web Económica); R2 `latinoyp-publico`; Worker
  `latinoyp-com` con rutas `latinoyp.com` y `www.latinoyp.com`; secretos `APP_SECRET`,
  `RESEND_API_KEY`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `STRIPE_SECRET_KEY` y
  `STRIPE_WEBHOOK_SECRET` cargados en **modo LIVE**. Cloudflare–Git despliega automáticamente desde `main`.
- **Fase 2 (Stripe):** **completa y en modo LIVE** (Solidario, Destacado, Portal de pagos, billetera de
  Impulsos 24 h y webhook firmado/idempotente) con productos, precios, webhook y secretos reales cargados
  en el Worker. **Precios fijados el 31 dic 2026:** Solidario $5/$10/$25/$50 (sugerido $10), Destacado $79 e
  Impulsos 5/$19 y 10/$29; los precios anteriores quedaron archivados en Stripe. Incluye el embudo
  `/servicios/` (logo y página web). Pendientes de Fase 2: reseñas, favoritos con cuenta y recordatorio mensual SES.
- **Fase 3 (SuperAdmin, importación, crecimiento):** pendiente. Detalle y pendientes recomendados en
  [`docs/ESTADO.md`](docs/ESTADO.md).

## Entorno local (Windows)

Node 26 vive fuera del PATH de la shell; en cada terminal nueva:

```powershell
$env:Path = "C:\Users\luram\AppData\Local\hermes\tools\node-26.12.1-win32-x64;$env:Path"

npm install
npm run db:local          # aplica migrations/0001–0010 a la D1 local (.wrangler/)
npm run zips              # descarga GeoNames, genera .datos/zips.sql y lo carga (~40,977 ZIP)
npm run seed:local        # 25 fichas demo con teléfonos ficticios 555-01xx (SOLO local)
npm run dev -- --port 4326
```

Abre `http://localhost:4326`. Copia `.dev.vars.example` a `.dev.vars` (ignorado por git) para
trabajar con secretos reales en local. **En desarrollo, si `RESEND_API_KEY` está vacío, las APIs
devuelven `devCodigo` / `devEnlace` en la respuesta para poder probar el flujo; en producción nunca
se devuelven** (`import.meta.env.DEV`).

### Datos demo

`scripts/seed-local.mjs` crea al dueño `demo@latinoyp.com` y 25 fichas ficticias en 14 zonas
metropolitanas (90011, 77036, 75211, 78207, 60609, 33135, 85033, 30310, 11220, 19140, 92113, 79936,
93701…). Ciudad, estado, coordenadas y zona horaria se copian de `zips`. Los teléfonos usan la
serie `555-01xx` (reservada para ficción en EE. UU.). **Nunca cargar estos datos en producción.**

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev -- --port 4326` | Servidor local (Vite + Miniflare con D1 y R2 locales) |
| `npm run check` | `astro check` (TypeScript + Astro) |
| `npm run build` | Compila el Worker en `dist/` |
| `npm run deploy` | `astro build && wrangler deploy` |
| `npm run db:local` | Aplica migraciones a la D1 local |
| `npm run zips` | Importa ZIPs a D1 local (`node scripts/importar-zips.mjs --local`; `--remote` para producción) |
| `npm run seed:local` | Carga los datos demo en la D1 local |
| `npm run qa` | 246 pruebas HTTP contra el dev server local (rutas, geo, anti-spam, alta, fotos, productos/marcas, panel, oportunidades, cuenta, contraseña, compartir, OG/QR, enlace mágico, admin, Stripe, límites, tracker del hub, accesos, demanda sin bots) |
| `npm run qa:marca` | Guardia de marca + revisión de `dist/` (si existe) |
| `npm run verify:prod` | Verificación de producción tras cada push: GTM, `index, follow` en páginas públicas, Stripe activo, `noindex`/sin GTM en `/entrar`, redirección de rutas privadas, cabeceras de seguridad y `/api/dev/demo` 404 |
| `node scripts/qa-visual.mjs --capturas` | Revisión de desbordes a 320–1440 px en 21 pantallas con Chrome headless y capturas en `docs/capturas/` |
| `node scripts/generar-marca.mjs` | Regenera favicon, isotipos PNG y `og.png` con Chrome headless |

La QA local (`npm run qa`) incluye tres pruebas de que en localhost no se renderiza GTM/GA en portada,
panel del dueño ni `/entrar`.

> `qa` y `qa-visual` solo corren contra `localhost`. Para repetir `qa` muchas veces en la misma hora,
> limpia los límites locales: `npx wrangler d1 execute latinoyp_db --local --command "DELETE FROM limites;"`.

## Rutas

| Ruta | Qué es |
|---|---|
| `/` | Portada: “¿Qué necesitas hoy?” + lema, buscador con ejemplo “Ej. tacos, plomero…”, ubicación (por defecto **Houston, TX 77023**), chips, bloque **Negocios destacados** (tarjetas con logo o foto, «Pagan por aparecer aquí»), cercanos y CTA de dueños |
| `/buscar` | Resultados con `q`, `zip`, `radio` (10/25/50 mi), `espanol`, `veinticuatro`, `domicilio`, `cita`, `cat`, `pagina`; orden destacados vigentes → más recientes |
| `/categoria/[slug]` | Landings de las 5 categorías (`comida-antojitos`, `talleres-mecanica`, `construccion-handyman`, `servicios`, `tiendas`) con bloque **Negocios destacados** arriba de los resultados |
| `/categorias` | Índice de categorías con conteo |
| `/[slug]` | Ficha pública con URL corta: contacto directo (WhatsApp con link de ficha en el mensaje, llamar, SMS, Cómo llegar), fotos con lightbox, horario, «Productos y marcas» (opcional), bloque citable «Información del negocio», JSON-LD `LocalBusiness` + `knowsAbout`, OG por negocio, barra fija móvil, guardar/compartir. |
| `/og/[slug].png` · `/kit/[slug]/historia.png` · `/qr/[slug].svg` | Tarjeta Open Graph 1200×630, historia vertical 1080×1920 y QR descargable por negocio |
| `/admin` · `/admin/negocios` · `/admin/moderacion` · `/admin/usuarios` · `/admin/demanda` · `/admin/cuenta` | Administración general (solo rol admin o `ADMIN_EMAILS`): dashboard al pulsar el logo, negocios (con alta y edición propias), moderación de reportes, usuarios, demanda, **monetización** (MRR, cobros, impulsos, paquetes y solicitudes de servicios) y cuenta/contraseña del administrador. La cuenta admin no usa `/mi-negocio`: si cae ahí se redirige a `/admin` (y `/mi-negocio/cuenta` a `/admin/cuenta`); las APIs de dueño rechazan cuentas admin con 403 |
| `/admin/negocios/nuevo` · `/admin/negocios/[id]` | Alta y edición de fichas desde administración (la ficha queda a nombre de la cuenta admin; APIs `POST /api/admin/negocios` y `POST /api/admin/negocios/actualizar`) |
| `/crear-ficha` → `/crear-ficha/negocio` → `/crear-ficha/listo` | Alta en 3 pasos: código de 6 dígitos al correo → formulario → publicación inmediata + confirmación |
| `/entrar` · `/entrar/enlace` | Acceso en dos pasos: primero solo el correo; si no existe, lleva a `/crear-ficha/?correo=…&nueva=1` con el correo prefiltrado; si existe, muestra las 3 opciones (enlace mágico, código de 6 dígitos o contraseña si ya se definió) sin volver a pedir el correo. Conserva `next` (también dentro del enlace del correo) y, sin `next`, manda a administradores a `/admin` y a dueños a `/mi-negocio`; con sesión activa redirige al destino que corresponde |
| `/mi-negocio` · `/mi-negocio/oportunidades` · `/mi-negocio/nuevo` · `/mi-negocio/cuenta` · `/mi-negocio/[id]` | Panel de control con shell propio: listado horizontal con estadísticas, sello Impulsado y acciones (editar, ver ficha en URL corta, Boost funcional, pausar); oportunidades en pantalla propia; alta dentro del panel; cuenta y contraseña opcional; Boost con Solidario, Destacado e Impulsos (billetera, compra, aplicar a una o todas las fichas y portal de pagos) |
| `/favoritos` | Guardados en `localStorage` del dispositivo |
| `/para-negocios` · `/apoya` | Planes (ficha $0 / Destacado $79 / Impulsos 5/$19 y 10/$29 / Solidario $5–$50 sugerido $10) y transparencia del apoyo voluntario |
| `/servicios` | Embudo propio de servicios de logo y página web (logo $397, landing $897, combo $1,197, mantenimiento $29–$49/mes) con formulario `/api/servicios` |
| `/terminos` · `/aviso-de-privacidad` · `/politica-de-reembolsos` | Legales para EE. UU. (CCPA/CPRA, CAN-SPAM, cancelaciones) |
| `/sitemap.xml` · `/robots.txt` · `/api/salud` | SEO y salud |
| `/api/*` | Ver tabla siguiente |
| `/media/[...clave]` | Sirve imágenes desde R2 cuando `MEDIA_URL` está vacío (en producción usar dominio propio de R2) |

### APIs (Fase 1)

| Método y ruta | Qué hace |
|---|---|
| `GET /api/geo/zip?zip=` | Valida el ZIP contra `zips` → ciudad, estado, zona horaria |
| `GET /api/geo/cerca?lat=&lon=` | ZIP más cercano a la geolocalización del navegador (caja + haversine) |
| `POST /api/ubicacion` | Guarda `{zip}` o `{lat, lon}` en la cookie `lyp_ubi` (180 días) |
| `POST /api/entrar/identificar` | Paso 1 de `/entrar`: valida el correo (honeypot, trampa de tiempo y límites por IP/correo) y responde `existe:false` o `existe:true` + `tiene_password` para mostrar las opciones sin volver a pedir el correo |
| `POST /api/codigo` | Envía código de 6 dígitos (Resend). Propósitos: `alta`, `entrar`. Honeypot + trampa de tiempo + límites (20/h IP, 5/15 min correo) |
| `POST /api/verificar` | Verifica código (máx. 5 intentos), crea sesión; `siguiente` = `/crear-ficha/negocio` (alta) o `next` seguro / `/admin` para admin / `/mi-negocio` para dueño |
| `POST /api/entrar/enlace` | Envía enlace mágico (Resend) conservando `next` seguro en el enlace. Respuesta genérica; límites 15/h IP, 4/15 min correo |
| `POST /api/entrar/magia` | Consume el token (form POST desde botón; un solo uso) → sesión → `next` seguro / `/admin` (admin) / `/mi-negocio` (dueño) |
| `POST /api/entrar/password` | Acceso opcional con correo y contraseña (PBKDF2-SHA256) si la cuenta la definió; devuelve `siguiente` con la misma regla de `next`/rol; límite por IP y correo |
| `POST /api/cuenta` | Guarda nombre, correo, teléfono, dirección personal, género (hombre/mujer) y contraseña opcional del administrador |
| `POST /api/cuenta/password` | Cambia o quita solo la contraseña de la cuenta con sesión activa (PBKDF2-SHA256), sin exigir los datos personales del perfil |
| `POST /api/salir` | Cierra sesión |
| `POST /api/reportar` | Reporte público de una ficha (datos incorrectos, cerrado, spam, otro); anti-spam y límite por IP |
| `POST /api/servicios` | Solicitud de cotización de `/servicios/`: valida campos, honeypot, trampa de tiempo, límite 6/h por IP hasheada, filtro de pitch, envía correo interno con Resend (`reply_to` del visitante) y guarda lead + `form_submit` en el hub |
| `POST /api/admin/negocios` · `POST /api/admin/negocios/actualizar` | Alta y edición de fichas por administrador (gate `esAdminGeneral`, validación y bitácora); las fotos del alta admin se suben por `/api/negocios/fotos` porque la cuenta admin es la propietaria |
| `POST /api/admin/negocio` | Admin: pausar, reactivar, retirar, destacar 30 días o quitar Destacado |
| `POST /api/admin/moderacion` | Admin: resolver, descartar, reabrir, pausar o retirar la ficha desde un reporte |
| `GET /api/stripe/checkout` | Inicia Checkout de Stripe en **USD**: `plan=propina&monto=500\|1000\|2500\|5000`, `plan=destacado`, `plan=impulsos&pack=5\|10` (+ `negocio_id`). Crea/reutiliza cliente Stripe; sin sesión redirige a `/entrar?next=…`; `adaptive_pricing` desactivado |
| `POST /api/stripe/portal` | Abre el Portal de Clientes de Stripe (suscripciones, tarjetas, facturas) y vuelve al panel |
| `POST /api/stripe/webhook` | Webhook firmado de Stripe (cuerpo crudo + `stripe-signature`, tolerancia 5 min, idempotencia por `evt_…`): acredita impulsos, sincroniza suscripciones, pagos, reembolsos y disputas |
| `POST /api/impulsos/aplicar` | Aplica 1 impulso de 24 h a una ficha (`negocio_id`) o a todas las del usuario (`todos:true`), 1 crédito por ficha; extiende 24 h si ya está impulsada |
| `POST /api/negocios` | Crea ficha (sesión obligatoria; límites 6/h por IP y 8/h por usuario; publica al instante; envía bienvenida con enlace mágico) |
| `POST /api/negocios/actualizar` | Edita la ficha propia (nunca toca estado, slug, insignias ni destacado) |
| `POST /api/negocios/estado` | Pausa o reactiva (`activo` ↔ `pausado`; una rechazada no se auto-reactiva) |
| `POST /api/negocios/fotos` | Sube logo o foto (multipart; valida firma real, tipo y peso; R2) |
| `POST /api/negocios/fotos/eliminar` | Elimina logo o foto propia |
| `POST /api/metrica` | `sendBeacon`: suma clics de contacto por día (sin cookies) |
| `POST /api/track` | Colector first-party del panel interno: valida host/Origin/JSON, allowlist de eventos, rate limit 120/min y guarda en `HUB_DB.events` (`site_id = latinoyp`); siempre responde 204 |
| `GET /api/favoritos/resumen?slugs=` | Fichas activas para `/favoritos` |

## Correos: esquema híbrido (Resend + Amazon SES)

| Tipo | Proveedor | Remitente | Variables |
|---|---|---|---|
| Código de 6 dígitos, enlace mágico, bienvenida/confirmación de alta | **Resend** (`api.resend.com/emails`) | `LatinoYP <notificaciones@tuwebeconomica.com>` (`RESEND_FROM`) | `RESEND_API_KEY` (secreto) |
| Recordatorio mensual amable (Cron día 1, 15:00 UTC) — Fase 2 | **Amazon SES v2** `us-east-2` (SigV4 nativo con Web Crypto) | `LatinoYP <hola@latinoyp.com>` | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` (secretos), `SES_FROM_EMAIL`, `SES_FROM_NOMBRE`, `AWS_REGION` |

- Todo envío se registra en `envios` (`tipo`, `proveedor` = `resend` | `ses`, `estado`, `proveedor_id`, `detalle`).
- El recordatorio mensual es idempotente por `(negocio_id, periodo)` con el índice único parcial
  `idx_envios_recordatorio` y solo se envía a fichas activas que **no** son Solidario.
- Plantillas en `src/lib/correo.ts`; HTML siempre escapado con `escaparHtml`.
- Si Resend falla en producción, las APIs responden `502` con mensaje claro (no simulan éxito).

## ZIP Codes y distancias (sin APIs de pago)

- `scripts/importar-zips.mjs` descarga `https://download.geonames.org/export/zip/US.zip` (GeoNames,
  **CC BY 4.0**, atribuido en el aviso de privacidad), se queda con 50 estados + DC + PR, un registro
  por ZIP (el de mejor precisión), calcula la zona horaria IANA con `tz-lookup` y genera
  `.datos/zips.sql` en lotes. Resultado: **40,977 ZIP** (~2.6 MB de SQL).
- **Ubicación por defecto:** `UBICACION_POR_DEFECTO` en `src/lib/geo.ts` = **Houston, TX · 77023**
  (lat 29.7242, lon -95.3178, America/Chicago; espeja la fila de `zips`). Se usa cuando no hay cookie
  `lyp_ubi` ni GPS; la píldora muestra «En Houston, TX · Cambiar» y `/buscar` lo avisa. Cualquier ZIP
  de EE. UU. se puede buscar o capturar como dueño: el resto del país no está cerrado.
- **Distancia:** haversine en millas (radio 3958.7613 mi) en `src/lib/geo.ts`. El orden es:
  destacados vigentes primero → más recientes (`creado DESC`), siempre dentro del radio de 10 mi
  (ampliable a 25/50). Sin ubicación elegida se usa Houston, TX (77023).
- **Etiquetas:** `a menos de 0.1 mi`, `a 3.9 mi` (< 10), `a 12 mi` (≥ 10). Nunca kilómetros.
- **ZIP más cercano** (geolocalización): caja de ±0.6° (se amplía si no hay resultados) y haversine.
- Sin resultados dentro del radio se muestra el estado vacío con opciones de ampliar radio o invitar;
  **no hay fallback nacional**.
- **Demanda (`busquedas_sin_resultado`):** solo se registran búsquedas de texto sin resultados hechas por
  personas (`esBusquedaHumana()` en `src/lib/negocios.ts`: User-Agent de navegador, sin tokens de
  bots/crawlers/HTTP y sin plantillas como `{search_term_string}`). Los enlaces de «Búsquedas rápidas»
  del menú móvil se crean con JS al abrir el menú (con `rel="nofollow"`) para que los crawlers no los
  rastreen. Los clics en filtros sin texto `q` no entran a esta tabla.
- **“Abierto ahora / Cerrado”** se calcula con `horario` (JSON por día, soporta cruzar medianoche) y
  la zona horaria IANA del ZIP en `src/lib/horario.ts`. “Abierto 24/7” es una bandera del negocio.

## Productos y marcas (descubrimiento)

- Campo opcional del alta/edición (`id="f-productos"`, `name="productos"`): texto separado por comas o líneas, hasta **25 términos de 2–40 caracteres**, sin enlaces; se deduplica sin distinguir mayúsculas ni acentos y se conserva el formato original (ej. `insulina, glucómetro, Truper`).
- Se guarda como JSON en `negocios.productos` y se indexa en `negocios_fts` (búsqueda sin acentos y con prefijo); buscar `glucometro` o `insulina` encuentra la ficha aunque el producto no esté en la descripción. Ideal para farmacias, ferreterías, tiendas y negocios con muchas marcas.
- En la ficha se muestra «Productos y marcas» (primeros 8 chips + plegable «+N productos y marcas»), se añade `knowsAbout` al JSON-LD y se incluye en el bloque citable «Información del negocio» al pie.
- Suma **3 puntos** a la calidad de la ficha (no es obligatorio para publicar). Pruebas en `npm run qa`: campo visible, límites (enlaces, longitud, más de 25), deduplicación, ficha, bloque citable, JSON-LD, búsqueda con y sin acento y calidad.

## Seguridad y anti-spam

- Honeypot (`empresa`) + trampa de tiempo (≥ 3 s, sello `ts`) en formularios; descarte silencioso
  con `200 {ok:true}` sin enviar ni guardar. Los honeypots van `readonly` y el JS de los formularios no
  los reenvía (evita que el autollenado del navegador dispare el descarte silencioso); los clientes de
  acceso exigen un `siguiente` válido antes de navegar y nunca caen a `/mi-negocio` por defecto.
- Límites por IP y por correo con hash HMAC (`APP_SECRET`), tabla `limites` (ventana deslizante).
- Validación de servidor en todos los campos (`src/lib/negocios.ts → validarNegocio`); sin enlaces en
  descripción, «Quiénes somos» ni productos/marcas (hasta 25 términos de 2–40 caracteres, sin duplicados); URLs normalizadas y restringidas a `http(s)`.
- Imágenes: el navegador convierte a WebP (`src/scripts/imagenes.ts`); el Worker valida MIME, firma
  real (RIFF/WEBP, JPEG, PNG), peso (logo ≤ 1.5 MB, foto ≤ 3.5 MB) y máximo 4 fotos.
- Compartidos: clic en compartir (nativo, copiar o WhatsApp) suma en `negocio_metricas.compartidos`; el kit del panel muestra el total de 30 días. El mensaje de contacto por WhatsApp incluye el nombre del negocio y el enlace corto de su ficha.
- Sesiones: cookie `lyp_sesion` `HttpOnly; Secure; SameSite=Lax`, token de 32 bytes guardado como SHA-256.
- Contraseña opcional del administrador: PBKDF2-SHA256 (100,000 iteraciones, sal aleatoria) en `usuarios.password_hash`; nunca se guarda en claro.
- Fotos: claves `negocios/<id>/…`; solo el dueño puede subir o borrar lo de su ficha.
- Cabeceras de seguridad en `src/middleware.ts`; `www` → apex 301.
- `/api/salud` no expone tablas ni conteos.

## Medición (Google Tag Manager)

`PUBLIC_GTM_ID` vive en `wrangler.jsonc` y está configurado con **`GTM-P443GR8Z`**.
Como respaldo si esa variable del Worker faltara, `src/data/siteConfig.ts` (`MEDICION.gtmId`) guarda el mismo ID y los layouts lo usan cuando `PUBLIC_GTM_ID` es `undefined` (`??`); nunca se hardcodea en componentes.
La indexación de páginas públicas no depende de variables de build: el valor por defecto es `index, follow` y solo las rutas privadas declaran `noindex` explícito.
`src/components/Medicion.astro` define `window.dataLayer` y `window.lypEvento`, y carga
`gtm.js` **diferido** tras la primera interacción (o a los 3.5 s), en páginas públicas y en el panel
del dueño (no en `/admin`). **Solo se carga en el build de producción y cuando el hostname es
`latinoyp.com` o `*.latinoyp.com`** (`medicionActiva()` en `src/data/siteConfig.ts`): en local,
previews y `*.workers.dev` el HTML no incluye `googletagmanager`, `gtm.js` ni `GTM-P443GR8Z`, para
que las pruebas y la QA visual no envíen visitas ni eventos de prueba a GA4/Ads (lección de
enautobus, 28 dic 2026). **Nunca se carga GTM y gtag a la vez**: si `PUBLIC_GTM_ID` está vacío,
`PUBLIC_GA4_ID` / `PUBLIC_ADS_ID` siguen funcionando como respaldo con `gtag.js` (también sujeto a
la misma regla de producción + dominio público).

Cada evento se empuja a `dataLayer` como `{ event: '<nombre>', pagina, ...parametros }`:

| Evento (`event`) | Parámetros | Se dispara en |
|---|---|---|
| `whatsapp_click` | `origen`, `servicio`, `negocio` | clic en cualquier enlace `data-wa` (ficha, panel, header, flotante) |
| `tel_click` / `sms_click` / `maps_click` / `email_click` | `origen`, `servicio`, `negocio` | clic en `data-tel` / `data-sms` / `data-maps` / `data-email` |
| `form_submit` | `formulario` (`alta` o `editar_ficha`), `ok: true` | solo con respuesta real `ok: true` del servidor |
| `verificacion_correo` | `proposito: 'alta'` | código de 6 dígitos verificado en el alta |
| `favorito_guardado` | `negocio` | guardar una ficha en favoritos |
| `ubicacion_aplicada` | `origen`, `zip` | aplicar una ubicación en el modal |
| `checkout_iniciado` | `plan` (`solidario`, `destacado`, `impulsos_5`, `impulsos_10`), `negocio` | clic en un botón `data-checkout-iniciado` |

En GTM Dashboards → variables: crear Data Layer Variables `pagina`, `origen`, `servicio`, `negocio`,
`formulario`, `plan`, `zip`, `proposito`; usar la variable integrada `{{Event}}` para el nombre del
evento. La propiedad GA4 **`G-9DCHJQ383N`** ya está conectada dentro de `GTM-P443GR8Z` y se verificó
en producción el envío de `page_view`. Para medir **clics en la donación Solidario**, crear en GTM:
variable `plan` (Data Layer Variable v2 → `plan`), trigger *Custom Event* `checkout_iniciado` con
condición `plan` igual a `solidario`, y una etiqueta **GA4 Event** con Measurement ID
`G-9DCHJQ383N`, nombre de evento `donacion_click` (o `checkout_iniciado`) y parámetros `plan`,
`negocio` y `pagina`. El sitio ya empuja `checkout_iniciado` con `plan=solidario` al hacer clic en
Solidario desde `/apoya`, `/para-negocios`, el panel y la pantalla de ficha publicada. Para Google Ads,
crear las etiquetas de conversión con los eventos clave (`whatsapp_click`, `form_submit`,
`checkout_iniciado`/`donacion_click`). El contenedor por sí solo no mide eventos personalizados hasta
crear esas etiquetas. Al activar la medición se actualizó el aviso de privacidad (cookies `_ga`,
`_ga_*`, `_gcl_au`).

### Medición propia del panel interno (hub)

- Binding `HUB_DB` → D1 `tuwebeconomica_admin` (compartida con el panel interno de Tu Web Económica; `site_id = latinoyp`).
- `src/components/HubTracker.astro` se incluye en `Base.astro` (nunca en `/admin*`, `/mi-negocio*`, `/entrar*` ni en los pasos privados `/crear-ficha/negocio` y `/crear-ficha/listo`) y envía a `POST /api/track` (`src/pages/api/track.ts`): `page_view`, `whatsapp_click`, `tel_click`, `sms_click`, `maps_click`, `email_click`, `search` (sin texto buscado ni ZIP) y `form_start` (primer foco en el alta). Usa `twe_vid` en localStorage y `twe_sid` en sessionStorage; no usa cookies; respeta Do Not Track y no se ejecuta con `navigator.webdriver`.
- `/api/track` valida host (`latinoyp.com`, `www.latinoyp.com`, `localhost`, `127.0.0.1`), `Origin` same-host, `Content-Type` JSON, allowlist de eventos y límite de 120/min por IP hasheada en `rate_limits` del hub; responde siempre 204.
- El alta de negocio confirmada (`POST /api/negocios`) guarda además un lead en `leads` (`source = 'alta-negocio'`) y un evento `form_submit` en `events` solo cuando la ficha ya se insertó en D1 local; un fallo de `HUB_DB` nunca bloquea el alta. No se registran intentos fallidos ni spam. Las métricas internas (`negocio_metricas`, `busquedas_sin_resultado`) y GTM/GA4 siguen intactas.

## Variables y secretos

**Secretos** (con `npx wrangler secret put NOMBRE`, o en `.dev.vars` para local; nunca en git):

| Secreto | Uso |
|---|---|
| `APP_SECRET` | Firma códigos, tokens de enlace mágico y hashes de IP (32+ bytes aleatorios) |
| `RESEND_API_KEY` | Correo transaccional inmediato (Fase 1) |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Recordatorio mensual por SES v2 (Fase 2). Usuario IAM con solo `ses:SendEmail` en `us-east-2` |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Stripe Fase 2 en **modo LIVE** (sin `STRIPE_SECRET_KEY` el sitio oculta los botones de cobro) |

**Variables** (`wrangler.jsonc`, `keep_vars: true`): `SITE_URL`, `RESEND_FROM`, `CONTACT_EMAIL`
(`soporte@latinoyp.com`), `ADMIN_EMAILS` (`applogmx@gmail.com`; separar con coma para agregar más
correos que obtienen rol `admin`), `SES_FROM_EMAIL`, `SES_FROM_NOMBRE`, `AWS_REGION`, `MEDIA_URL`
(vacío: las imágenes se sirven por `/media/…`; opcional `https://media.latinoyp.com`), `PUBLIC_GTM_ID`
(`GTM-P443GR8Z`), `PUBLIC_GA4_ID` y `PUBLIC_ADS_ID` (vacías: respaldo si algún día se quita GTM),
`STRIPE_PRICE_SOLIDARIO_5`, `STRIPE_PRICE_SOLIDARIO_10`, `STRIPE_PRICE_SOLIDARIO_25`,
`STRIPE_PRICE_SOLIDARIO_50`, `STRIPE_PRICE_DESTACADO`, `STRIPE_PRICE_IMPULSOS_5`,
`STRIPE_PRICE_IMPULSOS_10` (price IDs **live** en USD). En local, `.dev.vars` puede sobrescribirlos con los de prueba.

## Despliegue en Cloudflare Workers

Ya ejecutado el 22–23 de diciembre de 2026: D1 `latinoyp_db` creada y migrada, 40,977 ZIP cargados en
remoto, R2 `latinoyp-publico` creado, secretos cargados (`APP_SECRET`, `RESEND_API_KEY`,
`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`) y `npm run deploy` con las rutas `latinoyp.com` y
`www.latinoyp.com` (esta última redirige al apex por middleware). Para redeploy: `npm run deploy`.

```powershell
# Referencia de provisión (ya hecha; no repetir salvo recrear el Worker)
npx wrangler login
npx wrangler d1 create latinoyp_db            # database_id -> wrangler.jsonc
npx wrangler r2 bucket create latinoyp-publico
npx wrangler d1 migrations apply latinoyp_db --remote
node scripts/importar-zips.mjs --remote       # 40,977 ZIP a producción
npx wrangler secret put APP_SECRET
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put AWS_ACCESS_KEY_ID
npx wrangler secret put AWS_SECRET_ACCESS_KEY
npm run deploy
```

Prueba real de lanzamiento (23 dic 2026): código por Resend `delivered`, verificación, ficha de prueba
publicada en Houston con logo en R2, bienvenida con enlace mágico funcional y limpieza total de los
datos de prueba. Detalle en [`docs/ESTADO.md`](docs/ESTADO.md).

## Estructura

```
migrations/          0001_esquema.sql · 0002_semilla_categorias.sql · 0003_hibrido.sql · 0004_oportunidades.sql · 0005_cuenta_admin.sql · 0006_compartidos.sql · 0007_admin_moderacion.sql · 0008_stripe_impulsos.sql · 0009_stripe_idempotencia.sql · 0010_productos.sql
scripts/             importar-zips.mjs · seed-local.mjs · qa.mjs · qa-marca.mjs · qa-visual.mjs · generar-marca.mjs
src/data/            siteConfig.ts (marca, lema, planes)
src/lib/             tipos · entorno · seguridad · http · sesion · geo · horario · formato · limites · antispam ·
                     busqueda · negocios · calidad · og · resend · ses · correo · media · consulta · admin · redireccion · stripe · impulsos · suscripciones
src/scripts/         imagenes.ts (WebP en el navegador, fetch JSON, sello de tiempo, eventos)
src/components/      Header · Footer · ModalUbicacion · Medicion · Icono · Chips · TarjetaNegocio ·
                     TarjetaPropina · FormularioNegocio · GestorFotos · PanelNegocio
src/layouts/         Base.astro (sitio público) · BasePanel.astro (panel del dueño) · BaseAdmin.astro (admin general)
src/pages/           públicas, crear-ficha/, entrar/, mi-negocio/, admin/, api/, media/, sitemap.xml.ts, robots.txt.ts, 404
src/styles/          global.css (base y componentes) · hibrido.css (identidad vigente y panel)
docs/                ESTADO.md · capturas/ (QA visual)
DESIGN.md · PRODUCT.md   Sistema visual y verdad de producto vigentes
```

## Créditos y licencias

- Datos de códigos postales: **GeoNames** (https://www.geonames.org/), licencia CC BY 4.0.
- Tipografías **Figtree** y **Bricolage Grotesque**, SIL Open Font License 1.1; autoalojadas en `public/fuentes/`.
- Iconos y marca: set propio de trazos SVG + isotipo pin generado por `scripts/generar-marca.mjs` (paleta crema/espresso/magenta).
- Documentación interna de la fábrica de sitios web de Tu Web Económica (no se muestra crédito de agencia en el sitio: la marca visible es solo LatinoYP / LatinoYP.com).

