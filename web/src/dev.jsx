import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'

import { Idioma } from './components/Idioma.jsx'
import { IDIOMAS } from './lib/idiomas.js'
import { PAGINAS } from './lib/meta.js'
import { rutaDe } from './lib/ruta.js'
import { COMPONENTES } from './paginas/rutas.js'

// Solo se importa en dev (ver src/main.js). Vite responde index.html en toda
// ruta, así que la página se elige aquí por la dirección, igual que el prerender
// en build. Lo que no está en el mapa es la 404.
export function renderApp() {
  const pagina = PAGINAS[rutaDe(location.pathname)] ?? PAGINAS['/404']
  const Pagina = COMPONENTES[pagina.base]
  document.documentElement.lang = IDIOMAS[pagina.codigo].lang
  flushSync(() => {
    createRoot(document.getElementById('root')).render(
      <Idioma value={pagina}>
        <Pagina />
      </Idioma>,
    )
  })
}
