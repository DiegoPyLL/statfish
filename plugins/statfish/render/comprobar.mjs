// Comprobador de Statfish: corre en un navegador la fricción de cada regla y dice si ocurre. Sin LLM: un guion fijo.
//
//   bin/statfish-comprobar <corrida> (--sitio <carpeta> | --url http://127.0.0.1:8000/) [--regla <id>] [--veces N]
//                          [--guion <archivo>] [--salida <archivo>] [--repo <repo>] [--navegador <chrome>]
//
// Lee <corrida>/comprobacion/guion.json y escribe <corrida>/comprobacion/resultados.json. Por cada regla corre dos
// brazos, `--veces` veces cada uno (3 si no se indica) y siempre en un contexto nuevo: el flujo normal y el mismo
// flujo con la condición que lo rompería. Ver motor/statfish/comprobacion.py.
//
//   normal llega siempre, con la condición nunca  → comprobada
//   los dos llegan siempre                        → no_ocurre
//   normal no llega nunca                         → no_comprobable (el guion no sirve, no se concluye nada)
//   cualquier mezcla                              → inestable
//
// Nada sale de la máquina. Solo acepta localhost, file:// o una carpeta que él mismo sirve en 127.0.0.1 (--sitio).
// Bloquea todo pedido a otro sitio y todo envío (POST, PUT, …) que el guion no simule, también a localhost: un
// servidor local puede mandar correos o escribir en una base real. Además, Chromium corre sin resolver otros nombres,
// así que ni una redirección sale.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

import { ENTORNO, abrirChromium, aquietar, cargarPlaywright, contarPedidos, enlace, paso, sinPlaywright, usarIdioma }
  from './comun.mjs';
import { T } from './idiomas.mjs';

const FORMATO = 1;
const VECES = 3;
const PLAZO = 4000;            // ms que espera el resultado después del último paso
const PLAZO_PASO = 3000;       // ms que espera que se pueda hacer un paso
const VENTANA = '1366x768';
const ACCIONES = ['click', 'llenar', 'elegir', 'tecla', 'esperar'];
const CONDICIONES = ['entrada', 'sin_js', 'bloqueado', 'respuesta', 'lenta', 'api_ausente', 'ventana', 'camino'];
const API = /^[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)*$/;
const LOCALES = /^(localhost|127\.0\.0\.1|\[::1\]|[\w-]+\.localhost)$/;
const SIN_RED = '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE *.localhost, EXCLUDE 127.0.0.1, ' +
  'EXCLUDE [::1]';

function opciones(argv) {
  const o = { corrida: null, url: null, sitio: null, regla: [], veces: VECES, guion: null, salida: null, repo: null,
    navegador: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const sig = () => {
      if (i + 1 >= argv.length) throw new Error(T('falta el valor de {0}', a));
      return argv[++i];
    };
    if (a === '--sitio') o.sitio = sig();
    else if (a === '--url') o.url = sig();
    else if (a === '--regla') o.regla.push(sig());
    else if (a === '--veces') o.veces = Number(sig());
    else if (a === '--guion') o.guion = sig();
    else if (a === '--salida') o.salida = sig();
    else if (a === '--repo') o.repo = sig();
    else if (a === '--navegador') o.navegador = sig();
    else if (a === '-h' || a === '--help') o.ayuda = true;
    else if (a.startsWith('--')) throw new Error(T('opción desconocida {0}', a));
    else if (!o.corrida) o.corrida = a;
    else throw new Error(T('argumento de más: {0}', a));
  }
  if (!Number.isInteger(o.veces) || o.veces < 1) throw new Error(T('--veces es un entero desde 1'));
  return o;
}

const ayuda = () => T(`uso: statfish-comprobar <corrida> (--sitio <carpeta> | --url <servidor local>) [--regla <id>] [--veces N]
                         [--guion <archivo>] [--salida <archivo>] [--repo <repo>] [--navegador <ruta>]

Corre cada regla de <corrida>/comprobacion/guion.json con su flujo normal y con la condición que lo rompería, y escribe
<corrida>/comprobacion/resultados.json. --sitio sirve una carpeta estática en 127.0.0.1; --url usa un servidor local ya
levantado. Nunca sale de la máquina: los pedidos externos y los envíos que el guion no simula se bloquean.`);

// ---------------------------------------------------------------------------------------------------------------------
// El guion
// ---------------------------------------------------------------------------------------------------------------------
export function revisarGuion(guion) {
  const errores = [];
  if (!guion || guion.formato !== FORMATO) return [T('se espera formato {0}', FORMATO)];
  const revisarPasos = (donde, lista) => (lista || []).forEach((p, i) => {
    if (!ACCIONES.includes(p.accion)) errores.push(T('{0}, paso {1}: accion debe ser {2}', donde, i + 1, ACCIONES.join(', ')));
    else if (p.accion !== 'tecla' && !p.selector) errores.push(T('{0}, paso {1}: falta el selector', donde, i + 1));
  });
  const revisarMeta = (donde, x) => {
    if (!x || !['ver', 'texto', 'ruta', 'abre'].some((k) => typeof x[k] === 'string' && x[k])) {
      errores.push(T('{0}: di qué ve el usuario, con ver, texto, ruta o abre', donde));
    }
  };
  for (const [id, r] of Object.entries(guion.reglas || {})) {
    if (r.no_comprobable) continue;
    if (!r.ruta) errores.push(T('{0}: falta la ruta', id));
    if (r.ventana && !/^\d{2,5}x\d{2,5}$/.test(r.ventana)) errores.push(T('{0}: ventana es ANCHOxALTO', id));
    revisarPasos(id, r.pasos);
    revisarMeta(`${id}, exito`, r.exito);
    for (const s of r.simular || []) if (!s.url) errores.push(T('{0}, simular: falta la url', id));
    const c = r.condicion || {};
    if (!CONDICIONES.includes(c.tipo)) {
      errores.push(T('{0}: condicion.tipo debe ser {1}', id, CONDICIONES.join(', ')));
      continue;
    }
    if (c.salida) revisarMeta(`${id}, salida`, c.salida);
    if (['bloqueado', 'respuesta', 'lenta'].includes(c.tipo) && !c.url) errores.push(T('{0}: la condición necesita url', id));
    if (c.tipo === 'lenta' && !(c.ms > 0)) errores.push(T('{0}: la condición lenta necesita ms', id));
    if (c.tipo === 'respuesta') {
      if (!(c.estado >= 200 && c.estado < 600)) errores.push(T('{0}: la condición necesita un estado HTTP', id));
      // Con un 500 el éxito no llega nunca, esté bien o mal resuelto: sin `salida` la comprobación no diría nada.
      else if (c.estado >= 400 && !c.salida) {
        errores.push(T('{0}: con un {1} el flujo no puede terminar bien. Agrega salida: lo que debería ver el usuario ' +
          'si el producto maneja el error (un aviso, otra vía)', id, c.estado));
      }
    }
    if (c.tipo === 'api_ausente' && !API.test(c.api || '')) errores.push(T('{0}: api es un nombre como navigator.clipboard', id));
    if (c.tipo === 'ventana' && !/^\d{2,5}x\d{2,5}$/.test(c.ventana || '')) errores.push(T('{0}: ventana es ANCHOxALTO', id));
    if (c.tipo === 'camino') {
      if (!c.ruta && !c.pasos) errores.push(T('{0}: el camino necesita ruta, pasos o los dos', id));
      revisarPasos(`${id}, camino`, c.pasos);
    }
    if (c.tipo === 'entrada') {
      const llenados = new Set((r.pasos || []).filter((p) => p.accion === 'llenar').map((p) => p.selector));
      const claves = Object.keys(c.valores || {});
      if (!claves.length) errores.push(T('{0}: la entrada necesita valores { selector: texto }', id));
      for (const k of claves) if (!llenados.has(k)) errores.push(T('{0}: la entrada cambia {1}, que ningún paso llena', id, k));
    }
  }
  return errores;
}

export function veredicto(normal, condicion) {
  const n = normal.filter(Boolean).length;
  const c = condicion.filter(Boolean).length;
  if (n === 0) return 'no_comprobable';
  if (n < normal.length || (c > 0 && c < condicion.length)) return 'inestable';
  return c === 0 ? 'comprobada' : 'no_ocurre';
}

// Un patrón de URL: con «/» adelante es una ruta del producto; si no, una URL completa. «*» vale por cualquier texto.
export function coincide(patron, url, base) {
  const re = new RegExp('^' + patron.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');
  if (!patron.startsWith('/')) return re.test(url.href);
  if (url.origin !== base.origin) return false;
  const raiz = base.pathname.replace(/\/[^/]*$/, '');
  const ruta = url.pathname.startsWith(raiz) ? url.pathname.slice(raiz.length) : url.pathname;
  return re.test(ruta) || re.test(ruta + url.search);
}

// ---------------------------------------------------------------------------------------------------------------------
// Un brazo: abrir, hacer los pasos y mirar si llegó
// ---------------------------------------------------------------------------------------------------------------------
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

function respuesta(x) {
  const cuerpo = x.cuerpo ?? '';
  return {
    status: x.estado ?? 200,
    contentType: x.tipo_contenido ?? (typeof cuerpo === 'string' ? 'text/html; charset=utf-8' : 'application/json'),
    headers: { 'access-control-allow-origin': '*' },
    body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo),
  };
}

async function cumple(contexto, base, meta, abiertas) {
  for (const page of contexto.pages()) {
    try {
      if (meta.ver) {
        const el = page.locator(meta.ver).filter(meta.texto ? { hasText: meta.texto } : {}).first();
        if (!(await el.isVisible())) continue;
      } else if (meta.texto && !(await page.getByText(meta.texto).first().isVisible())) continue;
      if (meta.ruta && !coincide(meta.ruta, new URL(page.url()), base)) continue;
      if (meta.abre && !abiertas.some((u) => coincide(meta.abre, u, base))) continue;
      return true;
    } catch {
      // la página navegó mientras se miraba: se mira de nuevo
    }
  }
  return false;
}

async function porQueNo(page, p) {
  const que = { click: T('hacer clic'), llenar: T('escribir'), elegir: T('elegir'), esperar: T('ver') }[p.accion] || p.accion;
  const el = page.locator(p.selector).first();
  let motivo = T('algo lo tapa o no responde');
  try {
    if (!(await el.count())) motivo = T('no está en la página');
    else if (!(await el.isVisible())) motivo = T('está, pero no se ve');
    else if (!(await el.isEnabled())) motivo = T('está desactivado');
  } catch { /* la página se cerró */ }
  return T('no se puede {0} en {1}: {2}', que, p.selector, motivo);
}

async function avisoVisible(page) {
  try {
    for (const el of await page.locator('[role=alert],[role=status],[aria-live]').all()) {
      const t = (await el.isVisible()) ? (await el.innerText()).replace(/\s+/g, ' ').trim() : '';
      if (t) return t.slice(0, 120);
    }
  } catch { /* la página se cerró */ }
  return '';
}

async function correrBrazo(navegador, base, r, condicion) {
  const c = condicion || {};
  const salida = r.condicion.salida;
  const ventana = c.tipo === 'ventana' ? c.ventana : r.ventana || VENTANA;
  const tactil = !!(c.tipo === 'ventana' ? c.tactil : r.tactil);
  const [ancho, alto] = ventana.split('x').map(Number);
  const contexto = await navegador.newContext({
    viewport: { width: ancho, height: alto }, deviceScaleFactor: 1, isMobile: tactil, hasTouch: tactil,
    javaScriptEnabled: c.tipo !== 'sin_js', serviceWorkers: 'block', ...ENTORNO,
  });
  const externos = new Set();
  const envios = new Set();
  const abiertas = [];
  const dialogos = [];
  try {
    await contexto.route('**/*', async (route) => {
      const req = route.request();
      const url = new URL(req.url());
      const metodo = req.method();
      const va = (x) => coincide(x.url, url, base) && (!x.metodo || x.metodo.toUpperCase() === metodo);
      if (req.isNavigationRequest()) abiertas.push(url);
      try {
        if (c.tipo === 'bloqueado' && va(c)) return await route.abort('blockedbyclient');
        if (c.tipo === 'lenta' && va(c)) await pausa(c.ms);
        if (c.tipo === 'respuesta' && va(c)) return await route.fulfill(respuesta(c));
        const s = (r.simular || []).find(va);
        if (s) return await route.fulfill(respuesta(s));
        const propio = ['data:', 'blob:', 'about:'].includes(url.protocol) ||
          (url.protocol === base.protocol && url.host === base.host);
        if (!propio) {
          externos.add(url.host || url.protocol);
          return await route.abort('blockedbyclient');
        }
        if (!['GET', 'HEAD'].includes(metodo)) {
          envios.add(`${metodo} ${url.pathname}`);
          return await route.abort('blockedbyclient');
        }
        return await route.continue();
      } catch {
        return undefined; // la página canceló el pedido mientras se respondía
      }
    });
    if (contexto.routeWebSocket) {
      await contexto.routeWebSocket((u) => u.host !== base.host, (ws) => {
        externos.add(new URL(ws.url()).host);
        ws.close();
      });
    }
    if (c.tipo === 'api_ausente') {
      await contexto.addInitScript((api) => {
        const partes = api.split('.');
        const ultima = partes.pop();
        const dueno = partes.reduce((o, k) => (o === window && k === 'window' ? o : o?.[k]), window);
        if (dueno) Object.defineProperty(dueno, ultima, { value: undefined, configurable: true });
      }, c.api);
    }
    const page = await contexto.newPage();
    page.on('dialog', (d) => {
      dialogos.push(d.message().slice(0, 120));
      d.dismiss().catch(() => {});
    });
    const enCurso = contarPedidos(page);
    let rota = '';
    page.on('response', (res) => {
      if (res.status() >= 400 && res.request().isNavigationRequest() && res.frame() === page.mainFrame()) {
        rota = T('llega a {0}, que responde {1}', new URL(res.url()).pathname, res.status());
      }
    });
    const ruta = c.tipo === 'camino' && c.ruta ? c.ruta : r.ruta;
    let pasos = c.tipo === 'camino' && c.pasos ? c.pasos : r.pasos || [];
    if (c.tipo === 'entrada') {
      pasos = pasos.map((p) => (p.accion === 'llenar' && p.selector in c.valores ? { ...p, valor: c.valores[p.selector] } : p));
    }
    let falla = '';
    try {
      const res = await page.goto(enlace(base.href, ruta), { waitUntil: 'load', timeout: 15000 });
      if (res && res.status() >= 400) falla = `${ruta} responde ${res.status()}`;
    } catch {
      falla = T('{0} no abre', ruta);
    }
    if (!falla && c.tipo !== 'sin_js') await aquietar(page, enCurso, { quieto: 300, tope: 5000 });
    // El aviso o la otra vía pueden aparecer en cualquier momento, también antes del primer paso.
    let conSalida = false;
    const llego = async () => {
      if (salida && !conSalida) conSalida = await cumple(contexto, base, salida, abiertas);
      return (condicion && conSalida) || cumple(contexto, base, r.exito, abiertas);
    };
    if (salida && !falla) await llego();
    for (const p of falla ? [] : pasos) {
      try {
        await paso(page, p, { timeout: r.plazo_paso_ms || PLAZO_PASO });
      } catch {
        falla = await porQueNo(page, p);
        break;
      }
      if (salida) await llego();
    }
    // Un paso que no se pudo dar no decide solo: si hay otra salida a la vista, el usuario la tiene.
    const fin = Date.now() + (falla ? 0 : r.plazo_ms || PLAZO);
    let ok = await llego();
    while (!ok && Date.now() < fin) {
      await pausa(100);
      ok = await llego();
    }
    let observado = '';
    if (!ok) {
      const aviso = dialogos[0] || (await avisoVisible(page));
      observado = (falla || rota || T('no llega, aunque hizo todos los pasos')) + (aviso ? T('. Ve «{0}»', aviso) : T('. No ve ningún aviso'));
    }
    return { ok, conSalida, observado, externos, envios };
  } finally {
    await contexto.close();
  }
}

async function comprobarRegla(navegador, base, r, veces) {
  if (r.no_comprobable) return { estado: 'no_comprobable', motivo: r.no_comprobable };
  const normal = [];
  const condicion = [];
  for (let i = 0; i < veces; i++) normal.push(await correrBrazo(navegador, base, r, null));
  // Si el flujo normal no llega nunca, el guion no sirve: correr la condición no diría nada.
  if (normal.some((x) => x.ok)) {
    for (let i = 0; i < veces; i++) condicion.push(await correrBrazo(navegador, base, r, r.condicion));
  }
  const estado = veredicto(normal.map((x) => x.ok), condicion.map((x) => x.ok));
  const unir = (campo, brazos = [...normal, ...condicion]) => [...new Set(brazos.flatMap((x) => [...x[campo]]))].sort();
  const envios = unir('envios');
  // Si con la condición el flujo pide algo que solo ahí quedó bloqueado, la falla puede ser del comprobador y no del
  // producto: no se concluye nada hasta que el guion lo simule.
  const propios = [...unir('envios', condicion.filter((x) => !x.ok)), ...unir('externos', condicion.filter((x) => !x.ok))]
    .filter((x) => !normal.some((n) => n.envios.has(x) || n.externos.has(x)));
  const dudas = [];
  if (propios.length) dudas.push(T('con la condición, el flujo pide {0}, que quedó bloqueado: simúlalo en el guion', propios.join(', ')));
  // Una salida que se ve siempre no es una respuesta a la condición: daría «no_ocurre» sin que el producto haga nada.
  if (normal.some((x) => x.ok && x.conSalida)) dudas.push(T('la salida ya se ve en el flujo normal: indica algo que solo aparezca con la condición'));
  if (estado !== 'no_comprobable' && dudas.length) {
    return { estado: 'no_comprobable', condicion: r.condicion.tipo, normal_llega: normal.filter((x) => x.ok).length,
      condicion_llega: condicion.filter((x) => x.ok).length, motivo: dudas.join('. ') };
  }
  const fallo = (estado === 'no_comprobable' ? normal : condicion).find((x) => !x.ok);
  return {
    estado,
    condicion: r.condicion.tipo,
    normal_llega: normal.filter((x) => x.ok).length,
    condicion_llega: condicion.filter((x) => x.ok).length,
    ...(estado === 'no_comprobable' ? { motivo: T('el flujo normal no llega: {0}', fallo.observado) +
      (envios.length ? T('. Envía {0} y el guion no lo simula', envios.join(', ')) : '') } : {}),
    ...(estado !== 'no_comprobable' && fallo ? { observado: fallo.observado } : {}),
    ...(envios.length ? { envios_bloqueados: envios } : {}),
    ...(unir('externos').length ? { externos_bloqueados: unir('externos') } : {}),
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Un servidor estático mínimo, solo en 127.0.0.1 y solo de lectura
// ---------------------------------------------------------------------------------------------------------------------
const MIME = { '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff' };

export function servir(carpeta) {
  const raiz = fs.realpathSync(carpeta);
  const servidor = http.createServer((req, res) => {
    const no = (estado) => {
      res.writeHead(estado, { 'content-type': 'text/plain; charset=utf-8' });
      res.end(`${estado}`);
    };
    if (!['GET', 'HEAD'].includes(req.method)) return no(405);
    try {
      let ruta = path.join(raiz, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (fs.existsSync(ruta) && fs.statSync(ruta).isDirectory()) ruta = path.join(ruta, 'index.html');
      if (!fs.existsSync(ruta)) return no(404);
      ruta = fs.realpathSync(ruta);
      if (ruta !== raiz && !ruta.startsWith(raiz + path.sep)) return no(403);
      res.writeHead(200, { 'content-type': MIME[path.extname(ruta).toLowerCase()] || 'application/octet-stream',
        'cache-control': 'no-store' });
      return res.end(req.method === 'HEAD' ? undefined : fs.readFileSync(ruta));
    } catch {
      return no(400);
    }
  });
  return new Promise((ok, mal) => {
    servidor.on('error', mal);
    servidor.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${servidor.address().port}/`,
      cerrar: () => new Promise((r) => { servidor.close(r); servidor.closeAllConnections?.(); }) }));
  });
}

export function baseLocal(texto) {
  let u;
  try {
    u = new URL(texto);
  } catch {
    return null;
  }
  if (u.protocol === 'file:') return u;
  return ['http:', 'https:'].includes(u.protocol) && LOCALES.test(u.hostname) ? u : null;
}

// ---------------------------------------------------------------------------------------------------------------------
export async function main(argv) {
  usarIdioma();
  let o;
  try {
    o = opciones(argv);
  } catch (e) {
    console.error(`statfish-comprobar: ${e.message}\n${ayuda()}`);
    return 1;
  }
  if (o.ayuda || !o.corrida) {
    console.log(ayuda());
    return o.ayuda ? 0 : 1;
  }
  if (!!o.url === !!o.sitio) {
    console.error(T('statfish-comprobar: indica --sitio <carpeta> o --url <servidor local>, uno de los dos'));
    return 1;
  }
  if (o.url && !baseLocal(o.url)) {
    console.error(T('statfish-comprobar: {0} no es local. Solo se comprueba contra localhost, file:// o --sitio, ' +
      'para no mandar formularios a un sitio real.', o.url));
    return 1;
  }
  const corrida = path.resolve(o.corrida);
  usarIdioma(corrida);
  const rutaGuion = o.guion ? path.resolve(o.guion) : path.join(corrida, 'comprobacion', 'guion.json');
  const rutaSalida = o.salida ? path.resolve(o.salida) : path.join(corrida, 'comprobacion', 'resultados.json');
  if (!fs.existsSync(rutaGuion)) {
    console.error(T('statfish-comprobar: falta el guion: {0}', rutaGuion));
    return 1;
  }
  const crudo = fs.readFileSync(rutaGuion);
  let guion;
  try {
    guion = JSON.parse(crudo.toString('utf8'));
  } catch (e) {
    console.error(T('statfish-comprobar: {0} no es JSON válido: {1}', rutaGuion, e.message));
    return 1;
  }
  const errores = revisarGuion(guion);
  for (const r of o.regla) if (!guion.reglas?.[r]) errores.push(T('--regla {0}: no está en el guion', r));
  if (errores.length) {
    console.error(T('statfish-comprobar: el guion tiene errores:\n{0}', errores.map((e) => `  ✗ ${e}`).join('\n')));
    return 1;
  }
  const cargado = await cargarPlaywright(o.repo);
  if (!cargado) {
    console.error(sinPlaywright('statfish-comprobar', o.repo));
    return 2;
  }
  const huella = createHash('sha256').update(crudo).digest('hex');
  const reglas = {};
  if (o.regla.length && fs.existsSync(rutaSalida)) {
    // Con --regla se conserva lo demás, pero solo si salió de este mismo guion.
    const previo = JSON.parse(fs.readFileSync(rutaSalida, 'utf8'));
    if (previo.guion === huella && previo.veces === o.veces) Object.assign(reglas, previo.reglas);
  }
  const servidor = o.sitio ? await servir(o.sitio) : null;
  const navegador = await abrirChromium('statfish-comprobar', cargado, o.navegador, [SIN_RED]);
  if (!navegador) {
    if (servidor) await servidor.cerrar();
    return 1;
  }
  try {
    const base = new URL(servidor ? servidor.url : o.url.endsWith('/') ? o.url : `${o.url}/`);
    for (const [id, r] of Object.entries(guion.reglas)) {
      if (o.regla.length && !o.regla.includes(id)) continue;
      const x = await comprobarRegla(navegador, base, r, o.veces);
      reglas[id] = x;
      const cuenta = x.normal_llega === undefined ? '' :
        T(' (normal {0}/{1}, con la condición {2}/{3})', x.normal_llega, o.veces, x.condicion_llega, o.veces);
      console.log(`${id}: ${x.estado}${cuenta}${x.observado || x.motivo ? ` · ${x.observado || x.motivo}` : ''}`);
    }
  } finally {
    await navegador.close();
    if (servidor) await servidor.cerrar();
  }
  const orden = Object.fromEntries(Object.keys(guion.reglas).filter((k) => reglas[k]).map((k) => [k, reglas[k]]));
  fs.mkdirSync(path.dirname(rutaSalida), { recursive: true });
  fs.writeFileSync(rutaSalida, JSON.stringify({ formato: FORMATO, guion: huella, veces: o.veces, reglas: orden }, null, 1) + '\n');
  const cuenta = {};
  for (const x of Object.values(orden)) cuenta[x.estado] = (cuenta[x.estado] || 0) + 1;
  console.log(T('listo: {0}. Siguiente: statfish validar {1}', Object.entries(cuenta).map(([k, v]) => `${v} ${k}`).join(', '), o.corrida));
  return 0;
}
