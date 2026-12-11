// Lo que comparten el render (render.mjs) y el comprobador (comprobar.mjs): encontrar Playwright, abrir Chromium,
// esperar a que la página se aquiete y repetir los pasos de un guion.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

import { T, deCorrida, delSistema, usar } from './idiomas.mjs';

export const SIN_MOVIMIENTO = '*,*::before,*::after{animation:none!important;transition:none!important;' +
  'caret-color:transparent!important;scroll-behavior:auto!important}';

// Idioma, zona horaria y preferencias fijas: dos corridas del mismo commit ven lo mismo.
export const ENTORNO = { locale: 'es-CL', timezoneId: 'America/Santiago', reducedMotion: 'reduce', colorScheme: 'light' };

// Los mensajes van en el idioma de la corrida; sin ella (la ayuda, un error de argumentos), en el del sistema.
export function usarIdioma(corrida) {
  const contexto = corrida && path.join(corrida, 'contexto.toml');
  usar(contexto && fs.existsSync(contexto) ? deCorrida(fs.readFileSync(contexto, 'utf8')) : delSistema());
}

export function cacheStatfish() {
  if (process.env.STATFISH_CACHE) return path.join(process.env.STATFISH_CACHE, 'render');
  const base = process.platform === 'win32'
    ? path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'statfish')
    : path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), '.cache'), 'statfish');
  return path.join(base, 'render');
}

export async function cargarPlaywright(repo) {
  const bases = [];
  if (repo) bases.push(path.join(path.resolve(repo), 'package.json'));
  bases.push(path.join(cacheStatfish(), 'package.json'));
  bases.push(import.meta.url);
  for (const base of bases) {
    const req = createRequire(base);
    for (const nombre of ['playwright', 'playwright-core']) {
      let ruta;
      try {
        ruta = req.resolve(nombre);
      } catch {
        continue;
      }
      const mod = await import(pathToFileURL(ruta).href);
      const pw = mod.chromium ? mod : mod.default;
      if (pw && pw.chromium) return { pw, nombre, ruta };
    }
  }
  return null;
}

export function sinPlaywright(quien, repo) {
  const cache = cacheStatfish();
  return [
    T('{0}: no encuentro Playwright.', quien),
    T('  Busqué en {0} y junto al plugin.',
      [...(repo ? [path.resolve(repo)] : []), cache].map((x) => path.join(x, 'node_modules')).join(', ')),
    T('  Instalarlo es decisión del usuario. Con su permiso, en la caché de Statfish:'),
    `    npm install --prefix "${cache}" playwright-core`,
    T('  y usa un Chromium ya instalado con --navegador <ruta>, o instala el de Playwright con'),
    `    npm install --prefix "${cache}" playwright && npx --prefix "${cache}" playwright install chromium`,
  ].join('\n');
}

export async function abrirChromium(quien, { pw, nombre }, navegador, args = []) {
  try {
    return await pw.chromium.launch({ headless: true, executablePath: navegador || undefined,
      args: ['--disable-gpu', '--font-render-hinting=none', ...args] });
  } catch (e) {
    console.error(`${T('{0}: no pude abrir Chromium con {1}: {2}', quien, nombre, e.message.split('\n')[0])}\n` +
      T('  Indica uno ya instalado con --navegador <ruta al ejecutable>.'));
    return null;
  }
}

export function leerJSON(ruta, quien) {
  if (!fs.existsSync(ruta)) throw new Error(T('falta {0}: {1}', quien, ruta));
  return JSON.parse(fs.readFileSync(ruta, 'utf8'));
}

// Las rutas del guion cuelgan de la base, también con file:// (un sitio estático se abre sin servidor).
export function enlace(base, ruta) {
  return new URL(String(ruta).replace(/^\/+/, ''), base.endsWith('/') ? base : `${base}/`).href;
}

// Cuenta los pedidos en curso de una página, para saber cuándo dejó de cargar.
export function contarPedidos(page) {
  const vivos = new Set();
  page.on('request', (r) => vivos.add(r));
  page.on('requestfinished', (r) => vivos.delete(r));
  page.on('requestfailed', (r) => vivos.delete(r));
  return () => vivos.size;
}

// Espera a que la página se aquiete: `quieto` ms sin cambios en el DOM y sin pedidos en curso. Con `tope`, una página
// que nunca se calla (un sondeo, una animación, un socket) no deja el render colgado: devuelve false y sigue.
export async function aquietar(page, enCurso, { quieto = 500, tope = 10000 } = {}) {
  const fin = Date.now() + tope;
  let desde = Date.now();
  while (Date.now() < fin) {
    let sinCambios = 0;
    try {
      sinCambios = await page.evaluate(() => {
        if (!window.__statfish) {
          window.__statfish = { cambio: performance.now() };
          new MutationObserver(() => { window.__statfish.cambio = performance.now(); })
            .observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
        }
        return performance.now() - window.__statfish.cambio;
      });
    } catch {
      sinCambios = 0; // la página está navegando
    }
    if (enCurso() > 0) desde = Date.now();
    if (sinCambios >= quieto && Date.now() - desde >= quieto) return true;
    await new Promise((r) => setTimeout(r, 50));
  }
  return false;
}

// Los pasos de un guion, solo con acciones de usuario: cada una exige que el elemento se vea y se pueda usar.
export async function paso(page, p, opciones = {}) {
  if (p.accion === 'click') await page.click(p.selector, opciones);
  else if (p.accion === 'llenar') await page.fill(p.selector, String(p.valor ?? ''), opciones);
  else if (p.accion === 'elegir') await page.selectOption(p.selector, String(p.valor ?? ''), opciones);
  else if (p.accion === 'tecla') await page.keyboard.press(String(p.valor));
  else if (p.accion === 'esperar') await page.waitForSelector(p.selector, { state: 'visible', ...opciones });
  else throw new Error(T('paso con accion desconocida: {0}', p.accion));
}
