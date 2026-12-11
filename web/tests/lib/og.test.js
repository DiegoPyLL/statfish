import { readFileSync, statSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { IDIOMAS } from '../../src/lib/idiomas.js'
import { SITIO } from '../../src/lib/meta.js'

const publico = (archivo) => new URL(`../../public/${archivo}`, import.meta.url)
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

describe.each(Object.keys(IDIOMAS))('imagen para compartir en %s', (codigo) => {
  const archivo = publico(SITIO.imagen.ruta(codigo).slice(1))
  const bytes = readFileSync(archivo)

  it('existe en public/', () => {
    expect(statSync(archivo).isFile()).toBe(true)
  })

  it('es un PNG, como declara su tipo', () => {
    expect(SITIO.imagen.tipo).toBe('image/png')
    expect(bytes.subarray(0, 8).equals(PNG)).toBe(true)
  })

  it('mide lo que declara', () => {
    expect(bytes.readUInt32BE(16)).toBe(SITIO.imagen.ancho)
    expect(bytes.readUInt32BE(20)).toBe(SITIO.imagen.alto)
  })

  it('pesa menos de 300 KB', () => {
    expect(bytes.length).toBeLessThan(300 * 1024)
  })
})

describe('favicon', () => {
  const svg = readFileSync(publico('favicon.svg'), 'utf8')

  it('es un SVG con viewBox', () => {
    expect(svg).toMatch(/^<svg [^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)
    expect(svg).toMatch(/viewBox="0 0 \d+ \d+"/)
  })

  it('lleva a Óscar sobre negro: el fondo del SVG es negro y el PNG incrustado no tiene alfa', () => {
    expect(svg).toMatch(/<rect width="64" height="64"[^>]* fill="#000"\/>/)
    const png = Buffer.from(svg.match(/href="data:image\/png;base64,([^"]+)"/)[1], 'base64')
    expect(png.subarray(0, 8).equals(PNG)).toBe(true)
    // Byte 25 del PNG: tipo de color. 2 es RGB, sin canal alfa.
    expect(png[25]).toBe(2)
  })

  it('va recortado del fondo y girado como el logo', () => {
    const { prompt } = JSON.parse(readFileSync(publico('favicon.svg.json'), 'utf8'))
    expect(prompt).toContain('recortado del fondo con BiRefNet')
    expect(prompt).toContain('girado 12° a la izquierda para que nade horizontal')
  })
})
