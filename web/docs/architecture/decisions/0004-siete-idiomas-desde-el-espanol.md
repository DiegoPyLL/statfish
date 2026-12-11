---
type: adr
number: 0004
title: "Siete idiomas desde el español"
status: aceptada
project: Statfish
author: Diego Peña y Lillo
created: 2026-12-11
supersedes:
superseded_by:
tags:
  - adr
  - idiomas
  - documentación
  - motor
---
# 0004 — Siete idiomas desde el español

> Estado: aceptada

## Contexto

Statfish estaba solo en español: la portada, la documentación, el informe y los mensajes del motor. El issue #7 pidió los idiomas más usados, sin que el texto perdiera sentido, y se decidió traducirlo todo: el sitio, la documentación y lo que el plugin le escribe a la gente.

El sitio se prerenderiza a HTML estático, sin servidor que elija el idioma. Las anclas de la documentación salen del texto de cada título, y en chino o japonés ese texto no cabe en un id. El motor promete reproducir los mismos bytes, y las corridas ya hechas no pueden cambiar.

## Decisión

Siete idiomas: español, inglés, portugués de Brasil, francés, alemán, chino simplificado y japonés. El español es el original y los demás se traducen de él.

**Sitio.** Cada idioma tiene sus rutas (`/en`, `/en/documentacion`, …) y el español sigue sin prefijo. Los textos de la portada viven en `src/idiomas/<código>.js`, con la misma forma en los siete, y los componentes los leen de un contexto de React. Las cifras, órdenes y rutas se escriben una sola vez. Cada HTML lleva `hreflang` de los siete y `x-default` hacia el inglés.

**Documentación.** Una carpeta por idioma, `src/documentacion/<código>/`, con las guías y las referencias del plugin. Cada título traducido toma el ancla del título español en su misma posición, así un enlace sirve igual en todos los idiomas. `src/documentacion/huellas.json` guarda la huella del original con que se tradujo cada documento.

**Motor.** La frase en español es la clave: `T('…')` la busca en `datos/idiomas/<código>.json`. El español no tiene catálogo, así que no cambia ningún byte. El idioma de una corrida queda en `contexto.toml`, y sin esa clave es español.

Las pruebas fallan si una traducción cambia una cifra, un comando, un enlace o la estructura, si deja frases en español o si su original cambió después de traducirla.

## Alternativas descartadas

| Alternativa | Por qué se descartó |
| --- | --- |
| Elegir el idioma en el navegador, con `Accept-Language` o JavaScript | Una sola URL por página: los buscadores verían un idioma y el resto quedaría sin indexar. |
| Una biblioteca de i18n (i18next, FormatJS) | Una dependencia en el navegador para textos que ya salen prerenderizados. |
| Claves abstractas en el motor (`informe.titulo_cobertura`) | Novecientas claves que mantener a mano, y el código se lee peor que con la frase. |
| Anclas traducidas en cada idioma | Los enlaces entre documentos tendrían que cambiar por idioma, y en chino o japonés el ancla quedaría vacía. |
| Traducir con un servicio en cada build | El build dependería de la red, y nadie revisaría lo publicado. |
| Traducir también los skills y los agentes | Los lee el modelo, no la persona, y siete copias de cada skill se activarían a la vez. |

## Consecuencias

**A favor:** cada idioma es una página estática e indexable, con su imagen para compartir. Un enlace a `#calibrar` sirve en los siete. Cambiar el original sin poner al día una traducción rompe una prueba que dice qué archivo actualizar. Una corrida en otro idioma da las mismas cifras que en español.

**En contra:** cada texto nuevo se escribe siete veces, también cada documento. Las pruebas cuidan la estructura y las cifras, no si una frase suena bien: eso lo tiene que leer alguien que hable el idioma. Las imágenes del informe van en inglés en chino y japonés, porque su letra no tiene esos caracteres. Las instrucciones de los skills, los nombres de órdenes y las claves de los TOML siguen en español.

**Coste de revertir:** medio. Quitar un idioma es borrar su carpeta y su entrada en `lib/idiomas.js` y en el motor. Volver a uno solo deja intactas las rutas en español.
