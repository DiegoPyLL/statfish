---
type: adr
number: 0001
title: "Portada guiada, mazo de pasos y movimiento en dos relojes"
status: aceptada
project: Statfish
author: Diego Peña y Lillo
created: 2026-12-09
supersedes:
superseded_by:
tags:
  - adr
  - diseño
  - rendimiento
---
# 0001 — Portada guiada, mazo de pasos y movimiento en dos relojes

> Estado: aceptada

## Contexto

La landing se sentía plana. Lo poco que se movía dependía de `animation-timeline: view()`, que Safari 18 y Firefox no tienen, y avanzaba en `linear`. Se pidió una página más trabajada, con entradas y movimiento con autoría, y la lógica de centrado de la portada de PonleNota: una idea por pantalla, con su contenido centrado en el alto visible.

Las restricciones son las de `CLAUDE.md`: Lighthouse a 100, JavaScript mínimo, CLS 0, Safari 18 utilizable y `prefers-reduced-motion` respetado.

## Decisión

Se convirtió la portada en un recorrido de pantallas centradas, con encaje nativo `proximity`. «Cómo funciona» pasó a ser un mazo de tarjetas apiladas con `position: sticky`, y el movimiento se partió en dos relojes:

- **Atado al scroll** (CSS, `view()` y `scroll()`, detrás de `@supports`): la entrada de cada bloque, la apertura del panel, Óscar que se hunde al irse, el pez del pie que entra nadando, la profundidad del mazo y el progreso de lectura.
- **Con tiempo propio** (un IntersectionObserver en `lib/revelar.js` marca `data-escena`, y el CSS lo cronometra): lo que cuenta cada viñeta y el gráfico la primera vez que se ve.

El botón «siguiente» (`lib/guia.js`) sigue el tramo que cruza la línea media de la ventana.

## Alternativas descartadas

| Alternativa | Por qué se descartó |
| --- | --- |
| Encaje `mandatory`, como en PonleNota | Atrapa el mazo y las pantallas que no caben en un teléfono: no se podrían recorrer con libertad. |
| Portar `useEncajeSuave` (254 líneas que manejan la rueda) | Mucho JavaScript para un encaje que el navegador ya hace. |
| Entradas por IntersectionObserver para todo | Pierden el vínculo con el gesto: un bloque que llega con su pantalla se siente mejor que uno que corre por su cuenta. Las escenas sí usan IO, porque cuentan algo con su propio tiempo. |
| Enfocar a Óscar con una copia desenfocada (`filter: blur`) | Lighthouse medía hasta 750 ms de bloqueo en móvil por animar el filtro sobre una foto grande. Una capa de noche que se desvanece cuenta lo mismo («se encienden las luces del estudio») y solo anima la opacidad. |
| Las fuentes de Claude (Anthropic Serif y Sans) | Son privativas: no tienen licencia pública. Van Newsreader y Hanken Grotesk, con licencia OFL. |
| Animar el titular por palabras | Es el candidato a LCP: se lee de inmediato y no espera nada. |

## Consecuencias

**A favor:** la página cuenta el producto con movimiento (el motor sortea fila por fila, el editor marca la línea, los archivos se escriben). Funciona en Safari 18: la pila, las escenas y el botón no dependen de timelines. Lighthouse: 100 en escritorio y 99 de rendimiento en móvil, con TBT 0 y CLS 0.

**En contra:** el mazo y el encaje suman reglas de CSS. En Safari 18 y Firefox no hay entradas atadas al scroll, aunque la página queda completa y quieta. La tipografía libre se parece a la de Claude, pero no es la misma.

**Nota posterior (10-12-2026):** Óscar, en la portada y en el logo, pasó a ir recortado del fondo con BiRefNet, y ahora entra nadando al cargar. La capa de noche se quedó: va pegada al marco que nada, así la foto se sigue pintando desde el primer cuadro y nunca se desvanece (Lighthouse en móvil: 100, con LCP 1,3 s, TBT 0 y CLS 0). «Cómo funciona», que era el único tramo sin encaje, encaja ahora en su comienzo.

**Nota posterior (10-12-2026):** Óscar llega en un solo movimiento y se queda quieto: salieron el coletazo y el vaivén sin fin. Desde 64rem, sale de fuera de la pantalla, por la izquierda, pasa por delante del texto de la portada y lo descubre a su paso. El texto no se mueve: está tras una máscara que recorre lo mismo que el pez. Es una excepción a «el titular no espera nada»: en escritorio se lee entero cerca de un segundo después de cargar. Bajo 64rem se lee de inmediato, como antes. Lighthouse queda igual (100 en escritorio y 99 en móvil, con CLS 0), pero en escritorio el LCP no refleja esa espera, porque Chrome cuenta el titular cuando lo pinta aunque la máscara lo tape. Se probó antes traer el texto a remolque, detrás del pez, y se descartó: el recorte sin fondo permite pasar por delante, y el texto quieto se lee antes.

**Coste de revertir:** medio. El movimiento vive en un solo bloque del CSS y en dos módulos chicos. Las pantallas son clases sobre las secciones.
