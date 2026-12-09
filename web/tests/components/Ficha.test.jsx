import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import Ficha, { COMANDOS, USO } from '../../src/components/Ficha.jsx'
import { SITIO } from '../../src/lib/meta.js'

const html = renderToStaticMarkup(<Ficha id="ficha-prueba" />)

describe('Ficha', () => {
  it('instala con los dos comandos reales del marketplace, en orden', () => {
    expect(COMANDOS).toEqual(['claude plugin marketplace add DiegoPyLL/statfish', 'claude plugin install statfish@statfish'])
    expect(html.indexOf(COMANDOS[0])).toBeLessThan(html.indexOf(COMANDOS[1]))
  })

  it('da a cada comando un botón que lo copia, con un nombre accesible distinto', () => {
    COMANDOS.forEach((comando, i) => {
      expect(html).toContain(
        `<code>${comando}</code><button type="button" class="copiar" data-copiar="${comando}"><span class="copiar-texto">Copiar</span><span class="oculto"> el comando ${i + 1}</span></button>`,
      )
    })
  })

  it('se nombra por su título con el id recibido', () => {
    expect(html).toContain('<div class="ficha" role="group" aria-labelledby="ficha-prueba">')
    expect(html).toContain('<span id="ficha-prueba">Instalar en Claude Code</span>')
  })

  it('muestra la versión del plugin y el primer uso', () => {
    expect(html).toContain(`<span>Versión ${SITIO.version}</span>`)
    expect(USO.startsWith('/statfish:simular "')).toBe(true)
    expect(html).toContain('/statfish:simular &quot;¿Quién no logra contactar, en qué paso y por qué?&quot;')
  })

  it('enlaza el repositorio y nombra el requisito de Python', () => {
    expect(html).toContain(`<a href="${SITIO.repositorio}">Ver el código en GitHub</a>`)
    expect(html).toContain('Requiere Python 3.11 o más.')
  })

  it('trae una región de estado vacía para anunciar la copia', () => {
    expect(html).toContain('<p class="oculto" role="status"></p>')
  })
})
