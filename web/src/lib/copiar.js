/**
 * Los botones `[data-copiar]` copian su comando al portapapeles y lo confirman
 * en el mismo botón, sin mover nada alrededor: el botón tiene un ancho fijo.
 * Si el portapapeles no está (http sin TLS, permisos), seleccionan el comando
 * para copiarlo a mano. El HTML ya viene prerenderizado; esto solo añade el
 * comportamiento.
 */
export const TEXTOS = { listo: 'Copiar', hecho: 'Copiado', fallo: 'Selecciónalo' }
export const AVISOS = { hecho: 'Comando copiado.', fallo: 'No se pudo copiar. El comando quedó seleccionado.' }
export const DURACION = 2000

const temporizadores = new WeakMap()

// El rótulo cambia con un fundido y un desenfoque de 2 px: se lee como un solo
// botón que cambia, no como dos palabras que se reemplazan. La curva es la de
// --salida, que llega rápido a legible. Con movimiento reducido, solo el
// fundido. Sin la API de animaciones, cambia de golpe.
const FUNDIDO = [{ opacity: 0, filter: 'blur(2px)' }, { opacity: 1, filter: 'blur(0)' }]
const FUNDIDO_QUIETO = [{ opacity: 0 }, { opacity: 1 }]
const SALIDA = 'cubic-bezier(0.16, 1, 0.3, 1)'

function rotular(texto, valor) {
  texto.textContent = valor
  const reducido = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  texto.animate?.(reducido ? FUNDIDO_QUIETO : FUNDIDO, { duration: 200, easing: SALIDA })
}

function seleccionar(codigo) {
  const documento = codigo.ownerDocument
  const rango = documento.createRange()
  rango.selectNodeContents(codigo)
  const seleccion = documento.getSelection()
  seleccion.removeAllRanges()
  seleccion.addRange(rango)
}

async function copiar(boton, portapapeles) {
  let estado = 'hecho'
  try {
    await portapapeles.writeText(boton.dataset.copiar)
  } catch {
    estado = 'fallo'
    seleccionar(boton.parentElement.querySelector('code'))
  }

  const texto = boton.querySelector('.copiar-texto')
  const aviso = boton.closest('.ficha').querySelector('[role="status"]')
  boton.dataset.estado = estado
  rotular(texto, TEXTOS[estado])
  aviso.textContent = AVISOS[estado]

  clearTimeout(temporizadores.get(boton))
  temporizadores.set(
    boton,
    setTimeout(() => {
      delete boton.dataset.estado
      rotular(texto, TEXTOS.listo)
      aviso.textContent = ''
    }, DURACION),
  )
}

/** Activa los botones de copiar dentro de `raiz` y devuelve cuántos activó. */
export function activarCopiado(raiz = document, portapapeles = globalThis.navigator?.clipboard) {
  const botones = raiz.querySelectorAll('[data-copiar]')
  for (const boton of botones) boton.addEventListener('click', () => copiar(boton, portapapeles))
  return botones.length
}
