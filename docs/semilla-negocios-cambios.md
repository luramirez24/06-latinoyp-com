# Semilla de negocios · cambios y verificación (31 dic 2026)

Respaldo del CSV original: `.datos/semilla-original-2026-12-31.csv` (local, ignorado por Git).

## Procedencia (nota del cliente)

Según el cliente, **la mayoría de los datos base provienen de ClasificadosHouston.com**, el directorio que analizamos como competencia. El campo `fuente` del CSV conserva lo que registró el agente de contenido (OpenStreetMap, ClasificadosHouston.com, sitio web o combinación); no debe interpretarse como origen primario verificado. Por eso:

- Las 81 fichas siguen siendo **candidatas a verificación** antes de publicarse como datos confirmados.
- **No se copió texto de ClasificadosHouston.com**: las 81 descripciones son nuevas y las de negocios con sitio web se apoyan en información pública de su web oficial.
- Si se usan datos derivados de OpenStreetMap, corresponde acreditar “© OpenStreetMap contributors” y revisar la licencia ODbL.
- Los 19 negocios con URL directa a ClasificadosHouston.com se listan como prospectos prioritarios en `docs/prospectos-clasificadoshouston.md` (ya están acostumbrados a pagar por visibilidad; verificar su plan actual antes de contactarlos).

## Resultado de la pasada v2

| Métrica | Antes | Después |
|---|---:|---:|
| Filas | 81 | **81** |
| Columnas | 34 | **36** (`estado_verificacion`, `prospecto_venta`) |
| Encoding | UTF-8 sin BOM | **UTF-8 con BOM** |
| Errores en campos obligatorios | 0 | **0** |
| Nombres duplicados | 3 pares | **0** |
| Descripciones genéricas de plantilla | 81 | **0** |
| Descripciones únicas | 0 | **81** |
| Longitud de descripción | 79–139 (prom. 100) | **92–168 (prom. 134)** |
| Con “Quiénes somos” (`sobre`) | 0 | **26** |
| Con productos/marcas | 0 | **3** |
| Sitios web | 63 | 62 (se quitó 1 sitio muerto, se actualizaron 2) |
| WhatsApp / logos / fotos / precios / propietario | 0 | 0 (sin datos verificables o sin permiso) |
| Calidad promedio estimada | 47.4% | **48.3%** |

La calidad sigue siendo baja porque no hay logos, fotos, WhatsApp, precios ni propietario, y solo 30 fichas tienen horario. Las descripciones ya no son plantilla, pero la ficha completa requiere otra pasada de medios y verificación.

### Estado de verificación (`estado_verificacion`)

| Estado | Filas |
|---|---:|
| `web oficial revisada` | 44 |
| `sin sitio web` | 18 |
| `sitio no verificado` (403, error o bloqueo) | 18 |
| `sitio web no disponible` (`tex-chick.com` no responde) | 1 |

### Prospectos (`prospecto_venta`)

- `A - listado en ClasificadosHouston`: **19** filas con URL directa a su directorio.
- `B - revisar (prospección)`: **62** filas restantes, posibles clientes a revisar.

## Correcciones aplicadas por fila

### Nombres duplicados / sucursales

- Fila 4: `Tacos a Go-Go` → **`Tacos A Go Go — Main St`**
- Fila 21: `Tacos A Go Go` → **`Tacos A Go Go — White Oak`**
- Fila 13: `El Tiempo Cantina` → **`El Tiempo Cantina — Westheimer`**
- Fila 47: `El Tiempo Cantina` → **`El Tiempo Cantina — Richmond`**
- Fila 44: `La Tapatia` → **`La Tapatia — Galleria`**
- Fila 49: `La Tapatia` → **`La Tapatia — Upper Kirby`**
- Fila 61: `Ben Dominguez` → **`Ben Dominguez Law`** (sitio actual `benwins.com`)

### Datos corregidos con sitio oficial

- Fila 18 **Tex Chick**: `tex-chick.com` no responde por HTTP ni HTTPS; se vació `sitio_web` y se marcó `sitio web no disponible`.
- Fila 22 **Tio Trompo**: `https://tiotrompo.com` no responde; se conserva `http://tiotrompo.com/`.
- Fila 61 **Ben Dominguez Law**: `bendominguez.com` redirige a una página de aviso; sitio actual **`https://benwins.com/`**.
- Fila 76 **Tiana Ochoa Mortgages**: se actualizó a **`https://www.tianaochoamortgages.com/`** (HTTPS activo).
- Fila 57 **Antonio's Auto Sales**: teléfono actualizado de `7139441004` a **`7136365591`** (sitio oficial).
- Fila 65 **Tina Marie and Company**: teléfono actualizado de `8887214204` a **`8324527242`** (sitio oficial).
- Fila 74 **Quick Fix Tailoring**: teléfono actualizado de `3465535133` a **`7132270995`** (sitio oficial).
- Fila 60 **H-Town AC Repair**: dirección y ZIP actualizados a **`2517 Fairway Park Dr #200`, `77092`** (sitio oficial; el CSV traía `4243 Purdue St A`, `77005`).
- Fila 73 **Rendon & Associates**: dirección completada a **`8866 Gulf Freeway Suite 140`**.
- Fila 77 **MoeFixx**: dirección completada a **`2606 Telephone Rd Suite D`**; horario verificado en su sitio: **11:00–23:00 los 7 días**; teléfono confirmado `7133036044`.
- Fila 81 **Botánica Yerbería SM**: Instagram inválido eliminado (no se encontró cuenta enlazada desde su sitio).

### Horarios

- Se vaciaron los horarios de las filas **58 (HKM)**, **59 (Madrid Law Firm)**, **61 (Ben Dominguez Law)** y **68 (Charles J Argento)** por ser inconsistentes o no verificables (domingos y horarios extendidos en despachos de abogados).
- Se agregó horario verificado a la fila **77 (MoeFixx)**: `11:00-23:00` todos los días.
- 21 fichas conservan horario de 7 días reportado por el agente; conviene confirmarlas por teléfono antes de publicar.

### Descripciones

- Se reescribieron las **81** descripciones (92–168 caracteres, promedio 134): ahora indican tipo de negocio, calle/zona, especialidad verificable cuando existe y una acción concreta.
- Se eliminaron todas las plantillas “en la zona de Houston / Llame para consultar menú, horarios y disponibilidad”.
- Se agregaron **26** textos de “Quiénes somos” y **3** listas de productos (El Bolillo, El Rancho Bakery y Botánica Yerbería SM) solo con información de sus sitios oficiales.

## Pendientes (no hechos en esta pasada)

1. **Ampliar cobertura:** `construccion-handyman` sigue en 0; `tiendas` en 2; `talleres-mecanica` en 5. Faltan negocios en 77023 (4), 77036, 77081, 77074, 77072, 77099 y 77093 (0–1). No se agregaron filas nuevas sin verificar para no inventar negocios.
2. **Verificación de las 81:** confirmar teléfono/dirección/horario por llamada o sitio; 18 tienen sitio no verificado y 18 no tienen sitio.
3. **WhatsApp:** las 81 van vacías; el sistema usaría el teléfono como WhatsApp. Decidir si en fichas semilla se muestra WhatsApp o solo llamada.
4. **Medios:** logos y fotos siguen en 0; solo con permiso del negocio o material propio. Sin medios, las tarjetas Destacado no tienen imagen.
5. **Afinidad latina:** revisar especialmente las 23 de `servicios` (hay despachos y negocios sin señal clara de negocio latino).
6. **Propiedad y reclamo:** las 81 siguen sin propietario. Hay que decidir cuenta semilla dedicada + flujo “reclamar esta ficha” antes de publicar.
7. **Origen de datos:** tratar todas las fichas como candidatas procedentes de ClasificadosHouston.com / OSM; no publicar como verificadas sin la pasada anterior.
8. **Importador:** aún no existe script de importación en el repo; se hará cuando el CSV esté aprobado.
