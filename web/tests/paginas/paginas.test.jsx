import { readFileSync, statSync } from 'node:fs'

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { COMANDOS } from '../../src/components/Ficha.jsx'
import Inicio, {
  CLAVE,
  COMPARACION,
  CORRIDA,
  DESENLACES,
  FRICCIONES,
  PASOS,
  PERDIDA,
  PREGUNTAS,
} from '../../src/paginas/Inicio.jsx'
import NoEncontrada from '../../src/paginas/NoEncontrada.jsx'

describe.each([
  ['Inicio', Inicio],
  ['NoEncontrada', NoEncontrada],
])('%s', (_nombre, Pagina) => {
  const html = renderToStaticMarkup(<Pagina />)

  it('tiene un único h1, el de su portada', () => {
    expect(html.match(/<h1[ >]/g)).toHaveLength(1)
    expect(html).toMatch(/<section class="portada"><h1>[^<]+<\/h1>/)
  })

  it('va dentro del marco de la página: salto, main y pie', () => {
    expect(html).toContain('href="#contenido"')
    expect(html).toContain('<main id="contenido">')
    expect(html).toContain('<footer class="pie">')
  })

  it('declara el ancho y el alto de cada imagen', () => {
    for (const [etiqueta] of html.matchAll(/<img [^>]*>/g)) {
      expect(etiqueta, etiqueta).toMatch(/ width="\d+"/)
      expect(etiqueta, etiqueta).toMatch(/ height="\d+"/)
      expect(etiqueta, etiqueta).toMatch(/ alt="/)
    }
  })
})

describe('Inicio', () => {
  const html = renderToStaticMarkup(<Inicio />)

  it('pone la acción en la portada: los dos comandos con su botón, antes de la lámina', () => {
    const portada = html.slice(html.indexOf('<section class="portada">'), html.indexOf('</section>'))
    for (const comando of COMANDOS) expect(portada).toContain(`data-copiar="${comando}"`)
    expect(portada.indexOf('class="ficha"')).toBeLessThan(portada.indexOf('class="lamina"'))
  })

  it('repite la ficha en el cierre con un id distinto', () => {
    expect(html).toContain('aria-labelledby="ficha-portada"')
    expect(html).toContain('aria-labelledby="ficha-cierre"')
    expect(html.match(/data-copiar=/g)).toHaveLength(COMANDOS.length * 2)
  })

  it('muestra a Óscar con la foto real, con medidas y descripción', () => {
    expect(html).toMatch(/<img src="\/oscar-lamina\.webp" width="554" height="330" alt="Óscar, un pez óscar albino[^"]+"/)
  })

  it('numera un marcador por cada entrada de la clave, decorativo para lectores de pantalla', () => {
    expect(html.match(/<span class="marcador"[^>]*aria-hidden="true">\d<\/span>/g)).toHaveLength(CLAVE.length)
    for (const { parte, texto } of CLAVE) expect(html).toContain(`<li><span><b>${parte}.</b> ${texto}</span></li>`)
    expect(html).toContain('<i>Astronotus ocellatus</i>')
  })

  it('coloca cada marcador dentro de la foto', () => {
    for (const { x, y } of CLAVE) {
      for (const posicion of [x, y]) {
        expect(posicion).toMatch(/^\d+(\.\d+)?%$/)
        expect(Number.parseFloat(posicion)).toBeLessThanOrEqual(100)
      }
    }
  })

  it('compara con un enjambre fila por fila, con encabezados de fila y de columna', () => {
    expect(html.match(/<th scope="row">/g)).toHaveLength(COMPARACION.length)
    expect(html.match(/<th scope="col">/g)).toHaveLength(3)
    for (const [aspecto, enjambre, statfish] of COMPARACION) {
      expect(html).toContain(
        `<th scope="row">${aspecto}</th><td data-l="Enjambre de agentes">${enjambre}</td><td data-l="Statfish">${statfish}</td>`,
      )
    }
  })

  it('rotula las cifras de costo como estimaciones', () => {
    expect(html).toContain('Son estimaciones, no mediciones.')
  })

  it('explica el método en sus pasos, en orden', () => {
    const posiciones = PASOS.map(({ titulo }) => html.indexOf(`<h3>${titulo}</h3>`))
    expect(posiciones.every((p) => p > 0)).toBe(true)
    expect([...posiciones].sort((a, b) => a - b)).toEqual(posiciones)
  })

  it('rotula la corrida de ejemplo como ilustrativa', () => {
    expect(html).toContain('Las cifras son ilustrativas')
  })

  it('muestra la corrida de ejemplo como una ficha de campos, de la pregunta a reproducir', () => {
    expect(html).toContain('<figure class="ficha corrida">')
    for (const [campo, valor] of CORRIDA) expect(html).toContain(`<dt>${campo}</dt><dd><code>${valor.replaceAll('"', '&quot;')}</code></dd>`)
    expect(CORRIDA.at(-1)[1].startsWith('statfish reproducir ')).toBe(true)
  })

  it('el titular del gráfico dice qué desenlace mide y con su intervalo', () => {
    const [logra] = DESENLACES
    expect(html).toContain(
      `<h3>En el ejemplo, 47,2 de cada 100 logran su objetivo por la ruta prevista (de 29,8 a 67,8)</h3>`,
    )
    expect([logra.p50, logra.p10, logra.p90]).toEqual([47.2, 29.8, 67.8])
  })

  it('da cada cifra de fricción con su intervalo', () => {
    for (const { cifra } of FRICCIONES) expect(cifra).toMatch(/\(de [\d.,]+ a [\d.,]+\)$/)
  })

  it('dibuja cada desenlace con su mediana, su banda y una descripción en texto', () => {
    for (const { p50, p10, p90 } of [...DESENLACES, PERDIDA]) {
      expect(p10).toBeLessThanOrEqual(p50)
      expect(p50).toBeLessThanOrEqual(p90)
    }
    expect(html).toContain('<span class="desenlace-valor">47,2</span>')
    expect(html).toContain('aria-label="47,2, de 29,8 a 67,8"')
    expect(html).toContain('style="left:29.8%;width:38%"')
    expect(html.match(/<span class="punto"/g)).toHaveLength(DESENLACES.length + 1)
  })

  it('los desenlaces suman 100 de cada 100, con el redondeo del informe', () => {
    const total = DESENLACES.reduce((suma, { p50 }) => suma + p50, 0)
    expect(Math.abs(total - 100)).toBeLessThanOrEqual(0.2)
  })

  it('marca aparte la pérdida atribuible al código', () => {
    expect(html).toContain('<li class="perdida"><span class="desenlace-nombre">Se pierde por el código</span>')
  })

  it('cita cada fricción con su archivo:línea', () => {
    for (const { evidencia } of FRICCIONES) expect(evidencia).toMatch(/^[\w./-]+:\d+$/)
    for (const { id } of FRICCIONES) expect(html).toContain(`<span class="friccion-id">${id}</span>`)
  })

  it('responde las preguntas con elementos nativos, sin JavaScript', () => {
    expect(html.match(/<details>/g)).toHaveLength(PREGUNTAS.length)
    for (const [pregunta] of PREGUNTAS) expect(html).toContain(`<summary>${pregunta}<svg`)
  })

  it('enlaza cada sección del menú a un id que existe', () => {
    for (const id of ['enjambre', 'metodo', 'preguntas']) expect(html).toContain(`id="${id}"`)
  })

  it('no repite ids', () => {
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('cada imagen que usa existe en public/', () => {
    for (const [, ruta] of html.matchAll(/<img src="\/([^"]+)"/g)) {
      expect(statSync(new URL(`../../public/${ruta}`, import.meta.url)).isFile(), ruta).toBe(true)
    }
  })

  it('no afirma una licencia que el repositorio no declara', () => {
    expect(html.toLowerCase()).not.toMatch(/open source|código abierto|gratis/)
  })
})

describe('NoEncontrada', () => {
  it('dice que la página no existe y lleva de vuelta al inicio', () => {
    const html = renderToStaticMarkup(<NoEncontrada />)
    expect(html).toContain('<h1>Página no encontrada</h1>')
    expect(html).toContain('<a href="/">Volver al inicio</a>')
  })
})

describe('index.html', () => {
  const plantilla = readFileSync(new URL('../../index.html', import.meta.url), 'utf8')

  it('precarga las dos fuentes de la primera pantalla, que existen en public/', () => {
    const rutas = [
      ...plantilla.matchAll(/<link rel="preload" href="\/([^"]+)" as="font" type="font\/woff2" crossorigin \/>/g),
    ].map(([, ruta]) => ruta)
    expect(rutas).toEqual(['fonts/archivo-latin.woff2', 'fonts/jetbrains-mono-latin.woff2'])
    for (const ruta of rutas) expect(statSync(new URL(`../../public/${ruta}`, import.meta.url)).isFile()).toBe(true)
  })
})
