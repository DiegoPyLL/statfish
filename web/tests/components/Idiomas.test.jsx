import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Idioma } from '../../src/components/Idioma.jsx'
import Idiomas from '../../src/components/Idiomas.jsx'
import { IDIOMAS } from '../../src/lib/idiomas.js'

const pintar = (codigo, base, atributos) =>
  renderToStaticMarkup(
    <Idioma value={{ codigo, base }}>
      <Idiomas atributos={atributos} />
    </Idioma>,
  )
const rutas = (html) => [...html.matchAll(/ href="([^"]+)"/g)].map(([, ruta]) => ruta)

describe('Idiomas', () => {
  it('enlaza esta misma página en cada idioma, con su nombre escrito en ese idioma', () => {
    const html = pintar('es', '/documentacion')
    expect(rutas(html)).toEqual(Object.values(IDIOMAS).map(({ prefijo }) => `${prefijo}/documentacion`))
    for (const { lang, nombre } of Object.values(IDIOMAS)) {
      expect(html).toMatch(new RegExp(`hrefLang="${lang}" lang="${lang}"[^>]*>${nombre}</a>`))
    }
  })

  it('marca solo el idioma en que está la página', () => {
    expect(pintar('de', '/').match(/aria-current="true">([^<]+)/g)).toEqual(['aria-current="true">Deutsch'])
  })

  it('desde la 404 lleva a la portada de cada idioma: lo que se buscaba tampoco existe en otro', () => {
    expect(rutas(pintar('ja', '/404'))).toEqual(['/', '/en', '/pt', '/fr', '/de', '/zh', '/ja'])
  })

  it('pasa los atributos a la lista: la de la cabecera es un popover', () => {
    expect(pintar('es', '/', { id: 'idiomas', popover: 'auto' })).toMatch(/^<ul id="idiomas" popover="auto"><li>/)
  })

  it('sin idioma puesto, es la portada en español', () => {
    expect(renderToStaticMarkup(<Idiomas />)).toContain('href="/" hrefLang="es-CL" lang="es-CL" aria-current="true"')
  })
})
