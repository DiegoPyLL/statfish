import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import Icono, { LUNA, SOL } from '../../src/components/Icono.jsx'

describe('Icono', () => {
  it('es un SVG decorativo, en el color del texto, que no recibe el foco', () => {
    expect(renderToStaticMarkup(<Icono trazo="M0 0h1" className="sol" />)).toBe(
      '<svg class="sol" viewBox="0 0 16 16" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M0 0h1"></path></svg>',
    )
  })

  it.each([
    ['sol', SOL],
    ['luna', LUNA],
  ])('el trazo de %s solo lleva órdenes y números', (_nombre, trazo) => {
    expect(trazo).toMatch(/^M[MmCcSsLlHhVvAaZz\d\s.,-]+Z$/)
  })
})
