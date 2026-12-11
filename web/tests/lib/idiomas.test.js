import { describe, expect, it } from 'vitest'

import { IDIOMAS, ORIGINAL, POR_DEFECTO, rutaEn } from '../../src/lib/idiomas.js'

describe('IDIOMAS', () => {
  it('son siete, con el español primero', () => {
    expect(Object.keys(IDIOMAS)).toEqual(['es', 'en', 'pt', 'fr', 'de', 'zh', 'ja'])
    expect(ORIGINAL).toBe('es')
    expect(IDIOMAS).toHaveProperty(POR_DEFECTO)
  })

  it.each(Object.entries(IDIOMAS))('%s tiene un lang que el navegador entiende, su og:locale y su nombre', (codigo, { lang, og, nombre }) => {
    expect(new Intl.Locale(lang).language).toBe(codigo)
    expect(og).toMatch(new RegExp(`^${codigo}_[A-Z]{2}$`))
    expect(nombre.trim()).not.toBe('')
  })
})

describe('rutaEn', () => {
  it.each([
    ['es', '/', '/'],
    ['es', '/documentacion', '/documentacion'],
    ['en', '/', '/en'],
    ['zh', '/documentacion', '/zh/documentacion'],
    ['ja', '/404', '/ja/404'],
  ])('%s, %s → %s', (codigo, ruta, esperada) => {
    expect(rutaEn(codigo, ruta)).toBe(esperada)
  })
})
