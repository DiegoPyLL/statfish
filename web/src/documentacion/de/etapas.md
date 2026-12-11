# Etappen und Ordner des Laufs

## Die Etappen

Jede Etappe hinterlässt Dateien im Lauf und schließt mit einem Befehl der Engine. Eine Unterbrechung verliert nichts, was schon geschrieben ist.

| Etappe | Wer | Was passiert | Was sie hinterlässt |
|---|---|---|---|
| 0. Kontext und Inventar | Engine | Erkennt die Technologien, misst jede Datei und teilt das Lesen auf. Prüft, ob gespeichert werden kann, und sucht die Kandidaten für Reibungspunkte | `contexto.toml`, `descubrimientos/inventario.json`, `descubrimientos/candidatos.json` |
| 1. Erkundung | Ein Explorer pro Batch | Sucht Ziele, Bildschirme, Regeln, Umgebung und Zielgruppe und beantwortet jeden Kandidaten | `descubrimientos/lotes/` |
| 2. Entdeckungen | Engine und Claude Code | Führt die Batches zusammen, prüft jede Fundstelle und geht den Musterkatalog durch | `descubrimientos/*.toml`, `recorrido.toml` |
| 3. Personen und Modell | Claude Code und fünf Elicitoren | Legt die Personen und ihre Wahrscheinlichkeiten fest, mit öffentlichen Quellen oder Bereichen | `modelo/`, `anclas/`, `elicitacion/` |
| 3b. Kohärenz | Drei Prüfer | Markieren unsinnige Kombinationen, und jede Markierung wird zu einer Regel | `descubrimientos/revision/` |
| 4. Rendering, optional | Playwright | Misst, wo jeder Button in jeder Bildschirmgröße liegt | `render/`, `salida/visual/` |
| 5. Kette und Ziele | Claude Code | Beschreibt den Weg zu jedem Ziel, Schritt für Schritt | `modelo/` |
| 5b. Prüfung, optional | Playwright | Spielt jeden Reibungspunkt in einem Browser durch und sagt, ob er auftritt | `comprobacion/` |
| 5c. Ansteckung, optional | Claude Code | Beschreibt, wie viel jede Person von ihrer Erfahrung erzählt und was sich bei denen ändert, die zuhören | `modelo/` |
| 6. Ergebnisse | Engine | Zieht die Population, rechnet und schreibt den Bericht | `informe.html`, `informe.md`, `salida/` |
| 7. Kalibrierung, optional | Du und die Engine | Korrigiert die Annahmen mit echten Zählungen | `calibracion.toml` |

## Wie das Lesen aufgeteilt wird

Das Inventar schätzt die Tokens jeder Datei und ordnet das Repository einer Klasse zu. Davon hängt ab, wie viele Explorer arbeiten.

| Klasse | Geschätzte Tokens | Wie gelesen wird |
|---|---|---|
| Klein | Unter 60.000 | Claude Code liest es ganz, ohne Explorer |
| Mittel | 60.000 bis 600.000 | Ein Explorer pro Batch, parallel. Bis zu acht Batches, und was nicht passt, bleibt im Index |
| Groß | 600.000 oder mehr | Nur die vorrangigen Batches: Routen, Formulare, Styles und Schema. Vom Rest bleibt der Index |

Um die Klasse deines Repositorys zu sehen, ohne einen Lauf zu beginnen:

```bash
statfish inventario .
```

```text
Dateien: 6 (6 lesbar) · Zeilen: 229 · Bytes: 9.948 · geschätzte Token: 2.846
Klasse: klein · Modus: direkt
nach Typ (Token): Vorlage 1.628; Style 615; Code 481; Inhalt 122
```

## Der Ordner des Laufs

Alles liegt in `statfish/<fecha>-<nombre>/`, in deinem Repository:

```text
statfish/2026-12-03-agendar/
├── contexto.toml         die Frage, der Commit und die Technologien
├── descubrimientos/      was aus dem Code gelesen wurde, mit Fundstellen
├── recorrido.toml        das Logbuch und die geprüften Muster
├── modelo/               Personen, Regeln, Kette und Hypothesen, in Teilen
├── anclas/               Kopie der verwendeten öffentlichen Zahlen
├── elicitacion/          die Bereiche, die jeder Elicitor vorgeschlagen hat
├── render/               Screenshots und Messungen, falls gerendert wurde
├── comprobacion/         welche Reibungspunkte in einem Browser auftreten, falls geprüft
├── lectura.md            der Text des Berichts, mit Markern
├── hallazgos.toml        jeder Befund, mit seinem Status
├── informe.html          der Bericht, zum Lesen
├── informe.md            derselbe, in Markdown
├── salida/               Ergebnisse, Tabellen, Bilder und Entwürfe
└── manifiesto.json       der Fingerabdruck jeder Eingabe und jeder Ausgabe
```

`informe.*`, `salida/` und `manifiesto.json` schreibt die Engine: Bearbeite sie nicht. Um ein Ergebnis zu ändern, ändere das Modell oder `lectura.md` und starte den Lauf neu. Ein kleines Modell passt in eine einzige Datei, `modelo.toml`.

Du kannst den Ordner versionieren oder ignorieren. Wenn du ihn versionierst, kann jemand anderes den Lauf reproduzieren und den nächsten vergleichen. Prüfe vorher, dass die Screenshots nichts zeigen, was du nicht veröffentlichen willst.
