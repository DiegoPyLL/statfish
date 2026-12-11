# Häufige Probleme

## Claude Code findet `/statfish:simular` nicht

Das Plugin wird beim Öffnen der Sitzung geladen. Starte Claude Code neu und prüfe, dass es als aktiv erscheint:

```bash
claude plugin list
```

Wenn du es mit `--scope project` installiert hast, existiert es nur in diesem Repository.

## `statfish: Python 3.9.6 < 3.11`

Das `python3` deines Systems ist älter als 3.11. Installiere eine neuere Version und prüfe, dass `python3 --version` sie im selben Terminal zeigt, in dem du Claude Code öffnest.

## `command not found: statfish`

Der Befehl `statfish` existiert nur in Claude Code, mit aktivem Plugin. In einem anderen Terminal rufst du die Engine über ihren Pfad auf, wie [Die Engine ohne Claude Code nutzen](instalar.md#usar-el-motor-sin-claude-code) erklärt.

## Der Lauf kann seine Dateien nicht schreiben

Der Lauf prüft, ob er speichern kann, bevor er Kosten verursacht, und noch einmal, bevor er das Modell schreibt. Er hält an, wenn du ihm die Erlaubnis verweigerst, in `statfish/` zu schreiben. Erlaube das Schreiben in diesem Ordner und fang neu an. Statfish schreibt in keinen anderen.

Wenn du die Erlaubnis beim Start von Claude Code erteilst, schreib den absoluten Pfad deines Repositorys, mit `//` davor:

```bash
claude --allowedTools "Write(//pfad/zu/deinem-repo/statfish/**)"
```

Eine relative Erlaubnis wie `Write(statfish/**)` wird von dem Ordner aus aufgelöst, in dem Claude Code gerade ist. Wechselt es den Ordner, zum Beispiel in den des Laufs, zeigt dieselbe Erlaubnis woandershin und jeder Schreibvorgang wird verweigert, auch der der Subagenten. Der Skill verlangt, vom Stammverzeichnis des Repositorys aus zu arbeiten, aber die absolute Erlaubnis gilt von jedem Ordner aus.

## `Die Zweige ergeben zusammen 0.5, nicht 1`

```text
  ✗ Zustand portada (p50): Die Zweige ergeben zusammen 0.5, nicht 1
```

In diesem Zustand von `modelo.toml` fehlt ein Ausgang, oder zwei Wahrscheinlichkeiten ergänzen sich nicht. Schreib die eine als `q` und die andere als `1 - q`, nicht als gerundete Zahlen.

## `nicht in anclas/ kopiert`

Das Modell nutzt eine öffentliche Zahl, die der Lauf nicht gespeichert hat. Kopiere sie:

```bash
statfish anclas --corrida statfish/2026-12-03-agendar --copiar
```

## `einige Marker lassen sich nicht auflösen`

```text
statfish: einige Marker lassen sich nicht auflösen:
  ✗ „robustez.top1_perdida.R1“: „R1“ existiert nicht
```

Der Text von `lectura.md` oder `hallazgos.toml` verlangt eine Zahl, die es nicht mehr gibt. Das passiert, wenn man das Modell ändert oder kalibriert: In diesem Beispiel liegt `R1` in einer Ziehung nicht mehr vorne. Korrigiere oder lösche diesen Satz und starte den Lauf neu.

## `sieht nach einer von Hand geschriebenen Zahl aus`

Das ist eine Warnung, kein Fehler. Die Zahlen in `lectura.md` stehen als Marker, damit sie sich selbst aktualisieren. Die Formate stehen in [Bericht und Marker](../../../plugins/statfish/referencias/informe.md).

## Eine Fundstelle erscheint als `desplazada` oder `vencida`

Der Code hat sich seit dem Lauf geändert. Eine verschobene Fundstelle bringt ihre neue Position mit, und es genügt, sie zu kopieren:

```text
  ✗ app.js:3 [verschoben → app.js:12] der Text hat sich verschoben — modelo.toml.reglas[R1].evidencia[0]
```

Eine veraltete steht nicht mehr im Code. Prüfe, ob der Reibungspunkt behoben wurde, bevor du sie löschst.

## `der Lauf hat kein manifiesto.json`

Nur ein abgeschlossener Lauf lässt sich reproduzieren. Vervollständige ihn mit `statfish correr`, ohne `--rapido`.

## `Playwright nicht gefunden`

Das Rendering braucht Playwright und installiert es nicht von selbst. Die Meldung enthält den genauen Befehl für dein System. Du kannst auch ohne Rendering weitermachen: Der Lauf endet trotzdem. Siehe [Rendering der Bildschirme](render.md#instalar-playwright).

## Ein Reibungspunkt erscheint als `no_comprobable`

Der Prüfer konnte nichts feststellen, und der Grund sagt warum. Am häufigsten kommt der normale Ablauf nicht an, weil er ein Formular absendet, das das Skript nicht simuliert:

```text
R4: no_comprobable · der normale Ablauf kommt nicht an: […]. Er sendet POST /api/solicitud und das Skript simuliert es nicht
```

Füge diese Antwort in `simular` hinzu. Ist der Grund ein Selektor, korrigiere ihn in `pasos`. Siehe [Reibungspunkte prüfen](../../../plugins/statfish/referencias/comprobacion.md).

## `Die Prüfung sagt, dass sie nicht vorkommt, aber sie zieht Nutzer ab`

Der Browser hat gezeigt, dass der Reibungspunkt nicht existiert, und das Modell zählt ihn weiter. Nimm diesen Zweig aus dem Modell. Wenn du glaubst, dass das Skript falsch ist, korrigiere es und prüfe erneut.

## Ein Element steht bei 0 %, ist auf dem Bildschirm aber zu sehen

Der Selektor des Skripts zeigt auf ein anderes Element, oder etwas verdeckt es in dieser Größe. Öffne das Bild in `salida/visual/` und sieh nach, wo der Rahmen gelandet ist. Stimmt die Messung, hast du einen Reibungspunkt gefunden.

## Das Ergebnis ändert sich zwischen zwei vollständigen Läufen

Die Engine liefert mit demselben `modelo.toml` immer dasselbe. Wenn du `/statfish:simular` zweimal aufrufst, liest Claude Code den Code dagegen erneut und kann ein etwas anderes Modell bauen. Nutze `statfish comparar`, um zu sehen, wie viel sich geändert hat, und `statfish reproducir`, um einen Lauf zu bestätigen.

## Dein Problem ist nicht dabei

Öffne ein [Issue auf GitHub](https://github.com/DiegoPyLL/statfish/issues) mit dem verwendeten Befehl, seiner Ausgabe und der Plugin-Version. Entferne vorher, was du nicht veröffentlichen willst.
