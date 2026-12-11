# Rendering der Bildschirme

Das Rendering ist optional. Es öffnet dein Produkt in den Bildschirmgrößen, die die meisten abdecken, und misst, welche Buttons sichtbar sind, welche verdeckt und welche unterhalb des sichtbaren Bereichs liegen. Ohne Rendering bleibt das Finden eines Buttons eine Annahme mit Bereich.

Während eines Laufs steuert es Claude Code. Das sind die Befehle, falls du es selbst machen willst.

## Playwright installieren

Statfish sucht Playwright im analysierten Repository, im eigenen Cache und neben dem Plugin. Findet es nichts, hält es an und zeigt den genauen Befehl, um es im Cache zu installieren, ohne dein Projekt anzufassen. Unter macOS und Linux ist es dieser (unter Windows liegt der Cache in `%LOCALAPPDATA%\statfish\render`):

```bash
npm install --prefix ~/.cache/statfish/render playwright
npx --prefix ~/.cache/statfish/render playwright install chromium
```

Wenn du schon ein Chromium hast, installiere nur `playwright-core` und gib den Browser mit `--navegador` an.

## Die Größen wählen

```bash
statfish pantallas statfish/2026-12-03-agendar
```

```text
5 Größen decken 100,0 % der Population ab (verlangt: 90,0 %; Breakpoints: 768)
    1366x768  escritorio, Klasse ≥768: 24,1 % der Nutzer (das kleinste)
   1920x1080  escritorio, Klasse ≥768: 15,3 % der Nutzer (Masse)
     360x640  movil (Touch), Klasse <768: 8,2 % der Nutzer (das kleinste)
     360x800  movil (Touch), Klasse <768: 51,5 % der Nutzer (Masse)
    768x1024  tablet (Touch), Klasse ≥768: 0,8 % der Nutzer (das kleinste)
```

Es schreibt `render/pantallas.json` mit den Größen und `render/guion.json` mit dem, was geöffnet werden muss.

## Das Skript prüfen

Jeder Bildschirm hat seine Route, die Schritte, um ihn zu erreichen, und die wichtigen Elemente, jedes mit seinem Selektor:

```json
{
  "formato": 1,
  "pantallas": [
    {
      "id": "inicio",
      "ruta": "/index.html",
      "pasos": [],
      "elementos": {
        "cta_portada": "#cta-agendar-portada",
        "cta_premium": "#cta-premium"
      }
    }
  ]
}
```

Die Schritte sind für Bildschirme ohne eigene Adresse da, etwa ein geöffnetes Menü. Sie können `click`, `llenar`, `elegir`, `esperar` und `tecla` sein.

## Öffnen und messen

Mit deinem Produkt, das auf demselben Commit wie der Lauf läuft:

```bash
node plugins/statfish/bin/statfish-render statfish/2026-12-03-agendar --url http://127.0.0.1:8000/
statfish visual statfish/2026-12-03-agendar
```

Der erste Pfad ist der des Plugins: in einem Klon des Repositorys oder in dem Ordner, in den Claude Code es installiert hat. Eine statische Website braucht keinen Server, denn `--url` nimmt auch einen Ordner an, etwa `file:///ruta/al/sitio/`.

Vor dem Messen wartet das Rendering, bis sich die Seite nicht mehr ändert, bis zu 10 Sekunden. Scheitert ein Bildschirm, macht es mit den anderen weiter, listet am Ende die gescheiterten auf und endet mit Code 1.

`statfish visual` fasst die Messung jedes Elements zusammen:

```text
inicio
  360x800 (movil): 7 sichtbare interaktive Elemente; die Seite ist 1529 px hoch
    cta_cabecera             findet   0,0 %  (erster Blick 0,0 %)  · nicht sichtbar
    cta_portada              findet  74,2 %  (erster Blick 30,2 %)
    cta_premium              findet  34,1 %  (erster Blick 7,2 %)
```

- **Findet** ist die Wahrscheinlichkeit, dass jemand, der dieses Element sucht, darauf stößt.
- **Erster Blick** ist der Anteil der Aufmerksamkeit, den es beim Ankommen bekommt, unter allem, was mit ihm konkurriert.

## Die Bilder ansehen

Bevor du eine Zahl verwendest, öffne `salida/visual/<pantalla>/<ancho>x<alto>.png`. Es zeigt den Screenshot mit der Aufmerksamkeit darüber und einem Rahmen pro Element. Prüfe, dass jeder Rahmen an der richtigen Stelle sitzt. Wenn nicht, korrigiere den Selektor im Skript und wiederhole.

## Eine visuelle Korrektur messen

Um zu wissen, ob eine Stiländerung hilft, füge dem Skript dieselbe Route mit einer anderen `id` und dem CSS der Korrektur in `estilo` hinzu. Das Rendering wendet es vor dem Messen an, ohne deinen Code anzufassen:

```json
{
  "id": "inicio_r4",
  "ruta": "/index.html",
  "pasos": [],
  "estilo": ".boton.secundario { background: #1d2433; color: #fff; }",
  "elementos": { "cta_premium": "#cta-premium" }
}
```
