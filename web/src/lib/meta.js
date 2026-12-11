import { TEXTOS } from '../idiomas/textos.js'
import { IDIOMAS, rutaEn } from './idiomas.js'

/**
 * Metadatos de las páginas, en un solo sitio. El prerender los escribe en el
 * <head> de cada HTML y ninguna página los repite. Los títulos y las
 * descripciones están con los demás textos de cada idioma (src/idiomas/).
 *
 * La imagen que se muestra al compartir (Open Graph y Twitter) lleva texto, así
 * que hay una por idioma. Vive en `public/` y mide lo que declara.
 *
 * `SITIO.origen` es el dominio donde vive el sitio. De él salen el canonical, la
 * tarjeta para compartir, el sitemap y robots.txt.
 */
export const SITIO = {
  nombre: 'Statfish',
  origen: 'https://statfish.volutus.cl',
  version: '0.2.0',
  repositorio: 'https://github.com/DiegoPyLL/statfish',
  imagen: {
    ruta: (codigo) => `/og-${codigo}.png`,
    ancho: 1200,
    alto: 630,
    tipo: 'image/png',
  },
}

/**
 * Las páginas, por su ruta en español. `actualizada` (DD-MM-AAAA) es la fecha del
 * último cambio del contenido; va al sitemap, en AAAA-MM-DD como exige el
 * protocolo. Toda página indexable la lleva: si falta, el prerender falla.
 * `indexar: false` saca la página de los buscadores (las de error).
 */
export const BASES = {
  '/': { actualizada: '11-12-2026' },
  '/documentacion': { actualizada: '11-12-2026' },
  '/404': { indexar: false },
}

/**
 * Cada página en cada idioma, por su ruta: con su idioma (`codigo`), la ruta en
 * español que la une a sus traducciones (`base`), sus textos y el HTML que
 * escribe el prerender (`archivo`).
 */
export const PAGINAS = Object.fromEntries(
  Object.keys(IDIOMAS).flatMap((codigo) =>
    Object.entries(BASES).map(([base, pagina]) => {
      const ruta = rutaEn(codigo, base)
      const archivo = `${ruta.slice(1) || 'index'}.html`
      return [ruta, { ...pagina, ...TEXTOS[codigo].paginas[base], codigo, base, archivo }]
    }),
  ),
)

/** La URL canónica de una ruta, como la verá el buscador. */
export const canonicalDe = (ruta) => `${SITIO.origen}${ruta}`
