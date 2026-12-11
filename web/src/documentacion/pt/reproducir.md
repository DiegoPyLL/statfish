# Reproducir y comparar

## Reproducir una corrida

```bash
statfish reproducir statfish/2026-12-03-agendar
```

Recalcula todo en una carpeta temporal, con la misma semilla, y compara cada salida con la guardada. No usa la red ni un modelo de lenguaje. Termina con una de estas respuestas:

| Respuesta | Qué significa |
|---|---|
| `reproducible: los mismos bytes` | Las salidas son idénticas |
| `reproducible: los mismos bytes (en las imágenes, los mismos píxeles)` | Lo mismo, con render. De un PNG se comparan los píxeles, porque su compresión depende del sistema |
| `NO reproducible: hay salidas distintas` | Algo cambió. La lista de arriba dice qué archivo |

Si no es reproducible, mira primero si la salida nombra entradas que cambiaron. Si editaste `modelo.toml`, las salidas viejas ya no corresponden y basta con `statfish correr`. Si ninguna entrada cambió, compara las versiones del motor que muestra la primera línea.

La orden sale con código 1 cuando hay diferencias, así que sirve en integración continua.

## Revisar la evidencia después de cambiar el código

La misma orden vuelve a buscar cada cita en tu commit actual:

| Estado | Qué significa | Qué hacer |
|---|---|---|
| `vigente` | El extracto sigue en esa línea | Nada |
| `desplazada` | El extracto se movió | Usar la cita nueva que sugiere |
| `vencida` | El extracto ya no está | Revisar: quizás alguien arregló la fricción |

Las citas de un repositorio relacionado se buscan en ese repositorio. Una cita vigente cuyo extracto es solo un comentario sale marcada aparte: el código no la contradice, pero tampoco la prueba.

Si vence la evidencia de un hallazgo, el motor lo avisa. Con `/statfish:reproducir`, Claude Code lee además el código actual y te dice si la fricción sigue. El hallazgo pasa a `resuelto` solo si lo confirmas.

## Comparar dos corridas

Sirve para ver qué cambió después de un arreglo, o entre dos versiones de tu producto:

```bash
statfish comparar statfish/2026-12-03-agendar statfish/2026-12-03-agendar-semilla-7
```

```text
| Métrica | 2026-12-03-agendar | 2026-12-03-agendar-semilla-7 | Diferencia (pp) |
|---|---|---|---|
| perdida | 21,48 % | 21,61 % | 0,13 |
| solicitudes | 50,46 % | 50,33 % | −0,14 |
| whatsapp | 12,82 % | 12,88 % | 0,06 |

JSD de los desenlaces: 0,0000 · de los perfiles: 0,0000 (umbral 0,05)
Tres fricciones principales: R4, R3, R1 → R4, R3, R1
```

Las columnas llevan el nombre de cada carpeta. En este ejemplo el modelo es el mismo y solo cambia la semilla: las diferencias son ruido del sorteo. Un cambio real las supera con claridad, o mueve el orden de las fricciones.

## Cambiar la semilla

```bash
statfish correr statfish/2026-12-03-agendar --semilla 7
```

Sobrescribe las salidas de esa corrida. Para conservar las dos, copia antes la carpeta.
