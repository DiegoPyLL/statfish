import { readFileSync, statSync } from 'node:fs'

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { COMANDOS, simular } from '../../src/components/Ficha.jsx'
import { Idioma } from '../../src/components/Idioma.jsx'
import { ANCLAS } from '../../src/components/Pagina.jsx'
import es from '../../src/idiomas/es.js'
import { TEXTOS } from '../../src/idiomas/textos.js'
import { IDIOMAS } from '../../src/lib/idiomas.js'
import Documentacion from '../../src/paginas/Documentacion.jsx'
import Inicio, {
  CITAS_PERFIL,
  CORRIDA,
  DESENLACES,
  FOTO_OSCAR,
  FRICCIONES,
  LOTES,
  PERDIDA,
  POBLACION,
  RENDER,
  TAMANOS_OSCAR,
} from '../../src/paginas/Inicio.jsx'
import NoEncontrada from '../../src/paginas/NoEncontrada.jsx'
import { leerPublico, medidas, tieneAlfa } from '../imagenes.js'

const { cifras: CIFRAS, comparacion: COMPARACION, metodo, preguntas, vinetas } = es
const PASOS = metodo.pasos
const USO = simular(es.ficha.uso)
const PREGUNTA = simular(vinetas.pregunta.texto)

// La documentación no está: sus referencias y su código usan punto y coma. Sus
// guías tienen la misma regla en tests/documentacion/secciones.test.js.
describe.each([
  ['Inicio', Inicio],
  ['NoEncontrada', NoEncontrada],
])('%s', (_nombre, Pagina) => {
  const html = renderToStaticMarkup(<Pagina />)

  it('su h1 es el de su portada', () => {
    expect(html).toMatch(/<section class="portada[^"]*"[^>]*><h1>[^<]+<\/h1>/)
  })

  it('no usa punto y coma en el texto ni en los textos alternativos', () => {
    const alternativos = [...html.matchAll(/ alt="([^"]*)"/g)].map(([, alt]) => alt)
    const texto = [html.replace(/<[^>]*>/g, ' '), ...alternativos].join(' ')
    expect(texto.replace(/&[#\w]+;/g, '')).not.toContain(';')
  })
})

describe.each([
  ['Inicio', Inicio],
  ['Documentacion', Documentacion],
  ['NoEncontrada', NoEncontrada],
])('%s', (_nombre, Pagina) => {
  const html = renderToStaticMarkup(<Pagina />)

  it('tiene un único h1', () => {
    expect(html.match(/<h1[ >]/g)).toHaveLength(1)
  })

  it('va dentro del marco de la página: salto, main y pie', () => {
    expect(html).toContain('href="#contenido"')
    expect(html).toContain('<main id="contenido"')
    expect(html).toContain('<footer class="pie">')
  })

  it('abre en otra pestaña cada enlace que sale del sitio, y ninguno de los que se quedan en él', () => {
    const enlaces = [...html.matchAll(/<a [^>]*>/g)].map(([etiqueta]) => etiqueta)
    const externos = enlaces.filter((etiqueta) => / href="https?:/.test(etiqueta))
    const internos = enlaces.filter((etiqueta) => / href="[/#]/.test(etiqueta))
    expect(externos.length + internos.length).toBe(enlaces.length)
    expect(externos.length).toBeGreaterThan(0)
    expect(internos.length).toBeGreaterThan(0)
    for (const etiqueta of externos) expect(etiqueta, etiqueta).toMatch(/ target="_blank" rel="noopener">$/)
    for (const etiqueta of internos) expect(etiqueta, etiqueta).not.toMatch(/ target=| rel=/)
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

  const portada = html.slice(html.indexOf('<section class="portada'), html.indexOf('</section>'))
  const instalar = html.slice(html.indexOf('<section class="instalar'), html.indexOf('id="metodo"'))

  it('es un recorrido: cada tramo tiene su id y su nombre para el botón «siguiente», en el orden de la página', () => {
    const tramos = [...html.matchAll(/ id="([\w-]+)" data-guia="([^"]+)"/g)].map(([, id, nombre]) => [id, nombre])
    expect(tramos).toEqual([
      ['inicio', 'Inicio'],
      ['instalar', 'Instalar'],
      ['metodo', 'Cómo funciona'],
      ['informe', 'El informe'],
      ['enjambre', 'La comparación'],
      ['preguntas', 'Preguntas'],
    ])
  })

  it('cada tramo es una pantalla que centra su contenido, salvo «Cómo funciona», que es el mazo', () => {
    const pantallas = [...html.matchAll(/<section class="([^"]*\bpantalla\b[^"]*)" id="([\w-]+)"/g)].map(([, , id]) => id)
    expect(pantallas).toEqual(['inicio', 'instalar', 'informe', 'enjambre', 'preguntas'])
    expect(html).toContain('<section class="seccion metodo" id="metodo"')
  })

  it('trae el botón «siguiente» oculto, rumbo a la pantalla de instalar: el script lo muestra y lo mueve', () => {
    expect(html).toContain(
      '<a class="siguiente" href="#instalar" hidden=""><span class="siguiente-texto">Instalar</span></a></main>',
    )
  })

  it('ordena la portada como se ve: qué es y Óscar; después, cómo empezar y las cifras', () => {
    const orden = ['<h1>', 'class="bajada"', 'class="lamina"'].map((marca) => portada.indexOf(marca))
    expect(orden.every((posicion) => posicion > 0)).toBe(true)
    expect([...orden].sort((a, b) => a - b)).toEqual(orden)
    expect(instalar.indexOf('class="ficha"')).toBeLessThan(instalar.indexOf('class="cifras"'))
  })

  it('dice en la bajada qué es Statfish antes de nombrar a Óscar', () => {
    expect(portada).toMatch(/<p class="bajada">Un plugin de Claude Code que lee tu repositorio y simula a miles de personas/)
  })

  it('pone en la pantalla de instalar todo lo que hace falta para empezar: instalar y la primera pregunta', () => {
    for (const comando of [...COMANDOS, USO]) expect(instalar).toContain(`data-copiar="${comando.replaceAll('"', '&quot;')}"`)
  })

  it('resume bajo la ficha tres cifras, cada una destacada y con su texto', () => {
    expect(CIFRAS).toHaveLength(3)
    for (const [cifra, texto] of CIFRAS) expect(instalar).toContain(`<li><strong>${cifra}</strong> ${texto}</li>`)
  })

  it('muestra la ficha una sola vez, y su pantalla es el destino de «Instalar», nombrada por el título de la ficha', () => {
    expect(html).toContain(
      '<section class="instalar pantalla" id="instalar" data-guia="Instalar" aria-labelledby="ficha-instalar-titulo"><div class="ficha" id="ficha-instalar"',
    )
    expect(html).toContain('<span id="ficha-instalar-titulo">Instalar y usar</span>')
    expect(html.match(/class="ficha" id=/g)).toHaveLength(1)
    expect(html.match(/data-copiar=/g)).toHaveLength(COMANDOS.length + 1)
  })

  it('no cierra con un panel: el llamado a instalar vive en el pie', () => {
    expect(html).not.toContain('class="cierre"')
    expect(html.indexOf('<footer')).toBeLessThan(html.indexOf('Pon a Óscar\na investigar\ntu repo'))
  })

  it('ordena las secciones para quien llega: cómo empezar, cómo funciona, el informe, la comparación y preguntas', () => {
    const orden = ['instalar', 'metodo', 'informe', 'enjambre', 'preguntas'].map((id) => html.indexOf(` id="${id}"`))
    expect(orden.every((posicion) => posicion > 0)).toBe(true)
    expect([...orden].sort((a, b) => a - b)).toEqual(orden)
  })

  const variantes = (formato) => FOTO_OSCAR.anchos.map((ancho) => `/oscar-${ancho}.${formato} ${ancho}w`).join(', ')

  it('muestra a Óscar en AVIF y, si no, en WebP, con medidas, descripción y prioridad: es lo primero que se ve', () => {
    expect(portada).toContain(
      `<figure class="lamina"><picture class="lamina-foto"><source type="image/avif" srcSet="${variantes('avif')}" sizes="${TAMANOS_OSCAR}"/><img src="/oscar-960.webp" srcSet="${variantes('webp')}" sizes="${TAMANOS_OSCAR}" width="${FOTO_OSCAR.ancho}" height="${FOTO_OSCAR.alto}" alt="${es.portada.alt}" fetchPriority="high"/></picture>`,
    )
    expect(es.portada.alt).toMatch(/^Óscar, un pez óscar/)
    expect(TAMANOS_OSCAR).toBe('(min-width: 64rem) 42vw, calc(100vw - 2.5rem)')
  })

  it('muestra a Óscar limpio, sin nada encima de la foto, con su especie y el crédito de la foto en el epígrafe', () => {
    const lamina = html.slice(html.indexOf('<figure class="lamina">'), html.indexOf('</figure>'))
    expect(lamina.match(/<img /g)).toHaveLength(1)
    expect(lamina.slice(0, lamina.indexOf('</picture>'))).not.toMatch(/<span/)
    expect(lamina).toContain(
      `<figcaption>Óscar (<i>Astronotus ocellatus</i>), investigador de Statfish · Foto: <a href="${FOTO_OSCAR.fuente}" target="_blank" rel="noopener">${FOTO_OSCAR.autor}<span class="oculto"> (se abre en otra pestaña)</span></a>, Pexels</figcaption>`,
    )
    expect(FOTO_OSCAR.fuente).toMatch(/^https:\/\/www\.pexels\.com\/photo\/[\w-]+\/$/)
  })

  it('el titular no se anima ni espera nada: es lo que se lee de inmediato', () => {
    expect(portada).toMatch(/<h1>Simula miles de usuarios desde tu código, en una tanda\.<\/h1>/)
  })

  it('destaca la comparación con un enjambre: es la única sección en panel', () => {
    expect(html).toContain('<section class="seccion destacada pantalla" id="enjambre"')
    expect(html.match(/class="seccion destacada[ "]/g)).toHaveLength(1)
  })

  it('el gráfico y las fricciones del informe son hijos de la sección, para ubicarse en su grilla', () => {
    const informe = html.slice(html.indexOf('<section class="seccion informe pantalla" id="informe"'), html.indexOf('id="enjambre"'))
    expect(informe).toMatch(
      /<\/p><figure class="grafico" data-escena="">[\s\S]*<\/figure><div class="fricciones">[\s\S]*<\/ul><\/div><\/section>/,
    )
    expect(html.match(/class="[^"]*\binforme\b/g)).toEqual(['class="seccion informe'])
  })

  it('compara con un enjambre fila por fila, con encabezados de fila y de columna', () => {
    expect(html.match(/<th scope="row">/g)).toHaveLength(COMPARACION.filas.length)
    expect(html.match(/<th scope="col">/g)).toHaveLength(3)
    for (const [aspecto, enjambre, statfish] of COMPARACION.filas) {
      expect(html).toContain(`<th scope="row">${aspecto}</th><td>${enjambre}</td><td>${statfish}</td>`)
    }
  })

  it('los nombres de las columnas van una sola vez, en el encabezado, no repetidos en cada celda', () => {
    expect(html).not.toContain('data-l=')
    for (const columna of COMPARACION.columnas) expect(html).toContain(`<th scope="col">${columna}</th>`)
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

  it('define las ocho etapas de una corrida, una tarjeta por etapa, y lo dice en la entrada', () => {
    expect(PASOS).toHaveLength(8)
    expect(html).toContain('<p class="entrada">Una corrida pasa por ocho etapas, de tu pregunta al informe.')
    expect(PASOS.map(({ titulo }) => titulo)).toEqual([
      'Le haces una pregunta',
      'Explora tu código por lotes',
      'Junta lo descubierto',
      'Arma los perfiles desde tu código',
      'Revisa que cada persona tenga sentido',
      'Mira qué se ve en cada pantalla',
      'Simula a miles de personas',
      'Te entrega el informe',
    ])
  })

  it('dice en cada etapa quién la hace: tú, Claude Code, el render o el motor', () => {
    expect(PASOS.map(({ quien }) => quien)).toEqual([
      'Tú, en Claude Code',
      'Claude Code lee',
      'El motor une',
      'Claude Code declara, el motor calcula',
      'Claude Code revisa',
      'El render mide, si tu sitio corre',
      'El motor sortea, sin LLM',
      'El motor escribe, sin red',
    ])
    for (const { quien, titulo } of PASOS) {
      expect(html).toContain(`<summary><span class="paso-quien">${quien}</span><h3>${titulo}</h3></summary>`)
    }
  })

  it('explica que los perfiles parten de una base y que la búsqueda en el código les suma rasgos', () => {
    const perfiles = PASOS.find(({ titulo }) => titulo === 'Arma los perfiles desde tu código')
    expect(perfiles.texto).toMatch(/^Cada perfil parte de una base de nueve rasgos/)
    expect(perfiles.texto).toContain('La búsqueda en tu código le suma los que tu producto distingue.')
    expect(vinetas.perfil.rasgos.map(([rasgo]) => rasgo)).toEqual([
      'Género',
      'Edad',
      'Nivel socioeconómico',
      'Nivel tecnológico',
      'Ubicación',
      'Objetivo',
      'Necesidad',
      'Dispositivo',
      'Pantalla',
    ])
    expect(html).toContain('<p class="rasgos-titulo">La base: 9 rasgos, en su combinación más común</p>')
  })

  it('cada rasgo que sumó la búsqueda cita el archivo:línea del código que lo distingue', () => {
    expect(CITAS_PERFIL).toHaveLength(vinetas.perfil.rasgosSumados.length)
    for (const [i, [rasgo, valor]] of vinetas.perfil.rasgosSumados.entries()) {
      const cita = CITAS_PERFIL[i]
      expect(cita).toMatch(/^src\/[\w./-]+:\d+$/)
      expect(html).toContain(`<dt>${rasgo}</dt><dd>${valor} <code>${cita}</code></dd>`)
    }
  })

  it('cierra el mazo con la etapa opcional de calibración y su skill', () => {
    expect(html).toMatch(/<\/ol><p class="nota">Hay una etapa más, opcional: [^<]+<code>\/statfish:calibrar<\/code> corrige los supuestos/)
  })

  it('las viñetas nuevas no traen cifras: muestran reglas, rasgos y botones, nunca porcentajes', () => {
    const { descubrimientos, coherencia, render, perfil, lotes } = vinetas
    const textos = [descubrimientos.pie, coherencia.pie, render.pie, perfil.rasgos, perfil.rasgosSumados, coherencia.filas, render.filas, lotes.hallazgos].flat(2)
    for (const texto of textos) expect(texto, texto).not.toMatch(/%|\d+ de cada|de cada \d/)
  })

  it('el render mira los botones de las fricciones de la página: el de R3, dentro del menú', () => {
    expect(RENDER.titulo).toBe('render/inicio/360x800')
    expect(html).toContain('<dt><code>#cta-agendar-cabecera</code></dt><dd>no se ve: queda dentro del menú</dd>')
    expect(html).toContain(`<code>${RENDER.titulo}</code>`)
  })

  it('acompaña cada paso con su viñeta, después de su texto', () => {
    const metodo = html.slice(html.indexOf('id="metodo"'), html.indexOf('id="informe"'))
    expect(metodo.match(/<\/details><figure class="ficha vineta" data-escena="">/g)).toHaveLength(PASOS.length)
  })

  it('cada etapa es un desplegable que llega abierto: sin script se lee entera', () => {
    const metodo = html.slice(html.indexOf('id="metodo"'), html.indexOf('id="informe"'))
    expect(metodo.match(/<li style="--i:\d"><details class="paso-texto" data-desplegable="" open="">/g)).toHaveLength(PASOS.length)
    for (const { texto, detalle } of PASOS) {
      expect(metodo).toContain(`</summary><p>${texto}</p><p class="detalle">${detalle}</p></details>`)
    }
  })

  it('apila las etapas como un mazo: la lista sabe cuántas son y cada tarjeta su lugar, de 0 a 7', () => {
    expect(html).toContain(`<ol class="pasos" style="--pasos:${PASOS.length}">`)
    expect([...html.matchAll(/<li style="--i:(\d+)">/g)].map(([, i]) => Number(i))).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
  })

  it('cada viñeta y el gráfico son escenas: cuentan lo suyo la primera vez que se ven', () => {
    expect(html.match(/data-escena=""/g)).toHaveLength(PASOS.length + 1)
  })

  it('las viñetas cuentan la corrida de ejemplo, de la pregunta al informe', () => {
    expect(html).toContain(`<code style="--letras:${PREGUNTA.length}">${PREGUNTA.replaceAll('"', '&quot;')}</code>`)
    expect(html).toContain('<code>descubrimientos/lotes/</code>')
    expect(html).toContain('<code>descubrimientos/</code>')
    expect(html).toContain(`<span>${vinetas.perfil.nombre}</span>`)
    expect(html).toContain('<code>modelo.toml</code>')
    expect(html).toContain(`<span>semilla ${CORRIDA.semilla}</span>`)
    expect(html).toContain(`<code>${CORRIDA.carpeta}</code>`)
    expect(vinetas.carpeta.pie.startsWith('statfish reproducir: ')).toBe(true)
    expect(vinetas.carpeta.archivos).toHaveLength(CORRIDA.archivos.length)
  })

  it('la pregunta de ejemplo usa el mismo skill que la ficha para instalar y usar', () => {
    expect(PREGUNTA).toMatch(/^\/statfish:simular "¿[^"]+\?"$/)
    expect(CORRIDA.carpeta).toMatch(/^statfish\/\d{4}-\d{2}-\d{2}-[\w-]+\/$/)
  })

  it('cada lote lee sus propios archivos y cita solo líneas de ellos', () => {
    const archivos = LOTES.flatMap(({ archivos }) => archivos)
    expect(new Set(archivos).size).toBe(archivos.length)
    for (const { archivos, hallazgos } of LOTES) {
      for (const [, cita] of hallazgos) {
        expect(cita).toMatch(/^src\/[\w./-]+:\d+$/)
        expect(archivos).toContain(cita.split(':')[0])
      }
    }
  })

  it('los descubrimientos son los lotes unidos: un archivo por categoría que busca el explorador', () => {
    const categorias = LOTES.flatMap(({ hallazgos }) => hallazgos.map(([categoria]) => categoria))
    expect(new Set(categorias).size).toBe(categorias.length)
    for (const categoria of categorias) expect(['objetivos', 'pantallas', 'reglas', 'entorno', 'audiencia']).toContain(categoria)
    expect(vinetas.lotes.hallazgos).toHaveLength(categorias.length)
    categorias.forEach((categoria, i) => {
      const texto = vinetas.lotes.hallazgos[i]
      expect(html).toContain(`<div><dt>${categoria}</dt><dd>${texto}</dd>`)
      expect(html).toContain(`<div><dt><code>${categoria}.toml</code></dt><dd>${texto}</dd></div>`)
    })
    expect(html).toContain('<code>reglas.toml</code></dt><dd>el nombre no admite guion ni apóstrofo</dd>')
  })

  it('la regla del nombre que encontró un lote es la que el perfil suma, con la misma cita', () => {
    const [, cita] = LOTES.flatMap(({ hallazgos }) => hallazgos).find(([categoria]) => categoria === 'reglas')
    expect(html).toContain(`<dt>Nombre con guion o apóstrofo</dt><dd>no <code>${cita}</code></dd>`)
  })

  it('la población redondea las medianas de los desenlaces a 100 personas, una marca por desenlace', () => {
    expect(POBLACION.map(({ personas }) => personas)).toEqual([47, 13, 3, 37])
    expect(POBLACION.reduce((suma, { personas }) => suma + personas, 0)).toBe(100)
    expect(new Set(POBLACION.map(({ marca }) => marca)).size).toBe(DESENLACES.length)
    expect(html.match(/<span class="persona [\w-]+"><\/span>/g)).toHaveLength(100 + POBLACION.length)
  })

  it('el titular del gráfico dice qué desenlace mide y con su intervalo', () => {
    const [logra] = DESENLACES
    expect(html).toContain(
      `<h3>En el ejemplo, 47,2 de cada 100 logran su objetivo por la ruta prevista (de 29,8 a 67,8)</h3>`,
    )
    expect([logra.p50, logra.p5, logra.p95]).toEqual([47.2, 29.8, 67.8])
  })

  // Las cifras de Taller Brisa, con la semilla 20261203: el valor del modelo y
  // el p5 y el p95 de sus 100 sorteos de los supuestos.
  it('da los desenlaces y la pérdida de la corrida de ejemplo, de p5 a p95', () => {
    expect([...DESENLACES, PERDIDA].map(({ p50, p5, p95 }) => [p50, p5, p95])).toEqual([
      [47.2, 29.8, 67.8],
      [12.8, 4.8, 21.7],
      [3.2, 0.7, 6.2],
      [36.7, 24.8, 51.1],
      [21.5, 10, 35.4],
    ])
    expect(html).toContain('el rango probable (de p5 a p95)')
  })

  it('da cada fricción con la pérdida de la corrida de ejemplo, de p5 a p95', () => {
    expect(FRICCIONES.map(({ id }) => id)).toEqual(['R4', 'R3'])
    expect(html).toContain('105,6 de cada 1.000 llegadas se van (de 23,9 a 205,9)')
    expect(html).toContain('93,5 de cada 1.000 llegadas se van (de 35,2 a 165,2)')
  })

  it('dibuja cada desenlace con su mediana, su banda y una descripción en texto', () => {
    for (const { p50, p5, p95 } of [...DESENLACES, PERDIDA]) {
      expect(p5).toBeLessThanOrEqual(p50)
      expect(p50).toBeLessThanOrEqual(p95)
      expect(p5).toBeLessThan(p95)
    }
    expect(html).toContain('<span class="desenlace-valor">47,2</span>')
    expect(html).toContain('aria-label="47,2, de 29,8 a 67,8"')
    expect(html).toContain('style="left:29.8%;width:38%;--mediana:45.78947368421053%"')
    expect(html.match(/<span class="punto"/g)).toHaveLength(DESENLACES.length + 1)
  })

  it('cada banda sabe dónde cae su mediana, para abrirse desde ahí', () => {
    const medianas = [...html.matchAll(/--mediana:([\d.]+)%/g)].map(([, valor]) => Number(valor))
    expect(medianas).toHaveLength(DESENLACES.length + 1)
    ;[...DESENLACES, PERDIDA].forEach(({ p50, p5, p95 }, i) => {
      expect(medianas[i]).toBeCloseTo(((p50 - p5) / (p95 - p5)) * 100, 10)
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

  it('cada pregunta es un desplegable que llega abierto, con su respuesta a la vista', () => {
    const lista = html.slice(html.indexOf('<div class="preguntas">'), html.indexOf('</section>', html.indexOf('id="preguntas"')))
    expect(lista.match(/<details data-desplegable="" open="">/g)).toHaveLength(preguntas.lista.length)
    for (const [pregunta, respuesta] of preguntas.lista) {
      expect(lista).toContain(`<details data-desplegable="" open=""><summary><h3>${pregunta}</h3></summary><p>${respuesta}</p></details>`)
    }
  })

  it('enlaza cada sección del menú y la acción de instalar a un id que existe', () => {
    for (const id of ANCLAS) expect(html).toMatch(new RegExp(`<section class="seccion[ \\w]*" id="${id}"`))
    expect(html).toContain('<section class="instalar pantalla" id="instalar"')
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

  it('cada variante de cada imagen existe, mide el ancho que declara y guarda la proporción de su etiqueta', () => {
    const etiquetas = [...html.matchAll(/<picture[^>]*>(.*?)<\/picture>|<img [^>]*>/g)].map(([etiqueta]) => etiqueta)
    expect(etiquetas.length).toBeGreaterThan(0)
    for (const etiqueta of etiquetas) {
      const [, ancho, alto] = etiqueta.match(/ width="(\d+)" height="(\d+)"/).map(Number)
      const conjuntos = [...etiqueta.matchAll(/srcSet="([^"]+)"/g)].map(([, conjunto]) => conjunto)
      for (const [ruta, descriptor] of conjuntos.flatMap((c) => c.split(', ').map((v) => v.split(' ')))) {
        const [real, realAlto] = medidas(leerPublico(ruta))
        if (descriptor.endsWith('w')) expect(real, ruta).toBe(Number.parseInt(descriptor))
        expect(Math.abs(realAlto / real - alto / ancho), ruta).toBeLessThan(0.01)
      }
    }
  })

  it('no afirma una licencia que el repositorio no declara', () => {
    expect(html.toLowerCase()).not.toMatch(/open source|código abierto|gratis/)
  })
})

describe('fotos de Óscar', () => {
  // La foto es lo primero que se ve: su peso en AVIF entra en el presupuesto del LCP.
  const PESO_MAXIMO = { 640: 20 * 1024, 800: 25 * 1024, 960: 35 * 1024, 1200: 50 * 1024, 1440: 70 * 1024 }
  const archivos = FOTO_OSCAR.anchos.flatMap((ancho) => ['avif', 'webp'].map((formato) => [`/oscar-${ancho}.${formato}`, ancho]))

  it.each(FOTO_OSCAR.anchos)('en AVIF, la de %i pesa lo presupuestado', (ancho) => {
    expect(leerPublico(`/oscar-${ancho}.avif`).length).toBeLessThan(PESO_MAXIMO[ancho])
  })

  it.each(archivos)('%s guarda su procedencia: la foto de Pexels, su autor y sus cambios, con el recorte y el giro', (ruta, ancho) => {
    const { prompt } = JSON.parse(leerPublico(`${ruta}.json`).toString('utf8'))
    expect(prompt).toContain(FOTO_OSCAR.fuente)
    expect(prompt).toContain(FOTO_OSCAR.autor)
    expect(prompt).toContain(`${ancho} px`)
    expect(prompt).toContain('recortado del fondo con BiRefNet')
    expect(prompt).toContain('girado 12° a la izquierda para que nade horizontal')
  })

  // Sin su rectángulo negro, Óscar puede entrar nadando sin tapar nada.
  it.each(archivos)('%s va recortada del fondo: guarda alfa y mide su ancho con la proporción declarada', (ruta, ancho) => {
    const bytes = leerPublico(ruta)
    const [real, alto] = medidas(bytes)
    expect(tieneAlfa(bytes)).toBe(true)
    expect(real).toBe(ancho)
    expect(Math.abs(alto - (ancho * FOTO_OSCAR.alto) / FOTO_OSCAR.ancho)).toBeLessThanOrEqual(1)
  })

  it('la más grande es la que declara las medidas de la etiqueta', () => {
    expect(FOTO_OSCAR.anchos.at(-1)).toBe(FOTO_OSCAR.ancho)
    expect(medidas(leerPublico(`/oscar-${FOTO_OSCAR.ancho}.avif`))).toEqual([FOTO_OSCAR.ancho, FOTO_OSCAR.alto])
  })
})

describe.each(Object.keys(IDIOMAS))('Inicio en %s', (codigo) => {
  const html = renderToStaticMarkup(
    <Idioma value={{ codigo, base: '/' }}>
      <Inicio />
    </Idioma>,
  )
  const t = TEXTOS[codigo]
  const escapar = (texto) => texto.replaceAll('&', '&amp;').replaceAll('"', '&quot;')

  it('pinta sus textos, y no los de otro idioma', () => {
    for (const texto of [t.portada.titulo, t.metodo.entrada, t.informe.entrada, t.comparacion.nota]) {
      expect(html).toContain(escapar(texto))
    }
    for (const otro of Object.keys(IDIOMAS).filter((c) => c !== codigo)) expect(html, otro).not.toContain(escapar(TEXTOS[otro].metodo.entrada))
  })

  it('no deja una llave sin rellenar', () => {
    expect(html).not.toMatch(/\{\w+\}/)
  })

  it('tiene las mismas secciones, citas y personas que el español', () => {
    // Los términos de la coherencia son palabras, no nombres del motor: se traducen.
    const terminos = Object.values(TEXTOS).flatMap(({ vinetas }) => vinetas.coherencia.filas.map(([termino]) => termino))
    const estructura = (pagina) => ({
      ids: [...pagina.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id),
      codigos: [...pagina.matchAll(/<code[^>]*>([^<]*)<\/code>/g)].map(([, c]) => c).filter((c) => !c.startsWith('/statfish:simular') && !terminos.includes(c)),
      personas: pagina.match(/class="persona /g).length,
      posiciones: [...pagina.matchAll(/style="left:[^"]+"/g)].map(String),
    })
    expect(estructura(html)).toEqual(estructura(renderToStaticMarkup(<Inicio />)))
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

  it('precarga solo las dos fuentes de la primera pantalla, que existen en public/', () => {
    const rutas = [
      ...plantilla.matchAll(/<link rel="preload" href="\/([^"]+)" as="font" type="font\/woff2" crossorigin \/>/g),
    ].map(([, ruta]) => ruta)
    expect(rutas).toEqual(['fonts/newsreader-latin.woff2', 'fonts/hanken-grotesk-latin.woff2'])
    for (const ruta of rutas) expect(statSync(new URL(`../../public/${ruta}`, import.meta.url)).isFile()).toBe(true)
  })
})
