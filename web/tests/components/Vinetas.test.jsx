import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { VinetaCodigo, VinetaInforme, VinetaPoblacion, VinetaPregunta } from '../../src/components/Vinetas.jsx'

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

  it('dice qué pasa después: el explorador empieza a leer', () => {
    expect(html).toContain('<code>statfish:explorador</code> empieza a leer el repositorio')
  })
})

describe('VinetaCodigo', () => {
  const friccion = { id: 'R9', texto: 'El botón <a> queda oculto.', evidencia: 'src/una página.html:11' }
  const lineas = [
    [0, '<nav>'],
    [2, '<a href="/x">X</a>'],
    [0, '</nav>'],
  ]
  const html = pinta(<VinetaCodigo friccion={friccion} desde={10} lineas={lineas} />)

  it('titula con el archivo de la evidencia, en monoespaciada', () => {
    expect(html).toContain('<figcaption class="ficha-cabeza"><code>src/una página.html</code><span>ejemplo</span></figcaption>')
  })

  it('numera cada línea desde la primera que recibe', () => {
    expect([...html.matchAll(/<span class="codigo-numero">(\d+)<\/span>/g)].map(([, n]) => Number(n))).toEqual([10, 11, 12])
  })

  it('marca solo la línea de la evidencia', () => {
    expect(html.match(/class="marcada"/g)).toHaveLength(1)
    expect(html).toContain('<li class="marcada"><span class="codigo-numero">11</span>')
  })

  it('pone la sangría como relleno, para que el subrayado cubra solo el código, y escapa el código', () => {
    expect(html).toContain('<code style="padding-left:2ch">&lt;a href=&quot;/x&quot;&gt;X&lt;/a&gt;</code>')
    expect(html).toContain('<code style="padding-left:0ch">&lt;nav&gt;</code>')
  })

  it('no marca ninguna línea si la evidencia cae fuera del fragmento', () => {
    const fuera = pinta(<VinetaCodigo friccion={{ ...friccion, evidencia: 'a.html:99' }} desde={10} lineas={lineas} />)
    expect(fuera).not.toContain('marcada')
  })

  it('cierra con el hallazgo: su id, su archivo:línea y su texto, escapado', () => {
    expect(html).toContain(
      '<p class="ficha-pie"><span class="friccion-id">R9 · src/una página.html:11</span> El botón &lt;a&gt; queda oculto.</p>',
    )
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
    expect(html).toContain('<p class="ficha-pie">Las medianas del ejemplo; sus rangos están en el informe.</p>')
  })
})

describe('las cuatro viñetas', () => {
  it('son escenas: cada una cuenta su paso la primera vez que se ve', () => {
    const friccion = { id: 'R1', texto: 'x', evidencia: 'a.html:1' }
    const vinetas = [
      <VinetaPregunta key="p" pregunta="p" />,
      <VinetaCodigo key="c" friccion={friccion} desde={1} lineas={[[0, 'x']]} />,
      <VinetaPoblacion key="o" semilla="1" grupos={[]} />,
      <VinetaInforme key="i" carpeta="c/" archivos={[]} reproducida="r" />,
    ]
    for (const vineta of vinetas) expect(pinta(vineta)).toMatch(/^<figure class="ficha vineta" data-escena="">/)
  })
})

describe('VinetaInforme', () => {
  const archivos = [
    ['informe.html', 'el informe'],
    ['a&b.csv', 'una <fila>'],
  ]
  const html = pinta(<VinetaInforme carpeta="statfish/x/" archivos={archivos} reproducida="31 de 31." />)

  it('titula con la carpeta de la corrida', () => {
    expect(html).toContain('<figcaption class="ficha-cabeza"><code>statfish/x/</code><span>ejemplo</span></figcaption>')
  })

  it('lista cada archivo con lo que trae, en orden y escapado', () => {
    expect(html).toContain(
      '<dl class="archivos"><div><dt><code>informe.html</code></dt><dd>el informe</dd></div><div><dt><code>a&amp;b.csv</code></dt><dd>una &lt;fila&gt;</dd></div></dl>',
    )
  })

  it('cierra con el resultado de reproducirla', () => {
    expect(html).toContain('<p class="ficha-pie">31 de 31.</p>')
  })
})
