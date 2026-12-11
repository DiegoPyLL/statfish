# Statfish (Plugin für Claude Code)

[Español](README.md) · [English](README.en.md) · [Português](README.pt.md) · [Français](README.fr.md) · **Deutsch** · [简体中文](README.zh.md) · [日本語](README.ja.md)

Statfish simuliert die Nutzer eines Produkts **anhand seines Codes**. Es beantwortet, wer was nicht schafft, an welchem Schritt und warum, und was sich ändert, wenn man es behebt.

Die Arbeit ist zweigeteilt:

- **Der Agent** verteilt das Lesen des Repositorys auf Explorer, sammelt das Entdeckte mit Belegen `archivo:línea`, baut die Personen und verbalisiert Priors mit Bereich.
- **Die Engine** (`statfish`, Python ohne Abhängigkeiten) baut ein Netz von Personen und eine Nutzungskette, erzeugt Nutzer mit paarweiser Abdeckung und berechnet die exakten Ausgänge, die Unsicherheit, die Sensitivität und die Hypothesen. Sie sagt auch pro Profil, wer sein Ziel erreicht, wer auf anderem Weg ankommt, wer bei einem anderen Ziel landet und wer nichts erreicht. Mit `[contagio]` kommt die Mundpropaganda hinzu: Jede Person kann denen, die später kommen, erzählen, wie es ihr ergangen ist.
- **Das Rendering** (optional) öffnet jeden Bildschirm mit Playwright in den Größen, die die meisten abdecken, und misst, wo jedes Element liegt. Damit berechnet die Engine die Wahrscheinlichkeit, es zu finden, und eine Heatmap.

Keine Zahl im Bericht wird von Hand geschrieben, und derselbe Seed ergibt dieselben Bytes.

## Voraussetzungen

- Claude Code mit Plugin-Unterstützung.
- Python 3.11 oder neuer (nutzt `tomllib`). Die Engine nutzt das Netz nicht.
- Für das Rendering, das optional ist: Node 18 oder neuer und Playwright (`playwright` oder `playwright-core`). Es wird im analysierten Repository und im Cache von Statfish gesucht. Der Skill fragt nach, bevor er es installiert und bevor er einen Server startet.

## Nutzung

```text
/statfish:simular "Wer schafft es nicht, Kontakt aufzunehmen, an welchem Schritt und warum?"
```

Der Skill durchläuft die Etappen 0 bis 7 (Inventar, Erkundung, Entdeckungen, Personen, Kohärenz, Rendering, Kette und Ziele, Ergebnisse und Kalibrierung) und legt alles in `<repo>/statfish/<fecha>-<slug>/` ab: Entdeckungen, Modell, Rendering, Belege, Nutzer, Spuren, `informe.md`, `informe.html`, `salida/perfiles.csv`, `salida/usuarios.csv` und `manifiesto.json`.

Bericht, Issue-Entwürfe und Meldungen erscheinen in der Sprache der Frage: Spanisch, Englisch, Portugiesisch, Französisch, Deutsch, Chinesisch oder Japanisch. Die Anweisungen der Skills und Agenten, die Befehle und die Schlüssel der TOML-Dateien bleiben auf Spanisch, weil sie der Vertrag sind.

| Skill | Wofür |
|---|---|
| `/statfish:simular` | Der ganze Lauf; Claude nutzt ihn auch von selbst, wenn es passt |
| `/statfish:reproducir` | Berechnet neu und vergleicht Byte für Byte; prüft die Belege gegen den aktuellen Commit |
| `/statfish:calibrar` | Aktualisiert die Priors mit echten Zählungen, ohne personenbezogene Daten |
| `/statfish:patron` | Übernimmt einen bestätigten Befund in den gemeinsamen Katalog |

Die Agenten arbeiten mit sauberem Kontext, und der Skill startet sie parallel:

| Agent | Wofür |
|---|---|
| `statfish:explorador` | Liest einen Batch des Inventars und gibt das Entdeckte als JSON zurück, mit Belegen; einer pro Batch |
| `statfish:elicitador` | Verbalisiert Priors mit Bereich; K = 5 Mal |
| `statfish:revisor` | Markiert Personen, die keinen Sinn ergeben, als unmöglich oder unwahrscheinlich; drei Prüfer, gezählt wird, was mindestens zwei markieren |

## Die Engine

`statfish` steht im PATH, solange das Plugin aktiv ist. Sie läuft auch ohne Claude Code:

```bash
bin/statfish validar <corrida>
bin/statfish correr <corrida> [--rapido]
bin/statfish reproducir <corrida>
```

| Befehl | Was er macht |
|---|---|
| `contexto` | Erkennt den Stack, legt den Lauf an und misst das Repository |
| `inventario` | Misst das Repository (Zeilen, Bytes, Tokens) und teilt das Lesen in Batches auf |
| `descubrimientos` | Führt die Batches der Explorer in `descubrimientos/*.toml` zusammen |
| `revision muestra`, `revision consenso` | Die Stichprobe von Personen für die Prüfer und der Konsens ihrer Markierungen |
| `pantallas` | Wählt die zu rendernden Größen und schreibt das Skript für das Rendering |
| `visual` | Prüft das Rendering und fasst die Wahrscheinlichkeit zusammen, jedes Element zu finden (F16) |
| `patrones` | Checkliste aus dem Katalog für diesen Kontext |
| `anclas` | Register öffentlicher Zahlen und ihrer Gültigkeit |
| `evidencia` | Prüft jede Fundstelle gegen den Commit |
| `validar` | Schema, Summen, Einschränkungen und Zweige |
| `elicitar combinar` | Führt die K Befragungen zusammen (Mischung und Jensen-Shannon-Divergenz) |
| `correr` | Nutzer, Spuren, Ergebnisse, Berichte, Tabellen und Manifest |
| `reproducir` | Berechnet neu und vergleicht Byte für Byte |
| `comparar` | Unterschiede zwischen zwei Läufen |
| `calibrar` | Konjugierte Aktualisierung mit Zählungen |

Das Rendering läuft getrennt, weil es Node und Playwright braucht:

```bash
bin/statfish-render <corrida> --url <Wurzel des Produkts> [--repo <repo>] [--navegador <Pfad zu Chromium>]
```

`--url` kann ein lokaler Server, eine Vorschau oder der Ordner einer statischen Website sein (`file://`). Es hinterlässt `render/<pantalla>/<ancho>x<alto>.png` und `.json`. Die Engine liest nur diese JSON-Dateien, daher läuft `reproducir` weiterhin ohne Netz und ohne Node. Danach hinterlassen `statfish visual` und `statfish correr` jedes Feld als Bild in `salida/visual/<pantalla>/<ancho>x<alto>.png`: den Screenshot mit der Aufmerksamkeit darüber und P(findet) jedes Elements.

## Was hier liegt

| Ordner | Was er enthält |
|---|---|
| `skills/` | Die vier Skills |
| `agents/` | Die Agenten `explorador`, `elicitador` und `revisor` |
| `bin/` | Die Starter der Engine (`statfish`), des Renderings (`statfish-render`) und des Prüfers (`statfish-comprobar`) |
| `motor/statfish/` | Die Engine |
| `render/` | Die Playwright-Skripte, die `statfish-render` und `statfish-comprobar` nutzen |
| `referencias/` | Methode, Formeln F1 bis F20, Format des Modells, Ausdrücke, Prüfung, Quellen und Bericht |
| `datos/anclas/` | Register der Anker |
| `datos/patrones/` | Katalog von Entdeckungen, der mit jedem Projekt wächst |
| `datos/idiomas/` | Die Übersetzungen dessen, was die Engine für Menschen schreibt, eine pro Sprache |
| `plantillas/` | Was `statfish contexto` kopiert |
| `evals/` | Fälle für `claude plugin eval` |

Im Repository liegt außerdem `banco/`: eine fiktive Website mit eingebauten Fehlern, um Statfish zu messen, und ein vollständiger Lauf darauf, der als Regressionsfall dient.
