// Los mensajes de los programas de Node, en el idioma de la corrida. Es lo mismo que motor/statfish/idiomas.py, con los
// mismos catálogos (datos/idiomas/<código>.json): la frase en español es la clave, y sin traducción sale en español.

import fs from 'node:fs';

const CARPETA = new URL('../datos/idiomas/', import.meta.url);
const IDIOMAS = ['es', 'en', 'pt', 'fr', 'de', 'zh', 'ja'];
let catalogo = {};

export function usar(codigo) {
  catalogo = codigo === 'es' ? {} : JSON.parse(fs.readFileSync(new URL(`${codigo}.json`, CARPETA), 'utf8'));
}

export function T(frase, ...valores) {
  const texto = catalogo[frase] ?? frase;
  return valores.length ? texto.replace(/\{(\d+)\}/g, (_, i) => valores[i]) : texto;
}

// El idioma de una corrida: `idioma` en la sección [corrida] de su contexto.toml. También hay uno en [stack], el del
// producto, que no es este.
export function deCorrida(contexto) {
  const seccion = /^\[corrida\]$([\s\S]*?)(?=^\[|(?![\s\S]))/m.exec(contexto)?.[1] ?? '';
  const codigo = /^idioma = "(\w+)"/m.exec(seccion)?.[1];
  return IDIOMAS.includes(codigo) ? codigo : 'es';
}

// Sin corrida, el del sistema, como idiomas.del_sistema del motor.
export function delSistema(entorno = process.env) {
  const elegido = entorno.STATFISH_IDIOMA || entorno.LC_ALL || entorno.LC_MESSAGES || entorno.LANG || '';
  const codigo = elegido.slice(0, 2).toLowerCase();
  if (IDIOMAS.includes(codigo)) return codigo;
  return ['', 'C', 'POSIX'].includes(elegido.split('.')[0]) ? 'es' : 'en';
}
