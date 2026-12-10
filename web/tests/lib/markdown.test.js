import { describe, expect, it } from 'vitest'

import { idDe, leerDocumento, resolverEnlace, textoPlano } from '../../src/lib/markdown.js'

describe('idDe', () => {
  it.each([
    ['Perfiles', 'perfiles'],
    ['Qué es y qué responde', 'que-es-y-que-responde'],
    ['Año nuevo', 'ano-nuevo'],
    ['`modelo.toml`', 'modelo-toml'],
    ['Evidencia visual: `v.<pantalla>.<elemento>`', 'evidencia-visual-v-pantalla-elemento'],
    ['  «Comillas» & <etiquetas>  ', 'comillas-etiquetas'],
    ['3b. Coherencia', '3b-coherencia'],
    ['', ''],
    ['¿?', ''],
  ])('«%s» → «%s»', (texto, id) => {
    expect(idDe(texto)).toBe(id)
  })

  it('da el mismo id si la tilde viene compuesta o suelta', () => {
    expect(idDe('método'.normalize('NFD'))).toBe(idDe('método'.normalize('NFC')))
  })
})

describe('textoPlano', () => {
  it('une el texto de los tokens, sin su formato', () => {
    expect(textoPlano([{ text: 'Qué ' }, { text: 'hace', tokens: [] }])).toBe('Qué hace')
    expect(textoPlano([])).toBe('')
  })
})

describe('leerDocumento', () => {
  const tipos = (cuerpo) => cuerpo.map(({ type, text }) => (type === 'heading' ? text : type))

  it('separa el título del cuerpo, sin los espacios entre bloques', () => {
    const { titulo, cuerpo } = leerDocumento('# El `motor`\n\nUno.\n\n\n## Dos\n\nTres.\n')
    expect(textoPlano(titulo)).toBe('El motor')
    expect(tipos(cuerpo)).toEqual(['paragraph', 'Dos', 'paragraph'])
  })

  it('deja fuera los diagramas mermaid, y solo esos bloques de código', () => {
    const { cuerpo } = leerDocumento('# T\n\n```mermaid\nflowchart\n```\n\n```toml\na = 1\n```\n')
    expect(cuerpo.map(({ lang }) => lang)).toEqual(['toml'])
  })

  it('omite un apartado entero, con sus títulos de adentro, hasta el siguiente de su nivel', () => {
    const markdown = '# T\n\n## A\n\na\n\n## B\n\nb\n\n### B1\n\nb1\n\n## C\n\nc\n'
    expect(tipos(leerDocumento(markdown, ['B']).cuerpo)).toEqual(['A', 'paragraph', 'C', 'paragraph'])
  })

  it('omite también el último apartado, y un apartado interior no arrastra a los que siguen', () => {
    const markdown = '# T\n\n## A\n\n### A1\n\na1\n\n### A2\n\na2\n\n## B\n\nb\n'
    expect(tipos(leerDocumento(markdown, ['B']).cuerpo)).toEqual(['A', 'A1', 'paragraph', 'A2', 'paragraph'])
    expect(tipos(leerDocumento(markdown, ['A1']).cuerpo)).toEqual(['A', 'A2', 'paragraph', 'B', 'paragraph'])
  })

  it.each([
    ['vacío', ''],
    ['sin título', 'Hola.\n'],
    ['con un título de otro nivel', '## Hola\n'],
  ])('falla con un documento %s', (_caso, markdown) => {
    expect(() => leerDocumento(markdown)).toThrow('el documento debe empezar con un título')
  })
})

describe('resolverEnlace', () => {
  const secciones = { 'informe.md': 'informe', 'formato-modelo.md': 'modelo' }

  it.each([
    ['https://example.com/a.md#b', 'https://example.com/a.md#b'],
    ['#perfiles', '#calibrar-perfiles'],
    ['informe.md', '#informe'],
    ['informe.md#marcadores', '#informe-marcadores'],
    ['../../../plugins/statfish/referencias/formato-modelo.md', '#modelo'],
    ['../otra/formato-modelo.md#personas', '#modelo-personas'],
  ])('%s → %s', (href, destino) => {
    expect(resolverEnlace(href, 'calibrar', secciones)).toBe(destino)
  })

  it.each(['viabilidad.md', '../docs/viabilidad.md#costos', 'http://inseguro.example', 'javascript:alert(1)', '/etc/passwd', ''])(
    'falla con «%s», que no lleva a ninguna sección',
    (href) => {
      expect(() => resolverEnlace(href, 'calibrar', secciones)).toThrow(`el enlace «${href}» de «calibrar»`)
    },
  )
})
