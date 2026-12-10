/**
 * El índice de la documentación marca la sección que se está leyendo: la que
 * cruza una línea a un cuarto de la ventana, no a la mitad, para que una sección
 * corta también quede marcada al saltar a ella. Si el índice tiene su propio
 * scroll, la lleva a la vista sin mover la página. Sin IntersectionObserver no
 * se marca nada, y el índice funciona igual.
 */
export const LINEA = '-25% 0px -75% 0px'

/** Activa el índice dentro de `raiz` y devuelve cuántas secciones sigue. */
export function activarIndice(raiz = document, Observador = globalThis.IntersectionObserver) {
  const indice = raiz.querySelector('.indice')
  if (!indice || !Observador) return 0

  const enlaces = new Map([...indice.querySelectorAll('a')].map((enlace) => [enlace.hash.slice(1), enlace]))
  let actual
  const observador = new Observador(
    (entradas) => {
      const leida = entradas.find(({ isIntersecting }) => isIntersecting)
      if (!leida) return
      actual?.removeAttribute('aria-current')
      actual = enlaces.get(leida.target.id)
      actual.setAttribute('aria-current', 'location')
      indice.scrollTop = actual.offsetTop - indice.clientHeight / 2
    },
    { rootMargin: LINEA },
  )
  for (const id of enlaces.keys()) observador.observe(raiz.querySelector(`[id="${id}"]`))
  return enlaces.size
}
