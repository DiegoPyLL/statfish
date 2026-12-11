# Qué es y qué responde

Statfish es un plugin de Claude Code que simula a los usuarios de tu producto a partir de su código. Responde una pregunta concreta: **quién no logra qué, en qué paso y por qué, y qué cambia si lo arreglas.**

No necesita datos de tus usuarios. Lee el repositorio, arma una población de personas coherentes con tu producto y las hace recorrer sus flujos. Cada fricción del informe cita el `archivo:línea` que la causa.

## Quién hace qué

| Parte | Qué hace | Qué no hace |
|---|---|---|
| Claude Code | Lee el código, junta la evidencia, propone rangos de probabilidad y redacta la lectura | No sortea personas ni decide lo que hacen |
| El motor `statfish` | Sortea la población con una semilla, calcula los desenlaces y escribe el informe | No usa un modelo de lenguaje ni la red |
| El render, opcional | Abre tu producto en varios tamaños de pantalla y mide qué se ve | No navega ni envía formularios por su cuenta |

Esa división es lo que hace reproducible el resultado: con las mismas entradas y la misma semilla salen los mismos bytes.

## Qué puedes afirmar con un informe

- **Sí:** qué fricciones existen, en qué orden pesan, quién las sufre y cuánto cambia el modelo si cambias el código.
- **Con cuidado:** los niveles, como «47 de cada 100 lo logran». Salen de supuestos con rango, así que van siempre con su intervalo.
- **No:** pronósticos de ventas o de tráfico. Las cifras describen el modelo, no el mercado.

El detalle está en [Privacidad y límites](limites.md) y en [El método](../../../plugins/statfish/referencias/metodo.md).
