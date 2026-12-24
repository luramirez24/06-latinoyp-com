# LatinoYP.com Â· `06-latinoyp-com`

**De latinos para latinos en EE. UU.**

Directorio de negocios latinos en Estados Unidos: 100% en espaÃ±ol (`es-US`), bÃºsqueda por
**ZIP Code** y geolocalizaciÃ³n del navegador, distancias en **millas (`mi`)** y contacto directo
por **WhatsApp, llamada o SMS** sin registro. DirecciÃ³n visual hÃ­brida **crema + espresso + magenta**
(Figtree + Bricolage Grotesque en la marca), adaptada por completo a EE. UU. (USD, ZIP, estados, zona
horaria, tÃ©rminos legales).

- **Sitio en producciÃ³n:** https://latinoyp.com (Worker `latinoyp-com`; `www.latinoyp.com` â†’ 301 al apex).
- **Enfoque inicial:** sin cookie de ubicaciÃ³n ni GPS, la ubicaciÃ³n por defecto es **Houston, TX
  (ZIP 77023, East End)**; los 40,977 ZIP siguen activos para buscar y registrarse en todo EE. UU.
- **Entidad operadora:** LatinoYP.com Â· **Contacto oficial:** soporte@latinoyp.com Â· **Admin:** `ADMIN_EMAILS` (`applogmx@gmail.com`).

> **Regla de marca:** usar exclusivamente **LatinoYP** o **LatinoYP.com**. EstÃ¡ prohibida la frase
> de marca ajena que se excluyÃ³ del proyecto; `npm run qa:marca` falla si aparece en `src/`,
> `public/`, `migrations/`, `scripts/` o `dist/` (la regla se construye por partes en el script para
> no escribirla literalmente).

## Stack

| Pieza | Valor |
|---|---|
| Framework | Astro **7.4.14** SSR (`output: 'server'`) + `@astrojs/cloudflare` **14.4.10** |
| Runtime | Cloudflare Workers `latinoyp-com` (deploy con `npm run deploy` â†’ `astro build && wrangler deploy`) |
| Base de datos | Cloudflare D1 `latinoyp_db` (binding `LATINOYP_DB`), migraciones en `migrations/` |
| ImÃ¡genes | Cloudflare R2 `latinoyp-publico` (binding `MEDIA_R2`); en local se sirven por `/media/â€¦` |
| Correo inmediato | **Resend** Â· `LatinoYP <notificaciones@tuwebeconomica.com>` Â· cÃ³digo de 6 dÃ­gitos, enlace mÃ¡gico y bienvenida |
| Recordatorio mensual | **Amazon SES v2** (`us-east-2`) Â· `LatinoYP <hola@latinoyp.com>` Â· solo el Cron del dÃ­a 1 (Fase 2) |
| Cobros | **Stripe** (Fase 2): propina mensual de monto libre (`customer_chosen_price`, mÃ­n. $3 USD, sugerido $5) y Destacados $29 USD/mes |
| TipografÃ­a | `Figtree` (texto y titulares) + `Bricolage Grotesque` (solo la marca LatinoYP.com), autoalojadas en `public/fuentes/` (OFL) |
| ZIPs | GeoNames (CC BY 4.0) + `tz-lookup` en script de importaciÃ³n; sin APIs de pago |

## Estado

- **Fase 0 (andamiaje, esquema D1, ZIPs, QA de marca):** completa.
- **Fase 1 (MVP pÃºblico + alta de fichas + panel del dueÃ±o):** completa, **en producciÃ³n** en
  https://latinoyp.com (`astro check` 0/0/0, build limpio, **122 pruebas HTTP** en local, 21 pantallas Ã—
  7 anchos sin desbordes; prueba real de lanzamiento con Resend, R2 y enlace mÃ¡gico superada y datos de
  prueba limpiados). Incluye panel de control con shell propio, oportunidades, Mi cuenta con contraseÃ±a
  opcional y calidad de ficha.
- **Infraestructura Cloudflare:** D1 `latinoyp_db` con migraciones 0001â€“0005 y **40,977 ZIP en remoto**
  (0 negocios reales, 5 categorÃ­as, 1 admin `applogmx@gmail.com`); R2 `latinoyp-publico`; Worker
  `latinoyp-com` con rutas `latinoyp.com` y `www.latinoyp.com`; secretos `APP_SECRET`,
  `RESEND_API_KEY`, `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY` cargados. Cloudflareâ€“Git despliega
  automÃ¡ticamente desde `main`.
- **Fase 2 (Stripe, reseÃ±as, favoritos con cuenta, recordatorio mensual):** pendiente.
- **Fase 3 (SuperAdmin, importaciÃ³n, crecimiento):** pendiente. Detalle y pendientes recomendados en
  [`docs/ESTADO.md`](docs/ESTADO.md).

## Entorno local (Windows)

Node 26 vive fuera del PATH de la shell; en cada terminal nueva:

```powershell
$env:Path = "C:\Users\luram\AppData\Local\hermes\tools\node-26.12.1-win32-x64;$env:Path"

npm install
npm run db:local          # aplica migrations/0001â€“0005 a la D1 local (.wrangler/)
npm run zips              # descarga GeoNames, genera .datos/zips.sql y lo carga (~40,977 ZIP)
npm run seed:local        # 25 fichas demo con telÃ©fonos ficticios 555-01xx (SOLO local)
npm run dev -- --port 4326
```

Abre `http://localhost:4326`. Copia `.dev.vars.example` a `.dev.vars` (ignorado por git) para
trabajar con secretos reales en local. **En desarrollo, si `RESEND_API_KEY` estÃ¡ vacÃ­o, las APIs
devuelven `devCodigo` / `devEnlace` en la respuesta para poder probar el flujo; en producciÃ³n nunca
se devuelven** (`import.meta.env.DEV`).

### Datos demo

`scripts/seed-local.mjs` crea al dueÃ±o `demo@latinoyp.com` y 25 fichas ficticias en 14 zonas
metropolitanas (90011, 77036, 75211, 78207, 60609, 33135, 85033, 30310, 11220, 19140, 92113, 79936,
93701â€¦). Ciudad, estado, coordenadas y zona horaria se copian de `zips`. Los telÃ©fonos usan la
serie `555-01xx` (reservada para ficciÃ³n en EE. UU.). **Nunca cargar estos datos en producciÃ³n.**

## Comandos

| Comando | QuÃ© hace |
|---|---|
| `npm run dev -- --port 4326` | Servidor local (Vite + Miniflare con D1 y R2 locales) |
| `npm run check` | `astro check` (TypeScript + Astro) |
| `npm run build` | Compila el Worker en `dist/` |
| `npm run deploy` | `astro build && wrangler deploy` |
| `npm run db:local` | Aplica migraciones a la D1 local |
| `npm run zips` | Importa ZIPs a D1 local (`node scripts/importar-zips.mjs --local`; `--remote` para producciÃ³n) |
| `npm run seed:local` | Carga los datos demo en la D1 local |
| `npm run qa` | 122 pruebas HTTP contra el dev server local (rutas, geo, anti-spam, alta, fotos, panel, oportunidades, cuenta, contraseÃ±a, enlace mÃ¡gico, lÃ­mites) |
| `npm run qa:marca` | Guardia de marca + revisiÃ³n de `dist/` (si existe) |
| `node scripts/qa-visual.mjs --capturas` | RevisiÃ³n de desbordes a 320â€“1440 px en 21 pantallas con Chrome headless y capturas en `docs/capturas/` |
| `node scripts/generar-marca.mjs` | Regenera favicon, isotipos PNG y `og.png` con Chrome headless |

> `qa` y `qa-visual` solo corren contra `localhost`. Para repetir `qa` muchas veces en la misma hora,
> limpia los lÃ­mites locales: `npx wrangler d1 execute latinoyp_db --local --command "DELETE FROM limites;"`.

## Rutas

| Ruta | QuÃ© es |
|---|---|
| `/` | Portada: â€œÂ¿QuÃ© necesitas hoy?â€ + lema, buscador con ejemplo â€œEj. Plomero, tacos, mecÃ¡nico en Houstonâ€¦â€, ubicaciÃ³n (por defecto **En Houston, TX Â· Cambiar**), chips, Destacados (pagan por aparecer), cercanos y CTA de dueÃ±os |
| `/buscar` | Resultados con `q`, `zip`, `radio` (10/25/50 mi), `espanol`, `veinticuatro`, `domicilio`, `cita`, `cat`, `pagina`; orden destacados vigentes â†’ mÃ¡s recientes |
| `/categoria/[slug]` | Landings de las 5 categorÃ­as: `comida-antojitos`, `talleres-mecanica`, `construccion-handyman`, `servicios`, `tiendas` |
| `/categorias` | Ãndice de categorÃ­as con conteo |
| `/negocio/[slug]` | Ficha: contacto directo (WhatsApp, llamar, SMS, CÃ³mo llegar), fotos con lightbox, horario, JSON-LD `LocalBusiness`, barra fija mÃ³vil, guardar/compartir |
| `/crear-ficha` â†’ `/crear-ficha/negocio` â†’ `/crear-ficha/listo` | Alta en 3 pasos: cÃ³digo de 6 dÃ­gitos al correo â†’ formulario â†’ publicaciÃ³n inmediata + confirmaciÃ³n |
| `/entrar` Â· `/entrar/enlace` | Acceso por enlace mÃ¡gico (30 min, un solo uso), cÃ³digo de 6 dÃ­gitos o correo + contraseÃ±a si se definiÃ³ en Mi cuenta |
| `/mi-negocio` Â· `/mi-negocio/oportunidades` Â· `/mi-negocio/nuevo` Â· `/mi-negocio/cuenta` Â· `/mi-negocio/[id]` | Panel de control con shell propio: listado horizontal con estadÃ­sticas y acciones (editar, ver ficha, boost, pausar); oportunidades en pantalla propia con CTA; alta dentro del panel; datos del administrador y contraseÃ±a opcional; ediciÃ³n simple + boost |
| `/favoritos` | Guardados en `localStorage` del dispositivo |
| `/para-negocios` Â· `/apoya` | Planes ($0 / Solidario desde $3 / Destacados $29) y transparencia del apoyo voluntario |
| `/terminos` Â· `/aviso-de-privacidad` Â· `/politica-de-reembolsos` | Legales para EE. UU. (CCPA/CPRA, CAN-SPAM, cancelaciones) |
| `/sitemap.xml` Â· `/robots.txt` Â· `/api/salud` | SEO y salud |
| `/api/*` | Ver tabla siguiente |
| `/media/[...clave]` | Sirve imÃ¡genes desde R2 cuando `MEDIA_URL` estÃ¡ vacÃ­o (en producciÃ³n usar dominio propio de R2) |

### APIs (Fase 1)

| MÃ©todo y ruta | QuÃ© hace |
|---|---|
| `GET /api/geo/zip?zip=` | Valida el ZIP contra `zips` â†’ ciudad, estado, zona horaria |
| `GET /api/geo/cerca?lat=&lon=` | ZIP mÃ¡s cercano a la geolocalizaciÃ³n del navegador (caja + haversine) |
| `POST /api/ubicacion` | Guarda `{zip}` o `{lat, lon}` en la cookie `lyp_ubi` (180 dÃ­as) |
| `POST /api/codigo` | EnvÃ­a cÃ³digo de 6 dÃ­gitos (Resend). PropÃ³sitos: `alta`, `entrar`. Honeypot + trampa de tiempo + lÃ­mites (20/h IP, 5/15 min correo) |
| `POST /api/verificar` | Verifica cÃ³digo (mÃ¡x. 5 intentos), crea sesiÃ³n; `siguiente` = `/crear-ficha/negocio` o `/mi-negocio` |
| `POST /api/entrar/enlace` | EnvÃ­a enlace mÃ¡gico (Resend). Respuesta genÃ©rica; lÃ­mites 15/h IP, 4/15 min correo |
| `POST /api/entrar/magia` | Consume el token (form POST desde botÃ³n; un solo uso) â†’ sesiÃ³n â†’ `/mi-negocio` |
| `POST /api/entrar/password` | Acceso opcional con correo y contraseÃ±a (PBKDF2-SHA256) si la cuenta la definiÃ³; lÃ­mite por IP y correo |
| `POST /api/cuenta` | Guarda nombre, correo, telÃ©fono, direcciÃ³n personal, gÃ©nero (hombre/mujer) y contraseÃ±a opcional del administrador |
| `POST /api/salir` | Cierra sesiÃ³n |
| `POST /api/negocios` | Crea ficha (sesiÃ³n obligatoria; lÃ­mites 6/h por IP y 8/h por usuario; publica al instante; envÃ­a bienvenida con enlace mÃ¡gico) |
| `POST /api/negocios/actualizar` | Edita la ficha propia (nunca toca estado, slug, insignias ni destacado) |
| `POST /api/negocios/estado` | Pausa o reactiva (`activo` â†” `pausado`; una rechazada no se auto-reactiva) |
| `POST /api/negocios/fotos` | Sube logo o foto (multipart; valida firma real, tipo y peso; R2) |
| `POST /api/negocios/fotos/eliminar` | Elimina logo o foto propia |
| `POST /api/metrica` | `sendBeacon`: suma clics de contacto por dÃ­a (sin cookies) |
| `GET /api/favoritos/resumen?slugs=` | Fichas activas para `/favoritos` |

## Correos: esquema hÃ­brido (Resend + Amazon SES)

| Tipo | Proveedor | Remitente | Variables |
|---|---|---|---|
| CÃ³digo de 6 dÃ­gitos, enlace mÃ¡gico, bienvenida/confirmaciÃ³n de alta | **Resend** (`api.resend.com/emails`) | `LatinoYP <notificaciones@tuwebeconomica.com>` (`RESEND_FROM`) | `RESEND_API_KEY` (secreto) |
| Recordatorio mensual amable (Cron dÃ­a 1, 15:00 UTC) â€” Fase 2 | **Amazon SES v2** `us-east-2` (SigV4 nativo con Web Crypto) | `LatinoYP <hola@latinoyp.com>` | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` (secretos), `SES_FROM_EMAIL`, `SES_FROM_NOMBRE`, `AWS_REGION` |

- Todo envÃ­o se registra en `envios` (`tipo`, `proveedor` = `resend` | `ses`, `estado`, `proveedor_id`, `detalle`).
- El recordatorio mensual es idempotente por `(negocio_id, periodo)` con el Ã­ndice Ãºnico parcial
  `idx_envios_recordatorio` y solo se envÃ­a a fichas activas que **no** son Solidario.
- Plantillas en `src/lib/correo.ts`; HTML siempre escapado con `escaparHtml`.
- Si Resend falla en producciÃ³n, las APIs responden `502` con mensaje claro (no simulan Ã©xito).

## ZIP Codes y distancias (sin APIs de pago)

- `scripts/importar-zips.mjs` descarga `https://download.geonames.org/export/zip/US.zip` (GeoNames,
  **CC BY 4.0**, atribuido en el aviso de privacidad), se queda con 50 estados + DC + PR, un registro
  por ZIP (el de mejor precisiÃ³n), calcula la zona horaria IANA con `tz-lookup` y genera
  `.datos/zips.sql` en lotes. Resultado: **40,977 ZIP** (~2.6 MB de SQL).
- **UbicaciÃ³n por defecto:** `UBICACION_POR_DEFECTO` en `src/lib/geo.ts` = **Houston, TX Â· 77023**
  (lat 29.7242, lon -95.3178, America/Chicago; espeja la fila de `zips`). Se usa cuando no hay cookie
  `lyp_ubi` ni GPS; la pÃ­ldora muestra Â«En Houston, TX Â· CambiarÂ» y `/buscar` lo avisa. Cualquier ZIP
  de EE. UU. se puede buscar o capturar como dueÃ±o: el resto del paÃ­s no estÃ¡ cerrado.
- **Distancia:** haversine en millas (radio 3958.7613 mi) en `src/lib/geo.ts`. El orden es:
  destacados vigentes primero â†’ mÃ¡s recientes (`creado DESC`), siempre dentro del radio de 10 mi
  (ampliable a 25/50). Sin ubicaciÃ³n elegida se usa Houston, TX (77023).
- **Etiquetas:** `a menos de 0.1 mi`, `a 3.9 mi` (< 10), `a 12 mi` (â‰¥ 10). Nunca kilÃ³metros.
- **ZIP mÃ¡s cercano** (geolocalizaciÃ³n): caja de Â±0.6Â° (se amplÃ­a si no hay resultados) y haversine.
- Sin resultados dentro del radio se muestra el estado vacÃ­o con opciones de ampliar radio o invitar;
  **no hay fallback nacional**.
- **â€œAbierto ahora / Cerradoâ€** se calcula con `horario` (JSON por dÃ­a, soporta cruzar medianoche) y
  la zona horaria IANA del ZIP en `src/lib/horario.ts`. â€œAbierto 24/7â€ es una bandera del negocio.

## Seguridad y anti-spam

- Honeypot (`empresa`) + trampa de tiempo (â‰¥ 3 s, sello `ts`) en formularios; descarte silencioso
  con `200 {ok:true}` sin enviar ni guardar.
- LÃ­mites por IP y por correo con hash HMAC (`APP_SECRET`), tabla `limites` (ventana deslizante).
- ValidaciÃ³n de servidor en todos los campos (`src/lib/negocios.ts â†’ validarNegocio`); sin enlaces en
  descripciÃ³n ni en Â«QuiÃ©nes somosÂ»; URLs normalizadas y restringidas a `http(s)`.
- ImÃ¡genes: el navegador convierte a WebP (`src/scripts/imagenes.ts`); el Worker valida MIME, firma
  real (RIFF/WEBP, JPEG, PNG), peso (logo â‰¤ 1.5 MB, foto â‰¤ 3.5 MB) y mÃ¡ximo 4 fotos.
- Sesiones: cookie `lyp_sesion` `HttpOnly; Secure; SameSite=Lax`, token de 32 bytes guardado como SHA-256.
- ContraseÃ±a opcional del administrador: PBKDF2-SHA256 (100,000 iteraciones, sal aleatoria) en `usuarios.password_hash`; nunca se guarda en claro.
- Fotos: claves `negocios/<id>/â€¦`; solo el dueÃ±o puede subir o borrar lo de su ficha.
- Cabeceras de seguridad en `src/middleware.ts`; `www` â†’ apex 301.
- `/api/salud` no expone tablas ni conteos.

## MediciÃ³n (opcional, sin cookies por defecto)

`PUBLIC_GA4_ID` y `PUBLIC_ADS_ID` viven en `wrangler.jsonc` (vacÃ­as por defecto). Si estÃ¡n vacÃ­as no
se carga ningÃºn script. Si se llenan, `src/components/Medicion.astro` carga `gtag.js` diferido tras
la primera interacciÃ³n y dispara: `whatsapp_click` (`origen`, `servicio`, `negocio`), `sms_click`,
`tel_click`, `maps_click`, `email_click`, `form_submit` (solo con `ok: true` real del servidor),
`verificacion_correo`, `favorito_guardado`, `ubicacion_aplicada`. Nunca GTM y gtag a la vez.
Al activarla, actualizar el aviso de privacidad (ya contempla la secciÃ³n de analÃ­tica).

## Variables y secretos

**Secretos** (con `npx wrangler secret put NOMBRE`, o en `.dev.vars` para local; nunca en git):

| Secreto | Uso |
|---|---|
| `APP_SECRET` | Firma cÃ³digos, tokens de enlace mÃ¡gico y hashes de IP (32+ bytes aleatorios) |
| `RESEND_API_KEY` | Correo transaccional inmediato (Fase 1) |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Recordatorio mensual por SES v2 (Fase 2). Usuario IAM con solo `ses:SendEmail` en `us-east-2` |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Fase 2 (sin `STRIPE_SECRET_KEY` el sitio oculta los botones de cobro) |

**Variables** (`wrangler.jsonc`, `keep_vars: true`): `SITE_URL`, `RESEND_FROM`, `CONTACT_EMAIL`
(`soporte@latinoyp.com`), `ADMIN_EMAILS` (`applogmx@gmail.com`; separar con coma para agregar mÃ¡s
correos que obtienen rol `admin`), `SES_FROM_EMAIL`, `SES_FROM_NOMBRE`, `AWS_REGION`, `MEDIA_URL`
(vacÃ­o: las imÃ¡genes se sirven por `/media/â€¦`; opcional `https://media.latinoyp.com`), `PUBLIC_GA4_ID`,
`PUBLIC_ADS_ID`.

## Despliegue en Cloudflare Workers

Ya ejecutado el 22â€“23 de diciembre de 2026: D1 `latinoyp_db` creada y migrada, 40,977 ZIP cargados en
remoto, R2 `latinoyp-publico` creado, secretos cargados (`APP_SECRET`, `RESEND_API_KEY`,
`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`) y `npm run deploy` con las rutas `latinoyp.com` y
`www.latinoyp.com` (esta Ãºltima redirige al apex por middleware). Para redeploy: `npm run deploy`.

```powershell
# Referencia de provisiÃ³n (ya hecha; no repetir salvo recrear el Worker)
npx wrangler login
npx wrangler d1 create latinoyp_db            # database_id -> wrangler.jsonc
npx wrangler r2 bucket create latinoyp-publico
npx wrangler d1 migrations apply latinoyp_db --remote
node scripts/importar-zips.mjs --remote       # 40,977 ZIP a producciÃ³n
npx wrangler secret put APP_SECRET
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put AWS_ACCESS_KEY_ID
npx wrangler secret put AWS_SECRET_ACCESS_KEY
npm run deploy
```

Prueba real de lanzamiento (23 dic 2026): cÃ³digo por Resend `delivered`, verificaciÃ³n, ficha de prueba
publicada en Houston con logo en R2, bienvenida con enlace mÃ¡gico funcional y limpieza total de los
datos de prueba. Detalle en [`docs/ESTADO.md`](docs/ESTADO.md).

## Estructura

```
migrations/          0001_esquema.sql Â· 0002_semilla_categorias.sql Â· 0003_hibrido.sql Â· 0004_oportunidades.sql Â· 0005_cuenta_admin.sql
scripts/             importar-zips.mjs Â· seed-local.mjs Â· qa.mjs Â· qa-marca.mjs Â· qa-visual.mjs Â· generar-marca.mjs
src/data/            siteConfig.ts (marca, lema, planes)
src/lib/             tipos Â· entorno Â· seguridad Â· http Â· sesion Â· geo Â· horario Â· formato Â· limites Â· antispam Â·
                     busqueda Â· negocios Â· calidad Â· resend Â· ses Â· correo Â· media Â· consulta
src/scripts/         imagenes.ts (WebP en el navegador, fetch JSON, sello de tiempo, eventos)
src/components/      Header Â· Footer Â· ModalUbicacion Â· Medicion Â· Icono Â· Chips Â· TarjetaNegocio Â·
                     TarjetaPropina Â· FormularioNegocio Â· GestorFotos Â· PanelNegocio
src/layouts/         Base.astro (sitio pÃºblico) Â· BasePanel.astro (panel del dueÃ±o)
src/pages/           pÃºblicas, crear-ficha/, entrar/, mi-negocio/, api/, media/, sitemap.xml.ts, robots.txt.ts, 404
src/styles/          global.css (base y componentes) Â· hibrido.css (identidad vigente y panel)
docs/                ESTADO.md Â· capturas/ (QA visual)
DESIGN.md Â· PRODUCT.md   Sistema visual y verdad de producto vigentes
```

## CrÃ©ditos y licencias

- Datos de cÃ³digos postales: **GeoNames** (https://www.geonames.org/), licencia CC BY 4.0.
- TipografÃ­as **Figtree** y **Bricolage Grotesque**, SIL Open Font License 1.1; autoalojadas en `public/fuentes/`.
- Iconos y marca: set propio de trazos SVG + isotipo pin generado por `scripts/generar-marca.mjs` (paleta crema/espresso/magenta).
- DocumentaciÃ³n interna de la fÃ¡brica de sitios web de Tu Web EconÃ³mica (no se muestra crÃ©dito de agencia en el sitio: la marca visible es solo LatinoYP / LatinoYP.com).

