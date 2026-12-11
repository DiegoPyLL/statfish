# Installieren, aktualisieren und entfernen

## Voraussetzungen

| Was | Wofür |
|---|---|
| Claude Code mit Plugin-Unterstützung | Den Code lesen und den Lauf steuern |
| Python 3.11 oder neuer | Die Engine. Sie installiert keine Abhängigkeiten |
| Node 18 oder neuer, mit Playwright | Nur für das [Rendering der Bildschirme](render.md), das optional ist |

Prüfe deine Python-Version, bevor du anfängst:

```bash
python3 --version
```

## Installieren

Im Terminal, einmal pro Person:

```bash
claude plugin marketplace add DiegoPyLL/statfish
claude plugin install statfish@statfish
```

Ab Claude Code 2.1.275 reicht ein Befehl, der den Marketplace hinzufügt, falls er fehlt:

```bash
claude plugin install statfish --marketplace DiegoPyLL/statfish
```

Öffne danach eine neue Sitzung von Claude Code im Repository, das du analysieren willst. Wenn schon eine offen war, starte sie neu, damit sie das Plugin lädt.

Standardmäßig wird es für dich installiert, in all deinen Projekten. Mit `--scope project` ist es nur im aktuellen Repository aktiv.

## Prüfen, ob es geklappt hat

```bash
claude plugin details statfish
```

Es sollte vier Skills (`calibrar`, `patron`, `reproducir` und `simular`) und drei Agenten (`elicitador`, `explorador` und `revisor`) zeigen.

## Aktualisieren

```bash
claude plugin marketplace update statfish
claude plugin update statfish@statfish
```

Starte Claude Code neu, um die neue Version zu übernehmen. Deine Läufe ändern sich nicht: Jeder speichert in seinem Manifest die Engine-Version, mit der er berechnet wurde.

## Entfernen

```bash
claude plugin uninstall statfish@statfish
claude plugin marketplace remove statfish
```

Die Ordner `statfish/` in deinen Repositorys bleiben. Sie gehören dir, und du kannst sie löschen, wann du willst.

## Die Engine ohne Claude Code nutzen

Die Engine ist ein Python-Programm, das allein läuft. Damit lässt sich ein Lauf auf einem anderen Rechner oder in der Continuous Integration neu berechnen. Klone das Repository und ruf sie über ihren Pfad auf:

```bash
git clone https://github.com/DiegoPyLL/statfish
python3 statfish/plugins/statfish/bin/statfish --help
```

In Claude Code, mit aktivem Plugin, genügt es, `statfish` zu schreiben. Unter Windows nimm `python` statt `python3`.
