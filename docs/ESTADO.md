# Estado del proyecto Â· LatinoYP.com

Actualizado el 24 de diciembre de 2026 tras la auditorÃ­a de cierre de Fase 1.

## Resumen

- **Fase 0 y Fase 1 completas y en producciÃ³n:** https://latinoyp.com (Worker `latinoyp-com`; `www.latinoyp.com` â†’ 301 al apex). Cloudflareâ€“Git despliega automÃ¡ticamente desde `main`.
- **Calidad:** `npm run check` 0 errores / 0 warnings / 0 hints; `npm run build` limpio; `npm run qa` **122 pruebas aprobadas, 0 fallas**; QA visual en **21 pantallas Ã— 7 anchos** (320â€“1440 px) sin desbordes; `npm run qa:marca` 2/2.
- **D1 remota `latinoyp_db`** (`084ff44f-6d83-4541-a9e7-0ddb20b4b86f`): 40,977 ZIP, 5 categorÃ­as, 0 negocios reales, 1 admin (`applogmx@gmail.com`). Migraciones aplicadas en local y remota: `0001` esquema, `0002` categorÃ­as, `0003` hÃ­brido/cita previa, `0004` oportunidades, `0005` cuenta del administrador.
- **R2 `latinoyp-publico`** operativo; imÃ¡genes por `https://latinoyp.com/media/â€¦` (opcional `MEDIA_URL` con dominio propio).
- **Secretos del Worker:** `APP_SECRET`, `RESEND_API_KEY`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`. **Vars:** `CONTACT_EMAIL=soporte@latinoyp.com`, `ADMIN_EMAILS=applogmx@gmail.com`, `RESEND_FROM`, `SES_FROM_EMAIL`, `SES_FROM_NOMBRE`, `AWS_REGION`, `MEDIA_URL`, `PUBLIC_GA4_ID`, `PUBLIC_ADS_ID`.

## Sitio pÃºblico

- **DirecciÃ³n visual:** crema `#FBF4EA`, espresso `#1D1720`, magenta `#C41D56` / `#E22E6D`; Figtree para todo, Bricolage Grotesque solo en el logo, monoespaciada para datos. Sin escudos, placas ni migas de pan.
- **Portada:** Â«Â¿QuÃ© necesitas hoy?Â», lema Â«De latinos para latinos en EE. UU.Â», ubicaciÃ³n Houston 77023 por defecto, buscador, pastillas y tarjetas hÃ­bridas.
- **BÃºsqueda:** ZIP + radio de 10 mi (ampliable a 25/50), sin fallback nacional; orden destacados vigentes â†’ mÃ¡s recientes. Pastillas: Restaurante / comida, Taller / Autos, ConstrucciÃ³n / Handyman, Servicios, Tiendas, A domicilio, Abierto 24/7, Previa cita.
- **Ficha:** panel espresso, contacto directo (WhatsApp, llamar, SMS, CÃ³mo llegar solo con calle), fotos con lightbox, horario plegable, JSON-LD `LocalBusiness`, barra fija mÃ³vil de 5 acciones, Â«â† Volver a resultadosÂ».
- **Alta:** 3 pasos (cÃ³digo de 6 dÃ­gitos â†’ datos â†’ publicada). Obligatorios: nombre, categorÃ­a, descripciÃ³n 40â€“280, telÃ©fono EE. UU. y ZIP. Logo 320 px y hasta 4 fotos de 1200 px convertidas a WebP en el navegador. Â«Hazte SolidarioÂ» solo aparece despuÃ©s de publicar.
- **Marca:** favicon, isotipos PNG y `og.png` regenerados con la paleta vigente mediante `scripts/generar-marca.mjs`; tipografÃ­as Figtree y Bricolage Grotesque autoalojadas.

## Panel del dueÃ±o

- **Shell propio (`BasePanel.astro`):** sin cabecera ni pie pÃºblicos. Barra espresso con logo â†’ `/mi-negocio`, Â«OportunidadesÂ», Â«Ver sitio pÃºblicoÂ» (`_blank`), Â«CuentaÂ» y Â«SalirÂ».
- **Inicio (`/mi-negocio`):** resumen de cuenta y listado horizontal por negocio con nombre, categorÃ­a, estado, 4 mÃ©tricas de 30 dÃ­as, **Calidad** (porcentaje, color, barra y tooltip de faltantes) y acciones con tooltip: **Editar**, **Ver ficha** (`_blank`), **Boost** (Â«Muy prontoÂ») y **Pausar/Reactivar**.
- **Oportunidades (`/mi-negocio/oportunidades`):** pantalla propia con bÃºsquedas sin resultados agregadas por las zonas de los negocios (7/30/90 dÃ­as) y CTA para **Agregar negocio** o **Compartir con un negocio conocido** por WhatsApp (`_blank`).
- **Alta desde el panel (`/mi-negocio/nuevo`):** mismo shell; al publicar regresa a `/mi-negocio/[id]?publicada=1`.
- **EdiciÃ³n simple (`/mi-negocio/[id]`):** solo editar ficha, logo/fotos, estado y la tarjeta **Boost** (Solidario, Destacado e impulsos) al lado; sin estadÃ­sticas, posiciÃ³n, oportunidades ni cuenta duplicadas.
- **Mi cuenta (`/mi-negocio/cuenta`):** nombre completo, correo, telÃ©fono de contacto, direcciÃ³n personal, gÃ©nero (Hombre/Mujer) y contraseÃ±a opcional. Acceso por contraseÃ±a desde `/entrar` (Â«Prefiero entrar con correo y contraseÃ±aÂ»), con PBKDF2-SHA256 y lÃ­mite por IP/correo; siguen funcionando el cÃ³digo de 6 dÃ­gitos y el enlace mÃ¡gico.
- **Calidad de la ficha (`src/lib/calidad.ts`):** 30% datos obligatorios + 70% recomendados (logo 10, fotos 15, direcciÃ³n 8, horario 12, Â«QuiÃ©nes somosÂ» 7, precio 4, web/redes 6, correo 3, atributos 2, descripciÃ³n amplia 3). Niveles: **Completo** â‰¥80% (verde), **Mejorable** 50â€“79% (Ã¡mbar), **Incompleto** <50% (terracota).

## AuditorÃ­a de cierre (24 dic 2026)

- **Enlaces:** crawler sobre 165 rutas pÃºblicas y 158 del panel; todos los enlaces internos responden 200/303 esperados y los externos abren en pestaÃ±a nueva. Se corrigieron enlaces sociales/webs de la ficha que podÃ­an venir sin esquema o como `@usuario`.
- **Limpieza:** eliminados `mockups/`, la fuente Fraunces y su dependencia, CSS muerto de `global.css`/`hibrido.css` (~11 KB), funciones y exports sin uso en `src/lib/`, y la compatibilidad temporal pre-migraciÃ³n de `cita_previa`.
- **Correos:** plantillas de `src/lib/correo.ts` actualizadas a la paleta y copy vigentes (Solidario, sin â€œapoyo comunitarioâ€).
- **DocumentaciÃ³n:** `DESIGN.md` y `PRODUCT.md` reescritos a la verdad actual; README y este estado sincronizados.
- **QA visual ampliado:** 21 pantallas (pÃºblicas, legales, alta, panel, oportunidades, cuenta, 404) Ã— 7 anchos; se corrigiÃ³ el padding horizontal de las cabeceras `.caja.pagina-cabeza`.

## Pendientes (Fase 2 y 3)

1. **Stripe:** activar Solidario, impulsos (5/$5, 10/$10) y Destacado $29/mes; hoy la UI muestra Â«Muy prontoÂ» y no simula cobros.
2. **MediciÃ³n:** definir GA4/Ads y colocar `PUBLIC_GA4_ID` / `PUBLIC_ADS_ID`; actualizar aviso de privacidad al activarla.
3. **Recordatorio mensual SES:** conectar Cron y `enviarPorSES`/`mensajeRecordatorio` (ya existen en `src/lib/`); rotar llaves SES compartidas por chat.
4. **Fase 3:** SuperAdmin, importaciÃ³n masiva, reseÃ±as y favoritos con cuenta.
5. **Datos reales:** cargar los primeros negocios de Houston; los 25 negocios demo viven solo en D1 local.

