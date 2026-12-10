# Perfil: la base, la coherencia y la evidencia visual

Responde al issue #2, «Cada perfil debe estar acompañado de un tamaño de pantalla», y al flujo completo que salió de
discutirlo. Antes, un perfil era solo `id`, `nombre`, `si` y un `texto` opcional: un predicado que cortaba la red. No
decía en qué aparato ni en qué pantalla estaba ese usuario, y la cadena de uso nunca lo leía.

El formato exacto está en `plugins/statfish/referencias/formato-modelo.md`, y las fórmulas, en `formulas.md`. Este
documento explica qué se decidió y por qué.

## Decisiones (2026-12-03)

1. **La pantalla es de cada usuario.** `pantalla` es una variable de la red y se sortea por usuario. La ficha del perfil
   muestra la más común, pero se simulan todas.
2. **La evidencia visual sale del render.** Playwright abre cada pantalla a varios tamaños y el motor calcula un campo
   de probabilidad (F16), como pide el issue #1.
3. **Se investiga el código y todo lo relacionado:** estilos, configuración, dependencias, contenido, el esquema de
   datos y el producto renderizado.
4. **Dos planillas:** `perfiles.csv` (un perfil por fila) y `usuarios.csv` (un usuario sintético por fila).
5. **El desenlace se lee contra el objetivo de cada usuario,** en cuatro categorías: `logra`, `otra_ruta`,
   `otro_objetivo` y `omite`.
6. **Las personas tienen que ser coherentes.** Una persona de bajos recursos no puede salir con el objetivo de una de
   altos recursos.
7. **Volutus sigue siendo el caso de regresión:** sin `[personas]`, sus cifras y su informe no cambian.

## El principio

El agente declara **quién** es el perfil y el motor calcula **cómo** es. Ninguna característica de la ficha se escribe a
mano: sale de la red, igual que P(perfil).

## La base: nueve dimensiones

`[personas]` dice qué variable de la red cumple cada dimensión:

| Dimensión | Ejemplo de valores | Fuente sugerida para su distribución |
|---|---|---|
| `genero` | mujer, hombre, otro | INE; es de relato, salvo un efecto declarado con fuente |
| `edad` | 18-29, 30-44, … | INE |
| `nivel_socioeconomico` | ABC1, C2, C3, D, E | GSE de AIM o quintiles de CASEN |
| `nivel_tecnologico` | bajo, medio, alto | Habilidades digitales por edad; si no, elicitación |
| `ubicacion` | zonas o regiones | INE, condicionada al NSE |
| `objetivo` | los de `descubrimientos/objetivos.toml` | Elicitación, condicionada al NSE |
| `necesidad` | por qué viene | Elicitación, condicionada al objetivo |
| `dispositivo` | escritorio, movil, tablet | StatCounter por plataforma |
| `pantalla` | `ANCHOxALTO` en px CSS, como `360x800` | StatCounter por resolución, condicionada al dispositivo |

- **`ancho` y `alto`** los deriva el motor desde `pantalla`, así que la cadena puede usar `ancho < 768`.
- **`extras`** suma otras variables a las planillas, por ejemplo si quien escribe es una persona o una empresa.
- **El nivel tecnológico baja los valores.** Un nivel bajo multiplica la probabilidad de encontrar y de resolver por un
  factor que es un parámetro con rango (`p.mult_tec_bajo`), así que entra en la incertidumbre y en Morris.
- **Cada perfil lleva `texto`:** quién es y a qué viene, en una frase.
- **Sin `[personas]`,** el modelo corre como antes y `validar` solo avisa.

## La ficha

La ficha es la **moda secuencial**: en el orden de la red, el valor más común de cada dimensión entre quienes ya tienen
los valores elegidos antes. Así siempre describe a una persona que existe en la población. La moda de cada dimensión
por separado no sirve, porque puede juntar el NSE más común de un subgrupo con el objetivo más común de otro.

Con nueve dimensiones, la combinación completa más común suele pesar 1 o 2 %. Por eso la ficha va con la parte del
perfil que tiene exactamente esa combinación, las cinco combinaciones más comunes y las marginales.

La ficha describe y no decide nada: la cadena lee la pantalla de cada usuario, nunca la del perfil.

## La coherencia, en cuatro capas

El problema aparece cuando `objetivo` se sortea sin mirar `nivel_socioeconomico`: las combinaciones salen con la
frecuencia del producto de las marginales. Se resuelve en cuatro capas, de la más fuerte a la más blanda.

| Capa | Qué hace | Quién la revisa |
|---|---|---|
| 1. Dependencias | `[personas.depende]` declara de qué depende cada dimensión, por ejemplo `objetivo = ["nivel_socioeconomico", "edad"]` | `validar`: si los casos de `objetivo` no leen el NSE, es un error |
| 2. Restricciones | Lo imposible queda en P = 0, como el plan empresa sin RUT de empresa | `validar` con la red en p50, aplanada y sorteada; `correr` sobre todos los usuarios con traza |
| 3. Cotas | `[[coherencia]]` acota lo improbable, como P(plan premium \| NSE D o E) ≤ 6 %. Hay violación si la muestra pasa la cota por más de 3σ (F18). | `validar` con 1.500 usuarios; `correr` sobre la población grande |
| 4. Revisores | Tres agentes `statfish:revisor`, con contexto limpio, marcan las combinaciones sin sentido de una muestra de personas. Solo cuenta lo que marcan al menos dos. | El agente convierte cada marca en una restricción, una cota o una dependencia, y lo anota en `descubrimientos/coherencia.toml` |

Los revisores no cambian números. En `usuarios.csv`, la columna `coherencia` dice si un usuario cae en el conjunto
improbable de alguna cota, y el HTML marca a los usuarios de cobertura como raros a propósito.

## Las características: exploradores y descubrimientos

Lo que el código distingue del entorno del usuario se descubre en las etapas 0 a 2:

1. `statfish contexto` mide el repo (líneas, bytes y tokens ≈ bytes/3,5, F17) y lo reparte en lotes de a lo más 50.000
   tokens.
2. Un agente `statfish:explorador` por lote, en paralelo, lee solo su lote y devuelve JSON con evidencia.
3. `statfish descubrimientos` une los lotes en `descubrimientos/*.toml`: producto, marca, objetivos (con sus
   requisitos), pantallas (con sus elementos y selectores), reglas, entorno (breakpoints y `@media`), audiencia y
   datos.

| Dónde | Qué busca |
|---|---|
| Estilos | Breakpoints, `@media`, clases responsive, tamaños fijos en px, contraste |
| Componentes y plantillas | Lo que se oculta, se colapsa o cambia de orden según el entorno |
| Configuración | Meta viewport, idiomas, flags, manifiesto |
| Dependencias | Librerías de interfaz, antibot, analítica que bloquea |
| Contenido | Precios, textos para un público, peso de imágenes y fuentes |
| El esquema de datos | Lo que el producto guarda de cada cliente |

Una característica entra al modelo como variable. Si hay una cita `archivo:línea` donde el producto cambia, puede tocar
el flujo. Si no, lleva `relato = true` y solo describe.

## La evidencia visual

### El render

`statfish pantallas` elige los tamaños: agrupa la población por dispositivo y clase de breakpoint, y toma tamaños hasta
cubrir al menos el 90 % de la masa, más el más chico de cada dispositivo. Escribe `render/pantallas.json` y, desde
`pantallas.toml`, el guion `render/guion.json`: por pantalla, su ruta, sus pasos y sus elementos `{id: selector}`.

`statfish-render` abre cada pantalla a cada tamaño con Playwright, con las animaciones detenidas, las fuentes cargadas,
idioma y zona horaria fijos, y `isMobile` y `hasTouch` en los táctiles. Por cada pantalla y tamaño guarda:

- `render/<pantalla>/<ancho>x<alto>.png`, la captura de la página completa;
- `render/<pantalla>/<ancho>x<alto>.json`, con la caja, el texto, si se ve, si algo lo tapa (`elementFromPoint`) y el
  contraste WCAG de cada elemento interactivo y de cada elemento del guion. Un enlace que se parte en dos líneas trae
  una caja por línea: su caja envolvente incluye el texto de al lado, y su centro puede caer ahí y hacerlo parecer
  tapado. Lo mostró el render real del demo: en el celular, «Escríbenos por WhatsApp» salía tapado sin estarlo.

**Un arreglo visual se mide, no se supone.** Una variante del guion es la misma ruta con un `estilo`, el CSS del
arreglo, que el render agrega antes de medir. En el demo, `inicio_r3` saca el botón de agendar del menú en el celular
e `inicio_r4` da buen contraste a los botones de los planes; las hipótesis de R3 y R4 leen esas variantes.

El motor no corre Playwright: solo lee esos JSON, así que `reproducir` sigue sin red y sin Node. El render necesita el
producto abierto en el mismo commit que la evidencia: un servidor local, un preview o la carpeta de un sitio estático
(`file://`). El skill pide confirmación antes de instalar Playwright y antes de levantar un servidor.

### El campo de probabilidad (F16)

Para cada elemento interactivo de una pantalla vista en una ventana de W × H px:

- **Saliencia:** (área/(W·H))^γ por un factor de contraste, que llega a 1 con contraste 7:1.
- **Profundidad:** r^(máx(0, y − H)/H). Cada pantalla de scroll deja una fracción r de la atención.
- **Posición:** 1 − β·x/W, el sesgo de la mirada hacia la izquierda.

La atención a es el producto de los tres, y 0 si el elemento no se ve o algo lo tapa. La primera mirada es la elección
de Luce, s = a/Σa. P(encuentra) = s/(1 − ρ(1 − s)): si la mirada cae en otro elemento, el usuario sigue buscando con
probabilidad ρ.

r, β, γ y ρ son los parámetros `visual_retencion`, `visual_izquierda`, `visual_area` y `visual_persistencia`, con p10 a
p90. El motor recalcula F16 en cada sorteo, así que la incertidumbre y Morris los incluyen.

A la cadena llega como `v.<pantalla>.<elemento>`, medido en la ventana de cada usuario: el tamaño renderizado de su
mismo dispositivo y su misma clase de breakpoint más cercano a su pantalla.

```toml
[estados.locales]
q = "min(1, v.inicio.cta_portada * tec)"
```

El mapa de calor reparte la primera mirada de cada elemento en celdas de 16 px y queda en
`salida/visual/<pantalla>/<ancho>x<alto>.json`. El HTML lo pinta en un canvas sobre la captura, con un recuadro
enfocable por cada elemento del guion.

### Las imágenes

Para mirar el campo y juzgar si sirve, el motor deja también `salida/visual/<pantalla>/<ancho>x<alto>.png`: la captura
con la primera mirada encima, una etiqueta con P(encuentra) en cada elemento del guion, una línea por cada pantalla de
scroll y, abajo, lo que no compite. Las escribe en Python, sin dependencias, y el manifiesto guarda la huella de sus
píxeles, que no depende de zlib. Con ellas se ve de un vistazo lo que una tabla esconde: en el demo, que a 1366x768 el
botón principal queda bajo el pliegue, y que los botones grises de los planes casi no aparecen.

## Objetivos

`[cadena.cumple]` dice qué objetivo cumple cada desenlace y por qué ruta. Cada usuario se clasifica según su propio
objetivo:

| Categoría | Cuándo |
|---|---|
| `logra` | Cumple su objetivo por la ruta prevista |
| `otra_ruta` | Cumple su objetivo por otra ruta, por ejemplo WhatsApp en vez del formulario |
| `otro_objetivo` | Termina cumpliendo un objetivo que no es el suyo |
| `omite` | No cumple ninguno |

Las cuatro categorías se calculan en total y por perfil, con su intervalo, y también por objetivo y en cada hipótesis.

## Las salidas

| Archivo | Qué tiene |
|---|---|
| `salida/perfiles.csv` | Una fila por perfil: P(perfil) con su intervalo, la ficha con el peso de cada valor, las métricas, las cuatro categorías con su intervalo y la regla que más pesa |
| `salida/usuarios.csv` | Una fila por usuario con traza: tipo y peso p/q, nombre sintético, dimensiones, ventana, lo esperado, el desenlace sorteado y su categoría, y la coherencia |
| `informe.html` | Cifras clave, lectura, objetivos, perfiles con su ficha, dónde se mira, hallazgos, reglas, hipótesis, sensibilidad, coherencia, usuarios, lo que se leyó del código, y cobertura y evidencia |

Todo entra en el manifiesto y `reproducir` lo compara byte a byte.

## Estado

| Pieza | Estado |
|---|---|
| Inventario, exploradores y descubrimientos | Hecho |
| `[personas]`, dependencias, `ancho` y `alto`, ficha | Hecho |
| Restricciones, cotas (F18) y revisores | Hecho |
| `[cadena.cumple]` y las cuatro categorías | Hecho |
| Planillas e `informe.html` | Hecho |
| `statfish pantallas`, `statfish-render`, F16, `v.`, mapas de calor e imágenes | Hecho |
| Demo (`ejemplos/demo/`, borrado en `4879587`; hoy, `banco/corrida/`) | Renderizado con Playwright en cinco tamaños, más las variantes de R3 y R4; la cadena usa `v.` |

## Puntos abiertos

1. **La ventana no es la pantalla.** StatCounter mide la pantalla, pero el navegador muestra menos, porque sus barras y
   las del sistema ocupan alto. Hoy se renderiza la `pantalla` tal cual. Restar las barras con un parámetro por
   dispositivo queda pendiente.
2. **Las anclas de F16.** r y β pueden anclarse en estudios de scroll y de mirada; hoy son priors.
3. **La evidencia `captura`.** Una cita a una caja de una captura (`{ captura, selector, caja }`), para que un hallazgo
   pueda citar el render como cita el código. No está implementada.
4. **Contrastar F16 con datos reales.** Las imágenes permiten juzgarlo a ojo; la prueba de verdad es comparar
   P(encuentra) con un mapa de calor o un test de clics del sitio real y calibrar ρ, el supuesto que más mueve la
   pérdida del demo.
