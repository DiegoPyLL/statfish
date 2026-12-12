import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { FOTO_OSCAR } from '../../src/paginas/Inicio.jsx'

const css = readFileSync(new URL('../../src/styles/main.css', import.meta.url), 'utf8')
// El CSS sin sus comentarios: lo que un comentario nombra no es una regla.
const sinComentarios = css.replace(/\/\*[\s\S]*?\*\//g, '')

const RAIZ = /(?:^|\n):root\s*\{([^}]*)\}/
const CLARO = /\n:root\[data-tema='claro'\]\s*\{([^}]*)\}/

const leerTokens = (bloque) =>
  Object.fromEntries([...css.match(bloque)[1].matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, nombre, valor]) => [nombre, valor.trim()]))
const tokens = leerTokens(RAIZ)
const tokensClaro = leerTokens(CLARO)
const color = (nombre) => tokens[`color-${nombre}`]
const colorClaro = (nombre) => tokensClaro[`color-${nombre}`]
/** Los dos temas, para comprobar lo mismo en cada uno. */
const TEMAS = [
  ['oscuro', color],
  ['claro', colorClaro],
]

// Razón de contraste según WCAG 2.2, con la luminancia relativa de cada color.
const canal = (valor) => {
  const c = valor / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const luminancia = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => canal(parseInt(hex.slice(i, i + 2), 16)))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contraste = (a, b) => {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x)
  return (claro + 0.05) / (oscuro + 0.05)
}

describe('contraste', () => {
  it('calcula 21:1 entre negro y blanco y 1:1 entre iguales', () => {
    expect(contraste('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contraste('#777777', '#777777')).toBe(1)
  })
})

describe('tokens de color', () => {
  it('son colores hexadecimales de seis cifras, en los dos temas', () => {
    const colores = Object.entries({ ...tokens }).filter(([nombre]) => nombre.startsWith('color-'))
    expect(colores.length).toBeGreaterThan(0)
    for (const [nombre, valor] of [...colores, ...Object.entries(tokensClaro)]) expect(valor, nombre).toMatch(/^#[0-9a-f]{6}$/)
  })

  it('el fondo es el negro exacto del fondo de la foto, para que no se note su borde', () => {
    expect(color('fondo')).toBe('#000000')
  })

  describe.each(TEMAS)('en el tema %s', (_tema, color) => {
    it.each([
      ['texto', 'fondo'],
      ['texto-secundario', 'fondo'],
      ['acento', 'fondo'],
      ['perdida', 'fondo'],
      ['texto', 'superficie'],
      ['texto-secundario', 'superficie'],
      ['acento', 'superficie'],
      ['perdida', 'superficie'],
      ['aleta', 'fondo'],
      ['tinta', 'acento'],
      ['tinta', 'texto'],
      ['volutus', 'fondo'],
    ])('el texto %s sobre %s supera 4,5:1 (AA)', (texto, fondo) => {
      expect(contraste(color(texto), color(fondo))).toBeGreaterThanOrEqual(4.5)
    })

    it.each([
      ['acento', 'fondo'],
      ['acento', 'superficie'],
      ['tinta', 'texto'],
    ])('el foco %s sobre %s supera 3:1', (foco, fondo) => {
      expect(contraste(color(foco), color(fondo))).toBeGreaterThanOrEqual(3)
    })

    it('lo que es dato (la banda, las personas) se distingue de su tarjeta (3:1, WCAG 1.4.11)', () => {
      for (const dato of ['aleta', 'acento', 'perdida']) expect(contraste(color(dato), color('superficie')), dato).toBeGreaterThanOrEqual(3)
    })
  })

  it('en el tema claro, para quien le cuesta ver, todo texto corrido llega a 7:1 (AAA)', () => {
    for (const texto of ['texto', 'texto-secundario']) {
      for (const fondo of ['fondo', 'superficie']) {
        expect(contraste(colorClaro(texto), colorClaro(fondo)), `${texto} sobre ${fondo}`).toBeGreaterThanOrEqual(7)
      }
    }
  })

  it('la banda del intervalo se distingue de la tarjeta del gráfico (3:1, WCAG 1.4.11)', () => {
    expect(css).toMatch(/\.grafico\s*\{[^}]*background:\s*var\(--color-superficie\)/)
    expect(css).toMatch(/\.banda\s*\{[^}]*background:\s*var\(--color-aleta\)/)
  })

  it('en las tarjetas del mazo, el texto va en perla y lo técnico en perla apagada: el gris aleta no llega a 4,5:1 sobre la superficie', () => {
    expect(css).toMatch(/\.paso-texto p\s*\{[^}]*color:\s*var\(--color-texto\);/)
    expect(css).toMatch(/\.paso-texto \.detalle\s*\{\s*color:\s*var\(--color-texto-secundario\);/)
    expect(contraste(color('aleta'), color('superficie'))).toBeLessThan(4.5)
    expect(contraste(color('texto-secundario'), color('superficie'))).toBeGreaterThanOrEqual(4.5)
  })

  it('el texto de las tarjetas va un paso más grande que el de las viñetas, cada tamaño desde un token', () => {
    expect(tokens['t-paso']).toBe('clamp(1.75rem, 1.3rem + 1.6vw, 2.5rem)')
    expect(css).toMatch(/\.pasos h3\s*\{\s*font-size:\s*var\(--t-paso\);/)
    expect(css).toMatch(/\.paso-texto p\s*\{[^}]*font-size:\s*var\(--t-entrada\);/)
    expect(css).toMatch(/\.paso-texto \.paso-quien\s*\{[^}]*font-size:\s*var\(--t-nota\);/)
    expect(css).toMatch(/\.paso-texto \.paso-quien\s*\{\s*display:\s*block;\s*margin:\s*0 0 0\.5rem;\s*line-height:\s*1\.45;/)
    expect(css).toMatch(/\.paso-texto \.detalle\s*\{[^}]*font-size:\s*var\(--t-cuerpo\);/)
    // El título de una tarjeta queda entre el de un bloque y una cifra.
    const medidas = (nombre) => tokens[nombre].match(/[\d.]+rem/g).map(parseFloat)
    const [h3Min, , h3Max] = medidas('t-h3')
    const [pasoMin, , pasoMax] = medidas('t-paso')
    const [cifraMin, , cifraMax] = medidas('t-cifra')
    expect(pasoMin).toBeGreaterThan(h3Min)
    expect(pasoMin).toBeLessThan(cifraMin)
    expect(pasoMax).toBeGreaterThan(h3Max)
    expect(pasoMax).toBeLessThan(cifraMax)
  })

  it('las personas de la población se distinguen de su ficha (3:1, WCAG 1.4.11), con contraste alto también', () => {
    expect(css).toMatch(/\.ficha\s*\{[^}]*background:\s*var\(--color-superficie\)/)
    expect(css).toMatch(/\.persona\s*\{[^}]*border:\s*2px solid var\(--color-acento\)[^}]*forced-color-adjust:\s*none/)
    expect(css).toMatch(/\.persona\.otro-objetivo,\s*\.persona\.sin-nada\s*\{\s*border-color:\s*var\(--color-aleta\)/)
  })

  it('cada lote lleva su barra en naranja a continuación de sus archivos, y sus hallazgos nunca usan el rojo de lo que se pierde', () => {
    expect(css).toMatch(/\.lote-cabeza::after\s*\{[^}]*flex:\s*1 0 2rem;\s*height:\s*2px;\s*background:\s*var\(--color-acento\)/)
    for (const [regla] of sinComentarios.matchAll(/[^{}]*\.(?:lotes?|lote-[\w-]+|hallazgos)\b[^{}]*\{[^}]*\}/g)) {
      expect(regla, regla).not.toContain('--color-perdida')
    }
  })

  it('cada hallazgo pone su categoría y su cita en un renglón, y lo que dice debajo, a todo el ancho', () => {
    expect(css).toMatch(/\.hallazgos div\s*\{[^}]*flex-wrap:\s*wrap;\s*justify-content:\s*space-between;\s*align-items:\s*baseline;/)
    expect(css).toMatch(/\.hallazgos dt \+ dd\s*\{\s*order:\s*1;\s*flex-basis:\s*100%;/)
  })

  it('la cabeza de una ficha baja su etiqueta al renglón siguiente si no cabe, sin cortar palabras', () => {
    expect(css).toMatch(/\.ficha-cabeza\s*\{\s*display:\s*flex;\s*flex-wrap:\s*wrap;\s*justify-content:\s*space-between;/)
    expect(sinComentarios).not.toMatch(/\.ficha-cabeza[^{]*\{[^}]*overflow-wrap:\s*anywhere/)
  })

  it('el botón de copiar y el de instalar llevan tinta sobre naranja', () => {
    expect(css).toMatch(/\.copiar\s*\{[^}]*background:\s*var\(--color-acento\);\s*color:\s*var\(--color-tinta\)/)
    expect(css).toMatch(/\.navegacion \.instalar\s*\{[^}]*background:\s*var\(--color-acento\);\s*color:\s*var\(--color-tinta\)/)
  })

  it('el panel de la comparación lleva todo en tinta sobre naranja, también sus reglas y la selección', () => {
    expect(css).toMatch(/\.seccion\.destacada\s*\{[^}]*border-radius:\s*var\(--radio-panel\);\s*background:\s*var\(--color-acento\);\s*color:\s*var\(--color-tinta\)/)
    expect(css).toMatch(/\.destacada::before\s*\{[^}]*color:\s*var\(--color-tinta\)/)
    expect(css).toMatch(/\.destacada \.entrada,\s*\.destacada \.nota\s*\{\s*color:\s*var\(--color-tinta\)/)
    expect(css).toMatch(/\.destacada ::selection\s*\{\s*background:\s*var\(--color-tinta\);\s*color:\s*var\(--color-acento\)/)
    const tabla = [...css.matchAll(/\.comparacion[^{]*\{([^}]*)\}/g)].map(([, cuerpo]) => cuerpo).join('')
    expect(tabla).not.toMatch(/--color-(linea|texto-secundario|acento|texto)\b/)
  })

  it('desde 64rem el panel cabe en una vista: el texto a la izquierda y la tabla a la derecha', () => {
    const escritorio = css.match(/@media \(min-width: 64rem\)\s*\{([\s\S]*?)\n\}/)[1]
    expect(escritorio).toMatch(/\.seccion\.destacada\s*\{\s*grid-template-columns:\s*minmax\(0, 5fr\) minmax\(0, 7fr\);/)
    expect(escritorio).toMatch(/\.destacada > \.comparacion\s*\{\s*grid-area:\s*1 \/ 2 \/ 5 \/ 3;/)
    expect(escritorio).toMatch(/\.destacada > h2\s*\{[^}]*font-size:\s*var\(--t-cifra\)/)
    for (const area of ['::before\\s*\\{\\s*grid-area:\\s*1 \\/ 1', ' > h2\\s*\\{\\s*grid-area:\\s*2 \\/ 1', ' > \\.entrada\\s*\\{\\s*grid-area:\\s*3 \\/ 1', ' > \\.nota\\s*\\{\\s*grid-area:\\s*4 \\/ 1']) {
      expect(escritorio).toMatch(new RegExp(`\\.destacada${area}`))
    }
  })

  it('desde 64rem el gráfico del informe sube bajo el título y las fricciones cierran a su pie, al lado de la entrada', () => {
    const escritorio = css.match(/@media \(min-width: 64rem\)\s*\{([\s\S]*?)\n\}/)[1]
    expect(escritorio).toMatch(/\.informe\s*\{\s*grid-template-rows:\s*repeat\(4, auto\);/)
    expect(escritorio).toMatch(/\.informe > h2\s*\{\s*grid-area:\s*2 \/ 1;/)
    expect(escritorio).toMatch(/\.informe > \.entrada\s*\{\s*grid-area:\s*2 \/ 2 \/ 4 \/ 3;\s*align-self:\s*start;/)
    expect(escritorio).toMatch(/\.grafico\s*\{\s*grid-area:\s*3 \/ 1 \/ 5 \/ 2;/)
    expect(escritorio).toMatch(/\.fricciones\s*\{\s*grid-area:\s*4 \/ 2;\s*align-self:\s*end;/)
  })

  it('bajo 64rem las fricciones van debajo del gráfico, separadas 3rem', () => {
    const base = css.slice(0, css.indexOf('@media'))
    expect(base).toMatch(/\.fricciones\s*\{\s*margin-top:\s*3rem;\s*\}/)
  })

  it('el llamado a instalar del pie lleva su título en perla sobre la noche', () => {
    expect(css).toMatch(/\.pie h2\s*\{[^}]*color:\s*var\(--color-texto\)/)
    expect(css).toMatch(/\.pie\s*\{[^}]*color:\s*var\(--color-texto-secundario\)/)
  })
})

describe('los dos temas', () => {
  it('el logotipo de Volutus va en el blanco de su marca, en negro sobre claro y, con contraste alto, en el color del enlace', () => {
    expect(color('volutus')).toBe('#ffffff')
    expect(colorClaro('volutus')).toBe('#000000')
    expect(css).toMatch(/\.logo-volutus\s*\{[^}]*color:\s*var\(--color-volutus\);\s*fill:\s*currentColor/)
    expect(css).toMatch(/@media \(forced-colors: active\)\s*\{\s*\.logo-volutus\s*\{\s*color:\s*inherit;/)
  })

  it('la ola de Volutus lleva los tres colores de su marca, sin verse en reposo', () => {
    expect([color('mar'), color('atardecer'), color('coral')]).toEqual(['#00b2f0', '#ff7a1a', '#ff4d40'])
    for (const linea of ['mar', 'atardecer', 'coral']) expect(css).toContain(`.ola-${linea} {\n  stroke: var(--color-${linea});\n}`)
    expect(css).toMatch(/\.ola-mar,\s*\.ola-atardecer,\s*\.ola-coral\s*\{\s*opacity:\s*0;\s*\}/)
  })

  it('el logotipo de Volutus cierra la fila del pie en la esquina derecha', () => {
    expect(css).toMatch(/\n\.pie-fila\s*\{[^}]*justify-content:\s*space-between;/)
  })

  it('bajo 48rem la fila del pie va al centro, con el logotipo de Volutus en su propio renglón', () => {
    const telefono = css.match(/@media \(max-width: 47\.99rem\)\s*\{([\s\S]*?)\n\}/)[1]
    const [, ancho] = css.match(/\.logo-volutus\s*\{\s*width:\s*([\d.]+)rem/)
    expect(telefono).toMatch(/\.pie-fila\s*\{\s*justify-content:\s*center;/)
    expect(telefono).toContain(`.pie-volutus {\n    margin-inline: calc(50% - ${ancho / 2}rem);\n  }`)
  })

  it('el logotipo de Volutus no baja del ancho mínimo de su marca, 100 px', () => {
    const [, rem] = css.match(/\.logo-volutus\s*\{\s*width:\s*([\d.]+)rem/)
    expect(Number(rem) * 16).toBeGreaterThanOrEqual(100)
  })

  it('cada tema declara su color-scheme, para controles y barras de desplazamiento', () => {
    expect(css.match(RAIZ)[1]).toContain('color-scheme: dark')
    expect(css.match(CLARO)[1]).toContain('color-scheme: light')
  })

  it('el claro redefine los mismos colores del oscuro, salvo los de la ola de Volutus, y nada más', () => {
    const colores = Object.keys(tokens).filter((nombre) => nombre.startsWith('color-'))
    const deVolutus = ['color-mar', 'color-atardecer', 'color-coral']
    expect(Object.keys(tokensClaro)).toEqual(colores.filter((nombre) => !deVolutus.includes(nombre)))
  })

  it('el tema sale solo de data-tema, que pone lib/tema.js: lo elija el sistema o la persona, es idéntico', () => {
    expect(css).not.toContain('prefers-color-scheme')
    expect(css.match(/(?:^|\n):root[\s{:[]/g)).toHaveLength(2)
  })

  it('el botón del tema mide 44 px, muestra el sol de noche y la luna de día, y sin JavaScript no se ve', () => {
    expect(css).toMatch(/\n\.tema\s*\{[^}]*width:\s*44px;\s*height:\s*44px;/)
    expect(css).toMatch(
      /html:not\(\[data-tema\]\) \.tema,\s*\[data-tema='oscuro'\] \.luna,\s*\[data-tema='claro'\] \.sol\s*\{\s*display:\s*none;\s*\}/,
    )
  })
})

describe('uso de los tokens', () => {
  const reglas = css.replace(RAIZ, '').replace(CLARO, '')

  it('ninguna regla escribe un color a mano: todo sale de un token', () => {
    expect(reglas).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/)
  })

  // Las fija cada elemento en su style: la mediana de cada banda, el lugar de
  // cada tarjeta del mazo, cuántas tarjetas tiene y el largo de la pregunta
  // que se teclea. La escena de los lotes fija el ritmo de cada carril. El mazo
  // fija en su lista la pausa del final y el tramo entre una tarjeta y otra. La
  // onda del tema, su centro y su radio (lib/tema.js).
  const PROPIAS = ['mediana', 'i', 'letras', 'pasos', 'lectura', 'pausa', 'tramo', 'onda-x', 'onda-y', 'onda-radio']

  it('toda variable que se usa está definida', () => {
    const usadas = [...reglas.matchAll(/var\(--([\w-]+)\)/g)].map(([, nombre]) => nombre)
    expect(usadas.length).toBeGreaterThan(0)
    for (const nombre of usadas.filter((n) => !PROPIAS.includes(n))) expect(tokens[nombre], nombre).toBeDefined()
  })

  it('el body fija su fondo y su color de texto', () => {
    expect(css).toMatch(/body\s*\{[^}]*background:\s*var\(--color-fondo\)/)
    expect(css).toMatch(/body\s*\{[^}]*color:\s*var\(--color-texto\)/)
  })
})

describe('fuentes', () => {
  const caras = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(([, cuerpo]) => cuerpo)

  it('la voz va en Newsreader y la interfaz en Hanken Grotesk, las dos libres, con el código en JetBrains Mono', () => {
    const familias = caras.map((cara) => cara.match(/font-family:\s*'([^']+)'/)[1])
    expect(familias).toEqual(['Newsreader', 'Newsreader', 'Hanken Grotesk', 'JetBrains Mono'])
  })

  it('la serif tiene un solo peso: nada la engruesa ni la inclina a la fuerza', () => {
    for (const cara of caras.filter((cara) => cara.includes('Newsreader'))) expect(cara).toMatch(/font-weight:\s*400;/)
    expect(css).toMatch(/html\s*\{[^}]*font-synthesis:\s*none/)
    const voz = css.match(/\sh1,\s+h2,\s+h3,[^{]*\{([^}]*)\}/)
    expect(voz[1]).toMatch(/font-family:\s*var\(--fuente-serif\);\s*font-weight:\s*400;\s*font-optical-sizing:\s*auto;/)
  })

  it('la monoespaciada no está en la primera pantalla: se cambia cuando llega, y lo que mueve queda fuera de la vista', () => {
    expect(caras.find((cara) => cara.includes('JetBrains Mono'))).toMatch(/font-display:\s*swap;/)
    for (const cara of caras.filter((cara) => !cara.includes('JetBrains Mono'))) expect(cara).toMatch(/font-display:\s*optional;/)
  })

  it('la cursiva sale de la serif: es la del nombre en latín', () => {
    expect(caras.filter((cara) => /font-style:\s*italic/.test(cara))).toHaveLength(1)
    expect(css).toMatch(/\.preguntas p,\s*i\s*\{\s*font-family:\s*var\(--fuente-serif\)/)
  })

  it('cada fuente web declara font-display y vive en public/fonts', () => {
    expect(caras.length).toBeGreaterThan(0)
    for (const cara of caras) {
      expect(cara).toMatch(/font-display:\s*(optional|swap)/)
      expect(cara).toMatch(/url\('\/fonts\/[\w-]+\.woff2'\)/)
    }
  })

  it.each(['zh', 'ja'])('en %s, lo latino va en las fuentes del sitio y lo demás en las del sistema, en cada uno', (codigo) => {
    const pilas = Object.fromEntries(
      [...css.match(new RegExp(`html:lang\\(${codigo}\\)\\s*\\{([^}]*)\\}`))[1].matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, n, v]) => [n, v]),
    )
    expect(Object.keys(pilas)).toEqual(['fuente-serif', 'fuente-texto', 'fuente-codigo'])
    for (const [nombre, pila] of Object.entries(pilas)) expect(pila.split(',')[0], nombre).toBe(tokens[nombre].split(',')[0])
    expect(pilas['fuente-texto']).toMatch({ zh: /PingFang SC.*Microsoft YaHei.*Noto Sans SC/, ja: /Hiragino Sans.*Yu Gothic UI.*Noto Sans JP/ }[codigo])
  })

  it('en chino y japonés los titulares llevan más interlínea y solo se cortan donde dice el texto', () => {
    expect(css).toMatch(
      /html:is\(:lang\(zh\), :lang\(ja\)\) :is\(h1, h2, h3, \.cifras strong\)\s*\{\s*line-height:\s*1\.25;\s*letter-spacing:\s*0;\s*overflow-wrap:\s*anywhere;\s*word-break:\s*keep-all;/,
    )
  })

  it('cada pila de fuentes termina en alternativas del sistema', () => {
    expect(tokens['fuente-serif']).toMatch(/ui-serif, Georgia, 'Times New Roman', serif$/)
    expect(tokens['fuente-texto']).toMatch(/system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif$/)
    expect(tokens['fuente-codigo']).toMatch(/ui-monospace, .*monospace$/)
  })
})

describe('movimiento', () => {
  const MOVIMIENTO = /@media screen and \(prefers-reduced-motion: no-preference\)\s*\{[\s\S]*?\n\}/
  const HOVER = /@media \(hover: hover\)\s*\{[\s\S]*?\n\}/
  const SCROLL = /@supports \(animation-timeline: view\(\)\)\s*\{([\s\S]*?)\n {2}\}/
  const GRANDE = /\n {2}@media \(min-width: 64rem\)\s*\{([\s\S]*?)\n {2}\}/
  const cuadros = (nombre) => css.match(new RegExp(`@keyframes ${nombre}\\s*\\{([\\s\\S]*?)\\n\\}`))[1]
  const propiedades = (bloque) => new Set([...bloque.matchAll(/([\w-]+):/g)].map(([, propiedad]) => propiedad))

  it('cada animación vive en el bloque de movimiento: con movimiento reducido, todo queda quieto', () => {
    expect(css.match(MOVIMIENTO)[0]).toMatch(/animation:/)
    expect(css.replace(MOVIMIENTO, '')).not.toMatch(/animation:/)
    expect(css).not.toContain('prefers-reduced-motion: reduce')
  })

  it('cada animación usa unos cuadros que existen, y no sobra ninguno', () => {
    const usados = new Set([...css.matchAll(/animation:\s*([\w-]+)/g)].map(([, nombre]) => nombre))
    const definidos = new Set([...css.matchAll(/@keyframes ([\w-]+)/g)].map(([, nombre]) => nombre))
    expect(definidos).toEqual(usados)
  })

  it('ninguna entrada parte de la nada: la escala mínima es 0.85', () => {
    const escalas = [...css.matchAll(/scale\(([\d.]+)\)/g)].map(([, valor]) => Number(valor))
    expect(escalas.length).toBeGreaterThan(0)
    for (const escala of escalas) expect(escala).toBeGreaterThanOrEqual(0.85)
  })

  it('ningún filtro se anima: desenfocar una foto grande bloquea el hilo principal en un teléfono', () => {
    expect(sinComentarios).not.toMatch(/filter|blur\(/)
  })

  it('la foto de Óscar nunca se desvanece: se pinta desde el primer cuadro y las luces se encienden con una capa de noche', () => {
    expect(css.replace(MOVIMIENTO, '')).not.toMatch(/\.lamina-foto::after/)
    expect(css.match(MOVIMIENTO)[0]).toMatch(
      /\.lamina-foto::after\s*\{\s*content:\s*'';\s*position:\s*absolute;\s*inset:\s*0;\s*background:\s*var\(--color-fondo\);\s*opacity:\s*0;\s*pointer-events:\s*none;\s*animation:\s*encender 1100ms var\(--salida\) backwards;/,
    )
    expect(propiedades(cuadros('encender'))).toEqual(new Set(['opacity']))
    // Lo que mueve la foto o su marco solo la mueve: ninguno toca su opacidad.
    expect(propiedades(cuadros('llegar'))).toEqual(new Set(['transform']))
    expect(propiedades(cuadros('cruzar'))).toEqual(new Set(['transform']))
    expect(css).not.toMatch(/\.lamina-foto(?: img)?\s*\{[^}]*opacity/)
  })

  it('al cargar, Óscar entra nadando: se mueve el marco y sube desde abajo a la izquierda, sin pisar el texto', () => {
    const movimiento = css.match(MOVIMIENTO)[0]
    expect(movimiento).toMatch(/\n {2}\.lamina-foto\s*\{\s*animation:\s*llegar 1400ms var\(--nado\) backwards;\s*\}/)
    // Un solo movimiento: sin cuadros intermedios ni final, va directo a su lugar.
    expect(cuadros('llegar')).toMatch(/^\s*from\s*\{\s*transform:\s*translate\(-2rem, 1\.25rem\) rotate\(-4deg\) scale\(0\.94\);\s*\}\s*$/)
    // El nado frena menos que la salida: se ve el recorrido, no un salto.
    expect(tokens.nado).toBe('cubic-bezier(0.33, 1, 0.68, 1)')
    // El corrimiento no pasa del hueco mínimo entre columnas.
    expect(css).toMatch(/column-gap:\s*clamp\(2rem, 4vw, 4\.5rem\);/)
  })

  it('desde 64rem, Óscar sale de fuera de la pantalla, por la izquierda, en un solo movimiento', () => {
    const grande = css.match(MOVIMIENTO)[0].match(GRANDE)[1]
    expect(grande).toMatch(/\.lamina-foto\s*\{\s*animation:\s*cruzar 1800ms var\(--nado\) backwards;\s*\}/)
    // Hacia la izquierda no hay desplazamiento lateral.
    expect(cuadros('cruzar')).toMatch(/^\s*from\s*\{\s*transform:\s*translateX\(-100vw\);\s*\}\s*$/)
    // Pasa por delante del texto: la capa de noche sería un rectángulo negro sobre él.
    expect(grande).toMatch(/\.lamina-foto::after\s*\{\s*content:\s*none;\s*\}/)
  })

  it('el texto está quieto y Óscar lo descubre a su paso: la máscara recorre lo mismo que él, a la par', () => {
    const grande = css.match(MOVIMIENTO)[0].match(GRANDE)[1]
    expect(grande).toMatch(
      /\.portada\.pantalla h1,\s*\.portada\.pantalla \.bajada\s*\{\s*mask:\s*linear-gradient\(to right, var\(--color-fondo\) calc\(100% - 12rem\), transparent\) 0 0 \/ min\(67vw, 61rem\) 100% no-repeat;\s*animation:\s*descubrir 1800ms var\(--nado\) backwards;\s*\}/,
    )
    expect(cuadros('descubrir')).toMatch(/^\s*from\s*\{\s*mask-position:\s*-100vw 0;\s*\}\s*$/)
    // La máscara no corta lo que se asoma de una caja con interlínea 1.
    expect(grande).toMatch(/\.portada\.pantalla h1\s*\{\s*margin:\s*-0\.25em;\s*padding:\s*0\.25em;\s*\}/)
  })

  it('al llegar, Óscar se queda quieto: nada de la portada se mueve después de él ni sin fin', () => {
    const movimiento = css.match(MOVIMIENTO)[0]
    expect(movimiento).not.toMatch(/infinite|\.lamina-foto img/)
    const [, atraso] = movimiento.match(GRANDE)[1].match(/figcaption\s*\{\s*animation-delay:\s*(\d+)ms;/)
    expect(Number(atraso) + 400).toBeLessThan(1800)
  })

  it('el Óscar del logo se acomoda junto al nombre cuando el de la portada ya llegó', () => {
    expect(css.match(MOVIMIENTO)[0]).toMatch(/\.marca img\s*\{\s*animation:\s*acomodarse 900ms var\(--nado\) 700ms backwards;/)
    const acomodarse = cuadros('acomodarse')
    expect(acomodarse).toMatch(/from\s*\{\s*opacity:\s*0;\s*transform:\s*translateX\(-1rem\) rotate\(-10deg\) scale\(0\.9\);/)
    expect(acomodarse).toMatch(/60%\s*\{\s*opacity:\s*1;\s*transform:\s*translateX\(0\.125rem\) rotate\(4deg\) scale\(1\);\s*animation-timing-function:\s*ease-in-out;/)
    expect(propiedades(acomodarse)).toEqual(new Set(['opacity', 'transform', 'animation-timing-function']))
  })

  it('los bloques entran con el scroll solo donde hay líneas de tiempo de scroll y sin movimiento reducido', () => {
    expect(css.match(MOVIMIENTO)[0]).toMatch(SCROLL)
    expect(css.replace(MOVIMIENTO, '')).not.toContain('animation-timeline')
    const entrada = css.match(SCROLL)[1]
    expect(entrada).toMatch(/animation:\s*subir var\(--salida\) both;\s*animation-timeline:\s*view\(\);\s*animation-range:\s*entry 0% entry 75%;/)
    expect(propiedades(cuadros('subir'))).toEqual(new Set(['opacity', 'transform']))
  })

  it('el titular no se mueve nunca, y solo espera a Óscar desde 64rem: en un teléfono se lee de inmediato', () => {
    expect(css.match(MOVIMIENTO)[0]).toMatch(GRANDE)
    expect(css.match(MOVIMIENTO)[0].replace(GRANDE, '')).not.toMatch(/h1/)
    expect(propiedades(cuadros('descubrir'))).toEqual(new Set(['mask-position']))
    expect(css.match(SCROLL)[1]).not.toMatch(/\.bajada|portada[^{]*h1/)
  })

  it('de la portada, solo Óscar se mueve con el scroll, y solo al irse: se hunde en la noche', () => {
    const scroll = css.match(SCROLL)[1]
    expect(scroll).toMatch(/\.portada\.pantalla \.lamina\s*\{\s*animation:\s*hundir linear both;\s*animation-timeline:\s*view\(\);\s*animation-range:\s*exit 0% exit 100%;/)
    expect(scroll.match(/portada/g)).toHaveLength(1)
  })

  it('el panel se abre y su contenido no entra aparte: una sola entrada por contenedor', () => {
    const scroll = css.match(SCROLL)[1]
    expect(scroll).toMatch(/\.seccion\.destacada\s*\{\s*animation:\s*abrir/)
    expect(scroll).toContain('.seccion:not(.destacada) > h2')
    expect(scroll).toContain('.seccion:not(.destacada)::before')
    expect(scroll).not.toMatch(/comparacion/)
  })

  it('las tarjetas del mazo retroceden y se apagan al quedar atrás, salvo la última, solo con líneas de tiempo', () => {
    const scroll = css.match(SCROLL)[1]
    expect(scroll).toMatch(/\.pasos\s*\{\s*view-timeline:\s*--mazo block;/)
    expect(scroll).toMatch(/\.pasos > li:not\(:last-child\)\s*\{\s*animation:\s*apilar linear both;\s*animation-timeline:\s*--mazo;/)
    // Sin la pausa del final, la lista es una tarjeta y su hueco por paso; cada una se detiene 0.5rem más abajo
    // que la anterior, y la primera 1rem bajo la cabecera, como en su `top`.
    expect(scroll).toMatch(/--tramo:\s*calc\(\(100% - var\(--pausa, 0px\)\) \/ var\(--pasos\) - 0\.5rem\);/)
    // Cada tarjeta, y su capa de noche, cambia desde que se detiene hasta que la siguiente se detiene encima.
    expect(
      scroll.match(
        /animation-range:\s*exit-crossing calc\(var\(--i\) \* var\(--tramo\) - 1rem\) exit-crossing calc\(\(var\(--i\) \+ 1\) \* var\(--tramo\) - 1rem\);/g,
      ),
    ).toHaveLength(2)
    expect(scroll).not.toMatch(/exit-crossing calc\([^)]*25%/)
    // Cada tarjeta encima la achica 1,5 %: con ocho, la del fondo queda al 89,5 %.
    expect(cuadros('apilar')).toMatch(/transform:\s*scale\(calc\(1 - \(var\(--pasos\) - 1 - var\(--i\)\) \* 0\.015\)\)/)
    expect(cuadros('apagar')).toMatch(/opacity:\s*0\.45/)
  })

  it('el progreso de lectura solo existe donde el scroll puede dibujarlo', () => {
    expect(css).toMatch(/\.cabecera::after\s*\{[^}]*display:\s*none;[^}]*background:\s*var\(--color-acento\)/)
    expect(css.match(MOVIMIENTO)[0]).toMatch(
      /@supports \(animation-timeline: scroll\(\)\)\s*\{\s*\.cabecera::after\s*\{\s*display:\s*block;\s*animation:\s*progreso linear both;\s*animation-timeline:\s*scroll\(root block\);/,
    )
  })

  it('las escenas solo esperan en pantalla y sin movimiento reducido: impreso o sin script, todo sale completo', () => {
    const movimiento = css.match(MOVIMIENTO)[0]
    expect(sinComentarios.replace(MOVIMIENTO, '')).not.toContain('data-escena')
    for (const espera of [
      "[data-escena='espera'] .banda",
      "[data-escena='espera'] .personas",
      "[data-escena='espera'] .lote-cabeza::after",
      "[data-escena='espera'] .hallazgos div",
      "[data-escena='espera'] .vineta-lista div",
      "[data-escena='espera'] .sumados div",
      "[data-escena='espera'] .prompt code",
    ]) {
      expect(movimiento).toContain(espera)
    }
  })

  it('los lotes se leen a la vez, cada uno a su ritmo, y lo que encontró llega cuando se llena su barra', () => {
    const movimiento = css.match(MOVIMIENTO)[0]
    const ritmos = [...movimiento.matchAll(/\.lotes > li[^{]*\{\s*--lectura:\s*(\d+)ms;/g)].map(([, ms]) => Number(ms))
    expect(new Set(ritmos).size).toBe(3)
    expect(movimiento).toMatch(/\[data-escena='espera'\] \.lote-cabeza::after\s*\{\s*transform:\s*scaleX\(0\);/)
    expect(movimiento).toMatch(/\[data-escena='vista'\] \.lote-cabeza::after\s*\{\s*transition:\s*transform var\(--lectura\) linear;/)
    expect(movimiento).toMatch(/\[data-escena='vista'\] \.hallazgos div\s*\{\s*transition:\s*opacity 300ms var\(--salida\) var\(--lectura\),/)
    // El pie llega después del lote más lento y de su último hallazgo.
    const pie = Number(movimiento.match(/\.lotes \+ \.ficha-pie\s*\{\s*transition:\s*opacity 400ms var\(--salida\) (\d+)ms;/)[1])
    expect(pie).toBeGreaterThanOrEqual(Math.max(...ritmos) + 200)
  })

  it('la pregunta se teclea de a una letra y solo donde cabe en una línea', () => {
    expect(css.match(MOVIMIENTO)[0]).toMatch(
      /@container \(min-width: 28rem\)\s*\{\s*\[data-escena='espera'\] \.prompt code\s*\{\s*clip-path:\s*inset\(0 100% 0 0\);\s*\}\s*\[data-escena='vista'\] \.prompt code\s*\{\s*clip-path:\s*inset\(0\);\s*transition:\s*clip-path 1100ms steps\(var\(--letras\), end\);/,
    )
    expect(css).toMatch(/\.prompt code\s*\{\s*justify-self:\s*start;/)
  })

  it('el perfil se arma: los rasgos que sumó la búsqueda llegan después de la base, uno tras otro', () => {
    const movimiento = css.match(MOVIMIENTO)[0]
    expect(movimiento).toMatch(/\[data-escena='espera'\] \.sumados div\s*\{\s*opacity:\s*0;\s*transform:\s*translateY\(0\.25rem\);/)
    expect(movimiento).toMatch(
      /\[data-escena='vista'\] \.sumados div\s*\{\s*transition:\s*opacity 300ms var\(--salida\) 400ms,\s*transform 300ms var\(--salida\) 400ms;/,
    )
    expect(movimiento).toMatch(/\[data-escena='vista'\] \.sumados div \+ div\s*\{\s*transition-delay:\s*550ms;/)
  })

  it('la base del perfil va en dos columnas y, donde la ficha es ancha, en tres', () => {
    expect(css).toMatch(/\.rasgos\s*\{\s*display:\s*grid;\s*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\);/)
    expect(css).toMatch(/@container \(min-width: 26rem\)\s*\{\s*\.rasgos\s*\{\s*grid-template-columns:\s*repeat\(3, minmax\(0, 1fr\)\);/)
    expect(css).toMatch(/\.sumados\s*\{\s*grid-template-columns:\s*minmax\(0, 1fr\);/)
  })

  it('cada rasgo sumado lleva un «+» naranja, el color de la acción y el dato', () => {
    expect(css).toMatch(/\.sumados dt::before\s*\{[^}]*color:\s*var\(--color-acento\);/)
  })

  it('la población se sortea fila por fila: diez pasos, uno por fila', () => {
    expect(css.match(MOVIMIENTO)[0]).toMatch(/\[data-escena='vista'\] \.personas\s*\{\s*clip-path:\s*inset\(0\);\s*transition:\s*clip-path 800ms steps\(10, end\);/)
    expect(css).toMatch(/\.personas\s*\{[^}]*grid-template-columns:\s*repeat\(10, 0\.75rem\)/)
  })

  it('al cargar, bajo 64rem, solo se asientan la bajada y el epígrafe, después de que llega la foto', () => {
    const movimiento = css.match(MOVIMIENTO)[0]
    expect(movimiento).toMatch(/\.portada\.pantalla \.bajada\s*\{\s*animation:\s*asomar 700ms var\(--salida\) 120ms backwards;/)
    expect(movimiento).toMatch(/\.portada\.pantalla figcaption\s*\{\s*animation:\s*fundir 400ms var\(--salida\) 600ms backwards;/)
  })

  it('los colores de Volutus pasan por su ola en cascada, la línea de arriba primero, y terminan sin dejar rastro', () => {
    const movimiento = css.match(MOVIMIENTO)[0]
    expect(movimiento).toMatch(/\.pasando \.ola-coral\s*\{\s*animation:\s*pasar 1200ms linear;/)
    expect(movimiento).toMatch(/\.pasando \.ola-atardecer\s*\{\s*animation:\s*pasar 1200ms linear 120ms;/)
    expect(movimiento).toMatch(/\.pasando \.ola-mar\s*\{\s*animation:\s*pasar 1200ms linear 240ms;/)
    expect(propiedades(cuadros('pasar'))).toEqual(new Set(['opacity', 'stroke-dasharray', 'stroke-dashoffset']))
    expect(cuadros('pasar')).toMatch(/^\s*0% \{\s*opacity: 0;[\s\S]*100% \{\s*opacity: 0;\s*stroke-dasharray: 0 200;\s*stroke-dashoffset: -100;\s*\}\s*$/)
  })

  it('el hover solo se aplica con un puntero que puede pasar por encima', () => {
    expect(css.match(HOVER)[0]).toMatch(/\.copiar:hover/)
    expect(css.replace(HOVER, '')).not.toMatch(/:hover/)
  })

  it('el tema nuevo se abre en un círculo desde el botón, sobre el anterior, que no se mueve ni se funde', () => {
    const movimiento = css.match(MOVIMIENTO)[0]
    expect(movimiento).toMatch(/::view-transition-old\(root\)\s*\{\s*animation-name:\s*none;\s*\}/)
    expect(movimiento).toMatch(/::view-transition-new\(root\)\s*\{\s*mix-blend-mode:\s*normal;\s*animation:\s*propagar 700ms var\(--nado\);\s*\}/)
    expect(cuadros('propagar')).toMatch(
      /^\s*from\s*\{\s*clip-path:\s*circle\(0 at var\(--onda-x\) var\(--onda-y\)\);\s*\}\s*to\s*\{\s*clip-path:\s*circle\(var\(--onda-radio\) at var\(--onda-x\) var\(--onda-y\)\);\s*\}\s*$/,
    )
  })

  it('el botón de copiar responde al presionarlo encogiéndose, sin moverse de su lugar', () => {
    expect(css).toMatch(/\.copiar:active\s*\{[^}]*transform:\s*scale\(0\.97\)/)
    expect(css).toMatch(/\.copiar\s*\{[^}]*transition:[^}]*transform 160ms/)
  })

  it('ninguna transición anima todas las propiedades a la vez', () => {
    expect(css).not.toMatch(/transition:\s*all\b/)
  })
})

describe('accesibilidad y adaptación', () => {
  it('los botones y enlaces de la cabecera miden al menos 44 px de alto', () => {
    expect(css).toMatch(/\.copiar\s*\{[^}]*min-height:\s*44px/)
    expect(css).toMatch(/\.navegacion a\s*\{[^}]*min-height:\s*44px/)
    expect(css).toMatch(/\.marca\s*\{[^}]*min-height:\s*44px/)
  })

  it('el botón de copiar sube al renglón del comando según el ancho de la ficha, no el de la pantalla', () => {
    expect(css).toMatch(/\.ficha\s*\{[^}]*container-type:\s*inline-size/)
    expect(css).toMatch(/@container \(min-width: 28rem\)\s*\{\s*\.ficha-pasos li\s*\{[^}]*'numero comando boton'/)
  })

  it('el botón de copiar tiene ancho mínimo, para que cambiar su texto no mueva nada', () => {
    expect(css).toMatch(/\.copiar\s*\{[^}]*min-width:\s*\d/)
  })

  it('el botón de copiar tiene borde, para seguir visible con contraste alto', () => {
    expect(css).toMatch(/\.copiar\s*\{[^}]*border:\s*1px solid transparent/)
  })

  it('la cabecera queda fija arriba, sobre su propio fondo, y nada queda bajo ella al saltar a un tramo', () => {
    expect(css).toMatch(/\.cabecera\s*\{\s*position:\s*sticky;\s*top:\s*0;[^}]*background:\s*var\(--color-fondo\)/)
    expect(tokens.cabecera).toBe('calc(4rem + 1px)')
    expect(css).toMatch(/html\s*\{[^}]*scroll-padding-top:\s*var\(--cabecera\)/)
  })

  it('la cabecera suelta las anclas bajo 80rem y, en el teléfono, la documentación y GitHub, pero nunca la acción de instalar, el tema ni el idioma', () => {
    expect(css).toMatch(
      /@media \(max-width: 79\.99rem\)\s*\{\s*\.navegacion \.ancla:not\(\.documentos\)\s*\{\s*display:\s*none;/,
    )
    const telefono = css.match(/@media \(max-width: 47\.99rem\)\s*\{([\s\S]*?)\n\}/)[1]
    expect(telefono).toMatch(/\.navegacion \.documentos,\s*\.navegacion \.externo\s*\{\s*display:\s*none;/)
    expect(css).not.toMatch(/\.instalar[^{]*\{[^}]*display:\s*none/)
    expect(telefono).not.toMatch(/\.(?:tema|idioma)\b[^{]*\{[^}]*display:\s*none/)
  })

  it('los enlaces de la cabecera nunca se parten en dos renglones, y entre 80 y 90rem van más juntos', () => {
    expect(css).toMatch(/\.navegacion a\s*\{[^}]*white-space:\s*nowrap/)
    expect(css).toMatch(/@media \(min-width: 80rem\) and \(max-width: 89\.99rem\)\s*\{\s*\.navegacion\s*\{\s*gap:\s*0 1\.25rem;/)
  })

  it('el nombre de la cabecera es grande, pero se achica en los teléfonos angostos y no estira la cabecera', () => {
    expect(css).toMatch(/\n\.marca\s*\{[^}]*font-size:\s*clamp\(1\.375rem, 7vw, 1\.75rem\);\s*line-height:\s*1;/)
  })

  it('en el teléfono, el nombre que no cabe junto al logo baja a un renglón que no se ve: la cabecera sirve en cualquier idioma', () => {
    const telefono = css.match(/@media \(max-width: 47\.99rem\)\s*\{([\s\S]*?)\n\}/)[1]
    expect(telefono).toMatch(/\.marca\s*\{\s*flex-wrap:\s*wrap;\s*min-width:\s*2\.75rem;\s*height:\s*44px;\s*line-height:\s*44px;\s*overflow:\s*hidden;/)
    expect(telefono).toMatch(/\.marca img\s*\{\s*height:\s*44px;\s*object-fit:\s*contain;/)
    expect(telefono).toMatch(/\.navegacion\s*\{\s*flex:\s*none;/)
  })

  it('el menú de idiomas cuelga bajo la cabecera, con enlaces de 44 px, y donde no hay popover no se ve', () => {
    expect(css).toMatch(/\n\.idioma\s*\{[^}]*min-width:\s*44px;\s*min-height:\s*44px;/)
    expect(css).toMatch(/\n\.idiomas\s*\{\s*position:\s*fixed;\s*inset:\s*calc\(var\(--cabecera\) \+ 0\.5rem\) var\(--margen\) auto auto;/)
    expect(css).toMatch(/\.idiomas a\s*\{[^}]*min-height:\s*44px;/)
    expect(css).toMatch(/\n\.pie-fila a\s*\{[^}]*min-height:\s*44px;/)
    expect(css).toMatch(/@supports not selector\(:popover-open\)\s*\{\s*\.idioma,\s*\.idiomas\s*\{\s*display:\s*none;/)
  })

  it('el idioma actual no se marca solo con color: también con peso', () => {
    expect(css).toMatch(/\.idiomas \[aria-current\]\s*\{\s*color:\s*var\(--color-acento\);\s*font-weight:\s*600;/)
  })

  it('el título del pie se parte donde dice cada idioma, para que el pez no tape una palabra', () => {
    expect(css).toMatch(/\n\.pie h2\s*\{[^}]*white-space:\s*pre-line;/)
    expect(css).not.toMatch(/\.pie h2\s*\{[^}]*max-width/)
  })

  it('la portada encaja cerca del comienzo de cada pantalla, sin atrapar lo que no cabe en una, y solo donde hay pantallas', () => {
    expect(css).toMatch(/html:has\(\.pantalla\)\s*\{\s*scroll-snap-type:\s*y proximity;/)
    expect(css).not.toMatch(/html\s*\{[^}]*scroll-snap-type/)
    expect(sinComentarios).not.toMatch(/mandatory/)
    expect(css).toMatch(/\.pie\s*\{[^}]*scroll-snap-align:\s*end;/)
  })

  it('cada pantalla mide el alto de la ventana bajo la cabecera y centra lo que lleva, con alternativa a lvh', () => {
    const pantalla = css.match(/\n\.pantalla\s*\{([^}]*)\}/)[1]
    expect(pantalla).toMatch(/display:\s*grid;\s*align-content:\s*center;/)
    expect(pantalla).toMatch(/min-height:\s*calc\(100vh - var\(--cabecera\)\);\s*min-height:\s*calc\(100lvh - var\(--cabecera\)\);/)
    expect(pantalla).toMatch(/scroll-snap-align:\s*start;\s*scroll-margin-bottom:\s*calc\(100svh - 100lvh\);/)
  })

  it('se llega a «Cómo funciona» como a una pantalla: encaja en su comienzo, con el aire de arriba de una pantalla', () => {
    expect(css).toMatch(/\n\.seccion\.metodo\s*\{\s*padding-top:\s*var\(--pantalla-relleno\);\s*scroll-snap-align:\s*start;\s*\}/)
    // Va después de .seccion, que le daba el relleno de --seccion, para mandar sobre él.
    expect(css.indexOf('\n.seccion.metodo {')).toBeGreaterThan(css.indexOf('\n.seccion {'))
    expect(css).toMatch(/\n\.seccion\s*\{[^}]*padding:\s*var\(--seccion\) var\(--margen\) 0;/)
  })

  it('en una laptop baja, los títulos de todas las secciones se achican, también el de «Cómo funciona», para que su primera tarjeta entre', () => {
    const [, bajo] = css.match(/@media \(min-width: 64rem\) and \(max-height: 56rem\)\s*\{([\s\S]*?)\n\}/)
    expect(bajo).toMatch(/\.seccion::before\s*\{\s*margin-bottom:\s*1\.25rem;/)
    expect(bajo).toMatch(/\.seccion > h2\s*\{\s*margin-bottom:\s*2rem;\s*font-size:\s*var\(--t-cifra\);/)
    expect(bajo).toMatch(/\.metodo > \.entrada\s*\{\s*margin-bottom:\s*2rem;/)
    // Y las tarjetas bajan de 24rem a 21rem de alto mínimo: la primera cabe sobre el botón «siguiente».
    expect(css).toMatch(/\.pasos > li\s*\{[^}]*min-height:\s*24rem;/)
    expect(bajo).toMatch(/\.pasos > li\s*\{\s*min-height:\s*21rem;/)
    expect(bajo).not.toMatch(/\.seccion\.pantalla/)
  })

  it('el botón «siguiente» es fijo, de ancho fijo, y no se ve hasta que el script lo muestra, desde 48rem', () => {
    const siguiente = css.match(/\n\.siguiente\s*\{([^}]*)\}/)[1]
    expect(siguiente).toMatch(/position:\s*fixed;/)
    expect(siguiente).toMatch(/display:\s*none;/)
    expect(siguiente).toMatch(/width:\s*18rem;\s*min-height:\s*44px;/)
    expect(siguiente).toMatch(/bottom:\s*calc\(1\.25rem \+ env\(safe-area-inset-bottom, 0px\)\);/)
    expect(css).toMatch(/@media \(min-width: 48rem\)\s*\{[\s\S]*?\.siguiente:not\(\[hidden\]\)\s*\{\s*display:\s*flex;/)
  })

  it('el mazo se apila con sticky, cada tarjeta un poco más abajo, solo donde una tarjeta cabe en la ventana', () => {
    expect(css).toMatch(
      /@media \(min-width: 48rem\) and \(min-height: 60rem\), \(min-width: 64rem\) and \(min-height: 40rem\)\s*\{[\s\S]*?\.pasos > li\s*\{\s*position:\s*sticky;\s*top:\s*calc\(var\(--cabecera\) \+ 1rem \+ var\(--i\) \* 0\.5rem\);/,
    )
    // Todas miden lo que la más alta, y la pausa va dentro de la lista: una fija no sale de su caja de
    // contenido, así que ninguna se va antes de que llegue la última y el mazo entero queda quieto al final.
    const [, mazo] = css.match(
      /@media \(min-width: 48rem\) and \(min-height: 60rem\), \(min-width: 64rem\) and \(min-height: 40rem\)\s*\{([\s\S]*?)\n\}/,
    )
    expect(mazo).toMatch(/\.pasos\s*\{\s*--pausa:\s*12svh;\s*grid-template-rows:\s*repeat\(var\(--pasos\), 1fr\);/)
    expect(mazo).toMatch(/\.pasos::after\s*\{\s*content:\s*'';\s*height:\s*var\(--pausa\);/)
    expect(mazo).not.toMatch(/padding-bottom/)
    // En el teléfono las tarjetas miden más que la ventana: ninguna regla sin ancho mínimo las fija.
    expect(sinComentarios).not.toMatch(/@media \(min-height: [\d.]+rem\)[,\s{]/)
    expect(css).toMatch(/\.pasos > li\s*\{[^}]*border-radius:\s*var\(--radio-panel\);\s*background:\s*var\(--color-superficie\);/)
  })

  it('el titular no pasa de 6.5rem, para que Óscar entre en el primer pantallazo', () => {
    const [, maximo] = css.match(/\.portada h1\s*\{[^}]*font-size:\s*clamp\([^,]+,[^,]+,\s*([\d.]+)rem\)/)
    expect(Number(maximo)).toBeLessThanOrEqual(6.5)
  })

  it('las respuestas a las preguntas van en gris, bajo su pregunta', () => {
    expect(css).toMatch(/\.preguntas p\s*\{[^}]*margin:\s*0\.5rem 0 0;\s*color:\s*var\(--color-texto-secundario\)/)
    expect(css).toMatch(/\.preguntas details\s*\{\s*padding:\s*1\.5rem 0;\s*border-top:\s*1px solid var\(--color-linea\);/)
  })

  describe('los desplegables', () => {
    const telefono = () =>
      [...css.matchAll(/\n@media ([^{]+?)\s*\{([\s\S]*?)\n\}/g)].find(
        ([, media, cuerpo]) => media === '(max-width: 47.99rem)' && cuerpo.includes('summary'),
      )[2]

    it('en una pantalla ancha el título no lleva marcador ni parece un control', () => {
      expect(css).toMatch(/\nsummary\s*\{\s*display:\s*block;\s*list-style:\s*none;\s*\}/)
      expect(css).toMatch(/\nsummary::-webkit-details-marker\s*\{\s*display:\s*none;\s*\}/)
      expect(css).not.toMatch(/\nsummary\s*\{[^}]*cursor/)
    })

    it('una etapa cerrada esconde también su viñeta', () => {
      expect(css).toMatch(/\.pasos > li:has\(> details:not\(\[open\]\)\) > \.vineta\s*\{\s*display:\s*none;\s*\}/)
    })

    it('en el teléfono cada título mide al menos un dedo y se toca', () => {
      expect(telefono()).toMatch(/\n {2}summary\s*\{[^}]*min-height:\s*44px;\s*cursor:\s*pointer;/)
    })

    it('en el teléfono un «+» dice que se abre y un «−» que se cierra, sin que lo lean', () => {
      const cuerpo = telefono()
      expect(cuerpo).toMatch(/\n {2}summary::after\s*\{\s*content:\s*'\+';\s*content:\s*'\+' \/ '';/)
      expect(cuerpo).toMatch(/\[open\] > summary::after\s*\{\s*content:\s*'−';\s*content:\s*'−' \/ '';\s*\}/)
      expect(cuerpo).toMatch(/summary:active::after\s*\{\s*transform:\s*scale\(0\.85\);/)
      expect(css.match(/@media \(hover: hover\)\s*\{[\s\S]*?\n\}/)[0]).toMatch(/summary:hover::after\s*\{\s*color:\s*var\(--color-texto\);/)
    })

    it('en el teléfono el signo de una etapa va al medio de sus dos renglones, y el de una pregunta al de su único renglón', () => {
      const cuerpo = telefono()
      expect(cuerpo).toMatch(/\n {2}summary::after\s*\{[^}]*grid-area:\s*1 \/ 2;/)
      expect(cuerpo).toMatch(/\.pasos summary::after\s*\{\s*grid-row:\s*1 \/ span 2;/)
    })

    it('en el teléfono las etapas van juntas y su número en una columna angosta', () => {
      const cuerpo = telefono()
      expect(cuerpo).toMatch(/\.pasos\s*\{\s*gap:\s*0\.5rem;/)
      expect(cuerpo).toMatch(/\.pasos > li\s*\{\s*grid-template-columns:\s*2rem minmax\(0, 1fr\);/)
    })

    it('en el teléfono la comparación va en dos columnas, con sus nombres una vez arriba', () => {
      const cuerpo = telefono()
      expect(cuerpo).toMatch(/\.comparacion tr\s*\{\s*display:\s*grid;\s*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\);/)
      expect(cuerpo).toMatch(/\.comparacion tbody th\s*\{\s*grid-column:\s*1 \/ -1;/)
      expect(cuerpo).toMatch(/\.comparacion thead th:first-child\s*\{\s*display:\s*none;/)
      expect(cuerpo).not.toMatch(/\.comparacion thead\s*\{/)
      expect(css).not.toMatch(/\.comparacion td::before/)
    })

    it('en el teléfono hay menos aire bajo el número y la entrada de cada sección', () => {
      const cuerpo = telefono()
      expect(cuerpo).toMatch(/\.seccion::before\s*\{\s*margin-bottom:\s*1\.25rem;/)
      expect(cuerpo).toMatch(/\.entrada\s*\{\s*margin-bottom:\s*2rem;/)
    })
  })

  it('los números de sección, de paso, los prompts y los «+» de los rasgos son decorativos: los lectores de pantalla no los leen', () => {
    for (const regla of [
      '.seccion::before',
      '.pasos > li::before',
      '.ficha-pasos li::before',
      '.ficha-pasos .uso::before',
      '.prompt::before',
      '.sumados dt::before',
    ]) {
      const cuerpo = css.match(new RegExp(`${regla.replaceAll('.', '\\.')}\\s*\\{([^}]*)\\}`))[1]
      const [respaldo, callado] = [...cuerpo.matchAll(/content:\s*([^;]+);/g)].map(([, valor]) => valor)
      expect(callado, regla).toBe(`${respaldo} / ''`)
    }
  })

  it('numera las secciones con un contador de dos cifras', () => {
    expect(css).toMatch(/main\s*\{\s*counter-reset:\s*seccion;/)
    expect(css).toMatch(/\.seccion\s*\{[^}]*counter-increment:\s*seccion;/)
    expect(css).toMatch(/\.seccion::before\s*\{[^}]*counter\(seccion, decimal-leading-zero\)/)
  })

  it('la foto del pie va pegada al borde derecho y a la línea del crédito, donde corta al pez, y por delante del final del título', () => {
    expect(css).toMatch(/\.pie\s*\{[^}]*grid-template-columns:\s*var\(--margen\) calc\(var\(--t-pie\) \* 5\) minmax\(0, 1fr\);/)
    expect(css).toMatch(/\.pie-foto\s*\{\s*grid-area:\s*1 \/ 3;\s*width:\s*min\(calc\(100% \+ var\(--t-pie\) \* 0\.6\), 64rem\);\s*margin:\s*0 0 0 calc\(var\(--t-pie\) \* -0\.6\);/)
    expect(css).toMatch(/\.pie h2\s*\{\s*grid-area:\s*1 \/ 2 \/ 2 \/ 4;/)
    expect(css).toMatch(/\.pie-foto\s*\{\s*position:\s*relative;\s*z-index:\s*1;[^}]*justify-self:\s*end;[^}]*pointer-events:\s*none;/)
    expect(css.match(/\n\.pie\s*\{([^}]*)\}/)[1]).not.toMatch(/padding/)
  })

  it('el pie recorta lo que asoma por el borde mientras el pez entra nadando: la página nunca se desplaza de lado', () => {
    expect(css).toMatch(/\n\.pie\s*\{[^}]*overflow-x:\s*hidden;\s*overflow-x:\s*clip;/)
    expect(css).toMatch(/@keyframes nadar\s*\{\s*from\s*\{\s*opacity:\s*0;\s*transform:\s*translateX\(4%\);/)
  })

  it('bajo 64rem el pie sigue el orden del documento: el título, el pez montado sobre su última línea y, debajo, el crédito', () => {
    const base = css.slice(0, css.indexOf('@media'))
    expect(base).toMatch(/\.pie-foto\s*\{[^}]*margin-top:\s*calc\(2rem - 25vw\);/)
    for (const [, cuerpo] of base.matchAll(/\n\.pie[\w-]*(?: h2)?\s*\{([^}]*)\}/g)) expect(cuerpo).not.toMatch(/grid-(?:row|area)|order:/)
  })

  it('bajo 64rem el título abre el pie: lleva aire arriba para que no se corte la tilde de Óscar, que se asoma de su línea', () => {
    expect(css).toMatch(/\n\.pie h2\s*\{[^}]*margin:\s*0;\s*padding:\s*0\.25em var\(--margen\) 0;/)
  })

  it('el crédito cierra el pie en su propia franja, bajo una línea, y desde 64rem ocupa todo el ancho en una fila', () => {
    expect(css).toMatch(/\n\.pie-texto\s*\{\s*margin:\s*0 var\(--margen\);[^}]*border-top:\s*1px solid var\(--color-linea\);/)
    expect(css).toMatch(/@media \(min-width: 64rem\)\s*\{[\s\S]*?\.pie-texto\s*\{\s*grid-column:\s*1 \/ -1;\s*display:\s*flex;/)
  })

  it('Óscar se mide por el alto que queda, para que la portada quepa en su pantalla, con alternativa a svh', () => {
    expect(css).toMatch(/\.lamina\s*\{[^}]*max-width:\s*40rem;\s*max-width:\s*min\(40rem, max\(17rem, calc\(\(100svh - var\(--cabecera\) - 26rem\) \* 1\.756\)\)\);/)
    expect(css).toMatch(/\.portada\.pantalla \.lamina\s*\{[^}]*max-width:\s*min\(46rem, calc\(\(100svh - var\(--cabecera\) - 6rem\) \* 1\.756\)\);/)
    // El factor es la proporción de la foto.
    expect(FOTO_OSCAR.ancho / FOTO_OSCAR.alto).toBeCloseTo(1.756, 3)
  })

  it('muestra el foco con un contorno visible', () => {
    expect(css).toMatch(/:focus-visible\s*\{[^}]*outline:\s*3px solid/)
  })

  it('muestra el salto al contenido al enfocarlo', () => {
    expect(css).toMatch(/\.salto:focus\s*\{[^}]*top:\s*1rem/)
  })

  it('evita el desbordamiento de las imágenes', () => {
    expect(css).toMatch(/img\s*\{[^}]*max-width:\s*100%/)
  })

  it('no deja que iOS cambie el tamaño del texto al girar', () => {
    expect(css).toContain('-webkit-text-size-adjust: 100%')
  })

  it('adapta la tipografía de los titulares con clamp', () => {
    expect(css).toMatch(/\.portada h1\s*\{[^}]*font-size:\s*clamp\(/)
    expect(tokens['t-h2']).toMatch(/^clamp\(/)
  })
})

describe('documentación', () => {
  // Cada media query de la documentación, por su condición.
  const bloque = (condicion, contiene) =>
    [...css.matchAll(/\n@media ([^{]+?)\s*\{([\s\S]*?)\n\}/g)].find(([, media, cuerpo]) => media === condicion && cuerpo.includes(contiene))[2]

  it('el texto se lee a 72 caracteres como máximo', () => {
    expect(css).toMatch(/\.doc-seccion > p,\s*\.doc-seccion > ul:not\(\.apartados\),\s*\.doc-seccion > ol\s*\{\s*max-width:\s*72ch;/)
  })

  it('una línea divide cada sección de la anterior, y al saltar a una queda bajo la de la cabecera', () => {
    expect(css).toMatch(/\.doc-seccion\s*\{\s*padding-block:\s*clamp\(3rem, 6vw, 5rem\);\s*scroll-margin-top:\s*-1px;/)
    expect(css).toMatch(/\.doc-seccion \+ \.doc-seccion\s*\{\s*border-top:\s*1px solid var\(--color-linea\);/)
  })

  it('bajo 64rem, una línea separa cada tema del índice y su nombre va en la serif, para que no se lea como una sola lista', () => {
    const arriba = bloque('(max-width: 63.99rem)', '.indice')
    expect(arriba).toMatch(/\.indice\s*\{[^}]*border-bottom:\s*1px solid var\(--color-linea\);/)
    expect(arriba).toMatch(/\.indice div\s*\{[^}]*padding:\s*1\.75rem 0;\s*border-top:\s*1px solid var\(--color-linea\);/)
    expect(arriba).toMatch(/\.indice p\s*\{\s*font-family:\s*var\(--fuente-serif\);\s*font-size:\s*var\(--t-h3\);/)
  })

  it('en una tableta, el nombre de cada tema va a la izquierda de sus enlaces', () => {
    expect(bloque('(min-width: 40rem) and (max-width: 63.99rem)', '.indice')).toMatch(
      /\.indice div\s*\{\s*grid-template-columns:\s*9rem minmax\(0, 1fr\);/,
    )
  })

  it('desde 64rem el índice queda a la vista, con su propio scroll, y el botón que vuelve a él sobra', () => {
    const escritorio = bloque('(min-width: 64rem)', '.indice')
    expect(escritorio).toMatch(/\.indice\s*\{[^}]*position:\s*sticky;\s*top:\s*var\(--cabecera\);/)
    expect(escritorio).toMatch(/max-height:\s*calc\(100vh - var\(--cabecera\)\);\s*max-height:\s*calc\(100dvh - var\(--cabecera\)\);[^}]*overflow-y:\s*auto;/)
    expect(escritorio).toMatch(/\.al-indice\s*\{\s*display:\s*none;/)
  })

  it('la sección que se lee no se marca solo con color: también lleva su barra y más peso', () => {
    expect(bloque('(min-width: 64rem)', '.indice')).toMatch(
      /\.indice \[aria-current\]\s*\{\s*border-color:\s*var\(--color-acento\);\s*color:\s*var\(--color-texto\);\s*font-weight:\s*600;/,
    )
  })

  it('para el dedo, cada enlace del índice y el botón que vuelve a él miden 44 px: solo un puntero fino los junta', () => {
    expect(css).toMatch(/\.indice a,\s*\.apartados a\s*\{[^}]*min-height:\s*44px;/)
    expect(css).toMatch(/\.al-indice\s*\{[^}]*min-height:\s*44px;/)
    expect(css).toMatch(/@media \(min-width: 64rem\) and \(pointer: fine\)\s*\{\s*\.indice a,\s*\.apartados a\s*\{\s*min-height:\s*1\.875rem;/)
  })

  it('una línea larga de código se desplaza dentro de su bloque, y la página nunca de lado', () => {
    expect(css).toMatch(/\.bloque pre\s*\{[^}]*overflow-x:\s*auto;/)
    expect(css).toMatch(/\.doc-seccion :is\(p, li, td, th\) code\s*\{[^}]*overflow-wrap:\s*break-word;/)
  })

  it('el botón de copiar de un bloque va contorneado: el naranja queda para la acción', () => {
    expect(css).toMatch(
      /\.bloque \.copiar:not\(\[data-estado='hecho'\]\)\s*\{\s*border-color:\s*var\(--color-linea\);\s*background:\s*var\(--color-superficie\);\s*color:\s*var\(--color-texto\);/,
    )
  })

  it('el código dentro de un título toma la letra del título', () => {
    expect(css).toMatch(/\.doc-seccion :is\(h2, h3, h4\) code,\s*\.doc-seccion \.apartados code\s*\{[^}]*font:\s*inherit;/)
  })

  it('en el teléfono cada fila de una tabla es una tarjeta que dice el nombre de cada columna', () => {
    const telefono = bloque('(max-width: 47.99rem)', '.tabla')
    expect(telefono).toMatch(/\.tabla tr\s*\{\s*display:\s*grid;/)
    expect(telefono).toMatch(/\.tabla td\[data-l\]::before\s*\{\s*content:\s*attr\(data-l\);/)
  })

  it('saltar de una sección a otra es inmediato', () => {
    expect(css).toMatch(/html:has\(\.documentacion\)\s*\{\s*scroll-behavior:\s*auto;/)
  })
})
