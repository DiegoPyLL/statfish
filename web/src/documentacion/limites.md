# Privacidad y límites

## Qué pasa con tu código

- **Lo lee Claude Code,** igual que en cualquier otra tarea de tu sesión, con las condiciones de tu cuenta.
- **El motor corre en tu máquina,** en Python y sin red. No envía telemetría.
- **El render abre la dirección que le indicas** con un navegador local. Si apuntas a un servidor público, ese servidor verá las visitas.
- **La comprobación no sale de tu máquina.** Solo acepta direcciones locales y bloquea los envíos que el guion no simula, para no mandar formularios reales.
- **Puede consultar fuentes públicas,** como StatCounter o el INE, cuando falta una cifra. Guarda una copia en la corrida.

## Qué escribe y qué no

- Escribe solo en la carpeta de la corrida, `statfish/<fecha>-<nombre>/`. No toca el código de tu producto.
- No crea issues, commits ni pull requests sin que lo confirmes. Tampoco instala Playwright ni levanta un servidor sin preguntar.
- La corrida guarda extractos de tu código y, con render, capturas de tu producto. Tenlo presente antes de compartirla.

## Datos personales

Las personas simuladas son inventadas, y sus nombres salen de una lista. Statfish no necesita datos de tus usuarios, y la calibración acepta solo conteos agregados.

## Lo que Statfish no hace

- **No pronostica.** Sin datos, los niveles absolutos dependen de supuestos. Sirve para ordenar fricciones y comparar arreglos.
- **El boca a boca es un modelo simple.** Con `[contagio]`, cada persona puede contar su experiencia a quienes llegan después, y el informe dice cuánto cambia eso. No simula conversaciones ni redes reales, y cuánto se cuenta y cuánto convence son supuestos con rango.
- **Ejecuta tu producto solo si se lo permites.** El render abre pantallas y la comprobación repite los flujos de un guion. Un error que solo aparece en otras condiciones puede quedar fuera.
- **No reemplaza hablar con personas.** Te dice dónde mirar primero.
- **No lo encuentra todo.** La lectura del código la hace un modelo de lenguaje y puede pasar por alto una regla. Una búsqueda con reglas fijas le marca dónde mirar, pero tampoco llega a todo. Lo que sí informa trae su cita, para que lo compruebes.
