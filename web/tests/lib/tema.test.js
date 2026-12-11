// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { GUION, activarTema, temaInicial } from '../../src/lib/tema.js'

const raiz = document.documentElement
let sistema
let reducido

/** El sistema en claro u oscuro, con o sin movimiento reducido. Avisa de los cambios como el navegador. */
const conSistema = ({ claro = false, quieto = false } = {}) => {
  sistema = Object.assign(new EventTarget(), { matches: claro })
  reducido = { matches: quieto }
  vi.stubGlobal('matchMedia', (consulta) =>
    ({ '(prefers-color-scheme: light)': sistema, '(prefers-reduced-motion: reduce)': reducido })[consulta],
  )
}

const montar = () => {
  document.head.innerHTML =
    "<meta name='theme-color' content='#000000'><style>:root{--color-fondo:#000000}:root[data-tema='claro']{--color-fondo:#faf7f0}</style>"
  document.body.innerHTML = '<button class="tema" aria-pressed="false"></button>'
  return document.querySelector('.tema')
}

const sinAlmacenamiento = () =>
  vi.stubGlobal('localStorage', {
    getItem: () => {
      throw new DOMException('bloqueado', 'SecurityError')
    },
    setItem: () => {
      throw new DOMException('bloqueado', 'SecurityError')
    },
  })

beforeEach(() => {
  conSistema()
  localStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
  delete raiz.dataset.tema
  delete document.startViewTransition
  raiz.removeAttribute('style')
  document.head.innerHTML = ''
  document.body.innerHTML = ''
})

describe('temaInicial', () => {
  it.each([
    [true, 'claro'],
    [false, 'oscuro'],
  ])('sin elección, con el sistema en claro %s, es %s', (claro, tema) => {
    conSistema({ claro })
    expect(temaInicial()).toBe(tema)
  })

  it('lo que eligió la persona manda sobre el sistema', () => {
    localStorage.setItem('tema', 'claro')
    expect(temaInicial()).toBe('claro')
    conSistema({ claro: true })
    localStorage.setItem('tema', 'oscuro')
    expect(temaInicial()).toBe('oscuro')
  })

  it.each(['', 'Claro', 'claro ', 'claro\noscuro', 'light', '"><script>', 'claro'.repeat(1000)])(
    'con «%s» guardado, que no es un tema, manda el sistema',
    (valor) => {
      localStorage.setItem('tema', valor)
      expect(temaInicial()).toBe('oscuro')
    },
  )

  it('con el almacenamiento bloqueado, manda el sistema', () => {
    sinAlmacenamiento()
    conSistema({ claro: true })
    expect(temaInicial()).toBe('claro')
  })
})

describe('GUION', () => {
  it('pone el tema en <html> por sí solo, sin nada de fuera', () => {
    localStorage.setItem('tema', 'claro')
    new Function(GUION)()
    expect(raiz.dataset.tema).toBe('claro')
  })

  it('cabe en un <script>: no lo cierra ni abre un comentario, y no lleva retornos de carro', () => {
    expect(GUION).not.toMatch(/<\/script|<!--|\r/i)
  })
})

describe('activarTema', () => {
  it('pone el tema, lo dice en el botón y pinta la barra del navegador del color del fondo', () => {
    conSistema({ claro: true })
    const boton = montar()
    activarTema()
    expect(raiz.dataset.tema).toBe('claro')
    expect(boton.getAttribute('aria-pressed')).toBe('true')
    expect(document.querySelector('meta').content).toBe('#faf7f0')
  })

  it('cada clic cambia al otro tema y lo guarda para la próxima visita', () => {
    const boton = montar()
    activarTema()
    boton.click()
    expect([raiz.dataset.tema, localStorage.getItem('tema'), boton.getAttribute('aria-pressed')]).toEqual(['claro', 'claro', 'true'])
    boton.click()
    expect([raiz.dataset.tema, localStorage.getItem('tema'), boton.getAttribute('aria-pressed')]).toEqual(['oscuro', 'oscuro', 'false'])
    expect(document.querySelector('meta').content).toBe('#000000')
  })

  it('sin almacenamiento, el botón cambia el tema igual', () => {
    const boton = montar()
    sinAlmacenamiento()
    activarTema()
    boton.click()
    expect(raiz.dataset.tema).toBe('claro')
  })

  it('sigue al sistema si cambia con la página abierta, hasta que la persona elige', () => {
    const boton = montar()
    activarTema()
    sistema.matches = true
    sistema.dispatchEvent(new Event('change'))
    expect(raiz.dataset.tema).toBe('claro')
    boton.click()
    sistema.dispatchEvent(new Event('change'))
    expect(raiz.dataset.tema).toBe('oscuro')
  })

  it('sin botón ni barra, pone el tema y nada más', () => {
    activarTema()
    expect(raiz.dataset.tema).toBe('oscuro')
  })
})

describe('la onda', () => {
  const conTransiciones = (ready = Promise.resolve()) => {
    document.startViewTransition = vi.fn((cambiar) => {
      cambiar()
      return { ready }
    })
  }
  // Un botón de 44 × 44 cuyo centro queda en (978, 32), en una ventana de 1024 × 768.
  const enLaEsquina = (boton) => {
    boton.getBoundingClientRect = () => ({ left: 956, top: 10, width: 44, height: 44 })
  }
  const medidas = () => ['x', 'y', 'radio'].map((nombre) => raiz.style.getPropertyValue(`--onda-${nombre}`))

  it('crece desde el centro del botón hasta la esquina más lejana', () => {
    const boton = montar()
    conTransiciones()
    activarTema()
    enLaEsquina(boton)
    boton.click()
    expect(document.startViewTransition).toHaveBeenCalledOnce()
    expect([innerWidth, innerHeight]).toEqual([1024, 768])
    expect(medidas()).toEqual(['978px', '32px', `${Math.hypot(978, 736)}px`])
    expect(raiz.dataset.tema).toBe('claro')
  })

  it('con movimiento reducido cambia al instante, sin onda', () => {
    conSistema({ quieto: true })
    const boton = montar()
    conTransiciones()
    activarTema()
    boton.click()
    expect(document.startViewTransition).not.toHaveBeenCalled()
    expect(raiz.dataset.tema).toBe('claro')
  })

  it('un clic que corta la onda anterior no deja un error suelto', async () => {
    const boton = montar()
    const cortada = Promise.reject(new DOMException('cortada', 'AbortError'))
    conTransiciones(cortada)
    const suelto = vi.fn()
    process.on('unhandledRejection', suelto)
    activarTema()
    boton.click()
    await new Promise((listo) => setTimeout(listo))
    process.off('unhandledRejection', suelto)
    expect(suelto).not.toHaveBeenCalled()
  })
})
