/**
 * Los botones `[data-copiar]` copian su comando al portapapeles y lo confirman
 * en el mismo botón, sin mover nada alrededor: el botón tiene un ancho fijo.
 * Si el portapapeles no está (http sin TLS, permisos), seleccionan el comando
 * para copiarlo a mano. El HTML ya viene prerenderizado; esto solo añade el
 * comportamiento.
 */
export const TEXTOS = { listo: 'Copiar', hecho: 'Copiado', fallo: 'Selecciónalo' }
export const AVISOS = { hecho: 'Comando copiado.', fallo: 'No se pudo copiar; el comando quedó seleccionado.' }
export const DURACION = 2000

const temporizadores = new WeakMap()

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
  texto.textContent = TEXTOS[estado]
  aviso.textContent = AVISOS[estado]

  clearTimeout(temporizadores.get(boton))
  temporizadores.set(
    boton,
    setTimeout(() => {
      delete boton.dataset.estado
      texto.textContent = TEXTOS.listo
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
