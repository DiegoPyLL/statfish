import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('../../src/styles/main.css', import.meta.url), 'utf8')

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

  it('las personas de la población se distinguen de su ficha (3:1, WCAG 1.4.11), con contraste alto también', () => {
    expect(css).toMatch(/\.ficha\s*\{[^}]*background:\s*var\(--color-superficie\)/)
    expect(css).toMatch(/\.persona\s*\{[^}]*border:\s*2px solid var\(--color-acento\)[^}]*forced-color-adjust:\s*none/)
    expect(css).toMatch(/\.persona\.otro-objetivo,\s*\.persona\.sin-nada\s*\{\s*border-color:\s*var\(--color-aleta\)/)
    for (const marca of ['acento', 'aleta']) expect(contraste(color(marca), color('superficie'))).toBeGreaterThanOrEqual(3)
  })

  it('la línea de la fricción se marca con el rojo de lo que se pierde, también en texto y no solo con color', () => {
    expect(css).toMatch(/\.codigo \.marcada \.codigo-numero\s*\{\s*color:\s*var\(--color-perdida\)/)
    expect(css).toMatch(/\.codigo \.marcada code\s*\{[^}]*text-decoration-style:\s*wavy;\s*text-decoration-color:\s*var\(--color-perdida\)/)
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
    expect(escritorio).toMatch(/\.informe\s*\{\s*grid-template-rows:\s*repeat\(3, auto\) 1fr;/)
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

  // La mediana la fija cada banda en su style: es del elemento, no del tema.
  const PROPIAS = ['mediana']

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

  it('cada fuente web declara font-display y vive en public/fonts', () => {
    expect(caras.length).toBeGreaterThan(0)
    for (const cara of caras) {
      expect(cara).toMatch(/font-display:\s*(optional|swap)/)
      expect(cara).toMatch(/url\('\/fonts\/[\w-]+\.woff2'\)/)
    }
  })

  it('cada pila de fuentes termina en alternativas del sistema', () => {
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

  it('el desenfoque del enfoque no pasa de 12 px, por Safari', () => {
    const desenfoques = [...css.matchAll(/blur\((\d+)px\)/g)].map(([, valor]) => Number(valor))
    expect(desenfoques.length).toBeGreaterThan(0)
    for (const desenfoque of desenfoques) expect(desenfoque).toBeLessThanOrEqual(12)
  })

  it('la foto de Óscar nunca se anima: se enfoca una copia que solo existe en el bloque de movimiento', () => {
    expect(css).not.toMatch(/\.lamina-foto img\s*\{[^}]*animation/)
    expect(css).toMatch(/\.velo\s*\{\s*display:\s*none;\s*\}/)
    expect(css.match(MOVIMIENTO)[0]).toMatch(/\.velo\s*\{[^}]*display:\s*block;[^}]*animation:\s*enfocar/)
    expect(cuadros('enfocar')).toMatch(/100%\s*\{\s*opacity:\s*0;/)
  })

  it('los bloques entran con el scroll solo donde hay líneas de tiempo de scroll y sin movimiento reducido', () => {
    expect(css.match(MOVIMIENTO)[0]).toMatch(SCROLL)
    expect(css.replace(MOVIMIENTO, '')).not.toContain('animation-timeline')
    const entrada = css.match(SCROLL)[1]
    expect(entrada).toMatch(/animation:\s*subir linear both;\s*animation-timeline:\s*view\(\);/)
    expect(propiedades(cuadros('subir'))).toEqual(new Set(['opacity', 'transform']))
  })

  it('la portada no entra con el scroll: se lee de inmediato', () => {
    expect(css.match(SCROLL)[1]).not.toMatch(/portada|lamina|cifras|bajada/)
  })

  it('las bandas solo esperan cerradas en pantalla y sin movimiento reducido: impreso, el gráfico sale completo', () => {
    expect(css.match(MOVIMIENTO)[0]).toContain("[data-intervalos='cerrados'] .banda")
    expect(css.replace(MOVIMIENTO, '')).not.toContain('data-intervalos')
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

  it('la cabecera queda fija arriba, sobre su propio fondo, y no tapa el comienzo de cada sección', () => {
    expect(css).toMatch(/\.cabecera\s*\{\s*position:\s*sticky;\s*top:\s*0;[^}]*background:\s*var\(--color-fondo\)/)
    expect(css).toMatch(/section\[id\],\s*\.ficha\[id\]\s*\{\s*scroll-margin-top:\s*\d/)
  })

  it('la cabecera suelta enlaces a medida que se angosta, pero nunca la acción de instalar', () => {
    const primeraRegla = (ancho) => css.match(new RegExp(`@media \\(max-width: ${ancho}rem\\)\\s*\\{\\s*([^{]*)\\{\\s*display:\\s*none;`))[1].trim()
    expect(primeraRegla('63\\.99')).toBe('.navegacion .ancla')
    expect(primeraRegla('47\\.99')).toBe('.navegacion .externo')
    expect(css).not.toMatch(/\.instalar[^{]*\{[^}]*display:\s*none/)
  })

  it('el titular no pasa de 6.5rem, para que Óscar entre en el primer pantallazo', () => {
    const [, maximo] = css.match(/\.portada h1\s*\{[^}]*font-size:\s*clamp\([^,]+,[^,]+,\s*([\d.]+)rem\)/)
    expect(Number(maximo)).toBeLessThanOrEqual(6.5)
  })

  it('las respuestas a las preguntas están siempre a la vista', () => {
    expect(css).not.toMatch(/details|summary/)
    expect(css).toMatch(/\.preguntas dd\s*\{[^}]*color:\s*var\(--color-texto-secundario\)/)
  })

  it('los números de sección, de paso y los prompts son decorativos: los lectores de pantalla no los leen', () => {
    for (const regla of ['.seccion::before', '.pasos > li::before', '.ficha-pasos li::before', '.ficha-pasos .uso::before', '.prompt::before']) {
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

  it('la foto del pie va pegada al borde derecho y al de abajo, donde corta al pez', () => {
    expect(css).toMatch(/\.pie\s*\{[^}]*grid-template-columns:\s*var\(--margen\) minmax\(24rem, 1fr\) minmax\(0, 48rem\);/)
    expect(css).toMatch(/\.pie-foto\s*\{\s*grid-column:\s*3;/)
    expect(css.match(/\.pie\s*\{([^}]*)\}/)[1]).not.toMatch(/padding/)
  })

  it('Óscar nunca pasa del ancho de su foto, para verse nítido', () => {
    expect(css).toMatch(/\.lamina\s*\{[^}]*max-width:\s*554px/)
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
