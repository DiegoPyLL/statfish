---
type: adr
number: 0003
title: "Tema claro por atributo, con un guion en línea y una onda"
status: aceptada
project: Statfish
author: Diego Peña y Lillo
created: 2026-12-11
supersedes:
superseded_by:
tags:
  - adr
  - diseño
  - accesibilidad
  - seguridad
---
# 0003 — Tema claro por atributo, con un guion en línea y una onda

> Estado: aceptada

## Contexto

El sitio tenía un solo tema, la noche de la foto de Óscar. Para quien le cuesta ver, el texto claro sobre negro puro cansa y se lee peor (issue #19). Se pidió un tema claro, con su botón a la derecha de «Instalar» y un cambio en forma de onda.

La página se prerenderiza y la política de seguridad no permitía scripts en línea. El JavaScript va diferido: si el tema se pusiera ahí, quien eligió el claro vería pasar el oscuro en cada visita.

## Decisión

El tema es un atributo, `data-tema`, en `<html>`. `:root` define los tokens del oscuro y un solo bloque, `:root[data-tema='claro']`, redefine los mismos colores. Ninguna regla de componente sabe de temas.

Lo pone un guion mínimo en el `<head>`, antes del primer pintado: el que eligió la persona (`localStorage`) y, si no ha elegido, el de su sistema. Es el único script en línea, y la política lo autoriza por su huella SHA-256, que se calcula al construir. La función es la misma que usa `lib/tema.js`: está escrita una sola vez.

La onda es una transición de vista (`document.startViewTransition`): la página con el tema nuevo se abre en un círculo que crece desde el centro del botón. El script mide el centro y el radio, y el CSS la mueve.

## Alternativas descartadas

| Alternativa | Por qué se descartó |
| --- | --- |
| Solo `prefers-color-scheme`, sin botón | No deja elegir a quien tiene el sistema en oscuro y lee mejor en claro. |
| `prefers-color-scheme` y además el atributo | El bloque claro tendría que escribirse dos veces, una por cada camino. |
| `light-dark()` de CSS | Una definición por token, pero sin soporte en Safari anterior a 17.5: ahí los colores quedan inválidos. |
| Un script externo que bloquea en el `<head>` | Una petición más antes del primer pintado, para 400 bytes. |
| `script-src 'unsafe-inline'` | Abre la política a cualquier script para permitir uno. |
| Un círculo que tapa la página con el color nuevo | No muestra la página, la esconde: el texto aparecería de golpe al final. |

## Consecuencias

**A favor:** el claro supera 7:1 en todo el texto corrido y 4,5:1 en lo demás, y una prueba lo calcula. No hay destello al cargar. La onda suma unas 30 líneas y ninguna dependencia.

**En contra:** sin JavaScript no hay tema claro: la página sale en oscuro, completa. Donde no hay transiciones de vista (Safari anterior a 18, Firefox anterior a 144), y con movimiento reducido, el cambio es inmediato. Si cambia el guion, cambia la huella: se recalcula sola en cada build, pero la página y `_headers` tienen que publicarse juntas.

**Coste de revertir:** bajo. Es un bloque de tokens, un módulo y un botón.
