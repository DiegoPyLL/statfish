import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { VinetaLista, VinetaLotes, VinetaPerfil, VinetaPoblacion, VinetaPregunta } from '../../src/components/Vinetas.jsx'

const pinta = (elemento) => renderToStaticMarkup(elemento)

describe('VinetaPregunta', () => {
  const html = pinta(<VinetaPregunta pregunta={'/statfish:simular "¿Quién <no> logra & paga?"'} />)

  it('es una ficha con su título en el epígrafe', () => {
    expect(html).toMatch(/^<figure class="ficha vineta" data-escena=""><figcaption class="ficha-cabeza"><span>Claude Code<\/span>/)
  })

  it('escribe la pregunta tras el prompt de Claude Code, escapada, con su largo para teclearla', () => {
    expect(html).toContain(
      '<p class="prompt"><code style="--letras:45">/statfish:simular &quot;¿Quién &lt;no&gt; logra &amp; paga?&quot;</code></p>',
    )
  })

  it('el largo es el de la pregunta, letra por letra', () => {
    expect(pinta(<VinetaPregunta pregunta="" />)).toContain('<code style="--letras:0"></code>')
    expect(pinta(<VinetaPregunta pregunta={'¿x'.repeat(500)} />)).toContain('--letras:1000')
  })

  it('dice qué pasa después: el motor mide el repositorio y reparte su lectura', () => {
    expect(html).toContain(
      '<p class="vineta-sigue"><code>statfish contexto</code> mide el repositorio y reparte su lectura en lotes</p>',
    )
  })
})

describe('VinetaLotes', () => {
  const lotes = [
    {
      id: 'L1',
      archivos: ['src/a.html', 'src/página <b>.html'],
      hallazgos: [
        ['objetivos', 'cotizar un "plan"', 'src/a.html:3'],
        ['audiencia', 'ciclistas & flotas', 'src/página <b>.html:9'],
      ],
    },
    { id: 'L2', archivos: ['src/app.js'], hallazgos: [['reglas', 'sin <guion>', 'src/app.js:12']] },
    { id: 'L3', archivos: [], hallazgos: [] },
  ]
  const html = pinta(<VinetaLotes lotes={lotes} />)

  it('titula con la carpeta de los lotes y dice que se leen en paralelo', () => {
    expect(html).toContain(
      '<figcaption class="ficha-cabeza"><code>descubrimientos/lotes/</code><span>en paralelo</span></figcaption>',
    )
  })

  it('dibuja un carril por lote, en orden, con su id y sus archivos, escapados', () => {
    expect([...html.matchAll(/<span class="lote-id">(\w+)<\/span>/g)].map(([, id]) => id)).toEqual(['L1', 'L2', 'L3'])
    expect(html).toContain(
      '<p class="lote-cabeza"><span class="lote-id">L1</span> <code>src/a.html, src/página &lt;b&gt;.html</code></p>',
    )
  })

  it('trae lo que encontró cada lote: la categoría, el hallazgo y su cita, escapados', () => {
    expect(html).toContain('<div><dt>objetivos</dt><dd>cotizar un &quot;plan&quot;</dd><dd><code>src/a.html:3</code></dd></div>')
    expect(html).toContain(
      '<div><dt>audiencia</dt><dd>ciclistas &amp; flotas</dd><dd><code>src/página &lt;b&gt;.html:9</code></dd></div>',
    )
    expect(html).toContain('<div><dt>reglas</dt><dd>sin &lt;guion&gt;</dd><dd><code>src/app.js:12</code></dd></div>')
  })

  it('un lote sin archivos ni hallazgos deja su carril vacío', () => {
    expect(html).toContain('<span class="lote-id">L3</span> <code></code></p><dl class="hallazgos"></dl></li>')
  })

  it('sin lotes, no dibuja ningún carril', () => {
    expect(pinta(<VinetaLotes lotes={[]} />)).toContain('<ol class="lotes"></ol>')
  })

  it('cierra diciendo que los hallazgos describen el producto, no errores', () => {
    expect(html).toContain('<p class="ficha-pie">Cada hallazgo describe tu producto, con la línea que lo prueba.</p>')
  })
})

describe('VinetaPoblacion', () => {
  const grupos = [
    { nombre: 'Logra', marca: 'prevista', personas: 2 },
    { nombre: 'Se va <sin> nada', marca: 'sin-nada', personas: 1 },
    { nombre: 'Nadie', marca: 'otro-objetivo', personas: 0 },
  ]
  const html = pinta(<VinetaPoblacion semilla="123" grupos={grupos} />)

  it('dibuja una persona por cada una de cada grupo, en orden, y ninguna de un grupo vacío', () => {
    const puntos = html.slice(html.indexOf('<div class="personas"'), html.indexOf('</div>'))
    expect([...puntos.matchAll(/class="persona ([\w-]+)"/g)].map(([, marca]) => marca)).toEqual(['prevista', 'prevista', 'sin-nada'])
  })

  it('titula con el total de personas dibujadas y la semilla', () => {
    expect(html).toContain('<span>De cada 3 personas</span><span>semilla 123</span>')
  })

  it('esconde los puntos de los lectores de pantalla: la leyenda dice lo mismo en texto', () => {
    expect(html).toContain('<div class="personas" aria-hidden="true">')
    for (const { nombre, marca, personas } of grupos) {
      const escapado = nombre.replaceAll('<', '&lt;').replaceAll('>', '&gt;')
      expect(html).toContain(`<li><span class="persona ${marca}"></span><span class="leyenda-cifra">${personas}</span> ${escapado}</li>`)
    }
  })

  it('avisa que son medianas y dónde están sus rangos', () => {
    expect(html).toContain('<p class="ficha-pie">Son medianas del ejemplo. Los rangos están en el informe.</p>')
  })
})

describe('las viñetas', () => {
  it('son escenas: cada una cuenta su etapa la primera vez que se ve', () => {
    const vinetas = [
      <VinetaPregunta key="p" pregunta="p" />,
      <VinetaLotes key="c" lotes={[]} />,
      <VinetaPerfil key="f" nombre="n" base={[]} sumados={[]} />,
      <VinetaPoblacion key="o" semilla="1" grupos={[]} />,
      <VinetaLista key="l" titulo="c/" filas={[]} pie="r" />,
    ]
    for (const vineta of vinetas) expect(pinta(vineta)).toMatch(/^<figure class="ficha vineta" data-escena="">/)
  })
})

describe('VinetaLista', () => {
  const filas = [
    ['informe.html', 'el informe'],
    ['a&b.csv', 'una <fila>'],
  ]
  const html = pinta(<VinetaLista titulo="statfish/x/" filas={filas} pie="31 de 31." />)

  it('titula con su título en monoespaciada, como ejemplo', () => {
    expect(html).toContain('<figcaption class="ficha-cabeza"><code>statfish/x/</code><span>ejemplo</span></figcaption>')
  })

  it('lista cada término con lo que dice, en orden y escapado', () => {
    expect(html).toContain(
      '<dl class="vineta-lista"><div><dt><code>informe.html</code></dt><dd>el informe</dd></div><div><dt><code>a&amp;b.csv</code></dt><dd>una &lt;fila&gt;</dd></div></dl>',
    )
  })

  it('cierra con su pie, escapado', () => {
    expect(html).toContain('<p class="ficha-pie">31 de 31.</p>')
    expect(pinta(<VinetaLista titulo="t" filas={[]} pie="<b>" />)).toContain('<p class="ficha-pie">&lt;b&gt;</p>')
  })

  it('sin filas, deja la lista vacía y conserva título y pie', () => {
    expect(pinta(<VinetaLista titulo="t" filas={[]} pie="p" />)).toContain('<dl class="vineta-lista"></dl><p class="ficha-pie">p</p>')
  })
})

describe('VinetaPerfil', () => {
  const base = [
    ['Edad', '18 a 29'],
    ['Pantalla', '360 × 800'],
    ['Género', 'otro <no binario>'],
  ]
  const sumados = [
    ['Quién pide', 'una persona', 'src/app.js:14'],
    ['Nombre & signos', 'no', 'src/a b.js:2'],
  ]
  const html = pinta(<VinetaPerfil nombre="Perfil: celular" base={base} sumados={sumados} />)

  it('titula con el nombre del perfil, como ejemplo', () => {
    expect(html).toContain('<figcaption class="ficha-cabeza"><span>Perfil: celular</span><span>ejemplo</span></figcaption>')
  })

  it('cuenta los rasgos de la base en su título', () => {
    expect(html).toContain('<p class="rasgos-titulo">La base: 3 rasgos, en su combinación más común</p>')
    expect(pinta(<VinetaPerfil nombre="n" base={[]} sumados={[]} />)).toContain('La base: 0 rasgos')
  })

  it('pone la base primero, cada rasgo con su valor, en orden y escapado', () => {
    expect(html).toContain(
      '<dl class="rasgos"><div><dt>Edad</dt><dd>18 a 29</dd></div><div><dt>Pantalla</dt><dd>360 × 800</dd></div><div><dt>Género</dt><dd>otro &lt;no binario&gt;</dd></div></dl>',
    )
  })

  it('pone después lo que sumó la búsqueda, cada rasgo con su valor y su cita, escapados', () => {
    expect(html.indexOf('class="rasgos"')).toBeLessThan(html.indexOf('Lo que sumó la búsqueda en tu código'))
    expect(html).toContain(
      '<p class="rasgos-titulo">Lo que sumó la búsqueda en tu código</p><dl class="rasgos sumados"><div><dt>Quién pide</dt><dd>una persona <code>src/app.js:14</code></dd></div><div><dt>Nombre &amp; signos</dt><dd>no <code>src/a b.js:2</code></dd></div></dl>',
    )
  })

  it('no lleva pie: el título de la base ya dice qué combinación muestra', () => {
    expect(html).not.toContain('ficha-pie')
    expect(html).toMatch(/<\/dl><\/div><\/figure>$/)
  })
})
