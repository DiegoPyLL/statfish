# Install, update and remove

## Requirements

| What | For what |
|---|---|
| Claude Code, with plugin support | Reading the code and driving the run |
| Python 3.11 or later | The engine. It installs no dependencies |
| Node 18 or later, with Playwright | Only for the [screen rendering](render.md), which is optional |

Check your Python version before you start:

```bash
python3 --version
```

## Install

In the terminal, once per person:

```bash
claude plugin marketplace add DiegoPyLL/statfish
claude plugin install statfish@statfish
```

Since Claude Code 2.1.275 a single command is enough, and it adds the marketplace if it is missing:

```bash
claude plugin install statfish --marketplace DiegoPyLL/statfish
```

Then open a new Claude Code session in the repository you want to analyze. If you already had one open, restart it so it loads the plugin.

By default it is installed for you, in all your projects. With `--scope project` it is active only in the current repository.

## Check that it worked

```bash
claude plugin details statfish
```

It should show four skills (`calibrar`, `patron`, `reproducir` and `simular`) and three agents (`elicitador`, `explorador` and `revisor`).

## Update

```bash
claude plugin marketplace update statfish
claude plugin update statfish@statfish
```

Restart Claude Code to apply the new version. Your runs do not change: each one keeps in its manifest the engine version it was computed with.

## Remove

```bash
claude plugin uninstall statfish@statfish
claude plugin marketplace remove statfish
```

The `statfish/` folders in your repositories stay. They are yours and you can delete them whenever you like.

## Use the engine without Claude Code

The engine is a Python program that runs on its own. It is useful to recompute a run on another machine or in continuous integration. Clone the repository and call it by its path:

```bash
git clone https://github.com/DiegoPyLL/statfish
python3 statfish/plugins/statfish/bin/statfish --help
```

Inside Claude Code, with the plugin active, typing `statfish` is enough. On Windows, use `python` instead of `python3`.
