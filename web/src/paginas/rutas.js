import Documentacion from './Documentacion.jsx'
import Inicio from './Inicio.jsx'
import NoEncontrada from './NoEncontrada.jsx'

// Cada página declarada en BASES (lib/meta.js) necesita su componente aquí. Si
// falta, el prerender falla al construir y no en producción.
export const COMPONENTES = {
  '/': Inicio,
  '/documentacion': Documentacion,
  '/404': NoEncontrada,
}
