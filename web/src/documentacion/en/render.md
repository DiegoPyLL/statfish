# Screen rendering

Rendering is optional. It opens your product at the screen sizes that cover most people and measures which buttons are visible, which are covered and which sit below the fold. Without it, finding a button stays an assumption with a range.

During a run, Claude Code drives it. These are the commands, in case you want to do it yourself.

## Install Playwright

Statfish looks for Playwright in the repository you analyze, in its own cache and next to the plugin. If it does not find it, it stops and shows the exact command to install it in the cache, without touching your project. On macOS and Linux it is this one (on Windows, the cache is in `%LOCALAPPDATA%\statfish\render`):

```bash
npm install --prefix ~/.cache/statfish/render playwright
npx --prefix ~/.cache/statfish/render playwright install chromium
```

If you already have a Chromium, install only `playwright-core` and point to the browser with `--navegador`.

## Choose the sizes

```bash
statfish pantallas statfish/2026-12-03-agendar
```

```text
5 sizes cover 100.0% of the population (requested: 90.0%; breakpoints: 768)
    1366x768  escritorio, class ≥768: 24.1% of the users (the smallest)
   1920x1080  escritorio, class ≥768: 15.3% of the users (mass)
     360x640  movil (touch), class <768: 8.2% of the users (the smallest)
     360x800  movil (touch), class <768: 51.5% of the users (mass)
    768x1024  tablet (touch), class ≥768: 0.8% of the users (the smallest)
```

It writes `render/pantallas.json`, with the sizes, and `render/guion.json`, with what has to be opened.

## Review the script

Each screen has its route, the steps to reach it and the elements that matter, each one with its selector:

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

The steps are for screens that have no address of their own, such as an open menu. They can be `click`, `llenar`, `elegir`, `esperar` and `tecla`.

## Open and measure

With your product running on the same commit as the run:

```bash
node plugins/statfish/bin/statfish-render statfish/2026-12-03-agendar --url http://127.0.0.1:8000/
statfish visual statfish/2026-12-03-agendar
```

The first path is the plugin’s: in a clone of the repository, or in the folder where Claude Code installed it. A static site needs no server, because `--url` also accepts a folder, such as `file:///ruta/al/sitio/`.

Before measuring, the renderer waits for the page to stop changing, for up to 10 seconds. If a screen fails, it goes on with the others, and at the end it lists the ones that failed and exits with code 1.

`statfish visual` sums up the measurement of each element:

```text
inicio
  360x800 (movil): 7 interactive elements in sight; the page is 1529 px tall
    cta_cabecera             finds   0.0%  (first look 0.0%)  · not visible
    cta_portada              finds  74.2%  (first look 30.2%)
    cta_premium              finds  34.1%  (first look 7.2%)
```

- **Finds** is the probability that someone looking for that element comes across it.
- **First look** is the share of attention it takes on arrival, among everything that competes with it.

## Look at the images

Before using a figure, open `salida/visual/<pantalla>/<ancho>x<alto>.png`. It shows the screenshot with the attention on top and one box per element. Check that each box is where it belongs. If it does not match, fix the selector in the script and repeat.

## Measure a visual fix

To know whether a style change helps, add to the script the same route with another `id` and the CSS of the fix in `estilo`. The renderer applies it before measuring, without touching your code:

```json
{
  "id": "inicio_r4",
  "ruta": "/index.html",
  "pasos": [],
  "estilo": ".boton.secundario { background: #1d2433; color: #fff; }",
  "elementos": { "cta_premium": "#cta-premium" }
}
```
