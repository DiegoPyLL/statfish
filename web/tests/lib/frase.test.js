import { describe, expect, it } from 'vitest'

import { componer, rellenar } from '../../src/lib/frase.js'

describe('componer', () => {
  it('cambia cada pieza en su lugar, sea texto o un elemento, y deja el resto igual', () => {
    const pieza = { tipo: 'a' }
    expect(componer('Foto: {autor}, Pexels', { autor: pieza })).toEqual(['Foto: ', pieza, ', Pexels'])
  })

  it('sirve sin piezas, con una sola y con la misma dos veces', () => {
    expect(componer('sin piezas', {})).toEqual(['sin piezas'])
    expect(rellenar('{n}', { n: 3 })).toBe('3')
    expect(rellenar('{n} de {n}', { n: 31 })).toBe('31 de 31')
  })

  it('falla si falta una pieza', () => {
    expect(() => componer('Hola, {nombre}', {})).toThrow('a «Hola, {nombre}» le falta {nombre}')
  })

  it('lo que trae una pieza no se vuelve a interpretar', () => {
    expect(rellenar('{a}', { a: '{b} <i> $&' })).toBe('{b} <i> $&')
  })
})
