/**
 * Las escenas de la página: lo que pasa dentro de una viñeta o del gráfico
 * corre con su propio tiempo la primera vez que se ve, mientras que el bloque
 * llega atado al scroll. Aquí solo se marca el momento: cada `[data-escena]`
 * pasa a `espera` al cargar y a `vista` cuando se ve al menos a la mitad. Lo que
 * se mueve, cuánto y cuándo lo define el CSS, y solo sin movimiento reducido.
 * Sin IntersectionObserver no se marca nada y todo queda en su estado final.
 */
export const UMBRAL = 0.5

/** Revela las escenas dentro de `raiz` y devuelve cuántas quedaron esperando. */
export function revelarEscenas(raiz = document, Observador = globalThis.IntersectionObserver) {
  const escenas = [...raiz.querySelectorAll('[data-escena]')]
  if (escenas.length === 0 || !Observador) return 0

  const observador = new Observador(
    (entradas) => {
      for (const { isIntersecting, target } of entradas) {
        if (!isIntersecting) continue
        target.dataset.escena = 'vista'
        observador.unobserve(target)
      }
    },
    { threshold: UMBRAL },
  )
  for (const escena of escenas) {
    escena.dataset.escena = 'espera'
    observador.observe(escena)
  }
  return escenas.length
}
