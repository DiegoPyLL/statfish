# Statfish · Taller Brisa: quién no logra agendar o contratar su plan

| | |
|---|---|
| Pregunta | ¿Quién no logra agendar o contratar su plan en Taller Brisa, en qué paso y por qué? |
| Repositorio | `DiegoPyLL/statfish` @ `3c25c82` (con cambios locales) |
| Fecha | 2026-12-03 |
| País y público | CL · Ciclistas urbanos de Santiago y empresas con flotas de reparto |
| Semilla y motor | 20261203 · statfish 0.1.0 |
| Población | 40.000 usuarios con desenlace exacto; 15 usuarios con traza |

Todas las cifras **describen el modelo, no el mercado**: salen del código, de anclas públicas y de priors con rango. Su valor está en el orden y en la evidencia de cada fricción, no en el nivel exacto.

> Caso demo: los priors son ilustrativos. En una corrida real, NSE, edad, zona y pantalla salen de anclas (AIM, INE, StatCounter).

## Lectura

**De cada 100 personas que llegan a Taller Brisa, 47,2 logran lo que vinieron a
buscar** por la ruta prevista (intervalo de 29,8 a
67,8). Otras 12,8 lo logran por otra ruta
(WhatsApp), 3,2 terminan pidiendo otra cosa y
36,7 se van sin nada. **21,5 de cada 100 se pierden por el
código** (10,0 a 35,4).

**Cuántos encuentran cada botón se mide en el render**: el sitio se abrió en cinco tamaños de pantalla y sobre cada uno
se calculó el campo de atención (F16). En el celular (360x800), el botón de agendar de la cabecera no se ve porque queda
dentro del menú, y el de la portada lo encuentra el 74 %. El
botón gris del plan premium lo encuentra el 34 % en el
celular y el 21 % en un notebook (1366x768), donde además el
botón principal queda bajo el pliegue. Cada campo está en `salida/visual/` como imagen: la captura con la atención
encima y lo que encuentra cada elemento.

**Dos fricciones del código explican la mayor parte de la pérdida**, las dos verificadas en `archivo:línea`:

- **R4**, los botones de los planes con poco contraste: 105,6 de cada 1.000 llegadas se van. De
  quienes buscan el plan premium, 17,8 % terminan agendando la
  mantención básica: no es pérdida para el taller, pero no es lo que buscaban.
- **R3**, el botón de agendar dentro del menú colapsado bajo 768 px: 93,5 de cada 1.000 llegadas
  se van y 62,6 terminan en WhatsApp. Pesa más donde se espera: entre quienes entran desde el
  celular con nivel tecnológico bajo, 258 de cada 1.000 se van.

**R1**, el nombre que rechaza guion, punto y apóstrofo, pesa menos: 15,7 de cada 1.000 llegadas
se van en el formulario.

**R3 y R4 se disputan el primer lugar.** En 100 sorteos de los parámetros, R4 queda primera en pérdida en
el 52 % y R3 en el 46 %: cuál de las dos pesa más depende
de supuestos que el código no informa. R1 queda primera solo en el 2 % de los sorteos.

**Por perfil, los que menos logran su objetivo son los que buscan un plan**: la empresa con flota,
22 % (de 9 % a
54 %), y quien busca el plan premium, 22 %,
contra 61 % en el escritorio. Entre quienes buscan la mantención básica, el que
menos lo logra es el celular con nivel tecnológico bajo: 36 %.

**Arreglar R3 es lo que más sube a quienes logran su objetivo**: de 47,2 % a
51,8 %. Arreglar R4 lo sube a 50,7 % y es lo que más baja la
pérdida por código, de 21,6 % a 10,9 %. Buena parte de esa baja es gente
que igual se va, pero ya no por una fricción del código: con buen contraste, el botón del plan premium lo encuentra el
53 % en el celular, no todos. Las dos hipótesis no suponen
cuánto mejora cada botón: renderizan el arreglo (las variantes `inicio_r3` e `inicio_r4`, con el CSS del arreglo) y lo
miden. Arreglar R1 baja la pérdida a 20,1 %. Esa es la «predicción» de Statfish: no un pronóstico
del mercado, sino cuánto cambia el modelo si cambia el código.

**Entre los supuestos, el que más mueve la pérdida es `visual_persistencia`**, con
11,5 puntos al recorrer su rango: la probabilidad de seguir buscando después de mirar
otra cosa. Decide cuántos dan con los botones grises, y es el primero que conviene medir; un mapa de calor o un test de
clics del sitio real lo dirían.

### Coherencia de las personas

Las tres cotas de coherencia se respetan en la población grande. Con NSE D o E, 3,2 % buscan el
plan premium (cota: a lo más 6 %); quien cotiza el plan empresa lo hace por su flota en el
100 % de los casos, y con NSE D o E navega desde el celular el 75 %.
El plan empresa exige RUT de empresa, así que nadie sin empresa lo tiene como objetivo: es una restricción del modelo,
no una fricción.

### Lo que el código no ve

Quién llega, cuántos y con qué intención. La mezcla de objetivos, el nivel tecnológico, el uso de WhatsApp y los cuatro
parámetros de atención de F16 son priors con rango; el reparto por plataforma viene de StatCounter y las resoluciones de
pantalla son priors del demo. Sin datos del taller, el nivel de solicitudes no es una predicción: lo que sí sostiene el
modelo es el orden de las fricciones y cuánto cambia al arreglarlas.

## Desenlaces

| Desenlace | De cada 100 llegadas |
|---|---|
| Envía la solicitud de mantención básica | 45,18 |
| Envía la solicitud del plan premium | 3,96 |
| Envía la cotización del plan empresa | 1,32 |
| Escribe por WhatsApp por la mantención básica | 8,99 |
| Escribe por WhatsApp por el plan premium | 2,57 |
| Escribe por WhatsApp por el plan empresa | 1,26 |
| Se va por una fricción del código | 21,48 |
| Se va sin intentarlo | 15,24 |

## Métricas con intervalo

p5, p50 y p95 de 100 sorteos de todos los parámetros sobre 1.500 usuarios, con números aleatorios comunes.

| Métrica | Modelo (p50) | p5 | p50 | p95 |
|---|---|---|---|---|
| Envía una solicitud por el formulario | 50,46 % | 33,19 % | 51,17 % | 69,71 % |
| Escribe por WhatsApp | 12,82 % | 4,77 % | 11,24 % | 21,73 % |
| Pérdida atribuible al código | 21,48 % | 9,96 % | 18,90 % | 35,43 % |

## Perfiles

| Perfil | Quién | P(perfil) | p5–p95 | Envía una solicitud por el formulario | Pérdida atribuible al código | Regla que más pesa (por cada 1.000 del perfil) |
|---|---|---|---|---|---|---|
| P1 | Empresa con flota | 7,8 % | 2,4 % – 13,3 % | 23,64 % | 53,24 % | R4: 520,6 perdidos, 192,7 con fricción |
| P2 | Busca el plan premium | 17,4 % | 6,5 % – 31,9 % | 39,55 % | 38,43 % | R4: 372,4 perdidos, 313,1 con fricción |
| P3 | Celular, nivel tecnológico bajo | 12,4 % | 6,4 % – 25,4 % | 36,41 % | 27,29 % | R3: 258,2 perdidos, 174,6 con fricción |
| P4 | Celular o tablet | 35,3 % | 23,0 % – 46,9 % | 58,84 % | 19,08 % | R3: 173,0 perdidos, 115,2 con fricción |
| P5 | Escritorio | 27,1 % | 17,5 % – 36,9 % | 60,77 % | 1,85 % | R1: 18,5 perdidos, 19,2 con fricción |

## Personas: la ficha de cada perfil

La ficha es la moda secuencial: en el orden de la red, el valor más común de cada dimensión entre quienes ya tienen los valores anteriores. Siempre es una persona que existe en la población. «Peso» es la parte del perfil con exactamente esa combinación.

| Perfil | Quién | Género | Edad | Nivel socioeconómico | Nivel tecnológico | Ubicación | Objetivo | Necesidad | Dispositivo | Pantalla | Peso |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P1 | Empresa con flota | hombre | 30-44 | C2 | alto | oriente | plan_empresa | flota | escritorio | 1920x1080 | 0,5 % |
| P2 | Busca el plan premium | hombre | 30-44 | C2 | medio | oriente | plan_premium | mantencion_regular | escritorio | 1920x1080 | 0,7 % |
| P3 | Celular, nivel tecnológico bajo | hombre | 30-44 | D | bajo | sur | agendar_basica | urgencia | movil | 360x800 | 1,0 % |
| P4 | Celular o tablet | hombre | 18-29 | D | medio | sur | agendar_basica | urgencia | movil | 360x800 | 0,7 % |
| P5 | Escritorio | hombre | 30-44 | C3 | medio | centro | agendar_basica | urgencia | escritorio | 1366x768 | 0,3 % |

## Objetivos: logra, otra ruta, otro objetivo u omite

Cada persona se clasifica según su propio objetivo (`[cadena.cumple]`): **logra** si llega por la ruta prevista, **otra ruta** si llega por otro camino, **otro objetivo** si termina en el desenlace de otro objetivo y **omite** si no logra nada. Entre paréntesis, p5–p95 de los sorteos.

| Perfil | Logra su objetivo | Lo logra por otra ruta | Termina en otro objetivo | No logra nada (omite) |
|---|---|---|---|---|
| Todas las llegadas | 47,2 % (29,8–67,8 %) | 12,8 % (4,8–21,7 %) | 3,2 % (0,7–6,2 %) | 36,7 % (24,8–51,1 %) |
| P1 · Empresa con flota | 21,9 % (9,2–53,9 %) | 18,1 % (6,4–32,0 %) | 1,8 % (0,0–5,4 %) | 58,3 % (34,6–77,4 %) |
| P2 · Busca el plan premium | 21,8 % (10,1–55,9 %) | 14,1 % (5,0–22,9 %) | 17,8 % (7,0–25,6 %) | 46,4 % (28,5–64,5 %) |
| P3 · Celular, nivel tecnológico bajo | 36,4 % (19,7–57,7 %) | 17,7 % (7,4–31,7 %) | 0,0 % (0,0–0,0 %) | 45,9 % (30,1–61,4 %) |
| P4 · Celular o tablet | 58,8 % (40,3–79,6 %) | 11,7 % (3,0–21,8 %) | 0,0 % (0,0–0,0 %) | 29,5 % (16,9–43,5 %) |
| P5 · Escritorio | 60,8 % (42,5–77,3 %) | 9,8 % (2,9–20,2 %) | 0,0 % (0,0–0,0 %) | 29,5 % (18,6–41,8 %) |

| Objetivo | De cada 100 llegadas | Logra su objetivo | Lo logra por otra ruta | Termina en otro objetivo | No logra nada (omite) |
|---|---|---|---|---|---|
| agendar_basica | 75,14 | 55,8 % | 12,0 % | 0,0 % | 32,2 % |
| plan_premium | 18,19 | 21,8 % | 14,1 % | 17,8 % | 46,4 % |
| plan_empresa | 6,67 | 19,8 % | 18,9 % | 0,0 % | 61,2 % |

## Dónde se mira: la probabilidad de encontrar cada elemento

F16 en p50 (r = 0,45, β = 0,50, γ = 0,50, ρ = 0,85). Cada celda dice, de cada 100 personas que buscan ese elemento en esa ventana, cuántas lo encuentran; entre paréntesis, la primera mirada: la parte de la atención que se lleva entre todos los elementos interactivos a la vista. La ventana de cada usuario es el tamaño renderizado más cercano de su dispositivo.

| Pantalla | Elemento | 360x640 (movil) | 360x800 (movil) | 768x1024 (tablet) | 1366x768 (escritorio) | 1920x1080 (escritorio) |
|---|---|---|---|---|---|---|
| contacto | enviar | 66,0 % (22,6 %) | 66,0 % (22,6 %) | 62,8 % (20,2 %) | 63,4 % (20,6 %) | 63,3 % (20,5 %) |
| contacto | whatsapp_formulario | 59,4 % (18,0 %) | 59,4 % (18,0 %) | 50,0 % (13,0 %) | 50,9 % (13,5 %) | 50,9 % (13,5 %) |
| inicio | cta_cabecera | 0,0 % · no se ve | 0,0 % · no se ve | 46,2 % (11,4 %) | 48,6 % (12,4 %) | 45,6 % (11,2 %) |
| inicio | cta_portada | 76,7 % (33,0 %) | 74,2 % (30,2 %) | 66,2 % (22,7 %) | 68,4 % (24,5 %) | 65,9 % (22,5 %) |
| inicio | cta_premium | 29,9 % (6,0 %) | 34,1 % (7,2 %) | 24,2 % (4,6 %) | 21,4 % (3,9 %) | 27,0 % (5,2 %) |
| inicio | cta_empresa | 23,3 % (4,4 %) | 28,3 % (5,6 %) | 28,6 % (5,7 %) | 22,2 % (4,1 %) | 27,8 % (5,5 %) |
| inicio | whatsapp | 40,3 % (9,2 %) | 47,9 % (12,1 %) | 47,0 % (11,7 %) | 38,5 % (8,6 %) | 48,6 % (12,4 %) |
| inicio_r3 | cta_cabecera | 65,1 % (21,9 %) | 63,0 % (20,4 %) | 46,2 % (11,4 %) | 48,6 % (12,4 %) | 45,6 % (11,2 %) |
| inicio_r3 | cta_portada | 70,4 % (26,3 %) | 68,3 % (24,4 %) | 66,2 % (22,7 %) | 68,4 % (24,5 %) | 65,9 % (22,5 %) |
| inicio_r4 | cta_premium | 48,8 % (12,5 %) | 52,8 % (14,4 %) | 42,1 % (9,8 %) | 39,2 % (8,8 %) | 45,7 % (11,2 %) |
| inicio_r4 | cta_empresa | 40,0 % (9,1 %) | 45,6 % (11,2 %) | 48,1 % (12,2 %) | 40,4 % (9,2 %) | 46,7 % (11,6 %) |

La ficha de cada perfil cae en: P2, P1 en 1920x1080; P4, P3 en 360x800; P5 en 1366x768. Cada campo está en `salida/visual/<pantalla>/<ventana>`: en JSON y en una imagen PNG con la captura, la primera mirada encima, P(encuentra) de cada elemento del guion y una línea por cada pantalla de scroll. En `informe.html` están sobre cada captura, con un tooltip por elemento.

## Reglas

| Regla | Qué pasa | Se pierden (de cada 1.000 llegadas) | Llegan con fricción (de cada 1.000) | Evidencia |
|---|---|---|---|---|
| R4 | Los botones de los planes premium y empresa son gris claro sobre fondo claro: poco contraste | 105,57 | 69,59 | `styles.css:26` |
| R3 | Bajo 768 px el botón «Agendar mantención» de la cabecera queda dentro del menú colapsado | 93,50 | 62,61 | `styles.css:38-39` |
| R1 | El nombre solo admite letras y espacios: rechaza guion, punto y apóstrofo | 15,69 | 16,15 | `app.js:12` |

## Robustez del orden

En 100 sorteos de los parámetros: con qué frecuencia cada regla queda primera o entre las tres primeras.

| Regla | 1.ª en pérdida | Entre las 3 primeras en pérdida | Entre las 3 primeras en fricción total |
|---|---|---|---|
| R1 | 2,0 % | 100,0 % | 100,0 % |
| R3 | 46,0 % | 100,0 % | 100,0 % |
| R4 | 52,0 % | 100,0 % | 100,0 % |

## Sensibilidad (Morris)

6 trayectorias y 4 niveles, cada supuesto entre su p10 y su p90. μ* es el efecto medio, en puntos, de recorrer el rango completo; σ mide cuánto depende de los demás supuestos.

| Supuesto | Rango probado | μ* sobre pérdida atribuible al código (pp) | σ | μ* sobre envía una solicitud por el formulario (pp) |
|---|---|---|---|---|
| `visual_persistencia` | 70–95 % | 11,53 | 2,35 | 20,61 |
| `usa_whatsapp` | 12–40 % | 4,74 | 1,22 | 0,00 |
| `se_conforma_basica` | 15–45 % | 3,15 | 0,70 | 3,45 |
| `visual_area` | 30–80 % | 1,92 | 0,94 | 4,08 |
| `mult_tec_bajo` | 60–90 % | 1,59 | 0,21 | 5,33 |
| `resuelve_nombre` | 35–75 % | 1,40 | 0,20 | 1,40 |
| `visual_izquierda` | 20–80 % | 0,26 | 0,08 | 0,09 |
| `visual_retencion` | 30–60 % | 0,20 | 0,24 | 0,54 |

## Hipótesis: qué cambia si se arregla

Cada arreglo sobre la misma población de 8.000 usuarios.

| Escenario | Envía una solicitud por el formulario | Pérdida atribuible al código | Logra su objetivo |
|---|---|---|---|
| Hoy (modelo) | 50,47 % | 21,61 % | 47,20 % |
| R1: el nombre admite guion, punto y apóstrofo | 51,96 % | 20,12 % | 48,60 % |
| R3: el botón «Agendar mantención» a la vista en la cabecera del celular | 55,09 % | 12,47 % | 51,82 % |
| R4: los botones de los planes con buen contraste | 53,21 % | 10,86 % | 50,71 % |

## Cobertura

| Medida | Resultado | Cómo |
|---|---|---|
| Pares de valores de 4 factores | **37 de 37** | 10 representativos + 5 de cobertura |
| Arcos de la cadena de uso | 9 de 13 con las trazas sorteadas; **13 de 13** con las forzadas | Camino más probable por cada arco que faltaba |
| Superficies (rutas, formularios, endpoints y reglas) | 5 de 5 en el sorteo; **5 de 5** en total; 5 de 5 clases | Las que faltan, con su clase de equivalencia, abajo |

## Fidelidad del generador

¿Reproduce la red lo que se declaró? No dice si los pesos son correctos: dice que el generador hace lo que el modelo declara (F12: |declarada − muestra| ≤ 3σ).

Revisión automática de cada caso de la red: 76 valores, 1 fuera de 3σ.
- **pantalla**, caso 2, «412x915»: declarada 32,00 %, muestra 30,66 % (n = 11.128).

Restricciones duras: 1 revisadas sobre los 15 usuarios, 0 violaciones.

## Coherencia de las personas

Cada cota acota P(expr | dado) sobre la población grande. F18: se viola si la muestra pasa la cota por más de 3·√(p(1−p)/n).

| Id | Qué dice | Cota | En la población | n | Dentro |
|---|---|---|---|---|---|
| C1 | Con NSE D o E, casi nadie busca el plan premium de $189.000 | ≤ 6,0 % | 3,2 % | 16.957 | sí |
| C2 | Quien cotiza el plan empresa lo hace por su flota | ≥ 95,0 % | 100,0 % | 2.666 | sí |
| C3 | Con NSE D o E, la mayoría navega desde el celular | ≥ 60,0 % | 75,3 % | 16.957 | sí |

## Evidencia

49 citas (31 distintas) verificadas contra `3c25c82`: 49 vigentes. Precisión automática: 100,0 %.

## Fuentes de los pesos

Parámetros y distribuciones por fuente: 34 priors elicitados, 1 anclas públicas.

| Ancla | Fuente | Consultada | Vence | Uso |
|---|---|---|---|---|
| `statcounter-CL-plataforma-2026-10` | [Plataforma (escritorio, celular, tablet), Chile, oct-2026](https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/chile) | 2026-11-20 | 2027-05-20 (vigente) | ancla de disp_base |

## Hallazgos

| Hallazgo | Regla | Estado | Perfiles | Resumen |
|---|---|---|---|---|
| H-R3 | R3 | nuevo | P3, P4 | La primera causa de pérdida en el 46,0 % de los sorteos: 93,5 de cada 1.000 llegadas se van y 62,6 terminan en WhatsApp. |
| H-R4 | R4 | nuevo | P1, P2 | La primera causa de pérdida en el 52,0 % de los sorteos; arreglarlo sube a quienes logran su objetivo de 47,2 % a 50,7 %. |
| H-R1 | R1 | nuevo | P1, P2, P3, P4, P5 | 15,7 de cada 1.000 llegadas se van en el formulario y 16,1 envían después de quitar el signo. |

## Anexo A: usuarios

Los atributos los sortea el motor con la semilla; los nombres son sintéticos y el relato, si lo hay, se escribió después, solo con esos atributos.

| Id | Cómo se creó | Peso p/q | Perfil | Nombre (sintético) | Lo distinto (factores) | Desenlace sorteado | Envía una solicitud por el formulario esperado | Relato |
|---|---|---|---|---|---|---|---|---|
| U01 | representativo | — | P5 | Rocío Tapia | ventana=>=768 | Se va sin intentarlo | 75,4 % | — |
| U02 | representativo | — | P4 | Sebastián Araya | nivel_tec=medio | Se va por una fricción del código | 58,4 % | — |
| U03 | representativo | — | P1 | Bici Express SpA | nivel_tec=medio, objetivo=plan_empresa | Se va por una fricción del código | 21,6 % | — |
| U04 | representativo | — | P2 | Daniela Martínez | objetivo=plan_premium | Se va por una fricción del código | 48,5 % | — |
| U05 | representativo | — | P1 | Cargo Urbano Ltda. | ventana=>=768, nivel_tec=medio, objetivo=plan_empresa | Escribe por WhatsApp por el plan empresa | 16,9 % | — |
| U06 | representativo | — | P4 | Constanza González | nivel_tec=medio | Envía la solicitud de mantención básica | 56,5 % | — |
| U07 | representativo | — | P4 | Fernanda Morales | — | Envía la solicitud de mantención básica | 66,8 % | — |
| U08 | representativo | — | P4 | Valentina González | — | Envía la solicitud de mantención básica | 66,8 % | — |
| U09 | representativo | — | P5 | Gonzalo Silva | ventana=>=768 | Envía la solicitud de mantención básica | 75,4 % | — |
| U10 | representativo | — | P2 | Daniela Tapia | ventana=>=768, nivel_tec=medio, objetivo=plan_premium | Envía la solicitud de mantención básica | 36,3 % | — |
| U11 | cobertura | 5,6e−02 | P5 | Francisca Pérez-Cotapos | ventana=>=768, nivel_tec=bajo, nombre_con_signos=True | Envía la solicitud de mantención básica | 17,0 % | — |
| U12 | cobertura | 1,7e−02 | P1 | Delivery Sur Ltda. | objetivo=plan_empresa, nombre_con_signos=True | Se va por una fricción del código | 14,0 % | — |
| U13 | cobertura | 1,1e−01 | P1 | Reparto Rápido SpA | nivel_tec=bajo, objetivo=plan_empresa | Escribe por WhatsApp por el plan empresa | 14,3 % | — |
| U14 | cobertura | 4,2e−01 | P2 | Cristóbal D'Alessandro | nivel_tec=medio, objetivo=plan_premium, nombre_con_signos=True | Envía la solicitud del plan premium | 21,8 % | — |
| U15 | cobertura | 4,3e−01 | P2 | Rodrigo Morales | ventana=>=768, nivel_tec=bajo, objetivo=plan_premium | Se va por una fricción del código | 27,9 % | — |

## Anexo B: trazas sorteadas

Cada paso separa la acción (sorteada), la consecuencia (la regla del código) y la percepción (las cuatro preguntas del recorrido cognitivo; «—» quiere decir que las cuatro dan «sí»).

#### U01 · Se va sin intentarlo · P(camino) = 0,0837

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Portada (/index.html) | 0,16 | 0,837 | toca «Agendar mantención básica» |  | — |
| 2 | Formulario (plan basica) | 0,952 | 0,1 | deja el formulario a medias |  | — |

#### U02 · Se va por una fricción del código · P(camino) = 0,147

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Portada (/index.html) | 0,98 | 0,147 | no encuentra el botón (el de la cabecera está en el menú) y se va ↳ *En el celular el botón de la cabecera no se ve hasta abrir «Menú»; queda el de la portada, debajo de la foto.* | R3: `styles.css:38-39` | sí/en parte/sí/sí |

#### U03 · Se va por una fricción del código · P(camino) = 0,555

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Portada (/index.html) | 0,916 | 0,554 | no ve el botón gris de su plan y se va ↳ *El botón del plan casi no se distingue del fondo: el usuario no nota que puede pedirlo ahí.* | R4: `styles.css:26` | sí/no/sí/sí |

#### U04 · Se va por una fricción del código · P(camino) = 0,346

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Portada (/index.html) | 0,7 | 0,346 | no ve el botón gris de su plan y se va ↳ *El botón del plan casi no se distingue del fondo: el usuario no nota que puede pedirlo ahí.* | R4: `styles.css:26` | sí/no/sí/sí |

#### U05 · Escribe por WhatsApp por el plan empresa · P(camino) = 0,199

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Portada (/index.html) | 0,285 | 0,199 | no ve el botón de su plan y escribe por WhatsApp ↳ *El botón del plan casi no se distingue del fondo: el usuario no nota que puede pedirlo ahí.* | R4: `styles.css:26` | sí/no/sí/sí |

#### U06 · Envía la solicitud de mantención básica · P(camino) = 0,565

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Portada (/index.html) | 0,185 | 0,683 | toca «Agendar mantención básica» |  | — |
| 2 | Formulario (plan basica) | 0,231 | 0,828 | envía la solicitud |  | — |

#### U07 · Envía la solicitud de mantención básica · P(camino) = 0,668

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Portada (/index.html) | 0,02 | 0,742 | toca «Agendar mantención básica» |  | — |
| 2 | Formulario (plan basica) | 0,185 | 0,9 | envía la solicitud |  | — |

#### U08 · Envía la solicitud de mantención básica · P(camino) = 0,668

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Portada (/index.html) | 0,14 | 0,742 | toca «Agendar mantención básica» |  | — |
| 2 | Formulario (plan basica) | 0,876 | 0,9 | envía la solicitud |  | — |

#### U09 · Envía la solicitud de mantención básica · P(camino) = 0,754

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Portada (/index.html) | 0,151 | 0,837 | toca «Agendar mantención básica» |  | — |
| 2 | Formulario (plan basica) | 0,337 | 0,9 | envía la solicitud |  | — |

#### U10 · Envía la solicitud de mantención básica · P(camino) = 0,199

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Portada (/index.html) | 0,255 | 0,241 | no ve el botón de su plan y agenda la mantención básica ↳ *El botón del plan casi no se distingue del fondo: el usuario no nota que puede pedirlo ahí.* | R4: `styles.css:26` | sí/no/sí/sí |
| 2 | Formulario (plan basica) | 0,729 | 0,828 | envía la solicitud |  | — |

#### U11 · Envía la solicitud de mantención básica · P(camino) = 0,17

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Portada (/index.html) | 0,033 | 0,611 | toca «Agendar mantención básica» |  | — |
| 2 | Formulario (plan basica) | 0,084 | 0,278 | «Revisa tu nombre»: lo escribe sin signos y envía ↳ *El aviso «Revisa tu nombre» no dice qué carácter sobra.* | R1: `app.js:12` | sí/sí/en parte/sí |

#### U12 · Se va por una fricción del código · P(camino) = 0,538

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Portada (/index.html) | 0,691 | 0,537 | no ve el botón gris de su plan y se va ↳ *El botón del plan casi no se distingue del fondo: el usuario no nota que puede pedirlo ahí.* | R4: `styles.css:26` | sí/no/sí/sí |

#### U13 · Escribe por WhatsApp por el plan empresa · P(camino) = 0,197

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Portada (/index.html) | 0,408 | 0,197 | no ve el botón de su plan y escribe por WhatsApp ↳ *El botón del plan casi no se distingue del fondo: el usuario no nota que puede pedirlo ahí.* | R4: `styles.css:26` | sí/no/sí/sí |

#### U14 · Envía la solicitud del plan premium · P(camino) = 0,131

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Portada (/index.html) | 0,011 | 0,314 | toca «Suscribirme» en el plan premium |  | — |
| 2 | Formulario (plan premium) | 0,261 | 0,419 | «Revisa tu nombre»: lo escribe sin signos y envía ↳ *El aviso «Revisa tu nombre» no dice qué carácter sobra.* | R1: `app.js:12` | sí/sí/en parte/sí |

#### U15 · Se va por una fricción del código · P(camino) = 0,441

| # | Estado | Sorteo | P | Acción | Regla y evidencia | CW |
|---|---|---|---|---|---|---|
| 1 | Portada (/index.html) | 0,898 | 0,441 | no ve el botón gris de su plan y se va ↳ *El botón del plan casi no se distingue del fondo: el usuario no nota que puede pedirlo ahí.* | R4: `styles.css:26` | sí/no/sí/sí |

## Anexo C: trazas forzadas

Por cada arco que las trazas sorteadas no recorrieron, el camino más probable que pasa por él (F15).

| Arco que faltaba | Usuario | P(camino) | Desenlace | Camino |
|---|---|---|---|---|
| formulario: envía la cotización | U03 | 0,22 | Envía la cotización del plan empresa | envía la cotización |
| formulario: «Revisa tu nombre»: no entiende qué cambiar y se va | U11 | 0,24 | Se va por una fricción del código | «Revisa tu nombre»: no entiende qué cambiar y se va |
| portada: no encuentra el botón y escribe por WhatsApp | U11 | 0,19 | Escribe por WhatsApp por la mantención básica |  |
| portada: no encuentra el botón y se va | U11 | 0,19 | Se va sin intentarlo |  |
