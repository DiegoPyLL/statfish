# Tu primera corrida

## Antes de empezar

- Abre Claude Code en la raíz del repositorio de tu producto.
- **Deja tus cambios en un commit.** La evidencia queda atada a un commit, y con cambios sueltos las citas pueden dejar de calzar.
- Piensa en un solo flujo. Una pregunta acotada da un modelo más chico y un informe más claro.

## Haz la pregunta

```claude
/statfish:simular "¿Quién no logra contactar, en qué paso y por qué?"
```

Una buena pregunta nombra lo que la persona intenta lograr. Otras que funcionan:

- «¿Quién no termina el registro y en qué campo se va?»
- «¿Quién abandona el pago desde el celular?»
- «¿Quién busca el plan anual y termina en el mensual?»

También puedes pedirlo con tus palabras. Claude Code usa el skill cuando le pides simular usuarios o buscar las fricciones de un flujo.

El informe sale en el idioma de tu pregunta: español, inglés, portugués, francés, alemán, chino o japonés. Con otro idioma, sale en inglés.

## Lo que te va a preguntar

- **El país y el público,** si el código no los deja claros. De ahí salen las cifras públicas que se usan, como el reparto entre celular y escritorio.
- **Permiso para escribir** en la carpeta `statfish/` de tu repositorio. Es el único lugar donde escribe, y sin ese permiso la corrida no puede avanzar. Si lo das con `--allowedTools`, usa la ruta absoluta, como explica [La corrida no puede escribir sus archivos](problemas.md#la-corrida-no-puede-escribir-sus-archivos).
- **Si quieres el render,** la dirección donde corre tu producto y tu autorización para instalar Playwright si falta. Puedes decir que no: la corrida sigue, con supuestos en lugar de medidas.

## Cuánto tarda y cuánto cuesta

El gasto está en leer el código, no en la cantidad de personas. El motor calcula la población en tu máquina sin gastar tokens: por defecto son 250.000 personas, y la corrida de ejemplo tarda menos de medio minuto.

Ese número se puede cambiar. Pide otra cantidad al simular, o edita `poblacion` en la sección `[corrida]` del modelo de la corrida y vuelve a correr `statfish correr`. Más personas dan cifras más estables y tardan más. El detalle está en [Formato del modelo](formato-modelo.md).

El análisis de viabilidad del proyecto estima unos US$ 2,8 con Claude Sonnet 5.5 para un repositorio mediano, y unos US$ 5,6 con Claude Opus 5.5. Son estimaciones, no mediciones, y un repositorio más grande cuesta más.

## Lo que recibes

Al terminar, Claude Code resume la respuesta y te deja las rutas de los archivos. Empieza por `informe.html`, que se abre en cualquier navegador:

```text
statfish/2026-12-03-agendar/
├── informe.html          el informe, para leer
├── informe.md            el mismo, en Markdown
├── salida/perfiles.csv   un perfil por fila
├── salida/usuarios.csv   una persona por fila
└── manifiesto.json       la huella de cada archivo
```

Sigue con [Leer el informe](leer-informe.md).
