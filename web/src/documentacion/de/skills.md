# Skills und Agenten

Skills sind die Befehle, die du in Claude Code schreibst. Die Agenten startet der Skill von selbst: Du musst sie nicht aufrufen.

## `/statfish:simular`

```claude
/statfish:simular "Wer schafft es nicht, einen Termin zu buchen, an welchem Schritt und warum?"
```

Der ganze Lauf, von der Frage bis zum Bericht. Es ist der einzige Skill, den Claude Code auch aus eigener Initiative nutzen kann, wenn du es bittest, Nutzer zu simulieren oder abzuschätzen, was eine Korrektur ändert.

## `/statfish:reproducir`

```claude
/statfish:reproducir statfish/2026-12-03-agendar
```

Berechnet einen Lauf neu, vergleicht jede Ausgabe Byte für Byte und prüft, ob die Fundstellen in deinem aktuellen Code noch gelten. Ohne Argument nimmt er den jüngsten Lauf. Siehe [Reproduzieren und vergleichen](reproducir.md).

## `/statfish:calibrar`

```claude
/statfish:calibrar statfish/2026-12-03-agendar conteos.toml
```

Korrigiert die Annahmen mit echten Zählungen, ohne personenbezogene Daten. Siehe [Mit echten Daten kalibrieren](calibrar.md).

## `/statfish:patron`

```claude
/statfish:patron statfish/2026-12-03-agendar H-R1
```

Macht aus einem bestätigten Befund einen Eintrag im gemeinsamen Katalog, damit der nächste Lauf in anderen Produkten danach sucht. Dafür braucht es einen Klon des Plugin-Repositorys. Siehe [Statfish erweitern](ampliar.md).

## Die Agenten

Jeder arbeitet mit seinem eigenen Kontext und sieht die Antworten der anderen nicht.

| Agent | Wie viele | Was er macht | Was er nutzen darf |
|---|---|---|---|
| `statfish:explorador` | Einer pro Batch von Dateien | Liest seinen Batch, notiert, was er gefunden hat, mit `archivo:línea` und beantwortet jeden Kandidaten für einen Reibungspunkt | Dateien lesen und durchsuchen und seine Antwort speichern |
| `statfish:elicitador` | Fünf | Schlägt den Bereich jeder Annahme vor, für die es keine öffentliche Quelle gibt | Seine Antwort speichern. Er liest nichts und sieht daher die der anderen nicht |
| `statfish:revisor` | Drei | Markiert die Personen, die keinen Sinn ergeben. Gezählt wird, was mindestens zwei markieren | Die Stichprobe lesen und seine Antwort speichern |

Jeder speichert seine eigene Datei im Lauf, damit eine Unterbrechung seine Arbeit nicht verliert. Keiner ändert Zahlen oder schreibt in deinen Code. Explorer und Prüfer nutzen Sonnet, das weniger kostet.
