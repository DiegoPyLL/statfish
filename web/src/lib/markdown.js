import { lexer } from 'marked'

/**
 * Lee el Markdown de la documentación. Son funciones puras que trabajan sobre
 * los tokens de `marked`: quien los pinta es components/Markdown.jsx. Solo corre
 * al construir y en dev, así que `marked` no llega al navegador.
 */

/** El id de un título: en minúsculas, sin acentos y con guiones. */
export const idDe = (texto) =>
  texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** El texto de unos tokens en línea, sin su formato. */
export const textoPlano = (tokens) => tokens.map(({ text }) => text).join('')

/** Los tokens sin los apartados de `omitir`: cada uno va de su título al siguiente del mismo nivel o más alto. */
function sinApartados(tokens, omitir) {
  let nivel = Infinity
  return tokens.filter(({ type, depth, text }) => {
    if (type === 'heading' && depth <= nivel) nivel = omitir.includes(text) ? depth : Infinity
    return nivel === Infinity
  })
}

/**
 * Parte un documento en su título (los tokens del `#`) y su cuerpo. Deja fuera
 * los apartados de `omitir` y los diagramas mermaid, que el sitio no dibuja.
 */
export function leerDocumento(markdown, omitir = []) {
  const [titulo, ...cuerpo] = lexer(markdown).filter(({ type, lang }) => type !== 'space' && lang !== 'mermaid')
  if (titulo?.type !== 'heading' || titulo.depth !== 1) throw new Error('el documento debe empezar con un título «# …»')
  return { titulo: titulo.tokens, cuerpo: sinApartados(cuerpo, omitir) }
}

const DOCUMENTO = /^(?:[\w.-]+\/)*([\w-]+\.md)(?:#([\w-]+))?$/

/**
 * El destino de un enlace dentro de la página única. Entre documentos, un enlace
 * `otro.md#apartado` pasa a ser un ancla, con el id de su sección por delante.
 * `secciones` asocia cada archivo con el id de su sección. Un enlace relativo a
 * algo que no está en la página es un error: mejor que falle al construir.
 */
export function resolverEnlace(href, seccion, secciones) {
  if (/^https:\/\//.test(href)) return href
  if (href.startsWith('#')) return `#${seccion}-${href.slice(1)}`
  const [, archivo, apartado] = DOCUMENTO.exec(href) ?? []
  if (!secciones[archivo]) throw new Error(`el enlace «${href}» de «${seccion}» no lleva a ninguna sección`)
  return `#${[secciones[archivo], apartado].filter(Boolean).join('-')}`
}
