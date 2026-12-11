# Extend Statfish and license

## The pattern catalog

A pattern is a friction that has already appeared in one product and is worth looking for in others. Each run checks the ones that apply to your technologies:

```bash
statfish patrones statfish/2026-12-03-agendar --buscar
```

The catalog also keeps discarded hypotheses, so they are not proposed again without new evidence.

| Pattern | What it looks for |
|---|---|
| `P-ANTIBOT-SILENCIO-SIN-JS` | An anti-bot filter that answers “sent” without sending anything |
| `P-ESTADO-PERDIDO-ENTRE-PAGINAS` | A button that leads to a form on another page and loses what was already chosen |
| `P-MISMO-TEXTO-DOS-DESTINOS` | The same button text leading to different places |
| `P-NOMBRE-SOLO-LETRAS` | A name field that rejects a hyphen, a period or an apostrophe |
| `P-RESPUESTA-SIN-JS-SIN-ENLACE` | A response without JavaScript that loses what was typed |
| `P-TURNSTILE-SIN-ESPERA` | A submission that does not wait for the Turnstile check |
| `P-WEBMCP-SIN-ORIGIN-TRIAL` | WebMCP annotations without the token that enables them |

To add one, confirm the finding in your run and use `/statfish:patron` with a clone of the repository. The skill writes the file, verifies it and shows you the change. The commit and the pull request are made only if you confirm.

## The anchors

An anchor is a public figure with its source, its period and its expiry date. To see the ones the plugin ships with:

```bash
statfish anclas --pais CL
```

Today the registry covers Chile. In another country Statfish works the same: Claude Code looks up the source and saves it in the run, or uses a range if there is none. The format is in [Sources](../../../plugins/statfish/referencias/fuentes.md).

## Develop the plugin

Clone the repository and load the plugin without installing it. The changes apply in the next session:

```bash
git clone https://github.com/DiegoPyLL/statfish
claude --plugin-dir ./statfish/plugins/statfish
```

| Folder in `plugins/statfish/` | What it holds |
|---|---|
| `skills/` and `agents/` | The instructions of each skill and each agent |
| `motor/statfish/` | The engine, in Python without dependencies |
| `render/` | The Playwright scripts: the renderer and the checker |
| `datos/` | The anchors and the pattern catalog |
| `referencias/` | The method and the formats. The reference on this page comes from there |

To know whether a change improves what Statfish finds, the `banco/` folder of the repository has a site with planted defects, its answer key and a scorer.

Bugs and ideas go in the [repository’s issues](https://github.com/DiegoPyLL/statfish/issues).

## License

Statfish is distributed under the [MIT license](https://github.com/DiegoPyLL/statfish/blob/plugin-statfish/LICENSE). You can use it, modify it and redistribute it, in commercial products too, as long as you keep the copyright notice. Third-party photos, fonts and skills keep their own.
