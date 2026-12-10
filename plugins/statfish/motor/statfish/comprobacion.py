"""Comprobación: lo que `bin/statfish-comprobar` vio al correr cada fricción en el navegador, leído por el motor.

`statfish evidencia` dice que el extracto está en el archivo; esto dice que la fricción ocurre. Por cada regla,
`comprobacion/guion.json` trae un flujo con acciones de usuario y una condición, y el comprobador corre el flujo normal
y el flujo con la condición, varias veces cada uno. El resultado queda en `comprobacion/resultados.json`:

| Estado | Cuándo |
|---|---|
| `comprobada` | El flujo normal llega siempre y con la condición no llega nunca |
| `no_ocurre` | Los dos llegan siempre |
| `no_comprobable` | El flujo normal no llega nunca, o la regla no se puede comprobar así |
| `inestable` | Cualquier mezcla |

Confirma que el mecanismo existe, no su frecuencia: las probabilidades siguen saliendo de anclas y priors. El motor no
abre el navegador; solo lee los dos archivos.
"""
import hashlib
import json
import os

FORMATO = 1
GUION = 'comprobacion/guion.json'
RESULTADOS = 'comprobacion/resultados.json'
ESTADOS = ('comprobada', 'no_ocurre', 'inestable', 'no_comprobable')
TEXTOS = {'comprobada': 'comprobada', 'no_ocurre': 'no ocurre', 'inestable': 'inestable',
          'no_comprobable': 'no se puede comprobar', None: 'sin comprobar'}
CLASES = {'falla': 'Falla', 'confuso': 'Confuso', 'funcion_que_falta': 'Función que falta', 'no_es_falla': 'No es falla'}


def _json(corrida, nombre):
    ruta = corrida.ruta(*nombre.split('/'))
    if not os.path.exists(ruta):
        return None, None
    with open(ruta, 'rb') as f:
        crudo = f.read()
    try:
        return json.loads(crudo), hashlib.sha256(crudo).hexdigest()
    except ValueError as e:
        raise ValueError(f'{nombre}: JSON no válido: {e}') from None


def leer(corrida):
    """El guion y los resultados de la corrida, o None si no hay comprobación."""
    guion, huella = _json(corrida, GUION)
    res, _ = _json(corrida, RESULTADOS)
    if guion is None and res is None:
        return None
    return {'guion': (guion or {}).get('reglas', {}), 'reglas': (res or {}).get('reglas', {}),
            'veces': (res or {}).get('veces'), 'al_dia': res is not None and res.get('guion') == huella,
            'corrida': res is not None, 'formato': (guion or res or {}).get('formato')}


def estado(comp, regla):
    return (comp['reglas'].get(regla) or {}).get('estado') if comp else None


def revisar(comp, m):
    """Errores y avisos de forma: reglas que no existen, estados desconocidos y un guion que cambió después."""
    errores, avisos = [], []
    if comp is None:
        return errores, avisos
    if comp['formato'] != FORMATO:
        errores.append(f'comprobacion/: se espera formato {FORMATO}')
    for r in sorted(set(comp['guion']) | set(comp['reglas'])):
        if r not in m.reglas:
            errores.append(f'comprobación: la regla «{r}» no está en [[reglas]]')
    for r, x in sorted(comp['reglas'].items()):
        if x.get('estado') not in ESTADOS:
            errores.append(f'comprobación {r}: estado «{x.get("estado")}» no válido ({", ".join(ESTADOS)})')
    if comp['corrida'] and not comp['al_dia']:
        avisos.append('comprobación: el guion cambió después de comprobar; vuelve a correr statfish-comprobar')
    for r in sorted(m.fricciones):
        e = estado(comp, r)
        if e is None:
            avisos.append(f'regla {r}: es fricción y no está comprobada (falta en {GUION} o en sus resultados)')
        elif e == 'inestable':
            avisos.append(f'regla {r}: la comprobación es inestable; no la presentes como un hecho')
    return errores, avisos


def restan(comp, m, por_regla):
    """Las reglas `no_ocurre` que igual restan usuarios: [(regla, parte de las llegadas)].

    `por_regla` es la atribución (F8) de una población: {(regla, desenlace): valor}.
    """
    perdida = set(m.cadena['perdida'])
    suma = {}
    for (r, d), v in por_regla.items():
        if d in perdida and v > 0 and estado(comp, r) == 'no_ocurre':
            suma[r] = suma.get(r, 0.0) + v
    return sorted(suma.items())


# --------------------------------------------------------------------------------------------
# El guion en palabras, para los borradores de issue
# --------------------------------------------------------------------------------------------
def _paso(p):
    s = f'`{p.get("selector", "")}`'
    return {'click': f'Haz clic en {s}.', 'llenar': f'Escribe «{p.get("valor", "")}» en {s}.',
            'elegir': f'Elige «{p.get("valor", "")}» en {s}.', 'tecla': f'Presiona la tecla {p.get("valor", "")}.',
            'esperar': f'Espera a que aparezca {s}.'}.get(p.get('accion'), '')


def _meta(x):
    partes = []
    if x.get('ver'):
        partes.append(f'se ve `{x["ver"]}`' + (f' con «{x["texto"]}»' if x.get('texto') else ''))
    elif x.get('texto'):
        partes.append(f'se lee «{x["texto"]}»')
    if x.get('ruta'):
        partes.append(f'la página es `{x["ruta"]}`')
    if x.get('abre'):
        partes.append(f'se abre `{x["abre"]}`')
    return ' y '.join(partes) or '—'


def condicion_texto(c):
    """La condición en una frase: qué tiene de distinto el flujo que falla."""
    t = c.get('tipo')
    if t == 'entrada':
        return 'Escribe ' + ' y '.join(f'«{v}» en `{k}`' for k, v in c.get('valores', {}).items()) + '.'
    if t == 'sin_js':
        return 'Desactiva el JavaScript del navegador antes de abrir la página.'
    if t == 'bloqueado':
        return f'Bloquea la carga de `{c.get("url")}`, como hace un bloqueador de publicidad.'
    if t == 'respuesta':
        return f'Haz que `{c.get("url")}` responda con un {c.get("estado")}.'
    if t == 'lenta':
        return f'Haz que `{c.get("url")}` tarde {c.get("ms")} ms en responder.'
    if t == 'api_ausente':
        return f'Usa un navegador donde `{c.get("api")}` no esté disponible.'
    if t == 'ventana':
        return f'Usa una ventana de {c.get("ventana")} px.'
    if t == 'camino':
        return 'Llega por el otro camino.'
    return '—'


def seccion_issue(comp, regla, clase=None):
    """El cierre de un borrador de issue: la clase del hallazgo, cómo reproducirlo y cuándo está listo."""
    L = []
    if clase:
        L += ['## Clase', '', f'{CLASES.get(clase, clase)}.', '']
    g = (comp or {}).get('guion', {}).get(regla)
    r = (comp or {}).get('reglas', {}).get(regla)
    if not g or not r or g.get('no_comprobable'):
        motivo = (g or {}).get('no_comprobable')
        if comp is not None:
            L += ['## Comprobación', '', 'No se puede comprobar con un flujo: ' + motivo if motivo else
                  'Sin comprobar: la evidencia muestra el código, no que la fricción ocurra.', '']
        return '\n'.join(L).strip()
    c = g.get('condicion', {})
    pasos, ruta = g.get('pasos', []), g.get('ruta', '/')
    if c.get('tipo') == 'camino':
        pasos, ruta = c.get('pasos', pasos), c.get('ruta', ruta)
    if c.get('tipo') == 'entrada':
        pasos = [{**p, 'valor': c['valores'][p['selector']]} if p.get('selector') in c.get('valores', {}) else p
                 for p in pasos]
    ventana = c.get('ventana') if c.get('tipo') == 'ventana' else g.get('ventana')
    lineas = ([condicion_texto(c)] if c.get('tipo') not in ('entrada', 'camino') else [])
    lineas.append(f'Abre `{ruta}`' + (f' en una ventana de {ventana} px.' if ventana else '.'))
    lineas += [x for x in map(_paso, pasos) if x]
    L += ['## Cómo reproducirlo', ''] + [f'{i}. {x}' for i, x in enumerate(lineas, 1)] + ['']
    salida = c.get('salida')
    L += [f'**Debería:** {_meta(g.get("exito", {}))}' + (f', o {_meta(salida)}' if salida else '') + '.', '']
    visto = r.get('observado') or 'no llega'
    L += [f'**Pasa:** {visto}. `statfish-comprobar` lo dio por «{TEXTOS.get(r.get("estado"), "?")}»: el flujo normal '
          f'llegó {r.get("normal_llega", 0)} de {comp["veces"]} veces y con la condición, '
          f'{r.get("condicion_llega", 0)} de {comp["veces"]}.', '']
    L += ['## Listo cuando', '',
          f'- [ ] `statfish-comprobar` da `no_ocurre` para {regla}, con el mismo guion',
          '- [ ] El flujo normal sigue llegando']
    return '\n'.join(L).strip()
