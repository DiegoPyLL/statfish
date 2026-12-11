# Statfish (Claude Code plugin)

[Español](README.md) · **English** · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [简体中文](README.zh.md) · [日本語](README.ja.md)

Statfish simulates the users of a product **from its code**. It answers who fails to do what, at which step and why, and what changes if it is fixed.

The work is split in two:

- **The agent** splits the reading of the repo among explorers, gathers what was discovered with `archivo:línea` evidence, builds the people and verbalizes priors with a range.
- **The engine** (`statfish`, Python without dependencies) builds a network of people and a usage chain, creates users with pairwise coverage and computes the exact outcomes, the uncertainty, the sensitivity and the hypotheses. It also says, per profile, who reaches their goal, who gets there by another path, who ends up at another goal and who achieves nothing. With `[contagio]`, it adds word of mouth: each person can tell those who arrive later how it went.
- **The renderer** (optional) opens each screen with Playwright at the sizes that cover most people and measures where each element sits. With that, the engine computes the probability of finding it and a heat map.

No figure in the report is written by hand, and the same seed gives the same bytes.

## Requirements

- Claude Code with plugin support.
- Python 3.11 or later (it uses `tomllib`). The engine does not use the network.
- For the rendering, which is optional: Node 18 or later and Playwright (`playwright` or `playwright-core`). It is looked for in the analyzed repo and in Statfish’s cache. The skill asks for confirmation before installing it and before starting a server.

## Usage

```text
/statfish:simular "Who fails to get in touch, at which step and why?"
```

The skill goes through stages 0 to 7 (inventory, exploration, discoveries, people, coherence, rendering, chain and goals, results and calibration) and leaves everything in `<repo>/statfish/<fecha>-<slug>/`: discoveries, model, rendering, evidence, users, traces, `informe.md`, `informe.html`, `salida/perfiles.csv`, `salida/usuarios.csv` and `manifiesto.json`.

The report, the issue drafts and the messages come out in the language of the question: Spanish, English, Portuguese, French, German, Chinese or Japanese. The instructions of the skills and agents, the commands and the TOML keys stay in Spanish, because they are the contract.

| Skill | What for |
|---|---|
| `/statfish:simular` | The whole run; Claude also uses it on its own when appropriate |
| `/statfish:reproducir` | Recomputes and compares byte by byte; verifies the evidence against the current commit |
| `/statfish:calibrar` | Updates the priors with real counts, without personal data |
| `/statfish:patron` | Promotes a confirmed finding to the shared catalog |

The agents work with a clean context and the skill launches them in parallel:

| Agent | What for |
|---|---|
| `statfish:explorador` | Reads a batch of the inventory and returns what it discovered as JSON, with evidence; one per batch |
| `statfish:elicitador` | Verbalizes priors with a range; K = 5 times |
| `statfish:revisor` | Flags the people that make no sense, as impossible or improbable; three judges, what at least two flag counts |

## The engine

`statfish` is on the PATH while the plugin is active. It also runs without Claude Code:

```bash
bin/statfish validar <corrida>
bin/statfish correr <corrida> [--rapido]
bin/statfish reproducir <corrida>
```

| Command | What it does |
|---|---|
| `contexto` | Detects the stack, creates the run and measures the repo |
| `inventario` | Measures the repo (lines, bytes, tokens) and splits the reading into batches |
| `descubrimientos` | Merges the explorers’ batches into `descubrimientos/*.toml` |
| `revision muestra`, `revision consenso` | The sample of people for the reviewers and the consensus of their flags |
| `pantallas` | Chooses the sizes to render and writes the rendering script |
| `visual` | Checks the rendering and sums up the probability of finding each element (F16) |
| `patrones` | Checklist from the catalog for that context |
| `anclas` | Registry of public figures and their validity |
| `evidencia` | Verifies each citation against the commit |
| `validar` | Schema, sums, constraints and branches |
| `elicitar combinar` | Merges the K elicitations (mixture and Jensen-Shannon divergence) |
| `correr` | Users, traces, results, reports, spreadsheets and manifest |
| `reproducir` | Recomputes and compares byte by byte |
| `comparar` | Differences between two runs |
| `calibrar` | Conjugate update with counts |

The renderer goes separately, because it needs Node and Playwright:

```bash
bin/statfish-render <corrida> --url <root of the product> [--repo <repo>] [--navegador <path to chromium>]
```

`--url` can be a local server, a preview or the folder of a static site (`file://`). It leaves `render/<pantalla>/<ancho>x<alto>.png` and `.json`. The engine only reads those JSON files, so `reproducir` still works without network and without Node. Then `statfish visual` and `statfish correr` leave each field as an image in `salida/visual/<pantalla>/<ancho>x<alto>.png`: the screenshot with the attention on top and the P(finds) of each element.

## What is here

| Folder | What it holds |
|---|---|
| `skills/` | The four skills |
| `agents/` | The `explorador`, `elicitador` and `revisor` agents |
| `bin/` | The launchers of the engine (`statfish`), the renderer (`statfish-render`) and the checker (`statfish-comprobar`) |
| `motor/statfish/` | The engine |
| `render/` | The Playwright scripts used by `statfish-render` and `statfish-comprobar` |
| `referencias/` | Method, formulas F1 to F20, model format, expressions, checking, sources and report |
| `datos/anclas/` | Anchor registry |
| `datos/patrones/` | Catalog of discoveries that grows with each project |
| `datos/idiomas/` | The translations of what the engine writes for people, one per language |
| `plantillas/` | What `statfish contexto` copies |
| `evals/` | Cases for `claude plugin eval` |

The repository also has `banco/`: a fictional site with planted defects to measure Statfish, and a full run on it, which is the regression case.
