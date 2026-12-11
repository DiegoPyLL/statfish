# Comprobar que la fricción ocurre

`statfish evidencia` confirma que el código citado está en el archivo. `statfish-comprobar` va un paso más allá: abre el
producto en un navegador, hace lo que haría un usuario y mira si la fricción ocurre. No usa un LLM: sigue un guion fijo.

Por cada regla corre dos flujos, tres veces cada uno, siempre en una sesión nueva:

- **el flujo normal**, que debería llegar;
- **el mismo flujo con la condición** que lo rompería: un nombre con apóstrofo, un script bloqueado, un error 500.

| Flujo normal | Con la condición | Resultado | Qué se puede decir |
|---|---|---|---|
| Llega siempre | No llega nunca | `comprobada` | La fricción ocurre |
| Llega siempre | Llega siempre | `no_ocurre` | La hipótesis era falsa |
| No llega nunca | — | `no_comprobable` | Nada: el guion no sirve o falta simular algo |
| Cualquier mezcla | Cualquier mezcla | `inestable` | A veces pasa. No es un hecho |

Confirma que el mecanismo existe, **no con qué frecuencia**. La probabilidad de cada regla sigue saliendo de un ancla o
de un prior.

## El guion

`comprobacion/guion.json` lleva una entrada por regla:

```json
{
 "formato": 1,
 "reglas": {
  "R1": {
   "ruta": "/contacto.html",
   "simular": [{ "metodo": "POST", "url": "/api/solicitud", "estado": 201, "cuerpo": { "ok": true } }],
   "pasos": [
    { "accion": "llenar", "selector": "#nombre", "valor": "Ana Soto" },
    { "accion": "click", "selector": "#enviar" }
   ],
   "exito": { "ver": "#recibida" },
   "condicion": { "tipo": "entrada", "valores": { "#nombre": "Ana O'Ryan" } }
  },
  "R10": { "no_comprobable": "es el contraste de un botón: lo mide el render" }
 }
}
```

| Clave | Qué es |
|---|---|
| `ruta` | Dónde empieza el flujo, desde la raíz del producto |
| `pasos` | Lo que hace el usuario: `click`, `llenar`, `elegir` (en una lista), `tecla` y `esperar`. Si el elemento no se ve o está apagado, el paso falla, como le pasaría a una persona |
| `exito` | Qué ve el usuario si llegó (ver abajo) |
| `condicion` | Lo que cambia en el segundo flujo |
| `simular` | Las respuestas de los envíos y de los servicios ajenos: `url`, `metodo`, `estado`, `cuerpo` y `tipo_contenido` |
| `ventana`, `tactil` | El tamaño, `"1366x768"` si no se indica, y si es táctil |
| `plazo_ms`, `plazo_paso_ms` | Cuánto espera el resultado (4000) y cada paso (3000) |
| `no_comprobable` | El motivo, si la regla no se puede comprobar con un flujo. Reemplaza a todo lo demás |

`exito` y `salida` se escriben igual: `ver` (un selector visible), `texto` (solo, o dentro de `ver`), `ruta` (la página en
que terminó) y `abre` (una dirección que se intentó abrir, como `https://wa.me/*`). Si van varias, se exigen todas.

En una `url`, `/api/*` es una ruta del producto y `https://otro.example/*` es una dirección completa.

## Las condiciones

| `tipo` | Qué hace | Claves |
|---|---|---|
| `entrada` | Cambia lo que el usuario escribe | `valores`: `{ selector: texto }` |
| `sin_js` | Apaga el JavaScript | — |
| `bloqueado` | Corta la carga de un recurso, como un bloqueador | `url` |
| `respuesta` | Cambia la respuesta de un pedido | `url`, `estado`, `cuerpo` |
| `lenta` | Demora la respuesta de un pedido | `url`, `ms` |
| `api_ausente` | Quita una API del navegador | `api`, como `localStorage` o `navigator.clipboard` |
| `ventana` | Usa otro tamaño de pantalla | `ventana`, `tactil` |
| `camino` | Llega a lo mismo por otro lado | `ruta`, `pasos` |

**`salida`.** Con un error 500 el envío no puede terminar bien, esté bien o mal resuelto. Lo que distingue a un producto
que lo maneja es lo que muestra. Por eso la condición puede llevar `salida`: el aviso o la otra vía que debería ver el
usuario. Si aparece, ese flujo cuenta como que llegó.

```json
"condicion": { "tipo": "respuesta", "url": "/api/solicitud", "estado": 500,
               "salida": { "ver": "#aviso", "texto": "WhatsApp" } }
```

Con un `estado` de error, `salida` es obligatoria. Y tiene que ser algo que solo aparezca con la condición: si ya se ve en
el flujo normal, la regla queda `no_comprobable`.

## Nada sale de la máquina

- Solo acepta `localhost`, `file://` o una carpeta que él mismo sirve en `127.0.0.1` (`--sitio`). Cualquier otra dirección
  se rechaza antes de abrir el navegador.
- Bloquea **todo envío** (`POST`, `PUT`, …) que el guion no simule, también a `localhost`: un servidor local puede mandar
  correos o escribir en una base real. La regla queda `no_comprobable` y el motivo dice qué falta simular.
- Bloquea los pedidos a otros sitios, y Chromium corre sin resolver otros nombres. Una redirección tampoco sale.
- Los `GET` a tu servidor local sí pasan. Si alguno tiene efectos, simúlalo.

## Qué hace el motor con esto

`comprobacion/resultados.json` guarda, por regla, el estado, cuántas veces llegó cada flujo y qué vio el usuario al
fallar. No lleva horas ni duraciones. Con él:

- **`validar` rechaza** una regla `no_ocurre` que todavía haga perder usuarios. También avisa las fricciones sin
  comprobar, las inestables y un guion que cambió después de comprobar.
- **El informe** suma la columna «¿Ocurre?» a la tabla de reglas.
- **Cada borrador de issue** cierra con «Cómo reproducirlo» y «Listo cuando», escritos desde el guion.

La carpeta es opcional. Sin ella, el informe y los borradores quedan como siempre.
