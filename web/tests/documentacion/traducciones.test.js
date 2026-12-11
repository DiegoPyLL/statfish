import { lexer } from 'marked'
import { describe, expect, it } from 'vitest'

import { huella } from '../../scripts/traducciones.mjs'
import { GRUPOS, markdownEn } from '../../src/documentacion/secciones.js'
import HUELLAS from '../../src/documentacion/huellas.json'
import { IDIOMAS, ORIGINAL } from '../../src/lib/idiomas.js'

// Una traducción dice lo mismo que el original con otras palabras: estas pruebas
// cuidan lo que no puede cambiar. Si una falla después de cambiar un original,
// se pone al día la traducción y se anota su huella: node scripts/huellas.mjs.

const SECCIONES = GRUPOS.flatMap(({ secciones }) => secciones)
const CASOS = Object.keys(IDIOMAS)
  .filter((codigo) => codigo !== ORIGINAL)
  .flatMap((codigo) => SECCIONES.map((seccion) => [`${codigo}/${seccion.archivo}`, codigo, seccion]))

const bloques = (markdown) => lexer(markdown).filter(({ type }) => type !== 'space')

/** Lo que cuelga de un token: sus tokens en línea, los ítems de una lista y las celdas de una tabla. */
const hijos = (token) =>
  token.type === 'table' ? [...token.header, ...token.rows.flat()] : [...(token.tokens ?? []), ...(token.items ?? [])]
const todos = (token) => hijos(token).flatMap((hijo) => [hijo, ...todos(hijo)])

/** La forma de un bloque: tipo, nivel, ítems de cada lista (y las listas dentro de ellos) y filas de cada tabla. */
function forma(token) {
  if (token.type === 'heading') return `h${token.depth}`
  if (token.type === 'table') return `tabla ${token.header.length}×${token.rows.length}`
  if (token.type === 'code') return `código ${token.lang ?? ''}`
  if (token.type === 'list') {
    const items = token.items.map((item) => item.tokens.filter(({ type }) => type === 'list').map(forma).join(' '))
    return `${token.ordered ? 'ol' : 'ul'}[${items.join('|')}]`
  }
  if (token.type === 'blockquote') return `cita[${bloques(token.text).map(forma).join(' ')}]`
  return token.type
}

/**
 * El código de un bloque sin lo que se traduce. En la terminal, TOML y JSON se
 * traducen las cadenas y los comentarios, no las órdenes, las opciones ni las
 * claves. Un diagrama mermaid no se dibuja en el sitio y queda igual. Lo que se
 * le escribe a Claude Code y lo que muestra la terminal es texto: conserva sus
 * líneas.
 */
function esqueletoDe({ lang, text }) {
  if (lang === 'mermaid') return text
  if (lang === 'json')
    return text.replace(/"(?:[^"\\\n]|\\.)*"/g, (cadena, i) => (/^\s*:/.test(text.slice(i + cadena.length)) ? cadena : '""'))
  if (lang === 'bash' || lang === 'toml')
    return text
      .replace(/'''[\s\S]*?'''/g, "''''''")
      .replace(/"(?:[^"\\\n]|\\.)*"/g, '""')
      .replace(/[ \t]*#.*$/gm, '')
      .replace(/'[^'\n]*'/g, "''")
  return `${text.split('\n').length} líneas`
}

/** Un mensaje del motor citado entre comillas invertidas: la traducción lo cita como lo dice el motor en su idioma. */
const esMensaje = (codigo) =>
  codigo.split(/\s+/).length >= 3 && /(?:^|\s)(?:de|la|el|en|que|no|se|por|con|un|una|los|las|y|o|sin|lo|hay)(?:\s|$)/.test(codigo)

const delTipo = (token, tipo) => todos(token).filter(({ type }) => type === tipo)

/** Un número citado como código, como `1,3 %`, se escribe como en cada idioma: cuentan sus dígitos. */
const codigoDe = ({ text }) => (/^[−-]?[\d.,\s\u00a0\u202f]+%?$/.test(text) ? text.replace(/[^\d%−-]/g, '') : text)

/** El texto que se lee, sin código: las hojas de texto de un bloque. */
const prosa = (token) =>
  token.type === 'code'
    ? ''
    : todos(token)
        .filter(({ type, tokens, items }) => (type === 'text' || type === 'escape') && !tokens && !items)
        .map(({ text }) => text)
        .join(' ')

/** Las cifras de dos dígitos o más, sin separadores: 1.000, 1,000 y 1 000 son la misma. */
const cifras = (texto) =>
  [...texto.matchAll(/\d+(?:[.,\u00a0\u202f]\d+)*/g)]
    .map(([cifra]) => cifra.replace(/\D/g, ''))
    .filter((cifra) => cifra.length > 1)
    .sort()

/** Palabras que delatan una frase en español. Sin ellas, un tramo es un nombre o un título en inglés que se cita igual. */
const ESPANOL = /(?:^|\s)(?:de|la|el|que|en|los|las|por|con|para|una|un|se|no|es|del|al|lo|su|sus|y|o)(?=\s|$)/

/** Los tramos de cuatro palabras o más entre signos de puntuación: si uno aparece tal cual, quedó en español. */
const tramos = (texto) =>
  texto
    .split(/[.,;:()«»"“”—?!¿¡\n]/)
    .map((tramo) => tramo.trim())
    .filter((tramo) => (tramo.match(/\p{L}+/gu) ?? []).length >= 4 && ESPANOL.test(tramo))

describe.each(CASOS)('%s', (_caso, codigo, seccion) => {
  const original = bloques(seccion.markdown)
  const markdown = markdownEn(codigo, seccion)
  const traduccion = bloques(markdown ?? '')

  it('existe y tiene los mismos bloques, en el mismo orden', () => {
    expect(markdown, `falta src/documentacion/${codigo}/${seccion.archivo}`).toBeDefined()
    expect(traduccion.map(forma)).toEqual(original.map(forma))
  })

  it('conserva los enlaces y el código de cada bloque', () => {
    original.forEach((bloque, i) => {
      const suyo = traduccion[i]
      const donde = `bloque ${i + 1}: ${bloque.raw.slice(0, 60)}`
      expect(delTipo(suyo, 'link').map(({ href }) => href).sort(), donde).toEqual(delTipo(bloque, 'link').map(({ href }) => href).sort())
      expect(delTipo(suyo, 'strong').length, `${donde} (negritas)`).toBe(delTipo(bloque, 'strong').length)
      if (bloque.type === 'code') expect(esqueletoDe(suyo), donde).toBe(esqueletoDe(bloque))
      const codigos = delTipo(suyo, 'codespan').map(codigoDe)
      const deOriginal = delTipo(bloque, 'codespan').map(codigoDe)
      expect(codigos.length, donde).toBe(deOriginal.length)
      const sobran = [...codigos]
      for (const fijo of deOriginal.filter((texto) => !esMensaje(texto))) {
        expect(sobran, donde).toContain(fijo)
        sobran.splice(sobran.indexOf(fijo), 1)
      }
    })
  })

  it('tiene las mismas cifras', () => {
    expect(cifras(traduccion.map(prosa).join('\n'))).toEqual(cifras(original.map(prosa).join('\n')))
  })

  it('no deja frases en español', () => {
    const texto = traduccion.map(prosa).join('\n')
    expect(tramos(original.map(prosa).join('\n')).filter((tramo) => texto.includes(tramo))).toEqual([])
  })

  it('se tradujo del original vigente', () => {
    const caso = `${codigo}/${seccion.archivo}`
    const anotada = HUELLAS[codigo]?.[seccion.archivo]
    const aviso = anotada ? `el original cambió: pon al día ${caso}` : `falta la huella de ${caso}`
    expect(anotada, `${aviso} y corre node scripts/huellas.mjs ${caso}`).toBe(huella(seccion.markdown))
  })
})
