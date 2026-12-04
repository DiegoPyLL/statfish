---
name: simular
description: Simula usuarios de un producto a partir de su código para responder quién no logra qué, en qué paso y por qué, con cifras reproducibles. Mide el repo y reparte su lectura entre subagentes, deja lo descubierto en la corrida, arma personas coherentes (género, edad, nivel socioeconómico, nivel tecnológico, ubicación, objetivo, necesidad, dispositivo y pantalla), renderiza las pantallas con Playwright para medir qué tan fácil es encontrar cada botón, y calcula con el motor statfish, sin que un LLM muestree, quién logra su objetivo, quién va por otra ruta, quién termina en otro objetivo y quién lo omite. Termina en un informe HTML y dos CSV. Úsalo cuando pidan simular usuarios o personas sintéticas desde el código, encontrar fricciones de un flujo (contacto, registro, checkout, formularios), estimar qué cambia si se arregla algo, o correr Statfish en un repo.
argument-hint: "[pregunta de la corrida]"
---

# Statfish: simular usuarios desde el código

Tú lees el código (o repartes su lectura), verbalizas priors y escribes la lectura. El motor `statfish` muestrea,
calcula y arma el informe. Esa división es el método: el LLM rinde leyendo código y describiendo distribuciones, y
falla muestreando y prediciendo acciones (ver `../../referencias/metodo.md`).

**El motor.** `statfish` queda en el PATH mientras el plugin está activo. Si no responde, usa
`python3 "${CLAUDE_SKILL_DIR}/../../bin/statfish"` (en Windows, `python`). Necesita Python 3.11 o más y no usa la red.
El render usa `"${CLAUDE_SKILL_DIR}/../../bin/statfish-render"`, con Node 18 o más y Playwright.

**Referencias.** Cárgalas al llegar a la etapa que las usa:

| Archivo | Para qué |
|---|---|
| `../../referencias/metodo.md` | Por qué cada etapa, con su técnica y su fuente |
| `../../referencias/formato-modelo.md` | El esquema de `modelo.toml`, con ejemplos: personas, coherencia, `cumple`, `v.` |
| `../../referencias/expresiones.md` | Expresiones y plantillas permitidas |
| `../../referencias/formulas.md` | F1 a F18, tal como las calcula el motor |
| `../../referencias/fuentes.md` | Registro de anclas y literatura |
| `../../referencias/informe.md` | Marcadores, `lectura.md`, `hallazgos.toml`, issues, los CSV y el HTML |

Dos casos completos viven en el repo del plugin: `ejemplos/volutus/` (el de regresión) y `ejemplos/demo/` (un sitio
chico con todo lo nuevo: inventario, descubrimientos, personas, coherencia, objetivos, render y HTML).

## Reglas que no se negocian

1. **Solo escribes en la carpeta de la corrida** (`<repo>/statfish/<fecha>-<slug>/`). No tocas el código del
   repo analizado.
2. **Sin cita no hay regla.** Toda regla, variable con soporte, patrón presente y descubrimiento lleva evidencia
   `{ cita = "archivo:línea", extracto = "texto citado" }`. El extracto es texto literal de esas líneas.
3. **El LLM no muestrea ni elige acciones.** Cada peso es un ancla pública, un prior verbalizado (p10, p50, p90) o
   una medida del render. Los usuarios, las trazas y los agregados los calcula el motor con su semilla.
4. **Ninguna cifra a mano.** En `lectura.md` y `hallazgos.toml` las cifras van como marcadores
   `{{ruta|filtro}}`. En tu respuesta, copia las cifras del `informe.md` generado.
5. **Las cifras describen el modelo, no el mercado.** Preséntalas como prior con intervalo, nunca como
   pronóstico.
6. **Nada hacia afuera sin confirmación.** No crees issues, commits ni PRs, ni consultes fuentes pagadas, sin que
   el usuario lo confirme. Tampoco instales Playwright ni levantes un servidor sin preguntar antes.
7. **Ahorra tokens.** No leas el repo entero en el contexto principal. Lee el inventario y los resúmenes que
   imprimen `statfish descubrimientos` y `statfish visual`; los exploradores leen el código y devuelven JSON corto.
8. **Personas coherentes, sin estereotipos.** Un objetivo depende de lo que el código exige (precio, tipo de
   cliente, documentos). El género es de relato salvo que haya un efecto declarado con fuente.

## Etapas

Lleva una lista de tareas con las etapas. Cada una deja archivos en la corrida y se cierra con un comando del motor.

| Etapa | Quién | Deja | Se cierra con |
|---|---|---|---|
| 0. Contexto e inventario | Motor | `contexto.toml`, `descubrimientos/inventario.json` | `statfish contexto` |
| 1. Exploración por lotes | `statfish:explorador`, uno por lote y en paralelo | `descubrimientos/lotes/<lote>.json` | — |
| 2. Descubrimientos y recorrido | Motor (une) y tú (revisas) | `descubrimientos/*.toml`, `recorrido.toml` | `statfish descubrimientos`, `statfish evidencia` |
| 3. Personas y modelo | Tú, anclas y `statfish:elicitador` × 5 | `modelo.toml` con `[personas]` y `[[coherencia]]` | `statfish validar` |
| 3b. Revisión de coherencia | `statfish:revisor` × 3 | `descubrimientos/revision/`, `descubrimientos/coherencia.toml` | `statfish revision … consenso`, `statfish validar` |
| 4. Render y campos | `statfish pantallas` y `statfish-render` | `render/pantallas.json`, `render/guion.json`, `render/<pantalla>/<ancho>x<alto>.{png,json}` | `statfish visual` |
| 5. Cadena y objetivos | Tú | la cadena, `[cadena.cumple]` y ramas con `v.` | `statfish correr --rapido` |
| 6. Lectura y resultados | Tú y el motor | `lectura.md`, `hallazgos.toml`, `informe.md`, `informe.html`, `salida/*.csv` | `statfish correr`, `statfish reproducir` |

### 0. Pregunta, contexto e inventario

1. Acuerda la pregunta en una frase: quién no logra qué, en qué paso y por qué. Si llega como argumento
   (`$ARGUMENTS`), úsala. Pregunta el país y el público si no son obvios.
2. Crea la corrida:

   ```bash
   statfish contexto <repo> --slug <slug> --pregunta "…" --pais CL --publico "…"
   ```

   Deja `contexto.toml` (stack, commit, cambios locales), las plantillas y `descubrimientos/inventario.json`: líneas,
   bytes y tokens estimados de cada archivo (F17) y la clase del repo. Si el repo tiene cambios sin commit, avísalo:
   la evidencia queda atada a un commit.
3. Lee solo el resumen que imprime. La clase decide la etapa 1:
   - **chico** (menos de 60 k tokens): lees tú los archivos del índice y saltas a la etapa 2, escribiendo tú mismo
     un lote `descubrimientos/lotes/L1.json` con el formato del explorador;
   - **mediano**: un explorador por lote;
   - **grande**: un explorador por lote prioritario (rutas, formularios, estilos, esquema); del resto solo el índice.

### 1. Exploración por lotes

Lanza un agente `statfish:explorador` por lote de `inventario.json`, todos en el mismo mensaje para que corran en
paralelo. A cada uno le pasas la ruta del repo, la pregunta, el id del lote y su lista de archivos. Guarda cada
respuesta, tal cual, en `descubrimientos/lotes/<lote>.json`. No leas los archivos de los lotes tú mismo.

### 2. Descubrimientos y recorrido

1. Corre `statfish descubrimientos <corrida>`. Une los lotes de forma determinista y escribe
   `producto.toml`, `marca.toml`, `objetivos.toml`, `pantallas.toml`, `reglas.toml`, `entorno.toml`,
   `audiencia.toml` y `datos.toml`, más la bitácora. Lee el resumen y lo que dice que quedó sin leer.
2. Si algo falta o es dudoso, haz la **lectura dirigida** por la pregunta: abre solo esos archivos.
3. Corre `statfish patrones <corrida> --buscar`. Revisa cada patrón aplicable y regístralo en `recorrido.toml`
   como `presente`, `ausente` o `no_verificable`, con evidencia. Las hipótesis `descartada` del catálogo no se
   proponen sin evidencia nueva.
4. Escribe en `recorrido.toml` la bitácora, las superficies, las entradas, el servidor, el entorno, las hipótesis
   que el código descartó y lo que el código no dice.
5. Corre `statfish evidencia <corrida>` hasta que todas las citas estén vigentes, también las de
   `descubrimientos/`. Si falta un extracto, el comando sugiere uno.

### 3. Personas y modelo

1. **Variables.** En `modelo.toml`, declara cada variable con su soporte (`valores`, del código) y su evidencia.
   Marca `relato = true` en las que el código no usa: no pueden tocar el flujo.
2. **`[personas]`.** Di qué variable cumple cada dimensión: `genero`, `edad`, `nivel_socioeconomico`,
   `nivel_tecnologico`, `ubicacion`, `objetivo` (sus valores son los ids de `objetivos.toml`), `necesidad`,
   `dispositivo` y `pantalla` (valores `ANCHOxALTO` en px CSS; el motor deriva `ancho` y `alto`). Cada perfil lleva
   `texto`.
3. **Coherencia por construcción.** En `[personas.depende]`, declara de qué depende cada dimensión (por ejemplo,
   `objetivo = ["nivel_socioeconomico", "edad"]`). `validar` exige que los casos de la variable lean esas
   dependencias. Lo imposible va en `[[restricciones]]` y lo improbable en `[[coherencia]]` (F18), con los
   `requisitos` de `objetivos.toml` como evidencia.
4. **Nivel tecnológico.** Modula los parámetros de conducta con multiplicadores que son priors con rango:
   `q = min(1, p.encuentra * (p.mult_tec_bajo if nivel_tecnologico == 'bajo' else 1))`.
5. **Anclas.** Corre `statfish anclas --pais <país> --corrida <corrida> --copiar`. Si una falta o venció, consulta
   la fuente pública (su `plantilla_url`) y guarda la copia en `anclas/`. Para las personas sirven, por ejemplo:
   grupos socioeconómicos (AIM, CASEN), población por sexo, edad y región (INE), habilidades digitales por edad y
   resolución de pantalla por plataforma (StatCounter).
6. **Sin ancla: K = 5 elicitaciones independientes.** Lanza el agente `statfish:elicitador` cinco veces, en
   paralelo, con el mismo mensaje y sin respuestas previas: el contexto, y por cada parámetro y distribución su id,
   su definición exacta (de quién, condicionado a qué) y su evidencia. Guarda cada respuesta como
   `elicitacion/k1.json` … `k5.json` y corre `statfish elicitar combinar <corrida> --toml`. Si una divergencia de
   Jensen-Shannon supera 0,05, revisa la definición o busca un ancla.
7. Corre `statfish validar <corrida>` hasta que no haya errores.

### 3b. Revisión de coherencia

1. Corre `statfish correr <corrida> --rapido` y luego `statfish revision <corrida> muestra`.
2. Lanza tres agentes `statfish:revisor` en paralelo, con contexto limpio, cada uno con la ruta de
   `descubrimientos/revision/muestra.json`. Guarda sus respuestas como `revision/k1.json` … `k3.json`.
3. Corre `statfish revision <corrida> consenso`: solo cuenta lo que marcan al menos dos jueces.
4. Por cada marca del consenso, decide en `descubrimientos/coherencia.toml` qué se hizo
   (`restriccion`, `cota`, `dependencia` o `descartada`, con su `referencia`) y cambia el modelo. Los jueces no
   cambian números: los cambias tú, con la misma regla de anclas y priors. Vuelve a correr `statfish validar`.

### 4. Render y campos de probabilidad

1. Corre `statfish pantallas <corrida>`. Elige los tamaños que cubren al menos el 90 % de la población (más el más
   chico de cada dispositivo) y escribe `render/pantallas.json` y, desde `pantallas.toml`, `render/guion.json`.
   Revisa el guion: cada pantalla con su `ruta`, sus `pasos` si está detrás de una acción y sus `elementos`
   (`{id: selector}`).
2. **Pide confirmación antes de seguir.** El render necesita el producto abierto en el mismo commit: un servidor
   local o un preview, o la carpeta de un sitio estático (`file://`, sin servidor). Y necesita Playwright: se busca
   en el repo analizado, en la caché de Statfish y junto al plugin. Si falta, el script dice cómo instalarlo;
   instálalo solo si el usuario lo aprueba.
3. Corre `statfish-render <corrida> --url <raíz del producto> [--repo <repo>] [--navegador <chromium>]`. Deja una
   captura y un JSON por pantalla y tamaño.
4. Corre `statfish visual <corrida>`. Revisa P(encuentra) de cada elemento del guion y quién le compite la atención.
   Un elemento que no se ve, está tapado o no aparece explica una fricción: búscale la causa en el código y cítala.
5. **Mira las imágenes** que deja en `salida/visual/<pantalla>/<ancho>x<alto>.png`: la captura con la atención
   encima, P(encuentra) de cada elemento del guion y una línea por cada pantalla de scroll. Antes de usar una cifra,
   confirma que la medida tiene sentido en la captura: el recuadro sobre el elemento correcto, nada tapado que se vea
   libre, el pliegue donde corresponde. Si algo no calza, corrige el guion (el selector, los pasos) y vuelve a
   renderizar. Muéstrale al usuario las imágenes de los tamaños que más pesan.
6. **Hipótesis visuales: renderízalas.** Si un arreglo cambia lo que se ve (contraste, un botón fuera del menú), agrega
   al guion una variante: la misma `ruta` con otro `id` (por ejemplo `inicio_r4`) y `estilo`, el CSS del arreglo.
   Vuelve a correr `statfish-render`: la variante se mide como cualquier pantalla, y su imagen muestra el arreglo.
7. Declara los cuatro parámetros de F16 (`visual_retencion`, `visual_izquierda`, `visual_area`,
   `visual_persistencia`) como priors con rango. Si no se puede renderizar, sigue sin `v.`: los parámetros de
   conducta quedan como priors y lo dices en «Lo que el código no ve».

### 5. Cadena y objetivos

1. **Perfiles:** predicados en orden, donde se aplica el primero que calza y el último es `si = "True"`; cada uno
   con `texto`.
2. **Cadena de uso:** estados con argumentos, casos y ramas. Cada rama declara su probabilidad, su destino (otro
   estado o `FIN:<desenlace>`), la acción, la regla y su evidencia. El orden de las ramas importa. Donde el usuario
   tiene que encontrar un elemento, usa `v.<pantalla>.<elemento>`: es P(encuentra) en la ventana de ese usuario.
   Con el interruptor de un arreglo visual prendido, lee la variante:
   `v.inicio_r4.cta_premium if p.arreglo_r4 else v.inicio.cta_premium`. Si con el arreglo el usuario igual no
   encuentra el elemento, esa rama ya no es una fricción del código: va a `FIN:abandono`, sin regla.
3. **`[cadena.cumple]`:** qué objetivo cumple cada desenlace y por qué ruta (`prevista` u `otra`). Un desenlace
   sin entrada cuenta como `omite`.
4. **Recorrido cognitivo:** cada regla de fricción lleva sus cuatro respuestas (`cw`) y una `nota_cw` que explique
   cada «no» o «en parte».
5. **Cobertura:** `[[factores]]` (de 3 a 13, donde haya interacción conocida), `[[superficies]]` con su clase de
   equivalencia y `[cobertura.aplanada]` para inflar lo raro.
6. **Hipótesis:** solo cambios de parámetros. Un arreglo es un interruptor (`interruptor = true`) que las ramas
   leen como `p.arreglo_x`.
7. Itera con `statfish validar` y `statfish correr <corrida> --rapido`.
8. **Relatos:** con los usuarios ya sorteados, escribe una línea por usuario solo con sus atributos en
   `relatos.toml`, con la `huella` de `salida/usuarios.json`. Primero la estructura, después el relato.

### 6. Lectura y resultados

1. Escribe `lectura.md` y `hallazgos.toml` con marcadores (ver `../../referencias/informe.md`): los objetivos por
   perfil, las fricciones con su evidencia, la robustez del orden, las hipótesis, la coherencia y, si hay render,
   P(encuentra) de los elementos clave. Un hallazgo que merece issue lleva `titulo` y `cuerpo`.
2. Corre `statfish correr <corrida>`, la corrida completa sin `--rapido`. Escribe `informe.md`, `informe.html`,
   `salida/perfiles.csv`, `salida/usuarios.csv`, los mapas de `salida/visual/`, `salida/issues/*.md` y
   `manifiesto.json`. Si un marcador no se resuelve, el comando lo dice.
3. Corre `statfish reproducir <corrida>`: debe decir «los mismos bytes».

### 7. Calibración

Si existen conteos reales sin datos personales, sigue `/statfish:calibrar`.

## Al terminar

Responde con:

- la pregunta;
- cuántos logran su objetivo, en total y en el perfil que menos lo logra, copiado del informe con su intervalo;
- las tres fricciones principales, cada una con su evidencia y, si hay render, su P(encuentra);
- lo que no se puede afirmar, en especial los niveles que dependen de priors de intención;
- las rutas de `informe.html`, `informe.md`, los dos CSV y, si hay render, las imágenes de `salida/visual/`.

Ofrece redactar los issues desde `salida/issues/`. Créalos solo si el usuario lo confirma, uno por uno.
