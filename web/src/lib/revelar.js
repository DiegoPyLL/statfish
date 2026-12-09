/**
 * La primera vez que el gráfico de desenlaces entra en pantalla, cada banda se
 * abre desde su mediana hasta p10 y p90: primero se ve la cifra y después su
 * incertidumbre. Aquí solo se marca el momento; el movimiento lo define el CSS,
 * y solo sin movimiento reducido. Sin el gráfico o sin IntersectionObserver no
 * hace nada y las bandas quedan abiertas.
 */
export function revelarIntervalos(raiz = document, Observador = globalThis.IntersectionObserver) {
  const grafico = raiz.querySelector('.grafico')
  if (!grafico || !Observador) return false

  grafico.dataset.intervalos = 'cerrados'
  const observador = new Observador(
    (entradas) => {
      if (!entradas.some((entrada) => entrada.isIntersecting)) return
      grafico.dataset.intervalos = 'abiertos'
      observador.disconnect()
    },
    { threshold: 0.4 },
  )
  observador.observe(grafico)
  return true
}
