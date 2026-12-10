/**
 * El botón «siguiente» de la portada guiada: lleva al tramo que sigue al que
 * cruza la mitad de la ventana. Cada tramo es un `[data-guia]` con su id, y su
 * `data-guia` es lo que dice el botón. Mirar la línea media, y no cuánto se ve
 * de cada tramo, sirve igual para una pantalla que para un tramo más alto que la
 * ventana. Cuando la línea media ya pasó el último tramo (el pie), no hay adónde
 * seguir y el botón se oculta. Solo dice dónde estás: el desplazamiento es el
 * del navegador. Sin IntersectionObserver, sin botón o con un solo tramo, el
 * botón queda oculto como viene en el HTML.
 */
export const LINEA_MEDIA = '-50% 0px -50% 0px'

/** Activa el botón dentro de `raiz` y devuelve si quedó activo. */
export function activarGuia(raiz = document, Observador = globalThis.IntersectionObserver) {
  const boton = raiz.querySelector('.siguiente')
  const tramos = [...raiz.querySelectorAll('[data-guia]')]
  if (!boton || tramos.length < 2 || !Observador) return false

  const texto = boton.querySelector('.siguiente-texto')
  const llevarA = (siguiente) => {
    boton.hidden = !siguiente
    if (!siguiente) return
    boton.href = `#${siguiente.id}`
    texto.textContent = siguiente.dataset.guia
  }
  const observador = new Observador(
    (entradas) => {
      const actual = entradas.find(({ isIntersecting }) => isIntersecting)?.target
      if (actual) return llevarA(tramos[tramos.indexOf(actual) + 1])
      // Un salto (un ancla, el teclado) puede dejar la línea media en el pie sin
      // que el último tramo avise que salió: se mira dónde quedó.
      if (tramos.at(-1).getBoundingClientRect().bottom < globalThis.innerHeight / 2) llevarA(undefined)
    },
    { rootMargin: LINEA_MEDIA },
  )
  for (const tramo of tramos) observador.observe(tramo)
  return true
}
