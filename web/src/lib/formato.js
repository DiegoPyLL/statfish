const DECIMAL = new Intl.NumberFormat('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** Un número con un decimal y coma, como lo escribe el informe: 47,2. */
export const decimal = (numero) => DECIMAL.format(numero)

/** Un valor entre 0 y 100 como posición CSS, recortado a ese rango. */
export const porcentaje = (valor) => `${Math.min(100, Math.max(0, valor))}%`
