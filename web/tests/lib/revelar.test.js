// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'

import { revelarIntervalos } from '../../src/lib/revelar.js'

/** Un IntersectionObserver de mentira: la prueba decide cuándo se ve el gráfico. */
class ObservadorFalso {
  static ultimo

  constructor(alCambiar, opciones) {
    this.alCambiar = alCambiar
    this.opciones = opciones
    this.observados = []
    this.desconectado = false
    ObservadorFalso.ultimo = this
  }

  observe(elemento) {
    this.observados.push(elemento)
  }

  disconnect() {
    this.desconectado = true
  }

  avisar(...visibles) {
    this.alCambiar(visibles.map((isIntersecting) => ({ isIntersecting })))
  }
}

const montar = () => {
  document.body.innerHTML = '<figure class="grafico"><ol class="desenlaces"></ol></figure>'
  return document.querySelector('.grafico')
}

afterEach(() => {
  document.body.innerHTML = ''
  ObservadorFalso.ultimo = undefined
  vi.unstubAllGlobals()
})

describe('revelarIntervalos', () => {
  it('cierra las bandas y observa el gráfico hasta que se vea un 40 %', () => {
    const grafico = montar()
    expect(revelarIntervalos(document, ObservadorFalso)).toBe(true)
    expect(grafico.dataset.intervalos).toBe('cerrados')
    expect(ObservadorFalso.ultimo.observados).toEqual([grafico])
    expect(ObservadorFalso.ultimo.opciones).toEqual({ threshold: 0.4 })
  })

  it('mientras el gráfico no entra en pantalla, las bandas siguen cerradas', () => {
    const grafico = montar()
    revelarIntervalos(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar(false)
    expect(grafico.dataset.intervalos).toBe('cerrados')
    expect(ObservadorFalso.ultimo.desconectado).toBe(false)
  })

  it('las abre la primera vez que el gráfico entra en pantalla y deja de observar', () => {
    const grafico = montar()
    revelarIntervalos(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar(true)
    expect(grafico.dataset.intervalos).toBe('abiertos')
    expect(ObservadorFalso.ultimo.desconectado).toBe(true)
  })

  it('basta con que uno de los avisos diga que se ve', () => {
    const grafico = montar()
    revelarIntervalos(document, ObservadorFalso)
    ObservadorFalso.ultimo.avisar(false, true)
    expect(grafico.dataset.intervalos).toBe('abiertos')
  })

  it('sin gráfico en la página no hace nada', () => {
    document.body.innerHTML = '<main><p>sin gráfico</p></main>'
    expect(revelarIntervalos(document, ObservadorFalso)).toBe(false)
    expect(ObservadorFalso.ultimo).toBeUndefined()
  })

  it('sin IntersectionObserver no marca el gráfico: las bandas quedan abiertas', () => {
    const grafico = montar()
    expect(revelarIntervalos(document, undefined)).toBe(false)
    expect(grafico.dataset.intervalos).toBeUndefined()
  })

  it('usa el IntersectionObserver del navegador por omisión', () => {
    vi.stubGlobal('IntersectionObserver', ObservadorFalso)
    const grafico = montar()
    expect(revelarIntervalos()).toBe(true)
    expect(ObservadorFalso.ultimo.observados).toEqual([grafico])
  })
})
