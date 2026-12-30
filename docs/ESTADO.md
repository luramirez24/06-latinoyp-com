# Estado del proyecto · LatinoYP.com

Actualizado el 28 de diciembre de 2026 tras conectar LatinoYP al panel interno de Tu Web Económica (hub de métricas) y añadir Productos y marcas.

## Resumen

- **Fase 0 y Fase 1 completas y en producción:** https://latinoyp.com (Worker `latinoyp-com`; `www.latinoyp.com` → 301 al apex). Cloudflare–Git despliega automáticamente desde `main`.
- **Calidad:** `npm run check` 0 errores / 0 warnings / 0 hints; `npm run build` limpio; `npm run qa` **224 pruebas aprobadas, 0 fallas**; QA visual en **28 pantallas × 7 anchos** (320–1440 px) sin desbordes; `npm run qa:marca` 2/2.
- **D1 remota `latinoyp_db`** (`084ff44f-6d83-4541-a9e7-0ddb20b4b86f`): 40,977 ZIP, 5 categorías, 0 negocios reales, 1 admin (`applogmx@gmail.com`). Migraciones aplicadas en local y remota: `0001` esquema, `0002` categorías, `0003` híbrido/cita previa, `0004` oportunidades, `0005` cuenta del administrador, `0006` compartidos, `0007` admin/moderación, `0008` Stripe impulsos, `0009` idempotencia Stripe, `0010` productos y marcas + FTS.
- **R2 `latinoyp-publico`** operativo; imágenes por `https://latinoyp.com/media/…` (opcional `MEDIA_URL` con dominio propio).
- **Hub interno:** binding `HUB_DB` → D1 compartida `tuwebeconomica_admin`; tracker first-party + `/api/track` + leads de altas de negocio en `HUB_DB.leads` + `form_submit` en `HUB_DB.events` (`site_id = latinoyp`). GTM/GA4 y la analítica interna D1 siguen intactos.
- **Secretos del Worker:** `APP_SECRET`, `RESEND_API_KEY`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (Stripe en **modo LIVE**). **Vars:** `CONTACT_EMAIL=soporte@latinoyp.com`, `ADMIN_EMAILS=applogmx@gmail.com`, `RESEND_FROM`, `SES_FROM_EMAIL`, `SES_FROM_NOMBRE`, `AWS_REGION`, `MEDIA_URL`, `PUBLIC_GTM_ID=GTM-P443GR8Z`, `PUBLIC_GA4_ID`, `PUBLIC_ADS_ID` y los 7 `STRIPE_PRICE_*`.

## Sitio público

- **Dirección visual:** crema `#FBF4EA`, espresso `#1D1720`, magenta `#C41D56` / `#E22E6D`; Figtree para todo, Bricolage Grotesque solo en el logo, monoespaciada para datos. Sin escudos, placas ni migas de pan.
- **Portada:** «¿Qué necesitas hoy?», lema «De latinos para latinos en EE. UU.», ubicación Houston 77023 por defecto, buscador, pastillas y tarjetas híbridas.
- **Búsqueda:** ZIP + radio de 10 mi (ampliable a 25/50), sin fallback nacional; orden destacados vigentes → impulsados vigentes (24 h) → más recientes. Pastillas: Restaurante / comida, Taller / Autos, Construcción / Handyman, Servicios, Tiendas, A domicilio, Abierto 24/7, Previa cita.
- **Ficha:** panel espresso, contacto directo (WhatsApp con el nombre y enlace corto de la ficha en el mensaje, llamar, SMS, Cómo llegar solo con calle), fotos con lightbox, horario plegable, **Productos y marcas** (sección opcional), bloque citable **Información del negocio** al pie, JSON-LD `LocalBusiness` + `knowsAbout`, barra fija móvil de 5 acciones, «← Volver a resultados». URL pública corta `latinoyp.com/{slug}/`. Vista previa Open Graph 1200×630 propia por negocio y botón explícito «Compartir por WhatsApp».
- **Productos y marcas:** campo opcional en alta/edición (coma o línea, máx. 25 términos de 2–40 caracteres, sin enlaces ni duplicados, admite español e inglés). Se guarda como JSON en `negocios.productos`, alimenta `negocios_fts` (búsqueda sin acentos), muestra chips en la ficha (8 + «+N productos y marcas»), suma 3 puntos a la calidad y alimenta el bloque citable y `knowsAbout` del JSON-LD. Migración `0010_productos.sql`.
- **Alta:** 3 pasos (código de 6 dígitos → datos → publicada). Obligatorios: nombre, categoría, descripción 40–280, teléfono EE. UU. y ZIP. Logo 320 px y hasta 4 fotos de 1200 px convertidas a WebP en el navegador. «Hazte Solidario» solo aparece después de publicar.
- **Marca:** favicon, isotipos PNG y `og.png` regenerados con la paleta vigente mediante `scripts/generar-marca.mjs`; tipografías Figtree y Bricolage Grotesque autoalojadas.

## Panel del dueño

- **Shell propio (`BasePanel.astro`):** sin cabecera ni pie públicos. Barra espresso con logo → `/mi-negocio`, «Oportunidades», «Admin» (solo administradores), «Ver sitio público» (`_blank`), «Cuenta» y «Salir».
- **Inicio (`/mi-negocio`):** resumen de cuenta (negocios, visitas, contactos y compartidos de 30 días) y listado horizontal por negocio con nombre, categoría, estado, sellos (Destacado / Impulsado / Solidario), 4 métricas de 30 días, **Calidad** (porcentaje, color, barra y tooltip de faltantes) y acciones con tooltip: **Editar**, **Ver ficha** (`_blank`, URL corta), **Boost** (aplica 1 impulso si hay saldo o lleva a comprar) y **Pausar/Reactivar**.
- **Oportunidades (`/mi-negocio/oportunidades`):** pantalla propia con búsquedas sin resultados agregadas por las zonas de los negocios (7/30/90 días) y CTA para **Agregar negocio** o **Compartir con un negocio conocido** por WhatsApp (`_blank`).
- **Alta desde el panel (`/mi-negocio/nuevo`):** mismo shell; al publicar regresa a `/mi-negocio/[id]?publicada=1`.
- **Edición simple (`/mi-negocio/[id]`):** editar ficha, logo/fotos, estado, tarjeta **Boost** activa con **Solidario** (monto $3/$5/$10/$25), **Destacado** $29/mes, **Impulsos** (billetera, aplicar 1 o a todas las fichas, comprar 5/10) y **Administrar pagos y suscripciones** (Portal de Stripe); **Kit para compartir**: QR descargable, «Compartir por WhatsApp», copiar enlace, historia 1080×1920 y contador de veces compartida en 30 días.
- **Compartir y viralidad:** URL corta por negocio, OG dinámico, historia vertical, QR SVG, botón WhatsApp de compartir y mensaje de contacto con enlace; cada acción suma a `compartidos` (migración `0006`).
- **Mi cuenta (`/mi-negocio/cuenta`):** nombre completo, correo, teléfono de contacto, dirección personal, género (Hombre/Mujer) y contraseña opcional en un formulario separado; `POST /api/cuenta/password` permite definir, cambiar o quitar la contraseña sin depender de que los datos personales estén completos (útil para la cuenta admin). Acceso por contraseña desde `/entrar` («Prefiero entrar con correo y contraseña»), con PBKDF2-SHA256 y límite por IP/correo; siguen funcionando el código de 6 dígitos y el enlace mágico.
- **Calidad de la ficha (`src/lib/calidad.ts`):** 30% datos obligatorios + 70% recomendados (logo 10, fotos 15, dirección 8, horario 12, «Quiénes somos» 6, productos y marcas 3, precio 4, web/redes 5, correo 3, atributos 2, descripción amplia 2). Niveles: **Completo** ≥80% (verde), **Mejorable** 50–79% (ámbar), **Incompleto** <50% (terracota).

## Administración general (Admin MVP)

- **Acceso (`/entrar` en dos pasos):** se captura el correo una sola vez; `POST /api/entrar/identificar` responde si existe. Si no existe, redirige a `/crear-ficha/?correo=…&nueva=1` con el correo prefiltrado y aviso; si existe, muestra las opciones de acceso (enlace mágico, código de 6 dígitos o contraseña) sin volver a pedir el correo; la contraseña solo se muestra si la cuenta ya la definió (si no, aviso con alternativas). Conserva `next` en todas las opciones; si la cuenta es admin, cualquier `next` de `/mi-negocio*` se mapea a `/admin` o `/admin/cuenta` y ningún dueño puede ser enviado a `/admin*`. **Admin:** `/admin` solo para rol `admin` o correos en `ADMIN_EMAILS`; sin sesión redirige a `/entrar?next=/admin…` y regresa a la pantalla pedida tras entrar; dueños normales son redirigidos a `/mi-negocio`. La cuenta admin **no usa el panel de dueño**: en producción `/mi-negocio*` (salvo `/mi-negocio/cuenta` → `/admin/cuenta`) redirige a `/admin`; su cuenta y contraseña viven en `/admin/cuenta`; las APIs de dueño (`/api/negocios*`, `/api/impulsos/aplicar`) responden 403 a cuentas admin. En local el dueño demo conserva acceso al panel para QA visual (excepción solo `import.meta.env.DEV`). Al iniciar sesión, el administrador va directo a `/admin` (sin pasar por `/mi-negocio`), tanto con enlace mágico como con código o contraseña.
- **Pulso:** KPI de negocios activos/totales, vistas, contactos y compartidos de 30 días; últimas fichas, pendientes (reportes, demanda, usuarios, Stripe) y bitácora de acciones recientes.
- **Negocios:** búsqueda y filtros por estado/categoría; ficha pública, calidad, dueño, pausar/reactivar/retirar y Destacar 30 días o quitar Destacado.
- **Moderación:** reportes públicos enviados desde la ficha (datos incorrectos, cerrado, spam, otro); pestañas pendientes/resueltos/descartados; acciones para pausar/retirar la ficha, resolver, descartar o reabrir el reporte.
- **Usuarios:** listado de cuentas, rol, teléfono formateado, fichas activas/totales y acceso a sus fichas.
- **Demanda:** búsquedas sin resultados agregadas por consulta y zona (7/30/90 días), con CTA para invitar negocios por WhatsApp.
- **Bitácora:** tabla `admin_acciones` registra cada acción administrativa; migración `0007_admin_moderacion.sql` aplicada en local y remota.

## Auditoría de cierre (24 dic 2026)

- **Enlaces:** crawler sobre 165 rutas públicas y 158 del panel; todos los enlaces internos responden 200/303 esperados y los externos abren en pestaña nueva. Se corrigieron enlaces sociales/webs de la ficha que podían venir sin esquema o como `@usuario`.
- **Limpieza:** eliminados `mockups/`, la fuente Fraunces y su dependencia, CSS muerto de `global.css`/`hibrido.css` (~11 KB), funciones y exports sin uso en `src/lib/`, y la compatibilidad temporal pre-migración de `cita_previa`.
- **Correos:** plantillas de `src/lib/correo.ts` actualizadas a la paleta y copy vigentes (Solidario, sin “apoyo comunitario”).
- **Documentación:** `DESIGN.md` y `PRODUCT.md` reescritos a la verdad actual; README y este estado sincronizados.
- **QA visual ampliado:** 21 pantallas (públicas, legales, alta, panel, oportunidades, cuenta, 404) × 7 anchos; se corrigió el padding horizontal de las cabeceras `.caja.pagina-cabeza`.

## Stripe Fase 2 (modo LIVE)

- **Cobros 100% USD:** `adaptive_pricing` desactivado en cada Checkout Session para que Stripe no convierta a MXN ni muestre otra divisa.
- **Catálogo en Stripe LIVE (productos y precios reales):** Solidario `$3 / $5 / $10 / $25 USD/mes`, Destacado `$29 USD/mes` y paquetes de Impulsos `5 por $5 USD` / `10 por $10 USD` (pago único). Los `price_...` live viven en `wrangler.jsonc`; `STRIPE_SECRET_KEY` y `STRIPE_WEBHOOK_SECRET` son secretos del Worker. Webhook live `we_1Ur53LJJTZFIGqPWnnnXnj2D` apuntando a `https://latinoyp.com/api/stripe/webhook` con los 8 eventos; portal live configurado (`bpc_1Ur4tSJJTZFIGqPW10MukzuZ`).
- **Checkout (`GET /api/stripe/checkout`):** crea o reutiliza el cliente Stripe de la cuenta, valida monto/ficha del propietario y redirige a la pasarela. Sin sesión manda a `/entrar` conservando la URL como `next`. Devuelve al panel de la ficha con `?pago=exito` o `?pago=cancelado`.
- **Suscripciones:** Solidario activa la insignia y el monto en la ficha; Destacado fija `destacado_hasta` al fin del periodo. Renovaciones, pago fallido, cancelación y eliminación se sincronizan por webhook (`suscripciones`, `pagos`, ficha). El Portal de Clientes de Stripe (`POST /api/stripe/portal`) permite actualizar tarjeta, ver facturas y cancelar al final del periodo.
- **Impulsos (billetera por cuenta):** el webhook acredita 5 o 10 créditos una sola vez por sesión de Checkout (`creditos_impulsos`, `movimientos_impulsos`, índice único de referencia en migración `0009`). Se aplican desde Boost en cada fila del panel o desde la ficha (1 impulso = 24 h; si ya está impulsada suma 24 h) o a todas las fichas (1 crédito por ficha). En búsquedas y portada el orden es: Destacado vigente → Impulsado vigente → más recientes.
- **Webhook (`POST /api/stripe/webhook`):** valida `stripe-signature` con HMAC-SHA256 y tolerancia de 5 min sobre el cuerpo crudo; idempotente por `evt_...` en `stripe_eventos`; maneja `checkout.session.completed`, `customer.subscription.created/updated/deleted`, `invoice.payment_succeeded/failed`, `charge.refunded` y `charge.dispute.created`. Un pago fallido deja la suscripción en `pago_pendiente` sin quitar beneficios hasta cancelación/vencimiento.
- **Pruebas:** script local de 47 casos Stripe (sesiones reales en Stripe test verificadas contra su API: precios, metadata, cliente, success/cancel, portal; webhooks firmados de impulsos, suscripciones, facturas, reembolsos y disputas; idempotencia; aplicación de impulsos y orden de búsqueda) + 13 pruebas Stripe en `npm run qa` (163 totales). Para cobros reales: sustituir los 7 price IDs y los dos secretos por los de modo live.

## Medición: lecciones de Helpsi y enautobus (28 dic 2026)

- **Helpsi (auto-deploy):** `PUBLIC_GTM_ID` vive en `wrangler.jsonc` (versionado) y `MEDICION.gtmId` es respaldo en `siteConfig.ts`; la indexación no depende de variables de build. `npm run verify:prod` confirma GTM + `index, follow` en el dominio tras cada push.
- **enautobus (visitas desde local):** GTM se cargaba en local/previews y enviaba visitas de prueba a GA4. Ahora `medicionActiva(hostname)` en `src/data/siteConfig.ts` exige `import.meta.env.PROD` y hostname `latinoyp.com` o `*.latinoyp.com`; `Base.astro` y `BasePanel.astro` no renderizan `Medicion` en `localhost`, previews ni `*.workers.dev` (tampoco en `/entrar*` ni `/admin*`). `npm run qa` verifica que el HTML local de portada, panel y `/entrar` no contiene `googletagmanager`, `gtm.js` ni `GTM-P443GR8Z`; `verify:prod` sigue confirmando GTM en producción.
- **Datos históricos:** si antes de este cambio se abrió el sitio en local con navegador (o la QA visual en Chrome headless), pudieron llegar `page_view`/eventos con hostname localhost a GA4 `G-9DCHJQ383N`. Revisar en GA4 la dimensión «Hostname»/«Page hostname», anotar la fecha del corte y, si hay contaminación, usar un segmento o filtro interno; no se borran datos históricos desde el código.

## Accesos: corrección del bucle en `/entrar` (30 dic 2026)

- **Síntoma:** al entrar con contraseña como `applogmx@gmail.com` desde `/entrar?next=%2Fmi-negocio`, el navegador podía volver a `/entrar?next=%2Fmi-negocio` sin iniciar sesión.
- **Causa:** el honeypot oculto `empresa` podía ser llenado por el autollenado del navegador; el servidor respondía `200 {ok:true}` silencioso (sin sesión ni `siguiente`) y el JS antiguo hacía `datos.siguiente || '/mi-negocio'`, rebotando en `/mi-negocio` → `/entrar?next=/mi-negocio`.
- **Corrección:** todos los honeypots `empresa` quedaron `readonly`; el JS de `/entrar`, `/crear-ficha/`, cuenta y formularios ya no reenvía el campo oculto; los flujos de código/contraseña exigen un `siguiente` interno válido antes de navegar y muestran error en lugar de caer a `/mi-negocio`. El servidor mantiene el descarte silencioso del honeypot para bots que postean directo.
- **Auditoría de accesos:** admin por contraseña con `next=/mi-negocio` → `/admin` (API y navegador real); dueño → `/mi-negocio`; `/entrar` con sesión admin → `/admin`; admin en `/admin/cuenta`; `/mi-negocio` y `/mi-negocio/cuenta` redirigen a `/admin` y `/admin/cuenta` en producción; admin en `/crear-ficha` y `/crear-ficha/negocio` redirige a `/admin`; APIs de dueño rechazan admin (403); cambio de contraseña conserva la sesión actual y revoca las demás; `next` externo o inválido se ignora. Pruebas nuevas en `npm run qa` (223).

## Demanda limpia: filtro de bots y búsquedas rápidas (30 dic 2026)

- **Causa:** `/admin/demanda` sumaba 202 en 30 días, todos en el ZIP por defecto 77023, con solo 5 términos de las «Búsquedas rápidas» del menú móvil y `{search_term_string}` (plantilla del JSON-LD). No había vistas de ficha ni eventos `search` en el tracker del hub: eran crawlers/clientes HTTP sin navegador, no personas.
- **Filtro:** `esBusquedaHumana()` en `src/lib/negocios.ts` exige User-Agent de navegador (`Mozilla/5.0`), descarta tokens de bots/crawlers (Googlebot, Bingbot, Ahrefs, GPTBot, curl, python, etc.) y plantillas con `{}`/`search_term_string`; `buscar.astro` solo llama a `registrarBusquedaSinResultado()` si pasa el filtro. Los clics en filtros sin `q` nunca escribieron en esa tabla.
- **Enlaces rápidos:** `Header.astro` crea los chips de búsquedas rápidas con JS al abrir el menú (con `rel="nofollow"`); ya no están en el HTML inicial, por lo que los crawlers no los rastrean.
- **Limpieza:** se respaldaron las 37 filas / 202 conteos en `.datos/backup-busquedas-sin-resultado-2026-12-30.json` (ignorado por Git) y se vació `busquedas_sin_resultado` en remoto; `/admin/demanda` y Oportunidades arrancan en cero. No afecta GA4/GTM, `negocio_metricas` ni el hub.

## Pendientes (Fase 2 y 3)

1. **Stripe operación live:** monitorear Dashboard (pagos, disputas, reembolsos) y definir entidad/banco de depósitos (cuenta Stripe MX; hoy depósitos habilitados). El modo prueba queda solo para desarrollo local en `.dev.vars`.
2. **Medición:** definir GA4/Ads y colocar `PUBLIC_GA4_ID` / `PUBLIC_ADS_ID`; actualizar aviso de privacidad al activarla.
3. **Recordatorio mensual SES:** conectar Cron y `enviarPorSES`/`mensajeRecordatorio` (ya existen en `src/lib/`); rotar llaves SES compartidas por chat.
4. **Fase 3:** SuperAdmin, importación masiva, reseñas y favoritos con cuenta.
5. **Datos reales:** cargar los primeros negocios de Houston; los 25 negocios demo viven solo en D1 local.
6. **Escalabilidad cuando llegue el tráfico** (disparadores anotados en `docs/CAPACIDAD-2026-12-28.md`): al acercarse a **400 fichas activas** corregir la búsqueda (`LIMIT 400` global → prefiltro por caja lat/lon e índices); configurar `MEDIA_URL` con dominio de R2 antes de publicar fotos reales; pasar a **Workers Paid ($5/mes)** al lanzar con tráfico real o si hay errores de CPU (10 ms en Free); vigilar el 60 % del Free (60k solicitudes/día, 3 M lecturas/día, 60k escrituras/día, 6 GB R2, 6 M ops R2 Clase B/mes).

