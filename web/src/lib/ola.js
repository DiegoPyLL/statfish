/**
 * Los colores de la ola de Volutus, como en su sitio: con el cursor encima,
 * pasan una vez de la cola a la punta. Aquí solo se marca el momento, con la
 * clase `pasando`; el movimiento lo define el CSS, y solo sin movimiento
 * reducido. Va por clase y no por `:hover` para que la pasada termine aunque el
 * cursor se vaya antes.
 */
export function activarOla(raiz = document) {
  const logo = raiz.querySelector('.logo-volutus')
  if (!logo) return

  logo.parentElement.addEventListener('pointerenter', ({ pointerType }) => {
    if (pointerType !== 'touch') logo.classList.add('pasando')
  })
  // La línea de afuera es la última en salir: cuando termina, terminaron todas.
  logo.querySelector('.ola-mar').addEventListener('animationend', () => logo.classList.remove('pasando'))
}
