import { describe, expect, it } from 'vitest'

import es from '../../src/idiomas/es.js'
import { TEXTOS } from '../../src/idiomas/textos.js'
import { IDIOMAS } from '../../src/lib/idiomas.js'

/** Cada texto de un diccionario con el camino de sus claves: `['ficha.titulo', 'Instalar y usar']`. */
const hojas = (valor, camino = []) =>
  typeof valor === 'string' ? [[camino.join('.'), valor]] : Object.entries(valor).flatMap(([clave, v]) => hojas(v, [...camino, clave]))

const ORIGINAL = Object.fromEntries(hojas(es))
const traducciones = Object.entries(TEXTOS).filter(([codigo]) => codigo !== 'es')

/** Lo que va entre llaves, y las órdenes: igual en todos los idiomas. */
const fijos = (texto) => (texto.match(/\{\w+\}|statfish [a-z]+|\/statfish:\w+|\bp\d+\b/g) ?? []).sort()

/**
 * Las cifras de un texto, sin separador de miles y con punto decimal, sea cual
 * sea su idioma. Las de un solo dígito no cuentan: unos idiomas las escriben con
 * número («3 つ目») y otros con palabras («el tercero»).
 */
const cifras = (texto) =>
  (texto.match(/\d+(?:[.,\u00a0\u202f]\d+)*/g) ?? [])
    .map((cifra) => cifra.replace(/[.,\u00a0\u202f](?=\d{3}(?!\d))/g, '').replace(',', '.'))
    .filter((cifra) => !/^[1-9]$/.test(cifra))
    .sort()

/** Palabras que solo tiene el español: si aparecen, quedó algo sin traducir. Las órdenes del motor no cuentan. */
const SOLO_ESPANOL = /(?<![\w/-])(?:los|las|del|qué|quién|cuál|cada|hasta|según|usuarios|perfiles|corrida|código|desde)(?![\w-])/i

describe('TEXTOS', () => {
  it('tiene un diccionario por idioma, en el orden de IDIOMAS', () => {
    expect(Object.keys(TEXTOS)).toEqual(Object.keys(IDIOMAS))
  })

  it('reconoce la misma cifra escrita en cada idioma', () => {
    for (const texto of ['40.000 y 2,8', '40,000 and 2.8', '40\u202f000 et 2,8']) expect(cifras(texto)).toEqual(['2.8', '40000'])
  })
})

describe.each(traducciones)('%s', (codigo, textos) => {
  const traduccion = hojas(textos)

  it('tiene las mismas claves que el español, en el mismo orden', () => {
    expect(traduccion.map(([clave]) => clave)).toEqual(Object.keys(ORIGINAL))
  })

  it('ningún texto está vacío', () => {
    for (const [clave, texto] of traduccion) expect(texto.trim(), clave).not.toBe('')
  })

  it('conserva en cada texto lo que va entre llaves, las órdenes y los percentiles', () => {
    for (const [clave, texto] of traduccion) expect(fijos(texto), clave).toEqual(fijos(ORIGINAL[clave]))
  })

  it('da las mismas cifras', () => {
    for (const [clave, texto] of traduccion) expect(cifras(texto), clave).toEqual(cifras(ORIGINAL[clave]))
  })

  it('no deja frases en español', () => {
    const comunes = { pt: /\b(?:cada|usuarios|código)\b/gi }[codigo]
    for (const [clave, texto] of traduccion) {
      expect(comunes ? texto.replace(comunes, '') : texto, clave).not.toMatch(SOLO_ESPANOL)
      // Una frase de tres palabras o más nunca se escribe igual en dos idiomas.
      if (texto.split(' ').length > 2 && !/\d/.test(texto)) expect(texto, clave).not.toBe(ORIGINAL[clave])
    }
  })
})

describe('cortes de línea', () => {
  it('el título del pie va en tres líneas en todos los idiomas: el pez cuenta con eso', () => {
    for (const [codigo, { pie }] of Object.entries(TEXTOS)) expect(pie.titulo.split('\n'), codigo).toHaveLength(3)
  })

  it('en chino y japonés, el titular de la portada dice dónde puede cortarse', () => {
    for (const codigo of ['zh', 'ja']) expect(TEXTOS[codigo].portada.titulo, codigo).toContain('\u200B')
  })
})
