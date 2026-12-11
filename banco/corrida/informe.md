# Statfish · Taller Brisa: quién no logra agendar, contratar un plan o saber el horario

| | |
|---|---|
| Pregunta | ¿Quién no logra agendar, contratar un plan o saber el horario, en qué paso y por qué? |
| Repositorio | `DiegoPyLL/statfish` @ `d0c4ad4` |
| Fecha | 2026-12-10 |
| País y público | CL · Personas y empresas de Santiago que necesitan mantener una bicicleta |
| Semilla y motor | 20261210 · statfish 0.1.1 |
| Población | 20.000 usuarios con desenlace exacto; 26 usuarios con traza |

Todas las cifras **describen el modelo, no el mercado**: salen del código, de anclas públicas y de priors con rango. Su valor está en el orden y en la evidencia de cada fricción, no en el nivel exacto.

> Caso de regresión sobre un sitio ficticio: los priors son ilustrativos y las cifras no describen un mercado.

## Lectura

**De cada 100 personas que llegan a Taller Brisa, 52,0 logran lo que vinieron a
buscar** (de 43,6 a 66,7). Otras
10,8 lo logran por WhatsApp. **20,6 de cada 100 se pierden
por el código** (de 13,4 a 30,2).

**Las fricciones que más restan se ven en la portada.** El botón gris del plan premium lo encuentra el
34 % en el celular (R10, 86,3 de cada
1.000 llegadas), y el botón «Agendar» de la cabecera queda dentro del menú (R9, 50,8 de cada
1.000).

**Las del envío pesan menos, pero son las que nadie ve.** Con un bloqueador, el botón no hace nada (R3,
17,2 de cada 1.000). Con una red lenta o un error del servidor, queda en «Enviando…» (R5,
18,4, y R4, 2,7): parte de esas personas se va creyendo que envió la
solicitud.

**Nueve de las diez fricciones se comprobaron en un navegador**: el flujo normal llega siempre y, con la condición, no
llega nunca. La décima es un contraste, y la mide el render.

Con los diez arreglos juntos, la pérdida por código baja de 21,2 % a
0,0 %, y quienes logran su objetivo suben de 51,7 % a
66,3 %.

**El boca a boca cambia poco el total, y no se sabe hacia dónde.** Con 4 rondas, quienes envían una
solicitud pasan de 39,7 % a 39,4 %, pero la
diferencia va de −2,1 a
1,3 puntos: ni su signo es seguro. La pérdida por código baja
porque parte de quienes oyeron algo malo ya no lo intentan. Más firme es qué se cuenta en contra: R10, con
41,9 personas convencidas en contra de cada 1.000 llegadas, queda primera en el
87 % de los sorteos, y R9 está entre las tres primeras en el
85 %. Los supuestos del contagio son los menos informados del modelo.

### Lo que el código no ve

Quién llega, con qué intención, cuántos usan un bloqueador y cuánto tarda el servidor. Son priors ilustrativos: lo que
sostiene el modelo es qué fricciones existen y cuánto cambia al arreglarlas, no el nivel.

## Desenlaces

| Desenlace | De cada 100 llegadas |
|---|---|
| Envía la solicitud de mantención básica | 34,44 |
| Envía la solicitud del plan premium | 3,42 |
| Envía la cotización del plan empresa | 1,85 |
| Ve el horario | 13,43 |
| Escribe por WhatsApp por la mantención básica | 7,39 |
| Escribe por WhatsApp por el plan premium | 2,41 |
| Escribe por WhatsApp por el plan empresa | 1,03 |
| Se va por una fricción del código | 19,58 |
| Cree que envió la solicitud, y no llegó | 1,05 |
| Se va sin lograrlo, sin una fricción del código | 15,40 |

## Métricas con intervalo

p5, p50 y p95 de 60 sorteos de todos los parámetros sobre 800 usuarios, con números aleatorios comunes.

| Métrica | Modelo (p50) | p5 | p50 | p95 |
|---|---|---|---|---|
| Envía una solicitud por el formulario | 39,71 % | 29,48 % | 38,81 % | 57,69 % |
| Escribe por WhatsApp | 10,83 % | 4,40 % | 9,26 % | 15,46 % |
| Pérdida atribuible al código | 20,63 % | 13,43 % | 19,76 % | 30,24 % |

## Perfiles

| Perfil | Quién | P(perfil) | p5–p95 | Envía una solicitud por el formulario | Pérdida atribuible al código | Regla que más pesa (por cada 1.000 del perfil) |
|---|---|---|---|---|---|---|
| P1 | Empresa con flota | 7,6 % | 2,2 % – 17,0 % | 29,00 % | 44,96 % | R10: 392,8 perdidos, 130,9 con fricción |
| P2 | Busca el plan premium | 14,2 % | 5,1 % – 25,8 % | 31,40 % | 44,60 % | R10: 397,3 perdidos, 150,9 con fricción |
| P3 | Solo quiere el horario | 16,8 % | 6,0 % – 29,0 % | 0,00 % | 6,11 % | R8: 61,1 perdidos, 74,7 con fricción |
| P4 | Celular o tablet | 39,1 % | 24,0 % – 51,7 % | 50,76 % | 21,52 % | R9: 129,0 perdidos, 85,9 con fricción |
| P5 | Escritorio | 22,3 % | 13,1 % – 32,8 % | 59,18 % | 6,44 % | R3: 22,7 perdidos, 14,9 con fricción |

## Personas: la ficha de cada perfil

La ficha es la moda secuencial: en el orden de la red, el valor más común de cada dimensión entre quienes ya tienen los valores anteriores. Siempre es una persona que existe en la población. «Peso» es la parte del perfil con exactamente esa combinación.

| Perfil | Quién | Género | Edad | Nivel socioeconómico | Nivel tecnológico | Ubicación | Objetivo | Necesidad | Dispositivo | Pantalla | Peso |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P1 | Empresa con flota | hombre | 30-44 | C2 | medio | oriente | plan_empresa | flota | movil | 360x800 | 0,9 % |
| P2 | Busca el plan premium | hombre | 18-29 | C3 | medio | sur | plan_premium | mantencion_regular | escritorio | 1366x768 | 0,6 % |
| P3 | Solo quiere el horario | hombre | 30-44 | D | medio | sur | saber_horario | mantencion_regular | movil | 360x800 | 0,4 % |
| P4 | Celular o tablet | hombre | 30-44 | D | medio | sur | agendar_basica | urgencia | movil | 360x800 | 0,5 % |
| P5 | Escritorio | hombre | 30-44 | C3 | medio | sur | agendar_basica | urgencia | escritorio | 1366x768 | 0,3 % |

## Objetivos: logra, otra ruta, otro objetivo u omite

Cada persona se clasifica según su propio objetivo (`[cadena.cumple]`): **logra** si llega por la ruta prevista, **otra ruta** si llega por otro camino, **otro objetivo** si termina en el desenlace de otro objetivo y **omite** si no logra nada. Entre paréntesis, p5–p95 de los sorteos.

| Perfil | Logra su objetivo | Lo logra por otra ruta | Termina en otro objetivo | No logra nada (omite) |
|---|---|---|---|---|
| Todas las llegadas | 52,0 % (43,6–66,7 %) | 10,8 % (4,4–15,5 %) | 1,2 % (0,2–3,6 %) | 36,0 % (25,1–45,5 %) |
| P1 · Empresa con flota | 32,1 % (21,2–55,2 %) | 14,6 % (5,0–24,3 %) | 0,6 % (0,0–1,0 %) | 52,7 % (33,6–67,7 %) |
| P2 · Busca el plan premium | 23,4 % (12,7–49,2 %) | 16,6 % (7,4–24,9 %) | 8,0 % (1,9–17,5 %) | 52,0 % (33,0–65,3 %) |
| P3 · Solo quiere el horario | 78,3 % (63,4–87,1 %) | 0,0 % (0,0–0,0 %) | 0,0 % (0,0–0,0 %) | 21,7 % (12,9–36,6 %) |
| P4 · Celular o tablet | 50,8 % (34,1–69,7 %) | 13,2 % (4,6–19,8 %) | 0,0 % (0,0–0,0 %) | 36,0 % (23,5–50,0 %) |
| P5 · Escritorio | 59,2 % (47,5–75,9 %) | 9,9 % (3,9–15,4 %) | 0,0 % (0,0–0,0 %) | 31,0 % (19,0–39,1 %) |

| Objetivo | De cada 100 llegadas | Logra su objetivo | Lo logra por otra ruta | Termina en otro objetivo | No logra nada (omite) |
|---|---|---|---|---|---|
| agendar_basica | 61,80 | 53,8 % | 12,0 % | 0,0 % | 34,2 % |
| plan_premium | 14,58 | 23,4 % | 16,5 % | 8,1 % | 52,0 % |
| plan_empresa | 6,49 | 28,5 % | 15,9 % | 0,0 % | 55,6 % |
| saber_horario | 17,14 | 78,4 % | 0,0 % | 0,0 % | 21,6 % |

## Dónde se mira: la probabilidad de encontrar cada elemento

F16 en p50 (r = 0,45, β = 0,50, γ = 0,50, ρ = 0,85). Cada celda dice, de cada 100 personas que buscan ese elemento en esa ventana, cuántas lo encuentran; entre paréntesis, la primera mirada: la parte de la atención que se lleva entre todos los elementos interactivos a la vista. La ventana de cada usuario es el tamaño renderizado más cercano de su dispositivo.

| Pantalla | Elemento | 360x800 (movil) | 768x1024 (tablet) | 1366x768 (escritorio) |
|---|---|---|---|---|
| inicio | cta_cabecera | 0,0 % · no se ve | 39,5 % (8,9 %) | 42,0 % (9,8 %) |
| inicio | cta_portada | 79,0 % (36,1 %) | 70,5 % (26,4 %) | 72,7 % (28,5 %) |
| inicio | cta_premium | 33,9 % (7,1 %) | 26,2 % (5,1 %) | 21,7 % (4,0 %) |
| inicio | cta_empresa | 28,3 % (5,6 %) | 22,0 % (4,1 %) | 19,1 % (3,4 %) |
| inicio_r10 | cta_premium | 52,8 % (14,4 %) | 45,3 % (11,0 %) | 39,9 % (9,1 %) |
| inicio_r10 | cta_empresa | 45,9 % (11,3 %) | 39,3 % (8,9 %) | 35,9 % (7,8 %) |
| inicio_r9 | cta_cabecera | 60,7 % (18,8 %) | 39,5 % (8,9 %) | 42,0 % (9,8 %) |
| inicio_r9 | cta_portada | 73,7 % (29,6 %) | 70,5 % (26,4 %) | 72,7 % (28,5 %) |

La ficha de cada perfil cae en: P5, P2 en 1366x768; P4, P1, P3 en 360x800. Cada campo está en `salida/visual/<pantalla>/<ventana>`: en JSON y en una imagen PNG con la captura, la primera mirada encima, P(encuentra) de cada elemento del guion y una línea por cada pantalla de scroll. En `informe.html` están sobre cada captura, con un tooltip por elemento.

## Opinión y contagio

Cada persona sale con una opinión según cómo le fue y puede contarla. Cada ronda llega una cohorte nueva que pudo oírla, y la cadena la lee como `opinion_previa`. La ronda 0 es el modelo sin contagio; aquí van 4 rondas (F20). Cuánto se cuenta y cuánto convence son supuestos con rango: la diferencia describe el modelo, no el mercado.

| Métrica | Sin contagio | Con contagio (ronda 4) | p5–p95 con contagio (pp) | Diferencia (pp) | p5–p95 de la diferencia (pp) |
|---|---|---|---|---|---|
| Envía una solicitud por el formulario | 39,71 % | 39,41 % | 28,23 a 56,68 | −0,30 | −2,12 a 1,34 |
| Escribe por WhatsApp | 10,83 % | 10,17 % | 4,33 a 13,87 | −0,66 | −1,82 a −0,07 |
| Pérdida atribuible al código | 20,63 % | 19,42 % | 12,88 a 28,30 | −1,21 | −3,21 a −0,18 |
| Logra su objetivo | 51,96 % | 51,35 % | 42,26 a 66,31 | −0,61 | — |

### Ronda a ronda

| Ronda | Llega sin opinión | Llega con opinión favorable | Llega con opinión adversa | Envía una solicitud por el formulario | Pérdida atribuible al código |
|---|---|---|---|---|---|
| 0 | 100,0 % | 0,0 % | 0,0 % | 39,71 % | 20,63 % |
| 1 | 76,5 % | 16,0 % | 7,5 % | 39,35 % | 19,36 % |
| 2 | 77,3 % | 15,7 % | 7,0 % | 39,41 % | 19,43 % |
| 3 | 77,3 % | 15,7 % | 7,0 % | 39,40 % | 19,42 % |
| 4 | 77,3 % | 15,7 % | 7,0 % | 39,41 % | 19,42 % |

### Quién afecta a otros (F19)

| Perfil | P(afecta a alguien) | Convence a favor (personas) | Convence en contra (personas) |
|---|---|---|---|
| Todas las llegadas | 16,9 % | 0,182 | 0,087 |
| P1 · Empresa con flota | 26,8 % | 0,255 | 0,324 |
| P2 · Busca el plan premium | 19,1 % | 0,130 | 0,161 |
| P3 · Solo quiere el horario | 15,4 % | 0,211 | 0,022 |
| P4 · Celular o tablet | 16,5 % | 0,173 | 0,077 |
| P5 · Escritorio | 13,8 % | 0,186 | 0,023 |

### Qué se cuenta en contra

| Regla | Qué pasa | Convence en contra (de cada 1.000 llegadas) | 1.ª en 60 sorteos | Entre las 3 primeras |
|---|---|---|---|---|
| R10 | Los botones de los planes son gris claro sobre fondo claro: poco contraste | 41,88 | 86,7 % | 98,3 % |
| R9 | Bajo 768 px el botón «Agendar» de la cabecera queda dentro del menú cerrado | 18,40 | 8,3 % | 85,0 % |
| R5 | El envío se corta a los 2,5 segundos, sin avisar | 7,03 | 1,7 % | 33,3 % |
| R3 | Si un bloqueador corta el antibot, enviar no hace nada y no avisa | 6,60 | 3,3 % | 43,3 % |
| R1 | El nombre solo admite letras y espacios: rechaza guion, punto y apóstrofo | 5,42 | 0,0 % | 21,7 % |
| R8 | «Mira cuándo atendemos» lleva a una página que no existe | 3,78 | 0,0 % | 16,7 % |
| R6 | Sin almacenamiento local la página falla al cargar y el formulario no aparece | 1,40 | 0,0 % | 0,0 % |
| R2 | Sin JavaScript el formulario queda escondido y nada lo explica | 1,08 | 0,0 % | 0,0 % |
| R4 | Si el servidor responde con error, el botón queda en «Enviando…» y no hay aviso | 1,03 | 0,0 % | 1,7 % |

### Hipótesis con contagio

| Escenario | Envía una solicitud por el formulario | Pérdida atribuible al código | Logra su objetivo |
|---|---|---|---|
| Hoy (modelo) | 39,25 % | 19,92 % | 51,04 % |
| R1: el nombre admite guion, punto y apóstrofo | 40,55 % | 18,66 % | 52,32 % |
| R2: sin JavaScript, un aviso lleva a WhatsApp | 39,27 % | 19,60 % | 51,06 % |
| R3: sin antibot, la solicitud se envía igual | 42,05 % | 18,26 % | 53,82 % |
| R4: un error del servidor avisa y deja reintentar | 39,57 % | 19,66 % | 51,36 % |
| R5: el envío espera hasta 20 segundos | 42,29 % | 18,13 % | 54,05 % |
| R6: el formulario funciona sin almacenamiento | 39,65 % | 19,63 % | 51,41 % |
| R7: el enlace del plan premium lleva el plan | 39,25 % | 19,92 % | 52,06 % |
| R8: el enlace al horario abre la página correcta | 39,31 % | 18,99 % | 52,07 % |
| R9: «Agendar» a la vista en el celular | 41,26 % | 15,41 % | 53,11 % |
| R10: los botones de los planes con buen contraste | 41,50 % | 12,28 % | 53,40 % |
| Los diez arreglos juntos | 53,04 % | 0,00 % | 67,17 % |

### Qué supuesto del contagio conviene medir

| Supuesto | Rango probado | μ* sobre envía una solicitud por el formulario (pp) | μ* sobre pérdida atribuible al código (pp) |
|---|---|---|---|
| `convence` | 15–50 % | 0,36 | 1,07 |
| `alcance` | 15–50 % | 0,31 | 1,02 |
| `cuenta_mala` | 20–60 % | 1,26 | 0,58 |
| `cuenta_buena` | 15–50 % | 0,91 | 0,44 |
| `homofilia` | 50–85 % | 0,02 | 0,02 |

Comprobación: la fórmula se comparó con una simulación de 1.500 personas por cohorte y 30 repeticiones (semilla s + 9). La mayor diferencia es de 1,4 errores estándar.

## Reglas

| Regla | Qué pasa | Se pierden (de cada 1.000 llegadas) | Llegan con fricción (de cada 1.000) | Evidencia | ¿Ocurre? |
|---|---|---|---|---|---|
| R10 | Los botones de los planes son gris claro sobre fondo claro: poco contraste | 86,33 | 31,40 | `styles.css:26` | no se puede comprobar |
| R9 | Bajo 768 px el botón «Agendar» de la cabecera queda dentro del menú cerrado | 50,78 | 33,68 | `styles.css:39-41` | comprobada |
| R5 | El envío se corta a los 2,5 segundos, sin avisar | 18,40 | 11,37 | `app.js:17`, `app.js:52-53` | comprobada |
| R3 | Si un bloqueador corta el antibot, enviar no hace nada y no avisa | 17,20 | 10,32 | `app.js:73`, `contacto.html:50` | comprobada |
| R1 | El nombre solo admite letras y espacios: rechaza guion, punto y apóstrofo | 14,07 | 12,42 | `app.js:14`, `app.js:64-65` | comprobada |
| R8 | «Mira cuándo atendemos» lleva a una página que no existe | 10,38 | 12,69 | `servicios.html:40` | comprobada |
| R7 | Desde «Servicios y planes», el plan premium abre el formulario con la mantención básica | 0,00 | 26,04 | `servicios.html:32`, `app.js:42` | comprobada |
| R6 | Sin almacenamiento local la página falla al cargar y el formulario no aparece | 3,71 | 2,18 | `app.js:20` | comprobada |
| R2 | Sin JavaScript el formulario queda escondido y nada lo explica | 2,76 | 1,74 | `contacto.html:23` | comprobada |
| R4 | Si el servidor responde con error, el botón queda en «Enviando…» y no hay aviso | 2,68 | 1,63 | `app.js:86-91` | comprobada |

«¿Ocurre?» sale de `statfish-comprobar`: el flujo normal y el flujo con la condición, 3 veces cada uno en un navegador. Confirma que el mecanismo existe, no con qué frecuencia.

## Robustez del orden

En 60 sorteos de los parámetros: con qué frecuencia cada regla queda primera o entre las tres primeras.

| Regla | 1.ª en pérdida | Entre las 3 primeras en pérdida | Entre las 3 primeras en fricción total |
|---|---|---|---|
| R10 | 73,3 % | 98,3 % | 96,7 % |
| R9 | 18,3 % | 88,3 % | 86,7 % |
| R3 | 3,3 % | 40,0 % | 30,0 % |
| R5 | 3,3 % | 35,0 % | 26,7 % |
| R1 | 1,7 % | 20,0 % | 15,0 % |
| R8 | 0,0 % | 16,7 % | 25,0 % |
| R4 | 0,0 % | 1,7 % | 0,0 % |
| R7 | 0,0 % | 0,0 % | 20,0 % |

## Sensibilidad (Morris)

5 trayectorias y 4 niveles, cada supuesto entre su p10 y su p90. μ* es el efecto medio, en puntos, de recorrer el rango completo; σ mide cuánto depende de los demás supuestos.

| Supuesto | Rango probado | μ* sobre pérdida atribuible al código (pp) | σ | μ* sobre envía una solicitud por el formulario (pp) |
|---|---|---|---|---|
| `usa_whatsapp` | 12–40 % | 5,77 | 0,44 | 0,00 |
| `visual_persistencia` | 70–95 % | 5,30 | 2,25 | 9,07 |
| `red_lenta_movil` | 4–22 % | 4,00 | 0,46 | 6,53 |
| `p_bloqueador` | 2–15 % | 3,04 | 0,65 | 5,18 |
| `nombre_signos` | 3–10 % | 1,34 | 0,46 | 1,21 |
| `visual_area` | 30–80 % | 0,89 | 0,80 | 1,80 |
| `mult_tec_bajo` | 60–90 % | 0,21 | 0,14 | 3,07 |

## Hipótesis: qué cambia si se arregla

Cada arreglo sobre la misma población de 4.000 usuarios.

| Escenario | Envía una solicitud por el formulario | Pérdida atribuible al código | Logra su objetivo |
|---|---|---|---|
| Hoy (modelo) | 39,58 % | 21,17 % | 51,68 % |
| R1: el nombre admite guion, punto y apóstrofo | 40,80 % | 19,88 % | 52,85 % |
| R2: sin JavaScript, un aviso lleva a WhatsApp | 39,58 % | 20,84 % | 51,68 % |
| R3: sin antibot, la solicitud se envía igual | 42,28 % | 19,47 % | 54,33 % |
| R4: un error del servidor avisa y deja reintentar | 39,88 % | 20,90 % | 51,98 % |
| R5: el envío espera hasta 20 segundos | 42,51 % | 19,34 % | 54,55 % |
| R6: el formulario funciona sin almacenamiento | 39,96 % | 20,86 % | 52,03 % |
| R7: el enlace del plan premium lleva el plan | 39,58 % | 21,17 % | 52,73 % |
| R8: el enlace al horario abre la página correcta | 39,58 % | 20,19 % | 52,66 % |
| R9: «Agendar» a la vista en el celular | 41,47 % | 16,22 % | 53,56 % |
| R10: los botones de los planes con buen contraste | 41,45 % | 12,61 % | 53,54 % |
| Los diez arreglos juntos | 52,14 % | 0,00 % | 66,26 % |

## Cobertura

| Medida | Resultado | Cómo |
|---|---|---|
| Pares de valores de 5 factores | **99 de 99** | 10 representativos + 16 de cobertura |
| Arcos de la cadena de uso | 25 de 38 con las trazas sorteadas; **38 de 38** con las forzadas | Camino más probable por cada arco que faltaba |
| Superficies (rutas, formularios, endpoints y reglas) | 14 de 16 en el sorteo; **16 de 16** en total; 14 de 14 clases | Las que faltan, con su clase de equivalencia, abajo |

## Fidelidad del generador

¿Reproduce la red lo que se declaró? No dice si los pesos son correctos: dice que el generador hace lo que el modelo declara (F12: |declarada − muestra| ≤ 3σ).

Revisión automática de cada caso de la red: 75 valores, 0 fuera de 3σ.

Restricciones duras: 1 revisadas sobre los 26 usuarios, 0 violaciones.

## Coherencia de las personas

Revisión de coherencia: 3 jueces revisaron una muestra de las personas. Con el consenso de al menos 2 de 3, quedaron 3 marcas: 1 cota, 1 dependencia nueva, 1 descartada.

Cada cota acota P(expr | dado) sobre la población grande. F18: se viola si la muestra pasa la cota por más de 3·√(p(1−p)/n).

| Id | Qué dice | Cota | En la población | n | Dentro |
|---|---|---|---|---|---|
| C1 | Con NSE D o E, casi nadie busca el plan premium de $189.000 | ≤ 6,0 % | 3,3 % | 8.577 | sí |
| C2 | Con NSE D o E, la mayoría navega desde el celular | ≥ 60,0 % | 75,4 % | 8.577 | sí |

## Evidencia

73 citas (46 distintas) verificadas contra `3ab8d8b`: 73 vigentes. Precisión automática: 100,0 %.

## Fuentes de los pesos

Parámetros y distribuciones por fuente: 49 priors elicitados, 1 anclas públicas.

| Ancla | Fuente | Consultada | Vence | Uso |
|---|---|---|---|---|
| `statcounter-CL-plataforma-2026-10` | [Plataforma (escritorio, celular, tablet), Chile, oct-2026](https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/chile) | 2026-11-20 | 2027-05-20 (vigente) | ancla de disp_base |

## Hallazgos

| Hallazgo | Regla | Estado | Perfiles | Resumen |
|---|---|---|---|---|
| H-R3 | R3 | nuevo | P1, P2, P4, P5 | 17,2 de cada 1.000 llegadas se pierden y 10,3 terminan en WhatsApp. |
| H-R9 | R9 | nuevo | P4 | 129 de cada 1.000 personas que agendan desde el celular o una tablet se van por esto. |
| H-R10 | R10 | nuevo | P1, P2 | En el celular, el botón del plan premium lo encuentra el 34 %. Con buen contraste, el 53 %. |

## Anexo A: usuarios

Los atributos los sortea el motor con la semilla; los nombres son sintéticos y el relato, si lo hay, se escribió después, solo con esos atributos.

| Id | Cómo se creó | Peso p/q | Perfil | Nombre (sintético) | Lo distinto (factores) | Desenlace sorteado | Envía una solicitud por el formulario esperado | Relato |
|---|---|---|---|---|---|---|---|---|
| U01 | representativo | — | P4 | Cristóbal Soto | — | Envía la solicitud de mantención básica | 59,6 % | — |
| U02 | representativo | — | P4 | Cristóbal García-Huidobro | nivel_tec=bajo | Se va sin lograrlo, sin una fricción del código | 16,3 % | — |
| U03 | representativo | — | P5 | Gonzalo Sepúlveda | ventana=>=768, nivel_tec=bajo | Envía la solicitud de mantención básica | 42,2 % | — |
| U04 | representativo | — | P1 | Cargo Urbano Ltda. | ventana=>=768, objetivo=plan_empresa | Envía la cotización del plan empresa | 14,4 % | — |
| U05 | representativo | — | P3 | Rocío Muñoz | ventana=>=768, nivel_tec=bajo, objetivo=saber_horario, entorno=bloqueador | Ve el horario | 0,0 % | — |
| U06 | representativo | — | P4 | Camila Soto | entorno=red_lenta | Escribe por WhatsApp por la mantención básica | 0,0 % | — |
| U07 | representativo | — | P5 | Felipe Soto | ventana=>=768 | Envía la solicitud de mantención básica | 63,5 % | — |
| U08 | representativo | — | P4 | Tomás Muñoz | entorno=bloqueador | Se va sin lograrlo, sin una fricción del código | 0,0 % | — |
| U09 | representativo | — | P4 | Matías González | — | Envía la solicitud de mantención básica | 59,6 % | — |
| U10 | representativo | — | P4 | Camila O'Ryan | — | Se va por una fricción del código | 30,1 % | — |
| U11 | cobertura | 1,5e−03 | P2 | Andrés González | nivel_tec=alto, objetivo=plan_premium, entrada=servicios, entorno=sin_js | Se va por una fricción del código | 0,0 % | — |
| U12 | cobertura | 5,8e−02 | P3 | Cristóbal Sepúlveda | ventana=>=768, nivel_tec=alto, objetivo=saber_horario, entrada=servicios, entorno=red_lenta | Ve el horario | 0,0 % | — |
| U13 | cobertura | 3,5e−03 | P1 | Reparto Rápido SpA | nivel_tec=bajo, objetivo=plan_empresa, entrada=servicios, entorno=sin_almacenamiento | Se va por una fricción del código | 0,0 % | — |
| U14 | cobertura | 1,4e−02 | P2 | Francisca González | ventana=>=768, nivel_tec=alto, objetivo=plan_premium, entorno=sin_almacenamiento | Se va por una fricción del código | 0,0 % | — |
| U15 | cobertura | 1,2e−03 | P3 | Andrés García-Huidobro | objetivo=saber_horario, entrada=servicios, entorno=sin_js | Ve el horario | 0,0 % | — |
| U16 | cobertura | 4,0e+00 | P4 | Rodrigo Muñoz | nivel_tec=alto, entrada=servicios | Envía la solicitud de mantención básica | 89,1 % | — |
| U17 | cobertura | 1,1e−01 | P1 | Bici Express SpA | ventana=>=768, nivel_tec=alto, objetivo=plan_empresa, entrada=servicios, entorno=bloqueador | Se va por una fricción del código | 0,0 % | — |
| U18 | cobertura | 2,1e−04 | P5 | Sebastián D'Alessandro | ventana=>=768, nivel_tec=bajo, entorno=sin_js | Escribe por WhatsApp por la mantención básica | 0,0 % | — |
| U19 | cobertura | 2,6e−01 | P2 | Sebastián González | ventana=>=768, nivel_tec=bajo, objetivo=plan_premium, entorno=red_lenta | Se va por una fricción del código | 0,0 % | — |
| U20 | cobertura | 5,6e−01 | P1 | Ruta Corta Ltda. | ventana=>=768, objetivo=plan_premium, entrada=servicios | Envía la solicitud del plan premium | 82,0 % | — |
| U21 | cobertura | 2,1e−02 | P1 | Delivery Sur Ltda. | objetivo=saber_horario, entrada=servicios, entorno=sin_almacenamiento | Ve el horario | 0,0 % | — |
| U22 | cobertura | 3,3e−01 | P2 | Paula Díaz | nivel_tec=alto, objetivo=plan_premium, entrada=servicios, entorno=bloqueador | Se va sin lograrlo, sin una fricción del código | 0,0 % | — |
| U23 | cobertura | 5,1e−04 | P4 | Catalina O'Ryan | nivel_tec=alto, entrada=servicios, entorno=sin_almacenamiento | Se va por una fricción del código | 0,0 % | — |
| U24 | cobertura | 1,6e+00 | P3 | Matías Contreras | objetivo=saber_horario, entrada=servicios | Ve el horario | 0,0 % | — |
| U25 | cobertura | 7,7e−02 | P1 | Pedal Norte SpA | ventana=>=768, objetivo=plan_empresa, entorno=red_lenta | Escribe por WhatsApp por el plan empresa | 0,0 % | — |
| U26 | cobertura | 3,4e−03 | P1 | — | ventana=>=768, objetivo=plan_empresa, entrada=servicios, entorno=sin_js | Se va por una fricción del código | 0,0 % | — |

## Anexo B: trazas sorteadas

Cada paso separa la acción (sorteada), la consecuencia (la regla del código) y la percepción (las cuatro preguntas del recorrido cognitivo; «—» quiere decir que las cuatro dan «sí»).

#### U01 · Envía la solicitud de mantención básica · P(camino) = 0,596

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,93 | 1 | entra por la portada |  | — |
| 2 | Portada (/index.html) | 0,543 | 0,727 | toca el botón de agendar |  | — |
| 3 | Formulario (plan basica) | 0,592 | 0,828 | completa el formulario y envía |  | — |
| 4 | Envío | 0,317 | 0,99 | envía la solicitud |  | — |
| 5 | Solicitud recibida | 0,12 | 1 | recibe la confirmación de la mantención básica |  | — |

#### U02 · Se va sin lograrlo, sin una fricción del código · P(camino) = 0,193

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,401 | 1 | entra por la portada |  | — |
| 2 | Portada (/index.html) | 0,479 | 0,592 | toca el botón de agendar |  | — |
| 3 | Formulario (plan basica) | 0,85 | 0,325 | deja el formulario a medias |  | — |

#### U03 · Envía la solicitud de mantención básica · P(camino) = 0,422

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,456 | 1 | entra por la portada |  | — |
| 2 | Portada (/index.html) | 0,171 | 0,631 | toca el botón de agendar |  | — |
| 3 | Formulario (plan basica) | 0,241 | 0,675 | completa el formulario y envía |  | — |
| 4 | Envío | 0,918 | 0,99 | envía la solicitud |  | — |
| 5 | Solicitud recibida | 0,997 | 1 | recibe la confirmación de la mantención básica |  | — |

#### U04 · Envía la cotización del plan empresa · P(camino) = 0,144

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,946 | 1 | entra por la portada |  | — |
| 2 | Portada (/index.html) | 0,162 | 0,175 | toca «Cotizar flota» |  | — |
| 3 | Formulario (plan empresa) | 0,058 | 0,828 | completa el formulario y envía |  | — |
| 4 | Envío | 0,026 | 0,99 | envía la solicitud |  | — |
| 5 | Solicitud recibida | 0,814 | 1 | recibe la confirmación del plan empresa |  | — |

#### U05 · Ve el horario · P(camino) = 0,66

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,66 | 1 | entra por la portada |  | — |
| 2 | Portada (/index.html) | 0,299 | 0,66 | toca «Horario» en el menú |  | — |

#### U06 · Escribe por WhatsApp por la mantención básica · P(camino) = 0,298

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,939 | 1 | entra por la portada |  | — |
| 2 | Portada (/index.html) | 0,088 | 0,727 | toca el botón de agendar |  | — |
| 3 | Formulario (plan basica) | 0,544 | 0,828 | completa el formulario y envía |  | — |
| 4 | Envío | 0,628 | 0,99 | la red tarda y el envío se corta ↳ *Con una red lenta el botón queda en «Enviando…» y la solicitud no se envió.* | R5: `app.js:17`, `app.js:52-53` | sí/sí/sí/no |
| 5 | Botón en «Enviando…» | 0,058 | 0,5 | escribe por WhatsApp |  | — |
| 6 | WhatsApp | 0,144 | 1 | pregunta por la mantención básica |  | — |

#### U07 · Envía la solicitud de mantención básica · P(camino) = 0,635

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,688 | 1 | entra por la portada |  | — |
| 2 | Portada (/index.html) | 0,594 | 0,774 | toca el botón de agendar |  | — |
| 3 | Formulario (plan basica) | 0,549 | 0,828 | completa el formulario y envía |  | — |
| 4 | Envío | 0,491 | 0,99 | envía la solicitud |  | — |
| 5 | Solicitud recibida | 0,907 | 1 | recibe la confirmación de la mantención básica |  | — |

#### U08 · Se va sin lograrlo, sin una fricción del código · P(camino) = 0,125

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,908 | 1 | entra por la portada |  | — |
| 2 | Portada (/index.html) | 0,684 | 0,727 | toca el botón de agendar |  | — |
| 3 | Formulario (plan basica) | 0,854 | 0,172 | deja el formulario a medias |  | — |

#### U09 · Envía la solicitud de mantención básica · P(camino) = 0,596

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,981 | 1 | entra por la portada |  | — |
| 2 | Portada (/index.html) | 0,263 | 0,727 | toca el botón de agendar |  | — |
| 3 | Formulario (plan basica) | 0,228 | 0,828 | completa el formulario y envía |  | — |
| 4 | Envío | 0,697 | 0,99 | envía la solicitud |  | — |
| 5 | Solicitud recibida | 0,879 | 1 | recibe la confirmación de la mantención básica |  | — |

#### U10 · Se va por una fricción del código · P(camino) = 0,297

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,055 | 1 | entra por la portada |  | — |
| 2 | Portada (/index.html) | 0,6 | 0,727 | toca el botón de agendar |  | — |
| 3 | Formulario (plan basica) | 0,126 | 0,828 | completa el formulario y envía |  | — |
| 4 | Envío | 0,981 | 0,494 | «Revisa tu nombre»: no entiende qué cambiar y se va ↳ *El aviso «Revisa tu nombre» no dice qué carácter sobra.* | R1: `app.js:14`, `app.js:64-65` | sí/sí/en parte/sí |

#### U11 · Se va por una fricción del código · P(camino) = 0,45

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,989 | 1 | entra por «Servicios y planes» |  | — |
| 2 | Servicios y planes (/servicios.html) | 0,387 | 1 | toca «Pedir este plan»: el formulario abre con la mantención básica ↳ *El formulario sí dice «Vas a pedir: Mantención básica», pero hay que leerlo.* | R7: `servicios.html:32`, `app.js:42` | sí/sí/en parte/en parte |
| 3 | Formulario con otro plan | 0,339 | 0,6 | lo nota y elige el plan premium |  | — |
| 4 | Formulario (plan premium) | 0,557 | 0,75 | no hay formulario y se va ↳ *La página muestra el título y el enlace a WhatsApp, pero no el formulario.* | R2: `contacto.html:23` | sí/no/no/no |

#### U12 · Ve el horario · P(camino) = 0,45

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,062 | 1 | entra por «Servicios y planes» |  | — |
| 2 | Servicios y planes (/servicios.html) | 0,825 | 0,45 | abre el horario |  | — |

#### U13 · Se va por una fricción del código · P(camino) = 0,75

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,55 | 1 | entra por «Servicios y planes» |  | — |
| 2 | Servicios y planes (/servicios.html) | 0,778 | 1 | toca el enlace de su plan |  | — |
| 3 | Formulario (plan empresa) | 0,676 | 0,75 | no hay formulario y se va ↳ *Ve lo mismo que sin JavaScript: no hay formulario ni aviso.* | R6: `app.js:20` | sí/no/no/no |

#### U14 · Se va por una fricción del código · P(camino) = 0,587

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,832 | 1 | entra por la portada |  | — |
| 2 | Portada (/index.html) | 0,923 | 0,587 | no encuentra el botón de su plan y se va ↳ *El botón casi no se distingue del fondo.* | R10: `styles.css:26` | sí/no/sí/sí |

#### U15 · Ve el horario · P(camino) = 0,45

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,796 | 1 | entra por «Servicios y planes» |  | — |
| 2 | Servicios y planes (/servicios.html) | 0,591 | 0,45 | abre el horario |  | — |

#### U16 · Envía la solicitud de mantención básica · P(camino) = 0,891

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,173 | 1 | entra por «Servicios y planes» |  | — |
| 2 | Servicios y planes (/servicios.html) | 0,21 | 1 | toca el enlace de su plan |  | — |
| 3 | Formulario (plan basica) | 0,65 | 0,9 | completa el formulario y envía |  | — |
| 4 | Envío | 0,624 | 0,99 | envía la solicitud |  | — |
| 5 | Solicitud recibida | 0,981 | 1 | recibe la confirmación de la mantención básica |  | — |

#### U17 · Se va por una fricción del código · P(camino) = 0,675

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,037 | 1 | entra por «Servicios y planes» |  | — |
| 2 | Servicios y planes (/servicios.html) | 0,055 | 1 | toca el enlace de su plan |  | — |
| 3 | Formulario (plan empresa) | 0,478 | 0,9 | completa el formulario y envía |  | — |
| 4 | Envío | 0,471 | 0,75 | presiona enviar, no pasa nada y se va ↳ *Presiona «Enviar solicitud» y no cambia nada.* | R3: `app.js:73`, `contacto.html:50` | sí/sí/sí/no |

#### U18 · Escribe por WhatsApp por la mantención básica · P(camino) = 0,0922

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,588 | 1 | entra por la portada |  | — |
| 2 | Portada (/index.html) | 0,713 | 0,0922 | no encuentra el botón de agendar y escribe por WhatsApp |  | — |
| 3 | WhatsApp | 0,92 | 1 | pregunta por la mantención básica |  | — |

#### U19 · Se va por una fricción del código · P(camino) = 0,628

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,676 | 1 | entra por la portada |  | — |
| 2 | Portada (/index.html) | 0,977 | 0,628 | no encuentra el botón de su plan y se va ↳ *El botón casi no se distingue del fondo.* | R10: `styles.css:26` | sí/no/sí/sí |

#### U20 · Envía la solicitud del plan premium · P(camino) = 0,452

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,305 | 1 | entra por «Servicios y planes» |  | — |
| 2 | Servicios y planes (/servicios.html) | 0,261 | 1 | toca «Pedir este plan»: el formulario abre con la mantención básica ↳ *El formulario sí dice «Vas a pedir: Mantención básica», pero hay que leerlo.* | R7: `servicios.html:32`, `app.js:42` | sí/sí/en parte/en parte |
| 3 | Formulario con otro plan | 0,493 | 0,552 | lo nota y elige el plan premium |  | — |
| 4 | Formulario (plan premium) | 0,748 | 0,828 | completa el formulario y envía |  | — |
| 5 | Envío | 0,143 | 0,99 | envía la solicitud |  | — |
| 6 | Solicitud recibida | 0,001 | 1 | recibe la confirmación del plan premium |  | — |

#### U21 · Ve el horario · P(camino) = 0,303

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,569 | 1 | entra por «Servicios y planes» |  | — |
| 2 | Servicios y planes (/servicios.html) | 0,012 | 0,302 | «Mira cuándo atendemos» da un error: vuelve y usa el menú ↳ *Ve un error 404 sin enlaces.* | R8: `servicios.html:40` | sí/sí/sí/no |

#### U22 · Se va sin lograrlo, sin una fricción del código · P(camino) = 0,06

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,982 | 1 | entra por «Servicios y planes» |  | — |
| 2 | Servicios y planes (/servicios.html) | 1 | 1 | toca «Pedir este plan»: el formulario abre con la mantención básica ↳ *El formulario sí dice «Vas a pedir: Mantención básica», pero hay que leerlo.* | R7: `servicios.html:32`, `app.js:42` | sí/sí/en parte/en parte |
| 3 | Formulario con otro plan | 0,33 | 0,6 | lo nota y elige el plan premium |  | — |
| 4 | Formulario (plan premium) | 0,972 | 0,1 | deja el formulario a medias |  | — |

#### U23 · Se va por una fricción del código · P(camino) = 0,75

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,606 | 1 | entra por «Servicios y planes» |  | — |
| 2 | Servicios y planes (/servicios.html) | 0,31 | 1 | toca el enlace de su plan |  | — |
| 3 | Formulario (plan basica) | 0,313 | 0,75 | no hay formulario y se va ↳ *Ve lo mismo que sin JavaScript: no hay formulario ni aviso.* | R6: `app.js:20` | sí/no/no/no |

#### U24 · Ve el horario · P(camino) = 0,45

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,699 | 1 | entra por «Servicios y planes» |  | — |
| 2 | Servicios y planes (/servicios.html) | 0,733 | 0,45 | abre el horario |  | — |

#### U25 · Escribe por WhatsApp por el plan empresa · P(camino) = 0,036

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,366 | 1 | entra por la portada |  | — |
| 2 | Portada (/index.html) | 0,16 | 0,175 | toca «Cotizar flota» |  | — |
| 3 | Formulario (plan empresa) | 0,541 | 0,828 | completa el formulario y envía |  | — |
| 4 | Envío | 0,81 | 0,99 | la red tarda y el envío se corta ↳ *Con una red lenta el botón queda en «Enviando…» y la solicitud no se envió.* | R5: `app.js:17`, `app.js:52-53` | sí/sí/sí/no |
| 5 | Botón en «Enviando…» | 0,05 | 0,25 | escribe por WhatsApp |  | — |
| 6 | WhatsApp | 0,319 | 1 | pregunta por el plan empresa |  | — |

#### U26 · Se va por una fricción del código · P(camino) = 0,75

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Llegada | 0,453 | 1 | entra por «Servicios y planes» |  | — |
| 2 | Servicios y planes (/servicios.html) | 0,991 | 1 | toca el enlace de su plan |  | — |
| 3 | Formulario (plan empresa) | 0,37 | 0,75 | no hay formulario y se va ↳ *La página muestra el título y el enlace a WhatsApp, pero no el formulario.* | R2: `contacto.html:23` | sí/no/no/no |

## Anexo C: trazas forzadas

Por cada arco que las trazas sorteadas no recorrieron, el camino más probable que pasa por él (F15).

| Arco que faltaba | Usuario | P(camino) | Desenlace | Camino |
|---|---|---|---|---|
| envio: el servidor falla y el botón queda en «Enviando…» | U16 | 0,0045 | Escribe por WhatsApp por la mantención básica | toca el enlace de su plan → completa el formulario y envía → el servidor falla y el botón queda en «Enviando…» → escribe por WhatsApp → pregunta por la mantención básica |
| envio: presiona enviar, no pasa nada y escribe por WhatsApp | U08 | 0,3 | Escribe por WhatsApp por la mantención básica | toca el botón de agendar → completa el formulario y envía → presiona enviar, no pasa nada y escribe por WhatsApp → pregunta por la mantención básica |
| envio: «Revisa tu nombre»: lo escribe sin signos | U10 | 0,3 | Envía la solicitud de mantención básica | toca el botón de agendar → completa el formulario y envía → «Revisa tu nombre»: lo escribe sin signos → envía la solicitud → recibe la confirmación de la mantención básica |
| formulario: no hay formulario y escribe por WhatsApp | U13 | 0,25 | Escribe por WhatsApp por el plan empresa | toca el enlace de su plan → no hay formulario y escribe por WhatsApp → pregunta por el plan empresa |
| plan_perdido: no lo nota y sigue con la mantención básica | U20 | 0,37 | Envía la solicitud de mantención básica | toca «Pedir este plan»: el formulario abre con la mantención básica → no lo nota y sigue con la mantención básica → completa el formulario y envía → envía la solicitud → recibe la confirmación de la mantención básica |
| portada: no da con el horario y se va | U05 | 0,34 | Se va sin lograrlo, sin una fricción del código | no da con el horario y se va |
| portada: no encuentra el botón de agendar y se va | U01 | 0,2 | Se va por una fricción del código | no encuentra el botón de agendar y se va |
| portada: no encuentra el botón y se va, sin fricción | U18 | 0,28 | Se va sin lograrlo, sin una fricción del código | no encuentra el botón de agendar y se va |
| portada: toca «Suscribirme» | U14 | 0,16 | Se va por una fricción del código | toca «Suscribirme» → no hay formulario y se va |
| servicios: «Mira cuándo atendemos» da un error y se va | U12 | 0,25 | Se va por una fricción del código | «Mira cuándo atendemos» da un error y se va |
| sin_respuesta: cree que se envió y se va | U06 | 0,15 | Cree que envió la solicitud, y no llegó | toca el botón de agendar → completa el formulario y envía → la red tarda y el envío se corta → cree que se envió y se va |
| sin_respuesta: se cansa de esperar y se va | U06 | 0,15 | Se va por una fricción del código | toca el botón de agendar → completa el formulario y envía → la red tarda y el envío se corta → se cansa de esperar y se va |
| whatsapp: pregunta por el plan premium | U19 | 0,21 | Escribe por WhatsApp por el plan premium | no encuentra el botón de su plan y escribe por WhatsApp → pregunta por el plan premium |
