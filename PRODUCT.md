# PRODUCT · LatinoYP.com

## Qué es

Directorio de negocios latinos en Estados Unidos, **100% en español (`es-US`)**, con búsqueda por **ZIP Code** o geolocalización del navegador, resultados ordenados por cercanía en **millas** y contacto directo por **WhatsApp, llamada o SMS** sin registro.

**Lema:** *De latinos para latinos en EE. UU.*

**Enfoque inicial:** **Houston, TX** (ZIP `77023`, East End) es la ubicación por defecto cuando el visitante entra sin cookie `lyp_ubi` ni GPS. Los 40,977 ZIP siguen activos: cualquiera en EE. UU. puede buscar o registrar su negocio con su propio ZIP.

**Entidad operadora:** LatinoYP.com · **Contacto oficial:** soporte@latinoyp.com · **Admin:** `ADMIN_EMAILS=applogmx@gmail.com`.

## Para quién

- **Visitante:** comunidad latina en EE. UU. que busca un servicio o producto cerca de su ZIP y quiere escribir por WhatsApp, llamar o mandar SMS sin crear cuentas ni descargar apps. Móvil primero.
- **Dueño de negocio latino:** quiere aparecer cuando lo buscan en su zona, publicar en 2 minutos desde el celular, sin tarjeta ni conocimiento técnico, y administrar su ficha desde un panel claro.

## Oferta

| Plan | Precio | Qué incluye |
|---|---|---|
| Ficha básica | **Gratis** | Ficha pública, edición, logo + hasta 4 fotos, horario, estadísticas de visitas y clics, contacto directo |
| **Solidario** (apoyo voluntario) | Desde **$5 USD/mes** (sugerido $10; montos $5/$10/$25/$50) | Insignia Solidario en la ficha; no da prioridad ni descuentos; la ficha sigue gratis |
| **Destacado** | **$79 USD/mes** | Prioridad en búsqueda y categorías de la zona, tarjeta destacada con logo o foto, insignia «Destacado» con «Pagan por aparecer aquí» y bloque «Negocios destacados» en portada y categorías |
| **Impulsos** | 5 por **$19 USD** / 10 por **$29 USD** | 24 h de mayor visibilidad por encima de fichas gratis y recientes; activación manual del dueño; no reemplaza a Destacado |
| **Servicios de logo y página web** (`/servicios/`) | Logo **$397** · Landing **$897** · Combo **$1,197** · Mantenimiento **$49/mes** | Servicios acotados con precio fijo, 50% anticipo y 50% al entregar, cupo de 4 proyectos/mes. Mantenimiento incluye dominio .com estándar, hosting, 1 buzón MXroute y hasta 2 cambios menores/mes (renovaciones incluidas mientras esté activo). Contacto 100% por WhatsApp; sin propinas ni cargos extra |

Los cobros con Stripe están activos en **modo LIVE (producción)** y **todos los cargos se hacen en USD** (`adaptive_pricing` desactivado; sin conversión a MXN): Solidario, Destacado, Impulsos y Portal de Clientes.

## Reglas de producto

- **Búsqueda:** ZIP del visitante + radio de **10 mi** (ampliable a 25/50), sin fallback nacional; orden destacados vigentes primero, luego fichas con impulso de 24 h vigente y después más recientes. La ficha básica conserva todas las funciones; solo se acota la visibilidad. Los Destacados usan tarjeta propia con logo o foto y se muestran en el bloque «Negocios destacados» de portada y categorías (sin duplicarse en la lista).
- **Sin propinas en productos pagados:** Destacado, Impulsos, logo y página web se cobran al precio publicado. Solidario es apoyo voluntario aparte y no da privilegios de visibilidad.
- **Impulsos:** créditos por cuenta (5/$19 USD o 10/$29 USD, pago único). Se aplican manualmente desde Boost en cada ficha o a todas las fichas (1 crédito por ficha = 24 h); si la ficha ya está impulsada, el crédito suma 24 h. Los pagos y suscripciones se administran en el Portal de Stripe.
- **Pastillas:** Restaurante / comida, Taller / Autos, Construcción / Handyman, Servicios, Tiendas, A domicilio, Abierto 24/7 y Previa cita. Se ocultan cuando no hay resultados.
- **Ficha:** contacto directo, fotos con lightbox, horario plegable, «Cómo llegar» solo si hay calle, «Productos y marcas» cuando el dueño los captura y bloque citable «Información del negocio» al pie (sin repetir teléfono ni dirección); sin migas de pan. URL corta `latinoyp.com/{slug}/`, OG por negocio y botón «Compartir por WhatsApp»; el mensaje de contacto incluye el enlace de la ficha.
- **Compartir:** OG 1200×630, historia vertical 1080×1920, QR descargable y contador de compartidos en el panel (30 días).
- **Alta:** 3 pasos (código de 6 dígitos → datos → publicada). Obligatorios: nombre, categoría, descripción (40–280), teléfono EE. UU. y ZIP. Logo 320 px y hasta 4 fotos de 1200 px convertidas a WebP en el navegador.
- **Panel del dueño:** shell propio sin cabecera/pie públicos; inicio con resumen (incluye compartidos), listado horizontal con estadísticas, calidad y acciones (Editar, Ver ficha, Boost, Pausar/Reactivar); Oportunidades en pantalla propia con CTA; alta dentro del panel; edición simple con Kit para compartir y Boost al lado.
- **Administrador general (`/admin`):** solo rol admin/ADMIN_EMAILS; áreas Pulso, Negocios (con alta en `/admin/negocios/nuevo` y edición en `/admin/negocios/[id]`), Moderación (reportes públicos de fichas), Usuarios, Demanda y **Monetización** (`/admin/monetizacion`: MRR, cobrado 30 días, impulsos, paquetes, suscripciones, pagos y clics de WhatsApp en servicios); bitácora de acciones.
- **Calidad de la ficha:** porcentaje con color (Completo ≥80% verde, Mejorable 50–79% ámbar, Incompleto <50% terracota) y lista de campos faltantes; se muestra en el listado y en la edición.
- **Cuenta del administrador:** nombre completo, correo, teléfono de contacto, dirección personal, género (Hombre/Mujer) y contraseña opcional en formulario separado (`/api/cuenta/password`, sin depender del perfil). Acceso por código de 6 dígitos, enlace mágico o correo + contraseña (PBKDF2-SHA256).
- **Anti-spam:** honeypot, trampa de tiempo, límite por IP/correo y filtros de contenido en formularios públicos.
- **Contacto de servicios:** 100% por WhatsApp desde `/servicios/` (selector de servicio que arma el mensaje); sin formulario, sin correo y sin mostrar el número como texto. El mantenimiento de $49/mes incluye dominio .com estándar, hosting, 1 buzón MXroute y hasta 2 cambios menores/mes; renovaciones incluidas mientras esté activo.
- **Medición:** Google Tag Manager `GTM-P443GR8Z` integrado en `src/components/Medicion.astro` (`PUBLIC_GTM_ID` en `wrangler.jsonc`), diferido tras la primera interacción o 3.5 s y sin convivir con gtag para no duplicar eventos. Envía a `dataLayer` (`event` + `pagina` + parámetros) `whatsapp_click`, `sms_click`, `tel_click`, `maps_click`, `email_click`, `form_submit` (solo con `ok: true`), `verificacion_correo`, `favorito_guardado`, `ubicacion_aplicada` y `checkout_iniciado` (`plan`, `negocio`). Se excluye `/admin`; el panel del dueño sí mide para captar checkout. `PUBLIC_GA4_ID`/`PUBLIC_ADS_ID` quedan vacíos como respaldo de `gtag.js`. Aviso de privacidad actualizado (GTM y cookies `_ga`, `_ga_*`, `_gcl_au`).

## Stack y operación

- Astro 7 SSR + `@astrojs/cloudflare` sobre Cloudflare Workers (`latinoyp-com`), D1 `latinoyp_db`, R2 `latinoyp-publico`.
- Correo transaccional inmediato con **Resend**; recordatorio mensual con **Amazon SES v2** reservado para Fase 2.
- Deploy automático desde `main` vía integración Cloudflare–Git; también `npm run deploy`.
- Migraciones aplicadas en local y remota: `0001` esquema, `0002` categorías, `0003` híbrido/cita previa, `0004` oportunidades, `0005` cuenta del administrador, `0006` compartidos, `0007` admin/moderación, `0008` Stripe impulsos, `0009` idempotencia Stripe, `0010` productos y marcas + FTS.

## Fases

- **Fase 0–1:** completa y en producción (sitio público, alta, panel, cuenta, calidad, oportunidades, Admin MVP).
- **Fase 2:** Stripe **completo en modo LIVE** (Solidario $5–$50, Destacado $79, Impulsos $19/$29, portal y webhook) y embudo `/servicios/` con contacto 100% por WhatsApp (sin formulario ni correo). Pendientes: reseñas, favoritos con cuenta y recordatorio mensual SES.
- **Fase 3:** SuperAdmin, importación y crecimiento.
