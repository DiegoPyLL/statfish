# Privacidad y límites

## Qué pasa con tu código

- **Lo lee Claude Code,** igual que en cualquier otra tarea de tu sesión, con las condiciones de tu cuenta.
- **El motor corre en tu máquina,** en Python y sin red. No envía telemetría.
- **El render abre la dirección que le indicas** con un navegador local. Si apuntas a un servidor público, ese servidor verá las visitas.
- **Puede consultar fuentes públicas,** como StatCounter o el INE, cuando falta una cifra. Guarda una copia en la corrida.

## Qué escribe y qué no

- Escribe solo en la carpeta de la corrida, `statfish/<fecha>-<nombre>/`. No toca el código de tu producto.
- No crea issues, commits ni pull requests sin que lo confirmes. Tampoco instala Playwright ni levanta un servidor sin preguntar.
- La corrida guarda extractos de tu código y, con render, capturas de tu producto. Tenlo presente antes de compartirla.

## Datos personales

Las personas simuladas son inventadas, y sus nombres salen de una lista. Statfish no necesita datos de tus usuarios, y la calibración acepta solo conteos agregados.

## Lo que Statfish no hace

- **No pronostica.** Sin datos, los niveles absolutos dependen de supuestos. Sirve para ordenar fricciones y comparar arreglos.
- **No simula interacción entre usuarios,** como opiniones, recomendaciones o contagio.
- **No ejecuta tu producto** más allá de abrir las pantallas del render. Un error que solo aparece en ejecución puede quedar fuera.
- **No reemplaza hablar con personas.** Te dice dónde mirar primero.
- **No lo encuentra todo.** La lectura del código la hace un modelo de lenguaje y puede pasar por alto una regla. Todo lo que sí informa trae su cita, para que lo compruebes.
