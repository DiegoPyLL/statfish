/** Un número con un decimal, como se escribe en cada idioma: 47,2 en español y 47.2 en inglés. */
export const decimal = (numero, lang) =>
  new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(numero)

/** Un valor entre 0 y 100 como posición CSS, recortado a ese rango. */
export const porcentaje = (valor) => `${Math.min(100, Math.max(0, valor))}%`
