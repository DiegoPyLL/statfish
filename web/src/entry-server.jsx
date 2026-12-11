import { renderToString } from 'react-dom/server'

import { Idioma } from './components/Idioma.jsx'
import { PAGINAS } from './lib/meta.js'
import { COMPONENTES } from './paginas/rutas.js'

/** Punto de entrada del prerender en build (scripts/prerender.mjs). */
export function render(ruta) {
  const pagina = PAGINAS[ruta]
  if (!pagina) throw new Error(`Ruta sin página: ${ruta}`)

  const Pagina = COMPONENTES[pagina.base]
  return renderToString(
    <Idioma value={pagina}>
      <Pagina />
    </Idioma>,
  )
}
