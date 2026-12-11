import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { anotarHuellas, huella, originales } from '../../scripts/traducciones.mjs'

let base
let raiz

const huellas = () => JSON.parse(readFileSync(join(raiz, 'src', 'documentacion', 'huellas.json'), 'utf8'))

beforeEach(() => {
  base = mkdtempSync(join(tmpdir(), 'huellas-'))
  raiz = join(base, 'web')
  mkdirSync(join(raiz, 'src', 'documentacion', 'en'), { recursive: true })
  mkdirSync(join(base, 'plugins', 'statfish', 'referencias'), { recursive: true })
  writeFileSync(join(raiz, 'src', 'documentacion', 'guia.md'), '# Guía\n')
  writeFileSync(join(raiz, 'src', 'documentacion', 'secciones.js'), '')
  writeFileSync(join(raiz, 'src', 'documentacion', 'en', 'guia.md'), '# Guide\n')
  writeFileSync(join(base, 'plugins', 'statfish', 'referencias', 'formulas.md'), '# Fórmulas\n')
  writeFileSync(join(raiz, 'src', 'documentacion', 'huellas.json'), '{}\n')
})

afterEach(() => {
  rmSync(base, { recursive: true, force: true })
})

describe('huella', () => {
  it('son 16 cifras hexadecimales que cambian con el texto', () => {
    expect(huella('# Guía\n')).toMatch(/^[0-9a-f]{16}$/)
    expect(huella('# Guía\n')).toBe(huella('# Guía\n'))
    expect(huella('# Guía\n')).not.toBe(huella('# Guía \n'))
  })
})

describe('originales', () => {
  it('lee las guías y las referencias del plugin, y nada más', () => {
    expect(originales(raiz)).toEqual({ 'guia.md': '# Guía\n', 'formulas.md': '# Fórmulas\n' })
  })
})

describe('anotarHuellas', () => {
  it('anota un idioma entero, ordenado y con salto de línea final', () => {
    expect(anotarHuellas({ raiz, pedidos: ['en'] })).toEqual(['en/guia.md', 'en/formulas.md'])
    expect(huellas()).toEqual({ en: { 'formulas.md': huella('# Fórmulas\n'), 'guia.md': huella('# Guía\n') } })
    const texto = readFileSync(join(raiz, 'src', 'documentacion', 'huellas.json'), 'utf8')
    expect(texto.endsWith('}\n')).toBe(true)
    expect(Object.keys(JSON.parse(texto).en)).toEqual(['formulas.md', 'guia.md'])
  })

  it('anota un documento sin tocar los demás, y los idiomas quedan en orden', () => {
    anotarHuellas({ raiz, pedidos: ['ja'] })
    writeFileSync(join(raiz, 'src', 'documentacion', 'guia.md'), '# Guía nueva\n')
    expect(anotarHuellas({ raiz, pedidos: ['de/guia.md'] })).toEqual(['de/guia.md'])
    expect(huellas()).toEqual({
      de: { 'guia.md': huella('# Guía nueva\n') },
      ja: { 'formulas.md': huella('# Fórmulas\n'), 'guia.md': huella('# Guía\n') },
    })
    expect(Object.keys(huellas())).toEqual(['de', 'ja'])
  })

  it('falla sin pedidos, con un idioma que no es una traducción o con un documento que no existe', () => {
    expect(() => anotarHuellas({ raiz, pedidos: [] })).toThrow('indica un idioma')
    expect(() => anotarHuellas({ raiz, pedidos: ['es'] })).toThrow('«es» no es el código de una traducción')
    expect(() => anotarHuellas({ raiz, pedidos: ['tlh'] })).toThrow('«tlh» no es el código de una traducción')
    expect(() => anotarHuellas({ raiz, pedidos: ['en/otra.md'] })).toThrow('«otra.md» no es un documento')
    expect(huellas()).toEqual({})
  })
})
