# Reproduzieren und vergleichen

## Einen Lauf reproduzieren

```bash
statfish reproducir statfish/2026-12-03-agendar
```

Berechnet alles in einem temporären Ordner mit demselben Seed neu und vergleicht jede Ausgabe mit der gespeicherten. Nutzt weder das Netz noch ein Sprachmodell. Endet mit einer dieser Antworten:

| Antwort | Was sie bedeutet |
|---|---|
| `reproduzierbar: dieselben Bytes` | Die Ausgaben sind identisch |
| `reproduzierbar: dieselben Bytes (in den Bildern dieselben Pixel)` | Dasselbe, mit Rendering. Bei einem PNG werden die Pixel verglichen, weil seine Kompression vom System abhängt |
| `NICHT reproduzierbar: Einige Ausgaben unterscheiden sich` | Etwas hat sich geändert. Die Liste darüber sagt, welche Datei |

Ist der Lauf nicht reproduzierbar, sieh zuerst nach, ob die Ausgabe geänderte Eingaben nennt. Hast du `modelo.toml` bearbeitet, passen die alten Ausgaben nicht mehr und `statfish correr` genügt. Hat sich keine Eingabe geändert, vergleiche die Engine-Versionen in der ersten Zeile.

Der Befehl endet mit Code 1, wenn es Unterschiede gibt, und eignet sich daher für die Continuous Integration.

## Die Belege nach einer Codeänderung prüfen

Derselbe Befehl sucht jede Fundstelle erneut in deinem aktuellen Commit:

| Status | Was er bedeutet | Was zu tun ist |
|---|---|---|
| `vigente` | Der Auszug steht noch in dieser Zeile | Nichts |
| `desplazada` | Der Auszug ist verschoben | Die vorgeschlagene neue Fundstelle nutzen |
| `vencida` | Der Auszug ist nicht mehr da | Prüfen: Vielleicht hat jemand den Reibungspunkt behoben |

Die Fundstellen eines verwandten Repositorys werden in diesem Repository gesucht. Eine gültige Fundstelle, deren Auszug nur ein Kommentar ist, wird gesondert markiert: Der Code widerspricht ihr nicht, beweist sie aber auch nicht.

Läuft der Beleg eines Befunds ab, meldet die Engine das. Mit `/statfish:reproducir` liest Claude Code zusätzlich den aktuellen Code und sagt dir, ob der Reibungspunkt noch besteht. Der Befund wird nur dann zu `resuelto`, wenn du es bestätigst.

## Zwei Läufe vergleichen

Damit siehst du, was sich nach einer Korrektur oder zwischen zwei Versionen deines Produkts geändert hat:

```bash
statfish comparar statfish/2026-12-03-agendar statfish/2026-12-03-agendar-semilla-7
```

```text
| Metrik | 2026-12-03-agendar | 2026-12-03-agendar-semilla-7 | Differenz (pp) |
|---|---|---|---|
| perdida | 21,48 % | 21,61 % | 0,13 |
| solicitudes | 50,46 % | 50,33 % | −0,14 |
| whatsapp | 12,82 % | 12,88 % | 0,06 |

JSD der Ausgänge: 0,0000 · der Profile: 0,0000 (Schwelle 0,05)
Die drei wichtigsten Reibungspunkte: R4, R3, R1 → R4, R3, R1
```

Die Spalten tragen den Namen jedes Ordners. In diesem Beispiel ist das Modell gleich und nur der Seed ändert sich: Die Unterschiede sind Rauschen der Ziehung. Eine echte Änderung übertrifft sie deutlich oder verschiebt die Reihenfolge der Reibungspunkte.

## Den Seed ändern

```bash
statfish correr statfish/2026-12-03-agendar --semilla 7
```

Überschreibt die Ausgaben dieses Laufs. Um beide zu behalten, kopiere vorher den Ordner.
