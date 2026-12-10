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
  pie-invitacion:
    textColor: "{colors.color-texto}"
    typography: "{typography.t-entrada}"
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
    typography: "{typography.t-mini}"
  paso-detalle:
    textColor: "{colors.color-texto-secundario}"
    typography: "{typography.t-nota}"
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
  codigo-linea-marcada:
    textColor: "{colors.color-perdida}"
    typography: "{typography.indice}"
  friccion-id:
    textColor: "{colors.color-perdida}"
    typography: "{typography.indice}"
---

# Design System: Statfish

Fuente única de los tokens: `src/styles/main.css`. Los nombres del frontmatter son los de las propiedades CSS sin el `--`. Hay un solo tema: los tokens se definen una vez en `:root`. La decisión sobre el recorrido, el mazo y el movimiento está en el [ADR 0001](docs/architecture/decisions/0001-portada-guiada-mazo-y-movimiento.md).

## Overview

**Creative North Star: "La noche de estudio"**

Statfish vive en la noche donde se fotografía a Óscar: un óscar naranja y perla, con manchas negras, sobre negro de estudio. Toda la página es ese negro, así que las fotos se funden con ella sin un borde visible. La voz es la de Claude, en una serif cálida con tamaño óptico para titulares y lectura, y una sans limpia para la interfaz.

La portada es un recorrido, como el de PonleNota: una idea por pantalla, con su contenido centrado en el alto visible, encaje suave al bajar y un botón «siguiente». «Cómo funciona» es un mazo de tarjetas que se apilan, y cada viñeta cuenta su paso la primera vez que se ve. La página cierra con un óscar recortado que pasa por delante del final del título del pie.

Las referencias son los sitios oscuros y editoriales: Inkfish (solo negro y claro, tipografía enorme), Evervault (una herramienta para desarrolladores que gira en torno a una idea) y Family of Fish (la fotografía como protagonista).

El color sale de la foto: el negro del fondo, la perla del cuerpo para el texto, el naranja del jaspeado para la acción y los datos, el gris de la aleta para la banda del gráfico y el rojo del ojo solo para lo que se pierde.

**Key Characteristics:**
- Un solo tema oscuro, igual en tema claro y oscuro: la noche de la foto es la página.
- Una idea por pantalla: cada tramo mide el alto de la ventana bajo la cabecera y centra lo que lleva.
- La serif para la voz (titulares, bajada, entradas, texto de lectura) y la sans para la interfaz.
- Secciones numeradas 01–04 con un contador CSS, el título grande a la izquierda y la entrada a la derecha.
- Plano: sin sombras ni degradados. La profundidad la dan la noche, la superficie y el panel naranja.
- Movimiento en dos relojes: lo que llega, atado al scroll; lo que se cuenta, con su propio tiempo. Con movimiento reducido, nada se mueve.

## Colors

Una paleta medida en las fotos. Todos los pares de texto y fondo superan 4,5:1.

### Primary
- **Naranja del jaspeado** (`color-acento`, #d86925): la acción y el dato. Relleno de los botones Copiar e Instalar con texto tinta (5,26:1), el prompt `>` de Claude Code, las personas que logran su objetivo en la viñeta de la población, enlaces, números de sección y de paso, la flecha del botón «siguiente», la línea de progreso de lectura, la mediana del gráfico, la selección de texto y el foco. Se lee como texto sobre la noche (5,97:1) y sobre la superficie (5,51:1).

### Secondary
- **Rojo del ojo** (`color-perdida`, #ec6a52): solo marca lo que se pierde. Es la fila «Se pierde por el código», su cifra y su punto, los identificadores de fricción y la línea de código de una fricción (6,75:1 sobre la noche).

### Neutral
- **Noche** (`color-fondo`, #000000): la página entera, el `theme-color`, el fondo de las viñetas dentro de las tarjetas del mazo, el botón «siguiente» y la capa que se desvanece sobre Óscar al cargar.
- **Superficie** (`color-superficie`, #0e0d10): el fondo de la ficha, del gráfico y de las tarjetas del mazo, y el anillo de recorte del punto del gráfico.
- **Línea** (`color-linea`, #3d3b40): reglas de 1px y bordes de tarjetas, de la cabecera, del botón GitHub y del botón «siguiente».
- **Aleta** (`color-aleta`, #7a777b): la banda p10–p90 (4,39:1 sobre la superficie), las personas que no logran su objetivo y el prompt `$` de la terminal. **No es texto sobre la superficie**: ahí no llega a 4,5:1.
- **Perla** (`color-texto`, #eae1ca): el texto principal (16,12:1 sobre la noche), el texto de cada paso del mazo, la invitación del pie y el botón Copiar al pasar el cursor o al confirmar.
- **Perla apagada** (`color-texto-secundario`, #a9a395): bajada, entradas, notas, quién hace cada paso, su detalle técnico, respuestas, ejes y pie (8,36:1 sobre la noche).
- **Tinta** (`color-tinta`, #141316): el texto sobre el naranja y sobre la perla (14,21:1).

### Named Rules
**La Regla de la Noche Única.** Hay un solo tema. La página es la noche de la foto en tema claro y en oscuro, y declara `color-scheme: dark`. Ningún bloque redefine los tokens.

**La Regla del Jaspeado.** El naranja es acción y dato. Es fondo una sola vez, en el panel de la comparación (03), y nunca es decoración.

**La Regla del Panel Naranja.** La comparación con un enjambre es el argumento que convence y la única sección en un panel: fondo naranja, radio `radio-panel` y todo en tinta. La jerarquía se hace con peso, no con color, y la selección se invierte.

**La Regla del Ojo Rojo.** `color-perdida` marca solo lo que se pierde. Nunca decora ni señala una acción.

**La Regla de Todo a la Vista.** Quien llega no tiene que abrir ni adivinar para entender: el primer pantallazo dice qué es Statfish y muestra a Óscar, la siguiente pantalla dice cómo empezar, las respuestas están abiertas y «Instalar» nunca sale de la cabecera.

**La Regla del Foco Naranja.** El anillo de foco (3px, separado 3px) es naranja.

## Typography

**Voz:** Newsreader (Production Type, OFL), con su eje de tamaño óptico y un solo peso, 400 (`newsreader-latin.woff2`, 58 KB). La cursiva se carga aparte, fija en 400, solo para el nombre en latín.
**Interfaz:** Hanken Grotesk (OFL), variable de 400 a 700 (`hanken-grotesk-latin.woff2`, 21 KB).
**Código:** JetBrains Mono (OFL), variable de 100 a 800.

**Character:** es la tipografía de Claude en versión libre. Claude escribe sus respuestas en Anthropic Serif y su interfaz va en Anthropic Sans; esas fuentes son privativas y no tienen licencia pública. Newsreader y Hanken Grotesk son lo más cercano con licencia abierta. La serif tiene un solo peso: la jerarquía la hace el tamaño, y el tamaño óptico la ajusta sola (más contraste en los titulares, más cuerpo en el texto). `font-synthesis: none` impide que el navegador la engruese o la incline a la fuerza.

Las dos fuentes de la primera pantalla (Newsreader y Hanken) se precargan con `font-display: optional`, que no mueve nada. JetBrains Mono no está en la primera pantalla: no se precarga y va con `swap`, y su cambio queda fuera de la vista.

### Hierarchy
- **Portada** (serif, clamp(2.75rem, 1.2rem + 5.4vw, 6.25rem); desde 64rem, clamp(3.5rem, 1rem + 4.2vw, 5.5rem); 1; −0.025em): el h1, máximo 18ch, 13ch desde 64rem. No pasa de 6.5rem.
- **Pie, `t-pie`** (serif, clamp(3.25rem, 1.6rem + 7vw, 8.5rem), 0.95): «Pon a Óscar a investigar tu repo». Su tamaño mide también el cruce con el pez.
- **Headline, `t-h2`** (serif, clamp(2.5rem, 1.4rem + 4vw, 4.75rem), 1.02, −0.02em): títulos de sección, máximo 16ch. En una pantalla de escritorio baja (menos de 56rem de alto) bajan a `cifra`.
- **Cifra, `cifra`** (serif, clamp(2.25rem, 1.5rem + 2.6vw, 3.75rem)): las tres cifras de la pantalla de instalar y, desde 64rem, el título del panel.
- **Title, `t-h3`** (serif, clamp(1.375rem, 1.1rem + 1vw, 1.875rem), 1.2): títulos de paso, del gráfico y de las fricciones.
- **Entrada, `t-entrada`** (serif, clamp(1.1875rem, 1.05rem + 0.45vw, 1.5rem), 1.45): bajada (46ch), entradas de sección (44ch) e invitación del pie (34ch).
- **Lectura** (serif, 1.125–1.375rem): el texto de cada paso, las fricciones, las preguntas (1.375rem) y sus respuestas (1.125rem).
- **Body, `t-cuerpo`** (sans, 1.0625rem, 1.6): el texto de la interfaz y las celdas de la comparación.
- **Nota, `t-nota`** (sans, 0.9375rem): navegación, botón «siguiente», nota de costos, textos de las cifras, detalle técnico de un paso y nombres de desenlace.
- **Mini, `t-mini`** (sans, 400 o 600, 0.8125rem): cabeza y pie de ficha, botón Copiar, quién hace cada paso, encabezados de tabla, epígrafe y pie.
- **Código, `codigo`**, **Dato, `dato`** e **Índice, `indice`** (JetBrains Mono): comandos y rutas, cifras de desenlace, números de sección y de paso.

### Named Rules
**La Regla de la Voz Serif.** La serif es para lo que se lee como voz: titulares, bajada, entradas, texto de lectura, preguntas y la invitación del pie. Todo lo que se usa (navegación, botones, rótulos, tabla, notas) va en la sans.

**La Regla de la Monoespaciada Honesta.** JetBrains Mono solo para lo que se copia, se mide o se indexa.

**La Regla de la Cursiva Latina.** La cursiva existe solo para el nombre científico, *Astronotus ocellatus*, y siempre en la serif.

## Layout

Una columna de 82rem (`ancho`) centrada con `--margen`, que es el mayor entre `espacio` y la mitad del sobrante.

### Pantallas
Cada tramo con `data-guia` es una idea. Casi todos son una **pantalla** (`.pantalla`): miden el alto grande de la ventana (`100lvh`, con `100vh` como alternativa) menos la cabecera, centran su contenido y encajan al bajar con `scroll-snap-align: start`. Encajan con el alto chico (`svh`, vía `scroll-margin-bottom`), como en PonleNota. El encaje es `proximity`, y solo existe en páginas con pantallas (`html:has(.pantalla)`): `mandatory` atraparía el mazo y lo que no cabe, y en una página corta como la 404 el único encaje sería el final del pie. `scroll-padding-top` deja la cabecera fuera de cada salto.

| Tramo | Forma | Contenido |
| --- | --- | --- |
| Inicio (`#inicio`) | pantalla | h1, bajada y Óscar. Óscar se mide por el alto que queda para que la portada quepa entera; desde 64rem, el texto a la izquierda (5fr) y Óscar a la derecha (6fr) |
| Instalar (`#instalar`) | pantalla | la ficha y, debajo, las tres cifras. Es el destino de «Instalar» y de «dos comandos» |
| 01 Cómo funciona (`#metodo`) | tramo largo | número, título, entrada y el mazo |
| 02 Informe (`#informe`) | pantalla | título, entrada, gráfico y fricciones, sin huecos |
| 03 Comparación (`#enjambre`) | pantalla | el panel naranja ocupa la pantalla, enmarcado 1rem por la noche |
| 04 Preguntas (`#preguntas`) | pantalla | dos columnas desde 48rem |
| Pie | encaja al final | el texto, el título y el óscar recortado |

Desde 48rem, cada pantalla deja 4.5rem bajo su contenido para el botón «siguiente».

### Named Rules
**La Regla de una Idea por Pantalla.** Cada pantalla dice una cosa y la centra en lo que se ve. Lo que no cabe en una (el informe en un teléfono, el mazo) se recorre libre, sin que el encaje lo corte.

### El mazo
Los cuatro pasos de «Cómo funciona» son tarjetas (superficie, borde `linea`, `radio-panel`) que, al bajar, se quedan arriba (`position: sticky`) y dejan que la siguiente suba por encima. Cada una se detiene 0.75rem más abajo que la anterior (`--i`, de 0 a 3, en línea desde la JSX), así asoma el borde de las de atrás. La pila es posición y no animación: también sale con movimiento reducido. Solo se apila donde una tarjeta cabe en la ventana (46rem de alto, o 34rem desde 64rem de ancho): una tarjeta fija más alta que la ventana escondería su final. Desde 64rem, cada tarjeta va en dos columnas: el número, el texto (5fr) y la viñeta (6fr).

### Pie
El texto arriba (la invitación, el crédito, el año y el repositorio) y el título abajo, en `t-pie`. El óscar recortado va pegado al borde derecho y al de abajo, donde la foto lo corta, y pasa por delante del final del título:
- **Bajo 64rem**, la foto ocupa la fila y sube `22vw` sobre la última línea del título.
- **Desde 64rem**, la columna del texto mide 5 veces la letra del título y el pez se corre 0.8 letras hacia él, así el cruce es el mismo a cualquier ancho. Mide hasta 64rem.

Ningún enlace queda bajo el pez. El pie recorta lo que asoma por el borde mientras el pez entra nadando, para que la página nunca se desplace de lado.

### Otros
- **Encabezado de sección:** el número en `indice` naranja sobre una regla `linea`, con 2rem debajo.
- **Secciones desde 64rem:** 7fr y 5fr con 3rem entre columnas. El informe: el h2 y el gráfico a la izquierda; la entrada y las fricciones a la derecha.
- **Cabecera:** bajo 64rem se ocultan las anclas; bajo 48rem, GitHub queda solo con su marca, en un botón de 44 × 44. Nunca se parte en dos filas.
- **Objetivos táctiles:** 44px de alto mínimo en enlaces de navegación, botones y el botón «siguiente».

## Elevation & Depth

El sistema es plano: sin sombras, vidrio ni degradados. La profundidad la dan la noche, la superficie con su borde y el panel naranja. En el mazo, las tarjetas de atrás retroceden (escala) y se apagan (una capa de noche), solo donde hay líneas de tiempo de scroll. El único `box-shadow` es el anillo de recorte del punto del gráfico.

## Shapes

Radios suaves: 0.75rem (`radio`) en la ficha, las viñetas y el gráfico; 0.5rem (`radio-boton`) en el botón Copiar y en el salto; 1.5rem (`radio-panel`) en el panel y en las tarjetas del mazo. La píldora va en GitHub, Instalar y el botón «siguiente». Círculos para los números de paso y el punto del gráfico. Las fotos van rectangulares, salvo el óscar del pie, que va recortado del fondo.

## Components

### Buttons
**Copiar** es la acción principal: naranja con texto tinta, mínimo 8.5rem por 44px. Al pasar el cursor pasa a perla en 160ms y al presionarlo se encoge a `scale(0.97)`. Confirma con «Copiado» durante 2 s en el mismo lugar y lo anuncia en una región `status`. Si falla, muestra un borde discontinuo y «Selecciónalo».

**Instalar** y **GitHub** (en la cabecera): píldoras de 44px. Instalar va en naranja; GitHub, contorneada y con su marca. Las dos se encogen a `scale(0.97)` al presionarlas.

**Siguiente** (`lib/guia.js`): píldora fija abajo al centro, de 18rem y 44px, sobre la noche, con borde `linea`, texto perla en `t-nota` y una flecha naranja. Viene oculta en el HTML. El script la muestra desde 48rem, la lleva al tramo que sigue al que cruza la mitad de la ventana y la oculta en el último y en el pie. Al pasar el cursor se rellena de perla.

### Marca de GitHub
El ícono `mark-github` de Primer Octicons (MIT), en SVG en línea y en el color del texto, junto a cada enlace al repositorio: el de la cabecera, el de la ficha y el del pie. Es decorativo; el nombre del enlace lo dice su texto.

### Cards / Containers
- **Ficha «Instalar y usar»:** una terminal con los dos comandos de instalación y el primer uso, cada uno con su botón Copiar. Hay una sola, en la pantalla de instalar.
- **Tarjetas del mazo:** ver «El mazo». Dentro, la viñeta va sobre la noche. El texto del paso va en perla; quién lo hace y su detalle técnico, en perla apagada.
- **Viñetas:** cada una dibuja un paso de la corrida de ejemplo con datos de la página, sin cifras nuevas: la pregunta en Claude Code, cinco líneas del archivo de la fricción R3, cien personas en diez filas y la carpeta que deja la corrida.
- **Tarjeta del gráfico:** superficie, borde `linea`, radio `radio`.

### Navigation
- **Cabecera:** fija arriba, sobre la noche, con borde inferior `linea`. El logo es Óscar entero (`/oscar-logo-88.webp`, con la de 132 para 3x, a 2.75rem) y el nombre va en la serif, 1.375rem. Sobre el borde, una línea naranja de 1px marca cuánto se leyó.
- **Anclas:** Cómo funciona, Informe, Comparación y Preguntas. Al pasar el cursor se barre una línea perla debajo.

### Fila de desenlace
El gráfico de intervalos: la mediana en `dato` y una regla con la banda p10–p90 en aleta y el punto de la mediana en naranja. La fila de pérdida pasa a `color-perdida`.

## Movimiento

Todo vive en `@media screen and (prefers-reduced-motion: no-preference)`. Fuera de ese bloque, o impresa, la página sale quieta y completa. Ningún `filter` se anima: desenfocar una foto grande bloqueaba el hilo principal en un teléfono (ADR 0001).

**Al cargar** (una vez por visita):

| Elemento | Empieza | Dura | Movimiento |
| --- | --- | --- | --- |
| h1 | — | — | quieto: es el candidato a LCP |
| Óscar | 0 ms | 1100 ms | se encienden las luces: una capa de noche (`.lamina-foto::after`) va de 0.94 a 0 de opacidad. La foto se pinta desde el primer cuadro |
| Bajada | 120 ms | 700 ms | fundido y subida de 0.5rem |
| Epígrafe | 600 ms | 400 ms | fundido |
| «Siguiente» | al mostrarse | 400 ms | fundido y subida de 0.5rem |

**Atado al scroll** (`@supports (animation-timeline: view())`, curva `--salida`; sin timelines, como en Safari 18 o Firefox, todo queda quieto y visible):
- El número y la regla de cada sección se barren de izquierda a derecha.
- Cada h2 (salvo el del panel) sube desde detrás de una máscara.
- Las entradas, la ficha, las cifras, el gráfico, las fricciones y las preguntas suben 1.5rem con un fundido, entre el 0 % y el 75 % de su entrada. El orden lo da su lugar en la pantalla.
- El panel naranja se abre de `inset(4% 3%)` a entero. Su contenido no entra aparte.
- Óscar, al irse, sube 4rem, baja a escala 0.94 y a 0.25 de opacidad: se hunde en la noche.
- El pez del pie entra un 4 % desde la derecha, con un fundido.
- En el mazo, cada tarjeta que queda atrás baja de escala (3 % por tarjeta encima) y se apaga hasta 0.45. La última no cambia.
- La línea de progreso de la cabecera crece con el scroll de toda la página (`scroll()`).

**Escenas** (con tiempo propio; `lib/revelar.js` pasa cada `[data-escena]` de `espera` a `vista` la primera vez que se ve a la mitad). Cada recorte declara su estado final, porque de un recorte a ninguno no hay transición:

| Escena | Qué cuenta |
| --- | --- |
| La pregunta | se teclea de a una letra (`steps(--letras)`, 1100 ms), solo donde cabe en una línea; después aparece «statfish:explorador empieza a leer» |
| El código | a los 250 ms, el editor marca la línea: número y ondulado pasan a `color-perdida` |
| La población | el motor sortea fila por fila (`steps(10)`, 800 ms); después, la leyenda |
| El informe | los archivos se escriben uno tras otro (0, 70, 130, 180 y 220 ms) y se verifica la corrida |
| El gráfico | cada banda nace en su mediana y se abre hasta p10 y p90 en 800 ms, fila por fila |

## Imágenes

- **Óscar** (portada, logo, favicon y og.png): la foto de Daniel Franco en Pexels, sobre negro puro. Recortada con margen parejo, con el casi negro llevado a #000 en una rampa (sin borde ni bandas). Va a 640, 800, 960, 1200 y 1440 px en AVIF y WebP, dentro de un `<picture>` con `fetchPriority="high"`. La de 1440 pesa 61 KB en AVIF.
- **El óscar del pie** (Jón Helgi Jónsson, Wikimedia Commons, CC BY-SA 3.0): reescalado con Real-ESRGAN, mezclado con el original para no perder la textura, recortado del fondo con BiRefNet y exportado con alfa en AVIF y WebP a 800, 1200 y 1600 px. Diferido. El crédito dice cada cambio, como pide su licencia.
- Cada archivo guarda su procedencia en su `.json`; los originales están en `../docs/marca/`.

## Do's and Don'ts

### Do:
- **Muestra** a Óscar con su foto sobre la noche (#000000), sin nada encima.
- **Usa** a Óscar entero como logo junto al nombre.
- **Acredita** las fotos: la de Pexels en el epígrafe y la de Commons en el pie, con autor, fuente, licencia y cambios.
- **Toma** cada color de `src/styles/main.css`; una prueba impide escribir colores a mano.
- **Escribe** la voz en la serif y la interfaz en la sans.
- **Centra** cada idea en su pantalla y deja libre lo que no cabe.
- **Cuenta** cada paso con su viñeta, con datos de la página, nunca con cifras nuevas.
- **Separa** con reglas de 1px `linea`, no con cajas.
- **Confirma** una acción en el mismo lugar y sin mover nada.
- **Muestra** cada cifra con su intervalo.
- **Mantén** 44px de alto mínimo en lo que se toca y el foco de 3px.
- **Respeta** `prefers-reduced-motion`: con movimiento reducido, la página queda quieta y completa.

### Don't:
- **No** animes el titular ni nada que retrase el LCP.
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
