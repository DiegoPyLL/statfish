---
name: simular
description: Simula usuarios de un producto a partir de su código para responder quién no logra qué, en qué paso y por qué, con cifras reproducibles. Mide el repo y reparte su lectura entre subagentes, deja lo descubierto en la corrida, arma personas coherentes (género, edad, nivel socioeconómico, nivel tecnológico, ubicación, objetivo, necesidad, dispositivo y pantalla), renderiza las pantallas con Playwright para medir qué tan fácil es encontrar cada botón, y calcula con el motor statfish, sin que un LLM muestree, y con el boca a boca entre usuarios si la pregunta lo pide, quién logra su objetivo, quién va por otra ruta, quién termina en otro objetivo y quién lo omite. Termina en un informe HTML y dos CSV. Úsalo cuando pidan simular usuarios o personas sintéticas desde el código, encontrar fricciones de un flujo (contacto, registro, checkout, formularios), estimar qué cambia si se arregla algo, o correr Statfish en un repo.
argument-hint: "[pregunta de la corrida]"
---

# Statfish: simular usuarios desde el código

Tú lees el código (o repartes su lectura), verbalizas priors y escribes la lectura. El motor `statfish` muestrea,
calcula y arma el informe. Esa división es el método: el LLM rinde leyendo código y describiendo distribuciones, y
falla muestreando y prediciendo acciones (ver `../../referencias/metodo.md`).

**El motor.** `statfish` queda en el PATH mientras el plugin está activo. Si no responde, usa
`python3 "${CLAUDE_SKILL_DIR}/../../bin/statfish"` (en Windows, `python`). Necesita Python 3.11 o más y no usa la red.
El render y la comprobación usan `"${CLAUDE_SKILL_DIR}/../../bin/statfish-render"` y `…/statfish-comprobar`, con Node 18
o más y Playwright.

**Referencias.** Cárgalas al llegar a la etapa que las usa, por su ruta y sin `cd` (ver la regla 10):

| Archivo | Para qué |
|---|---|
| `../../referencias/metodo.md` | Por qué cada etapa, con su técnica y su fuente |
| `../../referencias/formato-modelo.md` | El esquema de `modelo.toml`, con ejemplos: personas, coherencia, `cumple`, `v.` |
| `../../referencias/expresiones.md` | Expresiones y plantillas permitidas |
| `../../referencias/formulas.md` | F1 a F20, tal como las calcula el motor |
| `../../referencias/fuentes.md` | Registro de anclas y literatura |
| `../../referencias/informe.md` | Marcadores, `lectura.md`, `hallazgos.toml`, issues, los CSV y el HTML |

El esquema del modelo, con ejemplos, está en `../../referencias/formato-modelo.md`, y su plantilla comentada en
`../../plantillas/modelo.toml`. Los dos vienen con el plugin. Un caso completo, un sitio chico con personas, coherencia,
objetivos, render y comprobación, está en el repositorio de Statfish:
[banco/corrida](https://github.com/DiegoPyLL/statfish/tree/plugin-statfish/banco/corrida). No viene con el plugin
instalado: no lo busques junto a él.

## Reglas que no se negocian

1. **Solo escribes en la carpeta de la corrida** (`<repo>/statfish/<fecha>-<slug>/`). No tocas el código del
   repo analizado.
2. **Sin cita no hay regla.** Toda regla, variable con soporte, patrón presente y descubrimiento lleva evidencia
   `{ cita = "archivo:línea", extracto = "texto citado" }`. El extracto es texto literal de esas líneas. Un
   comentario no es evidencia de una regla: dice lo que alguien creyó, no lo que el código hace. Cita la línea que la
   aplica. `statfish evidencia` marca las citas que son solo un comentario.
3. **El LLM no muestrea ni elige acciones.** Cada peso es un ancla pública, un prior verbalizado (p10, p50, p90) o
   una medida del render. Los usuarios, las trazas y los agregados los calcula el motor con su semilla.
4. **Ninguna cifra a mano.** En `lectura.md` y `hallazgos.toml` las cifras van como marcadores
   `{{ruta|filtro}}`. En tu respuesta, copia las cifras del `informe.md` generado.
5. **Las cifras describen el modelo, no el mercado.** Preséntalas como prior con intervalo, nunca como
   pronóstico.
6. **Nada hacia afuera sin confirmación.** No crees issues, commits ni PRs, ni consultes fuentes pagadas, sin que
   el usuario lo confirme. Tampoco instales Playwright ni levantes un servidor sin preguntar antes. **Todo issue se
   crea con sus etiquetas**, las de `salida/issues/issues.json`: nunca crees uno sin ellas.
7. **Ahorra tokens.** No leas el repo entero en el contexto principal. Lee el inventario y los resúmenes que
   imprimen `statfish descubrimientos` y `statfish visual`. Cada subagente **guarda su propio archivo** y te responde una
   línea: no copies su JSON ni lo abras entero.
8. **Personas coherentes, sin estereotipos.** Un objetivo depende de lo que el código exige (precio, tipo de
   cliente, documentos). El género es de relato salvo que haya un efecto declarado con fuente.
9. **Guarda a medida que avanzas.** Lo que solo está en tu contexto se pierde si la sesión se corta o si te niegan una
   escritura. Escribe cada parte del modelo apenas la tengas. Si una escritura falla, detente y dilo: no sigas
   gastando en algo que no se puede guardar.
10. **Trabaja desde la raíz del repo, sin `cd`.** Un permiso con ruta relativa, como `Write(statfish/**)`, se resuelve
    desde el directorio actual. Después de un `cd` a la corrida o a la carpeta del plugin apunta a otro lugar, y cada
    escritura se niega, también la de los subagentes. Pasa a cada orden la ruta de la corrida desde la raíz y lee las
    referencias por su ruta completa, sin moverte.
11. **Habla el idioma de quien pregunta.** Si la pregunta está en español, inglés, portugués, francés, alemán, chino o
    japonés, ese es el idioma de la corrida (`es`, `en`, `pt`, `fr`, `de`, `zh` o `ja`); en otro, usa `en`. Pásalo en
    `--idioma`: el motor escribe en él el informe, los borradores de issue y sus mensajes. Tú escribes en el mismo
    idioma la lectura, los hallazgos, los textos del modelo (reglas, perfiles, métricas, desenlaces, acciones) y tus
    respuestas, y se lo dices a cada subagente. No traduzcas lo que es contrato: las claves, los ids, los nombres de
    archivo ni el extracto de una cita, que es texto literal del código.

## Etapas

Lleva una lista de tareas con las etapas. Cada una deja archivos en la corrida y se cierra con un comando del motor.
En las órdenes, `<corrida>` es la ruta de la corrida desde la raíz del repo, por ejemplo `statfish/2026-12-10-contacto`.
Escríbela entera cada vez.

| Etapa | Quién | Deja | Se cierra con |
|---|---|---|---|
| 0. Contexto, escritura y candidatos | Motor y tú | `contexto.toml`, `descubrimientos/inventario.json`, `descubrimientos/candidatos.json` | `statfish contexto`, `statfish escritura`, `statfish candidatos` |
| 1. Exploración por lotes | `statfish:explorador`, uno por lote y en paralelo | `descubrimientos/lotes/<lote>.json` | — |
| 2. Descubrimientos y recorrido | Motor (une) y tú (revisas) | `descubrimientos/*.toml`, `recorrido.toml` | `statfish descubrimientos`, `statfish evidencia` |
| 3. Personas y modelo | Tú, anclas y `statfish:elicitador` × 5 | `modelo/*.toml` con `[personas]` y `[[coherencia]]` | `statfish validar --parcial` |
| 3b. Revisión de coherencia | `statfish:revisor` × 3 | `descubrimientos/revision/`, `descubrimientos/coherencia.toml` | `statfish revision … consenso`, `statfish validar` |
| 4. Render y campos | `statfish pantallas` y `statfish-render` | `render/pantallas.json`, `render/guion.json`, `render/<pantalla>/<ancho>x<alto>.{png,json}` | `statfish visual` |
| 5. Cadena y objetivos | Tú | la cadena, `[cadena.cumple]` y ramas con `v.` | `statfish correr --rapido` |
| 5b. Comprobación | `statfish-comprobar` | `comprobacion/guion.json`, `comprobacion/resultados.json` | `statfish validar` |
| 5c. Contagio (opcional) | Tú | `[contagio]` y ramas que leen `opinion_previa` | `statfish validar` |
| 6. Lectura y resultados | Tú y el motor | `lectura.md`, `hallazgos.toml`, `informe.md`, `informe.html`, `salida/*.csv` | `statfish correr`, `statfish reproducir` |

### 0. Pregunta, contexto e inventario

1. Acuerda la pregunta en una frase: quién no logra qué, en qué paso y por qué. Si llega como argumento
   (`$ARGUMENTS`), úsala. Pregunta el país y el público si no son obvios.
   **Si hay un tope de gasto** (`--max-budget-usd` o lo que diga el usuario), estima antes de empezar si alcanza para
   todas las etapas, incluidas las de subagentes: exploradores, cinco elicitadores y tres revisores. Si no alcanza,
   dilo ahora y acuerda qué se recorta. No lo descubras al final: ninguna etapa se salta en silencio.
2. Crea la corrida desde la raíz del repo:

   ```bash
   statfish contexto . --slug contacto --pregunta "…" --pais CL --publico "…" --idioma es
   ```

   Deja `contexto.toml` (stack, commit, cambios locales), las plantillas y `descubrimientos/inventario.json`: líneas,
   bytes y tokens estimados de cada archivo (F17) y la clase del repo. Si el repo tiene cambios sin commit, avísalo:
   la evidencia queda atada a un commit.

   Si el producto depende de otro repo (el backend, la base de datos o una API propia en otra carpeta), pide su ruta
   y agrégala con `--repo-relacionado <ruta>`, una vez por repo. Su commit queda en `contexto.toml` y sus citas van
   con el nombre de su carpeta adelante: `backend:supabase/migrations/002.sql:14`. Sin él, lo que decide ese otro
   sistema no se puede citar.
3. **Comprueba que puedes escribir, antes de gastar.** Con Write, deja `<corrida>/prueba-escritura.txt` con el texto
   `ok` y corre `statfish escritura <corrida>`. Si te niegan el Write o el comando falla, **detente aquí**: dile al
   usuario qué permiso falta. Recomiéndale uno con ruta absoluta, `Write(//<ruta absoluta del repo>/statfish/**)`,
   con `//` adelante: uno relativo deja de valer en cuanto cambia el directorio actual. Una corrida anterior perdió el
   modelo entero por seguir de largo.
4. Busca los candidatos a fricción desde las entradas del flujo de la pregunta (las páginas, vistas o endpoints donde
   empieza). El motor sigue sus imports y, en Swift, Kotlin, Java, C# y Go, los tipos que nombran, hasta 3 pasos.
   También suma lo que las envuelve (quien las importa, hasta 3 pasos: la app, el router, el punto de montaje):

   ```bash
   statfish candidatos statfish/2026-12-10-contacto --flujo src/pages/Contacto.jsx api/contacto.js
   ```

   Si dice que quedaron lugares fuera del tope, acota `--flujo` o sube `--tope`. Si un lenguaje del flujo sale
   «sin seguir», pasa tú sus archivos en `--flujo`.
5. Lee solo el resumen que imprime cada orden. La clase decide la etapa 1:
   - **chico** (menos de 60 k tokens): lees tú los archivos del índice y saltas a la etapa 2, escribiendo tú mismo
     un lote `descubrimientos/lotes/L1.json` con el formato del explorador, incluida tu respuesta a cada candidato;
   - **mediano**: un explorador por lote;
   - **grande**: un explorador por lote prioritario (rutas, formularios, estilos, esquema); del resto solo el índice.

### 1. Exploración por lotes

Lanza un agente `statfish:explorador` por lote de `inventario.json`, todos en el mismo mensaje para que corran en
paralelo. A cada uno le pasas la ruta del repo, la pregunta, el idioma de la corrida, el id del lote, su lista de archivos, la ruta de
`descubrimientos/candidatos.json` y la ruta donde guarda su respuesta, `descubrimientos/lotes/<lote>.json`. Cada uno
escribe la suya y te contesta una línea. No leas los archivos de los lotes tú mismo. Si uno dice que no pudo escribir,
guarda tú el JSON que pega.

### 2. Descubrimientos y recorrido

1. Corre `statfish descubrimientos <corrida>`. Une los lotes de forma determinista y escribe
   `producto.toml`, `marca.toml`, `objetivos.toml`, `pantallas.toml`, `reglas.toml`, `entorno.toml`,
   `audiencia.toml` y `datos.toml`, más la bitácora. Lee el resumen y lo que dice que quedó sin leer. Si faltan lotes o
   hay candidatos **sin respuesta**, vuelve a lanzar esos exploradores o respóndelos tú en su lote, y córrelo de nuevo:
   la etapa se cierra cuando no queda ninguno.
2. Si algo falta o es dudoso, haz la **lectura dirigida** por la pregunta: abre solo esos archivos.
   **Una regla que depende de otro sistema** (qué exige el backend, qué guarda la base, qué responde una API) se cita
   en ese sistema. Si hay repo relacionado, búscala ahí (la tabla, la columna, el endpoint) sin recorrerlo entero. Si
   no lo hay, o no la encuentras, no la cites desde un comentario ni desde lo que la app supone: déjala como prior,
   con su motivo en `[no_dice]` de `recorrido.toml` y en «Lo que el código no ve». Una fricción así no va entre las
   principales sin decir que depende de otro sistema.
3. Corre `statfish patrones <corrida> --buscar`. Revisa cada patrón aplicable y regístralo en `recorrido.toml`
   como `presente`, `ausente` o `no_verificable`, con evidencia. Las hipótesis `descartada` del catálogo no se
   proponen sin evidencia nueva.
4. Escribe en `recorrido.toml` la bitácora, las superficies, las entradas, el servidor, el entorno, las hipótesis
   que el código descartó y lo que el código no dice.
5. Corre `statfish evidencia <corrida>` hasta que todas las citas estén vigentes, también las de
   `descubrimientos/`. Si falta un extracto, el comando sugiere uno.

### 3. Personas y modelo

0. **Antes de escribir el modelo, vuelve a probar la escritura:** deja otra vez `<corrida>/prueba-escritura.txt` y corre
   `statfish escritura <corrida>`. El modelo es lo que más cuesta rehacer, y desde la etapa 0 pudo cambiar el
   directorio actual o el permiso. Si falla, detente igual que en la etapa 0.
1. **Escribe el modelo por partes,** en `modelo/`: por ejemplo `1-cabecera.toml`, `2-red.toml`, `3-reglas.toml`,
   `4-cadena.toml` y `5-analisis.toml`. El motor las une por orden de nombre y deja de mirar `modelo.toml`, que es la
   plantilla. Después de cada parte corre `statfish validar <corrida> --parcial`: revisa lo escrito y lista lo que falta.
   Un modelo chico también puede ir entero en `modelo.toml`. La población es de 250.000 usuarios por defecto: si
   el usuario pide otra cantidad, ponla en `poblacion`, en `[corrida]`.
2. **Variables.** Declara cada variable con su soporte (`valores`, del código) y su evidencia.
   Marca `relato = true` en las que el código no usa: no pueden tocar el flujo.
3. **`[personas]`.** Di qué variable cumple cada dimensión: `genero`, `edad`, `nivel_socioeconomico`,
   `nivel_tecnologico`, `ubicacion`, `objetivo` (sus valores son los ids de `objetivos.toml`), `necesidad`,
   `dispositivo` y `pantalla` (valores `ANCHOxALTO` en px CSS; el motor deriva `ancho` y `alto`). Cada perfil lleva
   `texto`.
4. **Coherencia por construcción.** En `[personas.depende]`, declara de qué depende cada dimensión (por ejemplo,
   `objetivo = ["nivel_socioeconomico", "edad"]`). `validar` exige que los casos de la variable lean esas
   dependencias. Lo imposible va en `[[restricciones]]` y lo improbable en `[[coherencia]]` (F18), con los
   `requisitos` de `objetivos.toml` como evidencia.
5. **Nivel tecnológico.** Modula los parámetros de conducta con multiplicadores que son priors con rango:
   `q = min(1, p.encuentra * (p.mult_tec_bajo if nivel_tecnologico == 'bajo' else 1))`.
6. **Anclas.** Corre `statfish anclas --pais <país> --corrida <corrida> --copiar`. Si una falta o venció, consulta
   la fuente pública (su `plantilla_url`) y guarda la copia en `anclas/`. Para las personas sirven, por ejemplo:
   grupos socioeconómicos (AIM, CASEN), población por sexo, edad y región (INE), habilidades digitales por edad y
   resolución de pantalla por plataforma (StatCounter).
7. **Sin ancla: K = 5 elicitaciones independientes.** Lanza el agente `statfish:elicitador` cinco veces, en
   paralelo, con el mismo mensaje y sin respuestas previas: el contexto, y por cada parámetro y distribución su id,
   su definición exacta (de quién, condicionado a qué) y su evidencia. Lo único que cambia es la ruta donde cada uno
   guarda su respuesta, de `elicitacion/k1.json` a `k5.json`. Después corre `statfish elicitar combinar <corrida> --toml`. Si una divergencia de
   Jensen-Shannon supera 0,05, revisa la definición o busca un ancla.
8. Corre `statfish validar <corrida>` hasta que no haya errores.

### 3b. Revisión de coherencia

**No se salta.** Con `[personas]`, `validar` avisa si falta el consenso y el informe dice «sin revisión de coherencia».
Si el presupuesto no alcanza, se dice en la etapa 0, no al final.

1. Corre `statfish correr <corrida> --rapido` y luego `statfish revision <corrida> muestra`.
2. Lanza tres agentes `statfish:revisor` en paralelo, con contexto limpio, cada uno con la ruta de
   `descubrimientos/revision/muestra.json` y la de su propia respuesta, de `revision/k1.json` a `k3.json`.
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
   **Cada candidato que un explorador respondió `regla` entra al modelo:** su lugar va en la evidencia de la regla
   que lo cubre (aunque sea la misma fricción que otro candidato) o, si al revisarlo no es una fricción, en
   `[[descartadas]]` de `recorrido.toml` con su `por_que`. `validar` no pasa si falta alguno. Una fricción con buena
   salida (avisa y deja reintentar) también entra, con una probabilidad de abandono chica.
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

### 5b. Comprobar que la fricción ocurre

`statfish evidencia` confirma que el código citado existe, no que la fricción ocurra. Si el producto se puede abrir en
local y hay Playwright, compruébalo antes de escribir una conclusión. Pide confirmación, igual que en la etapa 4.

1. Escribe `comprobacion/guion.json` con una entrada por cada regla de fricción (el formato está en
   `../../referencias/comprobacion.md`): la ruta, los pasos de usuario, el `exito` y la **condición** que lo rompería.
   Simula en `simular` cada envío del flujo. La regla que no se pueda comprobar así lleva `no_comprobable` con su motivo.
2. Corre `statfish-comprobar <corrida> --url http://127.0.0.1:<puerto>/`, o `--sitio <carpeta>` si es estático. Solo
   acepta direcciones locales y bloquea todo envío que el guion no simule.
3. Actúa según el resultado:
   - `comprobada`: la fricción ocurre. Mira qué vio el usuario y ajusta `cw` y `nota_cw` si hace falta;
   - `no_ocurre`: la hipótesis era falsa. Quítala del modelo y anótala en `[[descartadas]]` de `recorrido.toml`.
     `validar` no deja que siga restando usuarios;
   - `inestable`: dilo así, no la presentes como un hecho;
   - `no_comprobable`: lee el motivo. Suele ser el guion, no el producto.
4. Corre `statfish validar <corrida>`.

Esto confirma que el mecanismo existe, no cuánta gente lo sufre: la probabilidad sigue siendo un ancla o un prior. No
cambies una `exito` ni una `salida` para que calce con lo que esperabas.

### 5c. Opinión y contagio (opcional)

Úsalo si la pregunta trata de reputación, recomendaciones o boca a boca, o si el usuario lo pide. Si no, sáltalo.

1. En `modelo/6-contagio.toml`, declara `[contagio]` (ver `../../referencias/formato-modelo.md`): qué opinión deja cada
   desenlace, cuánto se cuenta, a cuántos y cuánto convence. Lo bueno y lo malo llevan cada uno su prior, elicitado
   como los demás: no supongas que lo malo se cuenta más.
2. Haz que la cadena lea `opinion_previa` donde cambia algo: alguien a quien le hablaron mal puede no intentarlo, y
   alguien a quien se lo recomendaron puede saber qué botón buscar. Cada efecto es un prior con rango.
3. Corre `statfish validar`. Revisa la cadena con cada opinión previa.
4. En la lectura, da la diferencia con y sin contagio **con su intervalo**. Si cruza el cero, dilo así. Cita qué fricción
   se cuenta más en contra y su robustez. Si la comprobación con agentes pasa de 3 errores estándar, no uses las cifras.

### 6. Lectura y resultados

1. Escribe `lectura.md` y `hallazgos.toml` con marcadores (ver `../../referencias/informe.md`): los objetivos por
   perfil, las fricciones con su evidencia, la robustez del orden, las hipótesis, la coherencia y, si hay render,
   P(encuentra) de los elementos clave. Un hallazgo que merece issue lleva `titulo`, `cuerpo` y `clase`: `falla`,
   `confuso`, `funcion_que_falta` o `no_es_falla` (esta última no deja borrador). «Cómo reproducirlo» y «Listo cuando»
   los agrega el motor desde la comprobación: no los escribas tú. **Todo borrador sale con etiquetas:** `statfish`,
   siempre, para que se sepa de dónde salió el hallazgo, sea de UX, de datos o de lo que sea; y las que dicen qué
   es: las de su clase (`falla` → `bug`, `confuso` → `ux`, `funcion_que_falta` → `enhancement`) o las que pongas en
   `etiquetas = [...]`, que reemplazan a las de la clase pero nunca a `statfish`. Un borrador que no dice qué es es
   un error de `validar`.
2. Corre `statfish correr <corrida>`, la corrida completa sin `--rapido`. Escribe `informe.md`, `informe.html`,
   `salida/perfiles.csv`, `salida/usuarios.csv`, los mapas de `salida/visual/`, `salida/issues/*.md`,
   `salida/issues/issues.json` (título, archivo y etiquetas de cada borrador) y `manifiesto.json`. Si un marcador no se resuelve, el comando lo dice.
3. Corre `statfish reproducir <corrida>`: debe decir «los mismos bytes».

### 7. Calibración

Si existen conteos reales sin datos personales, sigue `/statfish:calibrar`.

## Al terminar

Responde con:

- la pregunta;
- cuántos logran su objetivo, en total y en el perfil que menos lo logra, copiado del informe con su intervalo;
- las tres fricciones principales, cada una con su evidencia, si se comprobó que ocurre y, si hay render, su
  P(encuentra);
- lo que no se puede afirmar, en especial los niveles que dependen de priors de intención;
- si hubo revisión de coherencia, con cuántos jueces y marcas, como lo dice el informe;
- las rutas de `informe.html`, `informe.md`, los dos CSV y, si hay render, las imágenes de `salida/visual/`.

Ofrece redactar los issues desde `salida/issues/`. Créalos solo si el usuario lo confirma, uno por uno, y siempre con
las etiquetas que les da `salida/issues/issues.json`:

1. Mira qué etiquetas tiene el repo de destino con `gh label list`. Si falta alguna, pide confirmación y créala con
   `gh label create <etiqueta>`; `statfish`, siempre con el color #f27c33:
   `gh label create statfish --color f27c33 --description "Hallazgo de una corrida de Statfish"`. Si el usuario no
   quiere crearla, no crees ese issue: un issue sin sus etiquetas no se crea.
2. Crea cada issue con un `--label` por etiqueta, el título del índice y el borrador sin su primera línea, que repite
   el título: `gh issue create --title "<titulo>" --body-file <borrador sin título> --label statfish --label bug`.
3. Anota en `hallazgos.toml` el número del issue en `estado = "issue #N"`.
