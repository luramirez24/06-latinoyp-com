# Diseño · LatinoYP.com (dirección híbrida «Vibrante × Índice»)

Sistema visual vigente desde el 23 de diciembre de 2026. Sustituye el sistema anterior de Fraunces + verde pino/terracota/maíz.

## Principios

- **Menos es más:** un solo acento, sin escudos, placas ni motivos de carretera.
- **La marca es la dirección:** el logo es `LatinoYP.com` de corrido, con Bricolage Grotesque 800; el `.com` en magenta y el punto en rosa.
- **Jerarquía por tamaño y peso, no por negritas:** 400 cuerpo, 500–600 meta/énfasis, 650–700 títulos, 700–800 solo H1, distancia y logo.
- **Móvil primero:** una columna, toques de 44 px, y cada pantalla resuelve en 3 segundos quién eres, qué ofreces y cómo contactar.

## Tokens (`src/styles/hibrido.css`)

| Rol | Valor |
|---|---|
| Fondo / papel | `#FBF4EA` / `#FFFDF9` |
| Tinta / espresso | `#1D1720` |
| Texto secundario / suave | `#473A44` / `#74626C` |
| Línea / línea fuerte | `#EADCCF` / `#D8C6B7` |
| Acento (acciones y texto pequeño, AA) | `#C41D56` (hover `#A51747`) |
| Acento vivo (números grandes, `?`, punto) | `#E22E6D` |
| Éxito / alerta | `#0E7A5F` / `#9A4B2B` |
| Radios | tarjetas 20 px, campos 14 px, botones/pastillas 999 px |

Tipografía: **Figtree** (400–800) para todo; **Bricolage Grotesque** solo en el logo; monoespaciada del sistema para datos (millas, precios, meta, coordenadas, contadores).

## Cabecera pública

- Arriba: logo · lema en mayúsculas (`DE LATINOS PARA LATINOS EN EE. UU.`, 0.72 rem, tracking 0.14em, peso 600) · **«+ Mi negocio»** (píldora magenta, va directo a `/crear-ficha`).
- Al hacer scroll (>180 px): el lema se sustituye por el buscador en escritorio; en móvil aparece la lupa que abre la búsqueda a pantalla completa.
- Sin enlaces de navegación en cabecera; el pie concentra Directorio, Para dueños y Legal.
- La ubicación «77023, Houston, TX ✎» vive solo en la portada (arriba a la derecha del hero); en Buscar/Categoría se muestra la línea de resumen con el icono de editar. En el pie ya no se repite.

## Listado y tarjetas

- Zona: el ZIP del visitante (o Houston 77023 por defecto) con **radio de 10 mi**; se puede ampliar a 25 o 50 mi. No hay fallback nacional.
- Orden: **destacados vigentes primero**, luego **fichas con impulso de 24 h vigente** y después **los más recientes** (`creado DESC`), siempre dentro del radio.
- Tarjeta híbrida: nombre + distancia grande (`0.8 mi`), meta (Destacado · categoría · precio), descripción corta, estado/atributos (**A domicilio, Abierto 24/7, Previa cita, Solidario**) y «Ver ficha ›». Toda la tarjeta es clicable.
- Pastillas: 5 categorías (Restaurante / comida, Taller / Autos, Construcción / Handyman, Servicios, Tiendas) + A domicilio, Abierto 24/7 y Previa cita. Se envuelven, nunca scroll horizontal. **Se ocultan cuando no hay resultados**; si el vacío viene de filtros se ofrece «Quitar filtros».
- Estado vacío: explicación breve, ampliar radio, «Invitar a un negocio amigo» (WhatsApp con el texto aprobado) y «+ Agregar mi negocio».

## Ficha

- «← Volver a resultados» en lugar de migas de pan (las migas y los `BreadcrumbList` se eliminaron).
- Panel espresso con nombre, logo si existe, categoría + precio, dirección, estado y distancia (`0.8 mi`).
- Sellos: Destacado · Pagan por aparecer aquí, Solidario (insignia) y atributos.
- Cuerpo: descripción, horario plegable (`<details>`, hoy resaltado), «Quiénes somos», «Productos y marcas» (si existe, 8 chips + «+N» plegable), fotos (hasta 4, lightbox) y reporte por correo. Al pie, bloque citable breve «Información del negocio» para SEO/IA (sin repetir teléfono ni dirección); `knowsAbout` en el JSON-LD.
- Dirección pública corta: `latinoyp.com/{slug}/`. Vista previa Open Graph 1200×630 propia por negocio y botón «Compartir por WhatsApp».
- Escritorio: tarjeta «Contacto» sticky con los atributos al inicio, WhatsApp (el mensaje incluye el nombre y el enlace de la ficha), Llamar, Enviar SMS (y «Cómo llegar» solo si hay calle), Guardar/Compartir por WhatsApp/redes.
- Móvil: barra fija inferior con Guardar · WhatsApp · Llamar · Cómo llegar · Compartir (se adapta si falta calle).

## Alta y «Hazte Solidario»

- Pasos: 1) correo + código de 6 dígitos (aviso de spam/promociones y nota de que si el correo ya tiene ficha, la nueva se suma a la cuenta); 2) datos del negocio; 3) ficha publicada.
- Campos obligatorios marcados con `*` (nombre, categoría, teléfono, descripción, ZIP). Descripción corta: **40 a 280** caracteres, sin enlaces. «Cuenta más de tu negocio» opcional (1200). «Productos y marcas» opcional (hasta 25 términos separados por coma o línea; ideal para farmacias, ferreterías y tiendas).
- Imágenes: logo hasta **320 px** (calidad 0.85) y hasta **4 fotos** de **1200 px** (calidad 0.80), convertidas a WebP en el navegador antes de subir; se seleccionan tocando espacios en el paso 2 y se suben tras crear la ficha.
- Paso 3: vista de la ficha publicada, nota, botón **«Ir a mi panel»** y, después, «De latinos para latinos en EE. UU.» → «¿Te gustó cómo quedó? Pronto recibirás nuevos clientes» → tarjeta **«Hazte Solidario»** con el texto aprobado, montos $3/$5/$10/$25, «No es obligatorio» y «Ahora no, gracias». La tarjeta nunca aparece antes de publicar.
- Mensaje aprobado de invitación: «Estoy usando LatinoYP.com para encontrar negocios de latinos para latinos en EE. UU. Si tienes un negocio, publícalo gratis aquí: https://latinoyp.com/crear-ficha/».

## Servicios (/servicios/)

- **Embudo aparte del directorio:** layout propio `LandingLayout.astro` (sin cabecera ni pie públicos; conserva GTM/GA4 y el tracker del hub) con `servicios.css` sobre los tokens de `hibrido.css`: crema, espresso y magenta, Figtree + Bricolage solo en el logo. Cabecera sticky con anclas y CTA «Cotizar por WhatsApp»; menú móvil colapsable de 44 px.
- **Estructura:** hero con H1 de promesa, precio ancla (Logo $397 · Página web $897 · Combo $1,197 USD), CTA directo a WhatsApp y tarjeta espresso de resumen de oferta; franja de confianza (precio fijo, 50/50, entrega en días, trato directo); problema editorial en dos columnas; tres tarjetas de precio (Logo, Página web destacada, Combo) con «incluye / no incluye» y mantenimiento de $49/mes (dominio .com, hosting, 1 buzón MXroute y hasta 2 cambios/mes; renovaciones incluidas mientras esté activo); proceso numerado de 4 pasos; para quién sí/no; FAQ en `<details>`; sección oscura de contacto con selector de servicio y CTA de WhatsApp; pie propio con enlaces al directorio y «Servicios de LatinoYP.com · Precios en USD» (sin enlace al sitio de México).
- **Sin kickers ni números decorativos:** solo se numeran los pasos del proceso (secuencia real). Copy en español `es-US`, USD, sin MXN ni «colonia».
- **Contacto 100% por WhatsApp:** sin formulario, sin correo y sin mostrar el número como texto (solo dentro de los enlaces `wa.me`). Cada tarjeta de precio abre WhatsApp con mensaje prellenado (`data-wa`, `data-origen="servicios_precio"`, `data-servicio`). En `#cotizar`, el selector de servicio actualiza el `href` y `data-servicio` del CTA principal; al hacer clic se registra `whatsapp_click` en GTM y en el hub. Los botones de WhatsApp de toda la página llevan `data-wa`.

## Panel de control del dueño

- **Shell propio (`BasePanel.astro`):** sin cabecera ni pie públicos. Barra espresso con logo → `/mi-negocio`, «Oportunidades», «Ver sitio público» (`_blank`), «Cuenta» y «Salir».
- **Inicio (`/mi-negocio`):** resumen de cuenta (negocios, visitas, contactos y compartidos de 30 días) y listado horizontal por negocio con nombre, categoría, estado, 4 métricas (Vistas, WhatsApp, Llamadas, SMS), **Calidad** y acciones con tooltip: **Editar**, **Ver ficha** (`_blank`), **Boost** («Muy pronto») y **Pausar/Reactivar**.
- **Oportunidades (`/mi-negocio/oportunidades`):** pantalla propia con búsquedas sin resultados agregadas por las zonas de los negocios (7/30/90 días) y CTA para **Agregar negocio** o **Compartir con un negocio conocido** por WhatsApp (`_blank`).
- **Alta desde el panel (`/mi-negocio/nuevo`):** mismo shell; al publicar regresa a `/mi-negocio/[id]?publicada=1`.
- **Edición simple (`/mi-negocio/[id]`):** editar ficha, logo/fotos, estado, tarjeta **Boost** (Solidario, Destacado e impulsos) y **Kit para compartir** (QR descargable, «Compartir por WhatsApp», copiar enlace, historia 1080×1920 y contador de veces compartida en 30 días).
- **Compartir:** OG dinámico por negocio, historia vertical 1080×1920, QR SVG, URL corta y métrica `compartidos`; los enlaces externos abren en pestaña nueva.
- **Mi cuenta (`/mi-negocio/cuenta`):** nombre completo, correo, teléfono de contacto, dirección personal, género (Hombre/Mujer) y contraseña opcional. El acceso con contraseña se hace desde `/entrar` («Prefiero entrar con correo y contraseña»); el código de 6 dígitos y el enlace mágico siguen disponibles.
- **Calidad de la ficha (`src/lib/calidad.ts`):** 30% datos obligatorios + 70% recomendados (logo 10, fotos 15, dirección 8, horario 12, «Quiénes somos» 6, productos y marcas 3, precio 4, web/redes 5, correo 3, atributos 2, descripción amplia 2). Niveles: **Completo** ≥80% (verde), **Mejorable** 50–79% (ámbar), **Incompleto** <50% (terracota). El dashboard muestra la columna con porcentaje, color, barra y tooltip de faltantes; la edición muestra una tarjeta con enlaces directos a los campos por completar.
- **Enlaces:** los internos del negocio permanecen en el panel; los externos (sitio público, ficha pública, WhatsApp de invitación, checkout cuando exista) abren en pestaña nueva.

## Administración general (Admin)

- **Shell propio (`BaseAdmin.astro`):** barra espresso con logo + etiqueta Admin → `/admin`; pestañas de texto sin bordes para Pulso, Negocios, Moderación (con contador de pendientes), Usuarios y Demanda, con la activa en crema; utilidades separadas a la derecha (Ver sitio, Cuenta en `/admin/cuenta` y Salir). En móvil las utilidades son iconos con `aria-label` y las pestañas se acomodan en una fila (390–999 px) o dos filas balanceadas 3+2 (≤389 px); sticky solo desde 1000 px. Sin etiquetas eyebrow sobre los títulos.
- **Pulso:** KPIs generales (el KPI de vistas dice «Vistas de fichas», no «Visitantes»), últimas fichas con estado vacío útil cuando aún no hay publicaciones, pendientes/avisos con pluralización correcta y estado de Stripe según modo live/prueba, y bitácora con etiquetas legibles («Ficha pausada», «Reporte resuelto») en lugar de códigos `negocio:pausar`. Las filas de **Últimas fichas creadas** y las de **Pendientes y avisos** (reportes, búsquedas sin resultados, usuarios) son enlaces de fila completa con hover y foco visibles; Stripe queda como fila informativa no clicable.
- **Negocios:** filtros por texto/estado/categoría; estados vacíos distintos para «aún no hay fichas» y «sin resultados con estos filtros»; filas con título, meta, sellos alineados a la izquierda, calidad, dueño y acciones (ver, pausar/reactivar, retirar, destacar 30 días).
- **Moderación:** reportes de fichas enviados desde la ficha pública; estados pendientes/resueltos/descartados con títulos correctos; detalle del reporte en tarjeta completa (sin barra lateral); acciones de moderación.
- **Usuarios y Demanda:** listado de cuentas con conteos en singular/plural («1 activa», «1 en total»), búsqueda y estado vacío con «Limpiar búsqueda»; demanda agregada por consulta/zona con periodo 7/30/90 y CTA de invitación.
- **Monetización (`/admin/monetizacion`):** KPIs en panel espresso (`.pd-resumen`): MRR estimado, cobrado 30 días, impulsos vendidos e histórico, fichas activas. Debajo, cuadrícula `.ad-grid` con Suscripciones activas y Paquetes publicados (Directorio con badge Stripe / Servicios con badge Servicio, precios desde `siteConfig`) a la izquierda; Ingresos recurrentes por tipo (barras), últimas compras de impulsos, pagos recientes y clics a WhatsApp en `/servicios/` desde `HUB_DB.events` a la derecha. El logo lleva al dashboard (sin pestaña «Pulso» duplicada); en ≤519 px el shell admin acomoda las 5 pestañas en cuadrícula 3+2.
- **Alta y edición de fichas desde admin:** `/admin/negocios/nuevo` y `/admin/negocios/[id]` reutilizan `FormularioNegocio` dentro de `BaseAdmin` (misma validación y subida de imágenes); «Abrir alta de negocios» apunta a la ruta admin, no a `/crear-ficha/`.

## Datos y migraciones

- `0003_hibrido.sql`: etiquetas visibles de categorías (mismos slugs) + columna `negocios.cita_previa`.
- `0004_oportunidades.sql`: tabla `busquedas_sin_resultado` + índices por zona/ciudad.
- `0005_cuenta_admin.sql`: columnas `usuarios.direccion_personal`, `genero` (hombre/mujer) y `password_hash`.
- `0006_compartidos.sql`: columna `negocio_metricas.compartidos`.
- `0007_admin_moderacion.sql`: índices de `reportes` y bitácora `admin_acciones`.
- `0010_productos.sql`: columna `negocios.productos` (JSON opcional) y reconstrucción de `negocios_fts` con la columna `productos`; triggers de inserción/actualización/borrado actualizados.

## Stripe (Fase 2, modo LIVE)

- **Catálogo fijado el 31 dic 2026:** Solidario `$5 / $10 / $25 / $50 USD/mes` (sugerido $10), Destacado `$79 USD/mes`, Impulsos `5 por $19 USD` y `10 por $29 USD` (pago único). Los precios anteriores ($3, $29, 5/$5, 10/$10) quedaron archivados en Stripe; los price IDs live actuales viven en `wrangler.jsonc` y los de prueba en `.dev.vars`.
- **Checkout:** `plan=propina&monto=500|1000|2500|5000`, `plan=destacado` ($79) y `plan=impulsos&pack=5|10` ($19/$29). Todo en USD con `adaptive_pricing` desactivado. El webhook valida los montos nuevos de Impulsos (1900/2900) y el respaldo de suscripciones usa $79 y $10.
- **Panel Boost:** Solidario ($5/$10/$25/$50), Destacado $79/mes, Impulsos 5/$19 y 10/$29, Portal de Clientes y enlace a `/servicios/`.
- **Servicios de logo y página web:** no pasan por Stripe; se cobran 50% de anticipo y 50% al entregar según la propuesta escrita y se solicitan 100% por WhatsApp desde `/servicios/`.
- **Webhook firmado e idempotente** (`/api/stripe/webhook`): acredita compras de impulsos una sola vez por sesión de Checkout, sincroniza suscripciones y pagos, y registra reembolsos/disputas.
- Pendientes de Fase 2: reseñas, favoritos con cuenta y recordatorio mensual SES. Medición GA4/Ads cuando el cliente dé los IDs.
