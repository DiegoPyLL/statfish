// La huella del original con que se tradujo cada documento. Si el original
// cambia, su huella deja de calzar y una prueba avisa qué traducción quedó vieja
// (tests/documentacion/traducciones.test.js). El punto de entrada es huellas.mjs.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { IDIOMAS, ORIGINAL } from '../src/lib/idiomas.js'

/** La huella de un texto: el comienzo de su SHA-256. */
export const huella = (texto) => createHash('sha256').update(texto).digest('hex').slice(0, 16)

/** Los originales, por archivo: las guías de src/documentacion/ y las referencias del plugin. */
export function originales(raiz) {
  const carpetas = [join(raiz, 'src', 'documentacion'), join(raiz, '..', 'plugins', 'statfish', 'referencias')]
  return Object.fromEntries(
    carpetas.flatMap((carpeta) =>
      readdirSync(carpeta)
        .filter((archivo) => archivo.endsWith('.md'))
        .map((archivo) => [archivo, readFileSync(join(carpeta, archivo), 'utf8')]),
    ),
  )
}

const ordenado = (objeto) => Object.fromEntries(Object.keys(objeto).sort().map((clave) => [clave, objeto[clave]]))

/**
 * Anota en src/documentacion/huellas.json la huella del original de lo pedido:
 * un idioma entero (`en`) o un documento (`en/comandos.md`). Se corre después de
 * poner al día una traducción. Devuelve lo que anotó.
 */
export function anotarHuellas({ raiz, pedidos }) {
  if (!pedidos.length) throw new Error('indica un idioma, como «en», o un documento, como «en/comandos.md»')
  const textos = originales(raiz)
  const ruta = join(raiz, 'src', 'documentacion', 'huellas.json')
  const huellas = JSON.parse(readFileSync(ruta, 'utf8'))
  const anotados = []
  for (const pedido of pedidos) {
    const [codigo, archivo] = pedido.split('/')
    if (!IDIOMAS[codigo] || codigo === ORIGINAL) throw new Error(`«${codigo}» no es el código de una traducción`)
    if (archivo && !textos[archivo]) throw new Error(`«${archivo}» no es un documento`)
    for (const nombre of archivo ? [archivo] : Object.keys(textos)) {
      huellas[codigo] = ordenado({ ...huellas[codigo], [nombre]: huella(textos[nombre]) })
      anotados.push(`${codigo}/${nombre}`)
    }
  }
  writeFileSync(ruta, `${JSON.stringify(ordenado(huellas), null, 2)}\n`)
  return anotados
}
