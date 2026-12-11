# Mit echten Daten kalibrieren

Wenn du Zählungen aus deinem Produkt hast, nutzt Statfish sie, um seine Annahmen zu korrigieren. Je mehr Daten, desto stärker wiegen sie gegenüber dem anfänglichen Bereich.

## Welche Daten taugen

**Nur aggregierte Zählungen:** wie oft etwas passiert ist und wie oft nicht. Niemals E-Mail-Adressen, IP-Adressen, Namen oder Datensätze von Personen.

Fang mit der Annahme an, die im Bericht unter „Welche Annahme sich zu messen lohnt“ oben steht. Sie bewegt das Ergebnis am stärksten.

## Die Zählungen schreiben

Lege `conteos.toml` an. Jeder Eintrag verweist auf einen Parameter oder eine Verteilung in `modelo.toml`:

```toml
[[conteos]]
parametro = "usa_whatsapp"
exitos = 38          # die per WhatsApp geschrieben haben
fracasos = 162       # die es nicht taten
fuente = "Klicks auf WhatsApp, November 2026"

[[conteos]]
distribucion = "canal"
n = { google = 120, redes = 50, directo = 20 }
fuente = "Web-Analyse der Website, November 2026"
```

Die Zählung muss dasselbe messen wie der Parameter. Wenn es bei `usa_whatsapp` um diejenigen geht, die den Button nicht gefunden haben, verzerrt es das Ergebnis, alle Besuche zu zählen. Lass diese Angabe im Zweifel weg.

## Sie anwenden

```bash
statfish calibrar statfish/2026-12-03-agendar --conteos conteos.toml
statfish correr statfish/2026-12-03-agendar
```

Der erste Befehl zeigt, wie stark sich jede Annahme bewegt hat und welche Wirkung sie hat:

```text
| Parameter | Prior p50 [p10–p90] | n | Posterior p50 [p10–p90] |
|---|---|---|---|
| usa_whatsapp | 25,00 % [12,00 %–40,00 %] | 200 | 19,41 % [16,02 %–22,92 %] |

Wirkung auf die Metriken (p50, dieselbe Population):
  solicitudes: 50,47 % → 50,47 % (0,00 pp)
  whatsapp: 12,85 % → 11,59 % (−1,26 pp)
  perdida: 21,61 % → 22,73 % (1,11 pp)
```

Mit 200 Fällen ist der Bereich von `usa_whatsapp` von 28 Punkten auf 7 geschrumpft. Der zweite Befehl schreibt den kalibrierten Bericht. Hält er bei einem [Marker, der sich nicht auflösen lässt](problemas.md#hay-marcadores-que-no-se-resuelven), an, gilt dieser Satz des Berichts nicht mehr und muss korrigiert werden.

Mit `/statfish:calibrar` hilft dir Claude Code, jede Zählung ihrem Parameter zuzuordnen, und warnt, wenn eine nicht passt.

## Zurück

Lösche `calibracion.toml` aus dem Lauf und starte ihn neu. Die ursprünglichen Annahmen stehen weiter in `modelo.toml`.
