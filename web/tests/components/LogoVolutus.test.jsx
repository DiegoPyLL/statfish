import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import LogoVolutus, { LETRAS, LINEAS } from '../../src/components/LogoVolutus.jsx'

const html = renderToStaticMarkup(<LogoVolutus />)

describe('LogoVolutus', () => {
  it('es una imagen con nombre: dice «Volutus», porque el enlace no lleva otro texto', () => {
    expect(html).toMatch(/^<svg class="logo-volutus" viewBox="28 53 662 119" width="662" height="119" role="img" aria-label="Volutus">/)
    expect(html).not.toMatch(/<text/)
  })

  it('dibuja las siete letras de la palabra como trazo, sin depender de una fuente', () => {
    expect(html).toContain(`<path d="${LETRAS}"></path>`)
    // Ocho contornos: las siete letras y la contraforma de la O.
    expect(LETRAS.match(/M/g)).toHaveLength(8)
    expect(LETRAS).toMatch(/^[MLHVQZ\d\s.]+$/)
  })

  it('la ola son tres líneas de 240° alrededor del mismo centro, en el trazo de su kit', () => {
    const lineas = LINEAS.map(([, trazo]) => trazo.match(/^M574 ([\d.]+)H631\.5A([\d.]+) \2 0 1 0 ([\d.]+) ([\d.]+)$/).slice(1).map(Number))
    expect(lineas.map(([, radio]) => radio)).toEqual([52.5, 32.5, 12.5])
    for (const [y, radio, x2, y2] of lineas) {
      expect(y).toBe(111.875 + radio)
      expect(x2).toBeCloseTo(631.5 + radio * Math.sin((4 * Math.PI) / 3), 1)
      expect(y2).toBeCloseTo(111.875 + radio * Math.cos((4 * Math.PI) / 3), 1)
    }
  })

  it('lleva la ola quieta y, encima, cada línea con su color: el mar afuera, el atardecer al medio y el coral adentro', () => {
    const quieta = `<path class="ola" d="${LINEAS.map(([, trazo]) => trazo).join('')}"></path>`
    const colores = LINEAS.map(([color, trazo]) => `<path class="ola ola-${color}" d="${trazo}" pathLength="100"></path>`).join('')
    expect(LINEAS.map(([color]) => color)).toEqual(['mar', 'atardecer', 'coral'])
    expect(html).toContain(`${quieta}${colores}</svg>`)
  })

  it('no trae colores propios: salen de los tokens', () => {
    expect(html).not.toMatch(/#[0-9a-f]{3,6}|rgb/i)
  })
})
