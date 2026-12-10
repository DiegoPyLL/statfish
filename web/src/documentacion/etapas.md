# Etapas y carpeta de la corrida

## Las etapas

Cada etapa deja archivos en la corrida y se cierra con una orden del motor. Una interrupción no pierde lo que ya quedó escrito.

| Etapa | Quién | Qué pasa | Qué deja |
|---|---|---|---|
| 0. Contexto e inventario | Motor | Detecta las tecnologías, mide cada archivo y reparte la lectura. Confirma que se puede guardar y busca los candidatos a fricción | `contexto.toml`, `descubrimientos/inventario.json`, `descubrimientos/candidatos.json` |
| 1. Exploración | Un explorador por lote | Busca objetivos, pantallas, reglas, entorno y público, y responde cada candidato | `descubrimientos/lotes/` |
| 2. Descubrimientos | Motor y Claude Code | Une los lotes, verifica cada cita y revisa el catálogo de patrones | `descubrimientos/*.toml`, `recorrido.toml` |
| 3. Personas y modelo | Claude Code y cinco elicitadores | Declara las personas y sus probabilidades, con fuentes públicas o rangos | `modelo/`, `anclas/`, `elicitacion/` |
| 3b. Coherencia | Tres revisores | Marcan combinaciones sin sentido, y cada marca se vuelve una regla | `descubrimientos/revision/` |
| 4. Render, opcional | Playwright | Mide dónde queda cada botón en cada tamaño de pantalla | `render/`, `salida/visual/` |
| 5. Cadena y objetivos | Claude Code | Describe el camino de cada objetivo, paso a paso | `modelo/` |
| 5b. Comprobación, opcional | Playwright | Corre cada fricción en un navegador y dice si ocurre | `comprobacion/` |
| 5c. Contagio, opcional | Claude Code | Describe cuánto cuenta cada persona su experiencia y qué cambia en quien la escucha | `modelo/` |
| 6. Resultados | Motor | Sortea la población, calcula y escribe el informe | `informe.html`, `informe.md`, `salida/` |
| 7. Calibración, opcional | Tú y el motor | Corrige los supuestos con conteos reales | `calibracion.toml` |

## Cómo se reparte la lectura

El inventario estima los tokens de cada archivo y clasifica el repositorio. De eso depende cuántos exploradores trabajan.

| Clase | Tokens estimados | Cómo se lee |
|---|---|---|
| Chico | Menos de 60.000 | Claude Code lo lee entero, sin exploradores |
| Mediano | De 60.000 a 600.000 | Un explorador por lote, en paralelo. Hasta ocho lotes, y lo que no cabe queda en el índice |
| Grande | 600.000 o más | Solo los lotes prioritarios: rutas, formularios, estilos y esquema. Del resto queda el índice |

Para ver la clase de tu repositorio sin empezar una corrida:

```bash
statfish inventario .
```

```text
archivos: 6 (6 legibles) · líneas: 229 · bytes: 9.948 · tokens estimados: 2.846
clase: chico · modo: directo
por tipo (tokens): plantilla 1.628; estilo 615; codigo 481; contenido 122
```

## La carpeta de la corrida

Todo queda en `statfish/<fecha>-<nombre>/`, dentro de tu repositorio:

```text
statfish/2026-12-03-agendar/
├── contexto.toml         la pregunta, el commit y las tecnologías
├── descubrimientos/      lo que se leyó del código, con citas
├── recorrido.toml        la bitácora y los patrones revisados
├── modelo/               personas, reglas, cadena e hipótesis, por partes
├── anclas/               copia de las cifras públicas que se usan
├── elicitacion/          los rangos que propuso cada elicitador
├── render/               capturas y medidas, si hubo render
├── comprobacion/         qué fricciones ocurren en un navegador, si se comprobó
├── lectura.md            el texto del informe, con marcadores
├── hallazgos.toml        cada hallazgo, con su estado
├── informe.html          el informe, para leer
├── informe.md            el mismo, en Markdown
├── salida/               resultados, planillas, imágenes y borradores
└── manifiesto.json       la huella de cada entrada y cada salida
```

`informe.*`, `salida/` y `manifiesto.json` los escribe el motor: no los edites. Para cambiar un resultado, cambia el modelo o `lectura.md` y vuelve a correr. Un modelo chico puede ir en un solo archivo, `modelo.toml`.

Puedes versionar la carpeta o ignorarla. Si la versionas, otra persona puede reproducir la corrida y comparar la siguiente. Antes, revisa que las capturas no muestren nada que no quieras publicar.
