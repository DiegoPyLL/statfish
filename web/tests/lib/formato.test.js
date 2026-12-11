import { describe, expect, it } from 'vitest'

import { decimal, porcentaje } from '../../src/lib/formato.js'

describe('decimal', () => {
  it.each([
    [47.2, '47,2'],
    [10, '10,0'],
    [0, '0,0'],
    [3.25, '3,3'],
    [1234.5, '1.234,5'],
  ])('en español escribe %s como %s, con coma y un decimal', (numero, texto) => {
    expect(decimal(numero, 'es-CL')).toBe(texto)
  })

  it.each([
    ['en', '1,234.5'],
    ['pt-BR', '1.234,5'],
    ['fr', '1 234,5'],
    ['de', '1.234,5'],
    ['zh-Hans', '1,234.5'],
    ['ja', '1,234.5'],
  ])('en %s, con las reglas de ese idioma: %s', (lang, texto) => {
    expect(decimal(1234.5, lang)).toBe(texto)
  })
})

describe('porcentaje', () => {
  it.each([
    [47.2, '47.2%'],
    [0, '0%'],
    [100, '100%'],
    [-5, '0%'],
    [140, '100%'],
  ])('lleva %s a la posición %s, dentro de 0 a 100', (valor, css) => {
    expect(porcentaje(valor)).toBe(css)
  })
})
