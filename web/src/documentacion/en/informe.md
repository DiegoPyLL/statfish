# Report, reading, findings and issues

`statfish correr` writes `informe.md` in two parts: the fixed tables, which the engine computes, and the agent’s `lectura.md` with its markers resolved. **No figure is written by hand.** If the model changes, the run is repeated and the text is regenerated; it is not edited.

It also writes `informe.html`, with the same results and the same reading, and, with `[personas]`, two spreadsheets: `salida/perfiles.csv` and `salida/usuarios.csv`. Everything goes into the manifest, so `reproducir` also compares it byte by byte.

## Markers

`{{ruta|filtro}}` takes a value from `salida/resultados.json`, or from `contexto.toml` with the prefix `contexto.`, and formats it in the language of the run:

| Marker | Result |
|---|---|
| `{{metricas.perdida_por_codigo\|pct}}` | `1.3%` |
| `{{metricas.perdida_por_codigo\|pct:2}}` | `1.27%` |
| `{{metricas.contacto_total\|pp:1}}` | `23.6` (points, “out of 100”) |
| `{{reglas.R9.perdida\|mil}}` | `3.59` (“out of 1,000”) |
| `{{robustez.n}}` | `200` |
| `{{morris.0.parametro\|texto}}` | `resuelve_nombre_claro` |
| `{{contexto.repo.commit_corto\|texto}}` | `76b713a` |
| `{{objetivos.categorias.logra.valor\|pct}}` | `58.8%` |
| `{{perfiles.P3.objetivos.logra.valor\|pct:0}}` | `41%` |
| `{{coherencia.0.muestra\|pct}}` | `3.2%` |
| `{{ ( hipotesis.todos.perdida_por_codigo - hipotesis.base.perdida_por_codigo ) / hipotesis.base.perdida_por_codigo \|pct:0}}` | `−67%` |

These are the filters:

| Filter | What it does |
|---|---|
| `pct[:d]` | ×100 with `d` decimals (1 by default) and “%” |
| `pp[:d]` | ×100, without “%” (2 by default) |
| `mil[:d]` | ×1,000 (2 by default) |
| `dec[:d]` | The number, with `d` decimals (2 by default) |
| `num[:c]` | `c` significant figures (3 by default) |
| `entero` | Integer with thousands separator |
| `texto` | The text as is |

Without a filter, an integer comes out with `entero` and a decimal with `num`. If the path does not exist, the marker stays unresolved and `correr` fails, with the list of the bad markers.

An expression inside a marker has spaces around each operator and parenthesis: `+`, `-`, `*`, `/`, `(` and `)`. Ids with signs, such as `R1+R2`, work in a path on its own, without spaces.

## What is in `resultados.json`

| Path | What it is |
|---|---|
| `metricas.<id>` | Each metric at p50, over the large population |
| `desenlaces.<id>` | Probability of each outcome (per arrival) |
| `intervalos.<métrica>.p5\|p50\|p95` | Interval of the draws (F9); also `intervalos.masa_<perfil>` |
| `perfiles.<id>.masa`, `.masa_p5`, `.masa_p95`, `.n` | P(profile) and its interval |
| `perfiles.<id>.metricas.<m>`, `.desenlaces.<d>` | Within the profile |
| `perfiles.<id>.reglas.<regla>.perdida\|friccion` | Per user of the profile |
| `reglas.<id>.perdida`, `.friccion`, `.total`, `.por_desenlace.<d>` | Per arrival |
| `robustez.n`, `.top1_perdida.<regla>`, `.top3_perdida.<regla>`, `.top3_friccion.<regla>` | F11 |
| `morris.<i>.parametro`, `.rango`, `.<métrica>.mu_estrella\|sigma` | F10, sorted by `ordenar_por` |
| `hipotesis.base\|<id>.<métrica>`, `.texto` | Each scenario |
| `cobertura.pares\|arcos\|superficies.…` | Covered, universe and missing |
| `fidelidad.declaradas`, `.automatica` | F12 |
| `parametros.<id>.p50\|p10\|p90\|fuente\|texto` | The assumptions used |
| `usuarios.total\|representativos\|cobertura` | How many users there are with a trace |
| `tamanos.<etapa>` | The sizes it was run with |

With `[personas]` and `[cadena.cumple]` there is also:

| Path | What it is |
|---|---|
| `personas.dimensiones.<dimensión>`, `.extras`, `.depende` | Which variable fills each dimension and what each one depends on |
| `objetivos.categorias.<cat>.valor\|p5\|p95` | `logra`, `otra_ruta`, `otro_objetivo` or `omite`, over the large population and with the interval of the draws |
| `objetivos.por_objetivo.<objetivo>.masa\|<cat>` | How many bring that goal and how they end |
| `objetivos.textos.<cat>`, `objetivos.cumple.<desenlace>.objetivo\|ruta` | The texts of the categories and the `[cadena.cumple]` table |
| `intervalos.objetivo_<cat>`, `intervalos.objetivo_<cat>_<perfil>` | `.p5\|p50\|p95` of each category, in total and per profile |
| `perfiles.<id>.texto`, `.objetivos.<cat>.valor\|p5\|p95` | Who it is and how it does with its goal |
| `perfiles.<id>.ficha.ficha.combinacion.<dimensión>`, `.ficha.ficha.masa` | The card (sequential mode) and the share of the profile with that exact combination |
| `perfiles.<id>.ficha.comunes.<i>.combinacion\|masa`, `.ficha.marginales.<dimensión>.valor\|masa` | The five most common combinations and the mode of each dimension |
| `coherencia.<i>.id\|texto\|maximo\|minimo\|muestra\|n\|dentro` | Each bound (F18) over the large population; `dentro` is `true` if it holds |
| `hipotesis.<id>.objetivos.<cat>` | The four categories in each scenario |

With rendering (`render/<pantalla>/<ancho>x<alto>.json`):

| Path | What it is |
|---|---|
| `visual.parametros.visual_retencion\|visual_izquierda\|visual_area\|visual_persistencia` | r, β, γ and ρ at p50 |
| `visual.ventanas.<i>.id\|ancho\|alto\|clase\|dispositivo` | The rendered sizes |
| `visual.pantallas.<pantalla>.<ventana>.<elemento>.encuentra\|cuota\|estado` | F16 at p50: P(finds), the first look and the status (“not there”, “not visible”, “covered” or empty) |
| `visual.perfiles.<id>` | The window of each profile’s card |
| `visual.breakpoints` | The width breakpoints that separate the classes |

With `[contagio]`:

| Path | What it is |
|---|---|
| `contagio.metricas.<métrica>.sin\|con\|diferencia` | The metric without contagion (round 0) and in the last round, over the large population |
| `contagio.metricas.<métrica>.con_p5_p95.0\|1`, `.diferencia_p5_p95.0\|1` | p5 and p95 of the parameter draws |
| `contagio.objetivos.sin\|con.<cat>` | The four categories, without and with contagion |
| `contagio.por_ronda.<t>.previa.ninguna\|favorable\|adversa` | With which opinion cohort t arrives; `.metricas.<m>` and `.opinion.<o>`, with which it leaves |
| `contagio.afecta.p\|favorable\|adversa` | F19 per arrival: P(affects someone) and how many it convinces of each opinion; `.perfiles.<id>.…`, per profile |
| `contagio.reglas.<regla>.adversa` | How many each friction turns against the product, per arrival (F8 applied to opinion) |
| `contagio.robustez.top1\|top3.<regla>` | F11 over that order |
| `contagio.hipotesis.<id>.con\|sin.<métrica>` | Each fix, with contagion |
| `contagio.morris.<i>.parametro`, `.<métrica>.mu_estrella` | Morris of the contagion assumptions |
| `contagio.comprobacion.max_z\|dentro` | The comparison of F20 with the agent simulation |

A window goes into the path as is: `{{visual.pantallas.inicio.360x800.cta_portada.encuentra|pct:0}}`.

## `lectura.md`

It goes in the report, below the header:

- **The main point first:** the level with its interval, the frictions that explain the loss, the silent loss if there is one and the robust order.
- **Then what changes if it is fixed** (hypotheses) and which assumption is worth measuring (Morris).
- **Separate what the code explains from what depends on the intention priors.** Without data, the total level is not a prediction.
- **The figures, as markers.** `validar` warns if it finds percentages or decimals written by hand.
- **With people**, say what share reaches its goal, which profile does worst and why. With rendering, cite the P(finds) of the element that explains the difference between sizes.

In `informe.html`, `lectura.md` and the findings are converted with a small Markdown: headings, paragraphs, lists, quotes, tables, **bold**, *italics*, `código` and links. A link can only go to `http(s)://`, to an anchor `#…` or to a relative path; any other scheme becomes `#`.

## `hallazgos.toml`

```toml
[[hallazgos]]
id = "H-R9"
regla = "R9"
patron = "P-MISMO-TEXTO-DOS-DESTINOS"
titulo = "“Cuéntanos tu proyecto” leads to the brief in one place and to the form in another"
clase = "falla"                  # falla | confuso | funcion_que_falta | no_es_falla
estado = "nuevo"                 # nuevo | confirmado | issue #77 | resuelto | descartado
perfiles = ["S2"]
commit = "76b713a"
evidencia = [{ cita = "src/data/paginas-de-servicio.js:66", extracto = "proyecto: '/brief-web'," }]
resumen = "The largest loss in {{robustez.top1_perdida.R9|pct}} of the draws."
cuerpo = '''
## What happens
…with markers…
'''
```

- `resumen` goes in the report’s table of findings.
- If the finding has `cuerpo`, `correr` writes `salida/issues/<id>.md` with the title and the body resolved. The issue is created with that file, for example `gh issue create --body-file`, **only with the confirmation of whoever runs the tool**.
- **Every draft comes out with labels**, and the issue is always created with them, one `--label` per label. `correr` lists them in `salida/issues/issues.json`, with the title and the file of each draft. The first one is always `statfish`, whether the finding is about UX, data or anything else: it says where it came from. Then come the ones that say what it is: those in `etiquetas = [...]` if the finding has them, or those of its class: `falla` → `bug`, `confuso` → `ux`, `funcion_que_falta` → `enhancement`. A draft that does not say what it is is a `validar` error.
- `clase` is optional and says what the finding is: a failure, something confusing, a missing feature or something that is not a failure. The last one stays in the report, but leaves no draft.
- With a [check](comprobacion.md), the draft ends with the class, “How to reproduce it”, what should happen, what happens and “Done when”. The engine writes them from the script: do not repeat them in `cuerpo`.
- When reproducing on a new commit, a finding with expired evidence is marked as “possibly fixed, check it”.

## The spreadsheets

They are only written with `[personas]`. They are UTF-8, with a comma as separator, a decimal point and `\n` line endings. Probabilities go as a proportion, from 0 to 1, with 6 significant figures. The dimension columns carry the name of the dimension (`nivel_socioeconomico`), not that of the variable (`nse`): that way two products give spreadsheets with the same schema.

**`salida/perfiles.csv`**, one profile per row:

| Columns | What they are |
|---|---|
| `id`, `nombre`, `texto` | The profile |
| `masa`, `masa_p5`, `masa_p95`, `n` | P(profile), its interval and how many users of the large population fall in it |
| `ficha_masa`, `combinaciones_distintas` | The share of the profile with the exact combination of the card, and how many different combinations there are |
| `<dimensión>`, `<dimensión>_masa` | The value of the card in each dimension and the share of the profile that has it |
| `metrica_<id>` | Each metric within the profile |
| `objetivo_<cat>`, `objetivo_<cat>_p5`, `objetivo_<cat>_p95` | The four categories, with their interval |
| `regla_principal`, `regla_principal_perdida`, `regla_principal_friccion` | The rule that weighs the most in the profile |

**`salida/usuarios.csv`**, one user with a trace per row:

| Columns | What they are |
|---|---|
| `id`, `tipo`, `peso`, `perfil`, `nombre` | `tipo` is `representativo` or `cobertura`; `peso` is p/q and only coverage users have it, who are deliberately rare |
| `<dimensión>`, extras, `ancho`, `alto` | Their attributes |
| `ventana` | Only with rendering: the size with which their `v.` are measured |
| `afecta`, `convence_favor`, `convence_contra` | Only with `[contagio]`: F19 and how many it convinces of each opinion |
| `objetivo_<cat>`, `metrica_<id>` | What is expected for that user: exact probabilities |
| `desenlace`, `categoria` | What happened in their drawn trace |
| `coherencia` | `ok`, or the ids of the bounds whose improbable set it falls into (separated by `;`) |

## `informe.html`

A single file, with no external resources: the CSS and a minimal JS go inside. It is opened from the run folder, because the screenshots are linked by relative path (`render/<pantalla>/<ventana>.png`); if one is missing, the heat map still shows over a plain background.

Its sections, in order: key figures, reading, goals (bars stacked to 100% per profile, with their interval), profiles with their card, “Where people look” (the table of P(finds) and, per screen and window, the screenshot with the F16 heat map, a focusable box for each element of the script and the link to its image), findings, opinion and contagion (if there is `[contagio]`), rules, hypotheses, sensitivity, coherence, synthetic users (the coverage ones are marked as deliberately rare), what was read from the code, and coverage and evidence. Each chart has its equivalent table and a tooltip that opens with the pointer or the keyboard.

With `[personas]`, “Coherence of the personas” (in `informe.md` and in `informe.html`) starts by saying whether there was a coherence review (stage 3b): how many judges, how many flags reached consensus and what was decided with each one. If `descubrimientos/revision/consenso.json` is missing, it says that the run was left “without a coherence review”.

## The F16 images

With rendering, `statfish correr` and `statfish visual` leave one image per screen and size in `salida/visual/<pantalla>/<ancho>x<alto>.png`, to look at the field and judge whether the measurement makes sense:

- **At the top**, the screen, the window, the four parameters at p50 and the legend. A variant shows its CSS.
- **In the middle**, the screenshot of the full page. On top goes the first look of each interactive element, in 16 px cells with opacity ∝ √(cell / maximum), the same orange as in `informe.html`. A dotted line marks each screen of scroll, with the share of attention that remains (r^k). Each element of the script has a box, one per line if the link breaks, and a label with P(finds) and, in parentheses, the first look.
- **At the bottom**, the elements of the script that do not compete (not there, not visible or something covers them) and a notice if the screenshot is missing or could not be read. Without a screenshot, the page is a sketch with the box of each element.

The engine writes the PNGs, without dependencies. The compressed bytes depend on the zlib version; the pixels do not. That is why the manifest keeps, for each image, the sha256 of its uncompressed pixels, and `reproducir` compares that.

## `relatos.toml`

```toml
[[relatos]]
id = "U13"
huella = "1f0c…"                 # the one from salida/usuarios.json
texto = "Owner of a café and a Volutus customer. Browses with JavaScript turned off…"
```

The story is written with the attributes already fixed. If the user changes because the model changed, the report marks it as out of date.
