import { readFileSync, readdirSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { GRUPOS } from '../../src/documentacion/secciones.js'
import { decimal } from '../../src/lib/formato.js'
import { leerDocumento } from '../../src/lib/markdown.js'
import { SITIO } from '../../src/lib/meta.js'
import { DESENLACES } from '../../src/paginas/Inicio.jsx'

const PLUGIN = new URL('../../../plugins/statfish/', import.meta.url)
const leer = (ruta) => readFileSync(new URL(ruta, PLUGIN), 'utf8')
const carpeta = (ruta) => readdirSync(new URL(ruta, PLUGIN))

const secciones = GRUPOS.flatMap(({ secciones }) => secciones)
const seccion = (id) => secciones.find((s) => s.id === id)

/** Los apartados `##` de una sección, cada uno con su texto. */
const apartados = (id) =>
  Object.fromEntries(
    seccion(id)
      .markdown.split(/^## /m)
      .slice(1)
      .map((parte) => [parte.slice(0, parte.indexOf('\n')).replaceAll('`', ''), parte]),
  )

describe('GRUPOS', () => {
  it('no repite ids ni archivos, y cada id sirve de ancla', () => {
    for (const campo of ['id', 'archivo']) {
      const valores = secciones.map((s) => s[campo])
      expect(new Set(valores).size, campo).toBe(valores.length)
    }
    for (const { id } of secciones) expect(id).toMatch(/^[a-z]+(-[a-z]+)*$/)
  })

  it.each(secciones.map((s) => [s.archivo, s]))('%s es un documento con título, y lo que omite existe', (_archivo, { markdown, omitir = [] }) => {
    expect(leerDocumento(markdown).cuerpo.length).toBeGreaterThan(0)
    const anclas = leerDocumento(markdown).cuerpo.map(({ ancla }) => ancla)
    for (const apartado of omitir) expect(anclas).toContain(apartado)
  })

  it('publica todas las guías de la carpeta y todas las referencias del plugin', () => {
    const guias = readdirSync(new URL('../../src/documentacion/', import.meta.url)).filter((a) => a.endsWith('.md'))
    expect(secciones.map(({ archivo }) => archivo).sort()).toEqual([...guias, ...carpeta('referencias')].sort())
  })
})

// Lo que se documenta se lee del plugin: si cambia una orden, un skill o un
// patrón y la guía no, estas pruebas fallan.
describe('la documentación sigue al plugin', () => {
  const ordenes = leer('motor/statfish/cli.py')
    .split(/sub\.add_parser\('/)
    .slice(1)
    .map((bloque) => [
      bloque.slice(0, bloque.indexOf("'")),
      [...bloque.matchAll(/add_argument\('(--[\w-]+)'([^\n]*)/g)]
        .filter(([, , resto]) => !resto.includes('SUPPRESS'))
        .map(([, opcion]) => opcion),
    ])
  const opcionesDe = (script) => [...leer(`render/${script}`).matchAll(/a === '(--[\w-]+)'/g)].map(([, opcion]) => opcion)
  const programas = [
    ['statfish-render', opcionesDe('render.mjs')],
    ['statfish-comprobar', opcionesDe('comprobar.mjs')],
  ]
  const documentadas = (apartado) => [...apartado.matchAll(/^\| `(--[\w-]+)` \|/gm)].map(([, opcion]) => opcion)

  it('encuentra las órdenes del motor y de los programas de Node en su código', () => {
    expect(ordenes.length).toBeGreaterThanOrEqual(17)
    for (const [programa, opciones] of programas) expect(opciones, programa).toContain('--url')
    expect(carpeta('bin').sort()).toEqual(['statfish', ...programas.map(([programa]) => programa)].sort())
  })

  it.each(ordenes)('statfish %s está en «Comandos», con todas sus opciones y ninguna de más', (orden, opciones) => {
    const apartado = apartados('comandos')[orden]
    expect(apartado, orden).toBeDefined()
    expect(apartado).toContain(`statfish ${orden}`)
    expect(documentadas(apartado).sort()).toEqual([...opciones].sort())
  })

  it('«Comandos» no documenta órdenes que no existen', () => {
    expect(Object.keys(apartados('comandos')).sort()).toEqual(
      [...ordenes, ...programas].map(([orden]) => orden).sort(),
    )
  })

  it.each(programas)('%s está en «Comandos», con todas sus opciones', (programa, opciones) => {
    expect(documentadas(apartados('comandos')[programa])).toEqual(opciones.filter((o) => o !== '--help'))
  })

  it('«Skills y agentes» nombra cada skill y cada agente del plugin, y «Instalar» también', () => {
    const agentes = carpeta('agents').map((archivo) => archivo.replace('.md', ''))
    for (const skill of carpeta('skills')) {
      expect(apartados('skills')).toHaveProperty([`/statfish:${skill}`])
      expect(seccion('instalar').markdown).toContain(`\`${skill}\``)
    }
    for (const agente of agentes) {
      expect(seccion('skills').markdown).toContain(`\`statfish:${agente}\``)
      expect(seccion('instalar').markdown).toContain(`\`${agente}\``)
    }
  })

  it('«Ampliar» lista cada patrón del catálogo', () => {
    const patrones = carpeta('datos/patrones').filter((archivo) => archivo.startsWith('P-'))
    const listados = [...seccion('ampliar').markdown.matchAll(/^\| `(P-[\w-]+)` \|/gm)].map(([, id]) => `${id}.toml`)
    expect(listados.sort()).toEqual(patrones.sort())
  })

  it('la web anuncia la versión del plugin', () => {
    expect(SITIO.version).toBe(JSON.parse(leer('.claude-plugin/plugin.json')).version)
  })

  it('declara la licencia del plugin', () => {
    const { license } = JSON.parse(leer('.claude-plugin/plugin.json'))
    expect(license).toBe('MIT')
    expect(seccion('ampliar').markdown).toContain(`licencia ${license}`)
    expect(leer('LICENSE')).toBe(leer('../../LICENSE'))
  })
})

describe('las guías', () => {
  const guias = secciones.filter(({ markdown }) => !carpeta('referencias').some((a) => leer(`referencias/${a}`) === markdown))
  // La prosa, sin los bloques de código ni el código en línea.
  const prosa = (markdown) => markdown.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '')

  it('«Leer el informe» da los desenlaces con las mismas cifras que la portada', () => {
    const cifras = [...seccion('leer-informe').markdown.matchAll(/\| ([\d,]+ \(de [\d,]+ a [\d,]+\)) \|$/gm)].map(([, c]) => c)
    expect(cifras).toEqual(DESENLACES.map(({ p50, p5, p95 }) => `${decimal(p50, 'es-CL')} (de ${decimal(p5, 'es-CL')} a ${decimal(p95, 'es-CL')})`))
  })

  it('son las que se escriben en esta carpeta', () => {
    expect(guias).toHaveLength(secciones.length - carpeta('referencias').length)
  })

  it.each(guias.map((s) => [s.archivo, s]))('%s no usa punto y coma en su texto', (_archivo, { markdown }) => {
    expect(prosa(markdown)).not.toContain(';')
  })

  it('rotulan las cifras de ejemplo como ilustrativas y los costos como estimaciones', () => {
    expect(seccion('leer-informe').markdown).toContain('Las cifras son ilustrativas y no vienen de un caso real.')
    expect(seccion('primera-corrida').markdown).toContain('Son estimaciones, no mediciones')
  })
})
