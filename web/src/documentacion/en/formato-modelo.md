# Format of `modelo.toml`

One file per run. `statfish validar` reads it and `statfish correr` computes it. Expressions and templates follow [expresiones.md](expresiones.md). `statfish contexto` leaves a template in the run that already validates, to start from there.

**Order matters.** The order of the parameters and the distributions fixes the order of the draws of the uncertainty. The order of the variables is the evaluation order of the network: each variable can only use the previous ones. The order of the cases and the branches fixes what applies and in which order the probabilities are added up. With the same order and the same seed, the same bytes come out.

## One file or several parts

The model can go whole in `modelo.toml` or split across `modelo/*.toml`:

```text
modelo/
├── 1-cabecera.toml     [modelo], [corrida], [informe]
├── 2-red.toml          [[parametros]], [[distribuciones]], [[variables]], [personas]
├── 3-reglas.toml       [[reglas]], [[restricciones]], [[coherencia]]
├── 4-cadena.toml       [cadena], [[estados]]
└── 5-analisis.toml     [[metricas]], [[perfiles]], [[hipotesis]] and the rest
```

- The parts are joined in name order, with numbers as numbers: `2-…` goes before `10-…`.
- Lists (`[[reglas]]`, `[[estados]]`) are joined in that order. Tables complete each other, and the same key in two parts is an error.
- If `modelo/` has any part, `modelo.toml` is not used. `validar` warns about it, unless it is the unchanged template.

Writing in parts avoids losing the whole model if something gets cut off. `statfish validar <corrida> --parcial` checks what is already there: what is missing stays **pending** and what is badly written is still an error. With nothing pending, it validates in full.

## Header and sizes

```toml
[modelo]
nombre = "Volutus, landing: who fails to get a quote or get in touch"
descripcion = "…"
nota = "…"                     # appears in the report, below the header

[corrida]
semilla = 20261120
uniformes = 26                 # optional: uniforms per user (by default, the ones the network uses)
poblacion = 250000             # default: users with an exact outcome, parameters at p50; adjustable
representativos = 12           # users drawn as is
sorteos_parametros = 200       # draws of the uncertainty (F9, F11)
usuarios_incertidumbre = 3000  # same population in each draw
usuarios_hipotesis = 20000

[informe]
titulo = "…"
metricas_principales = ["contacto_total", "perdida_por_codigo", "con_friccion"]
```

`statfish correr --rapido` divides the sizes to iterate. The manifest records that the run was a quick one.

## Parameters

```toml
[[parametros]]
id = "movil_si_redes"
texto = "Phone, if they arrive from social media"
p50 = 0.80
p10 = 0.65
p90 = 0.90
fuente = "prior:elicitacion"          # ancla:<id> | prior:elicitacion | codigo:<regla> | definicion
anclas = ["statcounter-CL-plataforma-2026-10"]   # optional: anchors that inform the prior
nota = "…"

[[parametros]]
id = "arreglo_r1"                     # switch of a hypothesis: it is false, it is not drawn
texto = "Fix of R1"
interruptor = true
```

- 0 ≤ p10 ≤ p50 ≤ p90 ≤ 1 is required.
- In the uncertainty, each parameter is drawn with a Beta fitted to its quantiles (F1).
- If p10 = p90, the parameter stays fixed.

## Categorical distributions

```toml
[[distribuciones]]
id = "disp_base"
valores = { escritorio = 0.5005, movil = 0.4912, tablet = 0.0083 }
kappa = 200                                     # optional: by default according to the source (F2)
fuente = "ancla:statcounter-CL-plataforma-2026-10"
nota = "Tablet adjusted to 0.83% so that the sum is 1."
```

- The probabilities add up to 1, with a tolerance of 10⁻⁹.
- In the uncertainty, each distribution is drawn as Dirichlet(κ·p).
- With `fuente = "ancla:<id>"`, `validar` compares each value with the anchor copied in `anclas/` and warns if it deviates by more than 1 point.

## Variables (the network)

```toml
[[variables]]
id = "dispositivo"
valores = ["escritorio", "movil", "tablet"]     # the support, which comes from the code
uniforme = 2                                    # optional: index of its uniform (F4)
soporte = [{ cita = "CLAUDE.md:102-119", extracto = "## 5. Responsive Design" }]
relato = false                                  # true: story only, it cannot touch the flow

  [[variables.casos]]                           # the first one that matches applies
  si = "relacion == 'cliente_brief'"
  dist = "disp_cliente"                         # a declared distribution

  [[variables.casos]]
  si = "canal == 'redes'"
  dist = { movil = "p.movil_si_redes", tablet = "0.01", escritorio = "1 - p.movil_si_redes - 0.01" }

  [[variables.casos]]
  dist = "disp_base"                            # without si: it always matches
```

Each case carries exactly one of these:

| Key | What it does | Uses its uniform |
|---|---|---|
| `valor = "<expresión>"` | Deterministic value | No |
| `prob = "<expresión>"` | Boolean: `true` if u < p (the variable carries `valores = [true, false]`) | Yes |
| `dist = "<id>"` | Draws from a declared distribution | Yes |
| `dist = { v = "<expr>", … }` | Draws from an inline distribution, with probabilities as expressions | Yes |

Two modifiers can go with `dist`:

- **`inclinacion = { v = factor, … }`** multiplies each probability by its factor, which is 1 if missing, and normalizes. An empty table still normalizes.
- **`transformar = "<expression with x>"`** changes the drawn value `x` for another one. The probability of the final value adds up that of the raw values that lead to it.

Each random variable has its own uniform. That is why changing a weight does not reorder the others (common random numbers, F4). Explicit indices are respected; the rest take the next free one in declaration order.

## Constraints

```toml
[[restricciones]]
texto = "iOS and iPadOS use WebKit, whatever the browser"
expr = "sistema not in ('ios', 'ipados') or motor == 'webkit'"
evidencia = [{ cita = "CLAUDE.md:124", extracto = "…" }]
```

`validar` checks them on users drawn at p50, with the flattened network and with drawn parameters. `correr` checks them on all the users with a trace.

## People

`[personas]` says which variable of the network fills each base dimension. All nine are required; `extras` adds other variables to the card and the CSVs.

```toml
[personas]
genero = "genero"
edad = "edad"
nivel_socioeconomico = "nse"         # the country's groups: in Chile, AIM's GSE or CASEN's quintiles
nivel_tecnologico = "nivel_tec"
ubicacion = "zona"
objetivo = "objetivo"                # what they come to achieve: its values are those of [cadena.cumple]
necesidad = "necesidad"
dispositivo = "dispositivo"
pantalla = "pantalla"                # values “WIDTHxHEIGHT” in CSS px
extras = ["cliente"]

[personas.depende]                   # what each dimension (or variable) depends on
objetivo = ["nivel_socioeconomico", "cliente"]
necesidad = ["objetivo"]
nivel_tecnologico = ["edad", "nivel_socioeconomico"]
dispositivo = ["nivel_socioeconomico"]
pantalla = ["dispositivo", "nivel_socioeconomico"]
ubicacion = ["nivel_socioeconomico"]
```

- **Without `[personas]`** the model runs as before, but without a card, without spreadsheets (`perfiles.csv` and `usuarios.csv`) and without coherence. `validar` warns about it.
- **Dependencies.** `validar` checks that the cases of each dimension read, directly or indirectly, each declared dependency. If `objetivo` does not read `nse`, it is an error: without it, a person with low SES can come out with the goal of one with high SES, with the frequency of the product of the marginals. Each conditional distribution (“goal given SES D or E”) is anchored or elicited separately.
- **`pantalla`.** Its values are “WIDTHxHEIGHT”, for example `"360x800"`. The engine derives `ancho` and `alto` as numeric variables, so expressions can use `ancho < 768`. Do not declare them.
- **`genero`** should be story-only (`relato = true`). If it touches the flow, `validar` warns: it only does so with a declared effect with a source.
- **Profiles.** With `[personas]`, each profile carries `texto` (see [Profiles](#perfiles)).

**The technology level** is a convention, not a key. A low level lowers the probabilities of finding and of solving with a multiplier, which is a `[[parametros]]` with p10 and p90, so it enters the uncertainty and Morris:

```toml
[estados.locales]
tec = "p.mult_tec_bajo if nivel_tec == 'bajo' else (p.mult_tec_medio if nivel_tec == 'medio' else 1)"
q = "min(1, p.encuentra_cta * tec)"  # the complementary branch is 1 - q
```

**The card** of a profile is the sequential mode: in the order of the network, the most common value of each dimension among those who already have the values chosen before. It is always a person who exists in the population. The mode of each dimension separately does not work, because it can join pieces of different subgroups and describe someone nobody is. The five most common complete combinations and the marginals go separately, as support.

### Coherence: the improbable

The impossible goes in `[[restricciones]]`, which set it at P = 0. The improbable goes in `[[coherencia]]`, a bound on P(expr | dado):

```toml
[[coherencia]]
id = "C1"
texto = "With SES D or E, almost nobody looks for the $189.000 premium plan"
expr = "objetivo == 'plan_premium'"
dado = "nse in ('D', 'E')"           # optional
maximo = 0.06                        # maximo, minimo or both
fuente = "prior:elicitacion"         # optional: ancla:<id> | prior:elicitacion | codigo:<regla> | definicion
evidencia = [{ cita = "index.html:37", extracto = "<p class=\"precio\">$189.000 al año</p>" }]
nota = "…"
```

- `expr` and `dado` only use the user’s variables, without `p.` or `d.`.
- It is violated if the sample goes past the bound by more than 3 standard deviations of the bound (F18), so a small sample gives no false alarms.
- `validar` checks it with 1,500 users at p50 and fails if it is violated. `correr` checks it over the large population and leaves it in `resultados.json` (`coherencia`) and in the report.
- In `usuarios.csv`, the `coherencia` column is `ok` or the ids of the bounds whose improbable set the user falls into: brushing against one is not an error, but it is worth a look.
- The reviewers’ flags and what was done with each one stay in `descubrimientos/coherencia.toml`. `validar` warns about flags without a decision.

## Rules

```toml
[[reglas]]
id = "R1"
texto = "The name only accepts letters, marks, spaces and the straight apostrophe"
friccion = true                       # it can lose or delay the goal
patron = "P-NOMBRE-SOLO-LETRAS"       # optional: pattern from the catalog
cw = ["sí", "sí", "sí", "en parte"]   # cognitive walkthrough: tries, notices, associates, sees progress
nota_cw = "The notice says what to do, but asks them to write their name in another way."
evidencia = [{ cita = "src/lib/contacto.js:89-91", extracto = "export const NOMBRE_VALIDO = …" }]
```

Evidence is required: without a citation it does not enter the model. Each `cw` is “sí”, “no” or “en parte”.

A citation to a related repo (`statfish contexto --repo-relacionado <ruta>`) carries the name of its folder in front: `{ cita = "backend:supabase/migrations/002.sql:14", extracto = "invitacion text not null" }`. `statfish
evidencia` verifies it against that repo and its commit. An excerpt that is entirely inside a comment is flagged: `validar` warns about the friction rule that only cites comments.

## The usage chain

```toml
[cadena]
inicio = "inicio"
profundidad_maxima = 30            # sum over paths; if exceeded, (I − Q)⁻¹R is solved (F7)
atribuibles = ["abandono_por_friccion", "perdida_silenciosa", "correo_directo", "contacto_con_friccion"]
perdida = ["abandono_por_friccion", "perdida_silenciosa"]   # count as “lost”
con_friccion = { contacto = "contacto_con_friccion" }       # the outcome changes if there was friction

[cadena.desenlaces]                # id = text; the order is that of the tables
contacto = "Contact without friction"
contacto_con_friccion = "Contact after a friction"
abandono_por_friccion = "Leaves because of a friction in the code"
```

With `[personas]`, `[cadena.cumple]` says which goal each outcome fulfills and by which path:

```toml
[cadena.cumple]                    # outcome = { goal, path }
solicitud_basica = { objetivo = "agendar_basica", ruta = "prevista" }
whatsapp_basica = { objetivo = "agendar_basica", ruta = "otra" }
solicitud_premium = { objetivo = "plan_premium", ruta = "prevista" }
```

Each user is classified by their own `objetivo`:

| Category | When |
|---|---|
| `logra` | The outcome fulfills their goal by the intended path |
| `otra_ruta` | It fulfills their goal by another path (`ruta = "otra"`) |
| `otro_objetivo` | It fulfills a goal that is not theirs |
| `omite` | The outcome is not in `[cadena.cumple]`: they achieve nothing |

`validar` checks that each outcome exists and that each goal is a value of the `objetivo` variable. The four categories are computed in total, per profile, per goal and in each draw of the uncertainty.

A state can have arguments (`args`), with an optional `por_defecto`, and locals (`locales`), which are evaluated in order. Its branches go directly (`[[estados.ramas]]`) or by cases (`[[estados.casos]]`): the first case that matches applies, with its own `locales` and `ramas`.

```toml
[[estados]]
id = "envio_correo"
args = ["intento"]
por_defecto = { intento = 1 }
nombre = "Sent by email{' (2nd attempt)' if intento == 2 else ''}"   # template: the state in the trace
superficies = ["POST /api/contacto"]                                     # touched when passing through the state

[estados.locales]
tn = "p.token_no_listo_normal if intento == 1 else 0.002"
tf = "p.turnstile_falla_normal"

  [[estados.ramas]]
  prob = "(1 - tn) * (1 - tf)"
  va = "FIN:contacto"                 # FIN:<desenlace>, <estado> or $<argumento>
  accion = "submits: «¡Gracias por escribirnos!»"

  [[estados.ramas]]
  si = "agente"                       # optional: the branch exists only if it matches
  prob = "tn"
  va = "tras_error"
  con = { intento = "intento", causa = "'R4'" }   # arguments of the destination (expressions)
  accion = "submits before the token arrives: 403"
  arco = "403 without token"          # optional: identity of the arc in the coverage (by default, accion)
  regla = "R4"                        # template: it can be "{causa}"
  superficies = ["error notice"]      # optional: touched when taking the branch
```

The rules of each state:

- The branches of a state add up to 1 for each user. `validar` checks it.
- Branches with probability 0 do not exist: they are not drawn, not traversed and do not count as arcs.
- The outcome of a path is attributed to the **last friction rule** of the path (F8). If the outcome is in `con_friccion` and there was friction, it changes.
- An arc is the pair (state, `arco` or `accion`), without the arguments. Concrete routes are modeled as surfaces.
- A destination `$siguiente` takes the state from an argument. The arguments the destination does not receive come from its `por_defecto`.

### Visual evidence: `v.<pantalla>.<elemento>`

If the run has rendering (`render/<pantalla>/<ancho>x<alto>.json`), the chain’s expressions can use `v.<pantalla>.<elemento>`: the probability that the user finds that element in their window (F16).

```toml
[estados.locales]
q = "min(1, v.inicio.cta_portada * tec)"
```

- **The window** of each user is the rendered size of the same device and the same breakpoint class closest to their `pantalla`. It stays in the `ventana` column of `usuarios.csv`.
- **Where it is used.** Only in the chain: states, cases and branches, with their locals and templates. In the network, the metrics or the profiles it is an error.
- **What `validar` checks.** That the screen and the element are in the script. An element that the selector does not find at some size gives P = 0 there, with a warning.
- **The four parameters of F16** are required with rendering. They are ordinary `[[parametros]]`, with p10 to p90, so the uncertainty and Morris include them. They cannot be switches.
- **A visual fix is measured, not assumed.** In `render/guion.json`, a variant is the same `ruta` with another `id` and an `estilo`: the CSS of the fix, which the renderer adds before measuring. The chain reads it with the fix’s switch:

  ```toml
  locales = { q = "min(1, (v.inicio_r4.cta_premium if p.arreglo_r4 else v.inicio.cta_premium) * tec)" }
  ```

  If with the fix the user still does not find the element, that branch is no longer a friction of the code: it goes to `FIN:abandono` and without a rule.

| Parameter | What it is | Symbol |
|---|---|---|
| `visual_retencion` | The attention that remains after each screen of scroll | r |
| `visual_izquierda` | The bias of the gaze toward the left | β |
| `visual_area` | How much the element’s area weighs | γ |
| `visual_persistencia` | The probability of continuing to search after looking at something else | ρ |

## Metrics

```toml
[[metricas]]
id = "perdida_por_codigo"
texto = "Loss attributable to the code"
expr = "abandono_por_friccion + perdida_silenciosa"   # sum of outcomes, in this order
```

## Profiles

```toml
[[perfiles]]          # the first one that matches applies; the last one should be si = "True"
id = "S6"
nombre = "Customer with the brief link"
si = "relacion == 'cliente_brief'"
texto = "Received the brief link and comes to complete it."   # required with [personas]
```

The report lists them by id, in natural order: S1, S2, …, S10. With `[personas]`, `texto` says in one sentence who they are and what they come for; it goes in the card, in the HTML and in `perfiles.csv`.

## Coverage

```toml
[[factores]]          # all pairs of values of these factors must appear (F6)
id = "plataforma"
expr = "'android' if sistema == 'android' else 'otra'"

[[superficies]]       # besides these, each rule counts as a surface
id = "/servicios/tiendas-online"
clase = "service page (src/paginas/Servicio.jsx)"   # equivalence class
usuario = "agente"    # optional: touched by the user, without a branch of its own

[cobertura]
candidatos_universo = 60000      # users of q to estimate the universe of pairs
candidatos_por_vuelta = 3000     # candidates per AETG round
universo_arcos = 20000           # of those, how many are used for the universe of arcs

[cobertura.aplanada.parametros]  # q: the same network with the rare inflated
js_off = 0.15

[cobertura.aplanada.distribuciones]
canal = { google = 0.2, redes = 0.8 }
servicio_base = "uniforme"
```

## Sensitivity

```toml
[sensibilidad]        # Morris (F10); the order of the parameters fixes the draws
parametros = ["resuelve_nombre_claro", "pega_rapido_comparando"]
metricas = ["contacto_total", "perdida_por_codigo"]
ordenar_por = "perdida_por_codigo"
trayectorias = 10
niveles = 4
usuarios = 2000       # the first ones of the uncertainty population
```

## Hypotheses

```toml
[[hipotesis]]         # only parameter changes; a fix is a switch
id = "r9"
texto = "R9: «Cuéntanos tu proyecto» from the header to the form"
cambios = { usa_cta_brief_web = 0.0 }
```

## Opinion and contagion

Optional. Without `[contagio]` each user goes through the product alone and the result does not change at all. With the section, each one leaves with an opinion depending on how it went and can tell it to those who arrive later:

```toml
[contagio]
texto = "Word of mouth between customers"
comparte = "p.cuenta_mala if opinion == 'adversa' else p.cuenta_buena"   # P(tells their experience)
alcance = "(20 if cliente == 'empresa' else 10) * p.alcance"             # how many people it reaches, on average
convence = "p.convence"                     # P(the listener believes it)
susceptible = "1"                           # optional: how much the listener believes it, from 0 to 1
homofilia = "p.homofilia"                   # optional: the share of listeners from their same group
grupo = "cliente"                           # optional: what “their group” is; by default, their profile
rondas = 4                                  # optional (5): how many new cohorts arrive
agentes = 1500                              # optional (2,000): people in the simulation that checks F20
repeticiones = 30                           # optional (40): repetitions of that simulation

[contagio.opinion]                          # which opinion each outcome leaves; those not listed give none
solicitud_basica = "favorable"
abandono_por_friccion = "adversa"
```

- **Who tells and who listens.** `comparte`, `alcance` and `convence` describe the teller and `susceptible`, the listener. All four can read `opinion`, the opinion being told (`favorable` or `adversa`), and the user’s variables. `homofilia` and `grupo` only read variables. Everything that is a probability goes between 0 and 1; `alcance`, from 0.
- **The good and the bad, each with its own prior.** The engine does not assume that a bad experience is told more. If the model says so, it should be with a prior with a range for each one.
- **`opinion_previa`.** With the section, the engine adds this variable: what the arriving person brings, `ninguna`, `favorable` or `adversa`. Only the chain can read it, because it changes from one round to another:

  ```toml
  [[estados]]
  id = "llegada"
  locales = { desiste = "p.desiste_si_adversa if opinion_previa == 'adversa' else 0.0" }
  ```

  `validar` checks the chain with each prior opinion and warns if nobody reads it: then the opinions are told, but they change nobody’s behavior.
- **The formulas.** F19 is the probability that each user convinces someone. F20 carries the opinions from one cohort to the next (see [formulas.md](formulas.md)). Round 0 is the model without contagion.
- **Sensitivity.** `sensibilidad = ["…"]` says which assumptions enter its Morris. By default, those used by the section’s expressions that have a range.

## Fidelity of the generator

Besides the automatic check of each case of the network (F12), marginals can be declared:

```toml
[[fidelidad]]
texto = "iOS, given phone (anchor)"
expr = "sistema == 'ios'"
dado = "dispositivo == 'movil'"
declarada = "d.sistema_movil.ios"
```

## Synthetic names

```toml
[nombres.listas]
mujer = ["Camila", "Javiera"]
hombre = ["Matías", "Diego"]
otro = ["Alex", "Ariel"]
apellido = ["González", "Muñoz"]
empresa = ["Reparto Rápido SpA"]

[[nombres.casos]]     # the first one that matches applies; draws in order, the last one wins
si = "cliente == 'empresa'"
sorteos = ["e:empresa"]
plantilla = "{e}"

[[nombres.casos]]
si = "genero == 'mujer'"
sorteos = ["n:mujer", "a:apellido"]
plantilla = "{n} {a}"

[[nombres.casos]]
sorteos = ["n:otro", "a:apellido"]
plantilla = "{n} {a}"
```

The names are not those of real people. If one repeats, it is drawn again. With `[personas]`, the name has to match the gender: split the lists by gender and choose the list with each case’s `si`. If no case reads the `genero` variable, `validar` warns.

## The other files of the run

| File | Who writes it | What it keeps |
|---|---|---|
| `contexto.toml` | `statfish contexto` | Question, country, audience, date, language of the report, repo and its relative path, commit, stack |
| `descubrimientos/inventario.json` | `statfish contexto` or `statfish inventario` | Files with lines, bytes, tokens (F17) and type; the class of the repo and the reading batches |
| `descubrimientos/candidatos.json` | `statfish candidatos` | The places where a flow can fail, per batch, and how many were left out by the cap or the flow |
| `descubrimientos/lotes/<lote>.json` | The `explorador` agents | What each batch found, with evidence, and its answer to each candidate |
| `descubrimientos/candidatos.toml` | `statfish descubrimientos` | What was answered for each candidate and why |
| `descubrimientos/*.toml` | `statfish descubrimientos` and the agent | `producto`, `marca`, `objetivos`, `pantallas`, `reglas`, `entorno`, `audiencia` and `datos`, merged and with citations; `lotes.toml` is the log of what was read |
| `descubrimientos/revision/` | `statfish revision` and the `revisor` agents | `muestra.json`, the flags `k*.json` and `consenso.json` |
| `descubrimientos/coherencia.toml` | The agent | What was done with each flag: constraint, bound, dependency or discarded |
| `recorrido.toml` | The agent | Log, map of the code, pattern checklist, discarded hypotheses |
| `anclas/` | `statfish anclas --copiar` or the agent | Copies of the anchors the run uses |
| `elicitacion/k*.json` | The `elicitador` agent | The K answers, as is |
| `elicitacion/combinada.json` | `statfish elicitar combinar` | The mixture (F3) and the divergence (F13) |
| `relatos.toml` | The agent | One line per user, with its `huella` |
| `hallazgos.toml`, `lectura.md` | The agent | With markers (see [informe.md](informe.md)) |
| `conteos.toml`, `calibracion.toml` | The agent and `statfish calibrar` | Real counts and posterior parameters |
| `render/pantallas.json` | `statfish pantallas` | The sizes that are rendered, why each one was chosen, its mass and what share of each profile is covered |
| `render/guion.json` | `statfish pantallas` (from `pantallas.toml`) and the agent | Per screen: route, steps (`click`, `llenar`, `elegir`, `esperar`, `tecla`), elements `{id: selector}` and, in a variant, `estilo`: the CSS of a fix |
| `render/<pantalla>/<ancho>x<alto>.{png,json}` | `statfish-render` (Playwright) | The screenshot of the full page and the measurement of each element: box, whether it is visible, whether something covers it and its contrast. A link split over two lines brings `fragmentos`, one box per line |
| `comprobacion/guion.json` | The agent | How to check each friction in a browser (see [comprobacion.md](comprobacion.md)) |
| `comprobacion/resultados.json` | `statfish-comprobar` (Playwright) | Whether each friction happens, and what the user saw |
| `salida/`, `informe.md`, `informe.html`, `manifiesto.json` | `statfish correr` | What was computed; it is not edited by hand |

What is new in `salida/`, next to `resultados.json` and the rest:

- `perfiles.csv` and `usuarios.csv`: UTF-8, comma as separator and decimal point (see [informe.md](informe.md)).
- `visual/<pantalla>/<ancho>x<alto>.json`: the attention field at p50 and the heat map of each rendering.
- `visual/<pantalla>/<ancho>x<alto>.png`: the same field as an image, to look at it (see [informe.md](informe.md)). `statfish visual` also writes it.
