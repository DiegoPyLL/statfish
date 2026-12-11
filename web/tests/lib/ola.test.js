// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'

import { activarOla } from '../../src/lib/ola.js'

let enlace
let logo

const entrar = (pointerType) => enlace.dispatchEvent(Object.assign(new Event('pointerenter'), { pointerType }))
const terminar = (linea) => logo.querySelector(linea).dispatchEvent(new Event('animationend', { bubbles: true }))

beforeEach(() => {
  document.body.innerHTML =
    '<a href="https://volutus.cl"><svg class="logo-volutus"><path class="ola-mar"/><path class="ola-atardecer"/><path class="ola-coral"/></svg></a>'
  enlace = document.querySelector('a')
  logo = document.querySelector('svg')
  activarOla()
})

describe('activarOla', () => {
  it('en reposo no pasa ningún color', () => {
    expect(logo.classList.contains('pasando')).toBe(false)
  })

  it.each(['mouse', 'pen'])('con el puntero encima (%s) empiezan a pasar los colores', (tipo) => {
    entrar(tipo)
    expect(logo.classList.contains('pasando')).toBe(true)
  })

  it('con el dedo no pasan: tocar abre el enlace', () => {
    entrar('touch')
    expect(logo.classList.contains('pasando')).toBe(false)
  })

  it('la pasada sigue aunque el cursor se vaya, hasta que termina la última línea', () => {
    entrar('mouse')
    enlace.dispatchEvent(new Event('pointerleave'))
    terminar('.ola-coral')
    terminar('.ola-atardecer')
    expect(logo.classList.contains('pasando')).toBe(true)
    terminar('.ola-mar')
    expect(logo.classList.contains('pasando')).toBe(false)
  })

  it('al volver a pasar el cursor, los colores pasan otra vez', () => {
    entrar('mouse')
    terminar('.ola-mar')
    entrar('mouse')
    expect(logo.classList.contains('pasando')).toBe(true)
  })

  it('sin el logotipo en la página no hace nada', () => {
    document.body.innerHTML = ''
    expect(() => activarOla()).not.toThrow()
  })
})
