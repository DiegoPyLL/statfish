# Engine commands

Claude Code uses these commands during a run. You can also run them yourself, inside Claude Code or through the engine’s path, as explained in [Use the engine without Claude Code](instalar.md#usar-el-motor-sin-claude-code).

In all of them, `<corrida>` is the folder of a run, such as `statfish/2026-12-03-agendar`. They exit with code 0 if everything is fine and with 1 if there are errors. Each one shows its help with `--help`.

The messages come out in the language of the run. Those that do not belong to a run, such as the help, come out in your system’s language. To choose another, set `STATFISH_IDIOMA`, for example `STATFISH_IDIOMA=en`.

## `contexto`

Starts a run: detects the technologies, creates the folder with its templates and measures the repository.

```bash
statfish contexto . --slug agendar --pregunta "Who fails to book?" --pais CL
```

| Option | What it does |
|---|---|
| `--pregunta` | The question of the run. It is required |
| `--slug` | The short name of the folder: `statfish/<fecha>-<slug>` |
| `--corrida` | Another folder, instead of the one built from `--slug` |
| `--pais` | The country of the public figures. By default, `CL` |
| `--publico` | Who the product speaks to |
| `--idioma` | The language of the report, the issue drafts and the messages: `es`, `en`, `pt`, `fr`, `de`, `zh` or `ja`. By default, `es` |
| `--fecha` | The date of the run, `AAAA-MM-DD`. By default, today |
| `--repo-relacionado` | Another repository that the run can read and cite, such as the backend’s. It is repeated, once per repository. Its citations carry the name of its folder in front, such as `backend:migraciones/002.sql:14`, and its commit is recorded in `contexto.toml` |

## `inventario`

Measures the repository and splits the reading into batches, without creating a run. Tests are read last: they go into a batch only if it has room to spare, and otherwise they stay in the index. The summary says how many of their tokens were left out.

```bash
statfish inventario .
```

| Option | What it does |
|---|---|
| `--corrida` | Saves the inventory in that run |
| `--presupuesto` | The tokens that fit in a batch. By default, 50,000 |
| `--max-lotes` | The maximum number of batches. By default, 8 |
| `--json` | Prints the summary in JSON, without the list of files |

## `escritura`

Confirms that Claude Code and the engine can save in the run, before spending tokens. Claude Code first leaves a test file, `prueba-escritura.txt`, and this command checks it and deletes it. The run repeats it before writing the model.

```bash
statfish escritura <corrida>
```

## `candidatos`

Searches with fixed rules for the places where a flow can fail: caught errors, 4xx and 5xx responses, validations, waits and third-party scripts. Each explorer has to answer its own.

```bash
statfish candidatos <corrida> --flujo src/pages/Contacto.jsx
```

| Option | What it does |
|---|---|
| `--flujo` | The files or folders where the flow starts. The engine follows their imports and leaves the rest out. In Swift, Kotlin, Java, C# and Go, where an import names a module and not a file, it follows the types and functions each file names, up to 3 steps. It also adds what wraps the entry point, such as the app and the router, up to 3 imports upward. The summary says which languages it followed and how |
| `--tope` | The maximum number of candidates per batch. By default, 80. Those that do not fit are reported |
| `--repo` | The path of the repository, if it moved |

## `descubrimientos`

Merges what each explorer found into `descubrimientos/*.toml`. Whatever has no evidence is left out. It also lists the missing batches and the unanswered candidates.

```bash
statfish descubrimientos <corrida>
```

## `patrones`

Lists the catalog patterns that apply to your technologies, with what to look at in each one.

```bash
statfish patrones <corrida> --buscar
```

| Option | What it does |
|---|---|
| `--buscar` | Looks for each pattern’s clues in the code |
| `--repo` | The path of the repository, if it moved |
| `--json` | Prints the list in JSON |

## `anclas`

Shows the public figures in the registry and which ones have expired.

```bash
statfish anclas --pais CL --corrida <corrida> --copiar
```

| Option | What it does |
|---|---|
| `--pais` | Only those of that country |
| `--corrida` | Shows which ones that run uses |
| `--copiar` | Copies into the run the ones it uses and is missing |
| `--hoy` | Checks the expiry against another date, `AAAA-MM-DD` |
| `--estricto` | Exits with code 1 if any has expired |

## `evidencia`

Looks for each citation in the code and says whether it still holds, moved or expired. Those of a related repository are looked up in that repository. It also flags the citations that are only a comment: a comment says what someone believed, not what the code does, and `validar` warns about the friction that has no other evidence.

```bash
statfish evidencia <corrida>
```

| Option | What it does |
|---|---|
| `--repo` | The path of the repository, if it moved |

## `validar`

Checks the model, in `modelo.toml` or in parts in `modelo/`: the format, that the probabilities add up to 1, the constraints, the coherence and the sources.

```bash
statfish validar <corrida>
```

| Option | What it does |
|---|---|
| `--parcial` | Accepts an unfinished model: checks what is written and lists what is missing |

A `✗` is an error and has to be fixed. A `⚠` is a warning. Each candidate that an explorer answered as a rule has to be cited by a rule of the model or discarded in `recorrido.toml` with its reason. If there is a [check](../../../plugins/statfish/referencias/comprobacion.md), a friction that did not happen cannot take users away.

## `elicitar`

Merges the independent answers of the elicitors into a single range per assumption, and warns when they do not agree.

```bash
statfish elicitar combinar <corrida> --toml
```

| Option | What it does |
|---|---|
| `--toml` | Prints the blocks ready to paste into `modelo.toml` |

## `revision`

Prepares the sample of people for the reviewers and then gathers their flags.

```bash
statfish revision <corrida> muestra
statfish revision <corrida> consenso
```

| Option | What it does |
|---|---|
| `--raros` | How many uncommon people go into the sample. By default, 10 |
| `--minimo` | How many reviewers must agree. By default, the majority |

## `pantallas`

Chooses the screen sizes that cover the population and prepares the rendering script.

```bash
statfish pantallas <corrida>
```

| Option | What it does |
|---|---|
| `--cobertura` | The share of the population they must cover. By default, 0.9 |
| `--n` | How many people are drawn to measure the coverage. By default, 4,000 |
| `--breakpoints` | The breakpoint widths, such as `576,768,992`. By default, the ones found in the code |
| `--tactil` | The devices that are opened as touch devices, such as `movil,tablet` |

## `statfish-render`

Opens each screen of the script with Playwright, captures it and measures it. It is a separate program, in Node.

```bash
node plugins/statfish/bin/statfish-render <corrida> --url http://127.0.0.1:8000/
```

| Option | What it does |
|---|---|
| `--url` | The root of your product: a server or a `file://` folder. It is required |
| `--repo` | The repository in which to look for Playwright first |
| `--navegador` | The path of an already installed Chromium |
| `--pantalla` | Only that screen of the script |
| `--ventana` | Only that size, such as `360x800` |

It exits with code 2 if it does not find Playwright.

## `statfish-comprobar`

Runs each friction in a browser, with the normal flow and with the condition that would break it, and says whether it happens. It is a separate program, in Node. The script is described in [Check frictions](../../../plugins/statfish/referencias/comprobacion.md).

```bash
node plugins/statfish/bin/statfish-comprobar <corrida> --url http://127.0.0.1:8000/
```

| Option | What it does |
|---|---|
| `--sitio` | Serves a static folder, only on your machine |
| `--url` | A local server you already have running. Use one of the two |
| `--regla` | Only that rule. It can be repeated |
| `--veces` | How many times each flow runs. By default, 3 |
| `--guion` | Another script, instead of `comprobacion/guion.json` |
| `--salida` | Another file, instead of `comprobacion/resultados.json` |
| `--repo` | The repository in which to look for Playwright first |
| `--navegador` | The path of an already installed Chromium |

It accepts only local addresses and blocks the submissions that the script does not simulate. It exits with code 2 if it does not find Playwright.

## `visual`

Sums up the probability of finding each element and writes the images in `salida/visual/`.

```bash
statfish visual <corrida>
```

## `correr`

Draws the population, computes the results and writes the report, the spreadsheets and the manifest.

```bash
statfish correr <corrida>
```

| Option | What it does |
|---|---|
| `--rapido` | Uses smaller populations, to iterate. The manifest records it |
| `--semilla` | Uses another seed, without changing the model |
| `--repo` | The path of the repository, if it moved |

## `reproducir`

Recomputes a run and compares it byte by byte with the saved one. See [Reproduce and compare](reproducir.md).

```bash
statfish reproducir <corrida>
```

| Option | What it does |
|---|---|
| `--repo` | The path of the repository, if it moved |

## `comparar`

Shows the differences between two runs: metrics, profiles, rules and findings.

```bash
statfish comparar <corrida-a> <corrida-b>
```

| Option | What it does |
|---|---|
| `--json` | Prints the comparison in JSON |

## `calibrar`

Corrects the assumptions with real counts. See [Calibrate with real data](calibrar.md).

```bash
statfish calibrar <corrida> --conteos conteos.toml
```

| Option | What it does |
|---|---|
| `--conteos` | The file with the counts. It is required |
