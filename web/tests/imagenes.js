import { readFileSync } from 'node:fs'

/** Los bytes de un archivo de `public/`, por su ruta en el sitio (`/oscar-640.avif`). */
export const leerPublico = (ruta) => readFileSync(new URL(`../public${ruta}`, import.meta.url))

/**
 * Ancho y alto de una imagen del sitio, leídos de su cabecera: WebP con pérdida
 * simple (fragmento VP8), WebP extendido (VP8X, el de las fotos con alfa) o AVIF
 * (caja `ispe`). Otro formato es un error: el sitio solo publica esos.
 */
export function medidas(bytes) {
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') {
    const fragmento = bytes.toString('ascii', 12, 16)
    if (fragmento === 'VP8 ') return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff]
    if (fragmento === 'VP8X') return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1]
  }
  if (bytes.toString('ascii', 4, 12) === 'ftypavif') {
    const caja = bytes.indexOf('ispe')
    return [bytes.readUInt32BE(caja + 8), bytes.readUInt32BE(caja + 12)]
  }
  throw new Error('La imagen no es WebP ni AVIF')
}

/** Si una imagen guarda alfa: los WebP extendidos lo marcan en su cabecera; los AVIF, con una segunda imagen auxiliar. */
export function tieneAlfa(bytes) {
  if (bytes.toString('ascii', 12, 16) === 'VP8X') return (bytes[20] & 0x10) !== 0
  return bytes.includes('urn:mpeg:mpegB:cicp:systems:auxiliary:alpha')
}
