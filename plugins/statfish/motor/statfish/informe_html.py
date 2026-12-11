"""informe.html: el informe en una sola página, con el CSS dentro y un JS mínimo para los tooltips.

Usa los mismos datos que informe.md (resultados.json, contexto.toml y la lectura con sus marcadores resueltos), más el
inventario y los descubrimientos de la corrida. Es determinista: no lleva la hora de generación ni ids al azar, así que
entra en el manifiesto y en la comparación byte a byte de `reproducir`.

Las barras de los objetivos siguen el método del skill dataviz:

- Forma: barras apiladas al 100 %, una por perfil, porque se comparan varios totales sobre el mismo eje.
- Color: las cuatro categorías tienen orden (de lograr el objetivo a no lograr nada), así que van en una rampa ordinal
  de un solo tono (azul 700, 550, 400 y 250 en claro; 200, 350, 500 y 600 en oscuro), validada con
  `validate_palette.js --ordinal` en los dos modos.
- Marcas: 20 px de grosor, 2 px de superficie entre segmentos, 4 px de radio en el extremo de los datos.
- Etiquetas: leyenda siempre; etiqueta directa solo para «logra», a la derecha de cada barra.
- Interacción: tooltip por segmento con el puntero y con el teclado, y una tabla equivalente debajo.

El mapa de calor (F16) es magnitud sobre una captura: un solo tono (naranja, distinto de los colores de estado y de la
rampa de los objetivos) con opacidad creciente, en una grilla de 16 px pintada en un canvas. La tabla de P(encuentra)
va antes que las capturas y cada elemento del guion es un recuadro enfocable con su tooltip.
"""
import html
import json
import math
import re

from . import comprobacion as COM
from . import informe as INF
from . import muestreo as MU
from . import personas as P
from . import revision as REV
from . import util
from . import visual as VIS
from .idiomas import LANG, N, T, actual, en_frase

# Rampa ordinal de los objetivos: (claro, oscuro), de «logra» a «omite».
RAMPA_OBJETIVOS = (('#0e3d7e', '#9dc8f7'), ('#1b64be', '#519ced'), ('#338ced', '#2370cd'), ('#84b9f3', '#1757ac'))


def _e(x):
    return html.escape('' if x is None else str(x), quote=True)


# --------------------------------------------------------------------------------------------
# Markdown mínimo, para la lectura y los resúmenes de los hallazgos.
# --------------------------------------------------------------------------------------------
_NEGRITA = re.compile(r'\*\*(.+?)\*\*')
_CURSIVA = re.compile(r'(?<![*\w])\*(?![\s*])(.+?)(?<![\s*])\*(?![*\w])')
# El destino admite un nivel de paréntesis balanceados, como en es.wikipedia.org/wiki/Algo_(desambiguación).
_ENLACE = re.compile(r'\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)')
_LISTA = re.compile(r'^\s*[-*]\s+')
_BLOQUE = re.compile(r'^(#{1,6}\s|\s*[-*]\s+|>|\s*\|)')


# Una lista de lo permitido, no de lo prohibido: http(s), anclas y rutas relativas, sin espacios, comillas, controles
# ni asteriscos (la negrita y la cursiva se aplican después y romperían el atributo).
_URL_SEGURA = re.compile(r"^(https?://|#|/|\./|\.\./|[A-Za-z0-9_-])[^\s<>\"'\x00-\x1f*]*$")
_ESQUEMA = re.compile(r'^[A-Za-z][A-Za-z0-9+.-]*:')
_HTTP = re.compile(r'^https?://', re.I)


def _url(u):
    """Solo http(s), anclas y rutas relativas; lo demás (javascript:, data:, vbscript:) se cambia por «#».

    Recibe la URL ya escapada (sale de un texto escapado) y la devuelve así, lista para el atributo.
    """
    crudo = html.unescape(u)
    if not _URL_SEGURA.match(crudo):
        return '#'
    if _ESQUEMA.match(crudo) and not _HTTP.match(crudo):
        return '#'
    return u


def en_linea(texto):
    """Código, negrita, cursiva y enlaces, con todo lo demás escapado."""
    partes = re.split(r'(`[^`]+`)', texto)
    out = []
    for i, p in enumerate(partes):
        if i % 2:
            out.append(f'<code>{_e(p[1:-1])}</code>')
            continue
        t = _e(p)
        t = _ENLACE.sub(lambda m: f'<a href="{_url(m.group(2))}">{m.group(1)}</a>', t)
        t = _NEGRITA.sub(r'<strong>\1</strong>', t)
        t = _CURSIVA.sub(r'<em>\1</em>', t)
        out.append(t)
    return ''.join(out)


def _celdas_md(linea):
    linea = linea.strip()
    if linea.startswith('|'):
        linea = linea[1:]
    if linea.endswith('|') and not linea.endswith('\\|'):
        linea = linea[:-1]
    return [c.strip().replace('\\|', '|') for c in re.split(r'(?<!\\)\|', linea)]


def markdown(texto):
    """Títulos, párrafos, listas, citas y tablas: lo que usan lectura.md y los hallazgos."""
    lineas = texto.replace('\r\n', '\n').split('\n')
    out = []
    i = 0
    while i < len(lineas):
        linea = lineas[i]
        if not linea.strip():
            i += 1
            continue
        m = re.match(r'^(#{1,6})\s+(.*)$', linea)
        if m:
            n = len(m.group(1))
            out.append(f'<h{n}>{en_linea(m.group(2).strip())}</h{n}>')
            i += 1
        elif linea.lstrip().startswith('|'):
            bloque = []
            while i < len(lineas) and lineas[i].lstrip().startswith('|'):
                bloque.append(_celdas_md(lineas[i]))
                i += 1
            cuerpo = [f for f in bloque[1:] if not all(re.match(r'^:?-+:?$', c) for c in f if c)]
            out.append(_tabla(bloque[0], cuerpo, md=True))
        elif _LISTA.match(linea):
            items = []
            while i < len(lineas) and lineas[i].strip():
                if _LISTA.match(lineas[i]):
                    items.append(_LISTA.sub('', lineas[i]))
                else:
                    items[-1] += ' ' + lineas[i].strip()
                i += 1
            out.append('<ul>' + ''.join(f'<li>{en_linea(x)}</li>' for x in items) + '</ul>')
        elif linea.startswith('>'):
            bloque = []
            while i < len(lineas) and lineas[i].startswith('>'):
                bloque.append(lineas[i][1:].strip())
                i += 1
            out.append(f'<blockquote><p>{en_linea(" ".join(bloque))}</p></blockquote>')
        else:
            bloque = []
            while i < len(lineas) and lineas[i].strip() and not _BLOQUE.match(lineas[i]):
                bloque.append(lineas[i].strip())
                i += 1
            out.append(f'<p>{en_linea(" ".join(bloque))}</p>')
    return '\n'.join(out)


# --------------------------------------------------------------------------------------------
# Piezas
# --------------------------------------------------------------------------------------------
def _tabla(cabecera, filas, numericas=(), md=False, clases_fila=None, crudo=False):
    """Una tabla con scroll horizontal propio. `crudo`: las celdas ya son HTML; `md`: llevan markdown en línea."""
    def celda(x):
        if crudo:
            return str(x)
        return en_linea(str(x)) if md else _e(x)

    def clase_de(nombre):
        return f' class="{nombre}"' if nombre else ''

    n = [clase_de('n' if j in numericas else None) for j in range(len(cabecera))]
    out = ['<div class="tabla"><table>', '<thead><tr>']
    out += [f'<th{n[j]} scope="col">{celda(c)}</th>' for j, c in enumerate(cabecera)]
    out.append('</tr></thead><tbody>')
    for i, f in enumerate(filas):
        out.append(f'<tr{clase_de((clases_fila or {}).get(i))}>' +
                   ''.join(f'<td{n[j]}>{celda(x)}</td>' for j, x in enumerate(f)) + '</tr>')
    out.append('</tbody></table></div>')
    return ''.join(out)


def _seccion(id_, titulo, cuerpo, nota=None):
    n = f'<p class="nota">{nota}</p>' if nota else ''
    return f'<section id="{id_}"><h2>{_e(titulo)}</h2>{n}{cuerpo}</section>'


def _iv_texto(c, d=1):
    if c.get('p5') is None:
        return util.pct(c['valor'], d)
    return f'{util.pct(c["valor"], d)} ({util.pp(c["p5"], d)}–{util.pct(c["p95"], d)})'


def _kpi(etiqueta, valor, sub=None):
    s = f'<div class="kpi-s">{_e(sub)}</div>' if sub else ''
    return f'<div class="kpi"><div class="kpi-et">{_e(etiqueta)}</div><div class="kpi-v">{_e(valor)}</div>{s}</div>'


def _barras(filas, cats, textos, titulo, nota):
    """Barras apiladas al 100 %. `filas` = [(etiqueta, {categoría: {'valor', 'p5', 'p95'}})]."""
    ley = ''.join(f'<li><span class="sw o{j}"></span>{_e(textos[k])}</li>' for j, k in enumerate(cats))
    out = [f'<figure class="grafico"><figcaption><strong>{_e(titulo)}</strong><span>{_e(nota)}</span></figcaption>',
           f'<ul class="leyenda" aria-label="{_e(T("Leyenda"))}">{ley}</ul>', '<div class="barras">']
    for etiqueta, cs in filas:
        resumen = ', '.join(f'{textos[k]}: {_iv_texto(cs[k], 0)}' for k in cats)
        segs = []
        visibles = [k for k in cats if cs[k]['valor'] > 0]
        for k in visibles:
            j = cats.index(k)
            c = cs[k]
            iv = '' if c.get('p5') is None else f'p5–p95: {util.pp(c["p5"], 1)}–{util.pct(c["p95"], 1)}'
            segs.append(f'<span class="seg o{j}" style="flex-grow:{c["valor"]:.6f}" tabindex="0" role="img" '
                        f'aria-label="{_e(etiqueta)}. {_e(textos[k])}: {_e(util.pct(c["valor"], 1))}" '
                        f'data-v="{_e(util.pct(c["valor"], 1))}" data-i="{_e(iv)}" data-t="{_e(textos[k])}" '
                        f'data-f="{_e(etiqueta)}" data-o="{j}"></span>')
        primera = cs[cats[0]]
        out.append(f'<div class="et">{_e(etiqueta)}</div>'
                   f'<div class="barra" role="group" aria-label="{_e(etiqueta)}: {_e(resumen)}">{"".join(segs)}</div>'
                   f'<div class="vd">{_e(util.pct(primera["valor"], 0))}</div>')
    out.append('<div></div><div class="eje" aria-hidden="true">' +
               ''.join(f'<span style="left:{x}%">{util.con_pct(x)}</span>' for x in (0, 25, 50, 75, 100)) + '</div><div></div>')
    out.append('</div>')
    tabla = _tabla(['', *[textos[k] for k in cats]], [[e, *[_iv_texto(cs[k]) for k in cats]] for e, cs in filas],
                   numericas=range(1, len(cats) + 1))
    out.append(T('<details><summary>Ver como tabla</summary>{0}</details></figure>', tabla))
    return ''.join(out)


def _primera_cita(item):
    ev = item.get('evidencia') or []
    return f' <code>{_e(ev[0]["cita"])}</code>' if ev and isinstance(ev[0], dict) and ev[0].get('cita') else ''


# --------------------------------------------------------------------------------------------
# El informe
# --------------------------------------------------------------------------------------------
def generar(modelo, res, ctx, lectura, evidencia, hallazgos, usuarios, trazas, descubrimientos=None, inventario=None,
            mapas=None, capturas=None, comprobacion=None, revision=None):
    """El texto de informe.html. Devuelve (texto, errores de marcadores).

    `mapas`: {(pantalla, ventana): datos de salida/visual}; `capturas`: las rutas render/<p>/<v>.png que existen.
    """
    espacio = dict(res)
    espacio['contexto'] = ctx
    errores = []
    desc = descubrimientos or {}
    corr = ctx.get('corrida', {})
    repo = ctx.get('repo', {})
    tm = res['textos_metricas']
    td = res['textos_desenlaces']
    principales = modelo.informe.get('metricas_principales') or [x['id'] for x in modelo.metricas][:3]
    titulo = modelo.informe.get('titulo') or modelo.nombre or 'Statfish'
    ob = res.get('objetivos')
    secciones = []
    indice = []

    def agregar(id_, nombre, cuerpo, nota=None):
        indice.append((id_, nombre))
        secciones.append(_seccion(id_, nombre, cuerpo, nota))

    # Cifras clave
    iv = res['intervalos']
    kpis = []
    if ob:
        c = ob['categorias']['logra']
        kpis.append(_kpi(ob['textos']['logra'], util.pct(c['valor'], 1),
                         f'p5–p95: {util.pp(c["p5"], 1)}–{util.pct(c["p95"], 1)}' if c.get('p5') is not None else None))
    for k in principales[:4 - len(kpis)]:
        x = iv.get(k)
        kpis.append(_kpi(tm[k], util.pct(res['metricas'][k], 1),
                         f'p5–p95: {util.pp(x["p5"], 1)}–{util.pct(x["p95"], 1)}' if x else None))
    cifras = f'<div class="kpis">{"".join(kpis)}</div>'
    cifras += (T('<p class="nota">Todas las cifras <strong>describen el modelo, no el mercado</strong>: salen del '
                 'código, de anclas públicas y de priors con rango. Su valor está en el orden y en la evidencia de '
                 'cada fricción, no en el nivel exacto.</p>'))
    if modelo.nota:
        cifras += f'<blockquote><p>{en_linea(modelo.nota)}</p></blockquote>'
    agregar('cifras', T('Cifras clave'), cifras)

    # Lectura
    if lectura:
        texto, err = INF.resolver(lectura.strip(), espacio)
        errores += err
        texto = re.sub(rf'^##\s+(Lectura|{re.escape(T("Lectura"))})\s*\n', '', texto)
        agregar('lectura', T('Lectura'), f'<div class="prosa">{markdown(texto)}</div>')

    # Objetivos
    if ob:
        cats = list(ob['categorias'])
        filas = [(T('Todas las llegadas'), ob['categorias'])]
        filas += [(f'{s} · {p["nombre"]}', p['objetivos']) for s, p in res['perfiles'].items() if p.get('objetivos')]
        cuerpo = _barras(filas, cats, ob['textos'], T('Cómo termina cada perfil frente a su propio objetivo'),
                         T('De cada 100 personas del perfil. A la derecha, las que logran su objetivo; el intervalo '
                           'p5–p95 está en el tooltip y en la tabla.'))
        textos_obj = {o.get('id'): o.get('texto') for o in desc.get('objetivos', []) if o.get('id')}
        filas_o = []
        for o, x in ob['por_objetivo'].items():
            etiqueta = T('{0} · {1} de las llegadas', textos_obj.get(o) or o, util.pct(x["masa"], 0))
            filas_o.append((etiqueta, {k: {'valor': x[k]} for k in cats}))
        cuerpo += _barras(filas_o, cats, ob['textos'], T('Por objetivo'), T('De cada 100 personas con ese objetivo.'))
        agregar('objetivos', T('Objetivos: logra, otra ruta, otro objetivo u omite'), cuerpo,
                T('Cada persona se clasifica según su propio objetivo: <strong>logra</strong> si llega por la ruta '
                  'prevista, <strong>otra ruta</strong> si llega por otro camino, <strong>otro objetivo</strong> si '
                  'termina en el desenlace de otro objetivo y <strong>omite</strong> si no logra nada.'))

    # Perfiles y fichas
    filas = []
    for s, p in res['perfiles'].items():
        top = next(iter(p['reglas'].items()), None)
        peso = T('{0}: {1} perdidos, {2} con fricción', top[0], util.mil(top[1]["perdida"], 1),
                 util.mil(top[1]["friccion"], 1)) \
            if top else '—'
        rango = f'{util.pct(p["masa_p5"])} – {util.pct(p["masa_p95"])}' if p.get('masa_p5') is not None else '—'
        filas.append([s, p['nombre'], p.get('texto') or '', util.pct(p['masa']), rango] +
                     [util.pct(p['metricas'][k], 1) for k in principales] + [peso])
    cuerpo = _tabla([T('Perfil'), T('Quién'), T('Descripción'), T('P(perfil)'), 'p5–p95'] + [tm[k] for k in principales] +
                    [T('Regla que más pesa (de cada 1.000 del perfil)')], filas,
                    numericas=range(3, 5 + len(principales)))
    if res.get('personas'):
        dims = [d for d in P.DIMENSIONES if d in res['personas']['dimensiones']]
        filas = []
        for s, p in res['perfiles'].items():
            f = (p.get('ficha') or {}).get('ficha')
            if not f:
                filas.append([_e(s)] + ['—'] * (len(dims) + 1))
                continue
            pasos = {x['dimension']: x for x in f['pasos']}
            fila = [_e(s)]
            for d in dims:
                x = pasos.get(d)
                if x is None:
                    fila.append('—')
                    continue
                ayuda = (T('{0} del perfil; {1} entre quienes ya tienen los valores anteriores',
                           util.pct(x["masa_marginal"], 0), util.pct(x["masa_condicional"], 0)))
                fila.append(f'<span title="{_e(ayuda)}">{_e(x["valor"])}</span>')
            fila.append(_e(util.pct(f['masa'])))
            filas.append(fila)
        cuerpo += (T('<h3>La ficha de cada perfil</h3><p class="nota">La ficha es la moda secuencial: en el orden de '
                     'la red, el valor más común de cada dimensión entre quienes ya tienen los valores anteriores. '
                     'Siempre es una persona que existe en la población. «Peso» es la parte del perfil con '
                     'exactamente esa combinación; al pasar el puntero por un valor se ve cuánto pesa.</p>'))
        cuerpo += _tabla([T('Perfil')] + [T(P.TEXTOS_DIMENSIONES[d]) for d in dims] + [T('Peso')], filas,
                         numericas=(len(dims) + 1,), crudo=True)
    agregar('perfiles', T('Perfiles'), cuerpo)

    # Dónde se mira (F16)
    if res.get('visual'):
        vis = res['visual']
        cab, filas = VIS.tabla(vis, util.pct)
        cuerpo = _tabla(cab, filas, numericas=range(2, len(cab)))
        cuerpo += _visual(vis, mapas or {}, capturas or set())
        agregar('visual', T('Dónde se mira'), cuerpo, _e(VIS.nota(vis)))

    # Hallazgos
    if hallazgos:
        filas = []
        for h in hallazgos:
            resumen, err = INF.resolver(h.get('resumen', ''), espacio)
            errores += [f'hallazgo {h.get("id")}: {e}' for e in err]
            titulo_h, err = INF.resolver(h.get('titulo', ''), espacio)
            errores += [f'hallazgo {h.get("id")}: {e}' for e in err]
            filas.append([_e(h.get('id', '')), _e(h.get('regla', '—')), _e(h.get('estado', '—')),
                          _e(', '.join(h.get('perfiles', [])) or '—'),
                          f'<strong>{en_linea(titulo_h)}</strong><br>{en_linea(resumen)}'])
        agregar('hallazgos', T('Hallazgos'), _tabla([T('Hallazgo'), T('Regla'), T('Estado'), T('Perfiles'), T('Qué y cuánto')], filas,
                                                  crudo=True))

    # Opinión y contagio
    if res.get('contagio'):
        intro, comp = INF.textos_contagio(res)
        cuerpo = ''
        for subtitulo, cab, filas in INF.tablas_contagio(res, principales):
            cifra = re.compile(r'^[\d−—]')
            numericas = [j for j in range(1, len(cab)) if all(cifra.match(str(f[j])) for f in filas)]
            cuerpo += (f'<h3>{_e(subtitulo)}</h3>' if subtitulo else '') + _tabla(cab, filas, numericas=numericas, md=True)
        agregar('contagio', T('Opinión y contagio'), cuerpo + f'<p class="nota">{en_linea(comp)}</p>', en_linea(intro))

    # Reglas y robustez
    filas = []
    for rid, r in res['reglas'].items():
        regla = modelo.reglas.get(rid)
        citas = ', '.join(f'<code>{_e(e["cita"])}</code>' for e in (regla.evidencia[:2] if regla else []))
        filas.append([_e(rid), _e(r['texto']), _e(util.mil(r['perdida'])), _e(util.mil(r['friccion'])), citas or '—'] +
                     ([_e(T(COM.TEXTOS[COM.estado(comprobacion, rid)]) if regla else '—')] if comprobacion else []))
    cuerpo = _tabla([T('Regla'), T('Qué pasa'), T('Se pierden (de cada 1.000 llegadas)'), T('Llegan con fricción (de cada '
                                                                                   '1.000)'),
                     T('Evidencia')] + ([T('¿Ocurre?')] if comprobacion else []), filas, numericas=(2, 3), crudo=True)
    if comprobacion:
        cuerpo += f'<p class="nota">{en_linea(INF.nota_comprobacion(comprobacion))}</p>'
    rob = res['robustez']
    reglas_rob = list(dict.fromkeys(list(rob['top3_perdida']) + list(rob['top3_friccion'])))
    reglas_rob.sort(key=lambda r: (-rob['top3_perdida'].get(r, 0), -rob['top3_friccion'].get(r, 0), r))
    cuerpo += (T('<h3>Robustez del orden</h3><p class="nota">En {0} sorteos de los parámetros: con qué frecuencia '
                 'cada regla queda primera o entre las tres primeras.</p>', rob["n"]))
    cuerpo += _tabla([T('Regla'), T('1.ª en pérdida'), T('Entre las 3 primeras en pérdida'), T('Entre las 3 primeras en '
                                                                                      'fricción')],
                     [[r, util.pct(rob['top1_perdida'].get(r, 0)), util.pct(rob['top3_perdida'].get(r, 0)),
                       util.pct(rob['top3_friccion'].get(r, 0))] for r in reglas_rob], numericas=(1, 2, 3))
    agregar('reglas', T('Reglas del código'), cuerpo)

    # Hipótesis
    if len(res['hipotesis']) > 1:
        cab = [T('Escenario')] + [tm[k] for k in principales] + ([T('Logra su objetivo')] if ob else [])
        filas = [[h['texto']] + [util.pct(h[k], 2) for k in principales] +
                 ([util.pct(h['objetivos']['logra'], 2)] if ob else []) for h in res['hipotesis'].values()]
        agregar('hipotesis', T('Qué cambia si se arregla'), _tabla(cab, filas, numericas=range(1, len(cab))),
                T('Cada arreglo sobre la misma población de {0} usuarios.',
                  util.entero(res["tamanos"]["usuarios_hipotesis"])))

    # Sensibilidad
    if res['morris']:
        ms = [k for k in res['morris'][0] if k not in ('parametro', 'rango')]
        orden = modelo.sensibilidad.get('ordenar_por')
        if orden in ms:
            ms = [orden] + [k for k in ms if k != orden]
        cab = [T('Supuesto'), T('Rango probado')] + [T('μ* sobre {0} (puntos)', en_frase(tm.get(k, k))) for k in ms]
        filas = [[f'<code>{_e(f["parametro"])}</code>',
                  _e(util.con_pct(f'{util.pct_corto(f["rango"][0])}–{util.pct_corto(f["rango"][1])}'))] +
                 [_e(util.pp(f[k]['mu_estrella'])) for k in ms] for f in res['morris'][:10]]
        agregar('sensibilidad', T('Qué supuesto conviene medir'), _tabla(cab, filas, numericas=range(2, len(cab)),
                                                                      crudo=True),
                T('Morris: μ* es el efecto medio, en puntos, de recorrer el rango completo de cada supuesto.'))

    # Coherencia y fidelidad
    cuerpo = ''
    if modelo.personas:
        sin = _e(T(REV.SIN_REVISION))
        cuerpo += '<p>' + _e(REV.frase(revision)).replace(sin, f'<strong>{sin}</strong>', 1) + '</p>'
    if res.get('coherencia'):
        filas = []
        for c in res['coherencia']:
            estado = {True: f'<span class="ok" aria-hidden="true">✓</span> {_e(T("dentro"))}',
                      False: f'<span class="mal" aria-hidden="true">✗</span> <strong>{_e(T("fuera"))}</strong>',
                      }.get(c['dentro'], T('sin datos'))
            filas.append([_e(c['id']), _e(c['texto']), _e(INF._cota(c)),
                          '—' if c['muestra'] is None else _e(util.pct(c['muestra'])), _e(util.entero(c['n'])), estado])
        cuerpo += (T('<p class="nota">Cada cota acota P(expr | dado) sobre la población grande. F18: se viola si la '
                     'muestra pasa la cota por más de 3·√(p(1−p)/n).</p>'))
        cuerpo += _tabla(['Id', T('Qué dice'), T('Cota'), T('En la población'), 'n', T('Estado')], filas, numericas=(3, 4),
                         crudo=True)
    fid = res['fidelidad']['automatica']
    viol = res['restricciones']
    cuerpo += (T('<p>Fidelidad del generador (F12): {0} valores revisados, {1} fuera de 3σ. Restricciones duras: {2} '
                 'revisadas sobre los {3} usuarios, {4} violaciones.</p>', fid["revisadas"], fid["fuera"],
                 viol["revisadas"], res["usuarios"]["total"], len(viol["violaciones"])))
    agregar('coherencia', T('Coherencia de las personas') if modelo.personas or res.get('coherencia')
            else T('Fidelidad del generador'), cuerpo)

    # Usuarios
    agregar('usuarios', T('Usuarios sintéticos'), _usuarios(modelo, res, usuarios, trazas, principales),
            T('Los representativos salen del sorteo y pesan lo que pesa su perfil. Los de <strong>cobertura</strong> '
              'se crean para cubrir combinaciones raras: son poco comunes a propósito y su peso p/q dice cuánto pesan '
              'de verdad, así que no se leen como típicos.'))

    # Lo que se leyó: inventario y descubrimientos
    if inventario or desc:
        agregar('lectura-codigo', T('Lo que se leyó del código'), _leido(inventario, desc))

    # Cobertura, evidencia y fuentes
    agregar('cobertura', T('Cobertura y evidencia'), _cobertura(res, evidencia))

    nav = ''.join(f'<li><a href="#{i}">{_e(n)}</a></li>' for i, n in indice)
    cabecera = _cabecera(titulo, corr, repo, res)
    pie = (T('<footer>statfish {0} · semilla {1}', _e(res["motor"]), _e(res["semilla"]))
           + (T(' · corrida rápida') if res['rapido'] else '') + T(' · las tablas completas y las trazas están en '
                                                                '<code>informe.md</code> y en '
                                                                '<code>salida/</code>.</footer>'))
    cuerpo = (f'{cabecera}<nav aria-label="{_e(T("Secciones"))}"><ol>{nav}</ol></nav><main>{"".join(secciones)}</main>{pie}'
              '<div id="tip" role="tooltip" hidden></div>')
    texto = (f'<!doctype html>\n<html lang="{LANG.get(actual(), actual())}">\n<head>\n<meta charset="utf-8">\n'
             f'<meta name="viewport" content="width=device-width, initial-scale=1">\n'
             f'<title>Statfish · {_e(titulo)}</title>\n<style>{CSS}</style>\n</head>\n<body>\n{cuerpo}\n'
             f'<script>{JS}</script>\n</body>\n</html>\n')
    return texto, errores


def _visual(vis, mapas, capturas):
    """Una figura por pantalla y ventana: la captura, el mapa de calor encima y los elementos del guion."""
    fv = VIS.fichas_por_ventana(vis)
    out = [T('<ul class="leyenda" aria-label="Leyenda"><li><span class="rampa-calor" '
             'aria-hidden="true"></span>Atención, de menos a más (celdas de 16 px)</li><li><span class="sw caja-ley" '
             'aria-hidden="true"></span>Elemento del guion: pasa el puntero o enfócalo para ver cuántos lo '
             'encuentran</li></ul>')]
    for p in vis['pantallas']:
        figuras = [_captura(p, v, mapas[(p, v['id'])], capturas, fv.get(v['id'], []))
                   for v in vis['ventanas'] if (p, v['id']) in mapas]
        if figuras:
            out.append(f'<h3>{_e(p)}</h3><div class="capturas">{"".join(figuras)}</div>')
    return ''.join(out)


def _captura(p, v, datos, capturas, perfiles):
    W, H = datos['pagina']['ancho'], datos['pagina']['alto']
    cols, filas, celda = datos['columnas'], datos['filas'], datos['celda']
    vmax = max((x for _, x in datos['celdas']), default=0.0)
    # Raíz cuadrada: así se distinguen también las celdas tibias; 1 a 100 para que el atributo quede corto.
    celdas = [[k, max(1, round(100 * math.sqrt(x / vmax)))] for k, x in datos['celdas']] if vmax > 0 else []
    png = f'render/{p}/{v["id"]}.png'
    img = f'<img src="{_e(png)}" alt="{_e(T("Captura de {0} a {1}", p, v["id"]))}" loading="lazy">' if png in capturas else ''
    cajas = []
    for e in datos['elementos']:
        if not e.get('caja') or e['caja'][2] <= 0 or e['caja'][3] <= 0:
            continue
        enc = util.pct(e['encuentra'])
        info = T('algo lo tapa') if e.get('tapado') else (T('no se ve') if not e.get('visible')
                                                        else T('primera mirada {0}', util.pct(e["cuota"])))
        # Un recuadro por línea en un enlace partido; solo el primero se enfoca y se anuncia.
        for i, (x, y, an, al) in enumerate(VIS.cajas(e)):
            foco = (T('tabindex="0" role="img" aria-label="{0}: lo encuentra {1}, {2}"', _e(e["id"]), _e(enc), _e(info))
                    if i == 0 else 'aria-hidden="true"')
            cajas.append(f'<span class="caja" style="left:{100 * x / W:.3f}%;top:{100 * y / H:.3f}%;'
                         f'width:{100 * an / W:.3f}%;height:{100 * al / H:.3f}%" {foco} data-v="{_e(enc)}" '
                         f'data-i="{_e(info)}" data-t="{_e(e["id"])}" data-f="{_e(p)}{T(" a ")}{_e(v["id"])}" '
                         'data-o="c"></span>')
    archivo = f'salida/visual/{p}/{v["id"]}.png'
    cap = (f'<strong>{_e(v["id"])}</strong><span>{_e(v["dispositivo"])} · {_e(T("clase {0}", T(v["clase"])))} · '
           f'<a href="{_e(archivo)}">{_e(T("imagen"))}</a></span>')
    if perfiles:
        cap += T('<span>Ficha de {0}</span>', _e(", ".join(perfiles)))
    mapa = _e(json.dumps(celdas, separators=(',', ':')))
    lienzo = (f'<div class="lienzo" style="aspect-ratio:{W}/{H}">{img}'
              f'<canvas class="calor" width="{cols}" height="{filas}" style="width:{100 * cols * celda / W:.3f}%;'
              f'height:{100 * filas * celda / H:.3f}%" data-mapa="{mapa}" aria-hidden="true"></canvas>'
              f'{"".join(cajas)}</div>')
    ancho = 280 if v['ancho'] < 700 else 520
    return (f'<figure class="captura" style="width:min(100%,{ancho}px)"><figcaption>{cap}</figcaption>'
            f'<div class="marco">{lienzo}</div></figure>')


def _cabecera(titulo, corr, repo, res):
    filas = [
        (T('Repositorio'), (' @ '.join(x for x in (repo.get('nombre'), repo.get('commit_corto')
                                                 or (repo.get('commit') or '')[:7]) if x) or '—')
                        + (T(' (con cambios locales)') if repo.get('cambios_locales') else '')),
        (T('Fecha'), str(corr.get('fecha', '—'))),
        (T('País y público'), f'{corr.get("pais", "—")} · {corr.get("publico", "—")}'),
        (T('Población'), T('{0} usuarios con desenlace exacto; {1} con traza', util.entero(res["tamanos"]["poblacion"]),
                        res["usuarios"]["total"])),
    ]
    meta = ''.join(f'<div><dt>{_e(k)}</dt><dd>{_e(v)}</dd></div>' for k, v in filas)
    pregunta = f'<p class="pregunta">{_e(corr["pregunta"])}</p>' if corr.get('pregunta') else ''
    return f'<header><p class="marca">{_e(T("Statfish · informe"))}</p><h1>{_e(titulo)}</h1>{pregunta}<dl>{meta}</dl></header>'


def _usuarios(modelo, res, usuarios, trazas, principales):
    desenlace = {t['id']: t['desenlace'] for t in trazas if not t['forzada']}
    td = res['textos_desenlaces']
    pm = principales[0]
    fs = [f for f in MU.compilar_metricas(modelo) if f[0] == pm]
    con_personas = bool(res.get('personas'))
    dims = [(d, res['personas']['dimensiones'][d]) for d in P.DIMENSIONES
            if con_personas and d in res['personas']['dimensiones']]
    cab = ['Id', T('Cómo se creó'), T('Peso p/q'), T('Perfil'), T('Nombre (sintético)')]
    if con_personas:
        cab += [T('Persona'), T('Objetivo · necesidad')]
    else:
        cab += [T('Lo distinto (factores)')]
    con_obj = bool(res.get('objetivos'))
    cab += ([T('Logra (esperado)')] if con_obj else [f'{res["textos_metricas"][pm]} (esperado)'])
    cab += [T('Desenlace sorteado')] + ([T('Coherencia')] if res.get('coherencia') else [])
    moda = {}
    for k in (usuarios[0]['factores'] if usuarios else {}):
        cuenta = {}
        for x in usuarios:
            cuenta[str(x['factores'][k])] = cuenta.get(str(x['factores'][k]), 0) + 1
        moda[k] = sorted(cuenta.items(), key=lambda kv: (-kv[1], kv[0]))[0][0]
    filas, clases = [], {}
    for i, x in enumerate(usuarios):
        u = x['atributos']
        if x['tipo'] == 'cobertura':
            clases[i] = 'cobertura'
            como = T('cobertura <span class="insignia">raro a propósito</span>')
        else:
            como = _e(T(x['tipo']))
        fila = [_e(x['id']), como, '—' if x['peso'] is None else _e(util.cientifica(x['peso'])), _e(x['perfil']),
                _e(x['nombre'] or '—')]
        if con_personas:
            val = {d: u.get(v) for d, v in dims}
            fila += [f'<span class="persona">{_e(_persona_corta(val))}</span>', _e(' · '.join(str(val[d]) for d in ('objetivo', 'necesidad')
                                                            if val.get(d) is not None) or '—')]
        else:
            fila.append(_e(', '.join(f'{k}={v}' for k, v in x['factores'].items() if str(v) != moda[k]) or '—'))
        if con_obj:
            fila.append(_e(util.pct((x.get('objetivo') or {}).get('logra', 0.0), 0)))
        else:
            fila.append(_e(util.pct(MU.metricas(fs, x['esperado'])[pm])))
        fila.append(_e(td.get(desenlace.get(x['id']), '—')))
        if res.get('coherencia'):
            roza = x.get('coherencia') or []
            fila.append(_e('ok' if not roza else T('roza ') + ', '.join(roza)))
        filas.append(fila)
    n = len(cab)
    return _tabla(cab, filas, numericas=(2, n - 2 - (1 if res.get('coherencia') else 0)), clases_fila=clases,
                  crudo=True)


def _persona_corta(val):
    """«mujer, 18-29 años, NSE C2, nivel tecnológico alto, oriente, movil 360x800»: la persona en una línea."""
    formato = {'edad': N('{0} años'), 'nivel_socioeconomico': N('NSE {0}'), 'nivel_tecnologico': N('nivel tecnológico {0}')}
    partes = []
    for d in ('genero', 'edad', 'nivel_socioeconomico', 'nivel_tecnologico', 'ubicacion'):
        v = val.get(d)
        if v is None:
            continue
        # «años» solo si la edad es un número o un tramo («18-29»); «joven» o «adulto mayor» van tal cual.
        frase = formato.get(d) if d != 'edad' or str(v)[:1].isdigit() else None
        partes.append(T(frase, v) if frase else str(v))
    disp = ' '.join(str(val[d]) for d in ('dispositivo', 'pantalla') if val.get(d) is not None)
    if disp:
        partes.append(disp)
    return ', '.join(partes) or '—'


def _leido(inventario, desc):
    out = []
    if inventario:
        r = inventario['resumen']
        modo = {'directo': T('el agente principal lee todo, sin exploradores'),
                'lotes': T('{0} lotes para los exploradores', r.get("lotes", 0))}.get(r.get('modo'), r.get('modo'))
        out.append(T('<p>{0} archivos, {1} líneas y {2} tokens estimados (F17). Clase <strong>{3}</strong>: {4}.</p>',
                     util.entero(r["archivos"]), util.entero(r["lineas"]), util.entero(r["tokens"]), _e(T(r["clase"])),
                     _e(modo)))
        out.append(_tabla([T('Tipo'), T('Archivos'), T('Líneas'), T('Tokens')],
                          [[T(t), util.entero(x['archivos']), util.entero(x['lineas']), util.entero(x['tokens'])]
                           for t, x in inventario.get('por_tipo', {}).items()], numericas=(1, 2, 3)))
    campos = []
    for cat, nombre in (('producto', T('Producto')), ('marca', T('Marca'))):
        for x in desc.get(cat, []):
            campos.append([nombre, f'{_e(x.get("campo", ""))}', f'{_e(x.get("valor", ""))}{_primera_cita(x)}'])
    if campos:
        out.append(T('<h3>Producto y marca</h3>') + _tabla(['', T('Campo'), T('Valor')], campos, crudo=True))
    if desc.get('objetivos'):
        filas = []
        for o in desc['objetivos']:
            req = '; '.join(_e(r.get('texto', '')) + _primera_cita(r) for r in o.get('requisitos', []))
            filas.append([f'<code>{_e(o.get("id", ""))}</code>', _e(o.get('texto', '')) + _primera_cita(o),
                          req or '—', _e(', '.join(o.get('rutas', [])) or '—')])
        out.append(T('<h3>Objetivos</h3>') + _tabla(['Id', T('Qué'), T('Requisitos'), T('Rutas')], filas, crudo=True))
    if desc.get('reglas'):
        out.append(T('<h3>Reglas de negocio</h3>') + _tabla(
            ['Id', T('Regla')], [[_e(r.get('id', '')), _e(r.get('texto', '')) + _primera_cita(r)] for r in desc['reglas']],
            crudo=True))
    if desc.get('pantallas'):
        filas = [[_e(p.get('id', '')), f'<code>{_e(p.get("ruta", ""))}</code>', _e(p.get('texto', '')),
                  ', '.join(f'<code>{_e(e.get("selector", ""))}</code>' for e in p.get('elementos', [])) or '—']
                 for p in desc['pantallas']]
        out.append(T('<h3>Pantallas</h3>') + _tabla(['Id', T('Ruta'), T('Qué'), T('Elementos')], filas, crudo=True))
    otros = [(c, n) for c, n in (('entorno', T('Entorno')), ('audiencia', T('Audiencia')), ('datos', T('Datos')))
             if desc.get(c)]
    for c, n in otros:
        items = ''.join(f'<li>{_e(x.get("texto") or x.get("entidad") or x.get("id", ""))}{_primera_cita(x)}</li>'
                        for x in desc[c])
        out.append(f'<h3>{_e(n)}</h3><ul>{items}</ul>')
    return ''.join(out)


def _cobertura(res, evidencia):
    cob = res['cobertura']
    cp, ca, cs = cob['pares'], cob['arcos'], cob['superficies']
    out = [_tabla([T('Medida'), T('Resultado')], [
        [T('Pares de valores de {0} factores', len(cp["factores"])), T('{0} de {1}', cp["cubiertos"], cp["universo"])],
        [T('Arcos de la cadena de uso'), T('{0} de {1} con las trazas sorteadas; {2} de {3} con las forzadas',
                                        ca["cubiertos_sorteo"], ca["universo"], ca["cubiertos_total"], ca["universo"])],
        [T('Superficies (rutas, formularios, endpoints y reglas)'),
         T('{0} de {1}; {2} de {3} clases', len(cs["vistas_total"]), len(cs["universo"]), cs["clases_cubiertas"],
           cs["clases"])],
    ])]
    if evidencia:
        r = evidencia['resumen']
        estados = INF.estados_evidencia(r)
        otros = ''.join(T(' y {0}', f'<code>{_e(x["nombre"])}</code> @ <code>{_e((x["commit_actual"] or "—")[:7])}</code>')
                        for x in evidencia.get('relacionados', []))
        commit = f'<code>{_e((evidencia.get("commit_actual") or "—")[:7])}</code>'
        out.append('<p>' + T('Evidencia: {0} citas ({1} distintas) verificadas contra {2}{3}: {4}.', r['citas'], r['unicas'],
                             commit, otros, _e(estados)) + '</p>')
    return ''.join(out)


CSS = """
:root{--calor:#e8590c;--calor-rgb:232,89,12;color-scheme:light;--plano:#f9f9f9;--sup:#ffffff;--tinta:#191919;--tinta-2:#666666;--linea:#e7e7e7;
--eje:#c2c2c2;--borde:rgba(11,11,11,0.10);--ok:#006c10;--mal:#dc3c3d;
--o0:#0e3d7e;--o1:#1b64be;--o2:#338ced;--o3:#84b9f3}
@media (prefers-color-scheme:dark){:root:where(:not([data-theme="light"])){color-scheme:dark;--plano:#0b0b0b;
--sup:#191919;--tinta:#efefef;--tinta-2:#9c9c9c;--linea:#303030;--eje:#474747;--borde:rgba(255,255,255,0.10);
--ok:#53c556;--mal:#eb6263;--o0:#9dc8f7;--o1:#519ced;--o2:#2370cd;--o3:#1757ac}}
:root[data-theme="dark"]{color-scheme:dark;--plano:#0b0b0b;--sup:#191919;--tinta:#efefef;--tinta-2:#9c9c9c;
--linea:#303030;--eje:#474747;--borde:rgba(255,255,255,0.10);--ok:#53c556;--mal:#eb6263;
--o0:#9dc8f7;--o1:#519ced;--o2:#2370cd;--o3:#1757ac}
*{box-sizing:border-box}
body{margin:0;background:var(--plano);color:var(--tinta);font:15px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
header,nav,main,footer{max-width:1120px;margin:0 auto;padding:0 24px}
header{padding-top:40px}
.marca{margin:0;color:var(--tinta-2);font-size:13px}
h1{font-size:28px;line-height:1.25;margin:4px 0 8px}
.pregunta{font-size:17px;margin:0 0 16px;max-width:75ch}
header dl{display:flex;flex-wrap:wrap;gap:8px 28px;margin:0 0 16px;font-size:13px}
header dt{color:var(--tinta-2)}header dd{margin:0}
nav ol{display:flex;flex-wrap:wrap;gap:4px 16px;list-style:none;padding:12px 0;margin:0;border-top:1px solid var(--linea);
border-bottom:1px solid var(--linea);font-size:13px}
nav a{color:var(--tinta-2)}
section{background:var(--sup);border:1px solid var(--borde);border-radius:8px;padding:20px 24px;margin:20px 0}
h2{font-size:20px;margin:0 0 8px}h3{font-size:16px;margin:24px 0 8px}
.nota{color:var(--tinta-2);margin:0 0 12px;max-width:85ch}
.prosa{max-width:80ch}.prosa h3{margin-top:20px}
a{color:inherit}
code{font:13px/1.4 ui-monospace,SFMono-Regular,Consolas,monospace;background:var(--plano);padding:1px 4px;border-radius:4px}
td code{white-space:nowrap}
.persona{display:inline-block;min-width:15rem}
blockquote{margin:12px 0;padding:4px 16px;border-left:3px solid var(--eje);color:var(--tinta-2)}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:4px 0 16px}
.kpi{border:1px solid var(--borde);border-radius:8px;padding:12px 16px}
.kpi-et{color:var(--tinta-2);font-size:13px}.kpi-v{font-size:28px;font-weight:600;line-height:1.3}
.kpi-s{color:var(--tinta-2);font-size:12px;font-variant-numeric:tabular-nums}
.tabla{overflow-x:auto;margin:8px 0}
table{border-collapse:collapse;width:100%;font-size:13px}
th{color:var(--tinta-2);font-weight:600;text-align:left;vertical-align:bottom}
th,td{padding:6px 10px;border-bottom:1px solid var(--linea)}
td{vertical-align:top}
.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
tr.cobertura td{color:var(--tinta-2)}
.insignia{display:inline-block;border:1px solid var(--eje);border-radius:999px;padding:0 6px;font-size:11px;
color:var(--tinta-2);white-space:nowrap}
.ok{color:var(--ok)}.mal{color:var(--mal)}
figure.grafico{margin:12px 0 24px}
figcaption{display:flex;flex-direction:column;gap:2px;margin-bottom:8px}
figcaption span{color:var(--tinta-2);font-size:13px}
.leyenda{display:flex;flex-wrap:wrap;gap:4px 16px;list-style:none;padding:0;margin:0 0 12px;font-size:13px;
color:var(--tinta-2)}
.leyenda li{display:flex;align-items:center;gap:6px}
.sw{width:12px;height:12px;border-radius:2px;display:inline-block}
.barras{display:grid;grid-template-columns:minmax(9rem,16rem) 1fr 3.5rem;gap:10px 12px;align-items:center}
.et{font-size:13px}
.barra{display:flex;gap:2px;height:20px}
.seg{flex:0 0 0;min-width:0;height:100%;outline-offset:1px}
.seg:last-child{border-radius:0 4px 4px 0}
.seg:hover,.seg:focus-visible{filter:brightness(1.15);outline:2px solid var(--tinta)}
.vd{font-size:13px;font-variant-numeric:tabular-nums;text-align:right}
.eje{position:relative;height:18px;border-top:1px solid var(--eje);font-size:11px;color:var(--tinta-2);
font-variant-numeric:tabular-nums}
.eje span{position:absolute;top:2px;transform:translateX(-50%);white-space:nowrap}
.eje span:first-child{transform:none}.eje span:last-child{transform:translateX(-100%)}
.o0{background:var(--o0)}.o1{background:var(--o1)}.o2{background:var(--o2)}.o3{background:var(--o3)}
details{margin-top:12px;font-size:13px}summary{cursor:pointer;color:var(--tinta-2)}
#tip{position:fixed;z-index:10;pointer-events:none;background:var(--sup);color:var(--tinta);border:1px solid var(--borde);
border-radius:6px;padding:8px 10px;font-size:13px;box-shadow:0 2px 8px rgba(0,0,0,0.12);max-width:280px}
#tip .fila{display:flex;align-items:center;gap:6px}
#tip .clave{width:12px;height:2px;display:inline-block}
#tip .sec{color:var(--tinta-2)}
footer{color:var(--tinta-2);font-size:12px;padding-bottom:40px}
@media (max-width:640px){.barras{grid-template-columns:1fr 3rem}.barras .et{grid-column:1/-1;margin-bottom:-6px}
.barras>div:nth-last-child(3){display:none}header,nav,main,footer{padding:0 12px}section{padding:16px}}
.capturas{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;margin:8px 0 16px}
figure.captura{margin:0}
figure.captura figcaption{font-size:13px;margin-bottom:6px}
.marco{max-height:560px;overflow:auto;border:1px solid var(--borde);border-radius:6px;background:var(--plano)}
.lienzo{position:relative;width:100%}
.lienzo img{position:absolute;inset:0;width:100%;height:100%;display:block}
canvas.calor{position:absolute;left:0;top:0;image-rendering:pixelated;pointer-events:none}
.caja{position:absolute;border:2px solid #fff;outline:2px solid #111;border-radius:3px}
.caja:hover,.caja:focus-visible{outline:3px solid var(--calor)}
.rampa-calor{width:72px;height:12px;border-radius:2px;display:inline-block;
background:linear-gradient(90deg,rgba(var(--calor-rgb),0.06),rgba(var(--calor-rgb),0.85))}
.caja-ley{border:2px solid #fff;outline:2px solid #111;background:transparent}
.oc{background:var(--calor)}
@media (forced-colors:active){.seg{forced-color-adjust:none}}
"""

JS = """
(() => {
  const tip = document.getElementById('tip');
  const mostrar = (el, x, y) => {
    tip.replaceChildren();
    const fila = document.createElement('div');
    fila.className = 'fila';
    const clave = document.createElement('span');
    clave.className = 'clave o' + el.dataset.o;
    const valor = document.createElement('strong');
    valor.textContent = el.dataset.v;
    fila.append(clave, valor);
    if (el.dataset.i) {
      const iv = document.createElement('span');
      iv.className = 'sec';
      iv.textContent = el.dataset.i;
      fila.append(iv);
    }
    const nombre = document.createElement('div');
    nombre.textContent = el.dataset.t;
    const perfil = document.createElement('div');
    perfil.className = 'sec';
    perfil.textContent = el.dataset.f;
    tip.append(fila, nombre, perfil);
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min(x + 14, innerWidth - r.width - 8)) + 'px';
    tip.style.top = Math.max(8, Math.min(y + 14, innerHeight - r.height - 8)) + 'px';
  };
  const ocultar = () => { tip.hidden = true; };
  document.querySelectorAll('canvas.calor').forEach((cv) => {
    const ctx = cv.getContext('2d');
    const rgb = getComputedStyle(document.documentElement).getPropertyValue('--calor-rgb').trim();
    for (const [k, q] of JSON.parse(cv.dataset.mapa)) {
      ctx.fillStyle = `rgba(${rgb},${(0.85 * q / 100).toFixed(3)})`;
      ctx.fillRect(k % cv.width, Math.floor(k / cv.width), 1, 1);
    }
  });
  document.querySelectorAll('.lienzo img').forEach((img) => {
    const quitar = () => img.remove();
    if (img.complete && img.naturalWidth === 0) quitar(); else img.addEventListener('error', quitar);
  });
  document.querySelectorAll('.seg, .caja').forEach((el) => {
    el.addEventListener('pointermove', (e) => mostrar(el, e.clientX, e.clientY));
    el.addEventListener('pointerleave', ocultar);
    el.addEventListener('focus', () => { const r = el.getBoundingClientRect(); mostrar(el, r.left, r.bottom); });
    el.addEventListener('blur', ocultar);
  });
})();
"""
