/**
 * Los acordeones del teléfono: las etapas de «Cómo funciona» y las preguntas.
 * Cada `details[data-desplegable]` viene abierto en el HTML, así que sin script
 * todo se lee como en una pantalla ancha. En el teléfono se cierran y cada uno
 * se abre al tocar su título, para que la página entera quepa en pocas
 * pantallas. En una pantalla ancha quedan abiertos y su título deja de ser un
 * control: no se cierra con el clic ni con el teclado, y sale del orden del
 * tabulador. Al girar o cambiar el ancho de la ventana se vuelve a decidir.
 */
export const TELEFONO = '(max-width: 47.99rem)'

/** Activa los desplegables dentro de `raiz` y devuelve cuántos quedaron a cargo. */
export function desplegarSegunAncho(raiz = document, consulta = globalThis.matchMedia?.(TELEFONO)) {
  const desplegables = [...raiz.querySelectorAll('details[data-desplegable]')]
  if (desplegables.length === 0 || !consulta) return 0

  const poner = () => {
    for (const desplegable of desplegables) {
      desplegable.open = !consulta.matches
      desplegable.querySelector('summary').tabIndex = consulta.matches ? 0 : -1
    }
  }
  for (const desplegable of desplegables) {
    desplegable.querySelector('summary').addEventListener('click', (evento) => {
      if (!consulta.matches) evento.preventDefault()
    })
  }
  consulta.addEventListener('change', poner)
  poner()
  return desplegables.length
}
