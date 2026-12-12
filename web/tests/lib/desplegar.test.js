// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'

import { desplegarSegunAncho, TELEFONO } from '../../src/lib/desplegar.js'

/** Una consulta de ancho de mentira: la prueba decide si la ventana es de teléfono. */
const consultaFalsa = (matches) => Object.assign(new EventTarget(), { matches })

const cambiarA = (consulta, matches) => {
  consulta.matches = matches
  consulta.dispatchEvent(new Event('change'))
}

const montar = () => {
  document.body.innerHTML =
    '<details data-desplegable open><summary>Uno</summary><p>a</p></details>' +
    '<details open><summary>Ajeno</summary><p>b</p></details>' +
    '<details data-desplegable open><summary>Dos <em>&lt;&amp;&quot;</em></summary><p>c</p></details>'
  return [...document.querySelectorAll('details[data-desplegable]')]
}

const tocar = (desplegable) => {
  const evento = new MouseEvent('click', { bubbles: true, cancelable: true })
  desplegable.querySelector('summary').dispatchEvent(evento)
  return evento.defaultPrevented
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('desplegarSegunAncho', () => {
  it('el teléfono es todo lo que queda bajo 48rem, el mismo corte del CSS', () => {
    expect(TELEFONO).toBe('(max-width: 47.99rem)')
  })

  it('en el teléfono cierra cada desplegable y deja su título en el orden del tabulador', () => {
    const desplegables = montar()
    expect(desplegarSegunAncho(document, consultaFalsa(true))).toBe(2)
    expect(desplegables.map((d) => d.open)).toEqual([false, false])
    expect(desplegables.map((d) => d.querySelector('summary').tabIndex)).toEqual([0, 0])
  })

  it('no toca un details sin data-desplegable', () => {
    montar()
    desplegarSegunAncho(document, consultaFalsa(true))
    expect(document.querySelector('details:not([data-desplegable])').open).toBe(true)
  })

  it('en el teléfono el título abre y cierra: el clic no se anula', () => {
    const [uno] = montar()
    desplegarSegunAncho(document, consultaFalsa(true))
    expect(tocar(uno)).toBe(false)
  })

  it('en una pantalla ancha los deja abiertos y su título sale del tabulador', () => {
    const desplegables = montar()
    expect(desplegarSegunAncho(document, consultaFalsa(false))).toBe(2)
    expect(desplegables.map((d) => d.open)).toEqual([true, true])
    expect(desplegables.map((d) => d.querySelector('summary').tabIndex)).toEqual([-1, -1])
  })

  it('en una pantalla ancha el clic en el título no lo cierra', () => {
    const [, dos] = montar()
    desplegarSegunAncho(document, consultaFalsa(false))
    expect(tocar(dos)).toBe(true)
  })

  it('al pasar de ancha a teléfono los cierra, y al volver los abre', () => {
    const desplegables = montar()
    const consulta = consultaFalsa(false)
    desplegarSegunAncho(document, consulta)
    cambiarA(consulta, true)
    expect(desplegables.map((d) => d.open)).toEqual([false, false])
    expect(tocar(desplegables[0])).toBe(false)
    cambiarA(consulta, false)
    expect(desplegables.map((d) => d.open)).toEqual([true, true])
    expect(tocar(desplegables[0])).toBe(true)
  })

  it('sin desplegables no hace nada y devuelve 0', () => {
    document.body.innerHTML = '<details open><summary>Ajeno</summary></details>'
    expect(desplegarSegunAncho(document, consultaFalsa(true))).toBe(0)
    expect(document.querySelector('details').open).toBe(true)
  })

  it('sin matchMedia deja todo abierto, como viene en el HTML', () => {
    const desplegables = montar()
    expect(desplegarSegunAncho(document, undefined)).toBe(0)
    expect(desplegables.map((d) => d.open)).toEqual([true, true])
  })

  it('por defecto busca en el documento y pregunta el ancho a la ventana', () => {
    const desplegables = montar()
    const pedidas = []
    const original = globalThis.matchMedia
    globalThis.matchMedia = (consulta) => {
      pedidas.push(consulta)
      return consultaFalsa(true)
    }
    try {
      expect(desplegarSegunAncho()).toBe(2)
    } finally {
      globalThis.matchMedia = original
    }
    expect(pedidas).toEqual([TELEFONO])
    expect(desplegables.map((d) => d.open)).toEqual([false, false])
  })
})
