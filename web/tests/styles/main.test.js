import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('../../src/styles/main.css', import.meta.url), 'utf8')

const BASE = /(?:^|\n):root\s*\{([^}]*)\}/
const OSCURO_SISTEMA = /:root:not\(\[data-theme='light'\]\)\s*\{([^}]*)\}/
const OSCURO_ELEGIDO = /:root\[data-theme='dark'\]\s*\{([^}]*)\}/

const tokensDe = (bloque) =>
  Object.fromEntries([...bloque.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, nombre, valor]) => [nombre, valor.trim()]))

const base = tokensDe(css.match(BASE)[1])
const oscuroSistema = tokensDe(css.match(OSCURO_SISTEMA)[1])
const oscuroElegido = tokensDe(css.match(OSCURO_ELEGIDO)[1])
const oscuro = { ...base, ...oscuroSistema }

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
  const [claro, oscuroLum] = [luminancia(a), luminancia(b)].sort((x, y) => y - x)
  return (claro + 0.05) / (oscuroLum + 0.05)
}

describe('contraste', () => {
  it('calcula 21:1 entre negro y blanco y 1:1 entre iguales', () => {
    expect(contraste('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contraste('#777777', '#777777')).toBe(1)
  })
})

describe('tokens de color', () => {
  it.each([
    ['claro', base],
    ['oscuro', oscuro],
  ])('en el tema %s son colores hexadecimales de seis cifras', (_tema, tokens) => {
    for (const nombre of ['color-fondo', 'color-texto', 'color-texto-secundario', 'color-acento']) {
      expect(tokens[nombre]).toMatch(/^#[0-9a-f]{6}$/)
    }
  })

  it.each([
    ['claro', base],
    ['oscuro', oscuro],
  ])('en el tema %s, texto, texto secundario y acento superan 4,5:1 sobre el fondo (AA)', (_tema, tokens) => {
    for (const nombre of ['color-texto', 'color-texto-secundario', 'color-acento']) {
      expect(contraste(tokens[nombre], tokens['color-fondo']), nombre).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('el tema oscuro es el mismo si lo elige el sistema o la persona', () => {
    expect(oscuroElegido).toEqual(oscuroSistema)
  })

  it('el tema oscuro redefine cada color del claro', () => {
    for (const nombre of Object.keys(base).filter((n) => n.startsWith('color-'))) {
      expect(oscuroSistema[nombre], nombre).toBeDefined()
      expect(oscuroSistema[nombre], nombre).not.toBe(base[nombre])
    }
  })

  it('declara color-scheme en cada tema, para controles y barras de desplazamiento', () => {
    expect(css.match(BASE)[1]).toContain('color-scheme: light')
    expect(css.match(OSCURO_SISTEMA)[1]).toContain('color-scheme: dark')
    expect(css.match(OSCURO_ELEGIDO)[1]).toContain('color-scheme: dark')
  })
})

describe('uso de los tokens', () => {
  const reglas = css.replace(new RegExp(BASE, 'g'), '').replace(OSCURO_SISTEMA, '').replace(OSCURO_ELEGIDO, '')

  it('ninguna regla escribe un color a mano: todo sale de un token', () => {
    expect(reglas).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/)
  })

  it('toda variable que se usa está definida', () => {
    const usadas = [...reglas.matchAll(/var\(--([\w-]+)\)/g)].map(([, nombre]) => nombre)
    expect(usadas.length).toBeGreaterThan(0)
    for (const nombre of usadas) expect(base[nombre], nombre).toBeDefined()
  })

  it('el body fija su fondo y su color de texto', () => {
    expect(css).toMatch(/body\s*\{[^}]*background:\s*var\(--color-fondo\)/)
    expect(css).toMatch(/body\s*\{[^}]*color:\s*var\(--color-texto\)/)
  })
})

describe('colores de la lámina', () => {
  it('son los mismos en los dos temas: la marca no cambia con el tema', () => {
    for (const nombre of Object.keys(base).filter((n) => n.startsWith('marca-'))) {
      expect(oscuroSistema[nombre], nombre).toBeUndefined()
      expect(base[nombre], nombre).toMatch(/^#[0-9a-f]{6}$/)
    }
  })

  it('la noche es el negro exacto del fondo de la foto, para que no se note su borde', () => {
    expect(base['marca-noche']).toBe('#000000')
  })

  it.each([
    ['marca-perla', 'marca-noche'],
    ['marca-perla-2', 'marca-noche'],
    ['marca-tinta', 'marca-perla'],
    ['marca-tinta-2', 'marca-perla'],
  ])('el texto %s sobre %s supera 4,5:1 (AA)', (texto, fondo) => {
    expect(contraste(base[texto], base[fondo])).toBeGreaterThanOrEqual(4.5)
  })

  it.each([
    ['marca-naranja', 'marca-noche'],
    ['marca-tinta', 'marca-perla'],
  ])('el foco %s sobre %s supera 3:1', (foco, fondo) => {
    expect(contraste(base[foco], base[fondo])).toBeGreaterThanOrEqual(3)
  })
})

describe('colores del gráfico', () => {
  it.each([
    ['claro', base],
    ['oscuro', oscuro],
  ])('en el tema %s, la mediana y la pérdida se distinguen del fondo (3:1)', (_tema, tokens) => {
    for (const nombre of ['color-punto', 'color-perdida']) {
      expect(contraste(tokens[nombre], tokens['color-fondo']), nombre).toBeGreaterThanOrEqual(3)
    }
  })

  it.each([
    ['claro', base],
    ['oscuro', oscuro],
  ])('en el tema %s, la banda del intervalo se distingue del fondo (3:1, WCAG 1.4.11)', (_tema, tokens) => {
    expect(contraste(tokens['color-banda'], tokens['color-fondo'])).toBeGreaterThanOrEqual(3)
  })

  it('el botón de copiar lleva tinta sobre naranja con contraste AA', () => {
    expect(css).toMatch(/\.copiar\s*\{[^}]*background:\s*var\(--marca-naranja\)/)
    expect(contraste(base['marca-tinta'], base['marca-naranja'])).toBeGreaterThanOrEqual(4.5)
  })

  it.each([
    ['claro', base],
    ['oscuro', oscuro],
  ])('en el tema %s, la pérdida se lee como texto (4,5:1)', (_tema, tokens) => {
    expect(contraste(tokens['color-perdida'], tokens['color-fondo'])).toBeGreaterThanOrEqual(4.5)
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
    expect(base['fuente-texto']).toMatch(/system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif$/)
    expect(base['fuente-codigo']).toMatch(/ui-monospace, .*monospace$/)
  })
})

describe('accesibilidad y adaptación', () => {
  it('respeta el movimiento reducido: la única animación va dentro de no-preference', () => {
    const fuera = css.replace(/@media \(prefers-reduced-motion: no-preference\)\s*\{[\s\S]*?\n\}/, '')
    expect(fuera).not.toMatch(/animation:/)
  })

  it('los botones y enlaces de la cabecera miden al menos 44 px de alto', () => {
    expect(css).toMatch(/\.copiar\s*\{[^}]*min-height:\s*44px/)
    expect(css).toMatch(/\.navegacion a\s*\{[^}]*min-height:\s*44px/)
    expect(css).toMatch(/\.marca\s*\{[^}]*min-height:\s*44px/)
  })

  it('el botón de copiar tiene ancho mínimo, para que cambiar su texto no mueva nada', () => {
    expect(css).toMatch(/\.copiar\s*\{[^}]*min-width:\s*\d/)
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
  })
})
