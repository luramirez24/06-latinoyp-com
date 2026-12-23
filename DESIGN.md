# DESIGN · LatinoYP.com

> Sistema visual vigente desde el 2026-12-22. Molde: la simplicidad de `ypmex.com`
> (buscador gigante, tarjetas claras, ficha con contacto directo y barra inferior fija),
> con identidad propia y 100% adaptada a EE. UU.

## 1. Paleta (tokens en `src/styles/global.css`)

| Token | Hex | Uso |
|---|---|---|
| `--primario` | `#0e4a42` | Verde pino: enlaces, botón Llamar, chips de categoría, foco, icono de marca |
| `--primario-oscuro` | `#0a3731` | Hover y fondos oscuros (banda CTA, pie `#0d2622`) |
| `--primario-suave` | `#e3f0ec` | Fondo de avatares con iniciales, chip de categoría, etiqueta 24 h |
| `--acento` | `#c4471f` | Terracota: CTA principal (Buscar, Agregar, Invitar café), «YP» del wordmark |
| `--acento-oscuro` | `#a33817` | Hover del acento |
| `--acento-suave` | `#fbe9e2` | Etiqueta «Destacado» |
| `--maiz` | `#f2b33d` | Resaltado cálido: botón sobre fondo oscuro, estrella guardada, lema en el pie |
| `--maiz-suave` / `--maiz-tinta` | `#fdf3dc` / `#6a4708` | Insignia «☕ Apoya la comunidad», tarjeta de propina, bloques dev |
| `--fondo` | `#faf7f1` | Fondo hueso cálido de todo el sitio |
| `--papel` | `#ffffff` | Tarjetas, campos, modales |
| `--tinta` / `--tinta-2` / `--suave` | `#16211d` / `#33423c` / `#5f6d66` | Texto principal, secundario y de apoyo |
| `--linea` / `--linea-fuerte` | `#e4ded3` / `#cfc7b8` | Bordes |
| `--ok` / `--ok-suave` | `#1b7a45` / `#e4f4ea` | «Abierto ahora», avisos de éxito, pill Publicada |
| `--mal` / `--mal-suave` | `#9a3412` / `#fdece5` | «Cerrado», errores, pill Retirada |
| `--wa` | `#1f8a4c` | Único botón de contacto con fondo de color (WhatsApp) |

**Contraste:** blanco sobre `--acento` = 4.9:1; blanco sobre `--primario` = 9.2:1; `--maiz-tinta` sobre `--maiz-suave` > 9:1.
Deliberadamente lejos del amarillo corporativo dominante de `ypmex.com`.

## 2. Tipografía

- **Titulares y nombres de negocio:** `Fraunces Variable` (serif cálida, ejes wght 100–900), subset
  `latin` autoalojado (`public/fuentes/fraunces-latin-wght-normal.woff2`, 36 KB, `preload`,
  `font-display: swap`). Peso 620–650 en H1/H2; itálica 520 para énfasis (“hoy”, lema).
- **Cuerpo e interfaz:** stack `system-ui` (0 KB adicionales): `-apple-system, Segoe UI, Roboto, Helvetica Neue, Arial`.
- **Escala:** H1 portada `clamp(2.4rem, 7.6vw, 4.6rem)`; títulos de página `clamp(1.9rem, 4.6vw, 2.75rem)`;
  H2 de bloque `clamp(1.45rem, 3vw, 1.9rem)`; cuerpo 1rem/1.55; ayudas 0.82–0.9rem.
- **Truco de responsividad:** el buscador de la portada usa botón circular solo-icono por debajo de 480 px.

## 3. Movimiento de firma

**El buscador gigante “¿Qué necesitas hoy?” como entrada única**, acompañado del lema *De latinos
para latinos en EE. UU.*, del ejemplo “Ej. Plomero, tacos, mecánico en Houston…”, de la píldora de
ubicación (**«En Houston, TX · Cambiar»** por defecto) y de tarjetas que responden en una línea
“quién es, qué categoría, a cuántas millas, desde cuánto y si está abierto”. Todo lo demás es
convencional y sirve al usuario: header sticky con buscador compacto, chips en cápsula, tarjetas
horizontales, ficha de dos columnas con contacto fijo, barra inferior de 4 acciones en móvil
(WhatsApp, Llamar, SMS, Cómo llegar).

## 4. Componentes

| Componente | Notas |
|---|---|
| `Header` | 64 px, sticky, blur; wordmark `LatinoYP.com`; buscador compacto desde 760 px; «Mi negocio»/«Entrar» + CTA «Agregar» (etiqueta corta < 600 px) |
| `Footer` | Fondo `#0d2622`, lema en maíz itálica, 4 columnas, ubicación actual + botón «Cambiar ubicación», `© 2026 LatinoYP.com · De latinos para latinos en Estados Unidos` y contacto `soporte@latinoyp.com` |
| `ModalUbicacion` | `<dialog>` nativo: ZIP de 5 dígitos + «Usar mi ubicación» (geolocalización → ZIP más cercano); cookie `lyp_ubi`; si no hay cookie muestra «Houston, TX 77023 (por defecto)» |
| `Chips` | 3 filtros + 5 categorías; activos en verde pino; en portada las categorías llevan a `/categoria/[slug]` |
| `TarjetaNegocio` | Logo 60 px o iniciales en Fraunces; nombre, meta (categoría · millas · Desde $), descripción a 2 líneas, estado con punto, etiquetas (24 h, A domicilio, ☕ Apoya la comunidad, Destacado) |
| `Icono` | Set propio de 30 trazos SVG 24×24, trazo 1.8, remates redondos, `currentColor` |
| Ficha | Cabecera con logo 84 px, H1, meta sin separadores huérfanos, sellos; descripción; «Quiénes somos»; fotos 4:3 con lightbox; tabla de horario con el día de hoy resaltado; info; aside sticky con WhatsApp/Llamar/SMS/Cómo llegar/redes; barra fija móvil |
| `FormularioNegocio` | Grupos «Lo básico», «Contacto», «Ubicación», «Horario y características»; ZIP con validación en vivo; editor de horario por día; contador de descripción; casillas de servicios; logo/fotos opcionales solo en alta (WebP en el navegador) |
| `GestorFotos` | Logo y hasta 6 fotos, eliminar con confirmación visual, subida con conversión WebP y recarga |
| `PanelNegocio` | Estadísticas de 30 días (5 contadores), datos, fotos, estado (pausar/reactivar), apoyos (tarjeta de propina + Destacados) y cuenta |
| `TarjetaPropina` | Línea superior con el lema *De latinos para latinos en EE. UU.* (Fraunces itálica verde pino), título «☕ ¿Nos invitas un café?», copy literal aprobado y montos sugeridos $3/$5/$10/$25; botón «Invitar un café de $5 USD/mes» solo con Stripe activo; si no, «Muy pronto» |

## 5. Responsive y QA visual

- Mobile-first. Puntos de apoyo: 430, 480, 560, 600, 640, 760, 860, 900, 940, 1180 px.
- Revisión automatizada (`scripts/qa-visual.mjs`, Chrome headless + CDP) en **320, 360, 390, 430,
  768, 1024 y 1440 px** sobre portada, búsqueda, ficha, alta, entrar, planes y panel:
  **cero desbordes horizontales** (`document.scrollWidth === innerWidth`) y cero elementos fuera de viewport.
- Capturas en `docs/capturas/` (portada 320/390/768/1440, búsqueda 390/1440, ficha 320/390/1440,
  alta 390, entrar 390, planes 1440, panel 390/1440).
- Objetivos táctiles ≥ 44 px en chips, botones, campos y barra fija; barra fija respeta `safe-area-inset-bottom`.
- `prefers-reduced-motion` desactiva transiciones.

## 6. Accesibilidad

- `lang="es-US"`, un solo H1 por página, jerarquía H1→H2→H3, enlace «Saltar al contenido»,
  `aria-label` en botones de icono, `aria-live` en avisos de formularios, `role="alert"` en errores
  de ubicación, foco visible (`:focus-visible` con anillo verde), `aria-current` en chips activos,
  `aria-pressed` en guardar y montos de propina, contraste AA en texto y controles.

## 7. Voz y microcopy

- Español neutro de EE. UU.: tuteo (“¿Qué necesitas hoy?”, “Elige tu ZIP”), sin mexicanismos
  cerrados; unidades de EE. UU. (ZIP Code, millas, USD, “Abierto 24/7”, “A domicilio”).
- Lema oficial: «De latinos para latinos en EE. UU.» (hero, tarjeta de propina, pie y correos);
  copyright del pie: «© 2026 LatinoYP.com · De latinos para latinos en Estados Unidos».
- Ejemplos de búsqueda con Houston: “Ej. Plomero, tacos, mecánico en Houston…” en la portada;
  “Plomero, tacos, mecánico…” en el buscador compacto, resultados y 404.
- Sin la frase de marca ajena, sin “Facturan”, sin “colonia”, sin “km”, sin MXN.
- Tono directo y tranquilo; la propina se pide sin presión y siempre recordando que la ficha sigue gratis.
