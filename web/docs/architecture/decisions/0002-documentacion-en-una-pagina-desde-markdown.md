---
type: adr
number: 0002
title: "Documentación en una sola página, desde Markdown"
status: aceptada
project: Statfish
author: Diego Peña y Lillo
created: 2026-12-10
supersedes:
superseded_by:
tags:
  - adr
  - documentación
  - seo
---
# 0002 — Documentación en una sola página, desde Markdown

> Estado: aceptada

## Contexto

La landing decía cómo instalar Statfish, pero no cómo usarlo. La información estaba repartida entre los README, los `SKILL.md`, la ayuda del motor y las referencias del plugin, que lee el agente. Se pidió una página de documentación con todo lo necesario.

Las restricciones son las de `CLAUDE.md`: Lighthouse a 100, JavaScript mínimo y sin duplicar. El plugin cambia seguido, y una documentación copiada a mano se desactualiza sin que nadie lo note.

## Decisión

Se publicó `/documentacion`, una sola página con índice lateral y 20 secciones en cuatro grupos. Cada sección es un archivo Markdown:

- **Las guías** se escriben en `src/documentacion/`.
- **La referencia** se importa de `plugins/statfish/referencias/` con `?raw`, sin copiarla. Es la misma que lee el agente.

`marked` convierte el Markdown en tokens y `components/Markdown.jsx` los pinta como elementos de React, sin HTML crudo. Todo ocurre al construir: al navegador no llegan ni `marked` ni el contenido en JavaScript. Las pruebas comparan las guías con el código del plugin (órdenes, opciones, skills, agentes y patrones) y fallan si falta algo. Un enlace o un formato que no se sabe pintar hace fallar el build.

## Alternativas descartadas

| Alternativa | Por qué se descartó |
| --- | --- |
| Una página por tema | Era la recomendada por SEO: un título por tema y páginas más livianas. El usuario prefirió una sola, donde Ctrl+F encuentra cualquier cosa. |
| Reescribir la referencia en JSX | Dos copias del mismo formato, que se separan con el primer cambio del motor. |
| Un generador de documentación (Docusaurus, VitePress, Starlight) | Otro framework, otro diseño y JavaScript en el navegador, para una página. |
| Un conversor de Markdown propio | Más código que mantener que una dependencia de desarrollo sin dependencias. |
| Esconder los apartados en acordeones | Contradice «La Regla de Todo a la Vista», y Ctrl+F no los encuentra en todos los navegadores. |

## Consecuencias

**A favor:** la referencia no se puede desactualizar y las guías avisan cuando lo hacen. La página pesa 210 KB (unos 52 KB comprimidos) y Lighthouse da 100 en rendimiento, accesibilidad, buenas prácticas y SEO, en móvil y en escritorio, con LCP de 1,0 s en móvil y CLS 0.

**En contra:** las referencias del plugin ahora son públicas en el sitio: al editarlas, hay que escribirlas también para personas. El build de `web/` necesita el monorepo completo, no solo su carpeta. La página tiene unos 4.200 nodos y un solo título para los buscadores.

**Coste de revertir:** bajo. Pasar a una página por tema reutiliza los mismos archivos y el mismo componente: cambian las rutas de `meta.js` y cómo se resuelven los enlaces entre documentos.
