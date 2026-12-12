// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('main', () => {
  beforeEach(() => {
    vi.resetModules()
    document.body.innerHTML = '<div id="root"></div>'
    window.history.pushState({}, '', '/')
    vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }))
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

  it('en producción pone el tema del sistema y activa su botón', async () => {
    vi.stubEnv('DEV', false)
    vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: true }))
    document.body.innerHTML = '<button class="tema" aria-pressed="false"></button>'
    await import('../src/main.js')
    expect(document.documentElement.dataset.tema).toBe('claro')
    expect(document.querySelector('.tema').getAttribute('aria-pressed')).toBe('true')
  })

  it('en producción activa los botones de copiar del HTML prerenderizado', async () => {
    vi.stubEnv('DEV', false)
    const writeText = vi.fn().mockResolvedValue()
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    document.body.innerHTML =
      '<main><div class="ficha"><ol><li><code>x</code><button data-copiar="x"><span class="copiar-texto">Copiar</span></button></li></ol><p role="status"></p></div></main>'
    await import('../src/main.js')
    document.querySelector('button').click()
    expect(writeText).toHaveBeenCalledWith('x')
  })

  it('en producción cierra en el teléfono los desplegables que llegan abiertos', async () => {
    vi.stubEnv('DEV', false)
    vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: true }))
    document.body.innerHTML = '<details data-desplegable open><summary>Pregunta</summary><p>Respuesta</p></details>'
    await import('../src/main.js')
    expect(document.querySelector('details').open).toBe(false)
  })

  it('en producción deja cada escena esperando a entrar en pantalla y activa el botón «siguiente»', async () => {
    vi.stubEnv('DEV', false)
    const observar = vi.fn()
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe = observar
        unobserve() {}
      },
    )
    document.body.innerHTML =
      '<section id="a" data-guia="A"><figure class="grafico" data-escena=""></figure></section><section id="b" data-guia="B"></section><a class="siguiente" hidden><span class="siguiente-texto"></span></a>'
    await import('../src/main.js')
    const grafico = document.querySelector('.grafico')
    expect(grafico.dataset.escena).toBe('espera')
    expect(observar).toHaveBeenCalledWith(grafico)
    for (const tramo of document.querySelectorAll('[data-guia]')) expect(observar).toHaveBeenCalledWith(tramo)
  })

  it('en producción, cambiar de idioma conserva la sección', async () => {
    vi.stubEnv('DEV', false)
    location.hash = '#informe'
    document.body.innerHTML = '<a hreflang="en" href="/en">English</a>'
    document.body.addEventListener('click', (evento) => evento.preventDefault())
    await import('../src/main.js')
    document.querySelector('a').click()
    expect(document.querySelector('a').hash).toBe('#informe')
  })

  it('en producción sigue las secciones del índice de la documentación', async () => {
    vi.stubEnv('DEV', false)
    const observar = vi.fn()
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe = observar
      },
    )
    document.body.innerHTML = '<nav class="indice"><a href="#a">A</a></nav><section id="a"></section>'
    await import('../src/main.js')
    expect(observar).toHaveBeenCalledWith(document.getElementById('a'))
  })
})
