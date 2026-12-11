import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import EnlaceExterno from '../../src/components/EnlaceExterno.jsx'
import { Idioma } from '../../src/components/Idioma.jsx'

const AVISO = ' (se abre en otra pestaña)'

const enlace = (props, hijos = 'GitHub') => renderToStaticMarkup(<EnlaceExterno {...props}>{hijos}</EnlaceExterno>)

describe('EnlaceExterno', () => {
  it('se abre en otra pestaña, sin darle a la nueva acceso a esta', () => {
    expect(enlace({ href: 'https://github.com/DiegoPyLL/statfish' })).toBe(
      `<a href="https://github.com/DiegoPyLL/statfish" target="_blank" rel="noopener">GitHub<span class="oculto">${AVISO}</span></a>`,
    )
  })

  it('no lleva noreferrer: el repositorio ve de dónde llega la visita', () => {
    expect(enlace({ href: 'https://example.org/' })).not.toMatch(/noreferrer/)
  })

  it('avisa en texto, solo para lectores de pantalla, que se abre en otra pestaña', () => {
    expect(enlace({ href: 'https://example.org/' })).toMatch(/GitHub<span class="oculto"> \(se abre en otra pestaña\)<\/span><\/a>$/)
  })

  it('lo avisa en el idioma de la página', () => {
    const html = renderToStaticMarkup(
      <Idioma value={{ codigo: 'en', base: '/' }}>
        <EnlaceExterno href="https://example.org/">GitHub</EnlaceExterno>
      </Idioma>,
    )
    expect(html).toContain('GitHub<span class="oculto"> (opens in a new tab)</span>')
  })

  it('pasa la clase y el contenido, también elementos', () => {
    expect(enlace({ href: 'https://example.org/', className: 'con-marca' }, <b>Código</b>)).toBe(
      `<a class="con-marca" href="https://example.org/" target="_blank" rel="noopener"><b>Código</b><span class="oculto">${AVISO}</span></a>`,
    )
  })

  it('sin contenido, el aviso es lo único que nombra el enlace', () => {
    expect(enlace({ href: 'https://example.org/' }, null)).toBe(
      `<a href="https://example.org/" target="_blank" rel="noopener"><span class="oculto">${AVISO}</span></a>`,
    )
  })

  it('escapa un href y un texto hostiles: no abren atributos ni etiquetas', () => {
    const html = enlace({ href: 'https://example.org/?a="1"&b=<i>' }, '<script>alert("ñ & ü")</script>')
    expect(html).toContain('href="https://example.org/?a=&quot;1&quot;&amp;b=&lt;i&gt;"')
    expect(html).toContain('&lt;script&gt;alert(&quot;ñ &amp; ü&quot;)&lt;/script&gt;')
    expect(html).not.toMatch(/<script|<i>/)
  })

  it('un texto larguísimo queda entero, antes del aviso', () => {
    const largo = 'ó'.repeat(5000)
    expect(enlace({ href: 'https://example.org/' }, largo)).toContain(`${largo}<span class="oculto">`)
  })
})
