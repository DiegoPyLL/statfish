import { lexer } from 'marked'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import Markdown, { rotulosDe } from '../../src/components/Markdown.jsx'

const pintar = (markdown) =>
  renderToStaticMarkup(<Markdown tokens={lexer(markdown)} seccion="guia" secciones={{ 'otra.md': 'otra' }} />)

describe('Markdown', () => {
  it('pinta un párrafo con su formato', () => {
    expect(pintar('Con **fuerza**, *énfasis* y `código`.')).toBe(
      '<p>Con <strong>fuerza</strong>, <em>énfasis</em> y <code>código</code>.</p>',
    )
  })

  it('escapa lo que parece HTML dentro del código y respeta las barras escapadas', () => {
    expect(pintar('`<script>` y a\\*b')).toBe('<p><code>&lt;script&gt;</code> y a*b</p>')
  })

  it('baja un nivel cada título y lo enlaza a su ancla, con el id de su sección por delante', () => {
    expect(pintar('## Los `pasos`')).toBe(
      '<h3 id="guia-los-pasos"><a href="#guia-los-pasos">Los <code>pasos</code></a></h3>',
    )
    expect(pintar('### Más')).toBe('<h4 id="guia-mas"><a href="#guia-mas">Más</a></h4>')
  })

  it('lleva un enlace entre documentos a su ancla y abre en otra pestaña el que sale del sitio', () => {
    expect(pintar('[otra](otra.md#b)')).toBe('<p><a href="#otra-b">otra</a></p>')
    expect(pintar('[fuera](https://example.com/)')).toBe(
      '<p><a href="https://example.com/" target="_blank" rel="noopener">fuera<span class="oculto"> (se abre en otra pestaña)</span></a></p>',
    )
  })

  it('pinta listas con viñetas y numeradas, apretadas o sueltas, con bloques adentro', () => {
    expect(pintar('- uno\n- **dos**')).toBe('<ul><li>uno</li><li><strong>dos</strong></li></ul>')
    expect(pintar('1. uno\n2. dos')).toBe('<ol><li>uno</li><li>dos</li></ol>')
    expect(pintar('- uno\n\n  ```toml\n  a = 1\n  ```')).toMatch(/^<ul><li><p>uno<\/p><div class="ficha bloque">/)
  })

  it('deja que un código largo baje de renglón tras un separador, sin cambiar su texto', () => {
    const html = pintar('`salida/visual_a.png`')
    expect(html).toBe('<p><code>salida/<wbr/>visual_<wbr/>a.<wbr/>png</code></p>')
    expect(html.replace(/<[^>]*>/g, '')).toBe('salida/visual_a.png')
  })

  it('pone cada bloque de código en una ficha que se puede enfocar, con su rótulo y su botón de copiar', () => {
    expect(pintar('```bash\nstatfish correr <corrida>\n```')).toBe(
      '<div class="ficha bloque"><div class="bloque-cabeza"><span>Terminal</span><button type="button" class="copiar" data-copiar=""><span class="copiar-texto">Copiar</span><span class="oculto"> el código</span></button></div><pre tabindex="0"><code>statfish correr &lt;corrida&gt;</code></pre><p class="oculto" role="status"></p></div>',
    )
  })

  it('no ofrece copiar la salida del motor', () => {
    const html = pintar('```text\nlisto\n```')
    expect(html).toContain(`<span>Salida</span>`)
    expect(html).not.toContain('<button')
  })

  it('rotula cada bloque por dónde se escribe, en el idioma de la página', () => {
    expect(rotulosDe({ terminal: 'Terminal', salida: 'Output' })).toEqual({
      bash: 'Terminal',
      claude: 'Claude Code',
      toml: 'TOML',
      json: 'JSON',
      text: 'Output',
    })
  })

  it('un título que trae su ancla usa esa y no la de su texto: una traducción conserva las del original', () => {
    const [token] = lexer('## 安装')
    expect(renderToStaticMarkup(<Markdown tokens={[{ ...token, ancla: 'instalar' }]} seccion="guia" secciones={{}} />)).toBe(
      '<h3 id="guia-instalar"><a href="#guia-instalar">安装</a></h3>',
    )
  })

  it('falla con un bloque de código que no dice qué es', () => {
    expect(() => pintar('```\nx\n```')).toThrow('bloque de código sin rótulo')
    expect(() => pintar('```ruby\nx\n```')).toThrow('bloque de código sin rótulo: «ruby»')
  })

  it('en una tabla de dos columnas no repite el nombre de la columna en cada celda', () => {
    expect(pintar('| A | B |\n|---|---|\n| 1 | `x\\|y` |')).toBe(
      '<table class="tabla"><thead><tr><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody><tr><td>1</td><td><code>x|<wbr/>y</code></td></tr></tbody></table>',
    )
  })

  it('desde tres columnas, cada celda salvo la primera lleva el nombre de su columna, sin formato', () => {
    expect(pintar('| A | `B` | C |\n|---|---|---|\n| 1 | 2 | 3 |')).toContain(
      '<tr><td>1</td><td data-l="B">2</td><td data-l="C">3</td></tr>',
    )
  })

  it.each([
    ['HTML en línea', 'un <b>texto</b>'],
    ['HTML en bloque', '<div>x</div>'],
    ['una imagen', '![alt](x.png)'],
    ['una cita', '> x'],
    ['una regla', '---'],
  ])('falla con %s, que no sabe pintar', (_caso, markdown) => {
    expect(() => pintar(markdown)).toThrow('token de Markdown sin pintor')
  })
})
