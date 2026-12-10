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
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "clamp(3rem, 1.2rem + 6vw, 6.5rem)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.045em"
  t-h2:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "clamp(2.25rem, 1.2rem + 4vw, 4.5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.04em"
  t-h3:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "clamp(1.25rem, 1rem + 1vw, 1.75rem)"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  cifra:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "clamp(2rem, 1.4rem + 2.4vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.04em"
  t-entrada:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "clamp(1.125rem, 1rem + 0.4vw, 1.375rem)"
    fontWeight: 400
    lineHeight: 1.5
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
  cabecera:
    backgroundColor: "{colors.color-fondo}"
    textColor: "{colors.color-texto}"
    padding: "0.625rem 0"
  cifra:
    textColor: "{colors.color-texto}"
    typography: "{typography.cifra}"
  numero-seccion:
    textColor: "{colors.color-acento}"
    typography: "{typography.indice}"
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
    typography: "{typography.t-h2}"
  pie-invitacion:
    textColor: "{colors.color-texto-secundario}"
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
  vineta:
    backgroundColor: "{colors.color-superficie}"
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
  paso-detalle:
    textColor: "{colors.color-aleta}"
    typography: "{typography.t-nota}"
  friccion-id:
    textColor: "{colors.color-perdida}"
    typography: "{typography.indice}"
---

# Design System: Statfish

Fuente única de los tokens: `src/styles/main.css`. Los nombres del frontmatter son los de las propiedades CSS sin el `--`. Hay un solo tema: los tokens se definen una vez en `:root`.

## Overview

**Creative North Star: "La noche de estudio"**

Statfish vive en la misma noche donde fotografiaron a Óscar, un pez óscar albino sobre negro de estudio. Toda la página es ese negro, así que la foto se funde con la página sin un borde visible. Óscar va limpio, centrado bajo el titular, y lo que se lee se ordena alrededor de él con tipografía enorme, mucho aire y reglas finas.

La referencia es la de los sitios oscuros y editoriales premiados en Awwwards: Inkfish (solo negro y claro, tipografía a pantalla completa), Evervault (herramienta para desarrolladores que gira en torno a una sola idea) y Family of Fish (la fotografía como protagonista). De ahí salen titulares grandes y apretados, secciones numeradas, un solo acento y movimiento discreto al hacer scroll.

El color sale de la foto: el negro del fondo, la perla del cuerpo para el texto, el naranja del jaspeado para la acción y los datos, el gris de la aleta para la banda del gráfico y el rojo del ojo solo para lo que se pierde. Una sola superficie, apenas más clara que la noche, sostiene las tarjetas. La página cierra en el pie, con el llamado a instalar junto a un óscar que entra por la esquina.

**Key Characteristics:**
- Un solo tema oscuro, igual en tema claro y oscuro: la noche de la foto es la página.
- Todo a la vista: al entrar se lee qué es y qué hace; bajo Óscar, los tres comandos para empezar; la cabecera fija deja «Instalar» siempre a mano y las respuestas no se esconden.
- Portada centrada y potente: titular enorme, bajada que dice qué es Statfish, Óscar a la vista apenas se llega (a 554 px como máximo), bajo él la ficha para instalar y usar, y una franja de tres cifras.
- Secciones numeradas 01–04 con un contador CSS, título grande a la izquierda y entrada a la derecha.
- Tarjetas en superficie con borde de 1px: la instalación como terminal, las viñetas que dibujan cada paso y el gráfico.
- Archivo en todo el texto; JetBrains Mono solo para comandos, rutas, cifras e índices.
- Plano: sin sombras ni degradados.
- Movimiento discreto: Óscar se enfoca al cargar y los bloques suben al entrar con el scroll, solo con CSS. Con movimiento reducido, nada se mueve.

## Colors

Una paleta medida en la foto de Óscar. Todos los pares de texto y fondo superan 4,5:1.

### Primary
- **Naranja del jaspeado** (`color-acento`, #d86925): la acción y el dato. Relleno de los botones Copiar e Instalar con texto tinta (5,26:1), el prompt `>` de Claude Code, las personas que logran su objetivo en la viñeta de la población, enlaces, números de sección y de paso, la mediana del gráfico, el encabezado de la columna Statfish, la selección de texto y el foco. Se lee como texto sobre la noche (5,97:1) y sobre la superficie (5,51:1).

### Secondary
- **Rojo del ojo** (`color-perdida`, #ec6a52): el rojo del ojo de Óscar, avivado para leerse sobre la noche (6,75:1). Solo marca lo que se pierde: la fila «Se pierde por el código», su cifra y su punto, los identificadores de fricción y la línea de código de una fricción en su viñeta.

### Neutral
- **Noche** (`color-fondo`, #000000): la página entera y el `theme-color`. Es el negro exacto del fondo de la foto.
- **Superficie** (`color-superficie`, #0e0d10): el fondo de las tarjetas y el anillo de recorte del punto del gráfico.
- **Línea** (`color-linea`, #3d3b40): reglas de 1px, bordes de tarjetas y de la cabecera, el contorno del botón GitHub y los círculos de paso.
- **Aleta** (`color-aleta`, #7a777b): el gris medido en la aleta de Óscar. La banda p10–p90 (4,39:1 sobre la superficie), las personas que no logran su objetivo en la viñeta de la población, el prompt `$` de la terminal y la nota técnica de un paso (4,75:1 sobre la noche).
- **Perla** (`color-texto`, #eae1ca): el cuerpo de Óscar. El texto principal (16,12:1 sobre la noche), el salto al contenido y el botón Copiar al pasar el cursor o al confirmar.
- **Perla apagada** (`color-texto-secundario`, #a9a395): bajada, entradas, notas, rótulos de campo, respuestas, ejes y pie (8,36:1 sobre la noche).
- **Tinta** (`color-tinta`, #141316): el texto sobre el naranja y sobre la perla (14,21:1).

### Named Rules
**La Regla de la Noche Única.** Hay un solo tema. La página es la noche de la foto en tema claro y en oscuro, y declara `color-scheme: dark`. Es una decisión de marca: un fondo que cambiara con el tema dejaría ver el borde de la foto. Ningún bloque redefine los tokens.

**La Regla del Jaspeado.** El naranja es acción y dato: el botón Copiar, los enlaces, los números, la mediana y el foco. Es fondo una sola vez, en el panel de la comparación (03), y nunca es decoración.

**La Regla del Panel Naranja.** La comparación con un enjambre es el argumento que convence, y es la única sección en un panel: fondo naranja, radio `radio-panel` y todo en tinta (5,26:1), con el número, el título, la entrada, la tabla y la nota. Sobre el naranja no hay un gris legible, así que la jerarquía se hace con peso, no con color. La selección de texto dentro del panel se invierte: tinta de fondo y naranja de letra.

**La Regla del Ojo Rojo.** `color-perdida` marca solo lo que se pierde. Nunca decora ni señala una acción.

**La Regla de Todo a la Vista.** Quien llega no tiene que abrir, pasar el cursor ni adivinar para entender. El primer pantallazo dice qué es Statfish y qué hace, y muestra a Óscar; bajo Óscar está cómo empezar; las respuestas están abiertas; la acción de instalar nunca sale de la pantalla; lo técnico va después de la explicación simple, no en su lugar.

**La Regla del Foco Naranja.** El anillo de foco (3px, separado 3px) es naranja: todo lo enfocable vive sobre la noche o la superficie.

## Typography

**Display Font:** Archivo (variable 100–900, autoalojada y precargada; con system-ui, -apple-system, Segoe UI, Roboto, sans-serif)
**Body Font:** Archivo
**Label/Mono Font:** JetBrains Mono (variable 100–800, autoalojada y precargada; con ui-monospace, SF Mono, Menlo, Consolas, monospace)

**Character:** Archivo en peso 700 con tracking muy cerrado hace los titulares enormes y compactos de la portada y las secciones. JetBrains Mono hace de terminal en la ficha y de índice en los números. La cursiva de Archivo se carga solo para el nombre en latín.

### Hierarchy
- **Display, `portada`** (700, clamp(3rem, 1.2rem + 6vw, 6.5rem), 0.95, −0.045em): el h1, centrado, máximo 20ch y balanceado, en tres líneas en escritorio. Es lo más grande de la página y le da a la portada su presencia; no pasa de 6.5rem para que Óscar entre en el primer pantallazo.
- **Headline, `t-h2`** (700, clamp(2.25rem, 1.2rem + 4vw, 4.5rem), 1, −0.04em): títulos de sección y el llamado a instalar del pie; máximo 16ch (12ch en el pie), balanceados.
- **Cifra, `cifra`** (token `--t-cifra`; 700, clamp(2rem, 1.4rem + 2.4vw, 3.5rem), 1, −0.04em): las tres cifras de la portada y, desde 64rem, el título del panel de la comparación.
- **Title, `t-h3`** (600, clamp(1.25rem, 1rem + 1vw, 1.75rem), 1.25, −0.02em): pasos del método, título del gráfico y de las fricciones.
- **Entrada, `t-entrada`** (400, clamp(1.125rem, 1rem + 0.4vw, 1.375rem), 1.5): bajada (40ch), entradas de sección (46ch) y la invitación del pie (40ch), en perla apagada.
- **Body, `t-cuerpo`** (400, 1.0625rem, 1.6): texto corrido y celdas de la comparación.
- **Nota, `t-nota`** (400, 0.9375rem): navegación, nota de costos, textos de las cifras y nombres de desenlace.
- **Mini, `t-mini`** (400 o 600, 0.8125rem): cabeza y pie de ficha, botón Copiar, encabezados de tabla, rótulos de campo, epígrafe y pie de página.
- **Código, `codigo`** (JetBrains Mono 400, 0.875rem, 1.6): los comandos de la ficha y la pregunta de la viñeta, sin ligaduras. Las líneas de código, los archivos del informe y la evidencia de una fricción bajan a 0.8125rem.
- **Dato, `dato`** (JetBrains Mono 600, 1.125rem, cifras tabulares): las cifras de desenlace.
- **Índice, `indice`** (JetBrains Mono 600, 0.8125rem): números de sección y de paso, identificadores de fricción.

### Named Rules
**La Regla de la Monoespaciada Honesta.** JetBrains Mono solo para lo que se copia, se mide o se indexa: comandos, rutas `archivo:línea`, cifras de desenlace, versiones, semillas, ejes e índices. Las cifras de la portada van en Archivo: son titulares, no datos tabulados.

**La Regla de la Cursiva Latina.** La cursiva existe solo para el nombre científico, *Astronotus ocellatus*.

## Layout

Una columna de 82rem (`ancho`) centrada con `--margen`, que es el mayor entre `espacio` y la mitad del sobrante. Las secciones llevan `seccion` arriba; el pie lleva `seccion` encima.

- **Portada:** una sola columna centrada, en el orden del DOM: título, bajada, lámina, ficha y cifras, con 1.5rem entre bloques y un relleno superior de clamp(1.5rem, 3vw, 2.5rem). Óscar se ve apenas se llega: entero en 1440×900 y en el teléfono, y en su mayor parte en 1366×768. Por eso el titular va en tres líneas y la bajada (50ch) también. Los accesos al plugin van siempre debajo de Óscar; mientras tanto, «Instalar» queda en la cabecera fija. Óscar nunca pasa de 554px. Las cifras ocupan todo el ancho, alineadas a la izquierda, separadas por reglas.
- **Orden de las secciones:** primero lo que el visitante necesita entender, después lo que lo convence: Cómo funciona (01), Lo que trae el informe (02), la comparación con un enjambre (03), Preguntas (04) y el pie, con el llamado a instalar. «Instalar» y «dos comandos» llevan a la ficha de la portada (`#instalar`), la única con los comandos.
- **Cifras desde 40rem:** tres columnas con regla vertical entre ellas; debajo, apiladas con regla horizontal.
- **Encabezado de sección:** el número en `indice` naranja sobre una regla `linea` que cruza la columna, con 2rem debajo.
- **Panel de la comparación:** dentro de la columna, con `seccion` encima y relleno clamp(1.25rem, 4vw, 3rem); su número va sin regla encima, porque el borde del panel ya separa. Desde 64rem cabe en una sola vista (552px de alto con Archivo entre 1366 y 1920 de ancho, 563px a 1280): relleno de 2.5rem y dos columnas, 5fr y 7fr; a la izquierda, el número, el título en `cifra`, la entrada y la nota abajo; a la derecha, la tabla en `t-nota` con renglones de 0.875rem. Bajo 64rem, una columna, con la tabla apilada en el teléfono.
- **Secciones desde 64rem:** 7fr y 5fr con 3rem entre columnas. El h2 va a la izquierda; a la derecha, la entrada alineada a su pie (los dos con 3.5rem debajo) El resto, también las preguntas, ocupa las dos columnas.
- **Pasos del método:** bajo 64rem, el número y el texto arriba y la viñeta debajo, a todo el ancho (máximo 40rem, como la ficha). Desde 64rem, cada paso va en una fila: el número (3rem), el texto (5fr) y la viñeta (6fr), con 3rem entre texto y viñeta.
- **Informe desde 64rem:** 7fr y 5fr con 3rem entre columnas, sin huecos, para caber en una vista de 1366 × 768. A la izquierda, el h2 y, 2rem debajo, el gráfico; a la derecha, la entrada arriba y las fricciones al pie, con su última regla a la altura del borde inferior del gráfico. Bajo 64rem, todo en una columna, con las fricciones 3rem bajo el gráfico.
- **Pie:** el llamado a instalar, el crédito y la fila del año; al final, la foto pegada al borde derecho y al de abajo (ver «Navigation»).
- **Ficha:** el botón sube al renglón del comando cuando la ficha mide 28rem o más (consulta de contenedor); si no, queda debajo.
- **Desde 40rem:** las filas de desenlace usan 12rem, 3.5rem y el resto, alineadas con el eje.
- **Preguntas desde 48rem:** dos columnas, cada pregunta con su respuesta debajo.
- **Bajo 64rem:** la cabecera deja la marca, GitHub e «Instalar»; las anclas no caben y la cabecera nunca se parte en dos filas.
- **Bajo 48rem:** la cabecera deja la marca e «Instalar»; la tabla de comparación se apila fila por fila con el rótulo de cada celda.
- **Objetivos táctiles:** 44px de alto mínimo en enlaces de navegación, botones y preguntas.

### Named Rules
**La Regla de Óscar Nítido.** La foto mide 554 px de ancho y nunca se muestra más grande. Si llega una foto en mayor resolución, el límite sube con ella.

## Elevation & Depth

El sistema es plano. No hay sombras, desenfoques permanentes, vidrio ni degradados; un brillo detrás de Óscar dejaría ver el borde rectangular de la foto. La profundidad la dan tres materiales: la noche, la superficie con su borde `linea` y el panel naranja de la comparación. El único `box-shadow` es el anillo de recorte del punto del gráfico (0 0 0 2px de la superficie), que separa el punto de la banda.

### Named Rules
**La Regla de la Perla Puntual.** La perla no es fondo de ningún bloque: solo del salto al contenido y del botón Copiar al pasar el cursor o al confirmar.

## Shapes

Radios suaves: 0.75rem (`radio`) en las tarjetas, 0.5rem (`radio-boton`) en el botón Copiar y en el salto, y 1.5rem (`radio-panel`) en el panel naranja de la comparación. La píldora (`pildora`) es solo para los botones GitHub e Instalar de la cabecera. Círculos (`circulo`) para los números de paso y el punto del gráfico. La banda del gráfico tiene extremos redondos de 4px. Bordes de 1px. La foto de Óscar va rectangular, sin máscara ni contorno.

## Components

### Buttons
**Copiar** es la acción principal: un botón naranja dentro de la ficha.
- **Primary:** relleno `color-acento`, texto tinta en `t-mini` 600, borde de 1px transparente (visible con contraste alto), radio `radio-boton`; mínimo 8.5rem por 44px, relleno interior 0 1rem. El ancho es fijo para que la confirmación no mueva nada.
- **Hover:** pasa a perla con texto tinta en 160ms con `--salida`, solo con `hover: hover`. Al presionar se encoge a `scale(0.97)` en 160ms.
- **Hecho:** igual que el hover; dice «Copiado» en el mismo lugar durante 2 s y anuncia «Comando copiado.» en una región `status`. El rótulo cambia con un fundido de 200ms que parte de 2px de desenfoque; con movimiento reducido, solo el fundido.
- **Fallo:** borde discontinuo tinta, texto «Selecciónalo», y el comando queda seleccionado para copiarlo a mano.
- **Disabled:** opacidad 0.5 y cursor bloqueado.

**Instalar** (el último enlace de la navegación): píldora naranja con texto tinta en 600; lleva a la ficha de la portada (`/#instalar`), que deja 5rem bajo la cabecera al saltar. Al pasar el cursor pasa a perla en 160ms. Es la única acción de la cabecera y nunca se oculta.

**GitHub** (`externo`): píldora con borde `linea` y texto perla; al pasar el cursor, el borde pasa a perla.

### Cards / Containers
- **Ficha «Instalar y usar»:** una terminal con todo lo que hace falta para empezar. Superficie, borde `linea`, radio `radio`, máximo 40rem, para que el comando más largo quepa en una línea junto a su botón. Cabeza con el título en `t-mini` 600 y la versión en monoespaciada perla apagada. Tres renglones, cada uno con su botón Copiar: los dos comandos de instalación con un `$` en aleta y el primer uso (`/statfish:simular "…"`) con un `>` naranja, porque se escribe en Claude Code. Los prompts son decorativos y los lectores de pantalla no los leen. Un pie dice dónde va cada comando, el requisito de Python y el enlace al código. Hay una sola, en la portada, y es el destino de «Instalar».
- **Viñetas de los pasos:** la misma tarjeta, como figura, con cabeza y pie. Cada una dibuja un paso de la corrida de ejemplo y recibe sus datos de la página, sin repetir cifras (ver «Pasos del método»).
- **Tarjeta del gráfico:** superficie, borde `linea`, radio `radio`, relleno clamp(1.25rem, 3vw, 2rem).

### Navigation
- **Cabecera:** fija arriba (`position: sticky`), sobre la noche, con borde inferior `linea`. La marca es la foto completa de Óscar (`/oscar-logo.webp`, 2.75rem) y el nombre en Archivo 700, 1.125rem. Las secciones con id dejan 5rem de margen al saltar a ellas, para no quedar bajo la cabecera.
- **Anclas:** en el orden de la página: Cómo funciona, Informe, Comparación y Preguntas.
- **Enlaces:** `t-nota` en perla apagada, 44px de alto, separados 1.75rem; al pasar el cursor, perla en 160ms.
- **Tableta y móvil:** bajo 64rem se ocultan las anclas; bajo 48rem, también GitHub. «Instalar» nunca se oculta.
- **Pie:** primero, el llamado a instalar: «Pon a Óscar a investigar tu repo» en `t-h2` perla (máximo 12ch) y la invitación en `t-entrada` perla apagada, con «dos comandos» enlazado a la ficha de la portada. Después, en `t-mini` perla apagada con enlaces subrayados, el crédito de la foto (máximo 48ch) y, tras una regla `linea`, el año y el repositorio. Al final va la foto de un óscar de color natural (`/astronotus-pie-800.webp` y `-1600.webp`, diferida), pegada al borde derecho y al de abajo de la página, porque la foto corta al pez por esos lados: el corte coincide con el borde y el pez entra desde fuera, mirando al texto. Su negro se ajustó a #000, así que se funde con la noche. Bajo 64rem, la foto va a todo el ancho, debajo del texto; desde 64rem, el texto a la izquierda (al menos 24rem), alineado abajo, y la foto en una columna de hasta 48rem.

### Cifras
Una lista de tres ítems al pie de la portada. Cada cifra va en `cifra` perla, en bloque, y su texto en `t-nota` perla apagada. Resumen frases que la página ya dice: no agregan afirmaciones.

### Pasos del método
Cada paso es un renglón con regla superior `linea` y relleno de 2.5rem. A la izquierda, un círculo de 2rem con borde `linea` y el numeral en `indice` naranja, distinto del número de sección. Son cuatro, de la pregunta al informe, con títulos en palabras simples. Sobre el título, quién hace el paso (tú, Claude Code o el motor) en `t-mini` 600 perla apagada: así se ve que el modelo de lenguaje solo lee. Después, el título en `t-h3` y el texto en perla apagada, máximo 52ch, en una o dos frases. Lo técnico (el render, la red bayesiana, la cadena de Markov, `statfish reproducir`) va aparte, en una nota `t-nota` en aleta debajo del texto, para quien quiera profundizar.

Cada paso lleva su viñeta, que dibuja lo que pasa en la corrida de ejemplo:
- **La pregunta:** la línea de Claude Code con el prompt `>` naranja y `/statfish:simular "…"`; debajo, en `t-mini`, que `statfish:explorador` empieza a leer.
- **El código:** cinco líneas numeradas del archivo de la fricción R3 (números en perla apagada, código en monoespaciada 0.8125rem). La línea de su `archivo:línea` lleva el número en `color-perdida` 600 y el código en perla con un subrayado ondulado `color-perdida`, como el aviso de un editor: se distingue por la forma, no solo por el color. La sangría va como relleno, para que el subrayado cubra solo el código. Al pie, el id y la evidencia en su renglón y el hallazgo.
- **La población:** cien personas en diez filas de puntos de 0.75rem separados 0.3125rem, en el orden de los desenlaces. El color dice si logra su objetivo (naranja) o no (aleta) y el relleno, por dónde: lleno es la ruta prevista u otro objetivo; el anillo de 2px, otra ruta o nada. Los dos colores superan 3:1 sobre la superficie y se separan para daltonismo (ΔE 11,6 en protanopia). Los puntos son decorativos (`aria-hidden`) y guardan sus colores con contraste alto; la leyenda dice lo mismo en texto, con la cifra en `dato` y el nombre del desenlace. Son las medianas del gráfico del informe redondeadas a personas enteras, y el pie lo dice.
- **El informe:** la carpeta en la cabeza y cada archivo con lo que trae (nombre en monoespaciada, descripción en `t-mini` perla apagada); al pie, el resultado de reproducir.

### Fila de desenlace
El gráfico de intervalos dentro de su tarjeta. Cada fila (relleno de 0.875rem arriba y abajo; 0.625rem desde 64rem) lleva el nombre en `t-nota`, la mediana en `dato` alineada a la derecha y una regla de 1px `linea` con la banda p10–p90 en aleta (0.5rem de alto) y el punto de la mediana en naranja (0.75rem, con anillo de recorte de la superficie). La fila de pérdida se separa 1.25rem con una línea perla apagada y pasa cifra y punto a `color-perdida`. El eje 0, 50 y 100 va en monoespaciada `t-mini`. La primera vez que el gráfico entra en pantalla (40 % visible), cada banda nace en su mediana y se abre hasta p10 y p90 con `clip-path` en 800ms con `--salida`, fila por fila a 0, 70, 130, 180 y 220ms. Sin JavaScript, impreso o con movimiento reducido, las bandas están abiertas desde el principio.

### Tabla de comparación
Vive en el panel naranja (ver «La Regla del Panel Naranja»), así que todo va en tinta. Sin fondos ni líneas verticales: renglones de 1px tinta, relleno 1.5rem 1.5rem 1.5rem 0. Encabezados en `t-mini` 600. Los aspectos van en 600, el enjambre en 400 y Statfish en 600: la columna de Statfish se distingue por el peso. Bajo 48rem cada fila se apila con el rótulo de cada celda, en `t-mini` 400.

### Preguntas
Una lista de definiciones (`dl`) con cada respuesta a la vista, sin nada que abrir. Cada par lleva una regla superior de 1px `linea` y relleno 1.5rem 0; la pregunta va en 1.125rem 600 perla y la respuesta debajo, en perla apagada, máximo 60ch. Desde 48rem, dos columnas.

### Fricción
El identificador en `indice` rojo; el hallazgo en `t-cuerpo`; la evidencia `archivo:línea` en monoespaciada 0.8125rem perla, seguida de la cifra con su intervalo en `t-nota` perla apagada. Renglones de 1px `linea`.

### Movimiento
Todo vive en `@media screen and (prefers-reduced-motion: no-preference)`.
- **Al cargar:** la foto de Óscar no se anima nunca. Encima va una copia decorativa (`.velo`) que pasa de 12px de desenfoque a nítida en 900ms con `--salida` y, desde el 60 %, se desvanece. La portada no se mueve: se lee de inmediato y no retrasa el LCP.
- **Al hacer scroll:** títulos de sección, entradas, filas de la tabla, los pasos con su viñeta, el gráfico, las fricciones, y las preguntas suben 1.5rem con un fundido al entrar (`animation-timeline: view()`, rango de entrada de 0 % a 60 %), detrás de `@supports`. Sin líneas de tiempo de scroll (Safari 18, Firefox), quedan quietos y visibles. No usa JavaScript.
- **Con movimiento reducido:** nada se mueve. No hay bloque `prefers-reduced-motion: reduce`: basta con que todo viva en el bloque de movimiento.

## Do's and Don'ts

### Do:
- **Muestra** a Óscar siempre con la foto de referencia (`/oscar-lamina.webp`, recorte sin retoque) sobre la noche (#000000), a 554px como máximo.
- **Usa** la foto completa de Óscar (`/oscar-logo.webp`) como logo junto al nombre.
- **Acredita** la foto del pie a la vista, como pide su licencia CC BY-SA 3.0: autor y fuente enlazados, la licencia enlazada y qué se cambió. Su procedencia vive en su `.webp.json`.
- **Toma** cada color de `src/styles/main.css`; una prueba impide escribir colores a mano.
- **Escribe** comandos, rutas `archivo:línea`, cifras de desenlace, versiones, semillas e índices en JetBrains Mono, y todo lo demás en Archivo.
- **Presenta** lo que tiene campos (una instalación, los archivos de una corrida) como tarjeta en superficie con renglones de 1px.
- **Acompaña** cada paso de una explicación con una viñeta que lo dibuje con datos de la página, nunca con cifras nuevas.
- **Rellena** la acción con naranja y texto tinta, como el botón Copiar.
- **Separa** con reglas de 1px `linea`, no con cajas.
- **Confirma** una acción en el mismo lugar y sin mover nada: ancho fijo, «Copiado» durante 2 s y aviso en `status`.
- **Muestra** cada cifra con su intervalo: la mediana como punto, p10–p90 como banda.
- **Mantén** 44px de alto mínimo en lo que se toca y el foco de 3px, separado 3px, en el color de su material.
- **Respeta** `prefers-reduced-motion`: con movimiento reducido, la página queda quieta y completa.
- **Deja** todo a la vista: qué es en el primer pantallazo, cómo empezar bajo Óscar, las respuestas abiertas y «Instalar» siempre en la cabecera.
- **Explica** primero en palabras simples y deja lo técnico como nota aparte.

### Don't:
- **No** redibujes a Óscar en SVG, ilustración ni ícono, ni lo recortes con una máscara geométrica, ni lo pongas sobre otro fondo.
- **No** muestres la foto a más de 554px ni le pongas encima marcadores, líneas o rótulos.
- **No** presentes el óscar del pie como Óscar: es otro pez, de color natural.
- **No** agregues un tema claro ni bloques que redefinan los tokens.
- **No** uses `color-perdida` para nada que no sea lo que se pierde.
- **No** pongas sombras, vidrio, brillos ni degradados.
- **No** uses la perla como fondo de un bloque.
- **No** uses cursiva fuera del nombre en latín, ni JetBrains Mono en títulos o texto corrido.
- **No** animes la portada ni nada al cargar salvo el enfoque de Óscar; los cambios de estado duran 160ms con `--salida`.
- **No** escondas contenido tras acordeones, pestañas o hover.
- **No** hagas entrar nada desde escala 0 ni desenfoques más de 12px; nada se anima con `transition: all`.
