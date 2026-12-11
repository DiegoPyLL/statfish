# Befehle der Engine

Claude Code nutzt diese Befehle während eines Laufs. Du kannst sie auch selbst ausführen, in Claude Code oder über den Pfad der Engine, wie [Die Engine ohne Claude Code nutzen](instalar.md#usar-el-motor-sin-claude-code) erklärt.

In allen ist `<corrida>` der Ordner eines Laufs, etwa `statfish/2026-12-03-agendar`. Sie enden mit Code 0, wenn alles in Ordnung ist, und mit 1, wenn es Fehler gibt. Jeder zeigt seine Hilfe mit `--help`.

Die Meldungen erscheinen in der Sprache des Laufs. Was zu keinem Lauf gehört, etwa die Hilfe, erscheint in der Sprache deines Systems. Um eine andere zu wählen, setze `STATFISH_IDIOMA`, zum Beispiel `STATFISH_IDIOMA=en`.

## `contexto`

Beginnt einen Lauf: erkennt die Technologien, legt den Ordner mit seinen Vorlagen an und misst das Repository.

```bash
statfish contexto . --slug agendar --pregunta "Wer schafft es nicht, einen Termin zu buchen?" --pais CL
```

| Option | Was sie macht |
|---|---|
| `--pregunta` | Die Frage des Laufs. Sie ist Pflicht |
| `--slug` | Der Kurzname des Ordners: `statfish/<fecha>-<slug>` |
| `--corrida` | Ein anderer Ordner statt des aus `--slug` gebildeten |
| `--pais` | Das Land der öffentlichen Zahlen. Standardmäßig `CL` |
| `--publico` | An wen sich das Produkt richtet |
| `--idioma` | In welcher Sprache Bericht, Issue-Entwürfe und Meldungen erscheinen: `es`, `en`, `pt`, `fr`, `de`, `zh` oder `ja`. Standardmäßig `es` |
| `--fecha` | Das Datum des Laufs, `AAAA-MM-DD`. Standardmäßig heute |
| `--repo-relacionado` | Ein weiteres Repository, das der Lauf lesen und zitieren darf, etwa das des Backends. Wird wiederholt, einmal pro Repository. Seine Fundstellen tragen den Namen seines Ordners vorne, etwa `backend:migraciones/002.sql:14`, und sein Commit wird in `contexto.toml` festgehalten |

## `inventario`

Misst das Repository und teilt das Lesen in Batches auf, ohne einen Lauf anzulegen. Tests werden zuletzt gelesen: Sie kommen nur in einen Batch, wenn dort Platz übrig ist, sonst bleiben sie im Index. Die Zusammenfassung sagt, wie viele ihrer Tokens draußen geblieben sind.

```bash
statfish inventario .
```

| Option | Was sie macht |
|---|---|
| `--corrida` | Speichert das Inventar in diesem Lauf |
| `--presupuesto` | Die Tokens, die in einen Batch passen. Standardmäßig 50.000 |
| `--max-lotes` | Wie viele Batches höchstens. Standardmäßig 8 |
| `--json` | Gibt die Zusammenfassung als JSON aus, ohne die Dateiliste |

## `escritura`

Bestätigt, dass Claude Code und die Engine im Lauf speichern können, bevor Tokens verbraucht werden. Claude Code legt vorher eine Testdatei an, `prueba-escritura.txt`, und dieser Befehl prüft und löscht sie. Der Lauf wiederholt das, bevor er das Modell schreibt.

```bash
statfish escritura <corrida>
```

## `candidatos`

Sucht mit festen Regeln die Stellen, an denen ein Ablauf scheitern kann: abgefangene Fehler, 4xx- und 5xx-Antworten, Validierungen, Wartezeiten und fremde Skripte. Jeder Explorer muss seine beantworten.

```bash
statfish candidatos <corrida> --flujo src/pages/Contacto.jsx
```

| Option | Was sie macht |
|---|---|
| `--flujo` | Die Dateien oder Ordner, in denen der Ablauf beginnt. Die Engine folgt ihren Imports und lässt den Rest weg. In Swift, Kotlin, Java, C# und Go, wo ein Import ein Modul und keine Datei nennt, folgt sie den Typen und Funktionen, die jede Datei nennt, bis zu 3 Schritte. Sie nimmt auch hinzu, was den Einstieg umschließt, etwa die App und den Router, bis zu 3 Imports nach oben. Die Zusammenfassung sagt, welchen Sprachen sie gefolgt ist und wie |
| `--tope` | Wie viele Kandidaten pro Batch höchstens. Standardmäßig 80. Die, die nicht passen, werden gemeldet |
| `--repo` | Der Pfad des Repositorys, falls es verschoben wurde |

## `descubrimientos`

Führt zusammen, was jeder Explorer gefunden hat, in `descubrimientos/*.toml`. Was keinen Beleg hat, bleibt draußen. Listet außerdem die fehlenden Batches und die unbeantworteten Kandidaten auf.

```bash
statfish descubrimientos <corrida>
```

## `patrones`

Listet die Muster des Katalogs, die auf deine Technologien zutreffen, mit dem, was bei jedem zu prüfen ist.

```bash
statfish patrones <corrida> --buscar
```

| Option | Was sie macht |
|---|---|
| `--buscar` | Sucht die Hinweise jedes Musters im Code |
| `--repo` | Der Pfad des Repositorys, falls es verschoben wurde |
| `--json` | Gibt die Liste als JSON aus |

## `anclas`

Zeigt die öffentlichen Zahlen des Registers und welche abgelaufen sind.

```bash
statfish anclas --pais CL --corrida <corrida> --copiar
```

| Option | Was sie macht |
|---|---|
| `--pais` | Nur die dieses Landes |
| `--corrida` | Zeigt, welche dieser Lauf nutzt |
| `--copiar` | Kopiert die in den Lauf, die er nutzt und die ihm fehlen |
| `--hoy` | Prüft den Ablauf zu einem anderen Datum, `AAAA-MM-DD` |
| `--estricto` | Endet mit Code 1, wenn einer abgelaufen ist |

## `evidencia`

Sucht jede Fundstelle im Code und sagt, ob sie noch gilt, verschoben wurde oder abgelaufen ist. Die eines verwandten Repositorys sucht er in diesem Repository. Er markiert auch die Fundstellen, die nur ein Kommentar sind: Ein Kommentar sagt, was jemand geglaubt hat, nicht was der Code tut, und `validar` warnt vor dem Reibungspunkt, der keinen anderen Beleg hat.

```bash
statfish evidencia <corrida>
```

| Option | Was sie macht |
|---|---|
| `--repo` | Der Pfad des Repositorys, falls es verschoben wurde |

## `validar`

Prüft das Modell, in `modelo.toml` oder in Teilen in `modelo/`: das Format, dass die Wahrscheinlichkeiten 1 ergeben, die Einschränkungen, die Kohärenz und die Quellen.

```bash
statfish validar <corrida>
```

| Option | Was sie macht |
|---|---|
| `--parcial` | Akzeptiert ein halbfertiges Modell: prüft das Geschriebene und listet auf, was fehlt |

Ein `✗` ist ein Fehler und muss korrigiert werden. Ein `⚠` ist eine Warnung. Jeder Kandidat, den ein Explorer als Regel beantwortet hat, muss von einer Regel des Modells zitiert oder in `recorrido.toml` mit Begründung verworfen werden. Gibt es eine [Prüfung](../../../plugins/statfish/referencias/comprobacion.md), kann ein Reibungspunkt, der nicht auftrat, keine Nutzer abziehen.

## `elicitar`

Führt die unabhängigen Antworten der Elicitoren zu einem einzigen Bereich pro Annahme zusammen und warnt, wenn sie nicht übereinstimmen.

```bash
statfish elicitar combinar <corrida> --toml
```

| Option | Was sie macht |
|---|---|
| `--toml` | Gibt die Blöcke fertig zum Einfügen in `modelo.toml` aus |

## `revision`

Bereitet die Stichprobe von Personen für die Prüfer vor und sammelt danach ihre Markierungen.

```bash
statfish revision <corrida> muestra
statfish revision <corrida> consenso
```

| Option | Was sie macht |
|---|---|
| `--raros` | Wie viele ungewöhnliche Personen in die Stichprobe kommen. Standardmäßig 10 |
| `--minimo` | Wie viele Prüfer übereinstimmen müssen. Standardmäßig die Mehrheit |

## `pantallas`

Wählt die Bildschirmgrößen, die die Population abdecken, und bereitet das Skript für das Rendering vor.

```bash
statfish pantallas <corrida>
```

| Option | Was sie macht |
|---|---|
| `--cobertura` | Der Anteil der Population, den sie abdecken müssen. Standardmäßig 0.9 |
| `--n` | Wie viele Personen gezogen werden, um die Abdeckung zu messen. Standardmäßig 4.000 |
| `--breakpoints` | Die Umbruchbreiten, etwa `576,768,992`. Standardmäßig die im Code gefundenen |
| `--tactil` | Die Geräte, die als Touch-Geräte geöffnet werden, etwa `movil,tablet` |

## `statfish-render`

Öffnet jeden Bildschirm des Skripts mit Playwright, nimmt ihn auf und misst ihn. Es ist ein eigenes Programm, in Node.

```bash
node plugins/statfish/bin/statfish-render <corrida> --url http://127.0.0.1:8000/
```

| Option | Was sie macht |
|---|---|
| `--url` | Die Wurzel deines Produkts: ein Server oder ein Ordner `file://`. Sie ist Pflicht |
| `--repo` | Das Repository, in dem zuerst nach Playwright gesucht wird |
| `--navegador` | Der Pfad eines bereits installierten Chromium |
| `--pantalla` | Nur dieser Bildschirm des Skripts |
| `--ventana` | Nur diese Größe, etwa `360x800` |

Endet mit Code 2, wenn es Playwright nicht findet.

## `statfish-comprobar`

Spielt jeden Reibungspunkt in einem Browser durch, mit dem normalen Ablauf und mit der Bedingung, die ihn brechen würde, und sagt, ob er auftritt. Es ist ein eigenes Programm, in Node. Das Skript steht in [Reibungspunkte prüfen](../../../plugins/statfish/referencias/comprobacion.md).

```bash
node plugins/statfish/bin/statfish-comprobar <corrida> --url http://127.0.0.1:8000/
```

| Option | Was sie macht |
|---|---|
| `--sitio` | Stellt einen statischen Ordner bereit, nur auf deinem Rechner |
| `--url` | Ein lokaler Server, der schon läuft. Eine der beiden muss angegeben werden |
| `--regla` | Nur diese Regel. Kann wiederholt werden |
| `--veces` | Wie oft jeder Ablauf läuft. Standardmäßig 3 |
| `--guion` | Ein anderes Skript statt `comprobacion/guion.json` |
| `--salida` | Eine andere Datei statt `comprobacion/resultados.json` |
| `--repo` | Das Repository, in dem zuerst nach Playwright gesucht wird |
| `--navegador` | Der Pfad eines bereits installierten Chromium |

Nimmt nur lokale Adressen an und blockiert die Sendungen, die das Skript nicht simuliert. Endet mit Code 2, wenn es Playwright nicht findet.

## `visual`

Fasst die Wahrscheinlichkeit zusammen, jedes Element zu finden, und schreibt die Bilder in `salida/visual/`.

```bash
statfish visual <corrida>
```

## `correr`

Zieht die Population, berechnet die Ergebnisse und schreibt den Bericht, die Tabellen und das Manifest.

```bash
statfish correr <corrida>
```

| Option | Was sie macht |
|---|---|
| `--rapido` | Nutzt kleinere Populationen, zum Iterieren. Das Manifest hält es fest |
| `--semilla` | Nutzt einen anderen Seed, ohne das Modell zu ändern |
| `--repo` | Der Pfad des Repositorys, falls es verschoben wurde |

## `reproducir`

Berechnet einen Lauf neu und vergleicht ihn Byte für Byte mit dem gespeicherten. Siehe [Reproduzieren und vergleichen](reproducir.md).

```bash
statfish reproducir <corrida>
```

| Option | Was sie macht |
|---|---|
| `--repo` | Der Pfad des Repositorys, falls es verschoben wurde |

## `comparar`

Zeigt die Unterschiede zwischen zwei Läufen: Metriken, Profile, Regeln und Befunde.

```bash
statfish comparar <corrida-a> <corrida-b>
```

| Option | Was sie macht |
|---|---|
| `--json` | Gibt den Vergleich als JSON aus |

## `calibrar`

Korrigiert die Annahmen mit echten Zählungen. Siehe [Mit echten Daten kalibrieren](calibrar.md).

```bash
statfish calibrar <corrida> --conteos conteos.toml
```

| Option | Was sie macht |
|---|---|
| `--conteos` | Die Datei mit den Zählungen. Sie ist Pflicht |
