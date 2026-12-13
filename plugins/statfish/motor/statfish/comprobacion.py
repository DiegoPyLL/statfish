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

from .idiomas import N, T

FORMATO = 1
GUION = 'comprobacion/guion.json'
RESULTADOS = 'comprobacion/resultados.json'
ESTADOS = ('comprobada', 'no_ocurre', 'inestable', 'no_comprobable')
TEXTOS = {'comprobada': N('comprobada'), 'no_ocurre': N('no ocurre'), 'inestable': N('inestable'),
          'no_comprobable': N('no se puede comprobar'), None: N('sin comprobar')}
CLASES = {'falla': N('Falla'), 'confuso': N('Confuso'), 'funcion_que_falta': N('Función que falta'),
          'no_es_falla': N('No es falla')}
# Las etiquetas (labels) de un issue. `statfish` va en todos, sea de UX, de datos o de lo que sea: dice de dónde salió
# el hallazgo. Junto a ella, las que dicen qué es: las de `etiquetas` si el hallazgo las trae, o las de su clase.
# Todo borrador lleva las dos: `validar` rechaza el que no dice qué es.
PROCEDENCIA = 'statfish'
ETIQUETAS = {'falla': ['bug'], 'confuso': ['ux'], 'funcion_que_falta': ['enhancement']}


def etiquetas_de_tipo(hallazgo):
    """Las etiquetas que dicen qué es el hallazgo: las suyas, o las de su clase."""
    return [e for e in hallazgo.get('etiquetas') or ETIQUETAS.get(hallazgo.get('clase'), []) if e != PROCEDENCIA]


def etiquetas(hallazgo):
    """Las etiquetas del issue de un hallazgo: `statfish` primero y después las de su tipo, sin repetir."""
    return list(dict.fromkeys([PROCEDENCIA] + etiquetas_de_tipo(hallazgo)))


def deja_borrador(hallazgo):
    """Un hallazgo con `cuerpo` deja borrador de issue, salvo que sea `no_es_falla`."""
    return bool(hallazgo.get('cuerpo')) and hallazgo.get('clase') != 'no_es_falla'


def _json(corrida, nombre):
    ruta = corrida.ruta(*nombre.split('/'))
    if not os.path.exists(ruta):
        return None, None
    with open(ruta, 'rb') as f:
        crudo = f.read()
    try:
        return json.loads(crudo), hashlib.sha256(crudo).hexdigest()
    except ValueError as e:
        raise ValueError(T('{0}: JSON no válido: {1}', nombre, e)) from None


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
        errores.append(T('comprobacion/: se espera formato {0}', FORMATO))
    for r in sorted(set(comp['guion']) | set(comp['reglas'])):
        if r not in m.reglas:
            errores.append(T('comprobación: la regla «{0}» no está en [[reglas]]', r))
    for r, x in sorted(comp['reglas'].items()):
        if x.get('estado') not in ESTADOS:
            errores.append(T('comprobación {0}: estado «{1}» no válido ({2})', r, x.get("estado"), ", ".join(ESTADOS)))
    if comp['corrida'] and not comp['al_dia']:
        avisos.append(T('comprobación: el guion cambió después de comprobar; vuelve a correr statfish-comprobar'))
    for r in sorted(m.fricciones):
        e = estado(comp, r)
        if e is None:
            avisos.append(T('regla {0}: es fricción y no está comprobada (falta en {1} o en sus resultados)', r, GUION))
        elif e == 'inestable':
            avisos.append(T('regla {0}: la comprobación es inestable; no la presentes como un hecho', r))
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
    return {'click': T('Haz clic en {0}.', s), 'llenar': T('Escribe «{0}» en {1}.', p.get("valor", ""), s),
            'elegir': T('Elige «{0}» en {1}.', p.get("valor", ""), s), 'tecla': T('Presiona la tecla {0}.', p.get("valor", "")),
            'esperar': T('Espera a que aparezca {0}.', s)}.get(p.get('accion'), '')


def _meta(x):
    partes = []
    if x.get('ver'):
        partes.append(T('se ve `{0}`', x["ver"]) + (T(' con «{0}»', x["texto"]) if x.get('texto') else ''))
    elif x.get('texto'):
        partes.append(T('se lee «{0}»', x["texto"]))
    if x.get('ruta'):
        partes.append(T('la página es `{0}`', x["ruta"]))
    if x.get('abre'):
        partes.append(T('se abre `{0}`', x["abre"]))
    return T(' y ').join(partes) or '—'


def condicion_texto(c):
    """La condición en una frase: qué tiene de distinto el flujo que falla."""
    t = c.get('tipo')
    if t == 'entrada':
        return T('Escribe ') + T(' y ').join(T('«{0}» en `{1}`', v, k) for k, v in c.get('valores', {}).items()) + T('.')
    if t == 'sin_js':
        return T('Desactiva el JavaScript del navegador antes de abrir la página.')
    if t == 'bloqueado':
        return T('Bloquea la carga de `{0}`, como hace un bloqueador de publicidad.', c.get("url"))
    if t == 'respuesta':
        return T('Haz que `{0}` responda con un {1}.', c.get("url"), c.get("estado"))
    if t == 'lenta':
        return T('Haz que `{0}` tarde {1} ms en responder.', c.get("url"), c.get("ms"))
    if t == 'api_ausente':
        return T('Usa un navegador donde `{0}` no esté disponible.', c.get("api"))
    if t == 'ventana':
        return T('Usa una ventana de {0} px.', c.get("ventana"))
    if t == 'camino':
        return T('Llega por el otro camino.')
    return '—'


def seccion_issue(comp, regla, clase=None):
    """El cierre de un borrador de issue: la clase del hallazgo, cómo reproducirlo y cuándo está listo."""
    L = []
    if clase:
        L += [T('## Clase'), '', T(CLASES.get(clase, clase)) + T('.'), '']
    g = (comp or {}).get('guion', {}).get(regla)
    r = (comp or {}).get('reglas', {}).get(regla)
    if not g or not r or g.get('no_comprobable'):
        motivo = (g or {}).get('no_comprobable')
        if comp is not None:
            L += [T('## Comprobación'), '', T('No se puede comprobar con un flujo: ') + motivo if motivo else
                  T('Sin comprobar: la evidencia muestra el código, no que la fricción ocurra.'), '']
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
    lineas.append(T('Abre `{0}`', ruta) + (T(' en una ventana de {0} px.', ventana) if ventana else T('.')))
    lineas += [x for x in map(_paso, pasos) if x]
    L += [T('## Cómo reproducirlo'), ''] + [f'{i}. {x}' for i, x in enumerate(lineas, 1)] + ['']
    salida = c.get('salida')
    L += [T('**Debería:** {0}', _meta(g.get("exito", {}))) + (T(', o {0}', _meta(salida)) if salida else '') + T('.'), '']
    visto = r.get('observado') or T('no llega')
    L += [T('**Pasa:** {0}. `statfish-comprobar` lo dio por «{1}»: el flujo normal llegó {2} de {3} veces y con la '
            'condición, {4} de {5}.', visto, T(TEXTOS.get(r.get("estado"), "?")), r.get("normal_llega", 0), comp["veces"],
            r.get("condicion_llega", 0), comp["veces"]), '']
    L += [T('## Listo cuando'), '',
          T('- [ ] `statfish-comprobar` da `no_ocurre` para {0}, con el mismo guion', regla),
          T('- [ ] El flujo normal sigue llegando')]
    return '\n'.join(L).strip()
