import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import MarcaGithub, { TRAZO } from '../../src/components/MarcaGithub.jsx'

const html = renderToStaticMarkup(<MarcaGithub />)

describe('MarcaGithub', () => {
  it('es un SVG decorativo: los lectores de pantalla no lo leen y no recibe el foco', () => {
    expect(html).toMatch(/^<svg class="marca-github" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">/)
  })

  it('dibuja la marca de GitHub de Primer Octicons, en el color del texto', () => {
    expect(html).toContain(`<path fill="currentColor" d="${TRAZO}"></path>`)
    expect(TRAZO).toMatch(/^M6\.766 11\.328c/)
    expect(TRAZO).toMatch(/^[MmCcSsLlHhVvAaZz\d\s.,-]+$/)
  })

  it('no trae colores propios: hereda el del enlace', () => {
    expect(html).not.toMatch(/#[0-9a-f]{3,6}|rgb/i)
  })
})
