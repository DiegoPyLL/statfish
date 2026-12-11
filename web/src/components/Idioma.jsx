import { createContext, use } from 'react'

import { TEXTOS } from '../idiomas/textos.js'
import { IDIOMAS, ORIGINAL, rutaEn } from '../lib/idiomas.js'

/**
 * En qué idioma se pinta la página y cuál es: `base` es su ruta en español, la
 * que comparten todas sus traducciones. Lo pone quien pinta la página entera
 * (entry-server.jsx y dev.jsx); sin él, es la portada en español.
 */
export const Idioma = createContext({ codigo: ORIGINAL, base: '/' })

/** El idioma de la página: sus textos (`t`), cómo escribe los números (`lang`) y sus rutas (`ruta`). */
export function useIdioma() {
  const { codigo, base } = use(Idioma)
  return { codigo, base, lang: IDIOMAS[codigo].lang, t: TEXTOS[codigo], ruta: (ruta) => rutaEn(codigo, ruta) }
}
