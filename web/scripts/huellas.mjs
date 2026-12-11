// Punto de entrada, sin lógica: anota la huella del original con que se tradujo
// cada documento. La lógica y sus pruebas están en traducciones.mjs.
//
//   node scripts/huellas.mjs en                          todos los documentos en inglés
//   node scripts/huellas.mjs en/comandos.md de/comandos.md
import { fileURLToPath } from 'node:url'

import { anotarHuellas } from './traducciones.mjs'

const raiz = fileURLToPath(new URL('..', import.meta.url))

for (const anotado of anotarHuellas({ raiz, pedidos: process.argv.slice(2) })) console.log(`huella: ${anotado}`)
