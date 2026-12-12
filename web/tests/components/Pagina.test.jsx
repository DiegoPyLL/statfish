import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Idioma } from '../../src/components/Idioma.jsx'
import Pagina, { ANCLAS, FOTO_PIE, LOGO, TAMANOS_PIE, VOLUTUS } from '../../src/components/Pagina.jsx'
import es from '../../src/idiomas/es.js'
import { SITIO } from '../../src/lib/meta.js'
import { leerPublico, medidas, tieneAlfa } from '../imagenes.js'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2031-06-15T12:00:00Z'))
})

afterEach(() => {
  vi.useRealTimers()
})

// React 19 antepone un <link rel="preload"> por cada imagen al renderizar en el
// servidor. No es enfocable ni visible: lo que cuenta es el primer elemento real.
const sinPrecargas = (html) => html.replace(/^(?:<link rel="preload"[^>]*\/>)+/, '')

describe('Pagina', () => {
  const html = renderToStaticMarkup(
    <Pagina>
      <p>contenido</p>
    </Pagina>,
  )

  it('empieza con el salto al contenido, lo primero que alcanza el teclado', () => {
    expect(sinPrecargas(html).startsWith('<a class="salto" href="#contenido">Saltar al contenido</a>')).toBe(true)
  })

  it('pone el contenido dentro de main#contenido, el destino del salto', () => {
    expect(html).toMatch(/<main id="contenido"[^>]*><p>contenido<\/p><\/main>/)
  })

  it('el main lleva lo que dicen los botones de copiar, en el idioma de la página', () => {
    expect(html).toContain(
      '<main id="contenido" data-hecho="Copiado" data-hecho-aviso="Copiado al portapapeles." data-fallo="Selecciónalo" data-fallo-aviso="No se pudo copiar. El código quedó seleccionado.">',
    )
  })

  it('lleva el logo, Óscar entero y recortado, a 2x y 3x, con sus medidas y el nombre como texto del enlace', () => {
    expect(html).toContain(
      `<a class="marca" href="/"><img src="/oscar-logo-88.webp" srcSet="/oscar-logo-88.webp 2x, /oscar-logo-132.webp 3x" width="88" height="49" alt=""/>${SITIO.nombre}</a>`,
    )
  })

  it('navega a las secciones de la portada en el orden en que aparecen', () => {
    expect(ANCLAS).toEqual(['metodo', 'informe', 'enjambre', 'preguntas'])
    const enlaces = ANCLAS.map((id) => `<a class="ancla" href="/#${id}">${es.navegacion[id]}</a>`).join('')
    expect(html).toContain(`<nav class="navegacion" aria-label="Principal">${enlaces}`)
  })

  it('enlaza la documentación después de las secciones y, en el pie, junto al repositorio', () => {
    expect(html).toContain('<a class="ancla documentos" href="/documentacion">Documentación</a><a class="externo"')
    expect(html).toMatch(/<div class="pie-fila">.*<a href="\/documentacion">Documentación<\/a><a class="con-marca"/)
  })

  it('cierra la navegación con GitHub, con su marca y su nombre, la acción de instalar y, a su derecha, el tema claro y el idioma', () => {
    expect(html).toMatch(
      new RegExp(
        `<a class="externo" href="${SITIO.repositorio}" target="_blank" rel="noopener"><svg class="marca-github"[^>]*>.*?</svg>GitHub<span class="oculto"> \\(se abre en otra pestaña\\)</span></a><a class="instalar" href="/#instalar">Instalar</a><button type="button" class="tema" aria-pressed="false"><svg class="sol".*?</svg><svg class="luna".*?</svg><span class="oculto">Tema claro</span></button><button type="button" class="idioma" popoverTarget="idiomas"><svg .*?</svg>ES<span class="oculto"> · Idioma</span></button></nav>`,
      ),
    )
  })

  it('termina con el pie: el título, la foto, el crédito, el año actual, el repositorio y Volutus', () => {
    expect(renderToStaticMarkup(<Pagina />)).toMatch(
      new RegExp(
        `<footer class="pie"><h2>[^<]+</h2><picture class="pie-foto">.+</picture><div class="pie-texto"><p class="pie-credito">.+</p><div class="pie-fila"><span>© 2031 ${SITIO.nombre}</span><a href="/documentacion">Documentación</a><a class="con-marca" href="${SITIO.repositorio}" target="_blank" rel="noopener"><svg class="marca-github"[^>]*>.*?</svg>Código en GitHub<span class="oculto"> \\(se abre en otra pestaña\\)</span></a><a class="pie-volutus".+</a></div></div><nav class="pie-idiomas" aria-label="Idioma"><ul>.+</ul></nav></footer>$`,
      ),
    )
  })

  it('cierra el pie con el logotipo de Volutus, lo último de la fila', () => {
    expect(VOLUTUS).toBe('https://volutus.cl')
    expect(html).toMatch(
      new RegExp(
        `</a><a class="pie-volutus" href="${VOLUTUS}" target="_blank" rel="noopener"><svg class="logo-volutus"[^>]*>.*?</svg><span class="oculto"> \\(se abre en otra pestaña\\)</span></a></div></div><nav class="pie-idiomas"`,
      ),
    )
  })

  it('carga la foto del pie sin apuro: diferida, sin precarga y con medidas para no mover nada', () => {
    const [etiqueta] = html.match(/<img [^>]*astronotus[^>]*>/)
    expect(etiqueta).toContain(' loading="lazy"')
    expect(etiqueta).toContain(' decoding="async"')
    expect(etiqueta).toContain(` width="${FOTO_PIE.ancho}" height="${FOTO_PIE.alto}"`)
    expect(etiqueta).toContain(` alt="${es.pie.alt}"`)
    expect(html).not.toMatch(/<link rel="preload"[^>]*astronotus/)
  })

  it('ofrece la foto del pie en AVIF y, si no, en WebP, en cada ancho de menor a mayor', () => {
    expect(FOTO_PIE.anchos).toEqual([...FOTO_PIE.anchos].sort((a, b) => a - b))
    const variantes = (formato) => FOTO_PIE.anchos.map((ancho) => `/astronotus-pie-${ancho}.${formato} ${ancho}w`).join(', ')
    expect(html).toContain(
      `<picture class="pie-foto"><source type="image/avif" srcSet="${variantes('avif')}" sizes="${TAMANOS_PIE}"/><img src="/astronotus-pie-${FOTO_PIE.anchos[0]}.webp" srcSet="${variantes('webp')}" sizes="${TAMANOS_PIE}"`,
    )
    expect(TAMANOS_PIE).toBe('(min-width: 64rem) 64rem, 100vw')
  })

  it('acredita la foto del pie como pide su licencia: autor, fuente, licencia y cambios', () => {
    expect(html).toContain(
      `<p class="pie-credito">Foto: un óscar de color natural, de <a href="${FOTO_PIE.fuente}" target="_blank" rel="noopener">${FOTO_PIE.autor}<span class="oculto"> (se abre en otra pestaña)</span></a> en Wikimedia Commons, con licencia <a href="${FOTO_PIE.licencia[1]}" target="_blank" rel="noopener">CC BY-SA 3.0<span class="oculto"> (se abre en otra pestaña)</span></a>. Se rescató la sombra con la versión original de 2006, se reescaló con Real-ESRGAN, se realzó el detalle y se recortó del fondo.</p>`,
    )
    expect(FOTO_PIE.fuente).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:[\w.]+$/)
    expect(FOTO_PIE.licencia[1]).toMatch(/^https:\/\/creativecommons\.org\/licenses\/by-sa\/3\.0\//)
  })

  it('en otro idioma, cada enlace interno lleva a la página en ese idioma', () => {
    const frances = renderToStaticMarkup(
      <Idioma value={{ codigo: 'fr', base: '/documentacion' }}>
        <Pagina />
      </Idioma>,
    )
    expect(frances).toContain('<a class="marca" href="/fr">')
    expect(frances).toContain('<a class="ancla" href="/fr#metodo">Fonctionnement</a>')
    expect(frances).toContain('<a class="ancla documentos" href="/fr/documentacion">')
    expect(frances).toContain('<a class="instalar" href="/fr#instalar">Installer</a>')
    const internos = [...frances.replace(/<ul.*?<\/ul>/g, '').matchAll(/ href="(\/[^"]*)"/g)].map(([, ruta]) => ruta)
    for (const ruta of internos) expect(ruta, ruta).toMatch(/^\/fr(?:[/#]|$)/)
  })

  it('tiene una sola cabecera, un solo main y un solo pie', () => {
    expect(html.match(/<header[ >]/g)).toHaveLength(1)
    expect(html.match(/<main[ >]/g)).toHaveLength(1)
    expect(html.match(/<footer[ >]/g)).toHaveLength(1)
  })
})

describe('fotos del pie', () => {
  // El presupuesto de peso de cada ancho en AVIF: la foto va al final y diferida.
  const PESO_MAXIMO = { 800: 40 * 1024, 1200: 75 * 1024, 1600: 120 * 1024 }
  const archivos = FOTO_PIE.anchos.flatMap((ancho) => ['avif', 'webp'].map((formato) => [`/astronotus-pie-${ancho}.${formato}`, ancho, formato]))

  it.each(archivos)('%s existe, mide su ancho con la proporción declarada y guarda el alfa del recorte', (ruta, ancho) => {
    const bytes = leerPublico(ruta)
    const [real, alto] = medidas(bytes)
    expect(real).toBe(ancho)
    expect(Math.abs(alto - (ancho * FOTO_PIE.alto) / FOTO_PIE.ancho)).toBeLessThanOrEqual(1)
    expect(tieneAlfa(bytes)).toBe(true)
  })

  it.each(FOTO_PIE.anchos)('en AVIF, la de %i pesa lo presupuestado', (ancho) => {
    expect(leerPublico(`/astronotus-pie-${ancho}.avif`).length).toBeLessThan(PESO_MAXIMO[ancho])
  })

  it.each(archivos)('%s guarda su procedencia: autor, fuente, licencia y cada cambio', (ruta) => {
    const { prompt } = JSON.parse(leerPublico(`${ruta}.json`).toString('utf8'))
    expect(prompt).toContain(FOTO_PIE.autor)
    expect(prompt).toContain(FOTO_PIE.fuente)
    expect(prompt).toContain('CC BY-SA 3.0')
    expect(prompt).toMatch(/2006.*Real-ESRGAN.*BiRefNet/)
    expect(prompt).toContain('Nada se reconstruyó ni se generó.')
  })

  it('la más grande es la que declara las medidas de la etiqueta', () => {
    expect(FOTO_PIE.anchos.at(-1)).toBe(FOTO_PIE.ancho)
  })
})

describe('logo', () => {
  it.each([
    ['/oscar-logo-88.webp', 88],
    ['/oscar-logo-132.webp', 132],
  ])('%s existe, mide %i de ancho y la proporción del logo, y va recortado del fondo y girado como el de la portada', (ruta, ancho) => {
    const bytes = leerPublico(ruta)
    const [real, alto] = medidas(bytes)
    expect(real).toBe(ancho)
    expect(Math.abs(alto - (ancho * LOGO.alto) / LOGO.ancho)).toBeLessThanOrEqual(1)
    expect(tieneAlfa(bytes)).toBe(true)
    const { prompt } = JSON.parse(leerPublico(`${ruta}.json`).toString('utf8'))
    expect(prompt).toContain('recortado del fondo con BiRefNet')
    expect(prompt).toContain('girado 12° a la izquierda para que nade horizontal')
  })
})
