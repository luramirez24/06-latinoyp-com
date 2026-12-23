# Hoja de decisión — 3 direcciones de diseño v3 · LatinoYP.com

Fecha: 23 de diciembre de 2026 (hora UTC)
Proyecto: LatinoYP.com (`06-latinoyp-com`)
Pantallas por dirección: **Inicio · Buscar · Ficha · Alta** (mismo contenido demo de Houston, TX · ZIP 77023, mismas rutas y reglas de producto).

## Lo que se presenta

| # | Dirección | Tesis | Tipografía | Paleta |
|---|---|---|---|---|
| 1 | **Mercado** | La marca actual, afinada: un mercado bien editado; buscador como puesto principal y tarjeta «Hoy en Houston» | Fraunces + Hanken Grotesk | Hueso `#FAF7F1`, verde pino `#0E4A42`, terracota `#C4471F`, maíz `#F2B33D` |
| 2 ★ | **Ruta** (elegida y ajustada, móvil primero) | Señalética de carretera de EE. UU. recompuesta para el teléfono: categorías como placas de salida (3+2), listado en filas a sangre, placa de milla y contacto en la ficha; la distancia es la protagonista | Bricolage Grotesque + Figtree | Verde caseta `#0B5E49`, asfalto `#101820`, rojo de placa `#C9243F`, papel `#F4F5F1` |
| 3 | **Edición** | El periódico comunitario y los clasificados: primera plana de tu barrio, índice de secciones y recuadros con doble filete | Petrona + Onest | Papel prensa `#F3EFE4`, tinta `#1B1B18`, azul `#173A6B`, rojo sello `#B3261E` |

Referencia de categoría: los directorios genéricos (tarjetas con sombra suave, azul corporativo, chips en píldora) y la propia página actual de LatinoYP como línea base a superar. Lecciones de `C:\www\ypmex` aplicadas a las tres direcciones:

- La ubicación va pegada al buscador (en Ruta, fila «Tu ubicación / Houston, TX 77023 [Cambiar]» justo debajo; en Mercado y Edición, en la misma fila) y nunca bloquea la búsqueda.
- «De ti» solo cuando la ubicación es del visitante; con la ubicación por defecto: «a 0.8 mi de Houston, TX».
- «Cómo llegar» va por texto y solo se muestra si hay calle (sin calle, Google abriría todo el ZIP).
- Los chips se envuelven; nunca se esconden tras un scroll horizontal (en Ruta, los 3 filtros caben en una fila y las 5 categorías se eligen en un selector nativo).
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
- **Hipótesis:** en un directorio local lo que decide es “qué tan lejos está y a quién llamo”; convertir las millas en el gesto de firma (placas de milla, placas de salida, filas de tablero) da una marca propia, legible y rápida en móvil. El móvil se compone primero (pulgar, una columna, filas a sangre) y el escritorio hereda el sistema, no al revés.
- **Qué prueba:** utilidad inmediata, carácter propio y escaneo veloz; el usuario entiende en 3 segundos qué es, que está ordenado por cercanía y cuál es el siguiente paso.
- **Qué sacrifica:** calidez editorial y algo de narrativa; el verde y el rojo pesan más que el tono de “mercado”.
- **Costo:** bajo-medio; un solo mundo cromático, dos fuentes y componentes rectangulares simples. El rojo se reserva a la placa de milla y a las acciones para no cansar.
- **Pregunta que responde:** ¿cuál se recuerda, se comparte y se siente más útil en el teléfono?
- **Por qué es la recomendada:** es la que más se separa de los directorios genéricos y del clúster “crema + serif”, sin volverse difícil de usar; alinea el diseño con el argumento del producto (millas, ZIP, “cómo llegar”), se ve bien en 320 px y se mantiene barata de operar. Es la única de las tres con un gesto de firma que ningún competidor local está usando.

### 3 · Edición
- **Hipótesis:** un directorio con formato de periódico comunitario se siente de barrio y de confianza; el índice de secciones y la primera plana hacen que la búsqueda se lea como “la edición de hoy”.
- **Qué prueba:** autoridad editorial, pertenencia y comunidad; es la más adecuada si el plan incluye guías, historias y ediciones por ciudad.
- **Qué sacrifica:** urgencia comercial y algo de contraste de app; la densidad es mayor y la retícula exige disciplina.
- **Costo:** medio; la tipografía serif y las reglas dobles piden cuidado en móvil, y el listado denso necesita buen contenido para no verse vacío.
- **Pregunta que responde:** ¿cuál se siente más de la comunidad y con más autoridad para crecer en contenido?

## Registro de la decisión

- **Fecha:** 23 de diciembre de 2026
- **Quién decide:** Luis Ramírez
- **Dirección elegida:** **2 · Ruta ★**, con ajustes de dirección de arte (no híbrido con 1 ni 3)
- **Por qué:** mejor equilibrio entre carácter propio y utilidad; las millas como gesto de firma y el contacto en la ficha. El cliente pidió cuatro correcciones antes de implementar: (1) quitar el amarillo por otra combinación, (2) reforzar la intención móvil (alineaciones, pastillas, ubicación de datos: en 3 segundos quién eres, qué haces y cómo te contacto), (3) reducir texto en portada y secciones porque quien busca negocios decide con datos puntuales y (4) rehacer el móvil, que se veía como el diseño de escritorio encogido y sin intención propia. También preguntó qué sentido tiene entrar a la ficha si la tarjeta ya trae llamar y mensajear: se retiraron esos botones de la tarjeta; la tarjeta decide y la ficha contacta.
- **Alternativa descartada:** 1 · Mercado (continuidad, poca diferenciación) y 3 · Edición (más densidad y foco editorial).
- **Estado:** ajustes aplicados en los mockups de `direccion-2/` (capturas 390 y 1440 actualizadas). **Pendiente:** portar el mundo visual al sitio real (`src/styles/global.css`, componentes, `docs/DESIGN.md`) y correr `npm run check`, `npm run qa`, `node scripts/qa-visual.mjs --capturas`, `npm run qa:marca` y `npm run deploy`.

## Ajustes aplicados a la dirección 2 (23 dic 2026)

1. **Paleta sin amarillo:** verde caseta `#0B5E49` (principal), asfalto `#101820` (texto, cabecera, barra fija), **rojo de placa `#C9243F`** (placa de milla, CTA, filetes) y papel `#F4F5F1`. El rojo queda reservado a la placa de milla y a las acciones; el cuerpo respira en blanco y verde.
2. **Portada con menos texto:** se quitó el párrafo de apoyo, la línea “Prueba: …” y el párrafo del CTA de dueños. Quedan: titular “¿Qué necesitas **hoy?**” (con “hoy?” en placa blanca), lema en una línea, buscador (“Ej. tacos, plomero…”), fila de ubicación “Tu ubicación / Houston, TX 77023 [Cambiar]”, 5 categorías como placas de salida verdes en cuadrícula 3+2, Destacados y 4 negocios cercanos. Los filtros salen del hero y viven en Buscar.
3. **La tarjeta decide, la ficha contacta (ajuste posterior del 23 dic):** se probaron botones de WhatsApp y Llamar dentro de cada tarjeta, pero el cliente hizo la pregunta correcta: si la tarjeta ya llama y escribe, ¿para qué entrar a la ficha? Se retiraron. La tarjeta vuelve a ser datos puntuales para decidir (nombre, qué vende en una línea, precio, millas, abierto/cerrado, atributos) y **toda la tarjeta es clicable** hacia la ficha con un “Ver ficha ›”. El contacto vive en la ficha: en móvil, lo primero que se ve es nombre, categoría, dirección, “Abierto ahora · Cierra 10:00 PM”, “Desde $12” y la placa de milla, con la barra fija de 5 acciones (Guardar · WhatsApp · Llamar · Cómo llegar · Compartir) siempre visible; en escritorio, tarjeta lateral sticky con WhatsApp, Llamar, SMS y Cómo llegar. Así se cumple “en 3 segundos sé quién es, qué hace y cómo contactarlo” sin canibalizar la visita a la ficha ni duplicar la acción.
4. **Móvil recompuesto (móvil primero, no el escritorio encogido):** tras revisar las capturas, el cliente señaló que el móvil parecía la versión de PC metida en la pantalla. Se rehízo la composición para el pulgar y el escritorio hereda el sistema:
   - **Portada:** cabecera de 54 px; el hero queda en titular, lema, buscador y una fila de ubicación de dos líneas con botón “Cambiar” de 44 px. Las 5 categorías son **placas de salida** verdes en cuadrícula 3+2 (fila de 5 en escritorio). Los listados son un **tablero de filas a sangre** (sin tarjetas enmarcadas) con placa roja de milla, una línea de descripción, etiquetas y “Ver ficha ›”; en escritorio reaparecen las tarjetas enmarcadas de 2 columnas. El CTA de dueños lleva botón a ancho completo y el pie se ordena en 2 columnas de enlaces (marca y legal a todo lo ancho).
   - **Buscar:** sin migas en móvil; los 3 filtros caben en una sola fila (sin iconos por debajo de 400 px); la categoría se elige en una fila tipo selector nativo (`<details>`) que abre las 5 categorías; en escritorio filtros y selector comparten fila. El conteo se acorta a “3 negocios en Houston, TX 77023. Cambiar”.
   - **Ficha:** el precio sube a la línea de categoría, el estado queda en una línea y la barra fija de 5 acciones mantiene WhatsApp más ancho; tarjeta lateral de contacto solo ≥ 960 px.
   - **Alta:** “Paso 1 de 3 · Verifica tu correo” con barra de 3 segmentos (el rojo marca el avance), formulario y tarjeta de café a sangre, botón a ancho completo y CTA de cabecera oculto en móvil.
   - **Toques:** 44 px o más en filtros, categorías, acciones, “Cambiar” y enlaces de texto (`.linkbtn`); migas ocultas en móvil.
5. **Otras secciones:** Alta reduce a “Gratis y sin tarjeta. Publicas en 2 minutos.” y un formulario más corto; pie con menos enlaces y sin párrafo largo.
6. **Revisión con Hallmark (`nutlope/hallmark`, sloplint):** se pasó `sloplint` estático y con render. Quedó en **0 FAIL**; 1 REFLEX (`38iii`, la placa blanca «hoy?» como palabra acentuada de firma en el hero, waiver de mundo) y 1 WARN F4 (falso positivo: “Cambiar” es botón de contorno, no lleno). Se aplicaron: tokens de color en `:root` (sin `#fff` literales), sello Hallmark en la primera línea del CSS, skip link visible al foco, 3 pesos tipográficos (400/700/800), escala de espaciado de 4 px, controles táctiles de 44–52 px y metadatos `description`.

## Notas de revisión

- Mockups navegables con barra superior de propuestas (`noindex, nofollow`), mismo contenido en las 12 páginas, fuentes autoalojadas (OFL, subset latin) y fotos como marcadores de posición declarados (no hay fotos reales todavía).
- **QA de desbordes:** `node mockups/v3/revisar.mjs` revisa 12 páginas × 7 anchos (320, 360, 390, 430, 768, 1024, 1440): sin desbordes horizontales. Capturas en `mockups/v3/capturas/`.
- **Detector Impeccable (`impeccable detect`):**
  - Corregido: encabezados saltados en Buscar (ahora `<h2>` de conteo), contraste de WhatsApp (verde `#1A7A45`, 5.4:1), gris de texto suave y placeholders, textos funcionales por debajo de 11 px, hover azul sobre azul en el CTA de Edición, “kicker” sobre el H1 en Ruta y Edición, franjas decorativas en los marcadores de foto (ahora tono plano) y el CTA cortado de la cabecera de Edición en móvil.
  - Waivers conscientes de mundo visual: **Mercado** usa Fraunces, fondo hueso e itálica serif porque es la identidad vigente del producto (el “clúster crema + serif” es aquí continuidad de marca, no default); **Edición** usa papel prensa y titular con itálica serif por su mundo de periódico; los avisos de contraste sobre gradientes en **Ruta** y **Mercado** son falsos positivos del muestreo de gradientes (el texto descansa sobre verde oscuro/asfalto, con contraste real ≥ 4.5:1 en texto normal y ≥ 3:1 en titulares); el filete inferior rojo del panel de ficha en **Ruta** es la “base de señal” deliberada del mundo.
  - **Ruta ajustada:** 8 avisos de Impeccable: 7 de contraste sobre gradientes (falsos positivos: el texto descansa sobre verde oscuro/asfalto) y `border-accent-on-rounded` en el filete rojo del panel de ficha (waiver de mundo); se quitó el `side-tab` de las placas de categoría (ahora borde completo). QA de desbordes en verde en las 13 páginas × 7 anchos.
- **Hallmark `sloplint --render`:** pendientes conscientes, no bloqueantes: densidad de palabras por pantalla (`58`: portada, ficha y buscar son fichas de datos, no landings), resultado huérfano 2+1 en Buscar (son 3 resultados demo), nombres de negocio que ocupan dos líneas a 320 px, avisos de contraste sobre gradientes (falsos positivos) y F4 en “Cambiar” (contorno). Sin fallas de foco ni de controles táctiles (44–52 px).

## Observaciones del cliente al cierre (23 dic, para la próxima sesión)

1. **Pesos tipográficos en móvil:** “todo está en negrita; si todo se ve negrita, ¿qué destaca?”. Hoy Figtree aparece en 700/800 en etiquetas, meta, botones y enlaces; hay que bajar cuerpo/meta a 400–500 y reservar 700/800 al nombre del negocio, la placa de milla, el H1 y el CTA principal. Revisar también el render de la variable font en iOS/Android.
2. **Ficha móvil:** la sección Información muestra dirección y teléfono mientras la barra fija ya tiene Llamar y Cómo llegar; compactar, volver enlace directo o retirar lo duplicado.
3. **Después:** visto bueno final y portar Ruta al sitio real (`src/styles/global.css`, componentes, páginas y `docs/DESIGN.md`).
