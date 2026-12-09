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
- Momento memorable: Óscar sobre negro con su clave numerada de hallazgos.
- Sin resolver: dominio del sitio, origen y derechos de la foto, foto en alta resolución.

## Direction contract

THESIS: La landing es una lámina de ictiología: Óscar catalogado como espécimen sobre negro, y su clave numerada explica el método. Rechaza el hero de herramienta para desarrolladores: terminal animada a la derecha y grilla de tarjetas iguales debajo.

OWN-WORLD: Negro de estudio puro donde vive la foto; fichas de catálogo perla con renglones finos y campos tabulados; marcadores numerados sobre el pez y su clave debajo; naranja del jaspeado para datos y acción; gris aleta para reglas; rojo del ojo solo para lo que se pierde. Archivo en títulos y texto, cursiva solo para el nombre en latín, JetBrains Mono solo para comandos y datos.

STORY: Quien llega entiende que Statfish simula una población entera desde el código en una sola tanda, lo cree al ver la comparación con un enjambre y la corrida de ejemplo, e instala copiando dos comandos de la ficha.

FIRST VIEWPORT: Banda negra a todo el ancho. Arriba a la izquierda, el título en dos o tres líneas y la bajada; debajo, la ficha perla con los dos comandos y sus botones de copiar, la acción principal. A la derecha, ocupando unos siete doceavos, Óscar con tres marcadores numerados (ojo, jaspeado, aleta caudal) y su clave bajo la foto.

FORM: Lámina de ictiología, primero de mi lista ordenada (IMPECCABLE’S PICK); seed:975f69f0b1f9fe68. Interacción firma: copiar desde la ficha con confirmación en el mismo lugar. Movimiento: los marcadores aparecen uno a uno al cargar, con salida exponencial; nada más se anima.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
