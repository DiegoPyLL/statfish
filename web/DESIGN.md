---
name: Statfish
description: La noche de estudio de Óscar, para un plugin de Claude Code que simula una población entera desde el código.
colors:
  color-fondo: "#000000"
  color-superficie: "#0e0d10"
  color-linea: "#3d3b40"
  color-aleta: "#7a777b"
  color-texto: "#eae1ca"
  color-texto-secundario: "#a9a395"
  color-acento: "#d86925"
  color-perdida: "#ec6a52"
  color-tinta: "#141316"
  color-volutus: "#ffffff"
  color-mar: "#00b2f0"
  color-atardecer: "#ff7a1a"
  color-coral: "#ff4d40"
  claro-fondo: "#faf7f0"
  claro-superficie: "#f1ebdd"
  claro-linea: "#bfb59f"
  claro-aleta: "#6a6663"
  claro-texto: "#1b191d"
  claro-texto-secundario: "#4f4a42"
  claro-acento: "#a8440c"
  claro-perdida: "#a81c34"
  claro-tinta: "#fffdf8"
  claro-volutus: "#000000"
typography:
  portada:
    fontFamily: "Newsreader, ui-serif, Georgia, 'Times New Roman', serif"
    fontSize: "clamp(2.75rem, 1.2rem + 5.4vw, 6.25rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.025em"
  t-pie:
    fontFamily: "Newsreader, ui-serif, Georgia, 'Times New Roman', serif"
    fontSize: "clamp(3.25rem, 1.6rem + 7vw, 8.5rem)"
    fontWeight: 400
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  t-h2:
    fontFamily: "Newsreader, ui-serif, Georgia, 'Times New Roman', serif"
    fontSize: "clamp(2.5rem, 1.4rem + 4vw, 4.75rem)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  t-h3:
    fontFamily: "Newsreader, ui-serif, Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1.375rem, 1.1rem + 1vw, 1.875rem)"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  t-paso:
    fontFamily: "Newsreader, ui-serif, Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1.75rem, 1.3rem + 1.6vw, 2.5rem)"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  cifra:
    fontFamily: "Newsreader, ui-serif, Georgia, 'Times New Roman', serif"
    fontSize: "clamp(2.25rem, 1.5rem + 2.6vw, 3.75rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.02em"
  t-entrada:
    fontFamily: "Newsreader, ui-serif, Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1.1875rem, 1.05rem + 0.45vw, 1.5rem)"
    fontWeight: 400
    lineHeight: 1.45
  t-cuerpo:
    fontFamily: "'Hanken Grotesk', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  t-nota:
    fontFamily: "'Hanken Grotesk', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
  t-mini:
    fontFamily: "'Hanken Grotesk', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.6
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
  radio-boton: "0.5rem"
  radio-panel: "1.5rem"
  radio: "0.75rem"
  pildora: "999px"
  circulo: "50%"
spacing:
  espacio: "clamp(1.25rem, 4vw, 2.5rem)"
  seccion: "clamp(4.5rem, 10vw, 9rem)"
  ancho: "82rem"
  cabecera: "calc(4rem + 1px)"
  pantalla-relleno: "clamp(1.5rem, 4svh, 3rem)"
components:
  ficha:
    backgroundColor: "{colors.color-superficie}"
    textColor: "{colors.color-texto}"
    rounded: "{rounded.radio}"
    padding: "0.625rem 1.25rem"
    width: "40rem"
  boton-copiar:
    backgroundColor: "{colors.color-acento}"
    textColor: "{colors.color-tinta}"
    typography: "{typography.t-mini}"
    rounded: "{rounded.radio-boton}"
    padding: "0 1rem"
    height: "44px"
    width: "8.5rem"
  boton-copiar-hover:
    backgroundColor: "{colors.color-texto}"
    textColor: "{colors.color-tinta}"
  boton-copiar-hecho:
    backgroundColor: "{colors.color-texto}"
    textColor: "{colors.color-tinta}"
  navegacion-enlace:
    textColor: "{colors.color-texto-secundario}"
    typography: "{typography.t-nota}"
    height: "44px"
  navegacion-enlace-hover:
    textColor: "{colors.color-texto}"
  navegacion-github:
    textColor: "{colors.color-texto}"
    rounded: "{rounded.pildora}"
    padding: "0 1.125rem"
    height: "44px"
  boton-instalar:
    backgroundColor: "{colors.color-acento}"
    textColor: "{colors.color-tinta}"
    typography: "{typography.t-nota}"
    rounded: "{rounded.pildora}"
    padding: "0 1.125rem"
    height: "44px"
  boton-instalar-hover:
    backgroundColor: "{colors.color-texto}"
    textColor: "{colors.color-tinta}"
  boton-tema:
    textColor: "{colors.color-texto}"
    rounded: "{rounded.circulo}"
    size: "44px"
  boton-siguiente:
    backgroundColor: "{colors.color-fondo}"
    textColor: "{colors.color-texto}"
    typography: "{typography.t-nota}"
    rounded: "{rounded.pildora}"
    height: "44px"
    width: "18rem"
  cabecera:
    backgroundColor: "{colors.color-fondo}"
    textColor: "{colors.color-texto}"
    padding: "0.625rem 0"
  progreso-de-lectura:
    backgroundColor: "{colors.color-acento}"
    height: "1px"
  cifra:
    textColor: "{colors.color-texto}"
    typography: "{typography.cifra}"
  numero-seccion:
    textColor: "{colors.color-acento}"
    typography: "{typography.indice}"
  tarjeta-paso:
    backgroundColor: "{colors.color-superficie}"
    textColor: "{colors.color-texto}"
    rounded: "{rounded.radio-panel}"
    padding: "clamp(1.25rem, 3vw, 2.5rem)"
  paso-numeral:
    textColor: "{colors.color-acento}"
    typography: "{typography.indice}"
    rounded: "{rounded.circulo}"
    size: "2rem"
  tarjeta-grafico:
    backgroundColor: "{colors.color-superficie}"
    rounded: "{rounded.radio}"
    padding: "clamp(1.25rem, 3vw, 2rem)"
  desenlace-banda:
    backgroundColor: "{colors.color-aleta}"
    height: "0.5rem"
  desenlace-punto:
    backgroundColor: "{colors.color-acento}"
    rounded: "{rounded.circulo}"
    size: "0.75rem"
  desenlace-punto-perdida:
    backgroundColor: "{colors.color-perdida}"
  pie-titulo:
    textColor: "{colors.color-texto}"
    typography: "{typography.t-pie}"
  panel-comparacion:
    backgroundColor: "{colors.color-acento}"
    textColor: "{colors.color-tinta}"
    rounded: "{rounded.radio-panel}"
    padding: "clamp(1.25rem, 4vw, 3rem)"
  enlace:
    textColor: "{colors.color-acento}"
  pregunta:
    textColor: "{colors.color-texto}"
    padding: "1.5rem 0"
  respuesta:
    textColor: "{colors.color-texto-secundario}"
  paso-quien:
    textColor: "{colors.color-texto-secundario}"
    typography: "{typography.t-nota}"
  paso-detalle:
    textColor: "{colors.color-texto-secundario}"
    typography: "{typography.t-cuerpo}"
  vineta:
    backgroundColor: "{colors.color-fondo}"
    textColor: "{colors.color-texto}"
    rounded: "{rounded.radio}"
  persona-logra:
    backgroundColor: "{colors.color-acento}"
    rounded: "{rounded.circulo}"
    size: "0.75rem"
  persona-no-logra:
    backgroundColor: "{colors.color-aleta}"
    rounded: "{rounded.circulo}"
    size: "0.75rem"
  lote-barra:
    backgroundColor: "{colors.color-acento}"
    height: "2px"
  friccion-id:
    textColor: "{colors.color-perdida}"
    typography: "{typography.indice}"
---

# Design System: Statfish

Fuente única de los tokens: `src/styles/main.css`. Los nombres del frontmatter son los de las propiedades CSS sin el `--`. Hay dos temas con los mismos tokens: `:root` define el oscuro y `:root[data-tema='claro']` redefine sus colores, que aquí llevan el prefijo `claro-` (ADR [0003](docs/architecture/decisions/0003-tema-claro-por-atributo-y-onda.md)). La decisión sobre el recorrido, el mazo y el movimiento está en el [ADR 0001](docs/architecture/decisions/0001-portada-guiada-mazo-y-movimiento.md).

## Overview

**Creative North Star: "La noche de estudio"**

Statfish vive en la noche donde se fotografía a Óscar: un óscar naranja y perla, con manchas negras, sobre negro de estudio. Toda la página es ese negro, y los peces van recortados del fondo: nadan por ella sin un borde visible. La voz es la de Claude, en una serif cálida con tamaño óptico para titulares y lectura, y una sans limpia para la interfaz.

La portada es un recorrido, como el de PonleNota: una idea por pantalla, con su contenido centrado en el alto visible, encaje suave al bajar y un botón «siguiente». «Cómo funciona» es un mazo de tarjetas que se apilan, una por cada etapa de la corrida, y cada viñeta cuenta su etapa la primera vez que se ve. La página cierra con un óscar recortado que pasa por delante del final del título del pie.

Las referencias son los sitios oscuros y editoriales: Inkfish (solo negro y claro, tipografía enorme), Evervault (una herramienta para desarrolladores que gira en torno a una idea) y Family of Fish (la fotografía como protagonista).

El color sale de la foto: el negro del fondo, la perla del cuerpo para el texto, el naranja del jaspeado para la acción y los datos, el gris de la aleta para la banda del gráfico y el rojo del ojo solo para lo que se pierde.

**Key Characteristics:**
- Dos temas: la noche de la foto y, para quien le cuesta ver, la misma pecera de día. Manda el sistema hasta que la persona elige.
- Una idea por pantalla: cada tramo mide el alto de la ventana bajo la cabecera y centra lo que lleva.
- La serif para la voz (titulares, bajada, entradas, texto de lectura) y la sans para la interfaz.
- Secciones numeradas 01–04 con un contador CSS, el título grande a la izquierda y la entrada a la derecha.
- Plano: sin sombras ni degradados. La profundidad la dan la noche, la superficie y el panel naranja.
- Movimiento en dos relojes: lo que llega, atado al scroll; lo que se cuenta, con su propio tiempo. Con movimiento reducido, nada se mueve.

## Colors

Una paleta medida en las fotos. Todos los pares de texto y fondo superan 4,5:1, en los dos temas. Esta sección describe el oscuro; lo que cambia en el claro está en «El tema claro».

### Primary
- **Naranja del jaspeado** (`color-acento`, #d86925): la acción y el dato. Relleno de los botones Copiar e Instalar con texto tinta (5,26:1), el prompt `>` de Claude Code, las personas que logran su objetivo en la viñeta de la población, enlaces, números de sección y de paso, la flecha del botón «siguiente», la línea de progreso de lectura, el id y la barra de cada lote en la viñeta de la exploración, la mediana del gráfico, la selección de texto y el foco. Se lee como texto sobre la noche (5,97:1) y sobre la superficie (5,51:1).

### Secondary
- **Rojo del ojo** (`color-perdida`, #ec6a52): solo marca lo que se pierde. Es la fila «Se pierde por el código», su cifra y su punto y los identificadores de fricción (6,75:1 sobre la noche). Los hallazgos de la exploración no lo usan: describen el producto, no son errores.

### Neutral
- **Noche** (`color-fondo`, #000000): la página entera, el `theme-color`, el fondo de las viñetas dentro de las tarjetas del mazo, el botón «siguiente» y la capa que se desvanece sobre Óscar mientras entra nadando.
- **Superficie** (`color-superficie`, #0e0d10): el fondo de la ficha, del gráfico y de las tarjetas del mazo, y el anillo de recorte del punto del gráfico.
- **Línea** (`color-linea`, #3d3b40): reglas de 1px y bordes de tarjetas, de la cabecera, del botón GitHub y del botón «siguiente».
- **Aleta** (`color-aleta`, #7a777b): la banda p5–p95 (4,39:1 sobre la superficie), las personas que no logran su objetivo y el prompt `$` de la terminal. **No es texto sobre la superficie**: ahí no llega a 4,5:1.
- **Perla** (`color-texto`, #eae1ca): el texto principal (16,12:1 sobre la noche), el texto de cada paso del mazo y el botón Copiar al pasar el cursor o al confirmar.
- **Perla apagada** (`color-texto-secundario`, #a9a395): bajada, entradas, notas, quién hace cada paso, su detalle técnico, respuestas, ejes y pie (8,36:1 sobre la noche).
- **Tinta** (`color-tinta`, #141316): el texto sobre el naranja y sobre la perla (14,21:1).

### De Volutus
Son de su marca, no de esta paleta: van solo en su logotipo, en el pie.
- **Blanco** (`color-volutus`, #ffffff): el logotipo quieto.
- **Negro** (`claro-volutus`, #000000): el logotipo quieto en el tema claro, la versión que su manual pide sobre fondo claro.
- **Mar, atardecer y coral** (`color-mar`, #00b2f0; `color-atardecer`, #ff7a1a; `color-coral`, #ff4d40): las tres líneas de la ola, de afuera hacia adentro, solo mientras pasan con el cursor encima.

### El tema claro
La perla pasa al fondo y la tinta, al texto. Es el tema para quien le cuesta ver: todo el texto corrido supera 7:1 (AAA), sobre el fondo y sobre la superficie.

| Token | Claro | Sobre el fondo | Sobre la superficie |
| --- | --- | --- | --- |
| `fondo` | #faf7f0 | — | — |
| `superficie` | #f1ebdd | — | — |
| `texto` | #1b191d | 16,31:1 | 14,68:1 |
| `texto-secundario` | #4f4a42 | 8,21:1 | 7,39:1 |
| `acento` | #a8440c | 5,61:1 | 5,05:1 |
| `perdida` | #a81c34 | 6,81:1 | 6,13:1 |
| `aleta` | #6a6663 | 5,31:1 | 4,78:1 |
| `linea` | #bfb59f | regla de 1px | regla de 1px |
| `tinta` | #fffdf8 | 5,91:1 sobre el acento | 17,17:1 sobre el texto |

El naranja del jaspeado no se lee sobre claro (3,3:1): se oscurece, y por eso la tinta, que va encima, se aclara.

### Named Rules
**La Regla de los Dos Temas.** Los dos temas tienen los mismos tokens y ninguna regla de componente sabe en cuál está. Un color nuevo se define en los dos. Sin elección de la persona, manda su sistema.

**La Regla del Jaspeado.** El naranja es acción y dato. Es fondo una sola vez, en el panel de la comparación (03), y nunca es decoración.

**La Regla del Panel Naranja.** La comparación con un enjambre es el argumento que convence y la única sección en un panel: fondo naranja, radio `radio-panel` y todo en tinta. La jerarquía se hace con peso, no con color, y la selección se invierte.

**La Regla del Ojo Rojo.** `color-perdida` marca solo lo que se pierde. Nunca decora ni señala una acción.

**La Regla de Todo a la Vista.** Quien llega no tiene que abrir ni adivinar para entender: el primer pantallazo dice qué es Statfish y muestra a Óscar, la siguiente pantalla dice cómo empezar, las respuestas están abiertas y ni «Instalar» ni el tema claro salen de la cabecera.

**La Regla del Foco Naranja.** El anillo de foco (3px, separado 3px) es naranja.

## Typography

**Voz:** Newsreader (Production Type, OFL), con su eje de tamaño óptico y un solo peso, 400 (`newsreader-latin.woff2`, 58 KB). La cursiva se carga aparte, fija en 400, solo para el nombre en latín.
**Interfaz:** Hanken Grotesk (OFL), variable de 400 a 700 (`hanken-grotesk-latin.woff2`, 21 KB).
**Código:** JetBrains Mono (OFL), variable de 100 a 800.

**Character:** es la tipografía de Claude en versión libre. Claude escribe sus respuestas en Anthropic Serif y su interfaz va en Anthropic Sans; esas fuentes son privativas y no tienen licencia pública. Newsreader y Hanken Grotesk son lo más cercano con licencia abierta. La serif tiene un solo peso: la jerarquía la hace el tamaño, y el tamaño óptico la ajusta sola (más contraste en los titulares, más cuerpo en el texto). `font-synthesis: none` impide que el navegador la engruese o la incline a la fuerza.

Las dos fuentes de la primera pantalla (Newsreader y Hanken) se precargan con `font-display: optional`, que no mueve nada. JetBrains Mono no está en la primera pantalla: no se precarga y va con `swap`, y su cambio queda fuera de la vista.

**Chino y japonés:** van con las fuentes del sistema, que sí traen sus caracteres. Las del sitio pesarían megas y no los tienen. El latín sigue en Newsreader, Hanken Grotesk y JetBrains Mono, y detrás van PingFang SC, Songti SC y Microsoft YaHei en chino, y Hiragino Sans, Hiragino Mincho y Yu Gothic en japonés (`html:lang(zh)`, `html:lang(ja)`). Sus titulares llevan interlínea 1.25, sin espaciado negativo, y no se cortan a mitad de palabra (`word-break: keep-all`): los textos marcan con un espacio de ancho cero (`\u200B`) dónde se puede partir. El h1 de la portada va a tres cuartos, porque cada carácter mide el doble que una letra latina.

### Hierarchy
- **Portada** (serif, clamp(2.75rem, 1.2rem + 5.4vw, 6.25rem); desde 64rem, clamp(3.5rem, 1rem + 4.2vw, 5.5rem); 1; −0.025em): el h1, máximo 18ch, 13ch desde 64rem. No pasa de 6.5rem.
- **Pie, `t-pie`** (serif, clamp(3.25rem, 1.6rem + 7vw, 8.5rem), 0.95): «Pon a Óscar a investigar tu repo». Su tamaño mide también el cruce con el pez. Cada idioma lo escribe en tres líneas propias (`white-space: pre-line`), y en japonés va a tres cuartos.
- **Headline, `t-h2`** (serif, clamp(2.5rem, 1.4rem + 4vw, 4.75rem), 1.02, −0.02em): títulos de sección, máximo 16ch. En una pantalla de escritorio baja (menos de 56rem de alto) bajan a `cifra`.
- **Cifra, `cifra`** (serif, clamp(2.25rem, 1.5rem + 2.6vw, 3.75rem)): las tres cifras de la pantalla de instalar y, desde 64rem, el título del panel.
- **Paso, `t-paso`** (serif, clamp(1.75rem, 1.3rem + 1.6vw, 2.5rem), 1.2): títulos de las tarjetas del mazo, entre `t-h3` y `cifra`. El texto de una tarjeta va un paso más grande que el de su viñeta: es lo que se lee primero.
- **Title, `t-h3`** (serif, clamp(1.375rem, 1.1rem + 1vw, 1.875rem), 1.2): títulos del gráfico y de las fricciones.
- **Entrada, `t-entrada`** (serif, clamp(1.1875rem, 1.05rem + 0.45vw, 1.5rem), 1.45): bajada (46ch), entradas de sección (44ch) y el texto de cada etapa del mazo (48ch).
- **Lectura** (serif, 1.125–1.375rem): las fricciones, las preguntas (1.375rem) y sus respuestas (1.125rem).
- **Body, `t-cuerpo`** (sans, 1.0625rem, 1.6): el texto de la interfaz, el detalle técnico de cada etapa y las celdas de la comparación.
- **Nota, `t-nota`** (sans, 0.9375rem): navegación, botón «siguiente», nota de costos, textos de las cifras, quién hace cada etapa (600) y nombres de desenlace.
- **Mini, `t-mini`** (sans, 400 o 600, 0.8125rem): cabeza y pie de ficha, botón Copiar, encabezados de tabla, epígrafe y pie.
- **Código, `codigo`**, **Dato, `dato`** e **Índice, `indice`** (JetBrains Mono): comandos y rutas, cifras de desenlace, números de sección y de paso.

### Named Rules
**La Regla de la Voz Serif.** La serif es para lo que se lee como voz: titulares, bajada, entradas, texto de lectura y preguntas. Todo lo que se usa (navegación, botones, rótulos, tabla, notas) va en la sans.

**La Regla de la Monoespaciada Honesta.** JetBrains Mono solo para lo que se copia, se mide o se indexa.

**La Regla de la Cursiva Latina.** La cursiva existe solo para el nombre científico, *Astronotus ocellatus*, y siempre en la serif.

## Layout

Una columna de 82rem (`ancho`) centrada con `--margen`, que es el mayor entre `espacio` y la mitad del sobrante.

### Pantallas
Cada tramo con `data-guia` es una idea. Casi todos son una **pantalla** (`.pantalla`): miden el alto grande de la ventana (`100lvh`, con `100vh` como alternativa) menos la cabecera, centran su contenido y encajan al bajar con `scroll-snap-align: start`. Encajan con el alto chico (`svh`, vía `scroll-margin-bottom`), como en PonleNota. El encaje es `proximity`, y solo existe en páginas con pantallas (`html:has(.pantalla)`): `mandatory` atraparía el mazo y lo que no cabe, y en una página corta como la 404 el único encaje sería el final del pie. `scroll-padding-top` deja la cabecera fuera de cada salto.

| Tramo | Forma | Contenido |
| --- | --- | --- |
| Inicio (`#inicio`) | pantalla | h1, bajada y Óscar. Óscar se mide por el alto que queda para que la portada quepa entera; desde 64rem, el texto a la izquierda (5fr) y Óscar a la derecha (6fr) |
| Instalar (`#instalar`) | pantalla | la ficha y, debajo, las tres cifras. Es el destino de «Instalar» |
| 01 Cómo funciona (`#metodo`) | tramo largo que encaja | número, título, entrada, el mazo de ocho etapas y la nota de calibración. Encaja en su comienzo con el aire de arriba de una pantalla (`--pantalla-relleno`), así al llegar entran enteros el título, la entrada y la primera tarjeta. En el teléfono, un acordeón |
| 02 Informe (`#informe`) | pantalla | título, entrada, gráfico y fricciones, sin huecos |
| 03 Comparación (`#enjambre`) | pantalla | el panel naranja ocupa la pantalla, enmarcado 1rem por la noche. En el teléfono, el aspecto a todo el ancho y las dos respuestas lado a lado, con los nombres de las columnas una vez arriba |
| 04 Preguntas (`#preguntas`) | pantalla | dos columnas desde 48rem. En el teléfono, un acordeón |
| Pie | encaja al final | el título, el óscar recortado y, debajo, el crédito |

Desde 48rem, cada pantalla deja 4.5rem bajo su contenido para el botón «siguiente». En una laptop baja (desde 64rem de ancho y hasta 56rem de alto), los títulos de todas las secciones bajan a `t-cifra` y las tarjetas del mazo, de 24rem a 21rem de alto mínimo: medido en 1280 × 720, al llegar a «Cómo funciona» la primera tarjeta termina 13 px sobre el botón «siguiente».

### Named Rules
**La Regla de una Idea por Pantalla.** Cada pantalla dice una cosa y la centra en lo que se ve. Lo que no cabe en una (el informe en un teléfono, el mazo) se recorre libre, sin que el encaje lo corte.

**La Regla del Acordeón en el Teléfono.** Bajo 48rem, las etapas y las preguntas muestran solo su título, y cada una se abre al tocarlo: la lista entera se ve de un vistazo (ADR 0005). Son `<details>` que el HTML trae abiertos y que `lib/desplegar.js` cierra en el teléfono. Sin script, o desde 48rem, todo está a la vista y el título no es un control. El título mide al menos 44 px y lleva a la derecha un «+» naranja que pasa a «−» al abrir. Una etapa cerrada esconde también su viñeta. Medido a 390 × 844, la portada baja de 14.519 a 7.861 px.

### El mazo
Las ocho etapas de «Cómo funciona» son tarjetas (superficie, borde `linea`, `radio-panel`): la pregunta, la exploración por lotes, los descubrimientos, los perfiles, la coherencia, el render, la simulación y el informe. La calibración, opcional, va en una nota bajo el mazo. Al bajar, cada tarjeta se queda arriba (`position: sticky`) y deja que la siguiente suba por encima. Cada una se detiene 0.5rem más abajo que la anterior (`--i`, de 0 a 7, en línea desde la JSX, igual que `--pasos`, cuántas son), así asoma el borde de las de atrás. La pila es posición y no animación: también sale con movimiento reducido.

Solo se apila donde una tarjeta cabe en la ventana: una tarjeta fija más alta que la ventana escondería su final. Eso pasa desde 48rem de ancho con 60rem de alto, y desde 64rem de ancho con 40rem. En el teléfono las tarjetas miden entre 40 y 80rem y nunca caben, así que van una tras otra y cerradas: un acordeón con el número en una columna de 2rem y 0.5rem entre tarjetas. Medido con Playwright de 320 a 1920 px, la más alta es la de los lotes: 47,7rem a 768 px, 32,6rem a 1024 px y 33,8rem desde 1280 px. Con su lugar en el mazo (`--i` 1), queda a 5,6rem del borde de arriba y cabe en 60rem y en 40rem de alto. Desde 64rem, cada tarjeta va en dos columnas: el número, el texto (5fr) y la viñeta (6fr).

### Pie
El título, en `t-pie`, y debajo de todo una franja con el crédito, el año, la documentación, el repositorio y Volutus, bajo una línea `linea`. El óscar recortado va pegado al borde derecho y a esa línea, donde la foto lo corta, y pasa por delante del final del título. Tapa parte de la última letra, nunca una entera: entre un tercio y dos tercios de ella, medido de 320 a 860 px y de 1024 a 1920 px.
- **Bajo 64rem**, van uno tras otro: el título, el óscar y la franja. La foto ocupa el ancho y sube `25vw` menos `2rem` sobre la última línea del título. El descuento es porque bajo 377 px el título no se achica más y llega más lejos.
- **Desde 64rem**, el título y el óscar van lado a lado y la franja ocupa todo el ancho: el crédito a la izquierda; el año, los enlaces y Volutus a la derecha. La columna del título mide 5 veces su letra y el pez se corre 0.6 letras hacia él, así el cruce es el mismo a cualquier ancho. Mide hasta 64rem.

Ningún enlace queda bajo el pez. El pie recorta lo que asoma por el borde mientras el pez entra nadando, para que la página nunca se desplace de lado.

### Otros
- **Encabezado de sección:** el número en `indice` naranja sobre una regla `linea`, con 2rem debajo.
- **Secciones desde 64rem:** 7fr y 5fr con 3rem entre columnas. El informe: el h2 y el gráfico a la izquierda; la entrada y las fricciones a la derecha.
- **Cabecera:** entre 80 y 90rem, los enlaces van más juntos (1.25rem). Bajo 80rem se ocultan las anclas de la portada y queda Documentación: en alemán y en francés no caben antes. Bajo 48rem también se ocultan Documentación y GitHub, a los que se llega por la ficha y por el pie, y el nombre de la marca se esconde si no cabe junto a Instalar, el tema y el idioma. Nunca se parte en dos filas.
- **Objetivos táctiles:** 44px de alto mínimo en enlaces de navegación, botones y el botón «siguiente».

## Elevation & Depth

El sistema es plano: sin sombras, vidrio ni degradados. La profundidad la dan la noche, la superficie con su borde y el panel naranja. En el mazo, las tarjetas de atrás retroceden (escala) y se apagan (una capa de noche), solo donde hay líneas de tiempo de scroll. El único `box-shadow` es el anillo de recorte del punto del gráfico.

## Shapes

Radios suaves: 0.75rem (`radio`) en la ficha, las viñetas y el gráfico; 0.5rem (`radio-boton`) en el botón Copiar y en el salto; 1.5rem (`radio-panel`) en el panel y en las tarjetas del mazo. La píldora va en GitHub, Instalar y el botón «siguiente». Círculos para los números de paso y el punto del gráfico. Las fotos de los óscares van recortadas del fondo, con alfa: no tienen esquinas.

## Components

### Buttons
**Copiar** es la acción principal: naranja con texto tinta, mínimo 8.5rem por 44px. Al pasar el cursor pasa a perla en 160ms y al presionarlo se encoge a `scale(0.97)`. Confirma con «Copiado» durante 2 s en el mismo lugar y lo anuncia en una región `status`. Si falla, muestra un borde discontinuo y «Selecciónalo».

**Instalar** y **GitHub** (en la cabecera): píldoras de 44px. Instalar va en naranja; GitHub, contorneada y con su marca. Las dos se encogen a `scale(0.97)` al presionarlas.

**Tema claro** (`lib/tema.js`): un círculo de 44px con borde `linea`, a la derecha de Instalar, siempre a la vista. Muestra el sol de noche y la luna de día (Primer Octicons). Es un botón de dos estados: su nombre, «Tema claro», no cambia, y `aria-pressed` dice si está puesto. Sin JavaScript no se ve.

**Siguiente** (`lib/guia.js`): píldora fija abajo al centro, de 18rem y 44px, sobre la noche, con borde `linea`, texto perla en `t-nota` y una flecha naranja. Viene oculta en el HTML. El script la muestra desde 48rem, la lleva al tramo que sigue al que cruza la mitad de la ventana y la oculta en el último y en el pie. Al pasar el cursor se rellena de perla.

### Marca de GitHub
El ícono `mark-github` de Primer Octicons (MIT), en SVG en línea y en el color del texto, junto a cada enlace al repositorio: el de la cabecera, el de la ficha y el del pie. Es decorativo; el nombre del enlace lo dice su texto.

### Logotipo de Volutus
El logotipo completo, la palabra y la ola, tal como lo dibuja su kit de marca, en SVG en línea. Enlaza a volutus.cl y cierra la franja del pie en la esquina derecha, lejos del copyright. Bajo 48rem la franja va al centro y el logotipo queda en su propio renglón, debajo de los enlaces. Mide 6.5rem de ancho (su mínimo es 100 px): así sus letras quedan del alto de las mayúsculas de la fila y en su misma línea, y la ola se asoma por encima. Va en blanco sobre el oscuro y en negro sobre el claro, las versiones que pide su manual, y no se recolorea. Con el cursor encima, sus tres colores pasan por la ola, como en su sitio.

### Cards / Containers
- **Ficha «Instalar y usar»:** una terminal con los dos comandos de instalación y el primer uso, cada uno con su botón Copiar. Hay una sola, en la pantalla de instalar.
- **Tarjetas del mazo:** ver «El mazo». Dentro, la viñeta va sobre la noche. El texto del paso va en perla; quién lo hace y su detalle técnico, en perla apagada.
- **Viñetas:** cada una dibuja una etapa de la corrida de ejemplo (Taller Brisa) con datos de la página, sin cifras nuevas. Son la pregunta en Claude Code, los tres lotes que leen el código en paralelo (cada uno con lo que encontró y su cita), los archivos de los descubrimientos (los mismos hallazgos, unidos), la ficha de un perfil, las reglas de coherencia, lo que el render ve en un celular, cien personas en diez filas y la carpeta que deja la corrida. Las listas (descubrimientos, coherencia, render y carpeta) son un solo componente, `VinetaLista`.
- **Ficha de perfil:** arriba, la base de nueve rasgos en su combinación más común, en una grilla de dos columnas (tres desde 26rem de ficha), con el nombre en perla apagada y el valor en perla. Debajo, tras una regla `linea`, lo que sumó la búsqueda en el código: un rasgo por renglón, con un «+» en `color-acento` y su `archivo:línea` en perla apagada.
- **Tarjeta del gráfico:** superficie, borde `linea`, radio `radio`.

### Navigation
- **Cabecera:** fija arriba, sobre la noche, con borde inferior `linea`. El logo es Óscar entero y recortado del fondo (`/oscar-logo-88.webp`, con la de 132 para 3x, a 2.75rem), girado como el de la portada, y el nombre va en la serif, clamp(1.375rem, 7vw, 1.75rem): solo se achica en los teléfonos angostos, para no pisar el botón de GitHub. Sobre el borde, una línea naranja de 1px marca cuánto se leyó.
- **Anclas:** Cómo funciona, Informe, Comparación y Preguntas. Al pasar el cursor se barre una línea perla debajo. Documentación va a continuación, con el mismo estilo. En el teléfono se llega a ella por la ficha de instalar y por el pie.
- **Enlaces que salen del sitio** (GitHub, Pexels, Wikimedia y la licencia): se abren en otra pestaña con `EnlaceExterno` (`target="_blank"`, `rel="noopener"`), que lo avisa en texto oculto, «(se abre en otra pestaña)», para los lectores de pantalla. Las anclas y los enlaces internos se quedan en la misma pestaña, para no partir el recorrido.

- **Idioma:** el último de la cabecera, un botón de 44px con el globo de Octicons y el código del idioma actual («ES»). Abre una lista con `popover` nativo, sin JavaScript, que cuelga bajo la esquina de la cabecera. El idioma actual se marca en naranja, con peso 600 y un punto, no solo con color. Al elegir otro se conserva la sección que se lee. Donde no hay `popover` el botón no se ve. El pie no repite la lista.

### Fila de desenlace
El gráfico de intervalos: la mediana en `dato` y una regla con la banda p5–p95 en aleta y el punto de la mediana en naranja. La fila de pérdida pasa a `color-perdida`.

## Documentación

`/documentacion` es una sola página larga, para consultar y no para recorrer: no tiene pantallas, encaje, escenas ni número de sección. Su contenido sale de Markdown (ADR [0002](docs/architecture/decisions/0002-documentacion-en-una-pagina-desde-markdown.md)).

- **Índice (`.indice`):** 20 secciones en cuatro grupos, todas a la vista. Desde 64rem va a la izquierda (14rem), fijo bajo la cabecera y con su propio scroll. La sección que se lee lleva una barra naranja, perla y peso 600 (`lib/indice.js`). Bajo 64rem va arriba: una regla `linea` separa cada tema, con 1.75rem de aire a cada lado y su nombre en la serif (`t-h3`), para que se lea como cuatro grupos y no como veinte enlaces seguidos. Desde 40rem, el nombre va a la izquierda de sus enlaces.
- **Botón «Índice» (`.al-indice`):** bajo 64rem, una píldora de 44px pegada al pie de la ventana mientras dura el texto. Es solo CSS (`position: sticky`).
- **Títulos:** h1 en `t-h2`, secciones en `t-cifra`, apartados en `t-h3` (serif) y subapartados en `t-cuerpo` con peso 600 (sans). Cada uno enlaza a su ancla. El código dentro de un título hereda su letra.
- **Texto:** en la sans, `t-cuerpo`, a 72ch como máximo. Es texto de consulta, no voz. Las tablas y el código usan todo el ancho.
- **División:** una regla de 1px `linea` separa cada sección de la anterior, con el mismo aire a los dos lados.
- **Apartados (`.apartados`):** una sección con cinco o más abre con su propio índice, entre dos reglas.
- **Bloque de código (`.bloque`):** la ficha de instalar, con un rótulo que dice dónde va (Terminal, Claude Code, TOML, JSON o Salida) y su botón Copiar contorneado. Hay decenas: en naranja, el acento dejaría de marcar la acción. La salida del motor no se copia. Una línea larga se desplaza dentro de su bloque.
- **Tablas (`.tabla`):** separadas con reglas `linea`. Bajo 48rem cada fila es una tarjeta: la primera celda hace de título y, desde tres columnas, las demás dicen la suya. Una ruta larga baja de renglón tras un separador, nunca a mitad de palabra.
- **Objetivos:** 44px en todo enlace del índice. Solo desde 64rem y con un puntero fino bajan a 1.875rem, para que el índice quepa en la ventana.
- **Saltos:** inmediatos. Un desplazamiento suave por decenas de pantallas no dice nada.

## Movimiento

Todo vive en `@media screen and (prefers-reduced-motion: no-preference)`. Fuera de ese bloque, o impresa, la página sale quieta y completa. Ningún `filter` se anima: desenfocar una foto grande bloqueaba el hilo principal en un teléfono (ADR 0001).

**Al cargar** (una vez por visita):

| Elemento | Empieza | Dura | Movimiento |
| --- | --- | --- | --- |
| h1 | — | — | quieto bajo 64rem: es el candidato a LCP |
| Óscar | 0 ms | 1400 ms | entra nadando (`llegar`, curva `--nado`): el marco de la foto sube desde abajo a la izquierda (`translate(-2rem, 1.25rem)`, `rotate(-4deg)`, escala 0.94), en un solo movimiento, y al llegar se queda quieto. Los 2rem son el hueco mínimo entre columnas: nunca pisa el texto |
| Luces | 0 ms | 1100 ms | se encienden: una capa de noche (`.lamina-foto::after`), pegada al marco, va de 0.94 a 0 de opacidad. La foto nunca se desvanece: se pinta desde el primer cuadro, porque es el LCP |
| Bajada | 120 ms | 700 ms | fundido y subida de 0.5rem |
| Epígrafe | 600 ms | 400 ms | fundido |
| Logo | 700 ms | 900 ms | el Óscar del logo entra nadando desde la izquierda (`acomodarse`: 1rem, `rotate(-10deg)`, escala 0.9 y fundido), da un coletazo a los 540 ms y se queda junto al nombre |
| «Siguiente» | al mostrarse | 400 ms | fundido y subida de 0.5rem |

**Al cargar, desde 64rem**, donde el texto va a la izquierda de Óscar, él sale de fuera de la pantalla, pasa por delante del texto y lo descubre a su paso:

| Elemento | Empieza | Dura | Movimiento |
| --- | --- | --- | --- |
| Óscar | 0 ms | 1800 ms | cruza desde `translateX(-100vw)` (`cruzar`, curva `--nado`), sin la capa de noche, que sería un rectángulo negro sobre el texto |
| h1 y bajada | 0 ms | 1800 ms | quietos, tras una máscara que recorre lo mismo que Óscar, a la par (`descubrir`). Su borde, un difuminado de 12rem, termina a la mitad del pez (`min(67vw, 61rem)` desde el comienzo del texto): siempre va tapado por su cuerpo. El h1 lleva 0.25em de relleno, compensado con margen, para que la máscara no corte las letras |
| Epígrafe | 1000 ms | 400 ms | fundido, y termina antes que Óscar |

**Atado al scroll** (`@supports (animation-timeline: view())`, curva `--salida`; sin timelines, como en Safari 18 o Firefox, todo queda quieto y visible):
- El número y la regla de cada sección se barren de izquierda a derecha.
- Cada h2 (salvo el del panel) sube desde detrás de una máscara.
- Las entradas, la ficha, las cifras, el gráfico, las fricciones y las preguntas suben 1.5rem con un fundido, entre el 0 % y el 75 % de su entrada. El orden lo da su lugar en la pantalla.
- El panel naranja se abre de `inset(4% 3%)` a entero. Su contenido no entra aparte.
- Óscar, al irse, sube 4rem, baja a escala 0.94 y a 0.25 de opacidad: se hunde en la noche.
- El pez del pie entra un 4 % desde la derecha, con un fundido.
- En el mazo, cada tarjeta que queda atrás baja de escala (1,5 % por tarjeta encima: con ocho, la del fondo queda al 89,5 %) y se apaga hasta 0.45, cada una en su tramo de la lista, que se parte en `--pasos` tramos iguales. La última no cambia.
- La línea de progreso de la cabecera crece con el scroll de toda la página (`scroll()`).

**Escenas** (con tiempo propio; `lib/revelar.js` pasa cada `[data-escena]` de `espera` a `vista` la primera vez que se ve a la mitad). Cada recorte declara su estado final, porque de un recorte a ninguno no hay transición:

| Escena | Qué cuenta |
| --- | --- |
| La pregunta | se teclea de a una letra (`steps(--letras)`, 1100 ms), solo donde cabe en una línea; después aparece «statfish contexto mide el repositorio» |
| Los lotes | las barras de los tres lotes se llenan a la vez, parejas y cada una a su ritmo (700, 400 y 550 ms); al llenarse, llegan los hallazgos de ese lote, uno tras otro (cada 70 ms), y a los 900 ms el pie |
| El perfil | primero la base; a los 400 y 550 ms llegan, uno tras otro, los rasgos que sumó la búsqueda |
| La población | el motor sortea fila por fila (`steps(10)`, 800 ms); después, la leyenda |
| Las listas | las filas se escriben una tras otra (0, 70, 130, 180 y 220 ms) y después aparece el pie: los descubrimientos, la coherencia, el render y el informe |
| El gráfico | cada banda nace en su mediana y se abre hasta p5 y p95 en 800 ms, fila por fila |

**Al cambiar de tema** (`lib/tema.js`): la página con el tema nuevo se abre en un círculo, como una gota en el agua, desde el centro del botón hasta la esquina más lejana, en 700 ms con la curva `--nado` (`propagar`). Es una transición de vista: la página anterior espera quieta debajo. Donde no existe, el cambio es inmediato.

**Con el cursor encima** (`lib/ola.js`): los tres colores de Volutus pasan una vez por la ola de su logotipo, de la cola a la punta, en 1200 ms cada uno y con 120 ms entre uno y otro, la línea de arriba primero. Es el mismo gesto de su sitio. La pasada termina aunque el cursor se vaya.

## Imágenes

- **Óscar** (portada, logo, favicon y og.png): la foto de Daniel Franco en Pexels, sobre negro puro. En la portada, el logo y el favicon va recortado del fondo con BiRefNet, con el casi negro llevado a #000 en una rampa, y reducido en premultiplicado para que el borde no se ensucie. En los tres va girado 12° a la izquierda, para que nade horizontal (en la foto mira hacia abajo). La portada va a 640, 800, 960, 1200 y 1440 px en AVIF (calidad 50) y WebP (78), con alfa, dentro de un `<picture>` con `fetchPriority="high"`; la de 1440 pesa 58 KB en AVIF. El logo va a 88 y 132 px en WebP con alfa. El favicon y og.png siguen sobre negro, sin alfa, y og.png conserva el ángulo de la foto.
- **El óscar del pie** (Jón Helgi Jónsson, Wikimedia Commons, CC BY-SA 3.0): la versión de 2020 con la sombra rescatada de la de 2006 (la de 2020 aplastó a negro el cuerpo en sombra), sombras levantadas con una curva suave, reescalado con Real-ESRGAN y mezclado con el original para no perder la textura, recortado del fondo con BiRefNet incluido el cuerpo en sombra que llega a los bordes del encuadre, sin reconstruir nada, y exportado con alfa en AVIF y WebP a 800, 1200 y 1600 px. Diferido. El crédito dice cada cambio, como pide su licencia.
- Cada archivo guarda su procedencia en su `.json`; los originales están en `../docs/marca/`.

## Do's and Don'ts

### Do:
- **Muestra** a Óscar recortado sobre el fondo del tema, sin nada encima.
- **Usa** a Óscar entero como logo junto al nombre.
- **Acredita** las fotos: la de Pexels en el epígrafe y la de Commons en el pie, con autor, fuente, licencia y cambios.
- **Toma** cada color de `src/styles/main.css`, definido en los dos temas; una prueba impide escribir colores a mano.
- **Escribe** la voz en la serif y la interfaz en la sans.
- **Centra** cada idea en su pantalla y deja libre lo que no cabe.
- **Cuenta** cada paso con su viñeta, con datos de la página, nunca con cifras nuevas.
- **Separa** con reglas de 1px `linea`, no con cajas.
- **Confirma** una acción en el mismo lugar y sin mover nada.
- **Muestra** cada cifra con su intervalo.
- **Mantén** 44px de alto mínimo en lo que se toca y el foco de 3px.
- **Respeta** `prefers-reduced-motion`: con movimiento reducido, la página queda quieta y completa.

### Don't:
- **No** muevas el titular ni desvanezcas la foto de Óscar. Desde 64rem, el titular solo espera a que Óscar lo descubra.
- **No** le sumes a la llegada de Óscar un coletazo, un rebote ni un vaivén: es un solo movimiento.
- **No** animes `filter`.
- **No** pongas texto en gris aleta sobre la superficie.
- **No** dejes un recorte sin su estado final: de `inset()` a `none` no hay transición.
- **No** uses `color-perdida` para nada que no sea lo que se pierde.
- **No** pongas sombras, vidrio, brillos ni degradados.
- **No** uses la perla como fondo de un bloque.
- **No** uses cursiva fuera del nombre en latín, ni JetBrains Mono en títulos o texto corrido.
- **No** escondas contenido tras acordeones, pestañas o hover.
- **No** hagas entrar nada desde escala 0, y nada se anima con `transition: all`.
- **No** dejes que algo asome por el borde y haga que la página se desplace de lado.
