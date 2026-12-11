---
version: 1
slug: "src-paginas-inicio-jsx"
primary_target: "src/paginas/Inicio.jsx"
related_targets: ["src/components/Pagina.jsx","src/styles/main.css"]
---

# Inicio (landing de Statfish)

- Alcance: la portada `/`, modo Persuade.
- Audiencia: desarrolladores que usan Claude Code y evalúan instalar el plugin.
- Acción: instalar con `claude plugin marketplace add DiegoPyLL/statfish` y `claude plugin install statfish@statfish`, copiables desde la ficha.
- Prueba: la comparación con un enjambre (docs/viabilidad.md del repo statfish) y una corrida de ejemplo con cifras ilustrativas, rotuladas.
- Restricciones: Óscar es la foto, sin redibujar; el logo es la lámina; sin «open source» ni clientes inventados.
- Momento memorable: el titular enorme sobre la noche y Óscar limpio debajo, enfocándose al cargar.
- Sin resolver: dominio del sitio, origen y derechos de la foto, foto en alta resolución (hoy limita a Óscar a 554 px).

## Direction contract

THESIS: La landing es la noche de estudio de Óscar: toda la página es el negro de su foto, con tipografía enorme, mucho aire y un solo acento naranja. Referencias de Awwwards: Inkfish (negro y claro, tipografía a pantalla completa), Evervault (herramienta para desarrolladores centrada en una idea) y Family of Fish (la fotografía como protagonista).

OWN-WORLD: Dos temas con los mismos tokens, la noche de la foto y la misma pecera de día. Perla para el texto, naranja del jaspeado para acción y datos, aleta para la banda del gráfico, rojo del ojo solo para lo que se pierde. Tarjetas en una superficie apenas más clara con borde de 1px; el pie cierra con el llamado a instalar junto a un óscar en la esquina. Archivo 700 con tracking cerrado en los titulares, JetBrains Mono solo para comandos, datos e índices.

STORY: Quien llega entiende en el primer pantallazo qué es Statfish (un plugin de Claude Code) y qué hace (simula a miles de personas desde el código y dice quién no logra qué, dónde y por qué); bajo Óscar encuentra cómo empezar (tres comandos). Después ve cómo funciona en cuatro pasos simples y qué trae el informe; lo cree con la comparación con un enjambre; resuelve dudas en preguntas abiertas, e instala desde la portada, a la que llevan el botón «Instalar» de la cabecera fija y el llamado del pie.

FIRST VIEWPORT: Todo centrado sobre la noche, bajo la cabecera fija con «Instalar» en naranja. El titular enorme en tres líneas, con presencia, la bajada que dice qué es Statfish en tres líneas y Óscar limpio debajo, a 554 px como máximo, visible apenas se llega. Bajo Óscar, la ficha «Instalar y usar» con los dos comandos de instalación y la primera pregunta, cada uno con su botón Copiar; al pie, tres cifras separadas por reglas.

UX: Todo a la vista (ver DESIGN.md, «La Regla de Todo a la Vista»). Secciones en el orden en que se necesitan: Cómo funciona, Informe, Comparación, Preguntas e Instalar. Lo técnico como nota aparte, después de la explicación simple. Las respuestas, abiertas.

FORM: Todo en noche, portada A2 (Óscar al centro, titular enorme), con los accesos al plugin bajo Óscar por decisión del usuario. Se probó B1 (centrada compacta, ficha antes de Óscar) y se volvió a A2 para que el titular tenga presencia. Interacción firma: copiar desde la ficha con confirmación en el mismo lugar. Movimiento: al cargar, solo Óscar se enfoca; al hacer scroll, los bloques suben con un fundido, solo con CSS (`animation-timeline: view()`) y detrás de `@supports`; además, lo que responde a algo (el botón al copiar) o explica un dato (las bandas del gráfico se abren desde su mediana).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
