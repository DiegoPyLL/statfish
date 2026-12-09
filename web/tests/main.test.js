// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('main', () => {
  beforeEach(() => {
    vi.resetModules()
    document.body.innerHTML = '<div id="root"></div>'
    window.history.pushState({}, '', '/')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('en desarrollo pinta la página en el navegador', async () => {
    await import('../src/main.js')
    expect(document.querySelector('#root h1')).not.toBeNull()
  })

  it('en producción no toca el DOM: el HTML ya viene prerenderizado', async () => {
    vi.stubEnv('DEV', false)
    await import('../src/main.js')
    expect(document.getElementById('root').innerHTML).toBe('')
  })

  it('en producción activa los botones de copiar del HTML prerenderizado', async () => {
    vi.stubEnv('DEV', false)
    const writeText = vi.fn().mockResolvedValue()
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    document.body.innerHTML =
      '<div class="ficha"><ol><li><code>x</code><button data-copiar="x"><span class="copiar-texto">Copiar</span></button></li></ol><p role="status"></p></div>'
    await import('../src/main.js')
    document.querySelector('button').click()
    expect(writeText).toHaveBeenCalledWith('x')
  })

  it('en producción deja las bandas del gráfico esperando a entrar en pantalla', async () => {
    vi.stubEnv('DEV', false)
    const observar = vi.fn()
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe = observar
        disconnect() {}
      },
    )
    document.body.innerHTML = '<figure class="grafico"></figure>'
    await import('../src/main.js')
    const grafico = document.querySelector('.grafico')
    expect(grafico.dataset.intervalos).toBe('cerrados')
    expect(observar).toHaveBeenCalledWith(grafico)
  })
})
