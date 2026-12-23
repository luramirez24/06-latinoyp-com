# PRODUCT · LatinoYP.com

## Qué es

Directorio de negocios latinos en Estados Unidos, **100% en español (`es-US`)**, con búsqueda por
**ZIP Code** o geolocalización del navegador, resultados ordenados por cercanía en **millas** y
contacto directo por **WhatsApp, llamada o SMS** sin registro. La portada replica la simplicidad de
`ypmex.com` (buscador gigante “¿Qué necesitas hoy?” + ubicación + chips + Destacados + cercanos),
adaptada por completo a EE. UU.

**Lema:** *De latinos para latinos en EE. UU.* (elegido entre las dos opciones propuestas). Aparece en:
- el subtítulo del buscador principal de la portada (línea itálica arriba del texto de apoyo),
- la tarjeta de propina comunitaria de $5 USD/mes (línea superior antes de «☕ ¿Nos invitas un café?»),
- el pie de página: `© 2026 LatinoYP.com · De latinos para latinos en Estados Unidos`,
- el pie de los correos transaccionales y la imagen Open Graph.

**Enfoque inicial:** **Houston, TX** (ZIP `77023`, East End) es la ubicación por defecto cuando el
visitante entra sin cookie `lyp_ubi` ni GPS: la píldora muestra «En Houston, TX · Cambiar» y el
buscador usa el ejemplo “Ej. Plomero, tacos, mecánico en Houston…”. Los 40,977 ZIP siguen activos:
cualquiera en EE. UU. puede buscar o registrar su negocio con su propio ZIP (el default no cierra el país).
**Entidad operadora:** LatinoYP.com · **Contacto oficial:** soporte@latinoyp.com (Email Routing activo)
· **Admin:** `ADMIN_EMAILS=applogmx@gmail.com`.

## Para quién

- **Visitante:** comunidad latina en EE. UU. que busca un servicio o producto cerca de su ZIP y
  quiere escribir por WhatsApp, llamar o mandar SMS sin crear cuentas ni descargar apps. Móvil primero.
- **Dueño de negocio latino:** quiere aparecer cuando lo buscan en su zona, publicar en 2 minutos
  desde el celular, sin tarjeta ni conocimiento técnico.

## Anti-referencias (lo que este sitio NO hace)

1. Nada de la frase de marca ajena excluida, dedos caminantes ni piel amarilla dominante.
2. Nada de anuncios invasivos, pop-ups, muros de registro, carruseles automáticos ni apps.
3. Nada de landing genérica con gradientes/glassmorphism: directorio limpio, denso en información útil.

## Modelo de monetización (aprobado)

| Plan | Precio | Qué activa | Fase |
|---|---|---|---|
| Ficha básica | **$0** | Publicación, edición, logo + 6 fotos, horario, métricas, contacto directo | 1 (lista) |
| **Apoya la comunidad** (propina voluntaria) | **Monto libre desde $3 USD/mes, sugerido $5 USD** (`customer_chosen_price` en Stripe) | Insignia discreta `☕ Apoya la comunidad`; el monto real se guarda en `suscripciones.monto_centavos` | 2 |
| **Destacados** | **$29 USD/mes** | Bloque superior del ZIP exacto + ciudad + prefijo ZIP de 3 dígitos, etiqueta «Destacado» y «Pagan por aparecer aquí», hasta 6 por zona con rotación diaria | 2 |

**Copy literal de la tarjeta de propina** (precedido por la línea *De latinos para latinos en EE. UU.*):
> “Tu ficha ya está activa gratis. LatinoYP no tiene anuncios invasivos y se sostiene gracias a
> nuestra comunidad: ¿nos invitas un café de $5 USD/mes para mantener tu ficha con insignia de Apoyo
> Comunitario?”

Reglas de producto:
- La tarjeta aparece en `/crear-ficha/listo`, en el panel y en el correo mensual; botón secundario
  «Ahora no, gracias», sin bloques ni oscuros patrones. Los botones de cobro solo se muestran si
  `STRIPE_SECRET_KEY` está configurado (hoy aparecen como «Muy pronto»).
- Una sola suscripción vigente por negocio y tipo (`idx_suscripciones_activa`).
- El beneficio sigue al periodo pagado; `pago_pendiente` tiene 7 días de gracia; un Cron diario
  retira insignias y destacados vencidos (Fase 2).

## Decisiones cerradas en Fase 1

- **Publicación inmediata** al verificar el correo (código de 6 dígitos), con moderación posterior en
  SuperAdmin (Fase 3). Coincide con “en 2 minutos” y “tu ficha ya está activa”.
- **Acceso sin contraseñas:** códigos de 6 dígitos o enlace mágico de un solo uso (30 min). El
  enlace del correo lleva a una página con botón (POST) para que los escáneres de correo no quemen el token.
- **Ubicación por defecto:** Houston, TX · 77023 (`UBICACION_POR_DEFECTO`, espeja la fila de `zips`).
  Si el visitante escribe otro ZIP, usa GPS o lo cambia en el modal, su elección manda y se guarda en
  cookie 180 días. En `/buscar` se avisa que se está viendo Houston por defecto.
- **Filtros:** `Se habla español`, `Abierto 24/7`, `A domicilio`, `Comida / Antojitos`,
  `Talleres / Mecánica`, `Construcción / Handyman`, `Servicios`, `Tiendas`. Se eliminó “Facturan”.
- **Precios:** enteros en USD; se muestran «Desde $50». Sin filtros por rango en Fase 1.
- **“Abierto ahora / Cerrado”:** calculado por horario JSON + zona horaria IANA del ZIP; soporta
  horarios que cruzan medianoche. Si no hay horario capturado se dice «Horario no especificado».
- **Resultados lejanos:** si nada coincide a menos de 100 mi del ZIP, se avisa y se muestran los más
  cercanos del país (evita páginas vacías con inventario escaso al arrancar).
- **Favoritos:** `localStorage` en Fase 1; la tabla `favoritos` existe para fusionar al iniciar sesión en Fase 2.
- **Reseñas:** tabla creada; funcionalidad en Fase 2 (código de 6 dígitos, 1 por correo por negocio,
  moderación posterior, sin suprimir reseñas negativas honestas).
- **Correo híbrido:** Resend para lo inmediato; SES v2 `us-east-2` solo para el recordatorio mensual.
- **Medición:** `gtag` directo (GA4/Ads) solo si hay IDs; eventos mínimos de AGENTS + `sms_click`.

## Blindaje legal (EE. UU.)

- Páginas: `/terminos`, `/aviso-de-privacidad` (CCPA/CPRA), `/politica-de-reembolsos`
  (cancelación de propina y Destacados desde el portal de Stripe; sin reembolsos parciales; errores
  y doble cobro sí se devuelven).
- **Marca:** solo LatinoYP / LatinoYP.com. Guardia automática en `scripts/qa-marca.mjs`.
- **Publicidad:** Destacados siempre etiquetados («Pagan por aparecer aquí»).
- **Entidad operadora y contacto:** términos, aviso de privacidad y política de reembolsos nombran a
  **LatinoYP.com** como operador y a **soporte@latinoyp.com** como contacto oficial (también en el pie
  del sitio, reportes de ficha y correos). `hola@latinoyp.com` sigue existiendo en Email Routing pero
  ya no se publica.
- **Correos:** CAN-SPAM (remitente real, baja en recordatorios, sin publicidad en transaccionales; el
  pie incluye el lema y el contacto oficial). `SITIO.direccionPostal` queda vacía: añadir una dirección
  postal física si se desea reforzar el cumplimiento en correos promocionales.
- **SMS:** LatinoYP no envía SMS; los botones abren `sms:` con texto precargado en el teléfono del visitante.
- **Derechos:** correo de reporte de fichas y de propiedad intelectual en la ficha y en términos.

## Claims por validar / pendientes recomendados

1. **Dirección postal física del titular** (opcional): `SITIO.direccionPostal` en `siteConfig.ts` y
   secciones 1/Contacto de términos y 11 de privacidad. Entidad operadora ya definida: LatinoYP.com.
2. **Descriptor de Stripe** que verá el dueño en su estado de cuenta (Fase 2).
3. **Cifras de planes** ($3 mínimo / $5 sugerido / $10 / $25 / $29 Destacados) confirmadas por el dueño del proyecto.
4. **“Verificación”:** hoy solo se verifica el correo del dueño; no afirmar verificación documental del negocio.
5. **Rotar las llaves de SES** compartidas por chat y volver a cargarlas como secretos del Worker.
6. **Datos reales:** el directorio en producción tiene 0 negocios; cargar los primeros (idealmente Houston).

## Fuera de alcance (Fase 4+)

App móvil, chat interno, citas/reservas, pagos dentro de la ficha, video, inglés, blog, páginas
masivas de ciudad/ZIP (evaluar cuando exista inventario), verificación documental, Stripe Tax,
cupones y webhooks de rebotes SES (SNS).
