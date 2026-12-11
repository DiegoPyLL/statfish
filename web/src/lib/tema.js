/**
 * Con qué tema se muestra la página, claro u oscuro: el que eligió la persona con
 * el botón de la cabecera y, si no ha elegido, el de su sistema. Corre también dentro del HTML (GUION), así
 * que no usa nada de fuera de ella. El almacenamiento puede estar bloqueado y
 * puede traer cualquier cosa.
 */
export function temaInicial() {
  let guardado
  try {
    guardado = localStorage.getItem('tema')
  } catch {
    // Sin almacenamiento, manda el sistema.
  }
  if (/^(?:claro|oscuro)$/.test(guardado)) return guardado
  return matchMedia('(prefers-color-scheme: light)').matches ? 'claro' : 'oscuro'
}

/**
 * El guion que va en el <head> de cada página: pone el tema antes del primer
 * pintado, para que nadie vea pasar el otro. Es el único en línea, y la política
 * de seguridad lo autoriza por su huella (lib/seguridad.js). El navegador cuenta
 * cada salto de línea como `\n` al calcularla, venga como venga el archivo.
 */
export const GUION = `document.documentElement.dataset.tema=(${temaInicial})()`.replaceAll('\r\n', '\n')

/**
 * Hace el cambio con una onda que crece desde el centro del botón hasta la
 * esquina más lejana. Aquí solo se mide: el movimiento lo define el CSS. Con
 * movimiento reducido, o donde no hay transiciones de vista, cambia al instante.
 */
function conOnda(boton, cambiar) {
  const documento = boton.ownerDocument
  if (!documento.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return cambiar()

  const { left, top, width, height } = boton.getBoundingClientRect()
  const x = left + width / 2
  const y = top + height / 2
  const radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const { style } = documento.documentElement
  style.setProperty('--onda-x', `${x}px`)
  style.setProperty('--onda-y', `${y}px`)
  style.setProperty('--onda-radio', `${radio}px`)
  // Otro clic antes de que termine corta esta onda, y su promesa avisa con un error.
  documento.startViewTransition(cambiar).ready.catch(() => {})
}

/**
 * Pone el tema en el `data-tema` de <html>, del que salen los colores del CSS, y
 * activa el botón `.tema`. Mientras nadie elija, sigue al sistema si cambia con
 * la página abierta.
 */
export function activarTema(documento = document) {
  const raiz = documento.documentElement
  const boton = documento.querySelector('.tema')
  const barra = documento.querySelector('meta[name="theme-color"]')

  const poner = (tema) => {
    raiz.dataset.tema = tema
    boton?.setAttribute('aria-pressed', tema === 'claro')
    barra?.setAttribute('content', getComputedStyle(raiz).getPropertyValue('--color-fondo').trim())
  }

  poner(temaInicial())
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => poner(temaInicial()))
  boton?.addEventListener('click', () => {
    const tema = raiz.dataset.tema === 'claro' ? 'oscuro' : 'claro'
    try {
      localStorage.setItem('tema', tema)
    } catch {
      // Sin almacenamiento, la elección dura lo que dura la página.
    }
    conOnda(boton, () => poner(tema))
  })
}
