"""Personas: las dimensiones base de cada usuario, su coherencia y su objetivo.

- `[personas]` dice qué variable de la red cumple cada dimensión (género, edad, nivel socioeconómico, …).
- `[personas.depende]` declara de qué depende cada dimensión; `validar` revisa que la red lo respete.
- `[[coherencia]]` acota combinaciones improbables, por ejemplo P(plan premium | NSE bajo) ≤ 5 % (F18).
- `[cadena.cumple]` dice qué objetivo cumple cada desenlace y por qué ruta; con eso cada usuario logra su objetivo,
  llega por otra ruta, termina en otro objetivo o lo omite.
- La ficha de un perfil es la moda secuencial de sus dimensiones (ver `Fichas`), no la moda de cada una por
  separado: así nunca muestra una persona que nadie es.
"""
import math
import re

from . import expresiones as ex

DIMENSIONES = ('genero', 'edad', 'nivel_socioeconomico', 'nivel_tecnologico', 'ubicacion', 'objetivo', 'necesidad',
               'dispositivo', 'pantalla')
CATEGORIAS = ('logra', 'otra_ruta', 'otro_objetivo', 'omite')
TEXTOS_CATEGORIAS = {'logra': 'Logra su objetivo', 'otra_ruta': 'Lo logra por otra ruta',
                     'otro_objetivo': 'Termina en otro objetivo', 'omite': 'No logra nada (omite)'}
TEXTOS_DIMENSIONES = {'genero': 'Género', 'edad': 'Edad', 'nivel_socioeconomico': 'Nivel socioeconómico',
                      'nivel_tecnologico': 'Nivel tecnológico', 'ubicacion': 'Ubicación', 'objetivo': 'Objetivo',
                      'necesidad': 'Necesidad', 'dispositivo': 'Dispositivo', 'pantalla': 'Pantalla'}
RUTAS = ('prevista', 'otra')
PANTALLA = re.compile(r'^(\d{2,5})x(\d{2,5})$')
DERIVADAS = ('ancho', 'alto')


# --------------------------------------------------------------------------------------------
# Pantalla: ancho y alto derivados
# --------------------------------------------------------------------------------------------
def derivar_pantalla(reg, v, vistos):
    """Las variables deterministas `ancho` y `alto` a partir de `pantalla` (valores «ANCHOxALTO»)."""
    from . import modelo as M
    medidas = []
    for val in v.valores:
        mt = PANTALLA.match(str(val))
        if not mt:
            reg.error(f'variable {v.id}', f'«{val}» no es una pantalla «ANCHOxALTO» en px CSS (por ejemplo 360x800)')
            return []
        medidas.append((val, int(mt.group(1)), int(mt.group(2))))
    salida = []
    for nombre, i in (('ancho', 1), ('alto', 2)):
        if nombre in vistos:
            reg.error(f'variable {nombre}', f'el motor la deriva de {v.id}: no la declares')
            continue
        vistos.add(nombre)
        d = M.Variable()
        d.id = nombre
        d.texto = f'{"Ancho" if i == 1 else "Alto"} de la pantalla en px CSS (derivado de {v.id})'
        d.relato = v.relato
        d.soporte = list(v.soporte)
        d.uniforme = None
        d.aleatoria = False
        d.valores = sorted({x[i] for x in medidas})
        d.casos = []
        for val, an, al in medidas:
            k = M.CasoVariable()
            k.si = ex.analizar(f"{v.id} == '{val}'")
            k.tipo = 'valor'
            k.valor = ex.analizar(str(an if i == 1 else al))
            k.prob = k.dist = k.dist_inline = k.inclinacion = k.transformar = None
            d.casos.append(k)
        salida.append(d)
    return salida


# --------------------------------------------------------------------------------------------
# Lectura y revisión de [personas], [[coherencia]] y [cadena.cumple]
# --------------------------------------------------------------------------------------------
def leer_personas(reg, m, t):
    """Lee [personas]. Sin la sección no hay personas (los modelos anteriores siguen igual), pero se avisa."""
    m.personas = None
    if t is None:
        reg.aviso('[personas]', 'el modelo no declara personas: no hay ficha, CSV de personas ni coherencia')
        return
    if not reg.claves('[personas]', t, 'personas'):
        return
    dims = {}
    for d in DIMENSIONES:
        vid = t.get(d)
        if not isinstance(vid, str) or not vid:
            reg.falta('[personas]', f'falta {d} = "<id de la variable>"')
            continue
        if vid not in m.var:
            reg.falta('[personas]', f'{d} = «{vid}», que no es una variable')
            continue
        dims[d] = vid
    extras = []
    for vid in t.get('extras', []):
        if vid not in m.var:
            reg.falta('[personas]', f'extras: «{vid}» no es una variable')
        else:
            extras.append(vid)
    depende = {}
    for k, deps in dict(t.get('depende', {})).items():
        a = _resolver(dims, m, k)
        if a is None:
            reg.falta('[personas.depende]', f'«{k}» no es una dimensión ni una variable')
            continue
        if not isinstance(deps, list):
            reg.error('[personas.depende]', f'{k}: se espera una lista de dimensiones o variables')
            continue
        lista = []
        for x in deps:
            b = _resolver(dims, m, x)
            if b is None:
                reg.falta('[personas.depende]', f'{k}: «{x}» no es una dimensión ni una variable')
            else:
                lista.append(b)
        depende[a] = lista
    m.personas = {'dims': dims, 'extras': extras, 'depende': depende}
    for p in m.perfiles:
        if not p.get('texto'):
            reg.error(f'perfil {p["id"]}', 'con [personas], cada perfil lleva texto: quién es y a qué viene, en una frase')
    g = dims.get('genero')
    if g and g in m.var and not m.var[g].relato:
        reg.aviso(f'variable {g}', 'el género toca el flujo: solo debería hacerlo con un efecto declarado con fuente')


def _resolver(dims, m, nombre):
    if nombre in dims:
        return dims[nombre]
    if nombre in m.var:
        return nombre
    return None


def ancestros(m):
    """Para cada variable, todas las variables de las que depende, directa o indirectamente."""
    salida = {}
    for v in m.variables:
        directos = set()
        for k in v.casos:
            for a in [k.si, k.valor, k.prob] + [e for _, e in (k.dist_inline or [])] + \
                     [e for _, e in (k.inclinacion or [])]:
                if a is not None:
                    directos |= a.nombres
            if k.transformar is not None:
                directos |= (k.transformar.nombres - {'x'})
        todos = set(directos)
        for d in directos:
            todos |= salida.get(d, set())
        salida[v.id] = todos
    return salida


def revisar_dependencias(reg, m):
    """Cada dependencia declarada debe estar en la red: la variable la lee, directa o indirectamente."""
    if not m.personas:
        return
    anc = ancestros(m)
    for a, deps in m.personas['depende'].items():
        for b in deps:
            if b == a:
                reg.error('[personas.depende]', f'{a} no puede depender de sí misma')
            elif b not in anc.get(a, set()):
                reg.error('[personas.depende]',
                          f'{a} declara que depende de {b}, pero sus casos no lo leen (ni directa ni indirectamente): '
                          f'condiciona {a} a {b} para que no salgan combinaciones sin sentido')


def revisar_nombres(reg, m):
    """Con [personas] y [nombres], el nombre sintético tiene que calzar con el género: algún caso debe leerlo."""
    if not m.personas or not m.nombres:
        return
    var = m.personas['dims'].get('genero')
    if var is None:
        return
    if not any(c['si'] is not None and var in c['si'].nombres for c in m.nombres['casos']):
        reg.aviso('[nombres]', f'ningún caso lee «{var}»: el nombre sintético puede no calzar con el género de la '
                               'persona; separa las listas por género y elige la lista con el si de cada caso')


def leer_coherencia(reg, m, lista):
    from . import modelo as M
    m.coherencia = []
    vistos = set()
    for i, t in enumerate(lista):
        donde = f'coherencia[{i}]'
        if not reg.claves(donde, t, 'coherencia'):
            continue
        cid = M._id(reg, donde, t, vistos)
        if cid is None:
            continue
        donde = f'coherencia {cid}'
        e = M._expr(reg, donde + ' (expr)', t.get('expr'))
        dado = M._expr(reg, donde + ' (dado)', t['dado']) if 'dado' in t else None
        if e is None:
            continue
        for a in (e, dado):
            if a is not None:
                for n in a.nombres - set(m.var):
                    reg.falta(donde, f'usa «{n}», que no es una variable')
                if a.parametros or a.distribuciones:
                    reg.error(donde, 'expr y dado solo usan variables del usuario')
        maximo, minimo = t.get('maximo'), t.get('minimo')
        if maximo is None and minimo is None:
            reg.error(donde, 'necesita maximo o minimo (una probabilidad entre 0 y 1)')
        for nombre, x in (('maximo', maximo), ('minimo', minimo)):
            if x is not None and not (isinstance(x, (int, float)) and 0 <= x <= 1):
                reg.error(donde, f'{nombre} es una probabilidad entre 0 y 1')
        if maximo is not None and minimo is not None and minimo > maximo:
            reg.error(donde, 'minimo es mayor que maximo')
        fuente = M._fuente(reg, donde, t['fuente']) if 'fuente' in t else None
        m.coherencia.append({
            'id': cid, 'texto': t.get('texto', e.texto), 'expr': e, 'dado': dado,
            'maximo': None if maximo is None else float(maximo), 'minimo': None if minimo is None else float(minimo),
            'fuente': ':'.join(y for y in fuente if y) if fuente else '', 'nota': t.get('nota', ''),
            'evidencia': M._evidencias(reg, donde, t.get('evidencia')),
        })


def leer_cumple(reg, m, tabla):
    """[cadena.cumple]: desenlace → { objetivo, ruta }. Los desenlaces sin entrada cuentan como «omite»."""
    m.cumple = {}
    if not tabla:
        return
    if not isinstance(tabla, dict):
        reg.error('[cadena.cumple]', 'es una tabla { desenlace = { objetivo = "…", ruta = "prevista" | "otra" } }')
        return
    obj_var = (m.personas or {}).get('dims', {}).get('objetivo')
    if not obj_var:
        reg.falta('[cadena.cumple]', 'necesita [personas] con la dimensión objetivo')
    soporte = set(m.var[obj_var].valores) if obj_var in m.var else set()
    for d, t in tabla.items():
        donde = f'[cadena.cumple] {d}'
        if d not in m.cadena['desenlaces']:
            reg.falta(donde, f'«{d}» no está en [cadena.desenlaces]')
        if not isinstance(t, dict) or set(t) - {'objetivo', 'ruta'}:
            reg.error(donde, 'se espera { objetivo = "…", ruta = "prevista" | "otra" }')
            continue
        obj, ruta = t.get('objetivo'), t.get('ruta', 'prevista')
        if soporte and obj not in soporte:
            reg.error(donde, f'el objetivo «{obj}» no está en los valores de {obj_var}')
        if ruta not in RUTAS:
            reg.error(donde, f'ruta «{ruta}» no válida (prevista u otra)')
        m.cumple[d] = {'objetivo': obj, 'ruta': ruta}


# --------------------------------------------------------------------------------------------
# Cálculo
# --------------------------------------------------------------------------------------------
def f18(muestra, n, maximo=None, minimo=None):
    """F18: una cota se respeta si la muestra no la pasa por más de 3 errores estándar de la cota.

    Viola el máximo si muestra − máximo > 3·√(máximo·(1 − máximo)/n), y el mínimo si mínimo − muestra >
    3·√(mínimo·(1 − mínimo)/n). Con n = 0 no se puede evaluar (None).
    """
    if n == 0 or muestra is None:
        return None
    if maximo is not None and muestra - maximo > 3 * math.sqrt(maximo * (1 - maximo) / n):
        return False
    if minimo is not None and minimo - muestra > 3 * math.sqrt(minimo * (1 - minimo) / n):
        return False
    return True


class Clasificador:
    """Pasa los desenlaces de un usuario a las cuatro categorías, según su propio objetivo."""

    def __init__(self, m):
        self.var = m.personas['dims']['objetivo'] if m.personas and m.cumple else None
        self.cumple = m.cumple

    def __bool__(self):
        return self.var is not None

    def categorias(self, u, acum):
        obj = u[self.var]
        c = dict.fromkeys(CATEGORIAS, 0.0)
        for d, p in acum.items():
            x = self.cumple.get(d)
            if x is None:
                c['omite'] += p
            elif x['objetivo'] != obj:
                c['otro_objetivo'] += p
            elif x['ruta'] == 'prevista':
                c['logra'] += p
            else:
                c['otra_ruta'] += p
        return c


class Coherencia:
    """Cuenta P(expr | dado) de cada cota sobre una población (el mismo conteo que la fidelidad)."""

    def __init__(self, m):
        self.cotas = [{**c, 'f_expr': ex.compilar(c['expr'].texto),
                       'f_dado': ex.compilar(c['dado'].texto) if c['dado'] is not None else None,
                       'n': 0, 'si': 0} for c in m.coherencia]

    def anotar(self, u):
        for c in self.cotas:
            if c['f_dado'] is not None and not c['f_dado'](u, None, None, None):
                continue
            c['n'] += 1
            if c['f_expr'](u, None, None, None):
                c['si'] += 1

    def rozadas(self, u):
        """Las cotas de máximo en cuyo conjunto improbable cae este usuario."""
        salida = []
        for c in self.cotas:
            if c['maximo'] is None:
                continue
            if c['f_dado'] is not None and not c['f_dado'](u, None, None, None):
                continue
            if c['f_expr'](u, None, None, None):
                salida.append(c['id'])
        return salida

    def resultado(self):
        salida = []
        for c in self.cotas:
            muestra = c['si'] / c['n'] if c['n'] else None
            salida.append({'id': c['id'], 'texto': c['texto'], 'maximo': c['maximo'], 'minimo': c['minimo'],
                           'muestra': muestra, 'n': c['n'], 'fuente': c['fuente'],
                           'dentro': f18(muestra, c['n'], c['maximo'], c['minimo'])})
        return salida


class Fichas:
    """Las combinaciones conjuntas de las dimensiones por perfil, para la ficha y para el revisor.

    Con 9 dimensiones, la combinación completa más común suele pesar 1 o 2 % y depende del azar. Por eso la ficha es
    la **moda secuencial**: en el orden de la red (los padres antes que los hijos), el valor más común de cada
    dimensión entre quienes ya tienen los valores elegidos antes. Es estable, siempre es una persona que existe en
    la población y nunca junta pedazos de subgrupos distintos.
    """

    def __init__(self, m):
        dims = list(m.personas['dims'].items()) if m.personas else []
        orden = {v.id: i for i, v in enumerate(m.variables)}
        self.dims = sorted(dims, key=lambda dv: orden.get(dv[1], 0))
        self.combos = {}
        self.marginal = {}

    def __bool__(self):
        return bool(self.dims)

    def anotar(self, s, u):
        clave = tuple(u[v] for _, v in self.dims)
        por = self.combos.setdefault(s, {})
        por[clave] = por.get(clave, 0) + 1
        mg = self.marginal.setdefault(s, {})
        for (d, v), val in zip(self.dims, clave):
            md = mg.setdefault(d, {})
            md[val] = md.get(val, 0) + 1

    def _persona(self, completa):
        return {d: val for (d, _), val in zip(self.dims, completa)}

    def _secuencial(self, por, marginal, n):
        """La moda secuencial: devuelve (persona, pasos, cuenta final).

        Cada paso guarda dos pesos: `masa_condicional`, entre quienes ya tienen los valores anteriores de la ficha, y
        `masa_marginal`, en todo el perfil.
        """
        actual = por
        pasos = []
        for i, (d, _) in enumerate(self.dims):
            cuenta = {}
            for k, c in actual.items():
                cuenta[k[i]] = cuenta.get(k[i], 0) + c
            val, c = sorted(cuenta.items(), key=lambda kv: (-kv[1], str(kv[0])))[0]
            pasos.append({'dimension': d, 'valor': val, 'masa_condicional': c / sum(cuenta.values()),
                          'masa_marginal': marginal[d][val] / n})
            actual = {k: x for k, x in actual.items() if k[i] == val}
        (completa, cc), = actual.items()
        return self._persona(completa), pasos, cc

    def resultado(self, top=5):
        salida = {}
        for s, por in self.combos.items():
            n = sum(por.values())
            persona, pasos, cc = self._secuencial(por, self.marginal[s], n)
            comunes = [{'combinacion': self._persona(k), 'masa': c / n}
                       for k, c in sorted(por.items(), key=lambda kv: (-kv[1], [str(x) for x in kv[0]]))[:top]]
            marg = {}
            for d, cuenta in self.marginal[s].items():
                val, c = sorted(cuenta.items(), key=lambda kv: (-kv[1], str(kv[0])))[0]
                marg[d] = {'valor': val, 'masa': c / n}
            salida[s] = {'n': n, 'combinaciones_distintas': len(por),
                         'ficha': {'combinacion': persona, 'masa': cc / n, 'pasos': pasos},
                         'comunes': comunes, 'marginales': marg}
        return salida
