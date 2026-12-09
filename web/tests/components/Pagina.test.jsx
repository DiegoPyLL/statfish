import { readFileSync } from 'node:fs'

import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import Pagina, { ANCLAS, FOTO_PIE } from '../../src/components/Pagina.jsx'
import { SITIO } from '../../src/lib/meta.js'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2031-06-15T12:00:00Z'))
})

afterEach(() => {
  vi.useRealTimers()
})

// React 19 antepone un <link rel="preload"> por cada imagen al renderizar en el
// servidor. No es enfocable ni visible: lo que cuenta es el primer elemento real.
const sinPrecargas = (html) => html.replace(/^(?:<link rel="preload"[^>]*\/>)+/, '')

describe('Pagina', () => {
  const html = renderToStaticMarkup(
    <Pagina>
      <p>contenido</p>
    </Pagina>,
  )

  it('empieza con el salto al contenido, lo primero que alcanza el teclado', () => {
    expect(sinPrecargas(html).startsWith('<a class="salto" href="#contenido">Saltar al contenido</a>')).toBe(true)
  })

  it('pone el contenido dentro de main#contenido, el destino del salto', () => {
    expect(html).toContain('<main id="contenido"><p>contenido</p></main>')
  })

  it('lleva el logo, la lámina de Óscar, con sus medidas y el nombre como texto del enlace', () => {
    expect(html).toContain(
      `<a class="marca" href="/"><img src="/oscar-logo.webp" width="128" height="82" alt=""/>${SITIO.nombre}</a>`,
    )
  })

  it('navega a las secciones de la portada en el orden en que aparecen', () => {
    expect(ANCLAS.map(([id]) => id)).toEqual(['metodo', 'informe', 'enjambre', 'preguntas'])
    const enlaces = ANCLAS.map(([id, texto]) => `<a class="ancla" href="/#${id}">${texto}</a>`).join('')
    expect(html).toContain(`<nav class="navegacion" aria-label="Principal">${enlaces}`)
  })

  it('cierra la navegación con el repositorio y la acción de instalar, siempre a la vista', () => {
    expect(html).toContain(
      `<a class="externo" href="${SITIO.repositorio}">GitHub</a><a class="instalar" href="/#instalar">Instalar</a></nav>`,
    )
  })

  it('termina con el pie: el llamado a instalar, el crédito, el año actual, el nombre del sitio, el repositorio y, al final, la foto', () => {
    expect(renderToStaticMarkup(<Pagina />)).toMatch(
      new RegExp(
        `<footer class="pie"><div class="pie-texto"><h2>[^<]+</h2><p class="pie-invitacion">.+</p><p class="pie-credito">.+</p><div class="pie-fila"><span>© 2031 ${SITIO.nombre}</span><a href="${SITIO.repositorio}">[^<]+</a></div></div><img class="pie-foto" [^>]+/></footer>$`,
      ),
    )
  })

  it('invita a instalar desde el pie y lleva a los dos comandos de la portada', () => {
    expect(html).toContain(
      '<h2>Pon a Óscar a investigar tu repo</h2><p class="pie-invitacion">Se instala con <a href="/#instalar">dos comandos</a>. Después le haces una pregunta y el informe queda en tu repositorio.</p>',
    )
  })

  it('carga la foto del pie sin apuro: diferida, sin precarga y con medidas para no mover nada', () => {
    const [etiqueta] = html.match(/<img [^>]*astronotus[^>]*>/)
    expect(etiqueta).toContain(' loading="lazy"')
    expect(etiqueta).toContain(' decoding="async"')
    expect(etiqueta).toContain(` width="${FOTO_PIE.ancho}" height="${FOTO_PIE.alto}"`)
    expect(etiqueta).toContain(` alt="${FOTO_PIE.alt}"`)
    expect(html).not.toMatch(/<link rel="preload"[^>]*astronotus/)
  })

  it('ofrece la foto del pie en cada ancho, de menor a mayor, y la más chica como respaldo', () => {
    const anchos = FOTO_PIE.variantes.map(([, ancho]) => ancho)
    expect(anchos).toEqual([...anchos].sort((a, b) => a - b))
    expect(html).toContain(`src="${FOTO_PIE.variantes[0][0]}"`)
    expect(html).toContain(`srcSet="${FOTO_PIE.variantes.map(([ruta, ancho]) => `${ruta} ${ancho}w`).join(', ')}"`)
    expect(html).toContain('sizes="(min-width: 64rem) 48rem, 100vw"')
  })

  it('acredita la foto del pie como pide su licencia: autor, fuente, licencia y cambios', () => {
    expect(html).toContain(
      `<p class="pie-credito">Foto: un óscar de color natural, de <a href="${FOTO_PIE.fuente}">${FOTO_PIE.autor}</a> en Wikimedia Commons, con licencia <a href="${FOTO_PIE.licencia[1]}">CC BY-SA 3.0</a>; ${FOTO_PIE.cambios}.</p>`,
    )
    expect(FOTO_PIE.fuente).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:[\w.]+$/)
    expect(FOTO_PIE.licencia[1]).toMatch(/^https:\/\/creativecommons\.org\/licenses\/by-sa\/3\.0\//)
  })

  it('tiene una sola cabecera, un solo main y un solo pie', () => {
    expect(html.match(/<header[ >]/g)).toHaveLength(1)
    expect(html.match(/<main[ >]/g)).toHaveLength(1)
    expect(html.match(/<footer[ >]/g)).toHaveLength(1)
  })
})

// Ancho y alto de un WebP con pérdida simple (fragmento VP8), el formato de las fotos del sitio.
const medidasWebp = (bytes) => {
  expect(bytes.toString('ascii', 0, 4)).toBe('RIFF')
  expect(bytes.toString('ascii', 8, 16)).toBe('WEBPVP8 ')
  return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff]
}

describe('fotos del pie', () => {
  // El presupuesto de peso de cada ancho: la foto es la imagen más pesada del sitio y va al final.
  const PESO_MAXIMO = { 800: 50 * 1024, 1600: 160 * 1024 }

  it.each(FOTO_PIE.variantes)('%s existe, mide su ancho con la proporción declarada y pesa lo presupuestado', (ruta, ancho) => {
    const bytes = readFileSync(new URL(`../../public${ruta}`, import.meta.url))
    const [real, alto] = medidasWebp(bytes)
    expect(real).toBe(ancho)
    expect(Math.abs(alto - (ancho * FOTO_PIE.alto) / FOTO_PIE.ancho)).toBeLessThanOrEqual(1)
    expect(bytes.length).toBeLessThan(PESO_MAXIMO[ancho])
  })

  it.each(FOTO_PIE.variantes)('%s guarda su procedencia: autor, fuente y licencia', (ruta) => {
    const { prompt } = JSON.parse(readFileSync(new URL(`../../public${ruta}.json`, import.meta.url), 'utf8'))
    expect(prompt).toContain(FOTO_PIE.autor)
    expect(prompt).toContain(FOTO_PIE.fuente)
    expect(prompt).toContain('CC BY-SA 3.0')
  })

  it('la más grande es la que declara las medidas de la etiqueta', () => {
    expect(FOTO_PIE.variantes.at(-1)[1]).toBe(FOTO_PIE.ancho)
  })
})
