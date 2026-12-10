import { readFileSync, statSync } from 'node:fs'

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { COMANDOS, USO } from '../../src/components/Ficha.jsx'
import { ANCLAS } from '../../src/components/Pagina.jsx'
import Inicio, {
  CIFRAS,
  CODIGO,
  COMPARACION,
  CORRIDA,
  DESENLACES,
  FRICCIONES,
  PASOS,
  PERDIDA,
  POBLACION,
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

  const portada = html.slice(html.indexOf('<section class="portada">'), html.indexOf('</section>'))

  it('ordena la portada como se ve: qué es, Óscar, cómo empezar bajo Óscar y las cifras', () => {
    const orden = ['<h1>', 'class="bajada"', 'class="lamina"', 'class="ficha"', 'class="cifras"'].map((marca) =>
      portada.indexOf(marca),
    )
    expect(orden.every((posicion) => posicion > 0)).toBe(true)
    expect([...orden].sort((a, b) => a - b)).toEqual(orden)
  })

  it('dice en la bajada qué es Statfish antes de nombrar a Óscar', () => {
    expect(portada).toMatch(/<p class="bajada">Un plugin de Claude Code que lee tu repositorio y simula a miles de personas/)
  })

  it('pone en la portada todo lo que hace falta para empezar: instalar y la primera pregunta', () => {
    for (const comando of [...COMANDOS, USO]) expect(portada).toContain(`data-copiar="${comando.replaceAll('"', '&quot;')}"`)
  })

  it('resume en la portada tres cifras, cada una destacada y con su texto', () => {
    expect(CIFRAS).toHaveLength(3)
    for (const [cifra, texto] of CIFRAS) expect(portada).toContain(`<li><strong>${cifra}</strong> ${texto}</li>`)
  })

  it('muestra la ficha una sola vez, en la portada, y es el destino de «Instalar»', () => {
    expect(portada).toContain('<div class="ficha" id="instalar"')
    expect(html.match(/class="ficha" id=/g)).toHaveLength(1)
    expect(html.match(/data-copiar=/g)).toHaveLength(COMANDOS.length + 1)
  })

  it('no cierra con un panel: el llamado a instalar vive en el pie', () => {
    expect(html).not.toContain('class="cierre"')
    expect(html.indexOf('<footer')).toBeLessThan(html.indexOf('Pon a Óscar a investigar tu repo'))
  })

  it('ordena las secciones para quien llega: cómo empezar, cómo funciona, el informe, la comparación y preguntas', () => {
    const orden = ['instalar', 'metodo', 'informe', 'enjambre', 'preguntas'].map((id) => html.indexOf(` id="${id}"`))
    expect(orden.every((posicion) => posicion > 0)).toBe(true)
    expect([...orden].sort((a, b) => a - b)).toEqual(orden)
  })

  it('muestra a Óscar con la foto real, con medidas y descripción', () => {
    expect(html).toMatch(/<img src="\/oscar-lamina\.webp" width="554" height="330" alt="Óscar, un pez óscar albino[^"]+"/)
  })

  it('la copia que se enfoca al cargar es la misma foto, decorativa y justo después de la real', () => {
    expect(html).toContain(
      'fetchPriority="high"/><img class="velo" src="/oscar-lamina.webp" width="554" height="330" alt="" aria-hidden="true"/></div>',
    )
  })

  it('muestra a Óscar limpio, sin nada encima de la foto, y con su especie en el epígrafe', () => {
    const lamina = html.slice(html.indexOf('<figure class="lamina">'), html.indexOf('</figure>'))
    expect(lamina.match(/<img /g)).toHaveLength(2)
    expect(lamina).not.toMatch(/<span/)
    expect(lamina).toContain('<figcaption>Óscar (<i>Astronotus ocellatus</i>), investigador de Statfish</figcaption>')
  })

  it('destaca la comparación con un enjambre: es la única sección en panel', () => {
    expect(html).toContain('<section class="seccion destacada" id="enjambre"')
    expect(html.match(/class="seccion destacada"/g)).toHaveLength(1)
  })

  it('el gráfico y las fricciones del informe son hijos de la sección, para ubicarse en su grilla', () => {
    const informe = html.slice(html.indexOf('<section class="seccion informe" id="informe"'), html.indexOf('id="enjambre"'))
    expect(informe).toMatch(/<\/p><figure class="grafico">[\s\S]*<\/figure><div class="fricciones">[\s\S]*<\/ul><\/div><\/section>/)
    expect(html.match(/class="[^"]*\binforme\b/g)).toEqual(['class="seccion informe'])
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

  it('explica el método en sus pasos, en orden, empezando por la pregunta', () => {
    const posiciones = PASOS.map(({ titulo }) => html.indexOf(`<h3>${titulo}</h3>`))
    expect(posiciones.every((p) => p > 0)).toBe(true)
    expect([...posiciones].sort((a, b) => a - b)).toEqual(posiciones)
    expect(PASOS[0].titulo).toBe('Le haces una pregunta')
  })

  it('deja lo técnico de un paso aparte, después de su explicación simple', () => {
    const conDetalle = PASOS.filter(({ detalle }) => detalle)
    expect(conDetalle.length).toBeGreaterThan(0)
    for (const { texto, detalle } of conDetalle) expect(html).toContain(`<p>${texto}</p><p class="detalle">${detalle}</p>`)
    expect(html.match(/class="detalle"/g)).toHaveLength(conDetalle.length)
  })

  it('rotula la corrida de ejemplo como ilustrativa', () => {
    expect(html).toContain('Las cifras son ilustrativas')
  })

  it('dice en cada paso quién lo hace: tú, Claude Code o el motor', () => {
    expect(PASOS.map(({ quien }) => quien)).toEqual([
      'Tú, en Claude Code',
      'Claude Code lee',
      'El motor sortea, sin LLM',
      'El motor escribe, sin red',
    ])
    for (const { quien, titulo } of PASOS) expect(html).toContain(`<p class="paso-quien">${quien}</p><h3>${titulo}</h3>`)
  })

  it('acompaña cada paso con su viñeta, después de su texto', () => {
    const metodo = html.slice(html.indexOf('id="metodo"'), html.indexOf('id="informe"'))
    expect(metodo.match(/<li><div class="paso-texto">/g)).toHaveLength(PASOS.length)
    expect(metodo.match(/<\/div><figure class="ficha vineta">/g)).toHaveLength(PASOS.length)
  })

  it('las viñetas cuentan la corrida de ejemplo: la pregunta, la fricción, la población y el informe', () => {
    expect(html).toContain(`<code>${CORRIDA.pregunta.replaceAll('"', '&quot;')}</code>`)
    expect(html).toContain(`<span class="friccion-id">R3 · src/index.html:18</span>`)
    expect(html).toContain(`<span>semilla ${CORRIDA.semilla}</span>`)
    expect(html).toContain(`<code>${CORRIDA.carpeta}</code>`)
    expect(CORRIDA.reproducida.startsWith('statfish reproducir: ')).toBe(true)
  })

  it('la pregunta de ejemplo usa el mismo skill que la ficha para instalar y usar', () => {
    expect(CORRIDA.pregunta).toMatch(/^\/statfish:simular "¿[^"]+\?"$/)
    expect(CORRIDA.carpeta).toMatch(/^statfish\/\d{4}-\d{2}-\d{2}-[\w-]+\/$/)
  })

  it('el código de ejemplo contiene la línea de su fricción, y es la que se marca', () => {
    const linea = Number(CODIGO.friccion.evidencia.split(':')[1])
    expect(CODIGO.friccion.id).toBe('R3')
    expect(linea).toBeGreaterThanOrEqual(CODIGO.desde)
    expect(linea).toBeLessThan(CODIGO.desde + CODIGO.lineas.length)
    expect(html).toContain(`<li class="marcada"><span class="codigo-numero">${linea}</span>`)
  })

  it('la población redondea las medianas de los desenlaces a 100 personas, una marca por desenlace', () => {
    expect(POBLACION.map(({ personas }) => personas)).toEqual([47, 13, 3, 37])
    expect(POBLACION.reduce((suma, { personas }) => suma + personas, 0)).toBe(100)
    expect(new Set(POBLACION.map(({ marca }) => marca)).size).toBe(DESENLACES.length)
    POBLACION.forEach(({ nombre }, i) => expect(nombre).toBe(DESENLACES[i].nombre))
    expect(html.match(/<span class="persona [\w-]+"><\/span>/g)).toHaveLength(100 + POBLACION.length)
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
      expect(p10).toBeLessThan(p90)
    }
    expect(html).toContain('<span class="desenlace-valor">47,2</span>')
    expect(html).toContain('aria-label="47,2, de 29,8 a 67,8"')
    expect(html).toContain('style="left:29.8%;width:38%;--mediana:45.78947368421053%"')
    expect(html.match(/<span class="punto"/g)).toHaveLength(DESENLACES.length + 1)
  })

  it('cada banda sabe dónde cae su mediana, para abrirse desde ahí', () => {
    const medianas = [...html.matchAll(/--mediana:([\d.]+)%/g)].map(([, valor]) => Number(valor))
    expect(medianas).toHaveLength(DESENLACES.length + 1)
    ;[...DESENLACES, PERDIDA].forEach(({ p50, p10, p90 }, i) => {
      expect(medianas[i]).toBeCloseTo(((p50 - p10) / (p90 - p10)) * 100, 10)
    })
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

  it('deja cada respuesta a la vista, junto a su pregunta, sin nada que abrir', () => {
    expect(html).not.toContain('<details')
    expect(html).toContain('<dl class="preguntas">')
    for (const [pregunta, respuesta] of PREGUNTAS) expect(html).toContain(`<div><dt>${pregunta}</dt><dd>${respuesta}</dd></div>`)
  })

  it('enlaza cada sección del menú y la acción de instalar a un id que existe', () => {
    for (const [id] of ANCLAS) expect(html).toMatch(new RegExp(`<section class="seccion[ \\w]*" id="${id}"`))
    expect(html).toContain('<div class="ficha" id="instalar"')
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
