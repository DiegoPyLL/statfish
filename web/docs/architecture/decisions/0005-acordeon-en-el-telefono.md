---
type: adr
number: 0005
title: "Acordeón en el teléfono, abierto en el HTML"
status: aceptada
project: Statfish
author: Diego Peña y Lillo
created: 2026-12-12
supersedes:
superseded_by:
tags:
  - adr
  - responsive
  - diseño
---
# 0005 — Acordeón en el teléfono, abierto en el HTML

> Estado: aceptada

## Contexto

En un iPhone (390 × 844), la portada medía 14.519 px, unas 17 pantallas. «Cómo funciona» era la mitad: ocho tarjetas de 592 a 1.067 px, cada una con su texto, su detalle técnico y su viñeta, una tras otra porque en el teléfono ninguna cabe en la ventana para apilarse (ADR 0001). Las preguntas, con la respuesta siempre a la vista («nada que abrir para leer»), sumaban otros 1.153 px. En el teléfono no se veía el conjunto: había que bajar mucho para saber qué etapas tenía una corrida.

## Decisión

Bajo 48rem, las ocho etapas y las cinco preguntas pasaron a ser un acordeón con `<details>`. Se ven los títulos y cada uno se abre al tocarlo. El HTML los trae abiertos, y `lib/desplegar.js` los cierra en el teléfono. En una pantalla ancha los deja abiertos y su título deja de ser un control: anula el clic y lo saca del tabulador. Además, la comparación pasó a dos columnas en el teléfono, con los nombres de las columnas una sola vez arriba, y bajó el aire entre el número, el título y la entrada de cada sección.

## Alternativas descartadas

| Alternativa | Por qué se descartó |
| --- | --- |
| Carrusel horizontal de tarjetas | Bajaba más el alto, pero las etapas se recorren deslizando y no se ven todas juntas. La persona eligió ver los ocho títulos de un vistazo. |
| Tarjetas compactas sin el detalle | Dejaba el mazo en unas 5 pantallas: la mitad, pero lejos de una vista de conjunto. |
| Cerrados en el HTML y abiertos por script en pantallas anchas | Sin script, el escritorio quedaría con el mazo cerrado. Abiertos por defecto, sin script todo se lee como antes, y los buscadores lo ven entero. |
| `::details-content` para forzarlos abiertos en pantallas anchas, sin script | No existe en Safari antes de 18.4, y los iPads que se quedan en Safari 18 verían el mazo cerrado. Además, un lector de pantalla diría «contraído» sobre un texto visible. |
| `name` exclusivo (abrir uno cierra los demás) | En pantallas anchas todos van abiertos a la vez, y `name` lo impediría. |

## Consecuencias

**A favor:** a 390 px la portada baja de 14.519 a 7.861 px: el mazo pasa de 7.356 a 1.520 px, las preguntas de 1.153 a una pantalla y la comparación de 1.822 a 1.401. Las alturas medidas en escritorio (1440 × 900 y 1024 × 768) no cambian: las capturas son idénticas al píxel. CLS 0: el cierre ocurre bajo el pliegue. Una viñeta se anima al abrir su etapa, porque recién ahí entra en pantalla.

**En contra:** en el teléfono, las respuestas y las viñetas piden un toque. Se deja de lado la regla «nada que abrir para leer» de las preguntas, que sigue valiendo desde 48rem.

**Coste de revertir:** bajo. Basta con volver a `<div>` y `<dl>` en `Inicio.jsx`, quitar `lib/desplegar.js` y las reglas de `summary` del bloque de 47.99rem.
