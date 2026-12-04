// Render de Statfish: abre cada pantalla del guion en cada tamaño de render/pantallas.json y guarda, por pantalla y
// tamaño, una captura y un JSON con la caja, la visibilidad, lo que tapa y el contraste de cada elemento interactivo.
//
//   bin/statfish-render <corrida> --url http://127.0.0.1:8000/ [--repo <repo>] [--navegador <chrome>]
//                       [--pantalla <id>] [--ventana <ancho>x<alto>]
//
// El motor de Statfish no corre este script: solo lee lo que deja en <corrida>/render/<pantalla>/<ancho>x<alto>.json
// (formato 1, ver motor/statfish/visual.py). Playwright se busca, en orden, en el repo analizado (--repo), en la
// caché de Statfish y junto al plugin. Si no está, el script lo dice y sale con 2: instalarlo es decisión del usuario.
//
// Una pantalla del guion puede traer `estilo`: CSS que se agrega antes de medir. Así se renderiza una variante con un
// arreglo (más contraste, un botón a la vista) y su P(encuentra) se mide en vez de suponerse.
//
// Para que dos renders del mismo commit den lo mismo: Chromium sin GPU, deviceScaleFactor 1, animaciones y
// transiciones apagadas, idioma y zona horaria fijos, esperar las fuentes, y cajas redondeadas a px enteros.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const FORMATO = 1;
const SIN_MOVIMIENTO = '*,*::before,*::after{animation:none!important;transition:none!important;' +
  'caret-color:transparent!important;scroll-behavior:auto!important}';

export function cacheStatfish() {
  if (process.env.STATFISH_CACHE) return path.join(process.env.STATFISH_CACHE, 'render');
  const base = process.platform === 'win32'
    ? path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'statfish')
    : path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), '.cache'), 'statfish');
  return path.join(base, 'render');
}

async function cargarPlaywright(repo) {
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

function opciones(argv) {
  const o = { corrida: null, url: null, repo: null, navegador: null, pantalla: null, ventana: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const sig = () => {
      if (i + 1 >= argv.length) throw new Error(`falta el valor de ${a}`);
      return argv[++i];
    };
    if (a === '--url') o.url = sig();
    else if (a === '--repo') o.repo = sig();
    else if (a === '--navegador') o.navegador = sig();
    else if (a === '--pantalla') o.pantalla = sig();
    else if (a === '--ventana') o.ventana = sig();
    else if (a === '-h' || a === '--help') o.ayuda = true;
    else if (a.startsWith('--')) throw new Error(`opción desconocida ${a}`);
    else if (!o.corrida) o.corrida = a;
    else throw new Error(`argumento de más: ${a}`);
  }
  return o;
}

const AYUDA = `uso: statfish-render <corrida> --url <servidor> [--repo <repo>] [--navegador <ruta>]
                      [--pantalla <id>] [--ventana <ancho>x<alto>]

Lee <corrida>/render/guion.json y <corrida>/render/pantallas.json (statfish pantallas) y escribe
<corrida>/render/<pantalla>/<ancho>x<alto>.png y .json. --url es la raíz del producto ya levantado (http://…)
o, para un sitio estático, su carpeta (file:///…/sitio/): las rutas del guion se resuelven desde ahí.`;

function leerJSON(ruta, quien) {
  if (!fs.existsSync(ruta)) throw new Error(`falta ${quien}: ${ruta}`);
  return JSON.parse(fs.readFileSync(ruta, 'utf8'));
}

// Corre dentro de la página: mide cada elemento interactivo y los del guion. Devuelve datos planos.
function medir(nombres) {
  const INTERACTIVOS = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],' +
    '[role=tab],[role=menuitem],[role=checkbox],[role=radio],[role=switch],[onclick],[tabindex]:not([tabindex="-1"])';
  const W = window.innerWidth;
  const H = window.innerHeight;
  const raiz = document.documentElement;
  const paginaAncho = Math.max(raiz.scrollWidth, W);
  const paginaAlto = Math.max(raiz.scrollHeight, document.body ? document.body.scrollHeight : 0, H);

  const color = (texto) => {
    const m = /rgba?\(([^)]+)\)/.exec(texto || '');
    if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  };
  const fondo = (el) => {
    const capas = [];
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const c = color(getComputedStyle(n).backgroundColor);
      if (c && c[3] > 0) {
        capas.push(c);
        if (c[3] >= 1) break;
      }
    }
    let r = [255, 255, 255];
    for (let i = capas.length - 1; i >= 0; i--) {
      const [cr, cg, cb, a] = capas[i];
      r = [cr * a + r[0] * (1 - a), cg * a + r[1] * (1 - a), cb * a + r[2] * (1 - a)];
    }
    return r;
  };
  const luminancia = ([r, g, b]) => {
    const f = (v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const razon = (a, b) => {
    const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  };
  const sobre = ([r, g, b, a], base) => [r * a + base[0] * (1 - a), g * a + base[1] * (1 - a), b * a + base[2] * (1 - a)];
  const texto = (el) => ((el.innerText || el.value || el.getAttribute('aria-label') || el.title || el.alt || '') + '')
    .replace(/\s+/g, ' ').trim().slice(0, 80);
  const contraste = (el) => {
    const cs = getComputedStyle(el);
    const base = fondo(el);
    const candidatos = [];
    const tc = color(cs.color);
    if (tc && texto(el)) candidatos.push(razon(sobre(tc, base), base));
    const propio = color(cs.backgroundColor);
    if (propio && propio[3] > 0 && el.parentElement) candidatos.push(razon(base, fondo(el.parentElement)));
    return candidatos.length ? Math.round(Math.max(...candidatos) * 100) / 100 : null;
  };
  const rolImplicito = (el) => {
    const t = el.tagName.toLowerCase();
    if (el.getAttribute('role')) return el.getAttribute('role');
    if (t === 'a') return 'link';
    if (t === 'button' || t === 'summary') return 'button';
    if (t === 'select') return 'combobox';
    if (t === 'textarea') return 'textbox';
    if (t === 'input') return ['button', 'submit', 'reset'].includes(el.type) ? 'button' : (el.type || 'textbox');
    return null;
  };
  const corto = (el) => el.id ? `#${el.id}` : el.tagName.toLowerCase() + (el.classList[0] ? `.${el.classList[0]}` : '');

  const nombrados = new Map();
  const faltan = [];
  for (const [id, sel] of Object.entries(nombres)) {
    let el = null;
    try {
      el = document.querySelector(sel);
    } catch {
      el = null;
    }
    if (el && !nombrados.has(el)) nombrados.set(el, { id, sel });
    else if (!el) faltan.push({ id, sel });
  }
  const conjunto = new Set(document.querySelectorAll(INTERACTIVOS));
  for (const el of nombrados.keys()) conjunto.add(el);
  const orden = Array.from(conjunto).sort((a, b) =>
    a === b ? 0 : (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

  // Las cajas de un elemento: una por línea si es un enlace que se parte en dos (getClientRects), o una sola.
  const partes = (el) => {
    const rs = Array.from(el.getClientRects()).filter((r) => r.width > 0 && r.height > 0);
    return rs.length ? rs : [el.getBoundingClientRect()];
  };
  const salida = [];
  for (const el of orden) {
    const r0 = el.getBoundingClientRect();
    const caja = [r0.left + window.scrollX, r0.top + window.scrollY, r0.width, r0.height].map((x) => Math.round(x));
    const trozos = partes(el).map((r) => [r.left + window.scrollX, r.top + window.scrollY, r.width, r.height]
      .map((x) => Math.round(x)));
    const cs = getComputedStyle(el);
    let visible = r0.width > 0 && r0.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
    if (visible && el.checkVisibility) visible = el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    if (visible && (caja[0] + caja[2] <= 0 || caja[0] >= paginaAncho || caja[1] + caja[3] <= 0)) visible = false;
    let tapado = false;
    if (visible) {
      // Tapado si ninguna de sus líneas asoma: el centro de la caja de un enlace partido cae en el texto de al lado.
      window.scrollTo(0, Math.max(0, caja[1] + caja[3] / 2 - H / 2));
      tapado = !partes(el).some((r) => {
        const cx = Math.min(W - 1, Math.max(0, r.left + r.width / 2));
        const cy = Math.min(H - 1, Math.max(0, r.top + r.height / 2));
        const encima = document.elementFromPoint(cx, cy);
        return encima && (encima === el || el.contains(encima));
      });
    }
    const n = nombrados.get(el);
    salida.push({
      id: n ? n.id : null,
      selector: n ? n.sel : corto(el),
      etiqueta: el.tagName.toLowerCase(),
      rol: rolImplicito(el),
      texto: texto(el),
      caja,
      ...(trozos.length > 1 ? { fragmentos: trozos } : {}),
      visible,
      tapado,
      contraste: visible ? contraste(el) : null,
    });
  }
  window.scrollTo(0, 0);
  for (const f of faltan) {
    salida.push({ id: f.id, selector: f.sel, encontrado: false, caja: null, visible: false, tapado: false,
      contraste: null });
  }
  return { pagina: { ancho: Math.round(paginaAncho), alto: Math.round(paginaAlto) }, elementos: salida };
}

async function pasos(page, lista) {
  for (const p of lista || []) {
    if (p.accion === 'click') await page.click(p.selector);
    else if (p.accion === 'llenar') await page.fill(p.selector, String(p.valor ?? ''));
    else if (p.accion === 'tecla') await page.keyboard.press(String(p.valor));
    else if (p.accion === 'esperar') await page.waitForSelector(p.selector, { state: 'visible' });
    else throw new Error(`paso con accion desconocida: ${p.accion}`);
  }
}

export async function main(argv) {
  let o;
  try {
    o = opciones(argv);
  } catch (e) {
    console.error(`statfish-render: ${e.message}\n${AYUDA}`);
    return 1;
  }
  if (o.ayuda || !o.corrida) {
    console.log(AYUDA);
    return o.ayuda ? 0 : 1;
  }
  if (!o.url) {
    console.error('statfish-render: falta --url (la raíz del producto levantado, por ejemplo http://127.0.0.1:8000/)');
    return 1;
  }
  const corrida = path.resolve(o.corrida);
  const guion = leerJSON(path.join(corrida, 'render', 'guion.json'), 'el guion (lo escribe statfish pantallas)');
  const tamanos = leerJSON(path.join(corrida, 'render', 'pantallas.json'), 'los tamaños (statfish pantallas)');
  if (guion.formato !== FORMATO || tamanos.formato !== FORMATO) {
    console.error(`statfish-render: guion.json y pantallas.json deben tener formato ${FORMATO}`);
    return 1;
  }
  const cargado = await cargarPlaywright(o.repo);
  if (!cargado) {
    const cache = cacheStatfish();
    console.error([
      'statfish-render: no encuentro Playwright.',
      `  Busqué en ${o.repo ? path.join(path.resolve(o.repo), 'node_modules') + ', ' : ''}` +
        `${path.join(cache, 'node_modules')} y junto al plugin.`,
      '  Instalarlo es decisión del usuario. Con su permiso, en la caché de Statfish:',
      `    npm install --prefix "${cache}" playwright-core`,
      '  y usa un Chromium ya instalado con --navegador <ruta>, o instala el de Playwright con',
      `    npm install --prefix "${cache}" playwright && npx --prefix "${cache}" playwright install chromium`,
    ].join('\n'));
    return 2;
  }
  const { pw, nombre } = cargado;
  let navegador;
  try {
    navegador = await pw.chromium.launch({ headless: true, executablePath: o.navegador || undefined,
      args: ['--disable-gpu', '--font-render-hinting=none'] });
  } catch (e) {
    console.error(`statfish-render: no pude abrir Chromium con ${nombre}: ${e.message.split('\n')[0]}\n` +
      '  Indica uno ya instalado con --navegador <ruta al ejecutable>.');
    return 1;
  }
  let escritos = 0;
  try {
    for (const t of tamanos.tamanos) {
      if (o.ventana && o.ventana !== t.ventana) continue;
      const contexto = await navegador.newContext({
        viewport: { width: t.ancho, height: t.alto }, deviceScaleFactor: 1, isMobile: !!t.tactil, hasTouch: !!t.tactil,
        locale: 'es-CL', timezoneId: 'America/Santiago', reducedMotion: 'reduce', colorScheme: 'light',
      });
      for (const p of guion.pantallas) {
        if (o.pantalla && o.pantalla !== p.id) continue;
        const page = await contexto.newPage();
        // Las rutas del guion cuelgan de --url, también con file:// (un sitio estático se renderiza sin servidor).
        const url = new URL(String(p.ruta).replace(/^\/+/, ''), o.url.endsWith('/') ? o.url : `${o.url}/`).href;
        await page.goto(url, { waitUntil: 'networkidle' });
        await page.addStyleTag({ content: SIN_MOVIMIENTO });
        if (p.estilo) await page.addStyleTag({ content: String(p.estilo) });
        await pasos(page, p.pasos);
        await page.evaluate(async () => {
          if (document.fonts) await document.fonts.ready;
          return true;
        });
        const m = await page.evaluate(medir, p.elementos || {});
        const dir = path.join(corrida, 'render', p.id);
        fs.mkdirSync(dir, { recursive: true });
        await page.screenshot({ path: path.join(dir, `${t.ventana}.png`), fullPage: true, animations: 'disabled',
          caret: 'hide' });
        const datos = {
          formato: FORMATO,
          pantalla: p.id,
          url,
          ventana: { ancho: t.ancho, alto: t.alto, dispositivo: t.dispositivo, tactil: !!t.tactil },
          ...(p.estilo ? { estilo: String(p.estilo) } : {}),
          pagina: m.pagina,
          captura: `${t.ventana}.png`,
          elementos: m.elementos,
        };
        fs.writeFileSync(path.join(dir, `${t.ventana}.json`), JSON.stringify(datos, null, 1) + '\n');
        const guionados = m.elementos.filter((e) => e.id);
        const faltan = guionados.filter((e) => e.encontrado === false).length;
        console.log(`render/${p.id}/${t.ventana}.json: ${m.elementos.length} elementos, ${guionados.length} del ` +
          `guion${faltan ? ` (${faltan} sin encontrar)` : ''}`);
        escritos++;
        await page.close();
      }
      await contexto.close();
    }
  } finally {
    await navegador.close();
  }
  console.log(`listo: ${escritos} renders con ${nombre}. Siguiente: statfish visual ${o.corrida}`);
  return 0;
}
