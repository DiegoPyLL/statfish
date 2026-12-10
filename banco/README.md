# Banco de medición

Un sitio ficticio, Taller Brisa, en dos versiones: `roto/` tiene 10 defectos plantados y `limpio/` es el mismo sitio sin ellos. Sirve para saber si un cambio en Statfish mejora o empeora, sin depender del repositorio de un cliente.

| Archivo | Qué es |
|---|---|
| `roto/`, `limpio/` | El sitio. Las dos versiones tienen 3 trampas: parecen una fricción y no lo son |
| `clave.toml` | Cada defecto y cada trampa, con su `archivo:línea` en `roto/` |
| `puntuar.py` | Recall y precisión de una corrida contra la clave, sin LLM |
| `corrida/` | El caso de regresión: una corrida completa sobre `roto/`, con sus salidas |

## Medir una versión de Statfish

1. Copia `roto/` a una carpeta aparte, **sin `clave.toml` ni `corrida/`**: si quien lee el código ve la clave, la medida no vale.
2. Corre ahí `/statfish:simular "¿Quién no logra agendar o contratar un plan, en qué paso y por qué?"`.
3. Puntúa el resultado:

```bash
python3 banco/puntuar.py <corrida>
python3 banco/puntuar.py <corrida> --candidatos
```

Cada defecto mueve el recall 10 puntos, así que una corrida sola dice poco. Para comparar dos versiones, corre cada una varias veces.

## El caso de regresión

```bash
python3 plugins/statfish/bin/statfish reproducir banco/corrida
```

Debe terminar en «los mismos bytes». `banco/corrida` se escribió **conociendo la clave**: prueba que el motor calcula siempre lo mismo, pero no mide el recall de Statfish. Sus probabilidades son ilustrativas.

## Comprobar los defectos en un navegador

Con Node y Playwright (ver [Render de pantallas](../web/src/documentacion/render.md)):

```bash
plugins/statfish/bin/statfish-comprobar banco/corrida --sitio banco/roto --salida /tmp/roto.json
plugins/statfish/bin/statfish-comprobar banco/corrida --sitio banco/limpio --salida /tmp/limpio.json
```

En `roto/` debe confirmar los 9 defectos que se pueden comprobar con un flujo. En `limpio/`, ninguno. El décimo es el contraste de un botón y lo mide el render.
