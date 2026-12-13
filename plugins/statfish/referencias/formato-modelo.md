# Formato de `modelo.toml`

Un archivo por corrida. Lo lee `statfish validar` y lo calcula `statfish correr`. Las expresiones y
plantillas siguen [expresiones.md](expresiones.md). `statfish contexto` deja en la corrida una plantilla que ya
valida, para partir de ahí.

**El orden importa.** El orden de los parámetros y de las distribuciones fija el orden de los sorteos de la
incertidumbre. El de las variables es el orden de evaluación de la red: cada variable solo puede usar las
anteriores. El de los casos y las ramas fija qué se aplica y en qué orden se suman las probabilidades. Con el
mismo orden y la misma semilla salen los mismos bytes.

## Un archivo o varias partes

El modelo puede ir entero en `modelo.toml` o repartido en `modelo/*.toml`:

```text
modelo/
├── 1-cabecera.toml     [modelo], [corrida], [informe]
├── 2-red.toml          [[parametros]], [[distribuciones]], [[variables]], [personas]
├── 3-reglas.toml       [[reglas]], [[restricciones]], [[coherencia]]
├── 4-cadena.toml       [cadena], [[estados]]
└── 5-analisis.toml     [[metricas]], [[perfiles]], [[hipotesis]] y lo demás
```

- Las partes se unen por orden de nombre, con los números como números: `2-…` va antes que `10-…`.
- Las listas (`[[reglas]]`, `[[estados]]`) se juntan en ese orden. Las tablas se completan entre sí, y una misma clave en
  dos partes es un error.
- Si `modelo/` tiene alguna parte, `modelo.toml` no se usa. `validar` lo avisa, salvo que sea la plantilla sin cambios.

Escribir por partes evita perder el modelo entero si algo se corta. `statfish validar <corrida> --parcial` revisa lo que
ya está: lo que falta queda como **pendiente** y lo mal escrito sigue siendo un error. Sin pendientes, valida completo.

## Cabecera y tamaños

```toml
[modelo]
nombre = "Volutus, landing: quién no logra cotizar ni contactar"
descripcion = "…"
nota = "…"                     # aparece en el informe, debajo de la cabecera

[corrida]
semilla = 20261120
uniformes = 26                 # opcional: uniformes por usuario (por defecto, los que usa la red)
poblacion = 250000             # por defecto: usuarios con desenlace exacto, parámetros en p50; modificable
representativos = 12           # usuarios sorteados tal cual
sorteos_parametros = 200       # sorteos de la incertidumbre (F9, F11)
usuarios_incertidumbre = 3000  # misma población en cada sorteo
usuarios_hipotesis = 20000

[informe]
titulo = "…"
metricas_principales = ["contacto_total", "perdida_por_codigo", "con_friccion"]
```

`statfish correr --rapido` divide los tamaños para iterar. El manifiesto deja constancia de que la corrida
fue rápida.

## Parámetros

```toml
[[parametros]]
id = "movil_si_redes"
texto = "Celular, si llega por redes"
p50 = 0.80
p10 = 0.65
p90 = 0.90
fuente = "prior:elicitacion"          # ancla:<id> | prior:elicitacion | codigo:<regla> | definicion
anclas = ["statcounter-CL-plataforma-2026-10"]   # opcional: anclas que informan el prior
nota = "…"

[[parametros]]
id = "arreglo_r1"                     # interruptor de una hipótesis: vale false, no se sortea
texto = "Arreglo de R1"
interruptor = true
```

- Se exige 0 ≤ p10 ≤ p50 ≤ p90 ≤ 1.
- En la incertidumbre cada parámetro se sortea con una Beta ajustada a sus cuantiles (F1).
- Si p10 = p90, el parámetro queda fijo.

## Distribuciones categóricas

```toml
[[distribuciones]]
id = "disp_base"
valores = { escritorio = 0.5005, movil = 0.4912, tablet = 0.0083 }
kappa = 200                                     # opcional: por defecto según la fuente (F2)
fuente = "ancla:statcounter-CL-plataforma-2026-10"
nota = "Tablet ajustada a 0,83 % para que la suma dé 1."
```

- Las probabilidades suman 1, con una tolerancia de 10⁻⁹.
- En la incertidumbre cada distribución se sortea como Dirichlet(κ·p).
- Con `fuente = "ancla:<id>"`, `validar` compara cada valor con el ancla copiada en `anclas/` y avisa si se
  aparta más de 1 punto.

## Variables (la red)

```toml
[[variables]]
id = "dispositivo"
valores = ["escritorio", "movil", "tablet"]     # el soporte, que sale del código
uniforme = 2                                    # opcional: índice de su uniforme (F4)
soporte = [{ cita = "CLAUDE.md:102-119", extracto = "## 5. Responsive Design" }]
relato = false                                  # true: solo relato, no puede tocar el flujo

  [[variables.casos]]                           # se aplica el primero que calza
  si = "relacion == 'cliente_brief'"
  dist = "disp_cliente"                         # una distribución declarada

  [[variables.casos]]
  si = "canal == 'redes'"
  dist = { movil = "p.movil_si_redes", tablet = "0.01", escritorio = "1 - p.movil_si_redes - 0.01" }

  [[variables.casos]]
  dist = "disp_base"                            # sin si: siempre calza
```

Cada caso lleva exactamente uno de estos:

| Clave | Qué hace | Consume su uniforme |
|---|---|---|
| `valor = "<expresión>"` | Valor determinista | No |
| `prob = "<expresión>"` | Booleana: `true` si u < p (la variable lleva `valores = [true, false]`) | Sí |
| `dist = "<id>"` | Sortea de una distribución declarada | Sí |
| `dist = { v = "<expr>", … }` | Sortea de una distribución en línea, con probabilidades como expresiones | Sí |

Con `dist` pueden ir dos modificadores:

- **`inclinacion = { v = factor, … }`** multiplica cada probabilidad por su factor, que vale 1 si falta, y
  normaliza. Una tabla vacía igual normaliza.
- **`transformar = "<expresión con x>"`** cambia el valor sorteado `x` por otro. La probabilidad del valor
  final suma la de los valores crudos que llevan a él.

Cada variable aleatoria tiene su propio uniforme. Por eso cambiar un peso no reordena a las demás (números
aleatorios comunes, F4). Los índices explícitos se respetan; los demás toman el siguiente libre en orden de
declaración.

## Restricciones

```toml
[[restricciones]]
texto = "iOS y iPadOS usan WebKit, sea cual sea el navegador"
expr = "sistema not in ('ios', 'ipados') or motor == 'webkit'"
evidencia = [{ cita = "CLAUDE.md:124", extracto = "…" }]
```

`validar` las revisa sobre usuarios sorteados con p50, con la red aplanada y con parámetros sorteados.
`correr` las revisa sobre todos los usuarios con traza.

## Personas

`[personas]` dice qué variable de la red cumple cada dimensión base. Las nueve son obligatorias; `extras` suma
otras variables a la ficha y a los CSV.

```toml
[personas]
genero = "genero"
edad = "edad"
nivel_socioeconomico = "nse"         # los grupos del país: en Chile, los GSE de AIM o los quintiles de CASEN
nivel_tecnologico = "nivel_tec"
ubicacion = "zona"
objetivo = "objetivo"                # lo que viene a lograr: sus valores son los de [cadena.cumple]
necesidad = "necesidad"
dispositivo = "dispositivo"
pantalla = "pantalla"                # valores «ANCHOxALTO» en px CSS
extras = ["cliente"]

[personas.depende]                   # de qué depende cada dimensión (o variable)
objetivo = ["nivel_socioeconomico", "cliente"]
necesidad = ["objetivo"]
nivel_tecnologico = ["edad", "nivel_socioeconomico"]
dispositivo = ["nivel_socioeconomico"]
pantalla = ["dispositivo", "nivel_socioeconomico"]
ubicacion = ["nivel_socioeconomico"]
```

- **Sin `[personas]`** el modelo corre igual que antes, pero sin ficha, sin planillas (`perfiles.csv` y
  `usuarios.csv`) y sin coherencia. `validar` lo avisa.
- **Dependencias.** `validar` revisa que los casos de cada dimensión lean, directa o indirectamente, cada
  dependencia declarada. Si `objetivo` no lee `nse`, es un error: sin eso, una persona de NSE bajo puede salir con
  el objetivo de una de NSE alto, con la frecuencia del producto de las marginales. Cada distribución condicional
  («objetivo dado NSE D o E») se ancla o se elicita por separado.
- **`pantalla`.** Sus valores son «ANCHOxALTO», por ejemplo `"360x800"`. El motor deriva `ancho` y `alto` como
  variables numéricas, así que las expresiones pueden usar `ancho < 768`. No las declares.
- **`genero`** debería ser de relato (`relato = true`). Si toca el flujo, `validar` avisa: solo lo hace con un
  efecto declarado con fuente.
- **Perfiles.** Con `[personas]`, cada perfil lleva `texto` (ver [Perfiles](#perfiles)).

**El nivel tecnológico** es una convención, no una clave. Un nivel bajo baja las probabilidades de encontrar y de
resolver con un multiplicador, que es un `[[parametros]]` con p10 y p90, así que entra en la incertidumbre y en
Morris:

```toml
[estados.locales]
tec = "p.mult_tec_bajo if nivel_tec == 'bajo' else (p.mult_tec_medio if nivel_tec == 'medio' else 1)"
q = "min(1, p.encuentra_cta * tec)"  # la rama complementaria es 1 - q
```

**La ficha** de un perfil es la moda secuencial: en el orden de la red, el valor más común de cada dimensión entre
quienes ya tienen los valores elegidos antes. Siempre es una persona que existe en la población. La moda de cada
dimensión por separado no sirve, porque puede juntar pedazos de subgrupos distintos y describir a alguien que nadie
es. Las cinco combinaciones completas más comunes y las marginales van aparte, como apoyo.

### Coherencia: lo improbable

Lo imposible va en `[[restricciones]]`, que lo dejan en P = 0. Lo improbable va en `[[coherencia]]`, una cota
sobre P(expr | dado):

```toml
[[coherencia]]
id = "C1"
texto = "Con NSE D o E, casi nadie busca el plan premium de $189.000"
expr = "objetivo == 'plan_premium'"
dado = "nse in ('D', 'E')"           # opcional
maximo = 0.06                        # maximo, minimo o los dos
fuente = "prior:elicitacion"         # opcional: ancla:<id> | prior:elicitacion | codigo:<regla> | definicion
evidencia = [{ cita = "index.html:37", extracto = "<p class=\"precio\">$189.000 al año</p>" }]
nota = "…"
```

- `expr` y `dado` solo usan variables del usuario, sin `p.` ni `d.`.
- Se viola si la muestra se pasa de la cota en más de 3 desviaciones estándar de la cota (F18), así que una muestra
  chica no da falsas alarmas.
- `validar` la revisa con 1.500 usuarios en p50 y falla si se viola. `correr` la revisa sobre la población grande y
  la deja en `resultados.json` (`coherencia`) y en el informe.
- En `usuarios.csv`, la columna `coherencia` vale `ok` o los ids de las cotas en cuyo conjunto improbable cae el
  usuario: rozarla no es un error, pero conviene mirarlo.
- Las marcas de los revisores y lo que se hizo con cada una quedan en `descubrimientos/coherencia.toml`. `validar`
  avisa las marcas sin decisión.

## Reglas

```toml
[[reglas]]
id = "R1"
texto = "El nombre solo admite letras, marcas, espacio y apóstrofo recto"
friccion = true                       # puede hacer perder o demorar el objetivo
patron = "P-NOMBRE-SOLO-LETRAS"       # opcional: patrón del catálogo
cw = ["sí", "sí", "sí", "en parte"]   # recorrido cognitivo: intenta, nota, asocia, ve el progreso
nota_cw = "El aviso dice qué hacer, pero le pide escribir su nombre de otra forma."
evidencia = [{ cita = "src/lib/contacto.js:89-91", extracto = "export const NOMBRE_VALIDO = …" }]
```

La evidencia es obligatoria: sin cita no entra al modelo. Cada `cw` vale «sí», «no» o «en parte».

Una cita a un repo relacionado (`statfish contexto --repo-relacionado <ruta>`) lleva el nombre de su carpeta
adelante: `{ cita = "backend:supabase/migrations/002.sql:14", extracto = "invitacion text not null" }`. `statfish
evidencia` la verifica contra ese repo y su commit. Un extracto que está entero dentro de un comentario sale marcado:
`validar` avisa la regla de fricción que solo cita comentarios.

## La cadena de uso

```toml
[cadena]
inicio = "inicio"
profundidad_maxima = 30            # suma por caminos; si se pasa, se resuelve (I − Q)⁻¹R (F7)
atribuibles = ["abandono_por_friccion", "perdida_silenciosa", "correo_directo", "contacto_con_friccion"]
perdida = ["abandono_por_friccion", "perdida_silenciosa"]   # cuentan como «se pierden»
con_friccion = { contacto = "contacto_con_friccion" }       # el desenlace cambia si hubo fricción

[cadena.desenlaces]                # id = texto; el orden es el de las tablas
contacto = "Contacto sin fricción"
contacto_con_friccion = "Contacto después de una fricción"
abandono_por_friccion = "Se va por una fricción del código"
```

Con `[personas]`, `[cadena.cumple]` dice qué objetivo cumple cada desenlace y por qué ruta:

```toml
[cadena.cumple]                    # desenlace = { objetivo, ruta }
solicitud_basica = { objetivo = "agendar_basica", ruta = "prevista" }
whatsapp_basica = { objetivo = "agendar_basica", ruta = "otra" }
solicitud_premium = { objetivo = "plan_premium", ruta = "prevista" }
```

Cada usuario se clasifica según su propio `objetivo`:

| Categoría | Cuándo |
|---|---|
| `logra` | El desenlace cumple su objetivo por la ruta prevista |
| `otra_ruta` | Cumple su objetivo por otra ruta (`ruta = "otra"`) |
| `otro_objetivo` | Cumple un objetivo que no es el suyo |
| `omite` | El desenlace no está en `[cadena.cumple]`: no logra nada |

`validar` revisa que cada desenlace exista y que cada objetivo sea un valor de la variable `objetivo`. Las cuatro
categorías se calculan en total, por perfil, por objetivo y en cada sorteo de la incertidumbre.

Un estado puede tener argumentos (`args`), con `por_defecto` opcional, y locales (`locales`), que se evalúan
en orden. Sus ramas van directas (`[[estados.ramas]]`) o por casos (`[[estados.casos]]`): se aplica el
primer caso que calza, con sus propios `locales` y `ramas`.

```toml
[[estados]]
id = "envio_correo"
args = ["intento"]
por_defecto = { intento = 1 }
nombre = "Envío por correo{' (2.º intento)' if intento == 2 else ''}"   # plantilla: el estado en la traza
superficies = ["POST /api/contacto"]                                     # se tocan al pasar por el estado

[estados.locales]
tn = "p.token_no_listo_normal if intento == 1 else 0.002"
tf = "p.turnstile_falla_normal"

  [[estados.ramas]]
  prob = "(1 - tn) * (1 - tf)"
  va = "FIN:contacto"                 # FIN:<desenlace>, <estado> o $<argumento>
  accion = "envía: «¡Gracias por escribirnos!»"

  [[estados.ramas]]
  si = "agente"                       # opcional: la rama existe solo si calza
  prob = "tn"
  va = "tras_error"
  con = { intento = "intento", causa = "'R4'" }   # argumentos del destino (expresiones)
  accion = "envía antes de que llegue el token: 403"
  arco = "403 sin token"              # opcional: identidad del arco en la cobertura (por defecto, accion)
  regla = "R4"                        # plantilla: puede ser "{causa}"
  superficies = ["aviso de error"]    # opcional: se tocan al tomar la rama
```

Las reglas de cada estado:

- Las ramas de un estado suman 1 para cada usuario. `validar` lo revisa.
- Las ramas con probabilidad 0 no existen: no se sortean, no se recorren y no cuentan como arcos.
- El desenlace de un camino se atribuye a la **última regla de fricción** del camino (F8). Si el desenlace
  está en `con_friccion` y hubo fricción, cambia.
- Un arco es el par (estado, `arco` o `accion`), sin los argumentos. Las rutas concretas se modelan como
  superficies.
- Un destino `$siguiente` toma el estado de un argumento. Los argumentos que el destino no recibe salen de
  su `por_defecto`.

### Evidencia visual: `v.<pantalla>.<elemento>`

Si la corrida tiene render (`render/<pantalla>/<ancho>x<alto>.json`), las expresiones de la cadena pueden usar
`v.<pantalla>.<elemento>`: la probabilidad de que el usuario encuentre ese elemento en su ventana (F16).

```toml
[estados.locales]
q = "min(1, v.inicio.cta_portada * tec)"
```

- **La ventana** de cada usuario es el tamaño renderizado de su mismo dispositivo y su misma clase de breakpoint
  más cercano a su `pantalla`. Queda en la columna `ventana` de `usuarios.csv`.
- **Dónde se usa.** Solo en la cadena: estados, casos y ramas, con sus locales y plantillas. En la red, las
  métricas o los perfiles es un error.
- **Qué revisa `validar`.** Que la pantalla y el elemento estén en el guion. Un elemento que el selector no
  encuentra en algún tamaño da P = 0 ahí, con un aviso.
- **Los cuatro parámetros de F16** son obligatorios con render. Son `[[parametros]]` comunes, con p10 a p90, así
  que la incertidumbre y Morris los incluyen. No pueden ser interruptores.
- **Un arreglo visual se mide, no se supone.** En `render/guion.json`, una variante es la misma `ruta` con otro `id` y
  un `estilo`: el CSS del arreglo, que el render agrega antes de medir. La cadena la lee con el interruptor del
  arreglo:

  ```toml
  locales = { q = "min(1, (v.inicio_r4.cta_premium if p.arreglo_r4 else v.inicio.cta_premium) * tec)" }
  ```

  Si con el arreglo el usuario igual no encuentra el elemento, esa rama ya no es una fricción del código: va a
  `FIN:abandono` y sin regla.

| Parámetro | Qué es | Símbolo |
|---|---|---|
| `visual_retencion` | La atención que queda después de cada pantalla de scroll | r |
| `visual_izquierda` | El sesgo de la mirada hacia la izquierda | β |
| `visual_area` | Cuánto pesa el área del elemento | γ |
| `visual_persistencia` | La probabilidad de seguir buscando después de mirar otra cosa | ρ |

## Métricas

```toml
[[metricas]]
id = "perdida_por_codigo"
texto = "Pérdida atribuible al código"
expr = "abandono_por_friccion + perdida_silenciosa"   # suma de desenlaces, en este orden
```

## Perfiles

```toml
[[perfiles]]          # se aplica el primero que calza; el último debería ser si = "True"
id = "S6"
nombre = "Cliente con el link del brief"
si = "relacion == 'cliente_brief'"
texto = "Recibió el link del brief y viene a completarlo."   # obligatorio con [personas]
```

El informe los lista por id, en orden natural: S1, S2, …, S10. Con `[personas]`, `texto` dice en una frase quién es
y a qué viene; va en la ficha, en el HTML y en `perfiles.csv`.

## Cobertura

```toml
[[factores]]          # todos los pares de valores de estos factores deben aparecer (F6)
id = "plataforma"
expr = "'android' if sistema == 'android' else 'otra'"

[[superficies]]       # además de estas, cada regla cuenta como superficie
id = "/servicios/tiendas-online"
clase = "página de servicio (src/paginas/Servicio.jsx)"   # clase de equivalencia
usuario = "agente"    # opcional: se toca por el usuario, sin una rama propia

[cobertura]
candidatos_universo = 60000      # usuarios de q para estimar el universo de pares
candidatos_por_vuelta = 3000     # candidatos por vuelta del AETG
universo_arcos = 20000           # de esos, cuántos se usan para el universo de arcos

[cobertura.aplanada.parametros]  # q: la misma red con lo raro inflado
js_off = 0.15

[cobertura.aplanada.distribuciones]
canal = { google = 0.2, redes = 0.8 }
servicio_base = "uniforme"
```

## Sensibilidad

```toml
[sensibilidad]        # Morris (F10); el orden de los parámetros fija los sorteos
parametros = ["resuelve_nombre_claro", "pega_rapido_comparando"]
metricas = ["contacto_total", "perdida_por_codigo"]
ordenar_por = "perdida_por_codigo"
trayectorias = 10
niveles = 4
usuarios = 2000       # los primeros de la población de incertidumbre
```

## Hipótesis

```toml
[[hipotesis]]         # solo cambios de parámetros; un arreglo es un interruptor
id = "r9"
texto = "R9: «Cuéntanos tu proyecto» de la cabecera al formulario"
cambios = { usa_cta_brief_web = 0.0 }
```

## Opinión y contagio

Opcional. Sin `[contagio]` cada usuario recorre el producto solo y el resultado no cambia en nada. Con la sección, cada
uno sale con una opinión según cómo le fue y puede contarla a quienes llegan después:

```toml
[contagio]
texto = "El boca a boca entre clientes"
comparte = "p.cuenta_mala if opinion == 'adversa' else p.cuenta_buena"   # P(cuenta su experiencia)
alcance = "(20 if cliente == 'empresa' else 10) * p.alcance"             # a cuántas personas llega, en promedio
convence = "p.convence"                     # P(quien escucha le cree)
susceptible = "1"                           # opcional: cuánto le cree quien escucha, de 0 a 1
homofilia = "p.homofilia"                   # opcional: la parte de quienes escuchan que es de su mismo grupo
grupo = "cliente"                           # opcional: qué es «su grupo»; por defecto, su perfil
rondas = 4                                  # opcional (5): cuántas cohortes nuevas llegan
agentes = 1500                              # opcional (2.000): personas de la simulación que comprueba F20
repeticiones = 30                           # opcional (40): repeticiones de esa simulación

[contagio.opinion]                          # con qué opinión deja cada desenlace; los que no están, no opinan
solicitud_basica = "favorable"
abandono_por_friccion = "adversa"
```

- **Quién cuenta y quién escucha.** `comparte`, `alcance` y `convence` describen a quien cuenta y `susceptible`, a quien
  escucha. Las cuatro pueden leer `opinion`, la opinión que se cuenta (`favorable` o `adversa`), y las variables del
  usuario. `homofilia` y `grupo` solo leen variables. Todo lo que es probabilidad va entre 0 y 1; `alcance`, desde 0.
- **Lo bueno y lo malo, con su propio prior.** El motor no supone que una mala experiencia se cuente más. Si el modelo
  lo dice, que sea con un prior con rango para cada una.
- **`opinion_previa`.** Con la sección, el motor agrega esta variable: lo que trae quien llega, `ninguna`, `favorable`
  o `adversa`. Solo la cadena la puede leer, porque cambia de una ronda a otra:

  ```toml
  [[estados]]
  id = "llegada"
  locales = { desiste = "p.desiste_si_adversa if opinion_previa == 'adversa' else 0.0" }
  ```

  `validar` revisa la cadena con cada opinión previa y avisa si nadie la lee: entonces las opiniones se cuentan, pero no
  cambian lo que hace nadie.
- **Las fórmulas.** F19 es la probabilidad de que cada usuario convenza a alguien. F20 lleva las opiniones de una
  cohorte a la siguiente (ver [formulas.md](formulas.md)). La ronda 0 es el modelo sin contagio.
- **Sensibilidad.** `sensibilidad = ["…"]` dice qué supuestos entran en su Morris. Por defecto, los que usan las
  expresiones de la sección y tienen rango.

## Fidelidad del generador

Además de la revisión automática de cada caso de la red (F12), se pueden declarar marginales:

```toml
[[fidelidad]]
texto = "iOS, dado celular (ancla)"
expr = "sistema == 'ios'"
dado = "dispositivo == 'movil'"
declarada = "d.sistema_movil.ios"
```

## Nombres sintéticos

```toml
[nombres.listas]
mujer = ["Camila", "Javiera"]
hombre = ["Matías", "Diego"]
otro = ["Alex", "Ariel"]
apellido = ["González", "Muñoz"]
empresa = ["Reparto Rápido SpA"]

[[nombres.casos]]     # se aplica el primero que calza; sorteos en orden, el último gana
si = "cliente == 'empresa'"
sorteos = ["e:empresa"]
plantilla = "{e}"

[[nombres.casos]]
si = "genero == 'mujer'"
sorteos = ["n:mujer", "a:apellido"]
plantilla = "{n} {a}"

[[nombres.casos]]
sorteos = ["n:otro", "a:apellido"]
plantilla = "{n} {a}"
```

Los nombres no son de personas reales. Si uno se repite, se sortea de nuevo. Con `[personas]`, el nombre tiene que
calzar con el género: separa las listas por género y elige la lista con el `si` de cada caso. Si ningún caso lee
la variable de `genero`, `validar` avisa.

## Los otros archivos de la corrida

| Archivo | Quién lo escribe | Qué guarda |
|---|---|---|
| `contexto.toml` | `statfish contexto` | Pregunta, país, público, fecha, idioma del informe, repo y su ruta relativa, commit, stack |
| `descubrimientos/inventario.json` | `statfish contexto` o `statfish inventario` | Archivos con líneas, bytes, tokens (F17) y tipo; la clase del repo y los lotes de lectura |
| `descubrimientos/candidatos.json` | `statfish candidatos` | Los lugares donde puede fallar un flujo, por lote, y cuántos quedaron fuera del tope o del flujo |
| `descubrimientos/lotes/<lote>.json` | Los agentes `explorador` | Lo que encontró cada lote, con evidencia, y su respuesta a cada candidato |
| `descubrimientos/candidatos.toml` | `statfish descubrimientos` | Qué se respondió por cada candidato y por qué |
| `descubrimientos/*.toml` | `statfish descubrimientos` y el agente | `producto`, `marca`, `objetivos`, `pantallas`, `reglas`, `entorno`, `audiencia` y `datos`, unidos y con cita; `lotes.toml` es la bitácora de lo leído |
| `descubrimientos/revision/` | `statfish revision` y los agentes `revisor` | `muestra.json`, las marcas `k*.json` y `consenso.json` |
| `descubrimientos/coherencia.toml` | El agente | Qué se hizo con cada marca: restricción, cota, dependencia o descartada |
| `recorrido.toml` | El agente | Bitácora, mapa del código, checklist de patrones, hipótesis descartadas |
| `anclas/` | `statfish anclas --copiar` o el agente | Copias de las anclas que usa la corrida |
| `elicitacion/k*.json` | El agente `elicitador` | Las K respuestas, tal cual |
| `elicitacion/combinada.json` | `statfish elicitar combinar` | La mezcla (F3) y la divergencia (F13) |
| `relatos.toml` | El agente | Una línea por usuario, con su `huella` |
| `hallazgos.toml`, `lectura.md` | El agente | Con marcadores (ver [informe.md](informe.md)) |
| `conteos.toml`, `calibracion.toml` | El agente y `statfish calibrar` | Conteos reales y parámetros posteriores |
| `render/pantallas.json` | `statfish pantallas` | Los tamaños que se renderizan, por qué se eligió cada uno, su masa y qué parte de cada perfil queda cubierta |
| `render/guion.json` | `statfish pantallas` (desde `pantallas.toml`) y el agente | Por pantalla: ruta, pasos (`click`, `llenar`, `elegir`, `esperar`, `tecla`), elementos `{id: selector}` y, en una variante, `estilo`: el CSS de un arreglo |
| `render/<pantalla>/<ancho>x<alto>.{png,json}` | `statfish-render` (Playwright) | La captura de la página completa y la medida de cada elemento: caja, si se ve, si algo lo tapa y su contraste. Un enlace partido en dos líneas trae `fragmentos`, una caja por línea |
| `comprobacion/guion.json` | El agente | Cómo comprobar cada fricción en un navegador (ver [comprobacion.md](comprobacion.md)) |
| `comprobacion/resultados.json` | `statfish-comprobar` (Playwright) | Si cada fricción ocurre, y qué vio el usuario |
| `salida/`, `informe.md`, `informe.html`, `manifiesto.json` | `statfish correr` | Lo calculado; no se edita a mano |

Lo nuevo en `salida/`, junto a `resultados.json` y los demás:

- `perfiles.csv` y `usuarios.csv`: UTF-8, coma como separador y punto decimal (ver [informe.md](informe.md)).
- `visual/<pantalla>/<ancho>x<alto>.json`: el campo de atención en p50 y el mapa de calor de cada render.
- `visual/<pantalla>/<ancho>x<alto>.png`: el mismo campo como imagen, para mirarlo (ver [informe.md](informe.md)).
  También lo escribe `statfish visual`.
