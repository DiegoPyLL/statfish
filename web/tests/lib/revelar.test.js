// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'

import { revelarEscenas, UMBRAL } from '../../src/lib/revelar.js'

/** Un IntersectionObserver de mentira: la prueba decide qué escena se ve. */
class ObservadorFalso {
  static ultimo

  constructor(alCambiar, opciones) {
    this.alCambiar = alCambiar
    this.opciones = opciones
    this.observados = []
    this.dejados = []
    ObservadorFalso.ultimo = this
  }

  observe(elemento) {
    this.observados.push(elemento)
  }

  unobserve(elemento) {
    this.dejados.push(elemento)
  }

  avisar(...entradas) {
    this.alCambiar(entradas.map(([target, isIntersecting]) => ({ target, isIntersecting })))
  }
}

const montar = () => {
  document.body.innerHTML =
    '<figure class="vineta" data-escena=""></figure><p>sin escena</p><figure class="grafico" data-escena=""></figure>'
  return [...document.querySelectorAll('[data-escena]')]
}

afterEach(() => {
  document.body.innerHTML = ''
  ObservadorFalso.ultimo = undefined
  vi.unstubAllGlobals()
})

describe('revelarEscenas', () => {
  it('deja cada escena esperando y la observa hasta que se vea a la mitad', () => {
    const escenas = montar()
    expect(revelarEscenas(document, ObservadorFalso)).toBe(2)
    expect(escenas.map((escena) => escena.dataset.escena)).toEqual(['espera', 'espera'])
    expect(ObservadorFalso.ultimo.observados).toEqual(escenas)
    expect(ObservadorFalso.ultimo.opciones).toEqual({ threshold: UMBRAL })
    expect(UMBRAL).toBe(0.5)
  })

  it('una escena que no se ve sigue esperando y se sigue observando', () => {
    const [vineta] = montar()
    revelarEscenas(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar([vineta, false])
    expect(vineta.dataset.escena).toBe('espera')
    expect(ObservadorFalso.ultimo.dejados).toEqual([])
  })

  it('la primera vez que una escena se ve, la cuenta y deja de observarla; las demás siguen esperando', () => {
    const [vineta, grafico] = montar()
    revelarEscenas(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar([vineta, true], [grafico, false])
    expect(vineta.dataset.escena).toBe('vista')
    expect(grafico.dataset.escena).toBe('espera')
    expect(ObservadorFalso.ultimo.dejados).toEqual([vineta])
  })

  it('cuenta varias escenas que se ven a la vez', () => {
    const escenas = montar()
    revelarEscenas(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar(...escenas.map((escena) => [escena, true]))
    expect(escenas.map((escena) => escena.dataset.escena)).toEqual(['vista', 'vista'])
  })

  it('sin escenas en la página no hace nada', () => {
    document.body.innerHTML = '<main><p>sin escenas</p></main>'
    expect(revelarEscenas(document, ObservadorFalso)).toBe(0)
    expect(ObservadorFalso.ultimo).toBeUndefined()
  })

  it('sin IntersectionObserver no marca nada: cada escena queda en su estado final', () => {
    const escenas = montar()
    expect(revelarEscenas(document, undefined)).toBe(0)
    expect(escenas.map((escena) => escena.dataset.escena)).toEqual(['', ''])
  })

  it('solo busca dentro de la raíz que recibe', () => {
    montar()
    const raiz = document.createElement('div')
    raiz.innerHTML = '<figure data-escena=""></figure>'
    expect(revelarEscenas(raiz, ObservadorFalso)).toBe(1)
    expect(document.querySelector('.vineta').dataset.escena).toBe('')
  })

  it('usa el IntersectionObserver del navegador y el documento por omisión', () => {
    vi.stubGlobal('IntersectionObserver', ObservadorFalso)
    const escenas = montar()
    expect(revelarEscenas()).toBe(2)
    expect(ObservadorFalso.ultimo.observados).toEqual(escenas)
  })
})
