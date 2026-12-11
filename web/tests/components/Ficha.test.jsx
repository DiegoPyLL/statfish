import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import Ficha, { COMANDOS, simular } from '../../src/components/Ficha.jsx'
import { Idioma } from '../../src/components/Idioma.jsx'
import es from '../../src/idiomas/es.js'
import { SITIO } from '../../src/lib/meta.js'

const USO = simular(es.ficha.uso)
const html = renderToStaticMarkup(<Ficha id="ficha-prueba" />)
const comoAtributo = (texto) => texto.replaceAll('"', '&quot;')

describe('Ficha', () => {
  it('instala con los dos comandos reales del marketplace, en orden', () => {
    expect(COMANDOS).toEqual(['claude plugin marketplace add DiegoPyLL/statfish', 'claude plugin install statfish@statfish'])
    expect(html.indexOf(COMANDOS[0])).toBeLessThan(html.indexOf(COMANDOS[1]))
  })

  it('después de instalar, muestra el primer uso: una pregunta a /statfish:simular', () => {
    expect(USO).toMatch(/^\/statfish:simular "¿[^"]+\?"$/)
    expect(html.indexOf(COMANDOS[1])).toBeLessThan(html.indexOf(comoAtributo(USO)))
  })

  it('da a cada comando, también al de uso, un botón que lo copia con un nombre accesible distinto', () => {
    ;[...COMANDOS, USO].forEach((comando, i) => {
      expect(html).toContain(
        `<code>${comoAtributo(comando)}</code><button type="button" class="copiar" data-copiar="${comoAtributo(comando)}"><span class="copiar-texto">Copiar</span><span class="oculto"> el comando ${i + 1}</span></button>`,
      )
    })
  })

  it('marca el renglón de uso, que se escribe en Claude Code y no en la terminal', () => {
    expect(html.match(/<li class="uso">/g)).toHaveLength(1)
    expect(html.match(/<li>/g)).toHaveLength(COMANDOS.length)
    expect(html).toContain('Los dos primeros van en la terminal y el tercero, en Claude Code dentro de tu repo.')
  })

  it('lleva el id recibido, para que «Instalar» salte a ella, y se nombra por su título', () => {
    expect(html).toContain('<div class="ficha" id="ficha-prueba" role="group" aria-labelledby="ficha-prueba-titulo">')
    expect(html).toContain('<span id="ficha-prueba-titulo">Instalar y usar</span>')
  })

  it('muestra la versión del plugin', () => {
    expect(html).toContain(`<span>Versión ${SITIO.version}</span>`)
  })

  it('enlaza el repositorio en otra pestaña y nombra el requisito de Python', () => {
    expect(html).toMatch(
      new RegExp(
        `<a class="con-marca" href="${SITIO.repositorio}" target="_blank" rel="noopener"><svg class="marca-github"[^>]*>.*?</svg>Ver el código en GitHub<span class="oculto"> \\(se abre en otra pestaña\\)</span></a>`,
      ),
    )
    expect(html).toContain('Requiere Python 3.11 o más.')
  })

  it('lleva a la documentación, en la misma pestaña', () => {
    expect(html).toContain('<a href="/documentacion">Lee la documentación</a>')
  })

  it('en otro idioma, los comandos son los mismos, y la pregunta y los enlaces, los de ese idioma', () => {
    const ingles = renderToStaticMarkup(
      <Idioma value={{ codigo: 'en', base: '/' }}>
        <Ficha id="ficha-prueba" />
      </Idioma>,
    )
    for (const comando of COMANDOS) expect(ingles).toContain(`data-copiar="${comando}"`)
    expect(ingles).toContain('/statfish:simular &quot;Who fails to get in touch, at which step and why?&quot;')
    expect(ingles).toContain('<a href="/en/documentacion">Read the documentation</a>')
  })

  it('trae una región de estado vacía para anunciar la copia', () => {
    expect(html).toContain('<p class="oculto" role="status"></p>')
  })
})
