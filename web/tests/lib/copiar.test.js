// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { DURACION, activarCopiado } from '../../src/lib/copiar.js'

// Lo que dicen los botones viene en el <main>, en el idioma de la página.
const TEXTOS = { listo: 'Copy', hecho: 'Copied', fallo: 'Select it' }
const AVISOS = { hecho: 'Copied to the clipboard.', fallo: 'Could not copy.' }
const enPagina = (html) =>
  `<main data-hecho="${TEXTOS.hecho}" data-hecho-aviso="${AVISOS.hecho}" data-fallo="${TEXTOS.fallo}" data-fallo-aviso="${AVISOS.fallo}">${html}</main>`

const ficha = (comando) => `
  <div class="ficha">
    <ol><li><code>${comando}</code><button type="button" data-copiar="${comando}"><span class="copiar-texto">${TEXTOS.listo}</span></button></li></ol>
    <p role="status"></p>
  </div>`

const montar = (comando = 'claude plugin install statfish@statfish') => {
  document.body.innerHTML = enPagina(ficha(comando))
  return {
    boton: document.querySelector('button'),
    texto: document.querySelector('.copiar-texto'),
    aviso: document.querySelector('[role="status"]'),
  }
}

// Un clic dispara una promesa; se espera a que se resuelva sin avanzar el reloj.
const hacerClic = async (boton) => {
  boton.click()
  await vi.advanceTimersByTimeAsync(0)
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('activarCopiado', () => {
  it('activa todos los botones con data-copiar y devuelve cuántos', () => {
    document.body.innerHTML = enPagina(ficha('a') + ficha('b') + '<button>otro</button>')
    expect(activarCopiado(document, { writeText: vi.fn() })).toBe(2)
  })

  it('no activa nada si no hay botones', () => {
    document.body.innerHTML = '<p>sin fichas</p>'
    expect(activarCopiado(document, { writeText: vi.fn() })).toBe(0)
  })

  it('copia el comando exacto y lo confirma en el botón y en la región de estado', async () => {
    const portapapeles = { writeText: vi.fn().mockResolvedValue() }
    const { boton, texto, aviso } = montar()
    activarCopiado(document, portapapeles)
    await hacerClic(boton)
    expect(portapapeles.writeText).toHaveBeenCalledWith('claude plugin install statfish@statfish')
    expect(boton.dataset.estado).toBe('hecho')
    expect(texto.textContent).toBe(TEXTOS.hecho)
    expect(aviso.textContent).toBe(AVISOS.hecho)
  })

  it('sin comando en el botón, copia el único bloque de su ficha, aunque esté dentro de una lista con otro código', async () => {
    const portapapeles = { writeText: vi.fn().mockResolvedValue() }
    document.body.innerHTML = enPagina(`
      <ul><li><p>Usa <code>otro</code></p>
        <div class="ficha">
          <div><button type="button" data-copiar=""><span class="copiar-texto">${TEXTOS.listo}</span></button></div>
          <pre><code>a = 1\nb = "&lt;x&gt;"</code></pre>
          <p role="status"></p>
        </div>
      </li></ul>`)
    activarCopiado(document, portapapeles)
    await hacerClic(document.querySelector('button'))
    expect(portapapeles.writeText).toHaveBeenCalledWith('a = 1\nb = "<x>"')
    expect(document.querySelector('[role="status"]').textContent).toBe(AVISOS.hecho)
  })

  it('vuelve a su rótulo y limpia el aviso cuando pasa la duración', async () => {
    const { boton, texto, aviso } = montar()
    activarCopiado(document, { writeText: vi.fn().mockResolvedValue() })
    await hacerClic(boton)
    await vi.advanceTimersByTimeAsync(DURACION - 1)
    expect(texto.textContent).toBe(TEXTOS.hecho)
    await vi.advanceTimersByTimeAsync(1)
    expect(texto.textContent).toBe(TEXTOS.listo)
    expect(boton.dataset.estado).toBeUndefined()
    expect(aviso.textContent).toBe('')
  })

  it('cambia el rótulo con un fundido desenfocado, al confirmar y al volver', async () => {
    const { boton, texto } = montar()
    texto.animate = vi.fn()
    activarCopiado(document, { writeText: vi.fn().mockResolvedValue() })
    await hacerClic(boton)
    expect(texto.animate).toHaveBeenCalledOnce()
    expect(texto.animate).toHaveBeenCalledWith(
      [
        { opacity: 0, filter: 'blur(2px)' },
        { opacity: 1, filter: 'blur(0)' },
      ],
      { duration: 200, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    )
    await vi.advanceTimersByTimeAsync(DURACION)
    expect(texto.animate).toHaveBeenCalledTimes(2)
  })

  it('con movimiento reducido el rótulo solo se funde, sin desenfoque', async () => {
    vi.stubGlobal('matchMedia', (consulta) => ({ matches: consulta === '(prefers-reduced-motion: reduce)' }))
    const { boton, texto } = montar()
    texto.animate = vi.fn()
    activarCopiado(document, { writeText: vi.fn().mockResolvedValue() })
    await hacerClic(boton)
    expect(texto.animate.mock.calls[0][0]).toEqual([{ opacity: 0 }, { opacity: 1 }])
  })

  it('sin movimiento reducido el rótulo lleva el desenfoque', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    const { boton, texto } = montar()
    texto.animate = vi.fn()
    activarCopiado(document, { writeText: vi.fn().mockResolvedValue() })
    await hacerClic(boton)
    expect(texto.animate.mock.calls[0][0][0]).toEqual({ opacity: 0, filter: 'blur(2px)' })
  })

  it('sin la API de animaciones, el rótulo cambia igual', async () => {
    const { boton, texto } = montar()
    expect(texto.animate).toBeUndefined()
    activarCopiado(document, { writeText: vi.fn().mockResolvedValue() })
    await hacerClic(boton)
    expect(texto.textContent).toBe(TEXTOS.hecho)
  })

  it('un segundo clic reinicia la cuenta en vez de apagar antes de tiempo', async () => {
    const { boton, texto } = montar()
    activarCopiado(document, { writeText: vi.fn().mockResolvedValue() })
    await hacerClic(boton)
    await vi.advanceTimersByTimeAsync(DURACION - 100)
    await hacerClic(boton)
    await vi.advanceTimersByTimeAsync(150)
    expect(texto.textContent).toBe(TEXTOS.hecho)
    await vi.advanceTimersByTimeAsync(DURACION)
    expect(texto.textContent).toBe(TEXTOS.listo)
  })

  it('si el portapapeles rechaza, avisa y deja el comando seleccionado para copiarlo a mano', async () => {
    const { boton, texto, aviso } = montar('claude plugin marketplace add DiegoPyLL/statfish')
    activarCopiado(document, { writeText: vi.fn().mockRejectedValue(new Error('denegado')) })
    await hacerClic(boton)
    expect(boton.dataset.estado).toBe('fallo')
    expect(texto.textContent).toBe(TEXTOS.fallo)
    expect(aviso.textContent).toBe(AVISOS.fallo)
    expect(document.getSelection().toString()).toBe('claude plugin marketplace add DiegoPyLL/statfish')
  })

  it('sin portapapeles (http sin TLS) cae al mismo aviso de copia manual', async () => {
    const { boton } = montar()
    activarCopiado(document, undefined)
    await hacerClic(boton)
    expect(boton.dataset.estado).toBe('fallo')
  })

  it('copia texto hostil tal cual, sin interpretarlo', async () => {
    const hostil = '/statfish:simular "¿<b>&\'</b>?" ñandú 🐟'
    document.body.innerHTML = enPagina(ficha('x'))
    const boton = document.querySelector('button')
    boton.dataset.copiar = hostil
    const portapapeles = { writeText: vi.fn().mockResolvedValue() }
    activarCopiado(document, portapapeles)
    await hacerClic(boton)
    expect(portapapeles.writeText).toHaveBeenCalledWith(hostil)
  })

  it('usa el portapapeles del navegador por omisión', async () => {
    const writeText = vi.fn().mockResolvedValue()
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const { boton } = montar()
    activarCopiado()
    await hacerClic(boton)
    expect(writeText).toHaveBeenCalledOnce()
    vi.unstubAllGlobals()
  })
})
