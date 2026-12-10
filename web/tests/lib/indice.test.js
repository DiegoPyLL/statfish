// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'

import { activarIndice, LINEA } from '../../src/lib/indice.js'

/** Un IntersectionObserver de mentira: la prueba decide qué sección cruza la línea. */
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

const IDS = ['que-es', 'instalar', 'modelo']

const montar = () => {
  document.body.innerHTML =
    `<nav class="indice">${IDS.map((id) => `<a href="#${id}">${id}</a>`).join('')}</nav>` +
    IDS.map((id) => `<section id="${id}"></section>`).join('')
  return { indice: document.querySelector('.indice'), secciones: [...document.querySelectorAll('section')] }
}

const marcados = () => [...document.querySelectorAll('[aria-current="location"]')].map((enlace) => enlace.textContent)

afterEach(() => {
  document.body.innerHTML = ''
  ObservadorFalso.ultimo = undefined
  vi.unstubAllGlobals()
})

describe('activarIndice', () => {
  it('sigue cada sección del índice contra una línea a un cuarto de la ventana', () => {
    const { secciones } = montar()
    expect(activarIndice(document, ObservadorFalso)).toBe(3)
    expect(ObservadorFalso.ultimo.observados).toEqual(secciones)
    expect(ObservadorFalso.ultimo.opciones).toEqual({ rootMargin: LINEA })
    expect(LINEA).toBe('-25% 0px -75% 0px')
    expect(marcados()).toEqual([])
  })

  it('marca la sección que se lee, y solo esa', () => {
    const { secciones } = montar()
    activarIndice(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar([secciones[0], true])
    expect(marcados()).toEqual(['que-es'])
    ObservadorFalso.ultimo.avisar([secciones[0], false], [secciones[2], true])
    expect(marcados()).toEqual(['modelo'])
  })

  it('entre dos secciones deja la última marcada', () => {
    const { secciones } = montar()
    activarIndice(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar([secciones[1], true])
    ObservadorFalso.ultimo.avisar([secciones[1], false])
    expect(marcados()).toEqual(['instalar'])
  })

  it('centra la entrada marcada dentro del índice, sin mover la página', () => {
    const { indice, secciones } = montar()
    Object.defineProperty(indice, 'clientHeight', { value: 400 })
    Object.defineProperty(indice.children[2], 'offsetTop', { value: 700 })
    activarIndice(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar([secciones[2], true])
    expect(indice.scrollTop).toBe(500)
    expect(document.documentElement.scrollTop).toBe(0)
  })

  it('no hace nada en una página sin índice', () => {
    document.body.innerHTML = '<section id="a"></section>'
    expect(activarIndice(document, ObservadorFalso)).toBe(0)
    expect(ObservadorFalso.ultimo).toBeUndefined()
  })

  it('sin IntersectionObserver el índice queda como está', () => {
    montar()
    vi.stubGlobal('IntersectionObserver', undefined)
    expect(activarIndice()).toBe(0)
    expect(marcados()).toEqual([])
  })
})
