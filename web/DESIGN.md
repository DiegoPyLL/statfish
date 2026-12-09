---
name: Statfish
description: Una lámina de ictiología para un plugin de Claude Code que simula una población entera desde el código.
colors:
  marca-naranja: "#d86925"
  color-acento: "#a9491a"
  color-acento-oscuro: "#ec8a52"
  color-punto: "#d86925"
  color-punto-oscuro: "#e57a3a"
  color-perdida: "#b23a26"
  color-perdida-oscuro: "#ec6a52"
  marca-noche: "#000000"
  marca-perla: "#eae1ca"
  marca-perla-2: "#a9a395"
  marca-tinta: "#141316"
  marca-tinta-2: "#57513f"
  marca-aleta: "#7a777b"
  marca-regla-perla: "#c9bfa6"
  color-fondo: "#ffffff"
  color-fondo-oscuro: "#0e0d10"
  color-texto: "#141316"
  color-texto-oscuro: "#eae1ca"
  color-texto-secundario: "#55525a"
  color-texto-secundario-oscuro: "#aaa497"
  color-linea: "#cbc8cc"
  color-linea-oscuro: "#3d3b40"
  color-banda: "#8a8690"
  color-banda-oscuro: "#7a777b"
typography:
  portada:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "clamp(2.25rem, 1.6rem + 1.9vw, 2.875rem)"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.035em"
  t-h2:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "clamp(1.875rem, 1.35rem + 2vw, 3rem)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  t-h3:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  entrada:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  t-cuerpo:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  t-nota:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
  t-mini:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.6
  etiqueta:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1
  codigo:
    fontFamily: "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
  dato:
    fontFamily: "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1
    fontFeature: "'tnum' 1"
  indice:
    fontFamily: "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1
rounded:
  ficha: "3px"
  banda: "4px"
  circulo: "50%"
spacing:
  espacio: "clamp(1rem, 4vw, 2.5rem)"
  seccion: "clamp(3.5rem, 8vw, 7rem)"
  ancho: "76rem"
  renglon: "0.75rem"
  sangria: "1.25rem"
  grupo: "1.5rem"
  bloque: "3rem"
components:
  ficha:
    backgroundColor: "{colors.marca-perla}"
    textColor: "{colors.marca-tinta}"
    rounded: "{rounded.ficha}"
    padding: "0.75rem 1.25rem"
    width: "36rem"
  ficha-campo-etiqueta:
    textColor: "{colors.marca-tinta-2}"
    typography: "{typography.t-mini}"
    width: "6.5rem"
  boton-copiar:
    backgroundColor: "{colors.marca-naranja}"
    textColor: "{colors.marca-tinta}"
    typography: "{typography.etiqueta}"
    rounded: "{rounded.ficha}"
    padding: "0 1rem"
    height: "44px"
    width: "8.5rem"
  boton-copiar-hover:
    backgroundColor: "{colors.marca-tinta}"
    textColor: "{colors.marca-perla}"
  boton-copiar-hecho:
    backgroundColor: "{colors.marca-tinta}"
    textColor: "{colors.marca-perla}"
  cabecera:
    backgroundColor: "{colors.marca-noche}"
    textColor: "{colors.marca-perla}"
  navegacion-enlace:
    textColor: "{colors.marca-perla-2}"
    typography: "{typography.t-nota}"
    height: "44px"
  navegacion-enlace-hover:
    textColor: "{colors.marca-perla}"
  portada:
    backgroundColor: "{colors.marca-noche}"
    textColor: "{colors.marca-perla}"
  marcador:
    backgroundColor: "{colors.marca-noche}"
    textColor: "{colors.marca-perla}"
    typography: "{typography.indice}"
    rounded: "{rounded.circulo}"
    size: "1.75rem"
  paso-numeral:
    textColor: "{colors.color-texto}"
    typography: "{typography.indice}"
    rounded: "{rounded.circulo}"
    size: "1.75rem"
  desenlace-banda:
    backgroundColor: "{colors.color-banda}"
    rounded: "{rounded.banda}"
    height: "0.5rem"
  desenlace-punto:
    backgroundColor: "{colors.color-punto}"
    rounded: "{rounded.circulo}"
    size: "0.75rem"
  desenlace-punto-perdida:
    backgroundColor: "{colors.color-perdida}"
  enlace:
    textColor: "{colors.color-acento}"
  pregunta:
    textColor: "{colors.color-texto}"
    padding: "1.25rem 0"
    height: "44px"
  pregunta-hover:
    textColor: "{colors.color-acento}"
  friccion-id:
    textColor: "{colors.color-perdida}"
    typography: "{typography.indice}"
---

# Design System: Statfish

Fuente única de los tokens: `src/styles/main.css`. Los nombres del frontmatter son los de las propiedades CSS sin el `--`. Las claves que terminan en `-oscuro` no son propiedades nuevas: son el valor que toma la misma propiedad `--color-*` en tema oscuro (`prefers-color-scheme: dark` o `data-theme='dark'`).

## Overview

**Creative North Star: "La lámina de ictiología"**

Statfish se presenta como una lámina de un catálogo de ictiología. Óscar, un pez óscar albino fotografiado sobre negro de estudio, está catalogado como espécimen: marcadores numerados sobre el cuerpo y, debajo, una clave que explica el método. Todo lo demás se ordena como un catálogo impreso: fichas perla con renglones finos y campos tabulados, reglas de una línea, cifras en monoespaciada con su intervalo.

Conviven dos materiales. La placa negra (cabecera, portada, cierre y pie) es la lámina impresa y se ve igual en tema claro y oscuro; la ficha perla es la tarjeta de catálogo, sobre la placa o sobre el fondo del tema, y tampoco cambia con el tema. Entre placa y placa, las secciones de lectura usan el fondo del tema, con la tinta y la perla de la foto. La densidad es de documento de referencia: mucho aire entre secciones y renglones apretados dentro de cada tabla, lista o ficha.

El color sale de la foto: el naranja del jaspeado marca la acción, los datos y los enlaces; el gris de la aleta traza las reglas sobre negro; el rojo del ojo marca solo lo que se pierde; nada se ilumina por decoración. La dirección rechaza el hero de herramienta para desarrolladores: terminal animada a la derecha y grilla de tarjetas iguales debajo.

**Key Characteristics:**
- Placa negra idéntica en los dos temas; la foto de Óscar vive en ella sin borde ni máscara.
- Fichas perla de catálogo con renglones de 1px y campos tabulados: la instalación y la corrida de ejemplo.
- Marcadores numerados sobre la foto y su clave debajo; los pasos repiten el mismo círculo.
- Paleta medida en la foto: noche, perla, naranja del jaspeado, gris aleta y rojo del ojo.
- Archivo en todo el texto; JetBrains Mono solo para comandos, rutas, cifras e índices.
- Plano: sin sombras; la profundidad la dan la placa, la ficha y las reglas.
- Un solo movimiento firma: los marcadores aparecen uno a uno al cargar.

## Colors

Una paleta medida en la foto de Óscar, en dos familias: `--marca-*`, la lámina impresa, idéntica en ambos temas, y `--color-*`, que cambia con el tema.

### Primary
- **Naranja del jaspeado** (`marca-naranja`, #d86925): el naranja medido en el jaspeado de Óscar y el color de la acción. Relleno del botón Copiar con texto tinta (5,26:1), fondo de la selección de texto con texto noche (5,97:1) y anillo de foco sobre la placa negra.
- **Naranja de enlace** (`color-acento` #a9491a, `color-acento-oscuro` #ec8a52): enlaces, anillo de foco sobre el fondo del tema, caret, `accent-color` y hover de las preguntas. En claro baja a ladrillo para leerse sobre blanco (5,75:1); en oscuro sube a durazno (7,68:1).
- **Naranja de dato** (`color-punto` #d86925, `color-punto-oscuro` #e57a3a): el punto de la mediana en el gráfico de desenlaces. Solo marcas, nunca texto corrido (3,52:1 sobre blanco).

### Secondary
- **Rojo del ojo** (`color-perdida` #b23a26, `color-perdida-oscuro` #ec6a52): el rojo del ojo de Óscar, avivado para alertas. Solo para lo que se pierde: la fila «Se pierde por el código», su cifra y su punto, y los identificadores de fricción.

### Neutral
- **Noche** (`marca-noche`, #000000): la placa. Cabecera, portada, cierre, pie, fondo de los marcadores y `theme-color`.
- **Perla** (`marca-perla`, #eae1ca): el cuerpo de Óscar. Fondo de las fichas, texto principal sobre la placa y salto al contenido.
- **Perla apagada** (`marca-perla-2`, #a9a395): texto secundario sobre la placa: bajada, clave, navegación y pie (8,36:1 sobre noche).
- **Tinta** (`marca-tinta`, #141316): texto de las fichas; texto y borde del botón Copiar, y su relleno al pasar el cursor; foco dentro de la ficha.
- **Tinta parda** (`marca-tinta-2`, #57513f): texto secundario de la ficha: versión, semilla, número de paso, rótulos de campo, uso y pie (6,07:1 sobre perla).
- **Gris aleta** (`marca-aleta`, #7a777b): el gris medido en la aleta de Óscar. Las reglas de 1px sobre la placa: borde de cabecera y pie, línea sobre la clave (4,75:1 sobre noche).
- **Regla perla** (`marca-regla-perla`, #c9bfa6): los renglones de las fichas.
- **Fondo** (`color-fondo` #ffffff, `color-fondo-oscuro` #0e0d10): fondo de las secciones de lectura y de la barra de desplazamiento.
- **Texto** (`color-texto` #141316, `color-texto-oscuro` #eae1ca): en oscuro, el texto es la misma perla de la foto. También el numeral de los pasos.
- **Texto secundario** (`color-texto-secundario` #55525a, `color-texto-secundario-oscuro` #aaa497): entradas, notas, la columna del enjambre, respuestas, ejes, pies de figura, el anillo de los pasos y la línea que separa la fila de pérdida.
- **Línea** (`color-linea` #cbc8cc, `color-linea-oscuro` #3d3b40): separadores de sección, renglones de tablas y listas, regla base del gráfico.
- **Banda** (`color-banda` #8a8690, `color-banda-oscuro` #7a777b): la banda p10–p90 del gráfico (3,56:1 sobre blanco, 4,39:1 sobre el fondo oscuro) y el pulgar de la barra de desplazamiento.

### Named Rules
**La Regla de la Lámina Impresa.** Los tokens `--marca-*` no cambian con el tema. La placa negra y la ficha perla se ven igual en claro y en oscuro, como un objeto impreso; solo las secciones de lectura usan `--color-*`.

**La Regla del Jaspeado.** El naranja es acción y dato: el relleno del botón Copiar, los enlaces, el foco y la mediana. Nunca es fondo de sección ni decoración.

**La Regla del Ojo Rojo.** `color-perdida` marca solo lo que se pierde. Nunca decora y nunca señala una acción.

**La Regla del Foco por Material.** El anillo de foco (3px, separado 3px) toma el color de su material: `color-acento` sobre el fondo del tema, `marca-naranja` sobre la placa, `marca-tinta` dentro de la ficha.

## Typography

**Display Font:** Archivo (variable 100–900, autoalojada y precargada; con system-ui, -apple-system, Segoe UI, Roboto, sans-serif)
**Body Font:** Archivo
**Label/Mono Font:** JetBrains Mono (variable 100–800, autoalojada y precargada; con ui-monospace, SF Mono, Menlo, Consolas, monospace)

**Character:** Archivo, una grotesca de peso alto y tracking cerrado en los títulos, hace de rotulado de lámina; JetBrains Mono hace de renglón tabulado de la ficha. La cursiva de Archivo se carga solo para el nombre en latín.

### Hierarchy
- **Display, `portada`** (800, clamp(2.25rem, 1.6rem + 1.9vw, 2.875rem), 1.04, −0.035em): el h1 sobre la placa; máximo 18ch, líneas balanceadas.
- **Headline, `t-h2`** (800, clamp(1.875rem, 1.35rem + 2vw, 3rem), 1.08, −0.03em): títulos de sección; máximo 22ch, balanceados.
- **Title, `t-h3`** (700, 1.25rem, 1.3, −0.01em): pasos del método, título del gráfico y de las fricciones.
- **Entrada, `entrada`** (400, 1.125rem, 1.6): entrada de sección en texto secundario, máximo 62ch. La bajada de portada usa clamp(1.0625rem, 1rem + 0.3vw, 1.25rem) con interlínea 1.55 y 46ch; las preguntas usan este tamaño en 600.
- **Body, `t-cuerpo`** (400, 1.0625rem, 1.6): texto corrido, entre 60ch y 68ch.
- **Nota, `t-nota`** (400, 0.9375rem): navegación, clave, especie, tabla de comparación, notas y nombres de desenlace.
- **Label, `etiqueta`** (600, 0.8125rem): cabeza de ficha, botón Copiar, encabezados de tabla. El mismo tamaño en 400 (`t-mini`) va en los rótulos de campo, el pie, el uso y el pie de ficha, y los pies de figura.
- **Código, `codigo`** (JetBrains Mono 400, 0.875rem, 1.6): los comandos de la ficha de instalación, sin ligaduras. Los valores de campo de la corrida y la evidencia de una fricción bajan a 0.8125rem.
- **Dato, `dato`** (JetBrains Mono 600, 1.125rem, 1, cifras tabulares): las cifras de desenlace.
- **Índice, `indice`** (JetBrains Mono 600, 0.8125rem, 1): numerales de marcador, de clave y de paso, número de paso en la ficha, identificador de fricción.

### Named Rules
**La Regla de la Monoespaciada Honesta.** JetBrains Mono solo para lo que se copia, se mide o se indexa: comandos, rutas `archivo:línea`, cifras, versiones, semillas, ejes e índices. Nunca para un título ni para dar aire técnico.

**La Regla de la Cursiva Latina.** La cursiva existe solo para el nombre científico, *Astronotus ocellatus*. Ningún otro texto va en cursiva.

## Layout

Una columna de 76rem (`ancho`) centrada con `--margen`, que es el mayor entre `espacio` y la mitad del sobrante. Las placas negras y las líneas van de borde a borde; el contenido queda en la columna. Las secciones de lectura llevan `seccion` arriba y abajo y se separan por una línea de 1px.

- **Portada en teléfono y tableta:** una columna en el orden título, foto, ficha, bajada y clave, con `grupo` entre bloques, para que la lámina y la acción quepan en la primera pantalla. La figura se abre (`display: contents`) para separar la foto de su clave.
- **Portada desde 64rem:** dos columnas 5fr y 7fr con separación clamp(2.5rem, 5vw, 5rem). Título, bajada y ficha a la izquierda; la lámina con su clave a la derecha, centrada en alto.
- **Método e informe desde 64rem:** 7fr y 5fr con `bloque` entre columnas; la ficha de la corrida de ejemplo queda fija a 2rem del borde al desplazarse.
- **Cierre desde 64rem:** dos columnas iguales, texto y ficha.
- **Desde 40rem:** la clave pasa a tres columnas; en la ficha, el botón sube al renglón del comando; las filas de desenlace usan 12rem, 3.5rem y el resto, alineadas con el eje.
- **Bajo 48rem:** la navegación deja solo GitHub; la tabla de comparación se apila fila por fila con el rótulo de cada celda.
- **Ritmo:** `renglon` y `sangria` dentro de las fichas, 1rem a 1.5rem en renglones de tablas y listas, 2.75rem bajo la entrada, `bloque` entre columnas.
- **Medidas:** 18ch el h1, 22ch el h2, 46ch la bajada, 62ch la entrada, 60ch a 68ch el texto.
- **Objetivos táctiles:** 44px de alto mínimo en enlaces de navegación, botones y preguntas.

### Named Rules
**La Regla de la Columna.** Lo que es material (placa, línea) va de borde a borde; lo que se lee nunca sale de la columna de 76rem ni de su margen mínimo `espacio`.

## Elevation & Depth

El sistema es plano. No hay sombras de elevación, desenfoques ni vidrio. La profundidad la da el contraste de materiales: la placa negra contra el fondo del tema, la ficha perla sobre la placa o el fondo, y las reglas de 1px. El único `box-shadow` del sistema es el anillo de recorte del punto del gráfico (0 0 0 2px del color de fondo), que separa el punto de la banda; no es una sombra.

### Named Rules
**La Regla del Papel Plano.** Nada flota. Una ficha se distingue por su perla y sus renglones, no por elevarse.

## Shapes

Cantos casi rectos: 3px (`ficha`) en las fichas y el botón Copiar, el canto de una tarjeta impresa. Círculos (`circulo`) solo para marcadores, numerales de clave y de paso, y el punto del gráfico. La banda del gráfico tiene extremos redondos (`banda`, la mitad de su alto de 0.5rem). Bordes de 1px para reglas y botón; 1.5px para los anillos de marcadores, clave y pasos. La foto de Óscar va rectangular, tal como sale del recorte de la foto de referencia, sin máscara ni contorno geométrico.

### Named Rules
**La Regla del Canto de Tarjeta.** Ningún rectángulo pasa de 3px de radio. Las únicas formas redondas son el círculo de índice o dato y los extremos de la banda.

**La Regla del Índice Circular.** Fuera de la ficha, cada número de secuencia (marcador, clave, paso) es un círculo de 1.75rem con anillo de 1.5px y numeral `indice`. Dentro de la ficha, el número va suelto en tinta parda.

## Components

### Buttons
El botón Copiar es el único botón: un sello naranja sobre la ficha perla, la acción principal de la página.
- **Shape:** canto de tarjeta (3px).
- **Primary:** relleno naranja del jaspeado, contorno de 1px tinta y texto tinta en `etiqueta`; mínimo 8.5rem por 44px, relleno interior 0 1rem. El ancho es fijo para que la confirmación no mueva nada.
- **Hover / Focus:** se llena de tinta con texto perla en 160ms con `--salida`; foco de 3px tinta. Al presionar baja 1px.
- **Hecho:** igual que el hover, dice «Copiado» en el mismo lugar durante 2 s y anuncia «Comando copiado.» en una región `status`.
- **Fallo:** borde discontinuo, texto «Selecciónalo» y el comando queda seleccionado para copiarlo a mano.
- **Disabled:** opacidad 0.5 y cursor bloqueado.

### Cards / Containers
La ficha de catálogo es el único contenedor con fondo propio: una tarjeta perla con campos tabulados, igual en los dos temas. Tiene dos usos.
- **Corner Style:** canto de tarjeta (3px).
- **Background:** perla con texto tinta.
- **Shadow Strategy:** ninguna (ver Elevation & Depth).
- **Border:** sin borde exterior; renglones internos de 1px en regla perla.
- **Internal Padding:** `renglon` arriba y abajo, `sangria` a los lados; ancho máximo 36rem.
- **Cabeza:** el título en `etiqueta` y, a la derecha, un dato en monoespaciada tinta parda (la versión, la semilla).
- **Ficha de instalación:** pasos numerados con `indice` en tinta parda, cada uno con su comando en `codigo` y su botón Copiar; renglón de uso con el primer comando; pie con el requisito y el enlace al código.
- **Ficha de corrida de ejemplo:** una figura cuya cabeza es el pie de figura («Corrida de ejemplo», semilla 20261203); debajo, una lista de campos de dos columnas (rótulo de 6.5rem en `t-mini` tinta parda, valor en monoespaciada 0.8125rem tinta), un renglón por campo; cierra un pie en `t-mini` tinta parda con el resultado de reproducir. Ocupa todo el ancho de su columna.

### Navigation
- **Cabecera:** placa noche con borde inferior de 1px en gris aleta. A la izquierda, la marca: la lámina de Óscar (`/oscar-logo.webp`, 4.5rem de ancho) y el nombre en Archivo 800, 1.25rem, −0.02em, en perla.
- **Enlaces:** `t-nota` en perla apagada, sin subrayado, 44px de alto, separados 1.75rem; al pasar el cursor, perla. Foco en naranja del jaspeado.
- **Móvil:** bajo 48rem quedan la marca y GitHub; las anclas internas se ocultan.
- **Pie:** placa noche, borde superior en gris aleta, `t-mini` en perla apagada con enlaces subrayados.

### Lámina con marcadores
La firma del sistema. La foto de Óscar ocupa el ancho de su columna sobre la placa. Cada marcador es un círculo de 1.75rem con anillo de 1.5px perla, fondo noche y numeral en `indice`, ubicado por porcentaje sobre la parte que señala (ojo, jaspeado, aleta caudal). Bajo la foto, separada por una regla de 1px en gris aleta, va la especie en `t-nota` perla apagada, con el binomio en cursiva, y la clave: lista numerada con círculos de 1.75rem de anillo perla apagada, la parte en perla 600 y el texto en perla apagada. Al cargar, cada marcador entra desde escala 0.4 y opacidad 0 en 600ms con `--salida` (cubic-bezier(0.16, 1, 0.3, 1)), a los 150, 300 y 450ms, solo con `prefers-reduced-motion: no-preference`. Es la única animación de entrada del sistema.

### Pasos del método
La clave de la lámina, llevada al fondo del tema. Cada paso es un renglón con regla superior de 1px en línea y relleno 1.5rem 0; a la izquierda, un círculo de 1.75rem con anillo de 1.5px en texto secundario y el numeral en `indice` color texto; a la derecha, el título en `t-h3` y el texto en secundario, máximo 60ch.

### Fila de desenlace
El gráfico de intervalos. Cada fila lleva el nombre en `t-nota`, la mediana en `dato` alineada a la derecha y una regla de 1px en línea con la banda p10–p90 (0.5rem de alto) y el punto de la mediana (0.75rem, `color-punto`, con anillo de recorte del fondo). La fila de pérdida se separa 1.25rem con una línea de texto secundario y pasa cifra y punto a `color-perdida`. El eje 0, 50 y 100 va en monoespaciada `t-mini`. Cada regla lleva una etiqueta accesible con la mediana y el rango.

### Tabla de comparación
Sin fondos ni líneas verticales: renglones de 1px en línea, relleno 1rem 1.5rem 1rem 0, encabezados en `etiqueta` secundaria, la columna del enjambre en texto secundario y la de Statfish en 600. Bajo 48rem cada fila se apila con el rótulo de cada celda.

### Preguntas
Renglones de 1px en línea arriba y abajo. La pregunta va en 1.125rem 600, mínimo 44px, relleno 1.25rem 0; al pasar el cursor toma `color-acento`. El signo más es un SVG de trazo 1.5 que gira 45° al abrir, en 240ms con `--salida`. La respuesta va en texto secundario, máximo 64ch.

### Fricción
El identificador en `indice` y `color-perdida`; el hallazgo en `t-cuerpo`; la evidencia `archivo:línea` en monoespaciada 0.8125rem seguida de la cifra con su intervalo en `t-nota` secundaria. Renglones de 1px en línea.

### Enlaces
`color-acento`, subrayado de 1px separado 0.2em, que sube a 2px al pasar el cursor. Sobre la placa, los enlaces van en perla (bajada) o perla apagada (pie); dentro de la ficha, en tinta.

## Do's and Don'ts

### Do:
- **Muestra** a Óscar siempre con la foto de referencia (`/oscar-lamina.webp`, recorte sin retoque) sobre la placa noche (#000000).
- **Usa** la lámina, la foto completa de Óscar (`/oscar-logo.webp`), como logo junto al nombre en Archivo 800.
- **Toma** cada color de `src/styles/main.css`: `--marca-*` para la placa y la ficha, `--color-*` para las secciones de lectura.
- **Escribe** comandos, rutas `archivo:línea`, cifras, versiones, semillas e índices en JetBrains Mono, y todo lo demás en Archivo.
- **Presenta** lo que tiene campos (una instalación, una corrida) como ficha perla con renglones tabulados.
- **Rellena** la acción con el naranja del jaspeado y texto tinta, como el botón Copiar.
- **Separa** con reglas de 1px (`color-linea` en el tema, `marca-aleta` en la placa, `marca-regla-perla` en la ficha), no con cajas.
- **Confirma** una acción en el mismo lugar y sin mover nada, como el botón Copiar: ancho fijo, «Copiado» durante 2 s y aviso en `status`.
- **Muestra** cada cifra con su intervalo: la mediana como punto, p10–p90 como banda.
- **Mantén** 44px de alto mínimo en lo que se toca y el foco de 3px, separado 3px, en el color de su material.
- **Respeta** `prefers-reduced-motion`: la entrada de los marcadores es la única animación al cargar.

### Don't:
- **No** redibujes a Óscar en SVG, ilustración ni ícono, ni lo recortes con una máscara geométrica.
- **No** uses `color-perdida` para nada que no sea lo que se pierde: ni botones, ni enlaces, ni decoración.
- **No** hagas cambiar los `--marca-*` con el tema: la placa y la ficha son impresas.
- **No** pongas sombras de elevación, desenfoques ni vidrio; la ficha no flota.
- **No** redondees un rectángulo más de 3px ni hagas píldoras; la banda del gráfico es la única excepción.
- **No** uses cursiva fuera del nombre en latín, ni JetBrains Mono en títulos o texto corrido.
- **No** agregues colores que no salgan de la foto, ni degradados, ni texto con degradado.
- **No** animes nada más al cargar; los cambios de estado duran entre 160ms y 240ms con `--salida`.
- **No** pongas rótulos ni antetítulos sobre los títulos; el título habla solo.
