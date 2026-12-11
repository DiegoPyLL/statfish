<h1><img src="web/public/og-en.png" alt="Statfish"></h1>

[Español](README.md) · **English** · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [简体中文](README.zh.md) · [日本語](README.ja.md)

The single-agent alternative to MiroFish. An agent goes through a product’s code with `archivo:línea` evidence, and a deterministic engine builds two pieces from it: P(profile), a Bayesian network, and P(flow | profile), a Markov usage chain. Then it creates users and walks them through the product.

It answers “who fails to do what, at which step and why, and what changes if I change the code?” with reproducible figures, presented as a prior with an interval and never as a forecast.

## Installation

Once per person:

```bash
claude plugin marketplace add DiegoPyLL/statfish
claude plugin install statfish@statfish
```

It needs Python 3.11 or later.

## Usage

In any repo:

```text
/statfish:simular "Who fails to get in touch, at which step and why?"
```

To recompute a run without Claude Code or any LLM:

```bash
plugins/statfish/bin/statfish reproducir <repo>/statfish/<corrida>
```

The report comes out in the language of the question: Spanish, English, Portuguese, French, German, Chinese or Japanese. The site and its documentation are in those same seven languages.

The plugin, its skills and its commands are described in [plugins/statfish/README.en.md](plugins/statfish/README.en.md).

## Structure

A monorepo with two pieces that share no code: the plugin, in Python and without dependencies, and its site, in React and Vite. The site’s documentation publishes the references in `plugins/statfish/referencias/`. The marketplace stays at the root because `claude plugin marketplace add DiegoPyLL/statfish` looks for it there.

| Path | What it is |
|---|---|
| `.claude-plugin/marketplace.json` | This repo is the marketplace |
| `plugins/statfish/` | The plugin: skills, agent, engine, references, data, templates and evals. It is the only thing that gets installed |
| `tests/` | The plugin’s tests, `python3 -m unittest` (they do not ship with the plugin) |
| `banco/` | A site with planted defects to measure Statfish, and the regression case. See [banco/README.md](banco/README.md), in Spanish |
| `web/` | The landing page and the documentation: React 19 and Vite, prerendered to static HTML. Its rules are in [web/CLAUDE.md](web/CLAUDE.md), in Spanish |
| `docs/` | Shared, in Spanish: [feasibility](docs/viabilidad.md), [tool plan](docs/plan-herramienta.md) and the [brand guide](docs/marca/identidad.html), with Óscar’s original photo |

## Development

### Plugin

```bash
claude --plugin-dir ./plugins/statfish            # try the plugin without installing it
claude plugin validate ./ --strict                # marketplace
claude plugin validate ./plugins/statfish --strict
cd tests && python3 -m unittest                   # about 10 s; with Playwright in Statfish’s cache, adds the browser
STATFISH_LENTO=1 python3 -m unittest              # also checks the bench’s two sites in Chromium (2 min)
plugins/statfish/bin/statfish reproducir banco/corrida
claude plugin eval ./plugins/statfish --scaffold --allow-tools Bash --runs 1 --no-publish
```

`banco/corrida` is the regression case: if its bytes change, a formula changed. To measure whether a change improves what Statfish finds, see [banco/README.md](banco/README.md).

### Web

```bash
git submodule update --init   # the web’s design skills (impeccable, emil), once per clone
cd web
pnpm install
pnpm dev                      # development server
pnpm test                     # tests, with 100% coverage
pnpm build                    # prerendered HTML in web/dist/
```

The web is published from `web/dist/`: on the hosting, the project’s root directory is `web`. To work on its design with the skills, open Claude Code in `web/` (or use `/cd web`), which is where they load.

## License

The code and the documentation are under the [MIT](LICENSE) license. It does not cover third-party material, which keeps its own:

| What | License |
|---|---|
| Photos of Óscar (`web/public/oscar-*`, `favicon.svg`, `og-*.png`, `docs/marca/oscar-pexels-15431850.jpg`) | [Pexels License](https://www.pexels.com/license/), photo by Daniel Franco |
| Photo of the oscar in the footer (`web/public/astronotus-pie-*`) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), by Jón Helgi Jónsson on Wikimedia Commons |
