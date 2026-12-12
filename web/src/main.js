import './styles/main.css'

import { activarCopiado } from './lib/copiar.js'
import { desplegarSegunAncho } from './lib/desplegar.js'
import { activarGuia } from './lib/guia.js'
import { activarIndice } from './lib/indice.js'
import { activarOla } from './lib/ola.js'
import { revelarEscenas } from './lib/revelar.js'
import { conservarSeccion } from './lib/seccion.js'
import { activarTema } from './lib/tema.js'

if (import.meta.env.DEV) {
  // En dev el root llega vacío: React pinta la página en el navegador. En
  // producción el HTML ya viene prerenderizado y Vite elimina este bloque.
  const { renderApp } = await import('./dev.jsx')
  renderApp()
}

activarTema()
activarCopiado()
desplegarSegunAncho()
revelarEscenas()
activarGuia()
activarIndice()
activarOla()
conservarSeccion()
