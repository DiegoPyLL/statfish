import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('../../src/styles/main.css', import.meta.url), 'utf8')
// El CSS sin sus comentarios: lo que un comentario nombra no es una regla.
const sinComentarios = css.replace(/\/\*[\s\S]*?\*\//g, '')

const RAIZ = /(?:^|\n):root\s*\{([^}]*)\}/

const tokens = Object.fromEntries(
  [...css.match(RAIZ)[1].matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, nombre, valor]) => [nombre, valor.trim()]),
)
const color = (nombre) => tokens[`color-${nombre}`]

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
  it('son colores hexadecimales de seis cifras', () => {
    const colores = Object.keys(tokens).filter((nombre) => nombre.startsWith('color-'))
    expect(colores.length).toBeGreaterThan(0)
    for (const nombre of colores) expect(tokens[nombre], nombre).toMatch(/^#[0-9a-f]{6}$/)
  })

  it('el fondo es el negro exacto del fondo de la foto, para que no se note su borde', () => {
    expect(color('fondo')).toBe('#000000')
  })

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

  it('la banda del intervalo se distingue de la tarjeta del gráfico (3:1, WCAG 1.4.11)', () => {
    expect(css).toMatch(/\.grafico\s*\{[^}]*background:\s*var\(--color-superficie\)/)
    expect(css).toMatch(/\.banda\s*\{[^}]*background:\s*var\(--color-aleta\)/)
    expect(contraste(color('aleta'), color('superficie'))).toBeGreaterThanOrEqual(3)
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
    for (const marca of ['acento', 'aleta']) expect(contraste(color(marca), color('superficie'))).toBeGreaterThanOrEqual(3)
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

describe('un solo tema', () => {
  it('declara color-scheme oscuro para controles y barras de desplazamiento', () => {
    expect(css.match(RAIZ)[1]).toContain('color-scheme: dark')
  })

  it('es el mismo con el tema claro o el oscuro: ningún bloque lo redefine', () => {
    expect(css).not.toContain('prefers-color-scheme')
    expect(css).not.toContain('data-theme')
    expect(css.match(/(?:^|\n):root[\s{:[]/g)).toHaveLength(1)
  })
})

describe('uso de los tokens', () => {
  const reglas = css.replace(RAIZ, '')

  it('ninguna regla escribe un color a mano: todo sale de un token', () => {
    expect(reglas).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/)
  })

  // Las fija cada elemento en su style: la mediana de cada banda, el lugar de
  // cada tarjeta del mazo, cuántas tarjetas tiene y el largo de la pregunta
  // que se teclea. La escena de los lotes fija el ritmo de cada carril.
  const PROPIAS = ['mediana', 'i', 'letras', 'pasos', 'lectura']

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
    expect(css).toMatch(/\.pie-invitacion,\s*i\s*\{\s*font-family:\s*var\(--fuente-serif\)/)
  })

  it('cada fuente web declara font-display y vive en public/fonts', () => {
    expect(caras.length).toBeGreaterThan(0)
    for (const cara of caras) {
      expect(cara).toMatch(/font-display:\s*(optional|swap)/)
      expect(cara).toMatch(/url\('\/fonts\/[\w-]+\.woff2'\)/)
    }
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
    expect(propiedades(cuadros('llegar'))).toEqual(new Set(['transform', 'animation-timing-function']))
    expect(propiedades(cuadros('flotar'))).toEqual(new Set(['transform']))
    expect(css).not.toMatch(/\.lamina-foto(?: img)?\s*\{[^}]*opacity/)
  })

  it('al cargar, Óscar entra nadando: se mueve el marco, sube desde abajo a la izquierda, sin pisar el texto, y se asienta', () => {
    const movimiento = css.match(MOVIMIENTO)[0]
    expect(movimiento).toMatch(/\n {2}\.lamina-foto\s*\{\s*animation:\s*llegar 1400ms var\(--nado\) backwards;\s*\}/)
    const llegar = cuadros('llegar')
    expect(llegar).toMatch(/from\s*\{\s*transform:\s*translate\(-2rem, 1\.25rem\) rotate\(-4deg\) scale\(0\.94\);/)
    expect(llegar).toMatch(/55%\s*\{\s*transform:\s*translate\(-0\.25rem, 0\) rotate\(1\.5deg\) scale\(1\);\s*animation-timing-function:\s*ease-in-out;/)
    // El nado frena menos que la salida: se ve el recorrido, no un salto.
    expect(tokens.nado).toBe('cubic-bezier(0.33, 1, 0.68, 1)')
    // Termina donde la foto está quieta: sin cuadro final, llega a su lugar.
    expect(llegar).not.toMatch(/\bto\s*\{|100%/)
    // El corrimiento no pasa del hueco mínimo entre columnas.
    expect(css).toMatch(/column-gap:\s*clamp\(2rem, 4vw, 4\.5rem\);/)
  })

  it('ya en su lugar, Óscar flota sin fin, despacio y poco, y solo después de llegar', () => {
    expect(css.match(MOVIMIENTO)[0]).toMatch(/\.lamina-foto img\s*\{\s*animation:\s*flotar 8s ease-in-out 1400ms infinite alternate;/)
    expect(cuadros('flotar')).toMatch(/^\s*to\s*\{\s*transform:\s*translateY\(-0\.375rem\) rotate\(-0\.75deg\);\s*\}\s*$/)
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

  it('el titular no se anima nunca: es el candidato a LCP y se lee de inmediato', () => {
    expect(css.match(MOVIMIENTO)[0]).not.toMatch(/h1/)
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
    // La lista se parte en `--pasos` tramos iguales, uno por tarjeta, en la tarjeta y en su capa de noche.
    expect(
      scroll.match(
        /animation-range:\s*exit-crossing calc\(var\(--i\) \* 100% \/ var\(--pasos\)\) exit-crossing calc\(\(var\(--i\) \+ 1\) \* 100% \/ var\(--pasos\)\);/g,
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

  it('al cargar, solo se asientan la bajada y el epígrafe, después de que llega la foto', () => {
    const movimiento = css.match(MOVIMIENTO)[0]
    expect(movimiento).toMatch(/\.portada\.pantalla \.bajada\s*\{\s*animation:\s*asomar 700ms var\(--salida\) 120ms backwards;/)
    expect(movimiento).toMatch(/\.portada\.pantalla figcaption\s*\{\s*animation:\s*fundir 400ms var\(--salida\) 600ms backwards;/)
  })

  it('el hover solo se aplica con un puntero que puede pasar por encima', () => {
    expect(css.match(HOVER)[0]).toMatch(/\.copiar:hover/)
    expect(css.replace(HOVER, '')).not.toMatch(/:hover/)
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

  it('la cabecera suelta las anclas bajo 64rem, pero nunca GitHub ni la acción de instalar', () => {
    expect(css).toMatch(/@media \(max-width: 63\.99rem\)\s*\{\s*\.navegacion \.ancla\s*\{\s*display:\s*none;/)
    expect(css).not.toMatch(/\.(instalar|externo)[^{]*\{[^}]*display:\s*none/)
  })

  it('en el teléfono GitHub queda con su marca en un botón de 44 px; desde 48rem vuelve a decir su nombre', () => {
    expect(css).toMatch(/\.oculto,\s*\.externo-texto\s*\{\s*position:\s*absolute;/)
    expect(css).toMatch(/@media \(max-width: 47\.99rem\)\s*\{[\s\S]*?\.navegacion \.externo\s*\{\s*width:\s*44px;\s*padding:\s*0;/)
    expect(css).toMatch(/@media \(min-width: 48rem\)\s*\{\s*\.externo-texto\s*\{\s*position:\s*static;[^}]*clip-path:\s*none;/)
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
    // En el teléfono las tarjetas miden más que la ventana: ninguna regla sin ancho mínimo las fija.
    expect(sinComentarios).not.toMatch(/@media \(min-height: [\d.]+rem\)[,\s{]/)
    expect(css).toMatch(/\.pasos > li\s*\{[^}]*border-radius:\s*var\(--radio-panel\);\s*background:\s*var\(--color-superficie\);/)
  })

  it('el titular no pasa de 6.5rem, para que Óscar entre en el primer pantallazo', () => {
    const [, maximo] = css.match(/\.portada h1\s*\{[^}]*font-size:\s*clamp\([^,]+,[^,]+,\s*([\d.]+)rem\)/)
    expect(Number(maximo)).toBeLessThanOrEqual(6.5)
  })

  it('las respuestas a las preguntas están siempre a la vista', () => {
    expect(css).not.toMatch(/details|summary/)
    expect(css).toMatch(/\.preguntas dd\s*\{[^}]*color:\s*var\(--color-texto-secundario\)/)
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

  it('la foto del pie va pegada al borde derecho y al de abajo, donde corta al pez, y por delante del final del título', () => {
    expect(css).toMatch(/\.pie\s*\{[^}]*grid-template-columns:\s*var\(--margen\) calc\(var\(--t-pie\) \* 5\) minmax\(0, 1fr\);/)
    expect(css).toMatch(/\.pie-foto\s*\{\s*grid-area:\s*1 \/ 3 \/ 3 \/ 4;\s*width:\s*min\(calc\(100% \+ var\(--t-pie\) \* 0\.6\), 64rem\);\s*margin:\s*0 0 0 calc\(var\(--t-pie\) \* -0\.6\);/)
    expect(css).toMatch(/\.pie h2\s*\{\s*grid-area:\s*2 \/ 2 \/ 3 \/ 4;/)
    expect(css).toMatch(/\.pie-texto\s*\{\s*grid-area:\s*1 \/ 2;/)
    expect(css).toMatch(/\.pie-foto\s*\{\s*grid-area:\s*1 \/ 3 \/ 3 \/ 4;/)
    expect(css).toMatch(/\.pie-foto\s*\{\s*position:\s*relative;\s*z-index:\s*1;[^}]*justify-self:\s*end;[^}]*pointer-events:\s*none;/)
    expect(css.match(/\n\.pie\s*\{([^}]*)\}/)[1]).not.toMatch(/padding/)
  })

  it('el pie recorta lo que asoma por el borde mientras el pez entra nadando: la página nunca se desplaza de lado', () => {
    expect(css).toMatch(/\n\.pie\s*\{[^}]*overflow-x:\s*hidden;\s*overflow-x:\s*clip;/)
    expect(css).toMatch(/@keyframes nadar\s*\{\s*from\s*\{\s*opacity:\s*0;\s*transform:\s*translateX\(4%\);/)
  })

  it('bajo 64rem el texto del pie va arriba y el título abajo, con el pez montado sobre su última línea', () => {
    expect(css).toMatch(/\.pie-texto\s*\{\s*grid-row:\s*1;/)
    expect(css).toMatch(/\.pie h2\s*\{\s*grid-row:\s*2;/)
    expect(css).toMatch(/\.pie-foto\s*\{[^}]*grid-row:\s*3;[^}]*margin-top:\s*calc\(2rem - 25vw\);/)
  })

  it('Óscar se mide por el alto que queda, para que la portada quepa en su pantalla, con alternativa a svh', () => {
    expect(css).toMatch(/\.lamina\s*\{[^}]*max-width:\s*40rem;\s*max-width:\s*min\(40rem, max\(17rem, calc\(\(100svh - var\(--cabecera\) - 26rem\) \* 1\.68\)\)\);/)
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
