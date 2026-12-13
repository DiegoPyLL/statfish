"""informe.md: tablas fijas a partir de resultados.json y la lectura con sus marcadores resueltos.

Ninguna cifra se escribe a mano. Un marcador {{ruta|filtro}} toma el valor de resultados.json (o de
contexto.toml con `contexto.`) y lo formatea:

    {{metricas.perdida_por_codigo|pct}}            → 1,3 %
    {{reglas.R9.perdida|mil}}                      → 3,59   (de cada 1.000)
    {{ hipotesis.todos.perdida_por_codigo / metricas.perdida_por_codigo |pct:0}}

Filtros: pct[:d], pp[:d], mil[:d], dec[:d], num[:cifras], entero, texto. Sin filtro: entero para
enteros, num para decimales y el texto tal cual.
"""
import re

from . import comprobacion as COM
from . import personas as P
from . import revision as REV
from . import visual as VIS
from . import util
from .idiomas import N, T, en_frase, numeros

MARCADOR = re.compile(r'\{\{(.+?)\}\}', re.S)
# Un porcentaje, o un decimal con la coma o el punto del idioma de la corrida.
CIFRA_A_MANO = {d: re.compile(r'(?<![\w{.])\d+(?:[.,]\d+)?\s?%|(?<![\w{.,])\d+' + re.escape(d) + r'\d+(?![\w' + re.escape(d) + '])')
                for d in (',', '.')}
_TOKEN = re.compile(r'\s*(\(|\)|\+|-(?!\S*[A-Za-z_])|\*|/|[^\s()]+)')


class ErrorMarcador(ValueError):
    pass


def _buscar(espacio, ruta):
    actual = espacio
    for parte in ruta.split('.'):
        if isinstance(actual, dict) and parte in actual:
            actual = actual[parte]
        elif isinstance(actual, list) and parte.isdigit() and int(parte) < len(actual):
            actual = actual[int(parte)]
        else:
            raise ErrorMarcador(T('«{0}»: no existe «{1}»', ruta, parte))
    return actual


def _evaluar(espacio, cuerpo):
    """Ruta sola, o expresión con + - * / y paréntesis separados por espacios."""
    cuerpo = cuerpo.strip()
    if ' ' not in cuerpo:
        return _buscar(espacio, cuerpo)
    tokens = cuerpo.split()
    pos = [0]

    def ver():
        return tokens[pos[0]] if pos[0] < len(tokens) else None

    def tomar():
        t = ver()
        pos[0] += 1
        return t

    def atomo():
        t = tomar()
        if t is None:
            raise ErrorMarcador(T('«{0}»: expresión incompleta', cuerpo))
        if t == '(':
            v = suma()
            if tomar() != ')':
                raise ErrorMarcador(f'«{cuerpo}»: falta «)»')
            return v
        if t == '-':
            return -atomo()
        try:
            return float(t) if any(c in t for c in '.e') else int(t)
        except ValueError:
            v = _buscar(espacio, t)
            if not isinstance(v, (int, float)) or isinstance(v, bool):
                raise ErrorMarcador(T('«{0}» no es un número', t))
            return v

    def producto():
        v = atomo()
        while ver() in ('*', '/'):
            op = tomar()
            w = atomo()
            if op == '/' and w == 0:
                raise ErrorMarcador(T('«{0}»: división por cero', cuerpo))
            v = v * w if op == '*' else v / w
        return v

    def suma():
        v = producto()
        while ver() in ('+', '-'):
            op = tomar()
            w = producto()
            v = v + w if op == '+' else v - w
        return v

    v = suma()
    if ver() is not None:
        raise ErrorMarcador(T('«{0}»: sobra «{1}» (separa operadores con espacios)', cuerpo, ver()))
    return v


def formatear(valor, filtro):
    if filtro is None:
        if isinstance(valor, bool):
            return T('sí') if valor else T('no')
        if isinstance(valor, int):
            return util.entero(valor)
        if isinstance(valor, float):
            return util.num(valor)
        if valor is None:
            return '—'
        return str(valor)
    nombre, _, arg = filtro.partition(':')
    nombre = nombre.strip()
    if nombre == 'texto':
        return str(valor)
    if not isinstance(valor, (int, float)) or isinstance(valor, bool):
        raise ErrorMarcador(T('el filtro «{0}» necesita un número, no {1}', nombre, repr(valor)))
    d = int(arg) if arg.strip() else None
    if nombre == 'pct':
        return util.pct(valor, 1 if d is None else d)
    if nombre == 'pp':
        return util.pp(valor, 2 if d is None else d)
    if nombre == 'mil':
        return util.mil(valor, 2 if d is None else d)
    if nombre == 'dec':
        return util.dec(valor, 2 if d is None else d)
    if nombre == 'num':
        return util.num(valor, 3 if d is None else d)
    if nombre == 'entero':
        return util.entero(valor)
    raise ErrorMarcador(T('filtro desconocido «{0}»', nombre))


def resolver(texto, espacio):
    """Reemplaza cada marcador. Devuelve (texto, errores)."""
    errores = []

    def reemplazo(m):
        cuerpo, _, filtro = m.group(1).partition('|')
        try:
            return formatear(_evaluar(espacio, cuerpo), filtro.strip() or None)
        except ErrorMarcador as e:
            errores.append(str(e))
            return m.group(0)

    return MARCADOR.sub(reemplazo, texto), errores


def cifras_a_mano(texto):
    """Líneas con cifras escritas a mano fuera de los marcadores (porcentajes o decimales)."""
    avisos = []
    for i, linea in enumerate(texto.split('\n'), 1):
        limpia = MARCADOR.sub(' ', linea)
        limpia = re.sub(r'`[^`]*`', ' ', limpia)
        for m in CIFRA_A_MANO[numeros()[1]].finditer(limpia):
            avisos.append(T('lectura.md:{0}: «{1}» parece una cifra escrita a mano; usa un marcador', i,
                            m.group(0).strip()))
    return avisos


# --------------------------------------------------------------------------------------------
# Tablas
# --------------------------------------------------------------------------------------------
def _tabla(cabecera, filas):
    if all(not c for c in cabecera):
        out = ['|' + ' |' * len(cabecera), '|' + '---|' * len(cabecera)]
    else:
        out = ['| ' + ' | '.join(cabecera) + ' |', '|' + '---|' * len(cabecera)]
    for f in filas:
        out.append('| ' + ' | '.join(str(x).replace('|', '\\|').replace('\n', ' ') for x in f) + ' |')
    return '\n'.join(out)


def _citas(evidencia, n=2):
    return ', '.join(f'`{e["cita"]}`' for e in evidencia[:n]) + (' …' if len(evidencia) > n else '')


def _iv(c, d=1):
    """«58,9 % (44,2–72,1 %)»: el valor y su p5–p95, si lo hay."""
    if c.get('p5') is None:
        return util.pct(c['valor'], d)
    return f'{util.pct(c["valor"], d)} ({util.pp(c["p5"], d)}–{util.pct(c["p95"], d)})'


def estados_evidencia(resumen):
    """«12 vigentes, 1 vencida»: cuántas citas hay en cada estado."""
    frases = {'vigente': N('{0} vigentes'), 'desplazada': N('{0} desplazadas'), 'vencida': N('{0} vencidas'),
              'sin_extracto': N('{0} sin extracto'), 'no_verificable': N('{0} no verificables')}
    return ', '.join(T(frase, resumen[k]) for k, frase in frases.items() if resumen.get(k))


def _cota(c):
    partes = []
    if c.get('maximo') is not None:
        partes.append(f'≤ {util.pct(c["maximo"])}')
    if c.get('minimo') is not None:
        partes.append(f'≥ {util.pct(c["minimo"])}')
    return T(' y ').join(partes)


def _dentro(c):
    return {True: T('sí'), False: T('**no**')}.get(c['dentro'], T('sin datos'))


def generar(modelo, res, ctx, lectura, evidencia, hallazgos, relatos, anclas, elicitacion, usuarios, trazas,
            comprobacion=None, revision=None):
    """El texto completo de informe.md. Devuelve (texto, errores de marcadores).

    `revision`: el resumen de la revisión de coherencia (revision.leer_resumen), o None si no la hubo."""
    espacio = dict(res)
    espacio['contexto'] = ctx
    errores = []
    L = []
    w = L.append
    principales = modelo.informe.get('metricas_principales') or [x['id'] for x in modelo.metricas][:3]
    tm = res['textos_metricas']
    corr = ctx.get('corrida', {})
    repo = ctx.get('repo', {})
    w(f'# Statfish · {modelo.informe.get("titulo") or modelo.nombre}')
    w('')
    w(_tabla(['', ''], [
        [T('Pregunta'), corr.get('pregunta', '—')],
        [T('Repositorio'), f'`{repo.get("nombre", "—")}` @ `{repo.get("commit_corto") or repo.get("commit", "")[:7]}`'
         + (T(' (con cambios locales)') if repo.get('cambios_locales') else '')],
        [T('Fecha'), str(corr.get('fecha', '—'))],
        [T('País y público'), f'{corr.get("pais", "—")} · {corr.get("publico", "—")}'],
        [T('Semilla y motor'), f'{res["semilla"]} · statfish {res["motor"]}' + (T(' · corrida rápida') if res['rapido'] else '')],
        [T('Población'), T('{0} usuarios con desenlace exacto; {1} usuarios con traza',
                        util.entero(res["tamanos"]["poblacion"]), res["usuarios"]["total"])],
    ]))
    w('')
    w(T('Todas las cifras **describen el modelo, no el mercado**: salen del código, de anclas públicas y de priors '
        'con rango. Su valor está en el orden y en la evidencia de cada fricción, no en el nivel exacto.'))
    if modelo.nota:
        w('')
        w(f'> {modelo.nota}')
    if lectura:
        texto, err = resolver(lectura.strip(), espacio)
        errores += err
        w('')
        w(texto)

    # Desenlaces
    w('')
    w(T('## Desenlaces'))
    w('')
    w(_tabla([T('Desenlace'), T('De cada 100 llegadas')],
             [[res['textos_desenlaces'][d], util.pp(v)] for d, v in res['desenlaces'].items()]))

    # Métricas con intervalo
    w('')
    w(T('## Métricas con intervalo'))
    w('')
    iv = res['intervalos']
    w(T('p5, p50 y p95 de {0} sorteos de todos los parámetros sobre {1} usuarios, con números aleatorios comunes.',
        res["robustez"]["n"], util.entero(res["tamanos"]["usuarios_incertidumbre"])))
    w('')
    w(_tabla([T('Métrica'), T('Modelo (p50)'), 'p5', 'p50', 'p95'],
             [[tm[k], util.pct(res['metricas'][k], 2)] +
              ([util.pct(iv[k]['p5'], 2), util.pct(iv[k]['p50'], 2), util.pct(iv[k]['p95'], 2)] if k in iv else ['—'] * 3)
              for k in res['metricas']]))

    # Perfiles
    w('')
    w(T('## Perfiles'))
    w('')
    filas = []
    for s, p in res['perfiles'].items():
        top = next(iter(p['reglas'].items()), None)
        peso = '—'
        if top:
            r, v = top
            peso = T('{0}: {1} perdidos, {2} con fricción', r, util.mil(v["perdida"], 1), util.mil(v["friccion"], 1))
        rango = (f'{util.pct(p["masa_p5"])} – {util.pct(p["masa_p95"])}' if p.get('masa_p5') is not None else '—')
        filas.append([s, p['nombre'], util.pct(p['masa']), rango] +
                     [util.pct(p['metricas'][k], 2) for k in principales] + [peso])
    w(_tabla([T('Perfil'), T('Quién'), T('P(perfil)'), 'p5–p95'] + [tm[k] for k in principales] +
             [T('Regla que más pesa (por cada 1.000 del perfil)')], filas))

    # Personas: la ficha de cada perfil (solo con [personas]).
    if res.get('personas'):
        dims = [d for d in P.DIMENSIONES if d in res['personas']['dimensiones']]
        w('')
        w(T('## Personas: la ficha de cada perfil'))
        w('')
        w(T('La ficha es la moda secuencial: en el orden de la red, el valor más común de cada dimensión entre '
            'quienes ya tienen los valores anteriores. Siempre es una persona que existe en la población. «Peso» es '
            'la parte del perfil con exactamente esa combinación.'))
        w('')
        filas = []
        for s, p in res['perfiles'].items():
            f = (p.get('ficha') or {}).get('ficha')
            if not f:
                filas.append([s, p['nombre']] + ['—'] * (len(dims) + 1))
                continue
            filas.append([s, p['nombre']] + [str(f['combinacion'].get(d, '—')) for d in dims] + [util.pct(f['masa'])])
        w(_tabla([T('Perfil'), T('Quién')] + [T(P.TEXTOS_DIMENSIONES[d]) for d in dims] + [T('Peso')], filas))

    # Objetivos: las cuatro categorías (solo con [cadena.cumple]).
    if res.get('objetivos'):
        ob = res['objetivos']
        cats = list(ob['categorias'])
        w('')
        w(T('## Objetivos: logra, otra ruta, otro objetivo u omite'))
        w('')
        w(T('Cada persona se clasifica según su propio objetivo (`[cadena.cumple]`): **logra** si llega por la ruta '
            'prevista, **otra ruta** si llega por otro camino, **otro objetivo** si termina en el desenlace de otro '
            'objetivo y **omite** si no logra nada. Entre paréntesis, p5–p95 de los sorteos.'))
        w('')
        filas = [[T('Todas las llegadas')] + [_iv(ob['categorias'][k]) for k in cats]]
        for s, p in res['perfiles'].items():
            if p.get('objetivos'):
                filas.append([f'{s} · {p["nombre"]}'] + [_iv(p['objetivos'][k]) for k in cats])
        w(_tabla([T('Perfil')] + [ob['textos'][k] for k in cats], filas))
        w('')
        w(_tabla([T('Objetivo'), T('De cada 100 llegadas')] + [ob['textos'][k] for k in cats],
                 [[o, util.pp(x['masa'])] + [util.pct(x[k]) for k in cats] for o, x in ob['por_objetivo'].items()]))

    if res.get('visual'):
        vis = res['visual']
        w('')
        w(T('## Dónde se mira: la probabilidad de encontrar cada elemento'))
        w('')
        w(VIS.nota(vis))
        w('')
        cab, filas = VIS.tabla(vis, util.pct)
        w(_tabla(cab, filas))
        w('')
        fv = VIS.fichas_por_ventana(vis)
        fichas = '; '.join(T('{0} en {1}', ", ".join(ss), v) for v, ss in fv.items())
        w((T('La ficha de cada perfil cae en: {0}. ', fichas) if fichas else '') +
          T('Cada campo está en `salida/visual/<pantalla>/<ventana>`: en JSON y en una imagen PNG con la captura, la '
            'primera mirada encima, P(encuentra) de cada elemento del guion y una línea por cada pantalla de scroll. '
            'En `informe.html` están sobre cada captura, con un tooltip por elemento.'))

    if res.get('contagio'):
        for linea in seccion_contagio(res, principales):
            w(linea)

    # Reglas
    w('')
    w(T('## Reglas'))
    w('')
    filas = []
    for rid, r in res['reglas'].items():
        regla = modelo.reglas.get(rid)
        filas.append([rid, r['texto'], util.mil(r['perdida']), util.mil(r['friccion']),
                      _citas(regla.evidencia) if regla else '—'] +
                     ([T(COM.TEXTOS[COM.estado(comprobacion, rid)]) if regla else '—'] if comprobacion else []))
    w(_tabla([T('Regla'), T('Qué pasa'), T('Se pierden (de cada 1.000 llegadas)'), T('Llegan con fricción (de cada 1.000)'),
              T('Evidencia')] + ([T('¿Ocurre?')] if comprobacion else []), filas))
    if comprobacion:
        w('')
        w(nota_comprobacion(comprobacion))

    # Robustez
    rob = res['robustez']
    w('')
    w(T('## Robustez del orden'))
    w('')
    w(T('En {0} sorteos de los parámetros: con qué frecuencia cada regla queda primera o entre las tres primeras.',
        rob["n"]))
    w('')
    reglas_rob = list(dict.fromkeys(list(rob['top3_perdida']) + list(rob['top3_friccion'])))
    reglas_rob.sort(key=lambda r: (-rob['top3_perdida'].get(r, 0), -rob['top3_friccion'].get(r, 0), r))
    w(_tabla([T('Regla'), T('1.ª en pérdida'), T('Entre las 3 primeras en pérdida'), T('Entre las 3 primeras en fricción total')],
             [[r, util.pct(rob['top1_perdida'].get(r, 0)), util.pct(rob['top3_perdida'].get(r, 0)),
               util.pct(rob['top3_friccion'].get(r, 0))] for r in reglas_rob]))

    # Morris
    if res['morris']:
        ms = [k for k in res['morris'][0] if k not in ('parametro', 'rango')]
        orden = modelo.sensibilidad.get('ordenar_por')
        if orden in ms:
            ms = [orden] + [k for k in ms if k != orden]
        w('')
        w(T('## Sensibilidad (Morris)'))
        w('')
        w(T('{0} trayectorias y {1} niveles, cada supuesto entre su p10 y su p90. μ* es el efecto medio, en puntos, '
            'de recorrer el rango completo; σ mide cuánto depende de los demás supuestos.',
            res["tamanos"]["trayectorias"], res["tamanos"]["niveles"]))
        w('')
        cab = [T('Supuesto'), T('Rango probado')]
        for i, k in enumerate(ms):
            cab += [T('μ* sobre {0} (pp)', en_frase(tm.get(k, k)))] + (['σ'] if i == 0 else [])
        filas = []
        for f in res['morris']:
            fila = [f'`{f["parametro"]}`', util.con_pct(f'{util.pct_corto(f["rango"][0])}–{util.pct_corto(f["rango"][1])}')]
            for i, k in enumerate(ms):
                fila.append(util.pp(f[k]['mu_estrella']))
                if i == 0:
                    fila.append(util.pp(f[k]['sigma']))
            filas.append(fila)
        w(_tabla(cab, filas))

    # Hipótesis
    if len(res['hipotesis']) > 1:
        w('')
        w(T('## Hipótesis: qué cambia si se arregla'))
        w('')
        w(T('Cada arreglo sobre la misma población de {0} usuarios.', util.entero(res["tamanos"]["usuarios_hipotesis"])))
        w('')
        con_obj = bool(res.get('objetivos'))
        w(_tabla([T('Escenario')] + [tm[k] for k in principales] + ([T('Logra su objetivo')] if con_obj else []),
                 [[h['texto']] + [util.pct(h[k], 2) for k in principales] +
                  ([util.pct(h['objetivos']['logra'], 2)] if con_obj else []) for h in res['hipotesis'].values()]))

    # Cobertura
    cob = res['cobertura']
    cp, ca, cs = cob['pares'], cob['arcos'], cob['superficies']
    w('')
    w(T('## Cobertura'))
    w('')
    w(_tabla([T('Medida'), T('Resultado'), T('Cómo')], [
        [T('Pares de valores de {0} factores', len(cp["factores"])), T('**{0} de {1}**', cp["cubiertos"], cp["universo"]),
         T('{0} representativos + {1} de cobertura', res["usuarios"]["representativos"], res["usuarios"]["cobertura"])],
        [T('Arcos de la cadena de uso'), T('{0} de {1} con las trazas sorteadas; **{2} de {3}** con las forzadas',
                                        ca["cubiertos_sorteo"], ca["universo"], ca["cubiertos_total"], ca["universo"]),
         T('Camino más probable por cada arco que faltaba')],
        [T('Superficies (rutas, formularios, endpoints y reglas)'),
         T('{0} de {1} en el sorteo; **{2} de {3}** en total; {4} de {5} clases', len(cs["vistas_sorteo"]),
           len(cs["universo"]), len(cs["vistas_total"]), len(cs["universo"]), cs["clases_cubiertas"], cs["clases"]),
         T('Las que faltan, con su clase de equivalencia, abajo')],
    ]))
    if cs['faltan_por_clase']:
        w('')
        for f in cs['faltan_por_clase']:
            por = ', '.join(f'`{x}`' for x in f['cubierta_por'][:3])
            clase = T('regla {0}', f['clase'][6:]) if f['clase'].startswith('regla ') else f['clase']
            w(f'- `{f["superficie"]}` ({clase}): ' +
              (T('cubierta por su clase ({0}).', por) if f['cubierta_por'] else T('**sin cubrir, ni por clase**.')))

    # Fidelidad
    fid = res['fidelidad']
    w('')
    w(T('## Fidelidad del generador'))
    w('')
    w(T('¿Reproduce la red lo que se declaró? No dice si los pesos son correctos: dice que el generador hace lo que '
        'el modelo declara (F12: |declarada − muestra| ≤ 3σ).'))
    w('')
    if fid['declaradas']:
        w(_tabla([T('Variable'), T('Declarada'), T('En la muestra'), 'n', T('Dentro de 3σ')],
                 [[f['variable'], util.pct(f['declarada'], 2), '—' if f['muestra'] is None else util.pct(f['muestra'], 2),
                   util.entero(f['n']), T('sí') if f['dentro'] else T('**no**')] for f in fid['declaradas']]))
        w('')
    a = fid['automatica']
    w(T('Revisión automática de cada caso de la red: {0} valores, {1} fuera de 3σ.', a["revisadas"], a["fuera"]))
    for f in a['fuera_de_rango'][:10]:
        w(T('- **{0}**, caso {1}, «{2}»: declarada {3}, muestra {4} (n = {5}).', f["variable"], f["caso"], f["valor"],
            util.pct(f["declarada"], 2), util.pct(f["muestra"], 2), util.entero(f["n"])))
    viol = res['restricciones']
    w('')
    w(T('Restricciones duras: {0} revisadas sobre los {1} usuarios, {2} violaciones.', viol["revisadas"],
        res["usuarios"]["total"], len(viol["violaciones"])))

    # Coherencia de las personas: con [personas], si hubo revisión; con [[coherencia]], cada cota.
    if modelo.personas or res.get('coherencia'):
        w('')
        w(T('## Coherencia de las personas'))
        if modelo.personas:
            w('')
            w(REV.frase(revision).replace(T(REV.SIN_REVISION), f'**{T(REV.SIN_REVISION)}**', 1))
    if res.get('coherencia'):
        w('')
        w(T('Cada cota acota P(expr | dado) sobre la población grande. F18: se viola si la muestra pasa la cota por '
            'más de 3·√(p(1−p)/n).'))
        w('')
        w(_tabla(['Id', T('Qué dice'), T('Cota'), T('En la población'), 'n', T('Dentro')],
                 [[c['id'], c['texto'], _cota(c), '—' if c['muestra'] is None else util.pct(c['muestra']),
                   util.entero(c['n']), _dentro(c)] for c in res['coherencia']]))

    # Evidencia
    if evidencia:
        r = evidencia['resumen']
        w('')
        w(T('## Evidencia'))
        w('')
        estados = estados_evidencia(r)
        prec = evidencia.get('precision')
        otros = ''.join(T(' y {0}', f'`{x["nombre"]}` @ `{(x["commit_actual"] or "—")[:7]}`')
                        for x in evidencia.get('relacionados', []))
        w(T('{0} citas ({1} distintas) verificadas contra `{2}`{3}: {4}.', r["citas"], r["unicas"],
            (evidencia.get("commit_actual") or "—")[:7], otros, estados) + (T(' Precisión automática: {0}.', util.pct(prec)) if prec is not None else ''))
        malas = [c for c in evidencia['citas'] if c['estado'] != 'vigente']
        vistas = set()
        for c in malas:
            if (c['cita'], c['estado']) in vistas:
                continue
            vistas.add((c['cita'], c['estado']))
            extra = f' → `{c["nueva_cita"]}`' if c.get('nueva_cita') else ''
            w(T('- `{0}` ({1}{2}): {3}. En {4}.', c["cita"], T(c["estado"]), extra, c.get("motivo", ""), c["origen"]))

    # Fuentes
    w('')
    w(T('## Fuentes de los pesos'))
    w('')
    conteo = {}
    for x in modelo.parametros + modelo.distribuciones:
        if getattr(x, 'interruptor', False):
            continue
        conteo[x.fuente[0]] = conteo.get(x.fuente[0], 0) + 1
    nombres = {'ancla': N('{0} anclas públicas'), 'prior': N('{0} priors elicitados'),
               'codigo': N('{0} fijados por el código'), 'definicion': N('{0} por definición')}
    w(T('Parámetros y distribuciones por fuente: ') +
      ', '.join(T(nombres[k], v) for k, v in sorted(conteo.items(), key=lambda kv: -kv[1])) + T('.'))
    if elicitacion:
        k = elicitacion.get('k')
        jmax = elicitacion.get('jsd_max')
        w('')
        w(T('Elicitación: K = {0}.', k) + (T(' Divergencia de Jensen-Shannon máxima entre elicitaciones: {0} (umbral 0,05).',
                                        util.dec(jmax, 3)) if jmax is not None else T(' Con K = 1 no hay estabilidad que '
                                                                                  'medir.')))
    usadas = modelo.anclas_usadas()
    if usadas:
        w('')
        filas = []
        for aid in sorted(usadas):
            dato = anclas.get(aid)
            if dato is None:
                filas.append([f'`{aid}`', T('**no está en la corrida**'), '—', '—', ', '.join(sorted(usadas[aid]))])
                continue
            an, estado, vence = dato
            url = an.get('url', '')
            como_ancla = sorted(i for i in usadas[aid] if getattr(modelo.param.get(i) or modelo.dist.get(i), 'fuente', None) == ('ancla', aid))
            informa = sorted(set(usadas[aid]) - set(como_ancla))
            uso = '; '.join(x for x in ((T('ancla de ') + ', '.join(como_ancla)) if como_ancla else '',
                                         (T('informa ') + ', '.join(informa)) if informa else '') if x)
            filas.append([f'`{aid}`', f'[{an.get("titulo", an.get("fuente", aid))}]({url})' if url else an.get('titulo', ''),
                          str(an.get('consultado', '—')), f'{vence} ({T(estado)})' if vence else T(estado), uso])
        w(_tabla([T('Ancla'), T('Fuente'), T('Consultada'), T('Vence'), T('Uso')], filas))

    # Hallazgos
    if hallazgos:
        w('')
        w(T('## Hallazgos'))
        w('')
        filas = []
        for h in hallazgos:
            resumen, err = resolver(h.get('resumen', ''), espacio)
            errores += [f'hallazgo {h.get("id")}: {e}' for e in err]
            filas.append([h.get('id', ''), h.get('regla', '—'), h.get('estado', '—'),
                          ', '.join(h.get('perfiles', [])) or '—', resumen])
        w(_tabla([T('Hallazgo'), T('Regla'), T('Estado'), T('Perfiles'), T('Resumen')], filas))

    # Anexos
    w('')
    w(T('## Anexo A: usuarios'))
    w('')
    w(T('Los atributos los sortea el motor con la semilla; los nombres son sintéticos y el relato, si lo hay, se '
        'escribió después, solo con esos atributos.'))
    w('')
    relato = {r['id']: r for r in (relatos or [])}
    pm = principales[0]
    f_metrica = next(x for x in modelo.metricas if x['id'] == pm)
    from .muestreo import compilar_metricas, metricas as _met
    fs = [f for f in compilar_metricas(modelo) if f[0] == pm]
    desenlace = {t['id']: t['desenlace'] for t in trazas if not t['forzada']}
    moda = {}
    for k in (usuarios[0]['factores'] if usuarios else {}):
        cuenta = {}
        for x in usuarios:
            cuenta[str(x['factores'][k])] = cuenta.get(str(x['factores'][k]), 0) + 1
        moda[k] = sorted(cuenta.items(), key=lambda kv: (-kv[1], kv[0]))[0][0]
    filas = []
    for x in usuarios:
        peso = '—' if x['peso'] is None else util.cientifica(x['peso'])
        fac = ', '.join(f'{k}={v}' for k, v in x['factores'].items() if str(v) != moda[k]) or '—'
        r = relato.get(x['id'])
        texto_relato = '—'
        if r:
            texto_relato = r.get('texto', '')
            if r.get('huella') and r['huella'] != x['huella']:
                texto_relato = T('*(desactualizado: el usuario cambió)* {0}', texto_relato)
        filas.append([x['id'], T(x['tipo']), peso, x['perfil'], x['nombre'] or '—', fac,
                      res['textos_desenlaces'].get(desenlace.get(x['id']), '—'),
                      util.pct(_met(fs, x['esperado'])[pm]), texto_relato])
    w(_tabla(['Id', T('Cómo se creó'), T('Peso p/q'), T('Perfil'), T('Nombre (sintético)'), T('Lo distinto (factores)'), T('Desenlace '
                                                                                                            'sorteado'),
              f'{f_metrica["texto"]} esperado', T('Relato')], filas))
    w('')
    w(T('## Anexo B: trazas sorteadas'))
    w('')
    w(T('Cada paso separa la acción (sorteada), la consecuencia (la regla del código) y la percepción (las cuatro '
        'preguntas del recorrido cognitivo; «—» quiere decir que las cuatro dan «sí»).'))
    for t in trazas:
        if t['forzada']:
            continue
        w('')
        w(T('#### {0} · {1} · P(camino) = {2}', t["id"], res["textos_desenlaces"].get(t["desenlace"], t["desenlace"]),
            util.num(t["prob_camino"])))
        w('')
        filas = []
        for i, p in enumerate(t['pasos'], 1):
            ev = f'{p["regla"]}: ' + ', '.join(f'`{e}`' for e in (p['evidencia'] or [])[:2]) if p['regla'] else ''
            cw = '—' if all(c == 'sí' for c in p['cw']) else '/'.join(T(c) for c in p['cw'])
            filas.append([i, p['estado'], '—' if p['sorteo'] is None else util.num(p['sorteo']), util.num(p['prob']),
                          p['accion'] + (f' ↳ *{p["nota_cw"]}*' if p['nota_cw'] else ''), ev, cw])
        w(_tabla(['#', T('Estado'), T('Sorteo'), T('P'), T('Acción'), T('Regla y evidencia'), 'CW'], filas))
    forz = [t for t in trazas if t['forzada']]
    if forz:
        w('')
        w(T('## Anexo C: trazas forzadas'))
        w('')
        w(T('Por cada arco que las trazas sorteadas no recorrieron, el camino más probable que pasa por él (F15).'))
        w('')
        w(_tabla([T('Arco que faltaba'), T('Usuario'), T('P(camino)'), T('Desenlace'), T('Camino')],
                 [[f'{t["arco"][0]}: {t["arco"][1]}', t['id'], util.num(t['prob_camino'], 2),
                   res['textos_desenlaces'].get(t['desenlace'], t['desenlace']),
                   ' → '.join(p['accion'] for p in t['pasos'][1:])] for t in forz]))
    return '\n'.join(L) + '\n', errores


def _iv_pp(par, d=2):
    return '—' if not par else T('{0} a {1}', util.pp(par[0], d), util.pp(par[1], d))


def tablas_contagio(res, principales):
    """Las tablas de la sección de contagio, las mismas en informe.md y en informe.html: [(título, cabecera, filas)]."""
    c = res['contagio']
    tm = res['textos_metricas']
    tablas = []
    filas = [[tm[k], util.pct(x['sin'], 2), util.pct(x['con'], 2), _iv_pp(x.get('con_p5_p95')),
              util.pp(x['diferencia']), _iv_pp(x.get('diferencia_p5_p95'))] for k, x in c['metricas'].items()]
    if c.get('objetivos'):
        ob = c['objetivos']
        filas.append([T(P.TEXTOS_CATEGORIAS['logra']), util.pct(ob['sin']['logra'], 2), util.pct(ob['con']['logra'], 2),
                      _iv_pp(ob.get('con_p5_p95', {}).get('logra')), util.pp(ob['con']['logra'] - ob['sin']['logra']),
                      '—'])
    tablas.append((None, [T('Métrica'), T('Sin contagio'), T('Con contagio (ronda {0})', c["rondas"]), T('p5–p95 con contagio '
                                                                                              '(pp)'),
                          T('Diferencia (pp)'), T('p5–p95 de la diferencia (pp)')], filas))
    tablas.append((T('Ronda a ronda'), [T('Ronda'), T('Llega sin opinión'), T('Llega con opinión favorable'),
                                      T('Llega con opinión adversa')] + [tm[k] for k in principales],
                   [[r['ronda']] + [util.pct(r['previa'][p]) for p in ('ninguna', 'favorable', 'adversa')] +
                    [util.pct(r['metricas'][k], 2) for k in principales] for r in c['por_ronda']]))
    af = c['afecta']
    filas = [[T('Todas las llegadas'), util.pct(af['p']), util.dec(af['favorable'], 3), util.dec(af['adversa'], 3)]]
    filas += [[f'{s} · {res["perfiles"][s]["nombre"]}', util.pct(x['p']), util.dec(x['favorable'], 3),
               util.dec(x['adversa'], 3)] for s, x in af['perfiles'].items() if s in res['perfiles']]
    tablas.append((T('Quién afecta a otros (F19)'), [T('Perfil'), T('P(afecta a alguien)'), T('Convence a favor (personas)'),
                                                  T('Convence en contra (personas)')], filas))
    textos_reglas = {r: x['texto'] for r, x in res['reglas'].items()}
    rob = c.get('robustez')
    tablas.append((T('Qué se cuenta en contra'), [T('Regla'), T('Qué pasa'), T('Convence en contra (de cada 1.000 llegadas)')] +
                   ([T('1.ª en {0} sorteos', rob["n"]), T('Entre las 3 primeras')] if rob else []),
                   [[r, textos_reglas.get(r, T('Un desenlace adverso que ninguna regla explica') if r == 'sin_regla' else ''),
                     util.mil(x['adversa'])] +
                    ([util.pct(rob['top1'].get(r, 0)), util.pct(rob['top3'].get(r, 0))] if rob and r != 'sin_regla'
                     else ['—', '—'] if rob else [])
                    for r, x in c['reglas'].items()]))
    if len(c['hipotesis']) > 1:
        con_obj = any('objetivos' in h for h in c['hipotesis'].values())
        tablas.append((T('Hipótesis con contagio'), [T('Escenario')] + [tm[k] for k in principales] +
                       ([T('Logra su objetivo')] if con_obj else []),
                       [[h['texto']] + [util.pct(h['con'][k], 2) for k in principales] +
                        ([util.pct(h['objetivos']['con']['logra'], 2)] if con_obj else [])
                        for h in c['hipotesis'].values()]))
    if c['morris']:
        ms = [k for k in c['morris'][0] if k not in ('parametro', 'rango')]
        tablas.append((T('Qué supuesto del contagio conviene medir'), [T('Supuesto'), T('Rango probado')] +
                       [T('μ* sobre {0} (pp)', en_frase(tm.get(k, k))) for k in ms],
                       [[f'`{f["parametro"]}`', util.con_pct(f'{util.pct_corto(f["rango"][0])}–{util.pct_corto(f["rango"][1])}')] +
                        [util.pp(f[k]['mu_estrella']) for k in ms] for f in c['morris']]))
    return tablas


def textos_contagio(res):
    """(introducción, comprobación): los dos párrafos de la sección, sin cifras escritas a mano."""
    c = res['contagio']
    intro = (T('Cada persona sale con una opinión según cómo le fue y puede contarla. Cada ronda llega una cohorte '
               'nueva que pudo oírla, y la cadena la lee como `opinion_previa`. La ronda 0 es el modelo sin contagio; '
               'aquí van {0} rondas (F20). Cuánto se cuenta y cuánto convence son supuestos con rango: la diferencia '
               'describe el modelo, no el mercado.', c["rondas"]))
    if not c['lee']:
        intro += T(' **La cadena no lee `opinion_previa`:** las opiniones se cuentan, pero no cambian lo que hace '
                   'nadie.')
    k = c['comprobacion']
    comp = (T('Comprobación: la fórmula se comparó con una simulación de {0} personas por cohorte y {1} repeticiones '
              '(semilla s + 9). La mayor diferencia es de {2} errores estándar', util.entero(k["personas"]),
              k["repeticiones"], util.dec(k["max_z"], 1)) + (T('.') if k['dentro'] else T(': **pasa de 3, revisa el modelo de contagio.**')))
    return intro, comp


def seccion_contagio(res, principales):
    intro, comp = textos_contagio(res)
    L = ['', T('## Opinión y contagio'), '', intro]
    for titulo, cab, filas in tablas_contagio(res, principales):
        L += [''] + ([f'### {titulo}', ''] if titulo else []) + [_tabla(cab, filas)]
    return L + ['', comp]


def nota_comprobacion(comp):
    return (T('«¿Ocurre?» sale de `statfish-comprobar`: el flujo normal y el flujo con la condición, {0} veces cada '
              'uno en un navegador. Confirma que el mecanismo existe, no con qué frecuencia.', comp["veces"]))


def issues(res, ctx, hallazgos, comprobacion=None):
    """Borradores de issue: ({id: texto}, [{id, titulo, archivo, etiquetas}], errores), con los marcadores resueltos.

    Con comprobación o `clase`, cada borrador cierra con la clase del hallazgo, cómo reproducirlo y cuándo está listo.
    Cada borrador sale con sus etiquetas (ver comprobacion.etiquetas). Lo clasificado como `no_es_falla` no deja
    borrador.
    """
    espacio = dict(res)
    espacio['contexto'] = ctx
    salida, indice, errores = {}, [], []
    for h in hallazgos:
        if not COM.deja_borrador(h):
            continue
        cuerpo, err = resolver(h['cuerpo'].strip(), espacio)
        errores += [f'hallazgo {h.get("id")}: {e}' for e in err]
        titulo, err = resolver(h.get('titulo', h.get('id', '')), espacio)
        errores += [f'hallazgo {h.get("id")}: {e}' for e in err]
        cierre = COM.seccion_issue(comprobacion, h.get('regla'), h.get('clase')) \
            if comprobacion or h.get('clase') else ''
        salida[h['id']] = f'# {titulo}\n\n{cuerpo}\n' + (f'\n{cierre}\n' if cierre else '')
        indice.append({'id': h['id'], 'titulo': titulo, 'archivo': f'salida/issues/{h["id"]}.md',
                       'etiquetas': COM.etiquetas(h)})
    return salida, sorted(indice, key=lambda x: x['id']), errores
