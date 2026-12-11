# Check that the friction happens

`statfish evidencia` confirms that the cited code is in the file. `statfish-comprobar` goes one step further: it opens the product in a browser, does what a user would do and looks at whether the friction happens. It uses no LLM: it follows a fixed script.

For each rule it runs two flows, three times each, always in a new session:

- **the normal flow**, which should get there;
- **the same flow with the condition** that would break it: a name with an apostrophe, a blocked script, a 500 error.

| Normal flow | With the condition | Result | What can be said |
|---|---|---|---|
| Always gets there | Never gets there | `comprobada` | The friction happens |
| Always gets there | Always gets there | `no_ocurre` | The hypothesis was false |
| Never gets there | — | `no_comprobable` | Nothing: the script does not work or something is missing from the simulation |
| Any mix | Any mix | `inestable` | Sometimes it happens. It is not a fact |

It confirms that the mechanism exists, **not how often**. The probability of each rule still comes from an anchor or a prior.

## The script

`comprobacion/guion.json` has one entry per rule:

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
  "R10": { "no_comprobable": "it is the contrast of a button: the renderer measures it" }
 }
}
```

| Key | What it is |
|---|---|
| `ruta` | Where the flow starts, from the root of the product |
| `pasos` | What the user does: `click`, `llenar`, `elegir` (in a list), `tecla` and `esperar`. If the element is not visible or is disabled, the step fails, as it would for a person |
| `exito` | What the user sees if they got there (see below) |
| `condicion` | What changes in the second flow |
| `simular` | The responses of the submissions and of third-party services: `url`, `metodo`, `estado`, `cuerpo` and `tipo_contenido` |
| `ventana`, `tactil` | The size, `"1366x768"` if not given, and whether it is touch |
| `plazo_ms`, `plazo_paso_ms` | How long it waits for the result (4000) and for each step (3000) |
| `no_comprobable` | The reason, if the rule cannot be checked with a flow. It replaces everything else |

`exito` and `salida` are written the same way: `ver` (a visible selector), `texto` (alone, or inside `ver`), `ruta` (the page it ended on) and `abre` (an address it tried to open, such as `https://wa.me/*`). If there are several, all of them are required.

In a `url`, `/api/*` is a route of the product and `https://otro.example/*` is a full address.

## The conditions

| `tipo` | What it does | Keys |
|---|---|---|
| `entrada` | Changes what the user types | `valores`: `{ selector: texto }` |
| `sin_js` | Turns JavaScript off | — |
| `bloqueado` | Cuts the loading of a resource, like a blocker | `url` |
| `respuesta` | Changes the response of a request | `url`, `estado`, `cuerpo` |
| `lenta` | Delays the response of a request | `url`, `ms` |
| `api_ausente` | Removes a browser API | `api`, such as `localStorage` or `navigator.clipboard` |
| `ventana` | Uses another screen size | `ventana`, `tactil` |
| `camino` | Reaches the same thing another way | `ruta`, `pasos` |

**`salida`.** With a 500 error the submission cannot end well, whether it is handled well or badly. What sets apart a product that handles it is what it shows. That is why the condition can carry `salida`: the notice or the alternative the user should see. If it appears, that flow counts as having got there.

```json
"condicion": { "tipo": "respuesta", "url": "/api/solicitud", "estado": 500,
               "salida": { "ver": "#aviso", "texto": "WhatsApp" } }
```

With an error `estado`, `salida` is required. And it has to be something that only appears with the condition: if it is already visible in the normal flow, the rule stays `no_comprobable`.

## Nothing leaves the machine

- It only accepts `localhost`, `file://` or a folder it serves itself on `127.0.0.1` (`--sitio`). Any other address is rejected before the browser opens.
- It blocks **every submission** (`POST`, `PUT`, …) that the script does not simulate, including to `localhost`: a local server can send emails or write to a real database. The rule stays `no_comprobable` and the reason says what is missing from the simulation.
- It blocks requests to other sites, and Chromium runs without resolving other names. A redirect does not get out either.
- `GET` requests to your local server do go through. If one has side effects, simulate it.

## What the engine does with this

`comprobacion/resultados.json` keeps, per rule, the status, how many times each flow got there and what the user saw when it failed. It has no times or durations. With it:

- **`validar` rejects** a `no_ocurre` rule that still makes users get lost. It also warns about unchecked frictions, unstable ones and a script that changed after the check.
- **The report** adds the column “Does it happen?” to the table of rules.
- **Each issue draft** ends with “How to reproduce it” and “Done when”, written from the script.

The folder is optional. Without it, the report and the drafts stay as always.
