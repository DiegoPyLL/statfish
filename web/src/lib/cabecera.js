import { TEXTOS } from '../idiomas/textos.js'
import { IDIOMAS, POR_DEFECTO, rutaEn } from './idiomas.js'
import { SITIO, canonicalDe } from './meta.js'
import { GUION } from './tema.js'

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

/** Escapa lo que va dentro de un atributo HTML. */
export const atributo = (texto) => texto.replace(/[&<>"']/g, (caracter) => ESCAPES[caracter])

/** Datos estructurados. `<` se escapa para que un texto no cierre el script. */
export function datosEstructurados(grafo) {
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': grafo }).replace(/</g, '\\u003c')
  return `<script type="application/ld+json">${json}</script>`
}

/**
 * Las traducciones de una página, para que el buscador muestre a cada persona la
 * suya. Cada una las lista todas, también a sí misma.
 */
const alternas = (base) =>
  [...Object.entries(IDIOMAS).map(([codigo, { lang }]) => [lang, codigo]), ['x-default', POR_DEFECTO]].map(
    ([lang, codigo]) => `<link rel="alternate" hreflang="${lang}" href="${canonicalDe(rutaEn(codigo, base))}" />`,
  )

/**
 * El <head> de una página: el guion del tema, que va antes que todo lo que pinta,
 * título, descripción, canonical, traducciones, Open Graph, Twitter y datos
 * estructurados. Las páginas de error (`indexar: false`) no tienen URL propia en
 * buscadores: llevan título, descripción y `noindex`, sin canonical ni tarjeta
 * para compartir.
 */
export function cabecera(ruta, { titulo, descripcion, codigo, base, indexar = true }) {
  const t = atributo(titulo)
  const d = atributo(descripcion)
  const basicas = [`<script>${GUION}</script>`, `<title>${t}</title>`, `<meta name="description" content="${d}" />`]

  if (!indexar) return [...basicas, '<meta name="robots" content="noindex" />'].join('\n    ')

  const url = canonicalDe(ruta)
  const { ancho, alto, tipo } = SITIO.imagen
  const imagen = `${SITIO.origen}${SITIO.imagen.ruta(codigo)}`
  const textoAlt = atributo(TEXTOS[codigo].altImagen)
  return [
    ...basicas,
    `<link rel="canonical" href="${url}" />`,
    ...alternas(base),
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${atributo(SITIO.nombre)}" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="${IDIOMAS[codigo].og}" />`,
    `<meta property="og:image" content="${imagen}" />`,
    `<meta property="og:image:type" content="${tipo}" />`,
    `<meta property="og:image:width" content="${ancho}" />`,
    `<meta property="og:image:height" content="${alto}" />`,
    `<meta property="og:image:alt" content="${textoAlt}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${t}" />`,
    `<meta name="twitter:description" content="${d}" />`,
    `<meta name="twitter:image" content="${imagen}" />`,
    `<meta name="twitter:image:alt" content="${textoAlt}" />`,
    datosEstructurados([
      { '@type': 'WebPage', name: titulo, url, description: descripcion, inLanguage: IDIOMAS[codigo].lang },
    ]),
  ].join('\n    ')
}
