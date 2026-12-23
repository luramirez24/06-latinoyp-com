# Hoja de decisión — 3 direcciones de diseño v3 · LatinoYP.com

Fecha: 23 de diciembre de 2026 (hora UTC)
Proyecto: LatinoYP.com (`06-latinoyp-com`)
Pantallas por dirección: **Inicio · Buscar · Ficha · Alta** (mismo contenido demo de Houston, TX · ZIP 77023, mismas rutas y reglas de producto).

## Lo que se presenta

| # | Dirección | Tesis | Tipografía | Paleta |
|---|---|---|---|---|
| 1 | **Mercado** | La marca actual, afinada: un mercado bien editado; buscador como puesto principal y tarjeta «Hoy en Houston» | Fraunces + Hanken Grotesk | Hueso `#FAF7F1`, verde pino `#0E4A42`, terracota `#C4471F`, maíz `#F2B33D` |
| 2 ★ | **Ruta** | Señalética de carretera de EE. UU.: zona de búsqueda, placa de milla y salida clara; la distancia es la protagonista | Bricolage Grotesque + Figtree | Verde caseta `#0B6B4F`, asfalto `#101820`, amarillo `#FFC43D`, papel `#F5F6F2` |
| 3 | **Edición** | El periódico comunitario y los clasificados: primera plana de tu barrio, índice de secciones y recuadros con doble filete | Petrona + Onest | Papel prensa `#F3EFE4`, tinta `#1B1B18`, azul `#173A6B`, rojo sello `#B3261E` |

Referencia de categoría: los directorios genéricos (tarjetas con sombra suave, azul corporativo, chips en píldora) y la propia página actual de LatinoYP como línea base a superar. Lecciones de `C:\www\ypmex` aplicadas a las tres direcciones:

- La ubicación va pegada al buscador («En Houston, TX · Cambiar») y nunca bloquea la búsqueda.
- «De ti» solo cuando la ubicación es del visitante; con la ubicación por defecto: «a 0.8 mi de Houston, TX».
- «Cómo llegar» va por texto y solo se muestra si hay calle (sin calle, Google abriría todo el ZIP).
- Los chips se envuelven; nunca se esconden tras un scroll horizontal.
- Logo en cuadrado redondeado con `object-fit: contain` (los logos reales son 3:2 y 16:9).
- Horario en `<details>` nativo: «Hoy: 9:00 AM – 10:00 PM · Ver la semana».
- Barra fija móvil de 5 acciones (Guardar · WhatsApp · Llamar · Cómo llegar · Compartir); WhatsApp es el único botón de contacto con color.
- La marca no se parte a 320 px: se ajusta la etiqueta del CTA antes que el tamaño de los toques.
- Legibilidad antes que encajar: si un texto necesita dos renglones, los usa.
- Un dato vacío es un dato invisible: no se inventan teléfonos, calles ni botones.

## Evaluación por dirección

### 1 · Mercado
- **Hipótesis:** la comunidad ya reconoce la calidez de la marca actual; afinarla (tarjeta editorial «Hoy en Houston», sello de barrio, precios en itálica) da confianza sin curva de aprendizaje.
- **Qué prueba:** calidez, cercanía y continuidad de marca.
- **Qué sacrifica:** diferenciación; es la más parecida al sitio actual y cae en el clúster visual común (crema + serif + terracota).
- **Costo:** bajo; es casi el sistema vigente con mejores proporciones.
- **Pregunta que responde:** ¿quieres que el directorio se sienta como el sitio que ya está en producción, solo mejor terminado?

### 2 · Ruta ★ Recomendada
- **Hipótesis:** en un directorio local lo que decide es “qué tan lejos está y cómo llego”; convertir las millas en el gesto de firma (placas de milla, banda verde de señalización, borde de tinta) da una marca propia, legible y rápida en móvil.
- **Qué prueba:** utilidad inmediata, carácter propio y escaneo veloz; el usuario entiende en 5 segundos qué es, que está ordenado por cercanía y cuál es el siguiente paso.
- **Qué sacrifica:** calidez editorial y algo de narrativa; el verde y el amarillo pesan más que el tono de “mercado”.
- **Costo:** bajo-medio; un solo mundo cromático, dos fuentes y componentes rectangulares simples. El amarillo se reserva a la distancia y a las acciones para no cansar.
- **Pregunta que responde:** ¿cuál se recuerda, se comparte y se siente más útil en el teléfono?
- **Por qué es la recomendada:** es la que más se separa de los directorios genéricos y del clúster “crema + serif”, sin volverse difícil de usar; alinea el diseño con el argumento del producto (millas, ZIP, “cómo llegar”), se ve bien en 320 px y se mantiene barata de operar. Es la única de las tres con un gesto de firma que ningún competidor local está usando.

### 3 · Edición
- **Hipótesis:** un directorio con formato de periódico comunitario se siente de barrio y de confianza; el índice de secciones y la primera plana hacen que la búsqueda se lea como “la edición de hoy”.
- **Qué prueba:** autoridad editorial, pertenencia y comunidad; es la más adecuada si el plan incluye guías, historias y ediciones por ciudad.
- **Qué sacrifica:** urgencia comercial y algo de contraste de app; la densidad es mayor y la retícula exige disciplina.
- **Costo:** medio; la tipografía serif y las reglas dobles piden cuidado en móvil, y el listado denso necesita buen contenido para no verse vacío.
- **Pregunta que responde:** ¿cuál se siente más de la comunidad y con más autoridad para crecer en contenido?

## Registro de la decisión

- **Fecha:** _(pendiente)_
- **Quién decide:** Luis Ramírez
- **Dirección elegida:** _(pendiente: 1 · Mercado, 2 · Ruta ★, 3 · Edición o híbrido)_
- **Por qué:** _(pendiente)_
- **Alternativa descartada:** _(pendiente)_
- **Implementación:** tras elegir, se aplica el mundo visual al sitio real (`src/styles/global.css`, componentes y `docs/DESIGN.md`), se corre `npm run check`, `npm run qa`, `node scripts/qa-visual.mjs --capturas`, `npm run qa:marca` y `npm run deploy`.

## Notas de revisión

- Mockups navegables con barra superior de propuestas (`noindex, nofollow`), mismo contenido en las 12 páginas, fuentes autoalojadas (OFL, subset latin) y fotos como marcadores de posición declarados (no hay fotos reales todavía).
- **QA de desbordes:** `node mockups/v3/revisar.mjs` revisa 12 páginas × 7 anchos (320, 360, 390, 430, 768, 1024, 1440): sin desbordes horizontales. Capturas en `mockups/v3/capturas/`.
- **Detector Impeccable (`impeccable detect`):**
  - Corregido: encabezados saltados en Buscar (ahora `<h2>` de conteo), contraste de WhatsApp (verde `#1A7A45`, 5.4:1), gris de texto suave y placeholders, textos funcionales por debajo de 11 px, hover azul sobre azul en el CTA de Edición, “kicker” sobre el H1 en Ruta y Edición, franjas decorativas en los marcadores de foto (ahora tono plano) y el CTA cortado de la cabecera de Edición en móvil.
  - Waivers conscientes de mundo visual: **Mercado** usa Fraunces, fondo hueso e itálica serif porque es la identidad vigente del producto (el “clúster crema + serif” es aquí continuidad de marca, no default); **Edición** usa papel prensa y titular con itálica serif por su mundo de periódico; los avisos de contraste sobre gradientes en **Ruta** y **Mercado** son falsos positivos del muestreo de gradientes (el texto descansa sobre verde oscuro/asfalto, con contraste real ≥ 4.5:1 en texto normal y ≥ 3:1 en titulares); el filete inferior ámbar del panel de ficha en **Ruta** es la “base de señal” deliberada del mundo.
