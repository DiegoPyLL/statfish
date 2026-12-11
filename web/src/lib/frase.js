/**
 * Arma una frase traducida: cambia cada `{nombre}` por su pieza, que puede ser un
 * texto o un elemento de React. Así cada idioma pone los enlaces y las cifras
 * donde le toca. Una pieza que falta es un error: mejor que falle al construir.
 */
export const componer = (texto, piezas) =>
  texto.split(/\{(\w+)\}/).map((trozo, i) => {
    if (i % 2 === 0) return trozo
    if (!(trozo in piezas)) throw new Error(`a «${texto}» le falta {${trozo}}`)
    return piezas[trozo]
  })

/** La frase armada como un solo texto, para un atributo o un rótulo. */
export const rellenar = (texto, valores) => componer(texto, valores).join('')
