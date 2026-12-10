// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'

import { activarGuia, LINEA_MEDIA } from '../../src/lib/guia.js'

/** Un IntersectionObserver de mentira: la prueba decide qué tramo cruza la mitad de la ventana. */
class ObservadorFalso {
  static ultimo

  constructor(alCambiar, opciones) {
    this.alCambiar = alCambiar
    this.opciones = opciones
    this.observados = []
    ObservadorFalso.ultimo = this
  }

  observe(elemento) {
    this.observados.push(elemento)
  }

  avisar(...entradas) {
    this.alCambiar(entradas.map(([target, isIntersecting]) => ({ target, isIntersecting })))
  }
}

const BOTON = '<a class="siguiente" href="#dos" hidden><span class="siguiente-texto">Dos</span></a>'

const montar = (tramos = ['uno', 'dos', 'tres']) => {
  document.body.innerHTML =
    tramos.map((id) => `<section id="${id}" data-guia="${id[0].toUpperCase()}${id.slice(1)}"></section>`).join('') + BOTON
  return {
    tramos: [...document.querySelectorAll('[data-guia]')],
    boton: document.querySelector('.siguiente'),
    texto: document.querySelector('.siguiente-texto'),
  }
}

afterEach(() => {
  document.body.innerHTML = ''
  ObservadorFalso.ultimo = undefined
  vi.unstubAllGlobals()
})

describe('activarGuia', () => {
  it('observa cada tramo contra la línea media de la ventana', () => {
    const { tramos, boton } = montar()
    expect(activarGuia(document, ObservadorFalso)).toBe(true)
    expect(ObservadorFalso.ultimo.observados).toEqual(tramos)
    expect(ObservadorFalso.ultimo.opciones).toEqual({ rootMargin: LINEA_MEDIA })
    expect(LINEA_MEDIA).toBe('-50% 0px -50% 0px')
    expect(boton.hidden).toBe(true)
  })

  it('en un tramo, muestra el botón y lo lleva al tramo que sigue, con su nombre', () => {
    const { tramos, boton, texto } = montar()
    activarGuia(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar([tramos[1], true])
    expect(boton.hidden).toBe(false)
    expect(boton.getAttribute('href')).toBe('#tres')
    expect(texto.textContent).toBe('Tres')
  })

  it('toma el tramo que entra aunque en el mismo aviso salga otro', () => {
    const { tramos, boton } = montar()
    activarGuia(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar([tramos[0], false], [tramos[1], true])
    expect(boton.getAttribute('href')).toBe('#tres')
  })

  // Dónde queda el borde de abajo del último tramo respecto de la ventana de jsdom (768 px de alto).
  const ultimoTerminaEn = (tramos, bottom) => {
    tramos.at(-1).getBoundingClientRect = () => ({ bottom })
  }

  it('si solo sale un tramo y la línea media no pasó el último, el botón no cambia', () => {
    const { tramos, boton, texto } = montar()
    ultimoTerminaEn(tramos, 2000)
    activarGuia(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar([tramos[0], true])
    ObservadorFalso.ultimo.avisar([tramos[0], false])
    expect(boton.hidden).toBe(false)
    expect(boton.getAttribute('href')).toBe('#dos')
    expect(texto.textContent).toBe('Dos')
  })

  it('en el último tramo se oculta: no hay adónde seguir', () => {
    const { tramos, boton } = montar()
    activarGuia(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar([tramos[1], true])
    ObservadorFalso.ultimo.avisar([tramos[2], true])
    expect(boton.hidden).toBe(true)
    expect(boton.getAttribute('href')).toBe('#tres')
  })

  it('cuando la línea media ya pasó el último tramo, se oculta aunque el último no avise: es el pie', () => {
    const { tramos, boton } = montar()
    activarGuia(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar([tramos[0], true])
    ultimoTerminaEn(tramos, 383)
    ObservadorFalso.ultimo.avisar([tramos[0], false])
    expect(boton.hidden).toBe(true)
  })

  it('con la línea media justo en el borde de abajo del último tramo, todavía no es el pie', () => {
    const { tramos, boton } = montar()
    activarGuia(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar([tramos[0], true])
    ultimoTerminaEn(tramos, 384)
    ObservadorFalso.ultimo.avisar([tramos[0], false])
    expect(boton.hidden).toBe(false)
  })

  it('escribe el nombre del tramo como texto, sin interpretarlo', () => {
    const { tramos, texto } = montar()
    tramos[1].dataset.guia = '<img src=x onerror="alert(1)"> & «Cómo funciona»'
    activarGuia(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar([tramos[0], true])
    expect(texto.textContent).toBe('<img src=x onerror="alert(1)"> & «Cómo funciona»')
    expect(texto.children).toHaveLength(0)
  })

  it('sin botón, con un solo tramo o sin IntersectionObserver, no hace nada y el botón queda oculto', () => {
    const { boton } = montar(['solo'])
    expect(activarGuia(document, ObservadorFalso)).toBe(false)
    expect(boton.hidden).toBe(true)

    montar()
    expect(activarGuia(document, undefined)).toBe(false)

    document.body.innerHTML = '<section id="a" data-guia="A"></section><section id="b" data-guia="B"></section>'
    expect(activarGuia(document, ObservadorFalso)).toBe(false)
    expect(ObservadorFalso.ultimo).toBeUndefined()
  })

  it('usa el IntersectionObserver del navegador y el documento por omisión', () => {
    vi.stubGlobal('IntersectionObserver', ObservadorFalso)
    const { tramos } = montar()
    expect(activarGuia()).toBe(true)
    expect(ObservadorFalso.ultimo.observados).toEqual(tramos)
  })
})
