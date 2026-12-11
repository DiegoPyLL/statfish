<h1><img src="web/public/og-de.png" alt="Statfish"></h1>

[Español](README.md) · [English](README.en.md) · [Português](README.pt.md) · [Français](README.fr.md) · **Deutsch** · [简体中文](README.zh.md) · [日本語](README.ja.md)

Die Ein-Agenten-Alternative zu MiroFish. Ein Agent geht den Code eines Produkts mit Belegen `archivo:línea` durch, und eine deterministische Engine baut daraus zwei Teile: P(Profil), ein Bayes-Netz, und P(Ablauf | Profil), eine Markow-Kette der Nutzung. Danach erzeugt sie Nutzer und schickt sie durch das Produkt.

Es beantwortet „Wer schafft was nicht, an welchem Schritt und warum, und was ändert sich, wenn ich den Code ändere?“ mit reproduzierbaren Zahlen, dargestellt als Prior mit Intervall und nie als Prognose.

## Installation

Einmal pro Person:

```bash
claude plugin marketplace add DiegoPyLL/statfish
claude plugin install statfish@statfish
```

Es braucht Python 3.11 oder neuer.

## Nutzung

In jedem Repository:

```text
/statfish:simular "Wer schafft es nicht, Kontakt aufzunehmen, an welchem Schritt und warum?"
```

Um einen Lauf ohne Claude Code und ohne LLM neu zu berechnen:

```bash
plugins/statfish/bin/statfish reproducir <repo>/statfish/<corrida>
```

Der Bericht erscheint in der Sprache der Frage: Spanisch, Englisch, Portugiesisch, Französisch, Deutsch, Chinesisch oder Japanisch. Die Website und ihre Dokumentation gibt es in denselben sieben Sprachen.

Das Plugin, seine Skills und seine Befehle sind in [plugins/statfish/README.de.md](plugins/statfish/README.de.md) beschrieben.

## Aufbau

Ein Monorepo mit zwei Teilen, die keinen Code teilen: das Plugin, in Python und ohne Abhängigkeiten, und seine Website, in React und Vite. Die Dokumentation der Website veröffentlicht die Referenzen aus `plugins/statfish/referencias/`. Der Marketplace bleibt im Stammverzeichnis, weil `claude plugin marketplace add DiegoPyLL/statfish` ihn dort sucht.

| Pfad | Was es ist |
|---|---|
| `.claude-plugin/marketplace.json` | Dieses Repository ist der Marketplace |
| `plugins/statfish/` | Das Plugin: Skills, Agent, Engine, Referenzen, Daten, Vorlagen und Evals. Es ist das Einzige, was installiert wird |
| `tests/` | Die Tests des Plugins, `python3 -m unittest` (sie reisen nicht mit dem Plugin) |
| `banco/` | Eine Website mit eingebauten Fehlern, um Statfish zu messen, und der Regressionsfall. Siehe [banco/README.md](banco/README.md), auf Spanisch |
| `web/` | Die Landingpage und die Dokumentation: React 19 und Vite, vorab zu statischem HTML gerendert. Ihre Regeln stehen in [web/CLAUDE.md](web/CLAUDE.md), auf Spanisch |
| `docs/` | Gemeinsam, auf Spanisch: [Machbarkeit](docs/viabilidad.md), [Plan des Werkzeugs](docs/plan-herramienta.md) und der [Markenleitfaden](docs/marca/identidad.html), mit dem Originalfoto von Óscar |

## Entwicklung

### Plugin

```bash
claude --plugin-dir ./plugins/statfish            # das Plugin ausprobieren, ohne es zu installieren
claude plugin validate ./ --strict                # Marketplace
claude plugin validate ./plugins/statfish --strict
cd tests && python3 -m unittest                   # etwa 10 s; mit Playwright im Cache von Statfish kommt der Browser dazu
STATFISH_LENTO=1 python3 -m unittest              # prüft zusätzlich die beiden Websites des Prüfstands in Chromium (2 min)
plugins/statfish/bin/statfish reproducir banco/corrida
claude plugin eval ./plugins/statfish --scaffold --allow-tools Bash --runs 1 --no-publish
```

`banco/corrida` ist der Regressionsfall: Ändern sich seine Bytes, hat sich eine Formel geändert. Um zu messen, ob eine Änderung verbessert, was Statfish findet, siehe [banco/README.md](banco/README.md).

### Web

```bash
git submodule update --init   # die Design-Skills der Website (impeccable, emil), einmal pro Klon
cd web
pnpm install
pnpm dev                      # Entwicklungsserver
pnpm test                     # Tests, mit 100 % Abdeckung
pnpm build                    # vorab gerendertes HTML in web/dist/
```

Die Website wird aus `web/dist/` veröffentlicht: Beim Hosting ist das Stammverzeichnis des Projekts `web`. Um ihr Design mit den Skills zu bearbeiten, öffne Claude Code in `web/` (oder nutze `/cd web`), denn dort werden sie geladen.

## Lizenz

Code und Dokumentation stehen unter der [MIT](LICENSE)-Lizenz. Sie deckt nicht ab, was Dritten gehört und seine eigene Lizenz behält:

| Was | Lizenz |
|---|---|
| Fotos von Óscar (`web/public/oscar-*`, `favicon.svg`, `og-*.png`, `docs/marca/oscar-pexels-15431850.jpg`) | [Pexels-Lizenz](https://www.pexels.com/license/), Foto von Daniel Franco |
| Foto des Oscars im Fußbereich (`web/public/astronotus-pie-*`) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), von Jón Helgi Jónsson auf Wikimedia Commons |
