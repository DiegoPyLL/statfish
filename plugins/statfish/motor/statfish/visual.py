"""Evidencia visual: qué tamaños se renderizan, el campo de atención (F16) y los mapas de calor.

El motor no abre el navegador. `bin/statfish-render` (Playwright) recorre `render/guion.json` en los tamaños de
`render/pantallas.json` y deja, por cada pantalla y tamaño, una captura y un JSON:

    render/<pantalla>/<ancho>x<alto>.png
    render/<pantalla>/<ancho>x<alto>.json

El JSON (formato 1) trae la ventana (ancho, alto, dispositivo, táctil), el tamaño de la página y cada elemento
interactivo en el orden del DOM: su caja [x, y, ancho, alto] en px CSS desde la esquina de la página, si se ve, si
algo lo tapa y su contraste WCAG. Un enlace que se parte en dos líneas trae además `fragmentos`, una caja por línea:
su área es la suma de esas cajas, no la de la caja que las envuelve, que incluye el texto de al lado. Los elementos
del guion llevan además su `id`; si el selector no encuentra nada, van con `encontrado = false`. Este módulo solo lee
esos JSON, así que `reproducir` sigue sin red ni navegador.

F16, para cada elemento interactivo i de una pantalla vista en una ventana de W × H px:

    saliencia_i    = (área_i / (W·H))^γ · min(1, ln c_i / ln 7)     c_i: contraste WCAG (de 1 a 21)
    profundidad_i  = r^(max(0, y_i − H) / H)                          y_i: borde de arriba; H: el pliegue
    posición_i     = max(0, 1 − β · x_i / W)                         x_i: centro horizontal
    a_i            = saliencia_i · profundidad_i · posición_i          0 si no se ve o si algo lo tapa
    s_e            = a_e / Σ_i a_i                                    elección de Luce: la primera mirada
    P(encuentra e) = s_e / (1 − ρ · (1 − s_e))                        ρ: seguir buscando tras mirar otra cosa

r, β, γ y ρ son los parámetros `visual_retencion`, `visual_izquierda`, `visual_area` y `visual_persistencia`: priors
con rango entre 0 y 1, que entran en la incertidumbre y en Morris como cualquier otro. La última línea es una búsqueda
con reposición: cada mirada cae en e con probabilidad s_e y, si no, el usuario sigue buscando con probabilidad ρ; la
serie geométrica suma esa fórmula. Sin contraste medido (una imagen sin texto), el factor de contraste vale 1.

En la cadena, `v.<pantalla>.<elemento>` es P(encuentra e) en la ventana del usuario: el tamaño renderizado más cercano
de su mismo dispositivo y, si lo hay, de su misma clase de breakpoint (de `descubrimientos/entorno.toml`).

Por cada render, `statfish correr` (y `statfish visual`) deja en `salida/visual/<pantalla>/<ancho>x<alto>` el campo
en JSON y una imagen PNG para mirarlo: la captura con la primera mirada encima, P(encuentra) de cada elemento del guion
y una línea por cada pantalla de scroll (ver `imagen`).
"""
import json
import math
import os
import re
import tomllib
import zlib

from . import imagen as IMG
from . import util
from . import idiomas
from .idiomas import N, T

FORMATO = 1
PARAMETROS = {'retencion': 'visual_retencion', 'izquierda': 'visual_izquierda', 'area': 'visual_area',
              'persistencia': 'visual_persistencia'}
TEXTOS_PARAMETROS = {
    'retencion': N('la atención que queda después de cada pantalla de scroll (r)'),
    'izquierda': N('el sesgo de la mirada hacia la izquierda (β)'),
    'area': N('cuánto pesa el área del elemento (γ)'),
    'persistencia': N('la probabilidad de seguir buscando después de mirar otra cosa (ρ)'),
}
CONTRASTE_TOPE = 7.0    # WCAG AAA: desde 7:1 más contraste ya no suma
CELDA = 16              # px CSS por celda del mapa de calor
ID = re.compile(r'^[A-Za-z][A-Za-z0-9_]*$')
VENTANA = re.compile(r'^(\d{2,5})x(\d{2,5})$')
TACTIL = re.compile(r'm[oó]vil|celular|mobile|phone|tel[eé]fono|tablet|tableta', re.I)


def ancho_alto(ventana):
    m = VENTANA.match(ventana)
    return int(m.group(1)), int(m.group(2))


def _seis(x):
    """Seis cifras significativas: los JSON quedan cortos y estables."""
    return float(format(x, '.6g'))


# --------------------------------------------------------------------------------------------
# Lectura del render, del guion y de los breakpoints
# --------------------------------------------------------------------------------------------
def leer_render(raiz):
    """render/<pantalla>/<ancho>x<alto>.json → {pantalla: {ventana: datos}}. Sin la carpeta, {}."""
    base = os.path.join(raiz, 'render')
    salida = {}
    if not os.path.isdir(base):
        return salida
    for pantalla in sorted(os.listdir(base)):
        carpeta = os.path.join(base, pantalla)
        if not os.path.isdir(carpeta):
            continue
        for a in sorted(os.listdir(carpeta)):
            nombre, ext = os.path.splitext(a)
            if ext != '.json' or not VENTANA.match(nombre):
                continue
            with open(os.path.join(carpeta, a), encoding='utf-8') as f:
                salida.setdefault(pantalla, {})[nombre] = json.load(f)
    return salida


_CORTE = re.compile(r'(<=|>=|<|>|max-width\s*:?|min-width\s*:?)?\s*(\d{3,4})')


def breakpoints(raiz):
    """Los anchos de corte de descubrimientos/entorno.toml: los números de las entradas `breakpoint*`.

    «<768» y «>=768» cortan en 768; «<=767», «>767» y «max-width: 767px» también (el corte es el primer ancho de la
    clase de arriba).
    """
    ruta = os.path.join(raiz, 'descubrimientos', 'entorno.toml')
    if not os.path.exists(ruta):
        return []
    with open(ruta, 'rb') as f:
        datos = tomllib.load(f)
    cortes = set()
    for x in datos.get('entorno', []):
        if not str(x.get('id', '')).startswith('breakpoint'):
            continue
        for v in x.get('valores', []):
            for pre, n in _CORTE.findall(str(v)):
                pre = pre.replace(':', '').strip()
                cortes.add(int(n) + 1 if pre in ('<=', '>', 'max-width') else int(n))
    return sorted(cortes)


def clase(ancho, cortes):
    """La clase de breakpoint de un ancho: «<768», «768–991» o «≥992»."""
    if not cortes:
        return 'única'
    i = sum(1 for c in cortes if ancho >= c)
    if i == 0:
        return f'<{cortes[0]}'
    if i == len(cortes):
        return f'≥{cortes[-1]}'
    return f'{cortes[i - 1]}–{cortes[i] - 1}'


def guion_desde(raiz):
    """El guion del render a partir de descubrimientos/pantallas.toml (o None si no existe).

    Cada pantalla lleva su ruta, los pasos para llegar (vacíos si basta con abrir la URL) y sus elementos clave
    {id: selector}. El agente agrega pasos (click, llenar, esperar) cuando una pantalla está detrás de una acción, y
    variantes: la misma ruta con un `estilo` (el CSS de un arreglo), para medir una hipótesis en vez de suponerla.
    """
    ruta = os.path.join(raiz, 'descubrimientos', 'pantallas.toml')
    if not os.path.exists(ruta):
        return None
    with open(ruta, 'rb') as f:
        datos = tomllib.load(f)
    pantallas = []
    for x in sorted(datos.get('pantallas', []), key=lambda x: str(x.get('id', ''))):
        if not x.get('id') or not x.get('ruta'):
            continue
        # Los pasos para llegar: `pasos` si el agente los escribió, o `como_llegar` tal como lo dejó el explorador.
        pasos = list(x.get('pasos') or x.get('como_llegar') or [])
        pantallas.append({'id': x['id'], 'ruta': x['ruta'], 'pasos': pasos,
                          **({'estilo': x['estilo']} if x.get('estilo') else {}),
                          'elementos': {e['id']: e['selector'] for e in x.get('elementos', [])
                                        if e.get('id') and e.get('selector')}})
    return {'formato': FORMATO, 'pantallas': pantallas}


def revisar_guion(guion):
    """Errores del guion: ids que no sirven en `v.<pantalla>.<elemento>`, pasos sin acción conocida."""
    errores = []
    if not isinstance(guion, dict) or guion.get('formato') != FORMATO:
        return [T('render/guion.json: se espera formato {0}', FORMATO)]
    vistos = set()
    for p in guion.get('pantallas', []):
        pid = p.get('id', '')
        if not ID.match(str(pid)):
            errores.append(T('pantalla «{0}»: el id debe ser letras, números y _ (se usa en v.<pantalla>)', pid))
        if pid in vistos:
            errores.append(f'pantalla «{pid}» repetida')
        vistos.add(pid)
        if not p.get('ruta'):
            errores.append(T('pantalla {0}: falta la ruta', pid))
        if 'estilo' in p and not isinstance(p['estilo'], str):
            errores.append(T('pantalla {0}: estilo es el CSS de la variante, como texto', pid))
        for eid in p.get('elementos', {}):
            if not ID.match(str(eid)):
                errores.append(T('pantalla {0}, elemento «{1}»: el id debe ser letras, números y _', pid, eid))
        for i, paso in enumerate(p.get('pasos', [])):
            if paso.get('accion') not in ('click', 'llenar', 'elegir', 'esperar', 'tecla'):
                errores.append(T('pantalla {0}, paso {1}: accion debe ser click, llenar, elegir, esperar o tecla', pid,
                                 i + 1))
    return errores


# --------------------------------------------------------------------------------------------
# F16
# --------------------------------------------------------------------------------------------
def factor_contraste(c):
    """min(1, ln c / ln 7): 0 con contraste 1:1, 1 desde 7:1. Sin medida, 1."""
    if c is None:
        return 1.0
    c = float(c)
    if c <= 1:
        return 0.0
    return min(1.0, math.log(c) / math.log(CONTRASTE_TOPE))


def valores(P):
    """(r, β, γ, ρ) de un theta.P."""
    return tuple(P[PARAMETROS[k]] for k in ('retencion', 'izquierda', 'area', 'persistencia'))


def cajas(e):
    """Las cajas de un elemento: una por línea (`fragmentos`) o su caja, si es una sola."""
    return [c for c in (e.get('fragmentos') or [e.get('caja')]) if c and c[2] > 0 and c[3] > 0]


def atenciones(render, r, beta, gamma):
    """a_i de cada elemento del render, en su orden (F16). El área suma las líneas de un enlace partido."""
    W, H = render['ventana']['ancho'], render['ventana']['alto']
    salida = []
    for e in render['elementos']:
        caja = e.get('caja')
        if not caja or not e.get('visible') or e.get('tapado'):
            salida.append(0.0)
            continue
        x, y, an, al = caja
        area = sum(c[2] * c[3] for c in cajas(e))
        if area <= 0:
            salida.append(0.0)
            continue
        saliencia = (area / (W * H)) ** gamma * factor_contraste(e.get('contraste'))
        profundidad = r ** (max(0.0, y - H) / H)
        posicion = max(0.0, 1.0 - beta * (x + an / 2) / W)
        salida.append(saliencia * profundidad * posicion)
    return salida


def encuentra(s, rho):
    """Búsqueda con reposición: s / (1 − ρ(1 − s))."""
    if s <= 0:
        return 0.0
    return s / (1.0 - rho * (1.0 - s))


def medir(render, vals):
    """Atención, cuota (Luce) y P(encuentra) de cada elemento del guion en este render."""
    r, beta, gamma, rho = vals
    a = atenciones(render, r, beta, gamma)
    total = sum(a)
    salida = {}
    for e, ai in zip(render['elementos'], a):
        if not e.get('id'):
            continue
        s = ai / total if total > 0 else 0.0
        salida[e['id']] = {'atencion': ai, 'cuota': s, 'encuentra': encuentra(s, rho)}
    return salida


def cercana(ventanas, disp, ancho, alto, cortes):
    """El id de la ventana renderizada más cercana: mismo dispositivo, misma clase, menor diferencia de ancho y alto."""
    cl = clase(ancho, cortes)
    v = min(ventanas, key=lambda v: (v['dispositivo'] != disp, v['clase'] != cl, abs(v['ancho'] - ancho),
                                     abs(v['alto'] - alto), v['ancho'], v['alto']))
    return v['id']


class Visual:
    """El render de la corrida, listo para la cadena: `_v(P, u, pantalla, elemento)` = P(encuentra)."""

    def __init__(self, render, var_disp, cortes):
        self.render = render
        self.var_disp = var_disp
        self.cortes = cortes
        comunes = None
        for vs in render.values():
            comunes = set(vs) if comunes is None else comunes & set(vs)
        self.ventanas = []
        for vid in sorted(comunes or (), key=ancho_alto):
            an, al = ancho_alto(vid)
            datos = next(vs[vid] for vs in render.values() if vid in vs)
            self.ventanas.append({'id': vid, 'ancho': an, 'alto': al, 'clase': clase(an, cortes),
                                  'dispositivo': datos['ventana'].get('dispositivo')})
        self._memo = {}
        self._vent = {}

    def ventana(self, u):
        clave = (u.get(self.var_disp), u.get('ancho'), u.get('alto'))
        w = self._vent.get(clave)
        if w is None:
            w = self._vent[clave] = cercana(self.ventanas, *clave, self.cortes)
        return w

    def medidas(self, P, pantalla, ventana):
        clave = (valores(P), pantalla, ventana)
        r = self._memo.get(clave)
        if r is None:
            r = self._memo[clave] = medir(self.render[pantalla][ventana], clave[0])
        return r

    def __call__(self, P, u, pantalla, elemento):
        return self.medidas(P, pantalla, self.ventana(u))[elemento]['encuentra']


def leer(reg, m, usados):
    """Lee render/ y deja `m.visual` (o None). `usados`: {(pantalla, elemento): dónde} de las expresiones con `v.`.

    Con render en la corrida hacen falta los cuatro parámetros de F16 y `dispositivo` y `pantalla` en [personas]
    (para la ventana de cada usuario). Cada `v.` usado debe existir en todos los tamaños de su pantalla.
    """
    m.visual = None
    raiz = os.path.dirname(os.path.abspath(m.ruta)) if m.ruta else None
    render = leer_render(raiz) if raiz else {}
    if not usados and not render:
        return
    if not render:
        lista = ', '.join(f'v.{a}.{b}' for a, b in sorted(usados))
        reg.falta('v.', T('el modelo usa {0}, pero la corrida no tiene render/<pantalla>/<ancho>x<alto>.json: corre '
                          '`statfish pantallas` y `bin/statfish-render`', lista))
        return
    ok = True
    for rol, pid in PARAMETROS.items():
        x = m.param.get(pid)
        if x is None:
            reg.falta('[[parametros]]', T('falta «{0}», {1}: F16 lo necesita porque la corrida tiene render', pid,
                                          T(TEXTOS_PARAMETROS[rol])))
            ok = False
        elif x.interruptor:
            reg.error(T('parámetro {0}', pid), T('F16 lo usa como número entre 0 y 1: no puede ser un interruptor'))
            ok = False
    disp = m.personas['dims'].get('dispositivo') if m.personas else None
    if disp is None or 'ancho' not in m.var:
        reg.falta('[personas]', T('el render necesita dispositivo y pantalla en [personas]: con ellos se sabe la '
                                  'ventana de cada usuario'))
        ok = False
    for p, vs in sorted(render.items()):
        if not ID.match(p):
            reg.error(f'render/{p}', T('el nombre de la pantalla debe ser letras, números y _ (se usa en v.)'))
            ok = False
        for vid, datos in sorted(vs.items()):
            donde = f'render/{p}/{vid}.json'
            if not isinstance(datos, dict) or datos.get('formato') != FORMATO:
                reg.error(donde, T('se espera formato {0}', FORMATO))
                ok = False
                continue
            v = datos.get('ventana') or {}
            if (v.get('ancho'), v.get('alto')) != ancho_alto(vid):
                reg.error(donde, T('la ventana del JSON no calza con el nombre del archivo'))
                ok = False
            if disp in m.var and v.get('dispositivo') not in m.var[disp].valores:
                reg.error(donde, T('dispositivo «{0}» no es un valor de {1}', v.get("dispositivo"), disp))
                ok = False
    if not ok:
        return
    tamanos = {p: set(vs) for p, vs in render.items()}
    todos = set().union(*tamanos.values())
    for p, t in sorted(tamanos.items()):
        if t != todos:
            reg.aviso(f'render/{p}', T('faltan tamaños: {0}; esos tamaños no se usan en ninguna pantalla',
                                       ", ".join(sorted(todos - t, key=ancho_alto))))
    for (p, e), donde in sorted(usados.items()):
        if p not in render:
            reg.error(donde, T('v.{0}.{1}: no hay render de la pantalla «{2}» (hay {3})', p, e, p,
                               ", ".join(sorted(render))))
            ok = False
            continue
        for vid, datos in sorted(render[p].items(), key=lambda kv: ancho_alto(kv[0])):
            el = next((x for x in datos['elementos'] if x.get('id') == e), None)
            if el is None:
                reg.error(donde, T('v.{0}.{1}: «{2}» no es un elemento del guion de {3} (render {4})', p, e, e, p, vid))
                ok = False
            elif el.get('encontrado') is False:
                reg.aviso(donde, T('v.{0}.{1}: el selector no encuentra nada a {2}, así que ahí P = 0', p, e, vid))
    if not ok:
        return
    vis = Visual(render, disp, breakpoints(raiz))
    rend = {v['dispositivo'] for v in vis.ventanas}
    for valor in m.var[disp].valores:
        if valor not in rend:
            reg.aviso(T('variable {0}', disp), T('no hay render de «{0}»: sus usuarios usan la ventana más cercana de otro '
                                            'dispositivo', valor))
    m.visual = vis


# --------------------------------------------------------------------------------------------
# Qué tamaños renderizar (statfish pantallas)
# --------------------------------------------------------------------------------------------
def elegir_tamanos(m, red, theta, rng, n, cobertura, cortes, tactiles=None):
    """Los tamaños que cubren al menos `cobertura` de la población, más el más chico de cada dispositivo.

    Agrupa a n usuarios sorteados (en p50) por dispositivo y clase de breakpoint, toma los grupos de más masa hasta
    cubrir la cobertura pedida y renderiza la pantalla más común de cada grupo elegido. Un usuario queda cubierto si
    su grupo se renderiza. `tactiles` dice qué dispositivos se emulan con pantalla táctil (por omisión, los que se
    llaman móvil, celular, tablet o parecido).
    """
    disp = m.personas['dims']['dispositivo']
    usuarios = []
    for U in red.uniformes(rng, n):
        u = red.muestrear(U, theta)[0]
        usuarios.append((red.perfil(u), u[disp], u['ancho'], u['alto']))
    grupos = {}
    for _, d, an, al in usuarios:
        g = grupos.setdefault((d, clase(an, cortes)), {})
        g[(an, al)] = g.get((an, al), 0) + 1
    orden = sorted(grupos, key=lambda g: (-sum(grupos[g].values()), str(g[0]), g[1]))
    elegidos = {}
    acumulado = 0
    for g in orden:
        if acumulado >= cobertura * n:
            break
        (an, al), _ = min(grupos[g].items(), key=lambda kv: (-kv[1], kv[0]))
        elegidos.setdefault((g[0], an, al), set()).add('masa')
        acumulado += sum(grupos[g].values())
    for d in sorted({x[1] for x in usuarios}, key=str):
        an, al = min((x[2], x[3]) for x in usuarios if x[1] == d)
        elegidos.setdefault((d, an, al), set()).add(T('el más chico'))
    # Dos dispositivos con el mismo tamaño darían el mismo archivo: queda el de más masa.
    por_ventana = {}
    avisos = []
    for (d, an, al), motivos in sorted(elegidos.items(), key=lambda kv: (str(kv[0][0]), kv[0][1], kv[0][2])):
        vid = f'{an}x{al}'
        masa_d = sum(1 for x in usuarios if x[1] == d)
        if vid in por_ventana:
            otro = por_ventana[vid]
            avisos.append(T('{0} sale para {1} y para {2}: se renderiza una vez, como el de más usuarios', vid,
                            otro["dispositivo"], d))
            if masa_d <= otro['_masa_d']:
                continue
        es_tactil = (d in tactiles) if tactiles is not None else bool(TACTIL.search(str(d)))
        por_ventana[vid] = {'ventana': vid, 'ancho': an, 'alto': al, 'dispositivo': d, 'tactil': es_tactil,
                            'clase': clase(an, cortes), 'motivos': sorted(motivos), '_masa_d': masa_d}
    ventanas = [{'id': v['ventana'], 'ancho': v['ancho'], 'alto': v['alto'], 'clase': v['clase'],
                 'dispositivo': v['dispositivo']} for v in por_ventana.values()]
    rendidos = {(v['dispositivo'], v['clase']) for v in ventanas}
    masa = dict.fromkeys(por_ventana, 0)
    perfiles = {}
    cubiertos = 0
    for s, d, an, al in usuarios:
        masa[cercana(ventanas, d, an, al, cortes)] += 1
        cub = (d, clase(an, cortes)) in rendidos
        cubiertos += cub
        p = perfiles.setdefault(s, [0, 0])
        p[0] += 1
        p[1] += cub
    tamanos = []
    for vid, v in sorted(por_ventana.items(), key=lambda kv: (str(kv[1]['dispositivo']), kv[1]['ancho'],
                                                                kv[1]['alto'])):
        v = {k: x for k, x in v.items() if not k.startswith('_')}
        v['masa'] = _seis(masa[vid] / n)
        tamanos.append(v)
    sin_cubrir = [{'dispositivo': g[0], 'clase': g[1], 'masa': _seis(sum(grupos[g].values()) / n)}
                  for g in orden if g not in rendidos]
    return {
        'formato': FORMATO,
        'n': n,
        'cobertura_pedida': cobertura,
        'cobertura': _seis(cubiertos / n) if n else 0.0,
        'breakpoints': cortes,
        'tamanos': tamanos,
        'perfiles': {s: {'n': c[0], 'cubierta': _seis(c[1] / c[0])} for s, c in sorted(perfiles.items())},
        'sin_cubrir': sin_cubrir,
    }, avisos


# --------------------------------------------------------------------------------------------
# Mapas de calor y resumen (statfish correr)
# --------------------------------------------------------------------------------------------
def mapa(render, vals, celda=CELDA):
    """La cuota de atención de cada elemento repartida en una grilla de celda × celda px sobre la página.

    La masa de una celda es la suma, sobre los elementos que la tocan, de su cuota por la parte de sus cajas (una por
    línea en un enlace partido) que cae en la celda: la masa dentro de las cajas de un elemento es su cuota s_e, y
    todas las celdas suman 1.
    """
    r, beta, gamma, rho = vals
    a = atenciones(render, r, beta, gamma)
    total = sum(a)
    W, Hp = render['pagina']['ancho'], render['pagina']['alto']
    cols, filas = max(1, math.ceil(W / celda)), max(1, math.ceil(Hp / celda))
    masa = {}
    for e, ai in zip(render['elementos'], a):
        if ai <= 0 or total <= 0:
            continue
        recortes = []
        for x, y, an, al in cajas(e):
            x0, y0, x1, y1 = max(0.0, x), max(0.0, y), min(float(W), x + an), min(float(Hp), y + al)
            if x1 > x0 and y1 > y0:
                recortes.append((x0, y0, x1, y1))
        area = sum((x1 - x0) * (y1 - y0) for x0, y0, x1, y1 in recortes)
        if area <= 0:
            continue
        s = ai / total
        for x0, y0, x1, y1 in recortes:
            for f in range(int(y0 // celda), min(filas - 1, int((y1 - 1e-9) // celda)) + 1):
                oy = min(y1, (f + 1) * celda) - max(y0, f * celda)
                for c in range(int(x0 // celda), min(cols - 1, int((x1 - 1e-9) // celda)) + 1):
                    ox = min(x1, (c + 1) * celda) - max(x0, c * celda)
                    if ox > 0 and oy > 0:
                        k = f * cols + c
                        masa[k] = masa.get(k, 0.0) + s * ox * oy / area
    medidas = medir(render, vals)
    elementos = []
    for e in render['elementos']:
        if not e.get('id'):
            continue
        x = medidas[e['id']]
        elementos.append({'id': e['id'], 'texto': e.get('texto', ''), 'caja': e.get('caja'),
                          **({'fragmentos': e['fragmentos']} if e.get('fragmentos') else {}),
                          'visible': bool(e.get('visible')), 'tapado': bool(e.get('tapado')),
                          'contraste': e.get('contraste'), 'cuota': _seis(x['cuota']),
                          'encuentra': _seis(x['encuentra'])})
    return {
        'ventana': render['ventana'],
        'pagina': render['pagina'],
        'celda': celda,
        'columnas': cols,
        'filas': filas,
        'interactivos': sum(1 for x in a if x > 0),
        'celdas': [[k, _seis(v)] for k, v in sorted(masa.items()) if v > 0],
        'elementos': elementos,
    }


def salidas(m, theta):
    """{ruta: datos} de salida/visual/<pantalla>/<ventana>.json, con los parámetros de theta."""
    if m.visual is None:
        return {}
    vals = valores(theta.P)
    params = {PARAMETROS[k]: v for k, v in zip(('retencion', 'izquierda', 'area', 'persistencia'), vals)}
    out = {}
    for p in sorted(m.visual.render):
        for vid in sorted(m.visual.render[p], key=ancho_alto):
            datos = {'pantalla': p, 'ventana_id': vid, 'parametros': params}
            datos.update(mapa(m.visual.render[p][vid], vals))
            out[f'salida/visual/{p}/{vid}.json'] = datos
    return out


# --------------------------------------------------------------------------------------------
# Imágenes: salida/visual/<pantalla>/<ancho>x<alto>.png
# --------------------------------------------------------------------------------------------
CALOR = (232, 89, 12)          # el naranja del mapa de calor, el mismo de informe.html
ALFA_MAX = 0.85                # la opacidad de la celda con más atención
TINTA = (17, 17, 17)
BLANCO = (255, 255, 255)
PAPEL = (244, 244, 244)        # la página cuando no hay captura
GRIS = (187, 187, 187)
_ESC = 2                       # la fuente a escala 2: mayúsculas de 10 × 14 px
_PAD = 12
_MUESTRA = 40                  # el ancho de las muestras de la leyenda
_LH = IMG.INTERLINEA * _ESC
_ALTO_ETIQUETA = IMG.ALTO_GLIFO * _ESC + 6
_TEXTO_ESTADO = {'no está': N('el selector no encuentra nada'), 'no se ve': N('no se ve'), 'tapado': N('algo lo tapa')}


def _choca(a, b):
    return a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]


def _etiqueta(img, caja, texto):
    x0, y0, x1, y1 = caja
    img.rect(x0, y0, x1, y1, BLANCO)
    img.marco(x0, y0, x1, y1, TINTA, 1)
    img.texto(x0 + 4, y0 + 3, texto, TINTA, _ESC)


def _muestra(img, tipo, x, y):
    if tipo == 'rampa':
        for i in range(_MUESTRA):
            img.mezclar(x + i, y, x + i + 1, y + 14, CALOR, ALFA_MAX * (i + 1) / _MUESTRA)
        img.marco(x, y, x + _MUESTRA, y + 14, GRIS, 1)
    elif tipo == 'caja':
        img.rect(x + 2, y, x + 26, y + 14, (221, 221, 221))
        img.marco(x, y - 2, x + 28, y + 16, TINTA, 2)
        img.marco(x + 2, y, x + 26, y + 14, BLANCO, 2)
    else:
        img.punteada(x, x + _MUESTRA, y + 6, 2, 10, 6, TINTA, BLANCO)


def imagen(render, datos, pagina=None, aviso=None):
    """La imagen de F16 de una pantalla en una ventana, como bytes de un PNG.

    - Arriba, la cabecera: la pantalla, la ventana, los parámetros en p50 y la leyenda.
    - Al medio, la página: la captura (o, sin ella, un esquema con la caja de cada elemento interactivo) con la primera
      mirada encima, en celdas de 16 px con opacidad ∝ √(celda / máximo), como en informe.html; una línea punteada por
      cada pantalla de scroll, con la parte de la atención que queda (r^k); y un recuadro por cada elemento del guion
      con su P(encuentra) y, entre paréntesis, su primera mirada.
    - Abajo, los elementos del guion que no compiten (no están, no se ven o algo los tapa) y el `aviso`, si lo hay.

    `datos` es lo de salida/visual/<pantalla>/<ventana>.json; `pagina`, la captura render/<pantalla>/<ventana>.png ya
    leída (una Imagen).
    """
    v = datos['ventana']
    H = int(v['alto'])
    ancho, alto = (pagina.ancho, pagina.alto) if pagina else (int(datos['pagina']['ancho']), int(datos['pagina']['alto']))
    ancho_img = max(ancho, 320)
    util_w = ancho_img - 2 * _PAD
    par = datos['parametros']
    r = par['visual_retencion']

    titulo = (f'{datos["pantalla"]} · {datos["ventana_id"]} · {v.get("dispositivo") or T("sin dispositivo")}'
              + (T(' (táctil)') if v.get('tactil') else ''))
    linea_par = (T('F16 en p50: r {0} · β {1} · γ {2} · ρ {3}', util.dec(r), util.dec(par["visual_izquierda"]),
                   util.dec(par["visual_area"]), util.dec(par["visual_persistencia"])))
    bloques = [(IMG.envolver(titulo, util_w, _ESC), True, None)]
    if render.get('estilo'):
        css = ' '.join(str(render['estilo']).split())
        bloques.append((IMG.envolver(T('variante con CSS: {0}{1}', css[:100], "..." if len(css) > 100 else ""), util_w, _ESC),
                        False, None))
    bloques.append((IMG.envolver(linea_par, util_w, _ESC), False, None))
    for tipo, texto in (('rampa', T('primera mirada: de menos a más')),
                        ('caja', T('elemento: P(encuentra) (primera mirada)')),
                        (T('pliegue'), T('pantalla de scroll: × atención que queda'))):
        bloques.append((IMG.envolver(texto, util_w - _MUESTRA - 8, _ESC), False, tipo))
    alto_cab = _PAD + sum(len(lineas) for lineas, _, _ in bloques) * _LH + _PAD // 2

    pie = []
    for e in render['elementos']:
        est = estado(e) if e.get('id') else ''
        if est:
            pie += IMG.envolver(T('{0}: {1}, P(encuentra) = 0', e["id"], T(_TEXTO_ESTADO[est])), util_w, _ESC)
    if aviso:
        pie += IMG.envolver(aviso, util_w, _ESC)
    alto_pie = (_PAD + len(pie) * _LH + _PAD // 2) if pie else 0

    img = IMG.Imagen(ancho_img, alto_cab + alto + alto_pie)
    y0 = alto_cab
    if pagina:
        img.pegar(pagina, 0, y0)
    else:
        img.rect(0, y0, ancho, y0 + alto, PAPEL)
        for e in render['elementos']:
            c = e.get('caja')
            if c and e.get('visible') and c[2] > 0 and c[3] > 0:
                img.marco(c[0], y0 + c[1], c[0] + c[2], y0 + c[1] + c[3], GRIS, 1)

    # La cabecera y el pie.
    y = _PAD
    for lineas, negrita, muestra in bloques:
        for i, texto in enumerate(lineas):
            x = _PAD
            if muestra:
                if i == 0:
                    _muestra(img, muestra, x, y + 3)
                x += _MUESTRA + 8
            img.texto(x, y + 2, texto, TINTA, _ESC, negrita=negrita)
            y += _LH
    img.rect(0, y0 - 1, ancho_img, y0, GRIS)
    if pie:
        img.rect(0, y0 + alto, ancho_img, y0 + alto + 1, GRIS)
        y = y0 + alto + _PAD
        for texto in pie:
            img.texto(_PAD, y + 2, texto, TINTA, _ESC)
            y += _LH

    # La primera mirada, celda por celda; las celdas vecinas con el mismo tono van juntas.
    celda, cols = datos['celda'], datos['columnas']
    vmax = max((x for _, x in datos['celdas']), default=0.0)
    if vmax > 0:
        por_fila = {}
        for k, x in datos['celdas']:
            f, c = divmod(k, cols)
            por_fila.setdefault(f, []).append((c, max(1, round(100 * math.sqrt(x / vmax)))))
        for f, lista in sorted(por_fila.items()):
            lista.sort()
            i = 0
            while i < len(lista):
                c0, q = lista[i]
                j = i
                while j + 1 < len(lista) and lista[j + 1] == (lista[j][0] + 1, q):
                    j += 1
                img.mezclar(c0 * celda, y0 + f * celda, min(ancho, (lista[j][0] + 1) * celda),
                            min(y0 + alto, y0 + (f + 1) * celda), CALOR, ALFA_MAX * q / 100)
                i = j + 1

    # Una línea por cada pantalla de scroll: lo que empieza ahí conserva r^(k−1) de su atención (F16).
    ocupados = []
    k = 1
    while k * H < alto:
        y = y0 + k * H
        img.punteada(0, ancho, y - 1, 2, 10, 6, TINTA, BLANCO)
        texto = T('pliegue') if k == 1 else '×' + util.num(r ** (k - 1), 2)
        w = IMG.ancho_texto(texto, _ESC) + 8
        # Debajo de la línea; si no cabe antes del final de la página, encima.
        arriba = y + 3 if y + 3 + _ALTO_ETIQUETA <= y0 + alto else y - 3 - _ALTO_ETIQUETA
        caja = (ancho - w - 4, arriba, ancho - 4, arriba + _ALTO_ETIQUETA)
        _etiqueta(img, caja, texto)
        ocupados.append(caja)
        k += 1

    # Los elementos del guion: primero todos los marcos y después las etiquetas, para que ninguna quede debajo.
    marcos = []
    for e in datos['elementos']:
        c = e.get('caja')
        if not c or c[2] <= 0 or c[3] <= 0 or not e.get('visible'):
            continue
        for x, y, w, h in cajas(e):         # un marco por línea en un enlace partido
            img.marco(x - 2, y0 + y - 2, x + w + 2, y0 + y + h + 2, TINTA, 2)
            img.marco(x, y0 + y, x + w, y0 + y + h, BLANCO, 2)
        x, y, w, h = c
        marcos.append((e, (x - 2, y0 + y - 2, x + w + 2, y0 + y + h + 2)))
    # Los demás elementos interactivos también estorban: una etiqueta encima taparía su atención.
    interactivos = [(e, (c[0] - 2, y0 + c[1] - 2, c[0] + c[2] + 2, y0 + c[1] + c[3] + 2))
                    for e in render['elementos'] for c in [e.get('caja')]
                    if c and e.get('visible') and c[2] > 0 and c[3] > 0]
    for e, marco in marcos:
        x, y, w, h = e['caja']
        if e.get('tapado'):
            opciones = [T('{0} · algo lo tapa', e["id"]), e['id']]
        else:
            enc, cuota = util.pct(e['encuentra']), util.pct(e['cuota'])
            opciones = [f'{e["id"]} {enc} ({cuota})', f'{e["id"]} {enc}', enc]
        texto = next((t for t in opciones if IMG.ancho_texto(t, _ESC) + 8 <= ancho_img - 4), opciones[-1])
        we = IMG.ancho_texto(texto, _ESC) + 8

        def en(xx, yy):
            xx = min(max(2, xx), ancho_img - we - 2)
            return (xx, yy, xx + we, yy + _ALTO_ETIQUETA)

        candidatos = [en(x - 2, y0 + y - 6 - _ALTO_ETIQUETA), en(x - 2, y0 + y + h + 6), en(x + 4, y0 + y + 4)]
        candidatos += [en(x - 2, y0 + y + h + 6 + i * (_ALTO_ETIQUETA + 2)) for i in range(1, 8)]
        dentro = [cc for cc in candidatos if cc[1] >= y0 and cc[3] <= y0 + alto] or candidatos
        otros = [m for ee, m in marcos if ee is not e]
        resto = [m for ee, m in interactivos if ee.get('id') != e['id']]
        elegido = min(dentro, key=lambda cc: (any(_choca(cc, o) for o in ocupados),
                                              sum(_choca(cc, o) for o in otros),
                                              sum(_choca(cc, o) for o in resto), dentro.index(cc)))
        _etiqueta(img, elegido, texto)
        ocupados.append(elegido)
    return IMG.png(img)


def imagenes(m, salidas_json, raiz):
    """{salida/visual/<p>/<v>.png: bytes} desde los JSON de `salidas` y las capturas de render/ (si están).

    La letra de las imágenes es un mapa de bits sin caracteres chinos ni japoneses: en esos idiomas van en inglés.
    """
    if idiomas.actual() in ('zh', 'ja'):
        with idiomas.usar('en'):
            return imagenes(m, salidas_json, raiz)
    out = {}
    for ruta, datos in sorted(salidas_json.items()):
        p, vid = datos['pantalla'], datos['ventana_id']
        archivo = os.path.join(raiz, 'render', p, f'{vid}.png')
        pagina, aviso = None, None
        if os.path.exists(archivo):
            try:
                with open(archivo, 'rb') as f:
                    pagina = IMG.leer_png(f.read())
            except (ValueError, zlib.error) as ex:
                aviso = T('sin captura: render/{0}/{1}.png no se pudo leer ({2}); la página es un esquema', p, vid, ex)
        else:
            aviso = T('sin captura: falta render/{0}/{1}.png; la página es un esquema', p, vid)
        out[ruta[:-len('.json')] + '.png'] = imagen(m.visual.render[p][vid], datos, pagina, aviso)
    return out


def estado(e):
    """Por qué un elemento del render no compite: «no está», «no se ve», «tapado» o '' si compite."""
    if e.get('encontrado') is False:
        return 'no está'
    if not e.get('visible'):
        return 'no se ve'
    if e.get('tapado'):
        return 'tapado'
    return ''


def resumen(m, theta, fichas=None):
    """Para resultados.json: las ventanas, P(encuentra) de cada elemento del guion y la ventana de cada ficha."""
    if m.visual is None:
        return None
    vals = valores(theta.P)
    pantallas = {}
    for p in sorted(m.visual.render):
        pantallas[p] = {}
        for vid in sorted(m.visual.render[p], key=ancho_alto):
            render = m.visual.render[p][vid]
            med = medir(render, vals)
            pantallas[p][vid] = {e['id']: {'cuota': med[e['id']]['cuota'], 'encuentra': med[e['id']]['encuentra'],
                                           'estado': estado(e)} for e in render['elementos'] if e.get('id')}
    salida = {'parametros': {PARAMETROS[k]: v for k, v in zip(('retencion', 'izquierda', 'area', 'persistencia'),
                                                              vals)},
              'ventanas': [dict(v) for v in m.visual.ventanas], 'pantallas': pantallas,
              'breakpoints': list(m.visual.cortes), 'perfiles': {}}
    disp = m.visual.var_disp
    for s, f in (fichas or {}).items():
        comb = ((f or {}).get('ficha') or {}).get('combinacion') or {}
        pant = comb.get('pantalla')
        if pant is None or comb.get('dispositivo') is None:
            continue
        mt = VENTANA.match(str(pant))
        if mt:
            u = {disp: comb['dispositivo'], 'ancho': int(mt.group(1)), 'alto': int(mt.group(2))}
            salida['perfiles'][s] = m.visual.ventana(u)
    return salida


def nota(vis):
    """El párrafo que explica la tabla de P(encuentra), igual en informe.md y en informe.html."""
    pr = {k: util.dec(v) for k, v in vis['parametros'].items()}
    return (T('F16 en p50 (r = {0}, β = {1}, γ = {2}, ρ = {3}). Cada celda dice, de cada 100 personas que buscan ese '
              'elemento en esa ventana, cuántas lo encuentran; entre paréntesis, la primera mirada: la parte de la '
              'atención que se lleva entre todos los elementos interactivos a la vista. La ventana de cada usuario es '
              'el tamaño renderizado más cercano de su dispositivo.', pr["visual_retencion"], pr["visual_izquierda"],
              pr["visual_area"], pr["visual_persistencia"]))


def tabla(vis, pct):
    """(cabecera, filas) de P(encuentra) por elemento del guion y ventana, con texto plano en las celdas."""
    ventanas = vis['ventanas']
    cab = [T('Pantalla'), T('Elemento')] + [f'{v["id"]} ({v["dispositivo"]})' for v in ventanas]
    filas = []
    for p, por_v in vis['pantallas'].items():
        for e in dict.fromkeys(e for x in por_v.values() for e in x):
            fila = [p, e]
            for v in ventanas:
                x = por_v.get(v['id'], {}).get(e)
                if x is None:
                    fila.append('—')
                elif x.get('estado'):
                    fila.append(f'{pct(x["encuentra"])} · {T(x["estado"])}')
                else:
                    fila.append(f'{pct(x["encuentra"])} ({pct(x["cuota"])})')
            filas.append(fila)
    return cab, filas


def fichas_por_ventana(vis):
    """{ventana: [perfiles cuya ficha cae en ella]}."""
    salida = {}
    for s, v in vis.get('perfiles', {}).items():
        salida.setdefault(v, []).append(s)
    return salida
