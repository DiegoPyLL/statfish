# Render de pantallas

El render es opcional. Abre tu producto en los tamaños de pantalla que cubren a la mayoría y mide qué botones se ven, cuáles se tapan y cuáles quedan bajo el pliegue. Sin él, encontrar un botón queda como un supuesto con rango.

Durante una corrida lo conduce Claude Code. Estas son las órdenes, por si quieres hacerlo tú.

## Instalar Playwright

Statfish busca Playwright en el repositorio que analizas, en su propia caché y junto al plugin. Si no lo encuentra, se detiene y muestra la orden exacta para instalarlo en la caché, sin tocar tu proyecto. En macOS y Linux es esta (en Windows, la caché está en `%LOCALAPPDATA%\statfish\render`):

```bash
npm install --prefix ~/.cache/statfish/render playwright
npx --prefix ~/.cache/statfish/render playwright install chromium
```

Si ya tienes un Chromium, instala solo `playwright-core` e indica el navegador con `--navegador`.

## Elegir los tamaños

```bash
statfish pantallas statfish/2026-12-03-agendar
```

```text
5 tamaños cubren 100,0 % de la población (pedido: 90,0 %; breakpoints: 768)
    1366x768  escritorio, clase ≥768: 24,1 % de los usuarios (el más chico)
   1920x1080  escritorio, clase ≥768: 15,3 % de los usuarios (masa)
     360x640  movil (táctil), clase <768: 8,2 % de los usuarios (el más chico)
     360x800  movil (táctil), clase <768: 51,5 % de los usuarios (masa)
    768x1024  tablet (táctil), clase ≥768: 0,8 % de los usuarios (el más chico)
```

Escribe `render/pantallas.json`, con los tamaños, y `render/guion.json`, con lo que hay que abrir.

## Revisar el guion

Cada pantalla lleva su ruta, los pasos para llegar a ella y los elementos que importan, cada uno con su selector:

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

Los pasos sirven para pantallas que no tienen una dirección propia, como un menú abierto. Pueden ser `click`, `llenar`, `elegir`, `esperar` y `tecla`.

## Abrir y medir

Con tu producto corriendo en el mismo commit de la corrida:

```bash
node plugins/statfish/bin/statfish-render statfish/2026-12-03-agendar --url http://127.0.0.1:8000/
statfish visual statfish/2026-12-03-agendar
```

La primera ruta es la del plugin: en un clon del repositorio, o en la carpeta donde lo instaló Claude Code. Un sitio estático no necesita servidor, porque `--url` también acepta una carpeta, como `file:///ruta/al/sitio/`.

Antes de medir, el render espera a que la página deje de cambiar, hasta 10 segundos. Si una pantalla falla, sigue con las demás, y al final lista las que fallaron y sale con código 1.

`statfish visual` resume la medida de cada elemento:

```text
inicio
  360x800 (movil): 7 elementos interactivos a la vista; la página mide 1529 px de alto
    cta_cabecera             encuentra   0,0 %  (primera mirada 0,0 %)  · no se ve
    cta_portada              encuentra  74,2 %  (primera mirada 30,2 %)
    cta_premium              encuentra  34,1 %  (primera mirada 7,2 %)
```

- **Encuentra** es la probabilidad de que alguien que busca ese elemento dé con él.
- **Primera mirada** es la parte de la atención que se lleva al llegar, entre todo lo que compite con él.

## Mirar las imágenes

Antes de usar una cifra, abre `salida/visual/<pantalla>/<ancho>x<alto>.png`. Muestra la captura con la atención encima y un recuadro por elemento. Comprueba que cada recuadro esté donde corresponde. Si no calza, corrige el selector en el guion y repite.

## Medir un arreglo visual

Para saber si un cambio de estilo ayuda, agrega al guion la misma ruta con otro `id` y el CSS del arreglo en `estilo`. El render lo aplica antes de medir, sin tocar tu código:

```json
{
  "id": "inicio_r4",
  "ruta": "/index.html",
  "pasos": [],
  "estilo": ".boton.secundario { background: #1d2433; color: #fff; }",
  "elementos": { "cta_premium": "#cta-premium" }
}
```
