# Informe, lectura, hallazgos e issues

`statfish correr` escribe `informe.md` con dos partes: las tablas fijas, que calcula el motor, y la
`lectura.md` del agente con sus marcadores resueltos. **Ninguna cifra se escribe a mano.** Si el modelo
cambia, se vuelve a correr y el texto se regenera; no se edita.

También escribe `informe.html`, con los mismos resultados y la misma lectura, y, con `[personas]`, dos planillas:
`salida/perfiles.csv` y `salida/usuarios.csv`. Todo entra en el manifiesto, así que `reproducir` también lo compara
byte a byte.

## Marcadores

`{{ruta|filtro}}` toma un valor de `salida/resultados.json`, o de `contexto.toml` con el prefijo
`contexto.`, y lo formatea:

| Marcador | Resultado |
|---|---|
| `{{metricas.perdida_por_codigo\|pct}}` | `1,3 %` |
| `{{metricas.perdida_por_codigo\|pct:2}}` | `1,27 %` |
| `{{metricas.contacto_total\|pp:1}}` | `23,6` (puntos, «de cada 100») |
| `{{reglas.R9.perdida\|mil}}` | `3,59` («de cada 1.000») |
| `{{robustez.n}}` | `200` |
| `{{morris.0.parametro\|texto}}` | `resuelve_nombre_claro` |
| `{{contexto.repo.commit_corto\|texto}}` | `76b713a` |
| `{{objetivos.categorias.logra.valor\|pct}}` | `58,8 %` |
| `{{perfiles.P3.objetivos.logra.valor\|pct:0}}` | `41 %` |
| `{{coherencia.0.muestra\|pct}}` | `3,2 %` |
| `{{ ( hipotesis.todos.perdida_por_codigo - hipotesis.base.perdida_por_codigo ) / hipotesis.base.perdida_por_codigo \|pct:0}}` | `−67 %` |

Estos son los filtros:

| Filtro | Qué hace |
|---|---|
| `pct[:d]` | ×100 con `d` decimales (1 por defecto) y « %» |
| `pp[:d]` | ×100, sin «%» (2 por defecto) |
| `mil[:d]` | ×1.000 (2 por defecto) |
| `dec[:d]` | El número, con `d` decimales (2 por defecto) |
| `num[:c]` | `c` cifras significativas (3 por defecto) |
| `entero` | Entero con punto de miles |
| `texto` | El texto tal cual |

Sin filtro, un entero sale con `entero` y un decimal con `num`. Si la ruta no existe, el marcador queda
sin resolver y `correr` falla, con la lista de los marcadores malos.

Una expresión dentro de un marcador lleva espacios alrededor de cada operador y paréntesis: `+`, `-`, `*`,
`/`, `(` y `)`. Los ids con signos, como `R1+R2`, funcionan en una ruta sola, sin espacios.

## Qué hay en `resultados.json`

| Ruta | Qué es |
|---|---|
| `metricas.<id>` | Cada métrica en p50, sobre la población grande |
| `desenlaces.<id>` | Probabilidad de cada desenlace (de cada llegada) |
| `intervalos.<métrica>.p5\|p50\|p95` | Intervalo de los sorteos (F9); también `intervalos.masa_<perfil>` |
| `perfiles.<id>.masa`, `.masa_p5`, `.masa_p95`, `.n` | P(perfil) y su intervalo |
| `perfiles.<id>.metricas.<m>`, `.desenlaces.<d>` | Dentro del perfil |
| `perfiles.<id>.reglas.<regla>.perdida\|friccion` | Por cada usuario del perfil |
| `reglas.<id>.perdida`, `.friccion`, `.total`, `.por_desenlace.<d>` | Por cada llegada |
| `robustez.n`, `.top1_perdida.<regla>`, `.top3_perdida.<regla>`, `.top3_friccion.<regla>` | F11 |
| `morris.<i>.parametro`, `.rango`, `.<métrica>.mu_estrella\|sigma` | F10, ordenado por `ordenar_por` |
| `hipotesis.base\|<id>.<métrica>`, `.texto` | Cada escenario |
| `cobertura.pares\|arcos\|superficies.…` | Cubiertos, universo y faltantes |
| `fidelidad.declaradas`, `.automatica` | F12 |
| `parametros.<id>.p50\|p10\|p90\|fuente\|texto` | Los supuestos usados |
| `usuarios.total\|representativos\|cobertura` | Cuántos usuarios hay con traza |
| `tamanos.<etapa>` | Los tamaños con que se corrió |

Con `[personas]` y `[cadena.cumple]` hay además:

| Ruta | Qué es |
|---|---|
| `personas.dimensiones.<dimensión>`, `.extras`, `.depende` | Qué variable cumple cada dimensión y de qué depende cada una |
| `objetivos.categorias.<cat>.valor\|p5\|p95` | `logra`, `otra_ruta`, `otro_objetivo` u `omite`, sobre la población grande y con el intervalo de los sorteos |
| `objetivos.por_objetivo.<objetivo>.masa\|<cat>` | Cuántos traen ese objetivo y cómo terminan |
| `objetivos.textos.<cat>`, `objetivos.cumple.<desenlace>.objetivo\|ruta` | Los textos de las categorías y la tabla `[cadena.cumple]` |
| `intervalos.objetivo_<cat>`, `intervalos.objetivo_<cat>_<perfil>` | `.p5\|p50\|p95` de cada categoría, en total y por perfil |
| `perfiles.<id>.texto`, `.objetivos.<cat>.valor\|p5\|p95` | Quién es y cómo le va con su objetivo |
| `perfiles.<id>.ficha.ficha.combinacion.<dimensión>`, `.ficha.ficha.masa` | La ficha (moda secuencial) y la parte del perfil con esa combinación exacta |
| `perfiles.<id>.ficha.comunes.<i>.combinacion\|masa`, `.ficha.marginales.<dimensión>.valor\|masa` | Las cinco combinaciones más comunes y la moda de cada dimensión |
| `coherencia.<i>.id\|texto\|maximo\|minimo\|muestra\|n\|dentro` | Cada cota (F18) sobre la población grande; `dentro` es `true` si se cumple |
| `hipotesis.<id>.objetivos.<cat>` | Las cuatro categorías en cada escenario |

Con render (`render/<pantalla>/<ancho>x<alto>.json`):

| Ruta | Qué es |
|---|---|
| `visual.parametros.visual_retencion\|visual_izquierda\|visual_area\|visual_persistencia` | r, β, γ y ρ en p50 |
| `visual.ventanas.<i>.id\|ancho\|alto\|clase\|dispositivo` | Los tamaños renderizados |
| `visual.pantallas.<pantalla>.<ventana>.<elemento>.encuentra\|cuota\|estado` | F16 en p50: P(encuentra), la primera mirada y el estado («no está», «no se ve», «tapado» o vacío) |
| `visual.perfiles.<id>` | La ventana de la ficha de cada perfil |
| `visual.breakpoints` | Los cortes de ancho que separan las clases |

Con `[contagio]`:

| Ruta | Qué es |
|---|---|
| `contagio.metricas.<métrica>.sin\|con\|diferencia` | La métrica sin contagio (ronda 0) y en la última ronda, sobre la población grande |
| `contagio.metricas.<métrica>.con_p5_p95.0\|1`, `.diferencia_p5_p95.0\|1` | p5 y p95 de los sorteos de los parámetros |
| `contagio.objetivos.sin\|con.<cat>` | Las cuatro categorías, sin y con contagio |
| `contagio.por_ronda.<t>.previa.ninguna\|favorable\|adversa` | Con qué opinión llega la cohorte t; `.metricas.<m>` y `.opinion.<o>`, con cuál sale |
| `contagio.afecta.p\|favorable\|adversa` | F19 por llegada: P(afecta a alguien) y a cuántos convence de cada opinión; `.perfiles.<id>.…`, por perfil |
| `contagio.reglas.<regla>.adversa` | A cuántos convence en contra cada fricción, por llegada (F8 aplicado a la opinión) |
| `contagio.robustez.top1\|top3.<regla>` | F11 sobre ese orden |
| `contagio.hipotesis.<id>.con\|sin.<métrica>` | Cada arreglo, con contagio |
| `contagio.morris.<i>.parametro`, `.<métrica>.mu_estrella` | Morris de los supuestos del contagio |
| `contagio.comprobacion.max_z\|dentro` | La comparación de F20 con la simulación de agentes |

Una ventana va tal cual en la ruta: `{{visual.pantallas.inicio.360x800.cta_portada.encuentra|pct:0}}`.

## `lectura.md`

Va en el informe, debajo de la cabecera:

- **Primero lo principal:** el nivel con su intervalo, las fricciones que explican la pérdida, la pérdida
  silenciosa si la hay y el orden robusto.
- **Después qué cambia si se arregla** (hipótesis) y qué supuesto conviene medir (Morris).
- **Separa lo que el código explica de lo que dependen los priors de intención.** Sin datos, el nivel total no
  es una predicción.
- **Las cifras, como marcadores.** `validar` avisa si encuentra porcentajes o decimales escritos a mano.
- **Con personas**, di qué parte logra su objetivo, qué perfil queda peor y por qué. Con render, cita la
  P(encuentra) del elemento que explica la diferencia entre tamaños.

En `informe.html`, `lectura.md` y los hallazgos se convierten con un Markdown chico: títulos, párrafos, listas,
citas, tablas, **negrita**, *cursiva*, `código` y enlaces. Un enlace solo puede ir a `http(s)://`, a un ancla `#…` o
a una ruta relativa; cualquier otro esquema queda como `#`.

## `hallazgos.toml`

```toml
[[hallazgos]]
id = "H-R9"
regla = "R9"
patron = "P-MISMO-TEXTO-DOS-DESTINOS"
titulo = "«Cuéntanos tu proyecto» lleva al brief en un lugar y al formulario en otro"
clase = "falla"                  # falla | confuso | funcion_que_falta | no_es_falla
estado = "nuevo"                 # nuevo | confirmado | issue #77 | resuelto | descartado
perfiles = ["S2"]
commit = "76b713a"
evidencia = [{ cita = "src/data/paginas-de-servicio.js:66", extracto = "proyecto: '/brief-web'," }]
resumen = "La mayor pérdida en el {{robustez.top1_perdida.R9|pct}} de los sorteos."
cuerpo = '''
## Qué pasa
…con marcadores…
'''
```

- `resumen` va en la tabla de hallazgos del informe.
- Si el hallazgo tiene `cuerpo`, `correr` escribe `salida/issues/<id>.md` con el título y el cuerpo
  resueltos. El issue se crea con ese archivo, por ejemplo `gh issue create --body-file`, **solo con la
  confirmación de quien corre la herramienta**.
- **Todo borrador sale con etiquetas** (labels), y el issue se crea siempre con ellas, un `--label` por etiqueta.
  `correr` las anota en `salida/issues/issues.json`, con el título y el archivo de cada borrador. La primera es
  siempre `statfish`, sea el hallazgo de UX, de datos o de lo que sea: dice de dónde salió. Después van las que dicen
  qué es: las de `etiquetas = [...]` si el hallazgo las trae, o las de su clase: `falla` → `bug`, `confuso` → `ux`,
  `funcion_que_falta` → `enhancement`. Un borrador que no dice qué es es un error de `validar`.
- `clase` es opcional y dice qué es el hallazgo: una falla, algo confuso, una función que falta o algo que no es una
  falla. Lo último queda en el informe, pero no deja borrador.
- Con [comprobación](comprobacion.md), el borrador cierra con la clase, «Cómo reproducirlo», qué debería pasar, qué pasa
  y «Listo cuando». Los escribe el motor desde el guion: no los repitas en `cuerpo`.
- Al reproducir en un commit nuevo, un hallazgo con evidencia vencida queda marcado como «posible arreglo,
  verificar».

## Las planillas

Solo se escriben con `[personas]`. Son UTF-8, con coma como separador, punto decimal y fin de línea `\n`. Las
probabilidades van como proporción, de 0 a 1, con 6 cifras significativas. Las columnas de las dimensiones llevan el
nombre de la dimensión (`nivel_socioeconomico`), no el de la variable (`nse`): así dos productos dan planillas con
el mismo esquema.

**`salida/perfiles.csv`**, un perfil por fila:

| Columnas | Qué son |
|---|---|
| `id`, `nombre`, `texto` | El perfil |
| `masa`, `masa_p5`, `masa_p95`, `n` | P(perfil), su intervalo y cuántos usuarios de la población grande caen en él |
| `ficha_masa`, `combinaciones_distintas` | La parte del perfil con la combinación exacta de la ficha, y cuántas combinaciones distintas hay |
| `<dimensión>`, `<dimensión>_masa` | El valor de la ficha en cada dimensión y la parte del perfil que lo tiene |
| `metrica_<id>` | Cada métrica dentro del perfil |
| `objetivo_<cat>`, `objetivo_<cat>_p5`, `objetivo_<cat>_p95` | Las cuatro categorías, con su intervalo |
| `regla_principal`, `regla_principal_perdida`, `regla_principal_friccion` | La regla que más pesa en el perfil |

**`salida/usuarios.csv`**, un usuario con traza por fila:

| Columnas | Qué son |
|---|---|
| `id`, `tipo`, `peso`, `perfil`, `nombre` | `tipo` es `representativo` o `cobertura`; `peso` es p/q y solo lo llevan los de cobertura, que son raros a propósito |
| `<dimensión>`, extras, `ancho`, `alto` | Sus atributos |
| `ventana` | Solo con render: el tamaño con que se miden sus `v.` |
| `afecta`, `convence_favor`, `convence_contra` | Solo con `[contagio]`: F19 y a cuántos convence de cada opinión |
| `objetivo_<cat>`, `metrica_<id>` | Lo esperado para ese usuario: probabilidades exactas |
| `desenlace`, `categoria` | Lo que pasó en su traza sorteada |
| `coherencia` | `ok`, o los ids de las cotas en cuyo conjunto improbable cae (separados por `;`) |

## `informe.html`

Un solo archivo, sin recursos externos: el CSS y un JS mínimo van dentro. Se abre desde la carpeta de la corrida,
porque las capturas se enlazan por ruta relativa (`render/<pantalla>/<ventana>.png`); si una falta, el mapa de calor
se ve igual sobre un fondo liso.

Sus secciones, en orden: cifras clave, lectura, objetivos (barras apiladas al 100 % por perfil, con su intervalo),
perfiles con su ficha, «Dónde se mira» (la tabla de P(encuentra) y, por pantalla y ventana, la captura con el mapa de
calor de F16, un recuadro enfocable por cada elemento del guion y el enlace a su imagen), hallazgos, opinión y
contagio (si hay `[contagio]`), reglas,
hipótesis, sensibilidad, coherencia, usuarios sintéticos (los de cobertura van marcados como raros a propósito), lo
que se leyó del código, y cobertura y evidencia. Cada gráfico tiene su tabla equivalente y un tooltip que se abre con
el puntero o el teclado.

Con `[personas]`, «Coherencia de las personas» (en `informe.md` y en `informe.html`) empieza diciendo si hubo revisión
de coherencia (etapa 3b): cuántos jueces, cuántas marcas quedaron con consenso y qué se decidió con cada una. Si falta
`descubrimientos/revision/consenso.json`, dice que la corrida quedó «sin revisión de coherencia».

## Las imágenes de F16

Con render, `statfish correr` y `statfish visual` dejan una imagen por pantalla y tamaño en
`salida/visual/<pantalla>/<ancho>x<alto>.png`, para mirar el campo y juzgar si la medida tiene sentido:

- **Arriba**, la pantalla, la ventana, los cuatro parámetros en p50 y la leyenda. Una variante muestra su CSS.
- **Al medio**, la captura de la página completa. Encima va la primera mirada de cada elemento interactivo, en celdas
  de 16 px con opacidad ∝ √(celda / máximo), el mismo naranja de `informe.html`. Una línea punteada marca cada
  pantalla de scroll, con la parte de la atención que queda (r^k). Cada elemento del guion lleva un recuadro, uno por
  línea si el enlace se parte, y una etiqueta con P(encuentra) y, entre paréntesis, la primera mirada.
- **Abajo**, los elementos del guion que no compiten (no están, no se ven o algo los tapa) y un aviso si la captura
  falta o no se pudo leer. Sin captura, la página es un esquema con la caja de cada elemento.

Los PNG los escribe el motor, sin dependencias. Los bytes comprimidos dependen de la versión de zlib; los píxeles no.
Por eso el manifiesto guarda de cada imagen el sha256 de sus píxeles sin comprimir, y `reproducir` compara eso.

## `relatos.toml`

```toml
[[relatos]]
id = "U13"
huella = "1f0c…"                 # la de salida/usuarios.json
texto = "Dueño de una cafetería y cliente de Volutus. Navega con JavaScript apagado…"
```

El relato se escribe con los atributos ya fijos. Si el usuario cambia porque cambió el modelo, el informe lo
marca como desactualizado.
