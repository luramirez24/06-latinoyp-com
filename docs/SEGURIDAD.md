# Auditoría de seguridad · LatinoYP.com

Fecha: 26–27 de diciembre de 2026 · Alcance: código del Worker `latinoyp-com`, D1 `latinoyp_db`, R2 `latinoyp-publico`, APIs públicas/privadas, Stripe Live, cabeceras y configuración de producción `https://latinoyp.com`.

## Resumen

No se encontraron credenciales ni secretos en el repositorio ni en el historial de Git. Las APIs de dueño y administración validan sesión, propiedad y rol; las consultas usan sentencias preparadas; los formularios públicos tienen honeypot, trampa de tiempo y límites; el webhook de Stripe verifica firma HMAC-SHA256, es idempotente y no procesa eventos sin firma. Durante la auditoría se corrigieron dos debilidades reales (escalamiento por correo reservado y sesiones no revocadas al cambiar contraseña) y se endurecieron cabeceras, caché y URLs de retorno.

## Hallazgos corregidos

| Severidad | Hallazgo | Corrección |
|---|---|---|
| Alta | Un dueño podía cambiar su correo en `/api/cuenta` a una dirección de `ADMIN_EMAILS` (si aún no existía) y `esAdminGeneral` lo trataría como admin. | `api/cuenta.ts` rechaza con 422 el cambio de correo a una dirección reservada de administración para cuentas no admin. |
| Media | Cambiar o quitar la contraseña no cerraba las demás sesiones activas de la cuenta. | `api/cuenta/password.ts` elimina las demás sesiones del usuario y conserva solo la sesión actual. |
| Media | Páginas privadas (`/admin`, `/mi-negocio`, `/entrar`) y algunas respuestas no enviaban `Cache-Control: no-store`; faltaban HSTS y CSP. | `middleware.ts`: HSTS 1 año, CSP base (`frame-ancestors 'none'`, `form-action 'self'`, `base-uri 'self'`, `object-src 'none'`), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` y `private, no-store` en rutas privadas/API. |
| Media | Las URLs de éxito/retorno de Stripe y las redirecciones de OG/historia usaban `request.url`/`url.origin` (sensibles al Host de la petición). | Se usa `SITE_URL` (`urlSitio(env)`) para Checkout, Portal y fallbacks de imágenes. |
| Baja | El correo de bienvenida y el JSON-LD de categorías usaban la ruta antigua `/negocio/{slug}/` (404). | Actualizados a la URL corta `/{slug}/`. |
| Baja | `/entrar` y el enlace mágico cargaban GTM/GA (posible fuga del token de un solo uso en la URL a analítica) y el success URL de Checkout incluía `sesion=...`. | GTM/GA excluido en `/entrar*` y `/admin*`; se quitó `sesion` de la URL de éxito de Checkout. |
| Baja | Webhook de Stripe sin límite explícito de tamaño de cuerpo. | Rechaza cuerpos > 1 MB (413) antes de verificar/parsear. |

## Controles verificados

- **Autenticación y sesión:** cookie `lyp_sesion` con `HttpOnly; Secure; SameSite=Lax` (verificado en `Set-Cookie` de producción), token aleatorio de 32 bytes almacenado como SHA-256, caducidad 30 días; códigos de 6 dígitos con máximo 5 intentos, un solo uso y caducidad 10 min; enlaces mágicos de un solo uso 30 min; contraseña PBKDF2-SHA256 100,000 iteraciones; límites por IP y correo; respuestas genéricas en login/código/enlace.
- **Autorización:** APIs de dueño verifican propiedad del negocio y rechazan cuentas admin (403); APIs y páginas `/admin*` exigen rol admin/`ADMIN_EMAILS`; dueños son redirigidos fuera de `/admin`; admin es redirigido fuera del panel de dueño; cuentas admin usan `/admin/cuenta`. Propiedad verificada en fotos/logo/eliminación, checkout/portal, impulsos y edición.
- **Inyección:** todas las consultas usan `bind`/sentencias preparadas; búsqueda FTS normaliza a `[a-z0-9]` y escapa LIKE; salida HTML escapada por Astro; JSON-LD escapa `<` a `\u003c`; no hay `innerHTML` con datos de usuario; URLs de negocio restringidas a `http(s)` y redes a dominios esperados.
- **Anti-CSRF/abuso:** POST de estado usan JSON y cookies `SameSite=Lax`; no se emite CORS; honeypot + trampa de tiempo (3 s) + límites por IP/correo en alta, login, código, enlace, reportes, métricas y checkout; `/api/dev/demo` responde 404 en producción.
- **Stripe:** Checkout solo con price IDs y montos permitidos del servidor; `adaptive_pricing` desactivado (USD); webhook con firma y tolerancia de 5 min, idempotencia por `evt_...` y por referencia de sesión en impulsos; importes de impulsos validados (500/1000 USD cents); no se exponen claves; secretos live solo en Cloudflare Workers.
- **Archivos/R2:** solo WebP/JPG/PNG con validación de firma real, tamaños máximos, claves con prefijo del negocio y sin `..`; ruta `/media` rechaza claves inválidas, sirve con `nosniff`, CSP `default-src 'none'` y caché inmutable; SVG no permitido.
- **Cabeceras/archivos sensibles:** `/.env`, `/.dev.vars`, `/.git/config`, `/wrangler.jsonc`, `/package.json`, `/src/...` responden 404 en producción; robots bloquea `/api/`, `/admin`, `/mi-negocio`, `/entrar`; admin y panel son `noindex, nofollow`.
- **Secretos:** `git grep` y búsqueda en historial de `sk_live_`, `sk_test_`, `whsec_`, `re_...`: sin coincidencias; `.env`, `.dev.vars`, `.datos/` están ignorados por Git.

## Riesgos residuales y recomendaciones operativas

1. **Cuenta dummy `luramirez24@gmail.com`:** tiene contraseña temporal `12345`. Cambiarla por una de 12+ caracteres únicos o eliminar la cuenta al terminar las pruebas (el endpoint de cambio ya exige mínimo 8).
2. **Archivos locales de secretos:** `.datos/stripe-live.key` y `.datos/pass-live.key` contienen secretos en texto plano en el equipo (fuera de Git). Guardarlos en un gestor de contraseñas y borrarlos del disco cuando no se necesiten; rotar la llave live si el equipo se comparte.
3. **Enumeración de correo:** `/api/entrar/identificar` revela a propósito si un correo existe (decisión de producto); está limitado por IP/correo. Si se quiere reducir, usar respuesta genérica y enviar el código sin distinguir.
4. **Cambio de correo/contraseña:** basta la sesión activa (no se pide contraseña actual). Si se quiere mayor protección contra robo de sesión, pedir contraseña actual o verificar el correo nuevo antes de aplicarlo.
5. **CSP:** la CSP actual cubre `frame-ancestors`, `form-action`, `base-uri` y `object-src`, pero no restringe `script-src` porque el sitio usa scripts inline de Astro/GTM. Una CSP estricta requiere nonces/hashes; valorar también Consent Mode v2 si se activan Ads.
6. **Infraestructura:** confirmar que el repositorio de GitHub sea privado, valorar deshabilitar `workers.dev`/preview URLs si no se usan, activar WAF/rate limiting de Cloudflare y revisar copias/Time Travel de D1 antes de crecer.
7. **Reseñas/favoritos con cuenta (Fase 3):** al implementarlos, aplicar los mismos controles de propiedad, límites y validación.

## Pruebas añadidas

`scripts/qa.mjs`: cabeceras de seguridad y `no-store`, revocación de otras sesiones al cambiar contraseña, bloqueo de cambio de correo a `ADMIN_EMAILS`. Total QA local: **192 pruebas**.
