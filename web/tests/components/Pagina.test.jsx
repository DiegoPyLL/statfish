import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import Pagina from '../../src/components/Pagina.jsx'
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

  it('navega a las secciones de la portada y al repositorio', () => {
    for (const ancla of ['/#enjambre', '/#metodo', '/#preguntas']) expect(html).toContain(`href="${ancla}"`)
    expect(html).toContain(`<a href="${SITIO.repositorio}">GitHub</a>`)
    expect(html).toContain('<nav class="navegacion" aria-label="Principal">')
  })

  it('termina con el pie, con el año actual, el nombre del sitio y el repositorio', () => {
    expect(renderToStaticMarkup(<Pagina />)).toMatch(
      new RegExp(`<footer class="pie"><span>© 2031 ${SITIO.nombre}</span><a href="${SITIO.repositorio}">[^<]+</a></footer>$`),
    )
  })

  it('tiene una sola cabecera, un solo main y un solo pie', () => {
    expect(html.match(/<header[ >]/g)).toHaveLength(1)
    expect(html.match(/<main[ >]/g)).toHaveLength(1)
    expect(html.match(/<footer[ >]/g)).toHaveLength(1)
  })
})
