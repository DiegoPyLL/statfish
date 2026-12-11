# El método: por qué cada etapa

Statfish separa tres cosas. El código fija lo **posible** (soporte y restricciones). Las anclas y los priors
fijan lo **probable**. Los datos, cuando existen, **corrigen** (calibración).

El LLM se usa donde rinde: leer código, verbalizar distribuciones, juzgar la percepción de un paso y
escribir el relato. No se usa donde falla: muestrear usuarios y predecir acciones.

```mermaid
flowchart TB
  E0["0. Pregunta, contexto e inventario: medir el repo y repartir la lectura"] --> E1["1. Exploración por lotes: un explorador por lote, con evidencia"]
  E1 --> E2["2. Descubrimientos: producto, marca, objetivos, pantallas, reglas, entorno, audiencia"]
  E2 --> E3["3. Personas y modelo: variables, dependencias, anclas, K elicitaciones y perfiles"]
  E3 --> E3b["3b. Coherencia: restricciones, cotas F18 y tres revisores"]
  E3b --> E4["4. Render y campos: tamaños que cubren la población y F16"]
  E4 --> E5["5. Cadena y objetivos: acción sorteada, consecuencia del código, P(encuentra)"]
  E5 --> E6["6. Resultados: usuarios, absorción exacta, Monte Carlo, Morris, cobertura, hipótesis, CSV y HTML"]
  E6 --> E7["7. Calibración: conteos reales, actualización conjugada"]
  E7 -.-> E3
```

| Etapa | Técnica | Por qué esta y no otra | Fuente |
|---|---|---|---|
| 0. Inventario | Medir cada archivo (líneas, bytes, tokens ≈ bytes/3,5, F17) y repartir la lectura en lotes de a lo más 50.000 tokens, por prioridad y carpeta | El tamaño del repo decide cómo se lee: uno chico se lee entero; en uno grande, primero rutas, formularios, estilos y esquema, y del resto solo el índice. Leer todo no mejora el recall y gasta el contexto que después hace falta para el modelo. | — |
| 1. Exploración | Primero un índice estructural y después lectura dirigida, un lote por subagente con contexto limpio; `archivo:línea` con extracto, siempre | El grafo del código mejora la localización (92,7 % a nivel de archivo). El agente principal solo lee el JSON compacto de cada lote. Sin evidencia, el agente inventa reglas plausibles: en el caso Volutus, tres resultaron falsas. | LocAgent, RepoGraph |
| 1. Candidatos | Una búsqueda con reglas fijas de los lugares donde falla un flujo (errores capturados, 4xx y 5xx, esperas, validaciones, scripts ajenos), desde las entradas de la pregunta y siguiendo sus imports. El explorador responde cada uno | Un LLM que lee libre se salta fricciones: en la corrida de aceptación encontró 7 de 14. Una lista cerrada convierte el olvido en una respuesta pendiente. La lista dice dónde mirar, no que haya un problema. | Humanish (cada sospecha queda resuelta) |
| 2. Descubrimientos | Unión determinista de los lotes: se deduplica por id o por cita y lo que no trae evidencia no entra | Dos exploradores pueden ver lo mismo; la unión no puede depender del orden en que terminan. Los descubrimientos son la semilla de las personas, los objetivos y el guion del render. | — |
| 3. Variables | El código da el soporte y las restricciones (probabilidad 0) | El código muestra lo posible, no lo probable. Que el LLM invente el dominio mezcla las dos cosas. | Caso Volutus |
| 3. Probabilidades | Anclas públicas para las marginales; para el resto, el LLM **verbaliza** p10, p50 y p90 en K = 5 llamadas independientes, que se juntan en una mezcla (F3) | El LLM describe una distribución mejor de lo que muestrea de ella. La verbalización se ancla a la forma de la pregunta, así que conviene darle evidencia. La mezcla de priors es actualizable. | Meister et al. (NAACL 2025), Evi-DA (2026), AutoElicit (ICML 2025) |
| 3. Personas | Nueve dimensiones base (género, edad, NSE, nivel tecnológico, ubicación, objetivo, necesidad, dispositivo y pantalla) como variables de la red, con dependencias declaradas que `validar` verifica. El nivel tecnológico baja las probabilidades con multiplicadores que son priors con rango. | Si el objetivo se sortea sin mirar el NSE, las combinaciones salen con el producto de las marginales y aparecen personas sin sentido. La red condicional lo impide por construcción. Con los multiplicadores como parámetros, Morris dice cuánto pesa ese supuesto. | — |
| 3. Perfiles | Partición de la red en regiones con masa; la ficha es la moda secuencial de las dimensiones | El perfil operacional: probar en proporción al uso. La ficha siempre es una persona que existe en la población. | Musa (1993) |
| 3b. Coherencia | Restricciones (P = 0), cotas con la tolerancia de 3σ de F12 (F18) y tres revisores independientes que marcan combinaciones sin sentido; solo cuenta lo que marcan al menos dos | Lo imposible sale del código y lo improbable, de anclas o priors. El juicio de un LLM sirve para marcar una combinación rara, no para ponerle número: los revisores no cambian cifras, y el agente convierte cada marca en una restricción, una cota o una dependencia. | — |
| 4. Render y campos | Playwright en pocos tamaños que cubren al menos el 90 % de la población, y un campo de atención por pantalla (F16): saliencia por área y contraste, caída con el scroll, sesgo hacia la izquierda y elección de Luce | El código no dice dónde queda un botón en cada tamaño ni si algo lo tapa; el render sí. F16 tiene cuatro parámetros con rango, así que P(encuentra) entra en la incertidumbre y en Morris, cosa que un juicio sobre la captura no permite. | Luce (1959); WCAG 2 (contraste); los estudios de scroll y de mirada de NN/g, como anclas de r y β |
| 5. Flujos | Cadena de Markov de uso. La acción se sortea, la consecuencia sale del código y la percepción, de las 4 preguntas del recorrido cognitivo. | Los LLM aciertan el 11,86 % de las acciones reales y compran de más. El recorrido cognitivo con LLM encuentra problemas reales aunque no imite a una persona. | Whittaker y Thomason (1994); ShopCART (Lu et al. 2025); Wharton et al. |
| 5. Objetivos | Cada desenlace se lee contra el objetivo del usuario: logra, otra ruta, otro objetivo u omite | Un contacto no es un éxito si la persona vino a otra cosa, y llegar por WhatsApp no es lo mismo que perderse. Separar las cuatro categorías muestra a quién le falla el flujo previsto. | — |
| 5b. Comprobación | Un experimento de dos brazos en el navegador, el flujo normal y el flujo con la condición, tres veces cada uno y con un guion fijo | Que el código citado exista no prueba que la fricción ocurra. El brazo normal hace de control: sin él, un guion roto pasaría por fricción. Repetir separa lo que pasa siempre de lo inestable. | Gauntlet (repetir cada hallazgo y clasificarlo) |
| 5c. Contagio (opcional) | Una cascada independiente entre cohortes: cada desenlace deja una opinión, quien la tiene puede contarla y quien llega después la trae como `opinion_previa`. Influencia y susceptibilidad por separado, homofilia explícita y un prior propio para lo bueno y para lo malo. F19 y F20 son exactas o de campo medio, y una simulación de agentes las comprueba en cada corrida | El boca a boca cambia quién llega y con qué idea, y eso lo puede leer la cadena. La cascada independiente da a cada persona una sola oportunidad de convencer a cada otra, con una probabilidad propia. Sin homofilia, el parecido entre quienes se hablan pasaría por contagio. | Kempe, Kleinberg y Tardos (2003); Aral y Walker (2012); Aral, Muchnik y Sundararajan (2009); East, Hammond y Wright (2007) |
| 6. Usuarios | Primero la estructura (sorteo con semilla) y después el relato. Cobertura de pares con restricciones (AETG) y pesos p/q. | Cuanto más inventa el LLM sobre una persona, más se sesga. Entre el 50 y el 97 % de las fallas aparecen con uno o dos factores. | «LLM Generated Persona is a Promise with a Catch» (NeurIPS 2025); Kuhn y Wallace (2004), NIST |
| 6. Resultados | Absorción exacta por usuario (F7), Monte Carlo sobre los parámetros (F9), Morris (F10), robustez del orden (F11), hipótesis como cambios de parámetros | Simular miles de usuarios con LLM para el agregado es caro y no reproducible. Morris primero, Sobol si hace falta. | Saltelli; JASSS 17(3):11 |
| 7. Calibración | Beta-binomial y Dirichlet-multinomial con conteos sin datos personales (F14) | La diferencia entre prior y posterior mide cuánto dependía el resultado de los supuestos | — |

## Lo que se descartó

| Alternativa | Por qué no |
|---|---|
| Pesos a ojo, como en la v0 de Volutus | El orden de los resultados dependía de los pesos asignados |
| Pesos uniformes | Es el modelo nulo; sirve de comparación, no de prior |
| Pedirle al LLM que genere usuarios o personas enteras | Homogeneiza y sesga |
| Un enjambre de agentes que decide cada clic, como MiroFish o UXAgent | Caro (crece con agentes × rondas), no reproducible y sin validación publicada |
| Leer el repo entero sin índice | Caro, y no mejora el recall |
| Dimensiones independientes entre sí | Salen personas sin sentido, como una de NSE bajo con el objetivo de una de NSE alto |
| La moda de cada dimensión como ficha | Puede juntar pedazos de subgrupos distintos y describir a alguien que nadie es |
| Que un LLM decida qué opina cada persona, como en un enjambre | Los agentes de lenguaje tienden al consenso y a la información correcta, aunque se les pida otra cosa (Chuang et al., 2024). Además, no es reproducible |
| Un render por perfil | Muchas capturas y ningún mapa compartible. Con pocos tamaños que cubren la masa, cada usuario usa el más cercano de su dispositivo y su clase de breakpoint. |

## Qué se puede afirmar y qué no

- **Con comprobación:** que la fricción ocurre en esas condiciones. No cuánta gente las tiene.
- **Con contagio:** cuánto cambia el modelo si las opiniones circulan, con su intervalo, y qué fricción se cuenta más en
  contra. No el tamaño del boca a boca real: cuánto se cuenta y cuánto convence son priors hasta calibrarlos.
- **Sí:** qué fricciones existen (con evidencia), su **orden** y su robustez, quién las sufre, cuánto cambia
  el modelo si cambia el código (hipótesis) y qué supuesto conviene medir primero (Morris).
- **No sin datos:** los niveles absolutos (cuántos contactan, cuántos se van). Salen de priors de intención
  que el código no puede informar. Se presentan como prior con intervalo.
- **Con render:** dónde queda cada elemento en cada tamaño, y si algo lo tapa, es una medida. P(encuentra) es un
  modelo con priors: vale más su orden entre elementos y tamaños que su nivel.

## Elicitación: qué darle al agente `elicitador`

Para cada parámetro sin ancla, el mensaje lleva cuatro cosas:

1. **Id y definición exacta:** de quién es la probabilidad y condicionada a qué.
2. **Evidencia:** `archivo:línea` con su extracto, y el ancla si informa algo.
3. **Contexto:** producto, país, público y pregunta de la corrida.
4. **El formato de salida**, que está en el propio agente.

Las K llamadas van en paralelo y sin respuestas previas: si una ve a otra, ya no son independientes. Con la
divergencia de Jensen-Shannon por encima de 0,05, la definición suele estar ambigua. Precísala antes de
promediar.

## Criterios del PoC

Del [análisis de viabilidad](../../../docs/viabilidad.md#criterios-para-un-poc) del repo:

- recall de reglas y variables ≥ 80 %, contra una anotación manual;
- precisión de la evidencia ≥ 95 % (`statfish evidencia`);
- divergencia de Jensen-Shannon ≤ 0,05 entre elicitaciones;
- las fricciones comprobables, confirmadas en un navegador (`statfish-comprobar`);
- 100 % de pares y de arcos, y ≥ 90 % de superficies por clase;
- costo ≤ USD 10 y ≤ 30 min por corrida en un repo de unos 2 MB.
