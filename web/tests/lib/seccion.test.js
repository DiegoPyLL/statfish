// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'

import { conservarSeccion } from '../../src/lib/seccion.js'

const montar = (indice = '') => {
  document.body.innerHTML = `${indice}<a hreflang="en" href="/en/documentacion">English</a><a href="/">otro</a>`
  // jsdom no navega: basta con que el clic cambie el enlace.
  document.body.addEventListener('click', (evento) => evento.preventDefault())
  conservarSeccion()
  const enlace = document.querySelector('a[hreflang]')
  enlace.click()
  return new URL(enlace.href)
}

afterEach(() => {
  document.body.innerHTML = ''
  location.hash = ''
})

describe('conservarSeccion', () => {
  it('en la documentación, lleva a la sección que se está leyendo, aunque la dirección diga otra', () => {
    location.hash = '#instalar'
    expect(montar('<nav class="indice"><a href="#instalar">1</a><a href="#calibrar" aria-current="location">2</a></nav>').hash).toBe('#calibrar')
  })

  it('en otra página, lleva el ancla de la dirección', () => {
    location.hash = '#informe'
    const { pathname, hash } = montar()
    expect([pathname, hash]).toEqual(['/en/documentacion', '#informe'])
  })

  it('sin sección ni ancla, lleva al comienzo', () => {
    expect(montar().hash).toBe('')
  })

  it('no toca los demás enlaces', () => {
    location.hash = '#informe'
    montar()
    document.querySelector('a[href="/"]').click()
    expect(document.querySelector('a:not([hreflang])').getAttribute('href')).toBe('/')
  })
})
