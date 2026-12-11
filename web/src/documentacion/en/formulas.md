# Fórmulas fijas

Cada fórmula está implementada una sola vez en el motor y tiene un test con valores conocidos: F1 a F15 en
`tests/test_formulas.py`, F16 en `tests/test_visual.py`, F17 y F18 en `tests/test_personas.py`, y F19 y F20 en `tests/test_contagio.py`. Si cambia una
fórmula, cambian los bytes de las corridas: sube la versión del motor.

| Id | Fórmula | Dónde |
|---|---|---|
| F1 | **Beta desde (p10, p50, p90).** σ = (p90 − p10)/2,563 y var = min(σ², 0,95·m(1−m)), con m = p50. Luego κ = m(1−m)/var − 1, α = máx(mκ; 0,05) y β = máx((1−m)κ; 0,05). Si var = 0, el parámetro queda fijo. | `incertidumbre.beta_desde` |
| F2 | **Dirichlet(κ·p).** κ según la fuente: ancla 200, prior 12 (de 10 a 15), definición o código 1.000. Un `kappa` declarado manda. | `modelo.theta_sorteado` |
| F3 | **Mezcla de K elicitaciones.** Cada una da una Beta por F1. p̄ es la media de las K. La varianza de la mezcla es media(var_k + m_k²) − p̄²: suma la de cada elicitación y la dispersión entre ellas. κ sale por momentos, con el tope de F1. p10 y p90 son los cuantiles de esa Beta. En las categóricas, κ = Σ p̄(1−p̄)/Σ var − 1. | `incertidumbre.combinar_*` |
| F4 | **Muestreo ancestral con números aleatorios comunes.** Hay un uniforme por variable aleatoria. Una booleana es `true` si u < p. Una categórica toma el primer valor cuya acumulada supera u. log p suma el log de cada valor elegido, o la suma de los crudos si hay `transformar`. | `red.generar_red` |
| F5 | **Peso de importancia.** w = exp(log p − log q): cuánta población representa un usuario de cobertura frente a lo que se infló para encontrarlo. | `cobertura.cubrir_pares` |
| F6 | **Cobertura por pares (AETG voraz).** El universo de pares se estima con N usuarios de la red aplanada q. En cada vuelta se sortean M candidatos de q y se elige el primero que cubre más pares nuevos. Termina cuando no quedan pares o ningún candidato suma. | `cobertura.cubrir_pares` |
| F7 | **Absorción exacta.** Suma por caminos con profundidad acotada. Si se pasa, por ciclos o caminos largos, se resuelve B = (I − Q)⁻¹R sobre estados aumentados con la última fricción. | `cadena.Cadena.evaluar` |
| F8 | **Atribución.** Cada desenlace atribuible se asigna a la última regla de fricción del camino. Si hubo fricción, el desenlace de `con_friccion` cambia: contacto pasa a contacto con fricción. Sin fricción en el camino no se atribuye a nada, salvo una pérdida, que queda como `sin_regla` porque ninguna regla la explica. | `cadena.Cadena._suma_por_caminos` |
| F9 | **Cuantiles de S sorteos.** Para q ≤ 0,5, el elemento ⌊q·S⌋ de los valores ordenados; para q > 0,5, el elemento S − 1 − ⌊(1−q)·S⌋. Es simétrico: con S = 200, p5, p50 y p95 son los elementos 10, 100 y 189. | `incertidumbre.cuantil` |
| F10 | **Morris.** r trayectorias y p niveles, con Δ = p/(2(p−1)). Cada parámetro vale p10 + x·(p90 − p10), con x ∈ [0, 1]. EE = ΔY/Δ, con su signo. μ* es la media de \|EE\| y σ la desviación estándar de EE. | `sensibilidad.morris` |
| F11 | **Robustez del orden.** La frecuencia con que cada regla queda 1.ª y entre las 3 primeras, por pérdida y por fricción total, a través de los S sorteos. | `incertidumbre.robustez` |
| F12 | **Fidelidad.** \|declarada − muestra\| ≤ 3·√(p(1−p)/n). Se revisa para cada valor de cada caso de la red, más las marginales declaradas. | `muestreo.fiel` |
| F13 | **Divergencia de Jensen-Shannon en base 2.** H(mezcla) − media de H, con pesos iguales, de 0 a log2(K). Se usa para la estabilidad entre elicitaciones y entre corridas, con umbral 0,05. | `incertidumbre.jsd` |
| F14 | **Calibración conjugada.** Beta(α + s, β + f) y Dirichlet(κ·p + n). El posterior de p50 es la media; p10 y p90 son los cuantiles de la Beta posterior. | `calibracion` |
| F15 | **Arco forzado.** Entre los usuarios con traza, el camino de máxima probabilidad que contiene el arco. Ante un empate gana el primero. | `cadena.Cadena.mejor_camino` |
| F16 | **Campo de atención y P(encuentra).** Para cada elemento interactivo i de una pantalla vista en una ventana de W × H px: saliencia = (área/(W·H))^γ · mín(1; ln c / ln 7), con c el contraste WCAG (sin medida, el factor vale 1) y el área de sus líneas si es un enlace partido en dos (`fragmentos`); profundidad = r^(máx(0; y − H)/H), con y el borde de arriba; posición = máx(0; 1 − β·x/W), con x el centro horizontal. a = saliencia · profundidad · posición, y 0 si no se ve o algo lo tapa. La primera mirada es s = a/Σa (elección de Luce) y P(encuentra) = s/(1 − ρ(1 − s)): cada mirada cae en el elemento con probabilidad s y, si no, el usuario sigue buscando con probabilidad ρ. r, β, γ y ρ son `visual_retencion`, `visual_izquierda`, `visual_area` y `visual_persistencia`. El mapa de calor reparte cada s en celdas de 16 px según el área de la caja (o de sus líneas) en cada celda. La ventana de un usuario es el tamaño renderizado de su mismo dispositivo y su misma clase de breakpoint con menor diferencia de ancho y luego de alto. | `visual.medir`, `visual.mapa`, `visual.cercana`, `visual.imagen` |
| F17 | **Tokens estimados.** tokens = ⌈bytes/3,5⌉ por archivo; un binario no cuenta. Clase del repo: chico bajo 60 000 tokens, grande desde 600 000. Los lotes, de a lo más 50 000 tokens y 8 en total, se llenan por (prioridad, carpeta) y luego por ruta; lo que no cabe queda solo en el índice. Las pruebas no abren lotes: entran en el primero al que le sobra espacio, o quedan solo en el índice. | `inventario.tokens`, `inventario.armar_lotes` |
| F18 | **Cota de coherencia.** La muestra es P(expr \| dado) en la población grande, con n usuarios que cumplen `dado`. Se viola si muestra − máximo > 3·√(máximo(1 − máximo)/n), o si mínimo − muestra > 3·√(mínimo(1 − mínimo)/n). Con n = 0 no se juzga. | `personas.f18` |
| F19 | **P(afecta a alguien).** Con P_i(o) la suma de los desenlaces exactos de i que dejan la opinión o (F7): Σ_o P_i(o) · comparte_i(o) · (1 − exp(−alcance_i(o) · convence_i(o) · s̄_i(o))), con s̄_i(o) = h_i · media de s(o) en su grupo + (1 − h_i) · media de s(o) en la población, donde s es la susceptibilidad de quien escucha y h_i la homofilia. Es exacta: con contactos de Poisson, los que se convencen también son de Poisson. A cuántos convence, en promedio: P_i(o) · comparte · alcance · convence · s̄_i(o). | `contagio.Contagio.afecta` |
| F20 | **Una ronda de contagio.** Cada ronda llega una cohorte con la composición de la población. Quien llega, j, del grupo g, recibe mensajes de la opinión o a la tasa λ_j(o) = s_j(o) · (Σ_{i∈g} h_i P_i(o) tasa_i(o)/N_g + Σ_i (1 − h_i) P_i(o) tasa_i(o)/N), con tasa = comparte · alcance · convence. Con Λ = λ(favorable) + λ(adversa), llega sin opinión con probabilidad e^(−Λ) y con la opinión o con (1 − e^(−Λ)) · λ(o)/Λ: pesa el primer mensaje. Sus desenlaces son la mezcla de los exactos con cada opinión previa. La ronda 0 es el modelo sin contagio. Es de campo medio, exacta con una población grande, y cada corrida la compara con una simulación de agentes: debe quedar a menos de 3 errores estándar. | `contagio.Contagio.correr`, `contagio.comprobar` |

## Semillas por etapa

Cada etapa tiene su propio generador, así que cambiar el tamaño de una no cambia los sorteos de las demás.

| Etapa | Semilla |
|---|---|
| Representativos | s |
| Población grande | s + 1 |
| Cobertura (universo y vueltas) | s + 2 |
| Nombres sintéticos | s + 3 |
| Usuarios de la incertidumbre y de Morris | s + 4 |
| Sorteos de parámetros | s + 5 |
| Morris (trayectorias) | s + 6 |
| Usuarios de las hipótesis | s + 7 |
| `statfish pantallas` (la muestra con que se eligen los tamaños) | s + 8 |
| La simulación de agentes que comprueba F20 | s + 9 |
| Morris de los supuestos del contagio | s + 10 |
| Traza del usuario i (1, 2, …) | 100·s + i |

## Beta: cuantiles

`beta_cdf` calcula la beta incompleta regularizada con la fracción continua de Lentz, y `beta_cuantil` la
invierte por bisección en 80 pasos. Ambas son deterministas y solo usan la biblioteca estándar.
