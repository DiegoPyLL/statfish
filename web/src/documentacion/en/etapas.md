# Stages and run folder

## The stages

Each stage leaves files in the run and closes with an engine command. An interruption does not lose what was already written.

| Stage | Who | What happens | What it leaves |
|---|---|---|---|
| 0. Context and inventory | Engine | Detects the technologies, measures each file and splits the reading. Confirms that it can save and looks for friction candidates | `contexto.toml`, `descubrimientos/inventario.json`, `descubrimientos/candidatos.json` |
| 1. Exploration | One explorer per batch | Looks for goals, screens, rules, environment and audience, and answers each candidate | `descubrimientos/lotes/` |
| 2. Discoveries | Engine and Claude Code | Merges the batches, verifies each citation and goes through the pattern catalog | `descubrimientos/*.toml`, `recorrido.toml` |
| 3. People and model | Claude Code and five elicitors | Declares the people and their probabilities, with public sources or ranges | `modelo/`, `anclas/`, `elicitacion/` |
| 3b. Coherence | Three reviewers | Flag combinations that make no sense, and each flag becomes a rule | `descubrimientos/revision/` |
| 4. Rendering, optional | Playwright | Measures where each button sits at each screen size | `render/`, `salida/visual/` |
| 5. Chain and goals | Claude Code | Describes the path to each goal, step by step | `modelo/` |
| 5b. Check, optional | Playwright | Runs each friction in a browser and says whether it happens | `comprobacion/` |
| 5c. Contagion, optional | Claude Code | Describes how much each person tells about their experience and what changes in whoever hears it | `modelo/` |
| 6. Results | Engine | Draws the population, computes and writes the report | `informe.html`, `informe.md`, `salida/` |
| 7. Calibration, optional | You and the engine | Corrects the assumptions with real counts | `calibracion.toml` |

## How the reading is split

The inventory estimates the tokens of each file and classifies the repository. That decides how many explorers work.

| Class | Estimated tokens | How it is read |
|---|---|---|
| Small | Under 60,000 | Claude Code reads it whole, without explorers |
| Medium | From 60,000 to 600,000 | One explorer per batch, in parallel. Up to eight batches, and what does not fit stays in the index |
| Large | 600,000 or more | Only the priority batches: routes, forms, styles and schema. The index covers the rest |

To see the class of your repository without starting a run:

```bash
statfish inventario .
```

```text
files: 6 (6 readable) · lines: 229 · bytes: 9,948 · estimated tokens: 2,846
class: small · mode: direct
by type (tokens): template 1,628; style 615; code 481; content 122
```

## The run folder

Everything goes in `statfish/<fecha>-<nombre>/`, inside your repository:

```text
statfish/2026-12-03-agendar/
├── contexto.toml         the question, the commit and the technologies
├── descubrimientos/      what was read from the code, with citations
├── recorrido.toml        the log and the reviewed patterns
├── modelo/               people, rules, chain and hypotheses, in parts
├── anclas/               a copy of the public figures in use
├── elicitacion/          the ranges each elicitor proposed
├── render/               screenshots and measurements, if there was rendering
├── comprobacion/         which frictions happen in a browser, if checked
├── lectura.md            the text of the report, with markers
├── hallazgos.toml        each finding, with its status
├── informe.html          the report, to read
├── informe.md            the same, in Markdown
├── salida/               results, spreadsheets, images and drafts
└── manifiesto.json       the fingerprint of each input and each output
```

`informe.*`, `salida/` and `manifiesto.json` are written by the engine: do not edit them. To change a result, change the model or `lectura.md` and run again. A small model can go in a single file, `modelo.toml`.

You can put the folder under version control or ignore it. If you version it, someone else can reproduce the run and compare the next one. Before that, check that the screenshots show nothing you do not want to publish.
