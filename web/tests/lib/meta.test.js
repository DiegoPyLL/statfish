import { describe, expect, it } from 'vitest'

import { fechaIso } from '../../src/lib/archivos.js'
import { IDIOMAS } from '../../src/lib/idiomas.js'
import { BASES, PAGINAS, SITIO, canonicalDe } from '../../src/lib/meta.js'

const paginas = Object.entries(PAGINAS)
const indexables = paginas.filter(([, { indexar = true }]) => indexar)
const noIndexables = paginas.filter(([, { indexar = true }]) => !indexar)

describe('SITIO', () => {
  it('tiene nombre', () => {
    expect(SITIO.nombre.trim()).not.toBe('')
  })

  it('tiene un origen https sin barra final', () => {
    expect(SITIO.origen).toMatch(/^https:\/\/[^/\s]+$/)
  })

  it('el origen es el dominio donde vive el sitio, no uno reservado que nunca resuelve', () => {
    expect(SITIO.origen).toBe('https://statfish.volutus.cl')
    expect(new URL(SITIO.origen).hostname).not.toMatch(/\.(?:example|test|invalid|localhost)$/)
  })

  describe('imagen para compartir', () => {
    const { ruta, ancho, alto, tipo } = SITIO.imagen

    it('es una por idioma, porque lleva texto, con una ruta absoluta dentro del sitio', () => {
      expect(Object.keys(IDIOMAS).map(ruta)).toEqual(Object.keys(IDIOMAS).map((codigo) => `/og-${codigo}.png`))
    })

    it('mide 1200 × 630', () => {
      expect([ancho, alto]).toEqual([1200, 630])
    })

    it('declara un tipo de imagen soportado por las redes', () => {
      expect(['image/png', 'image/jpeg', 'image/webp']).toContain(tipo)
    })
  })
})

// Un carácter chino o japonés ocupa el doble que uno latino, también donde el buscador corta.
const ancho = (texto) => [...texto].reduce((suma, letra) => suma + (/[\u3000-\u9fff\uff00-\uffef]/.test(letra) ? 2 : 1), 0)

describe('PAGINAS', () => {
  it('declara la portada, la documentación y la 404, en cada idioma', () => {
    expect(PAGINAS['/'].archivo).toBe('index.html')
    expect(PAGINAS['/documentacion'].archivo).toBe('documentacion.html')
    expect(PAGINAS['/404'].archivo).toBe('404.html')
    expect(PAGINAS['/en'].archivo).toBe('en.html')
    expect(PAGINAS['/ja/documentacion']).toMatchObject({ archivo: 'ja/documentacion.html', codigo: 'ja', base: '/documentacion' })
    expect(paginas).toHaveLength(Object.keys(BASES).length * Object.keys(IDIOMAS).length)
  })

  it('no repite archivos', () => {
    const archivos = paginas.map(([, { archivo }]) => archivo)
    expect(new Set(archivos).size).toBe(archivos.length)
  })

  it.each(paginas)('%s tiene una ruta y un archivo bien formados', (ruta, { archivo }) => {
    expect(ruta).toMatch(/^\/[a-z0-9/-]*$/)
    expect(archivo).toMatch(/^[a-z0-9/-]+\.html$/)
  })

  it.each(paginas)('%s tiene título y descripción', (_ruta, { titulo, descripcion }) => {
    expect(titulo.trim()).not.toBe('')
    expect(descripcion.trim()).not.toBe('')
  })

  it.each(indexables)('%s: el título tiene hasta 60 caracteres', (_ruta, { titulo }) => {
    expect(ancho(titulo)).toBeLessThanOrEqual(60)
  })

  it.each(indexables)('%s: la descripción tiene entre 120 y 160 caracteres', (_ruta, { descripcion }) => {
    expect(ancho(descripcion)).toBeGreaterThanOrEqual(120)
    expect(ancho(descripcion)).toBeLessThanOrEqual(160)
  })

  it.each(indexables)('%s: la fecha de actualización es DD-MM-AAAA y existe en el calendario', (_ruta, { actualizada }) => {
    expect(fechaIso(actualizada)).toBe(actualizada.split('-').reverse().join('-'))
  })

  it.each(noIndexables)('%s: no se indexa y no entra al sitemap', (_ruta, pagina) => {
    expect(pagina.indexar).toBe(false)
  })
})

describe('canonicalDe', () => {
  it('une el origen y la ruta', () => {
    expect(canonicalDe('/')).toBe(`${SITIO.origen}/`)
    expect(canonicalDe('/servicios')).toBe(`${SITIO.origen}/servicios`)
  })
})
