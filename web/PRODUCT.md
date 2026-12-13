# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Desarrolladores que usan Claude Code y quieren saber, antes de lanzar o al cambiar su producto, quién no logra qué, en qué paso y por qué. Llegan desde GitHub, una recomendación o una búsqueda; evalúan en minutos si vale la pena instalar un plugin más y correrlo sobre su propio repositorio.

## Product Purpose

Statfish es un plugin de Claude Code que simula usuarios a partir del código de un producto. Un agente lee el repositorio con evidencia `archivo:línea`; un motor determinista en Python arma con eso una red bayesiana de perfiles, P(perfil), y una cadena de Markov de uso, P(flujo | perfil), sortea la población y calcula los desenlaces. El resultado es un informe (`informe.md`, `informe.html`, planillas CSV y manifiesto) que dice quién logra su objetivo, quién llega por otra ruta, quién termina en otro objetivo y quién no logra nada, y qué cambia si se arregla cada fricción.

Éxito de esta página: que quien llega entienda la diferencia en segundos e instale el plugin con los dos comandos de `claude plugin`.

## Positioning

Simula muchas personas en una sola tanda. Como MiroFish, responde con una población simulada; a diferencia de MiroFish, no le da un agente de lenguaje a cada persona. El LLM lee el código una vez y el motor sortea a todos: la población cuesta 0 tokens, la misma semilla da los mismos bytes y cada fricción apunta a una línea del código. Es «la alternativa de un solo agente a MiroFish» (README del repo).

Fuente de la comparación: `docs/viabilidad.md` del repo statfish (tabla «MiroFish, la v0 de Volutus y Statfish»). MiroFish simula N agentes LLM durante R rondas y su costo escala con N × R; no es reproducible; simula la interacción social con agentes que conversan. Statfish modela el boca a boca entre cohortes con una fórmula y supuestos declarados.

## Operating Context

- Se instala por persona: `claude plugin marketplace add DiegoPyLL/statfish` y `claude plugin install statfish@statfish`. Necesita Python 3.11 o más.
- Se usa dentro de cualquier repo: `/statfish:simular "¿Quién no logra contactar, en qué paso y por qué?"`.
- Recorre las etapas 0 a 7: inventario, exploración, descubrimientos, personas, coherencia, render, cadena y objetivos, resultados y calibración.
- Deja todo en `<repo>/statfish/<fecha>-<slug>/`.
- Habla el idioma de quien pregunta: el informe, los borradores de issue y los mensajes salen en español, inglés, portugués de Brasil, francés, alemán, chino simplificado o japonés (`statfish contexto --idioma`). El sitio y la documentación están en esos mismos siete.
- Recalcula sin Claude Code ni ningún LLM: `statfish reproducir <corrida>` compara byte a byte.
- Render opcional con Playwright (Node 18+): abre cada pantalla en los tamaños que cubren a la mayoría y calcula la probabilidad de encontrar cada elemento y un mapa de calor (F16).

## Capabilities and Constraints

- Skills: `/statfish:simular`, `/statfish:reproducir`, `/statfish:calibrar`, `/statfish:patron`.
- Agentes: `statfish:explorador` (uno por lote), `statfish:elicitador` (K = 5), `statfish:revisor` (tres jueces).
- Motor sin dependencias, sin red. Fórmulas F1 a F18 documentadas.
- Cifras presentadas como prior con intervalo, nunca como pronóstico.
- Sin interacción social entre usuarios simulados (fuera de alcance).
- Repositorio público en GitHub: https://github.com/DiegoPyLL/statfish. Licencia: MIT, salvo las fotos, las fuentes y las skills de terceros (ver el README de la raíz). No afirmar «gratis»: correrlo consume tokens de Claude Code.
- Dominio del sitio: sin decidir.

## Brand Commitments

- Nombre: Statfish.
- Investigador: Óscar, un pez óscar de cuerpo perla con jaspeado naranja y manchas negras. Óscar es quien hace las investigaciones; habla como un colega, sin chistes ni exclamaciones.
- Óscar se muestra siempre con su foto de referencia, de Daniel Franco en Pexels (original en `../docs/marca/oscar-pexels-15431850.jpg`; el sitio publica sus recortes `public/oscar-*.avif` y `.webp`, el logo `public/oscar-logo-*.webp`, el favicon y `og.png`), sin redibujarlo en SVG ni ilustración. El Óscar albino anterior (`../docs/marca/oscar.png`) queda como historia, por decisión del usuario.
- Logo: Óscar entero sobre su fondo negro.
- Pie: otro óscar, de color natural, en la foto «Astronotus ocellatus» de Jón Helgi Jónsson (Wikimedia Commons, CC BY-SA 3.0), con la sombra rescatada de la versión de 2006 del mismo archivo, reescalado, con el detalle realzado y recortado del fondo con todo su cuerpo, para que el título del pie pase por detrás, por decisión del usuario. No es Óscar y no lo reemplaza; va con su crédito a la vista.
- Paleta medida en la foto: noche `#000000`, perla `#eae1ca`, naranja `#d86925`, aleta `#7a777b`; rojo del ojo `#c2412b`, avivado para alertas. En la página, los textos sobre fondo usan variantes de estos tonos que pasan el contraste AA en cada tema.
- Voz: frases cortas, cada número con su intervalo, español de Chile, coma decimal y punto de miles.
- Guía de identidad: `../docs/marca/identidad.html`.

## Evidence on Hand

- Cifras de ejemplo, permitidas y rotuladas como tales (decisión del usuario): las del demo Taller Brisa (47,2 de cada 100 logran su objetivo, de 29,8 a 67,8; 21,5 de cada 100 se pierden por el código, de 10,0 a 35,4; 250.000 usuarios con desenlace exacto; semilla 20261203).
- Estimaciones de costo del análisis de viabilidad (no medidas en producción).
- No hay clientes, testimonios, casos publicados ni benchmarks externos. No inventarlos.
- La foto de Óscar mide 554 × 554 px; su origen y derechos de uso están por confirmar.

## Product Principles

1. Una población en una tanda: el LLM lee, el motor sortea.
2. Reproducible o no cuenta: misma semilla, mismos bytes.
3. Evidencia antes que opinión: cada fricción con su `archivo:línea`.
4. Prior con intervalo, nunca pronóstico.
5. Óscar investiga; las cifras son del motor.

## Accessibility & Inclusion

WCAG 2.2 AA en tema claro y oscuro, foco visible, movimiento reducido respetado (doctrina del template, `CLAUDE.md`).
