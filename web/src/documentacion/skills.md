# Skills y agentes

Los skills son las órdenes que escribes en Claude Code. Los agentes los lanza el skill por su cuenta: no necesitas llamarlos.

## `/statfish:simular`

```claude
/statfish:simular "¿Quién no logra agendar, en qué paso y por qué?"
```

La corrida completa, de la pregunta al informe. Es el único skill que Claude Code también puede usar por iniciativa propia, cuando le pides simular usuarios o estimar qué cambia con un arreglo.

## `/statfish:reproducir`

```claude
/statfish:reproducir statfish/2026-12-03-agendar
```

Recalcula una corrida, compara cada salida byte a byte y revisa si las citas siguen vigentes en tu código actual. Sin argumento usa la corrida más reciente. Ver [Reproducir y comparar](reproducir.md).

## `/statfish:calibrar`

```claude
/statfish:calibrar statfish/2026-12-03-agendar conteos.toml
```

Corrige los supuestos con conteos reales, sin datos personales. Ver [Calibrar con datos reales](calibrar.md).

## `/statfish:patron`

```claude
/statfish:patron statfish/2026-12-03-agendar H-R1
```

Convierte un hallazgo confirmado en una entrada del catálogo compartido, para que la próxima corrida lo busque en otros productos. Necesita un clon del repositorio del plugin. Ver [Ampliar Statfish](ampliar.md).

## Los agentes

Cada uno trabaja con su propio contexto, sin ver las respuestas de los demás.

| Agente | Cuántos | Qué hace | Qué puede usar |
|---|---|---|---|
| `statfish:explorador` | Uno por lote de archivos | Lee su lote y devuelve lo que encontró, con `archivo:línea` | Leer y buscar archivos |
| `statfish:elicitador` | Cinco | Propone el rango de cada supuesto que no tiene una fuente pública | Nada: responde con lo que recibe |
| `statfish:revisor` | Tres | Marca las personas que no tienen sentido. Cuenta lo que marcan al menos dos | Leer la muestra |

Ninguno cambia cifras ni escribe en tu código.
