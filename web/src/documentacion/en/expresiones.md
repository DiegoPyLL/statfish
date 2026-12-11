# Expressions and templates

The conditions, probabilities and values in `modelo.toml` are expressions: a safe subset of Python. The engine validates each one over `ast` before compiling it, so an expression that steps outside the list is a `validar` error, not an execution.

## What is allowed

| Element | Example |
|---|---|
| Attributes of the user | `canal`, `js_off` |
| Arguments and locals of the state | `intento`, `q` |
| Parameters | `p.movil_si_redes` |
| Value of a distribution | `d.sistema_movil.ios` |
| P(finds) of an element, with rendering (F16) | `v.portada.cta_agendar` |
| Numbers, strings and `True`/`False` | `0.01`, `'redes'` |
| Comparisons | `==`, `!=`, `<`, `<=`, `>`, `>=` |
| Membership | `in`, `not in`, with literal tuples or lists: `sistema in ('ios', 'ipados')` |
| Logic | `and`, `or`, `not` |
| Arithmetic | `+`, `-`, `*`, `/` and the sign `-x` |
| Conditional | `x if c else y` |
| Functions | `min(a, b, …)` and `max(a, b, …)` |

Nothing else is allowed: no calls to other functions, no subscripts, no `**`, no comprehensions, no f-strings, no lambdas, no attributes outside `p.`, `d.` and `v.`. Names that start with `_` are not allowed either. `p`, `d`, `v`, `min`, `max`, `True`, `False` and `None` cannot be ids of variables, arguments or locals.

**`v.<pantalla>.<elemento>`** is the probability that the user finds that element of the script in their window: the rendered size of their device and their breakpoint class closest to their `pantalla`. `validar` checks that the screen and the element exist in `render/`. It is recomputed with the `visual_*` parameters of each draw, so the uncertainty includes it. The screen can be a variant of the script, the same route with the CSS of a fix (`v.inicio_r4.cta_premium`): that way a visual hypothesis reads its own rendering.

## What each expression can use

| Where | Available names |
|---|---|
| Cases of a variable (`si`, `valor`, `prob`, `dist`) | The variables declared **before**, plus `p.` and `d.` |
| `transformar` | `x`, the drawn value, plus the above |
| States (`si`, `prob`, `con`, `locales`) | All the variables, the state’s `args` and its `locales` (in order), and `v.` if there is rendering |
| Profiles, factors, constraints, surfaces (`usuario`) | All the variables |
| `[[coherencia]]` (`expr`, `dado`) | Only the user’s variables: no `p.`, `d.` or `v.` |
| Metrics | The ids of the outcomes |
| `fidelidad.declarada` | Only `p.`, `d.` and numbers |
| `aplica_si` of a pattern | `rasgos`, `formularios`, `paginas`, `origin_trial`, `idioma` and `pais` |

Variables with `relato = true` cannot be used in the chain. With a `pantalla` dimension in `[personas]`, the engine adds `ancho` and `alto` (numbers, in CSS px), which are used like any variable: `ancho < 768`. `v.` only works in the chain: in the network, the metrics or the profiles it is an error.

**Sums and order.** The arithmetic is Python’s, from left to right: `1 - a - b` is `(1 - a) - b`. If a probability is written differently, for example `1 - (a + b)`, the result can change in the last digit. To reproduce an earlier model, copy the expressions as they are.

## Text templates

`accion`, `arco`, `regla`, `nombre` and `superficies` are templates: fixed text with expressions between braces.

```toml
accion = "arrives at {'/' if destino == 'home' else ruta_servicio}"
nombre = "Sent by email{' (2nd attempt)' if intento == 2 else ''}"
regla = "{causa}"
```

- `{{` and `}}` write a literal brace.
- A `regla` template that yields empty text is the same as having no rule.

## Common errors

- **`uses “x”, which is not a variable defined earlier`:** move the variable being used further up.
- **`the branches add up to 0.999…`:** some branch is missing or a probability is badly composed. Complementary branches are written as `1 - q` and `q`, not with rounded values.
- **`probabilities fall outside [0, 1]` with drawn parameters:** an expression of the type `1 - a - b` can turn negative at the extremes. Use `max(1 - a - b, 0)` only if the case justifies it: it changes the model.
