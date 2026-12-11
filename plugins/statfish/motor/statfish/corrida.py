"""Orquestación de `statfish correr`: del modelo a salida/*.json, informe.md y manifiesto.json.

Todo sale de la semilla: cada etapa usa su propio generador (semilla + desplazamiento fijo), así que
cambiar el tamaño de una etapa no cambia los sorteos de las demás.
"""
import hashlib
import json
import os
import platform
import random
import sys
import time

from . import cadena as C
from . import cobertura as CO
from . import contagio as CT
from . import imagen as IMG
from . import incertidumbre as I
from . import modelo as M
from . import muestreo as MU
from . import personas as P
from . import red as R
from . import sensibilidad as S
from . import util
from . import visual as VIS
from .idiomas import T

# Desplazamientos de semilla por etapa (los del caso Volutus; fijos para siempre).
SEMILLA_REPRESENTATIVOS = 0
SEMILLA_POBLACION = 1
SEMILLA_COBERTURA = 2
SEMILLA_NOMBRES = 3
SEMILLA_INCERTIDUMBRE_USUARIOS = 4
SEMILLA_INCERTIDUMBRE_PARAMETROS = 5
SEMILLA_MORRIS = 6
SEMILLA_HIPOTESIS = 7
SEMILLA_PANTALLAS = 8   # statfish pantallas: la muestra con que se eligen los tamaños a renderizar
SEMILLA_CONTAGIO = 9    # la simulación de agentes que comprueba F20
SEMILLA_MORRIS_CONTAGIO = 10
# La traza sorteada del usuario i (1, 2, …) usa la semilla × 100 + i.

ESCALA_RAPIDA = {'poblacion': 10, 'sorteos_parametros': 4, 'usuarios_incertidumbre': 3, 'usuarios_hipotesis': 4,
                 'candidatos_universo': 3, 'candidatos_por_vuelta': 3, 'universo_arcos': 4,
                 'trayectorias': 2, 'usuarios_morris': 4, 'agentes_contagio': 4, 'repeticiones_contagio': 4}

SALIDAS = ('salida/usuarios.json', 'salida/trazas.json', 'salida/resultados.json')


class Bitacora:
    def __init__(self, silencioso=False):
        self.t0 = time.time()
        self.silencioso = silencioso

    def __call__(self, msg):
        if not self.silencioso:
            print(f'[{time.time() - self.t0:6.1f} s] {msg}', file=sys.stderr, flush=True)


def tamanos(m, rapido=False):
    t = {
        'poblacion': m.corrida['poblacion'],
        'representativos': m.corrida['representativos'],
        'sorteos_parametros': m.corrida['sorteos_parametros'],
        'usuarios_incertidumbre': m.corrida['usuarios_incertidumbre'],
        'usuarios_hipotesis': m.corrida['usuarios_hipotesis'],
        'candidatos_universo': m.cobertura['candidatos_universo'],
        'candidatos_por_vuelta': m.cobertura['candidatos_por_vuelta'],
        'universo_arcos': m.cobertura['universo_arcos'],
        'trayectorias': m.sensibilidad['trayectorias'],
        'niveles': m.sensibilidad['niveles'],
        'usuarios_morris': m.sensibilidad['usuarios'],
    }
    if m.contagio:
        # Solo con [contagio]: sin la sección, resultados.json no cambia.
        t['agentes_contagio'] = m.contagio['agentes']
        t['repeticiones_contagio'] = m.contagio['repeticiones']
    if rapido:
        for k, d in ESCALA_RAPIDA.items():
            if k in t:
                t[k] = max(2 if k == 'repeticiones_contagio' else 1, t[k] // d)
    t['usuarios_morris'] = min(t['usuarios_morris'], t['usuarios_incertidumbre'])
    t['universo_arcos'] = min(t['universo_arcos'], t['candidatos_universo'])
    return t


def huella(atributos):
    texto = json.dumps(atributos, ensure_ascii=False, sort_keys=True)
    return hashlib.sha256(texto.encode('utf-8')).hexdigest()[:12]


def calcular(m, semilla=None, rapido=False, bitacora=None, etapas=None):
    """Corre el modelo completo y devuelve los objetos de salida (sin escribir nada)."""
    log = bitacora or Bitacora(silencioso=True)
    semilla = m.corrida['semilla'] if semilla is None else semilla
    tam = tamanos(m, rapido)
    red = R.Red(m)
    cad = C.Cadena(m)
    fs = MU.compilar_metricas(m)
    t50 = M.theta_p50(m)
    tq = M.theta_aplanado(m)
    ids_metricas = [x['id'] for x in m.metricas]
    perdida = set(m.cadena['perdida'])

    # 1. Población grande con los parámetros en p50: desenlaces exactos, marginales y fidelidad.
    log(T('población de {0} usuarios', util.entero(tam["poblacion"])))
    US = red.uniformes(random.Random(semilla + SEMILLA_POBLACION), tam['poblacion'])
    reg = MU.RegistroFidelidad(m)
    pob = MU.poblacion(red, cad, m, t50, US, registro=reg)
    fidelidad = reg.resultado(t50)
    fichas = reg.fichas.resultado() if reg.fichas else None
    coherencia = reg.coherencia.resultado() if reg.coherencia else None
    clas = P.Clasificador(m)
    ct = CT.Contagio(m, red, cad) if m.contagio else None
    if ct:
        log(T('contagio: {0} rondas sobre la misma población', ct.rondas))
        datos_c = ct.preparar(US, t50, clas, reglas=True)
        contagio = {'p50': ct.correr(datos_c)[0], 'medias': ct.medias(datos_c)}
        contagio['afecta'], contagio['reglas'] = _afecta(ct, datos_c, contagio['medias'], red, m)
        n_ag = min(tam['agentes_contagio'], len(datos_c))
        log(T('contagio: comprobación con {0} personas × {1} repeticiones', util.entero(n_ag),
              tam["repeticiones_contagio"]))
        contagio['comprobacion'] = CT.comprobar(ct, datos_c[:n_ag], ct.rondas, tam['repeticiones_contagio'],
                                                random.Random(semilla + SEMILLA_CONTAGIO))
        del datos_c
    del US

    # 2. Representativos.
    usuarios = MU.representativos(red, t50, random.Random(semilla + SEMILLA_REPRESENTATIVOS), tam['representativos'])

    # 3. Cobertura por pares (AETG) con la red aplanada.
    log(T('cobertura por pares'))
    rng_c = random.Random(semilla + SEMILLA_COBERTURA)
    universo, cubiertos, candidatos, nuevos = CO.cubrir_pares(
        red, t50, tq, rng_c, usuarios, tam['candidatos_universo'], tam['candidatos_por_vuelta'])
    usuarios += nuevos
    cobertura_pares = {'factores': [f['id'] for f in m.factores], 'universo': len(universo),
                       'cubiertos': len(cubiertos & universo),
                       'faltan': sorted([list(p) for p in universo - cubiertos])}

    # 4. Nombres, perfiles, desenlace esperado y trazas sorteadas.
    rng_nombres = random.Random(semilla + SEMILLA_NOMBRES)
    nombres_usados = set()
    MU.nombrar(m, usuarios, rng_nombres, nombres_usados)
    trazas = []
    arcos_cubiertos = set()
    vistas = set()

    def trazar_usuarios(desde):
        for i, x in enumerate(usuarios[desde:], desde + 1):
            x['id'] = f'U{i:02d}'
            x['perfil'] = red.perfil(x['u'])
            acum, _ = cad.evaluar(x['u'], t50)
            x['esperado'] = {d: round(acum.get(d, 0), 4) for d in m.cadena['desenlaces']}
            if clas:
                x['objetivo'] = {k: round(v, 4) for k, v in clas.categorias(x['u'], acum).items()}
            if reg.coherencia:
                x['coherencia'] = reg.coherencia.rozadas(x['u'])
            pasos, d, pc = cad.trazar(x['u'], t50, random.Random(semilla * 100 + i))
            trazas.append({'id': x['id'], 'forzada': False, 'pasos': pasos, 'desenlace': d, 'prob_camino': pc})
            arcos_cubiertos.update(tuple(p['arco']) for p in pasos)
            vistas.update(CO.superficies_de(red, x['u'], pasos))

    trazar_usuarios(0)

    # 5. Arcos: universo alcanzable y trazas forzadas para los que faltan (F15).
    log(T('cobertura de arcos'))
    arcos, por_candidato = CO.universo_arcos(red, cad, t50, tq, candidatos[:tam['universo_arcos']])
    del candidatos
    faltan_arcos = arcos - arcos_cubiertos
    forzadas = CO.forzar_arcos(cad, t50, usuarios, faltan_arcos)
    for t in forzadas:
        arcos_cubiertos.update(tuple(p['arco']) for p in t['pasos'])
    # Si ningún usuario alcanza un arco, se suma un usuario de q que lo alcance y se fuerza su camino.
    restantes = arcos - arcos_cubiertos
    if restantes:
        extra = CO.usuarios_para_arcos(red, t50, tq, por_candidato, restantes)
        if extra:
            desde = len(usuarios)
            usuarios += extra
            MU.nombrar(m, extra, rng_nombres, nombres_usados)
            trazar_usuarios(desde)
            mas = CO.forzar_arcos(cad, t50, usuarios, arcos - arcos_cubiertos)
            for t in mas:
                arcos_cubiertos.update(tuple(p['arco']) for p in t['pasos'])
            forzadas += mas
    del por_candidato
    faltan_arcos = arcos - {a for t in trazas for a in (tuple(p['arco']) for p in t['pasos'])}
    vistas_total = set(vistas)
    por_id = {x['id']: x for x in usuarios}
    for t in forzadas:
        vistas_total |= CO.superficies_de(red, por_id[t['id']]['u'], t['pasos'])
    cobertura_arcos = {'universo': len(arcos), 'cubiertos_sorteo': len(arcos - faltan_arcos),
                       'cubiertos_total': len(arcos & arcos_cubiertos),
                       'faltan': sorted([list(a) for a in arcos - arcos_cubiertos])}
    clases = CO.universo_superficies(m)
    cobertura_superficies = CO.resumen_superficies(clases, vistas, vistas_total)

    # 6. Incertidumbre: S sorteos de los parámetros sobre la misma población (números comunes).
    log(T('incertidumbre: {0} sorteos × {1} usuarios', tam["sorteos_parametros"], util.entero(tam["usuarios_incertidumbre"])))
    US_i = red.uniformes(random.Random(semilla + SEMILLA_INCERTIDUMBRE_USUARIOS), tam['usuarios_incertidumbre'])
    rng_t = random.Random(semilla + SEMILLA_INCERTIDUMBRE_PARAMETROS)
    corridas, perd_sorteos, fric_sorteos, contagio_sorteos = [], [], [], []
    for _ in range(tam['sorteos_parametros']):
        tt = M.theta_sorteado(m, rng_t)
        r = MU.poblacion(red, cad, m, tt, US_i)
        fila = MU.metricas(fs, r['desenlaces'])
        fila.update({'masa_' + s: v for s, v in r['masa'].items()})
        if clas:
            fila.update({'objetivo_' + k: v for k, v in r['objetivos'].items()})
            for s, cs in r['por_perfil_objetivos'].items():
                fila.update({f'objetivo_{k}_{s}': v for k, v in cs.items()})
        corridas.append(fila)
        if ct:
            datos_t = ct.preparar(US_i, tt, clas, reglas=True)
            _, reglas_t = _afecta(ct, datos_t, ct.medias(datos_t), red, m)
            contagio_sorteos.append({**_final(ct, fs, datos_t),
                                     'reglas': {r: x['adversa'] for r, x in reglas_t.items() if r != 'sin_regla'}})
        perd, fric = {}, {}
        for (regla, d), v in r['por_regla'].items():
            if d in perdida:
                perd[regla] = perd.get(regla, 0.0) + v
            fric[regla] = fric.get(regla, 0.0) + v
        perd_sorteos.append(perd)
        fric_sorteos.append(fric)
    intervalos = {k: I.intervalo([c[k] for c in corridas]) for k in corridas[0]} if corridas else {}
    rob_p = I.robustez(perd_sorteos)
    rob_f = I.robustez(fric_sorteos)
    robustez = {'n': rob_p['n'], 'top1_perdida': rob_p['top1'], 'top3_perdida': rob_p['top3'],
                'top3_friccion': rob_f['top3']}

    # 7. Sensibilidad (Morris) sobre los primeros usuarios de la misma población.
    morris = []
    sens = m.sensibilidad
    if sens.get('parametros'):
        log(T('Morris: {0} trayectorias × {1} puntos', tam["trayectorias"], len(sens["parametros"]) + 1))
        US_m = US_i[:tam['usuarios_morris']]
        metricas_m = sens.get('metricas') or ids_metricas
        evaluar = lambda th: MU.metricas(fs, MU.poblacion(red, cad, m, th, US_m)['desenlaces'])
        morris = S.morris(evaluar, m, sens['parametros'], metricas_m, tam['trayectorias'], tam['niveles'],
                          random.Random(semilla + SEMILLA_MORRIS), t50)
        clave = sens.get('ordenar_por') or metricas_m[0]
        morris.sort(key=lambda f: -f[clave]['mu_estrella'])
    morris_c = []
    if ct and CT.parametros_sensibilidad(m):
        params_c = CT.parametros_sensibilidad(m)
        log(T('Morris del contagio: {0} trayectorias × {1} puntos', tam["trayectorias"], len(params_c) + 1))
        US_m = US_i[:tam['usuarios_morris']]
        metricas_m = sens.get('metricas') or ids_metricas
        evaluar_c = lambda th: _final(ct, fs, ct.preparar(US_m, th))['con']
        morris_c = S.morris(evaluar_c, m, params_c, metricas_m, tam['trayectorias'], tam['niveles'],
                            random.Random(semilla + SEMILLA_MORRIS_CONTAGIO), t50)
        clave = sens.get('ordenar_por') or metricas_m[0]
        morris_c.sort(key=lambda f: -f[clave]['mu_estrella'])
    del US_i

    # 8. Hipótesis: qué cambia si se arregla, con la misma población.
    log(T('hipótesis: {0} sobre {1} usuarios', len(m.hipotesis), util.entero(tam["usuarios_hipotesis"])))
    US_h = red.uniformes(random.Random(semilla + SEMILLA_HIPOTESIS), tam['usuarios_hipotesis'])

    def con_objetivos(r):
        return {'objetivos': r['objetivos']} if clas else {}

    r = MU.poblacion(red, cad, m, t50, US_h)
    hipotesis = {'base': {'texto': T('Hoy (modelo)'), 'cambios': {}, **MU.metricas(fs, r['desenlaces']),
                          **con_objetivos(r)}}
    hipotesis_c = {'base': _final(ct, fs, ct.preparar(US_h, t50, clas))} if ct else {}
    for h in m.hipotesis:
        th = t50.con(h['cambios'])
        r = MU.poblacion(red, cad, m, th, US_h)
        hipotesis[h['id']] = {'texto': h['texto'], 'cambios': h['cambios'], **MU.metricas(fs, r['desenlaces']),
                              **con_objetivos(r)}
        if ct:
            hipotesis_c[h['id']] = _final(ct, fs, ct.preparar(US_h, th, clas))
    del US_h

    # Restricciones sobre los usuarios creados.
    violaciones = []
    for x in usuarios:
        for i in red.restricciones(x['u']):
            violaciones.append({'usuario': x['id'], 'restriccion': m.restricciones[i]['texto']})

    resultados = armar_resultados(m, semilla, tam, rapido, fs, pob, fidelidad, intervalos, robustez, morris,
                                  hipotesis, cobertura_pares, cobertura_arcos, cobertura_superficies,
                                  violaciones, usuarios, trazas, fichas=fichas, coherencia=coherencia)
    medias_c = None
    if ct:
        medias_c = contagio['medias']
        resultados['contagio'] = armar_contagio(m, fs, ct, contagio, contagio_sorteos, morris_c, hipotesis_c,
                                                hipotesis)
    # Evidencia visual (F16 en p50): P(encuentra) de cada elemento del guion y la ventana de cada ficha.
    visual = VIS.resumen(m, t50, fichas)
    if visual is not None:
        resultados['visual'] = visual
    salida_usuarios = []
    for x in usuarios:
        fila = {
            'id': x['id'], 'tipo': x['tipo'], 'peso': x['peso'], 'perfil': x['perfil'], 'nombre': x['nombre'],
            'nuevos_pares': x.get('nuevos_pares'), 'logp': x['logp'], 'huella': huella(x['u']),
            'atributos': x['u'], 'factores': {k: v for k, v in red.factores(x['u']).items()},
            'esperado': x['esperado'],
        }
        if 'objetivo' in x:
            fila['objetivo'] = x['objetivo']
        if 'coherencia' in x:
            fila['coherencia'] = x['coherencia']
        if m.visual is not None:
            fila['ventana'] = m.visual.ventana(x['u'])
        if ct:
            p, conv = ct.afecta(ct.usuario(x['u'], t50), medias_c)
            fila['afecta'] = {'p': p, **dict(zip(CT.OPINIONES, conv))}
        salida_usuarios.append(fila)
    log(T('listo'))
    return {'usuarios': salida_usuarios, 'trazas': trazas + forzadas, 'resultados': resultados,
            'visual': VIS.salidas(m, t50)}


def _final(ct, fs, datos):
    """Las métricas de la última ronda (con contagio) y de la ronda 0 (sin), y las categorías de la última."""
    rondas, _ = ct.correr(datos)
    salida = {'sin': MU.metricas(fs, rondas[0]['desenlaces']), 'con': MU.metricas(fs, rondas[-1]['desenlaces'])}
    if 'objetivos' in rondas[-1]:
        salida['objetivos'] = {'sin': rondas[0]['objetivos'], 'con': rondas[-1]['objetivos']}
    return salida


def _afecta(ct, datos, medias, red, m):
    """F19 por perfil, y a cuántos convence en contra cada regla de fricción: por cada llegada."""
    perfiles = {p['id']: [0, 0.0, 0.0, 0.0] for p in m.perfiles}
    total = [0.0, 0.0, 0.0]
    reglas = {}
    for x in datos:
        p, conv = ct.afecta(x, medias)
        acc = perfiles[x.perfil]
        acc[0] += 1
        for i, v in enumerate((p,) + conv):
            acc[1 + i] += v
            total[i] += v
        # Cada mensaje adverso se atribuye como su desenlace (F8): a la última fricción del camino, o a ninguna.
        sb = ct.oyente(x, medias)[1]
        por_mensaje = x.c[1] * x.a[1] * x.v[1] * sb
        atribuido = 0.0
        for regla, q in x.reglas.items():
            if regla is not None:
                reglas[regla] = reglas.get(regla, 0.0) + q * por_mensaje
                atribuido += q
        resto = (x.op[0][1] - atribuido) * por_mensaje
        if resto > 1e-15:
            reglas['sin_regla'] = reglas.get('sin_regla', 0.0) + resto
    n = len(datos)
    claves = ('p',) + CT.OPINIONES
    afecta = {**{k: total[i] / n for i, k in enumerate(claves)},
              'perfiles': {s: {k: acc[1 + i] / max(acc[0], 1) for i, k in enumerate(claves)}
                           for s, acc in sorted(perfiles.items(), key=lambda kv: _orden_natural(kv[0]))}}
    reglas = {r: {'adversa': v / n} for r, v in sorted(reglas.items(), key=lambda kv: (-kv[1], kv[0]))}
    return afecta, reglas


def armar_contagio(m, fs, ct, contagio, sorteos, morris_c, hipotesis_c, hipotesis):
    rondas = contagio['p50']
    sin, con = MU.metricas(fs, rondas[0]['desenlaces']), MU.metricas(fs, rondas[-1]['desenlaces'])
    metricas = {}
    for k in sin:
        metricas[k] = {'sin': sin[k], 'con': con[k], 'diferencia': con[k] - sin[k]}
        if sorteos:
            metricas[k]['con_p5_p95'] = _p5_p95([x['con'][k] for x in sorteos])
            metricas[k]['diferencia_p5_p95'] = _p5_p95([x['con'][k] - x['sin'][k] for x in sorteos])
    salida = {
        'texto': m.contagio['texto'], 'rondas': ct.rondas, 'lee': ct.lee, 'opinion': dict(m.contagio['opinion']),
        'metricas': metricas,
        'por_ronda': [{'ronda': r['ronda'], 'previa': r['previa'], 'opinion': r['opinion'],
                       'metricas': MU.metricas(fs, r['desenlaces']),
                       **({'objetivos': r['objetivos']} if 'objetivos' in r else {})} for r in rondas],
        'afecta': contagio['afecta'],
        'susceptibilidad_media': dict(zip(CT.OPINIONES, contagio['medias']['total'])),
        'reglas': contagio['reglas'],
        **({'robustez': _robustez_contagio(sorteos)} if sorteos else {}),
        'hipotesis': {h: {'texto': hipotesis[h]['texto'], **x} for h, x in hipotesis_c.items()},
        'morris': morris_c,
        'comprobacion': contagio['comprobacion'],
    }
    if 'objetivos' in rondas[-1]:
        salida['objetivos'] = {'sin': rondas[0]['objetivos'], 'con': rondas[-1]['objetivos']}
        if sorteos:
            salida['objetivos']['con_p5_p95'] = {
                k: _p5_p95([x['objetivos']['con'][k] for x in sorteos]) for k in rondas[-1]['objetivos']}
    return salida


def _robustez_contagio(sorteos):
    """F11 sobre lo que se cuenta en contra: con qué frecuencia cada regla queda 1.ª y entre las 3 primeras."""
    rob = I.robustez([x['reglas'] for x in sorteos])
    return {'n': rob['n'], 'top1': rob['top1'], 'top3': rob['top3']}


def _p5_p95(valores):
    iv = I.intervalo(valores)
    return [iv['p5'], iv['p95']]


def armar_resultados(m, semilla, tam, rapido, fs, pob, fidelidad, intervalos, robustez, morris, hipotesis,
                     cobertura_pares, cobertura_arcos, cobertura_superficies, violaciones, usuarios, trazas,
                     fichas=None, coherencia=None):
    perdida = set(m.cadena['perdida'])
    met = MU.metricas(fs, pob['desenlaces'])
    reglas = {}
    for (regla, d), v in pob['por_regla'].items():
        r = reglas.setdefault(regla or 'sin_regla', {'perdida': 0.0, 'friccion': 0.0, 'por_desenlace': {}})
        if d in perdida:
            r['perdida'] += v
        else:
            r['friccion'] += v
        r['por_desenlace'][d] = r['por_desenlace'].get(d, 0.0) + v
    for rid, r in reglas.items():
        x = m.reglas.get(rid)
        r['texto'] = x.texto if x else ''
        r['total'] = r['perdida'] + r['friccion']
    reglas = dict(sorted(reglas.items(), key=lambda kv: (-(kv[1]['perdida'] + kv[1]['friccion'] / 4), kv[0])))
    perfiles = {}
    for p in sorted(m.perfiles, key=lambda p: _orden_natural(p['id'])):
        s = p['id']
        des = pob['por_perfil'][s]
        mt = MU.metricas(fs, des)
        por_regla = {}
        for (regla, d), v in pob['por_perfil_regla'][s].items():
            r = por_regla.setdefault(regla or 'sin_regla', {'perdida': 0.0, 'friccion': 0.0})
            r['perdida' if d in perdida else 'friccion'] += v
        por_regla = dict(sorted(por_regla.items(), key=lambda kv: (-(kv[1]['perdida'] + kv[1]['friccion']), kv[0])))
        iv = intervalos.get('masa_' + s, {})
        perfiles[s] = {'nombre': p['nombre'], 'masa': pob['masa'][s], 'n': pob['n_perfil'][s],
                       'masa_p5': iv.get('p5'), 'masa_p95': iv.get('p95'),
                       'desenlaces': des, 'metricas': mt, 'reglas': por_regla}
        if m.personas:
            perfiles[s]['texto'] = p['texto']
            perfiles[s]['ficha'] = (fichas or {}).get(s)
        if 'por_perfil_objetivos' in pob:
            perfiles[s]['objetivos'] = {
                k: {'valor': v, 'p5': intervalos.get(f'objetivo_{k}_{s}', {}).get('p5'),
                    'p95': intervalos.get(f'objetivo_{k}_{s}', {}).get('p95')}
                for k, v in pob['por_perfil_objetivos'][s].items()}
    desenlace_traza = {t['id']: t['desenlace'] for t in trazas}
    extra = {}
    if m.personas:
        extra['personas'] = {'dimensiones': m.personas['dims'], 'extras': m.personas['extras'],
                             'depende': m.personas['depende']}
    if 'objetivos' in pob:
        extra['objetivos'] = {
            'categorias': {k: {'valor': v, 'p5': intervalos.get('objetivo_' + k, {}).get('p5'),
                               'p95': intervalos.get('objetivo_' + k, {}).get('p95')}
                           for k, v in pob['objetivos'].items()},
            'textos': {k: T(v) for k, v in P.TEXTOS_CATEGORIAS.items()},
            'por_objetivo': pob['por_objetivo'],
            'cumple': m.cumple,
        }
    if coherencia is not None:
        extra['coherencia'] = coherencia
    return {
        **extra,
        'motor': M.VERSION_MOTOR,
        'modelo': m.nombre,
        'semilla': semilla,
        'rapido': rapido,
        'tamanos': tam,
        'desenlaces': pob['desenlaces'],
        'textos_desenlaces': m.cadena['desenlaces'],
        'metricas': met,
        'textos_metricas': {x['id']: x['texto'] for x in m.metricas},
        'intervalos': intervalos,
        'perfiles': perfiles,
        'reglas': reglas,
        'robustez': robustez,
        'morris': morris,
        'hipotesis': hipotesis,
        'cobertura': {'pares': cobertura_pares, 'arcos': cobertura_arcos, 'superficies': cobertura_superficies},
        'fidelidad': fidelidad,
        'restricciones': {'revisadas': len(m.restricciones), 'violaciones': violaciones},
        'parametros': {x.id: {'p50': x.p50, 'p10': x.p10, 'p90': x.p90,
                              'fuente': ':'.join(y for y in x.fuente if y), 'texto': x.texto}
                       for x in m.parametros},
        'usuarios': {'total': len(usuarios),
                     'representativos': sum(1 for x in usuarios if x['tipo'] == 'representativo'),
                     'cobertura': sum(1 for x in usuarios if x['tipo'] == 'cobertura'),
                     'cobertura_arcos': sum(1 for x in usuarios if x['tipo'] == 'cobertura de arcos'),
                     'por_desenlace': _contar(desenlace_traza.get(x['id']) for x in usuarios)},
    }


def _contar(it):
    c = {}
    for x in it:
        c[x] = c.get(x, 0) + 1
    return dict(sorted(c.items(), key=lambda kv: (-kv[1], kv[0])))


def _orden_natural(texto):
    import re
    return [int(t) if t.isdigit() else t for t in re.split(r'(\d+)', texto)]


# --------------------------------------------------------------------------------------------
# Escritura y manifiesto
# --------------------------------------------------------------------------------------------
def sha256(ruta):
    h = hashlib.sha256()
    with open(ruta, 'rb') as f:
        for bloque in iter(lambda: f.read(1 << 16), b''):
            h.update(bloque)
    return h.hexdigest()


def escribir(ruta, texto):
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    with open(ruta, 'w', encoding='utf-8', newline='\n') as f:
        f.write(texto)


def escribir_bytes(ruta, datos):
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    with open(ruta, 'wb') as f:
        f.write(datos)


def huella_salida(ruta):
    """La huella de una salida: el sha256 del archivo y, en un PNG, el de sus píxeles sin comprimir.

    Los bytes comprimidos de un PNG dependen de la versión de zlib (Python 3.14 en Windows trae zlib-ng); los píxeles
    no. Así `reproducir` compara lo que importa también entre máquinas distintas.
    """
    if ruta.lower().endswith('.png'):
        with open(ruta, 'rb') as f:
            return IMG.huella_png(f.read())
    return sha256(ruta)


def manifiesto(corrida, semilla, rapido, salidas):
    ctx = corrida.contexto()
    entradas = {r: sha256(corrida.ruta(r)) for r in corrida.archivos_entrada() if r != 'manifiesto.json'}
    return {
        'motor': M.VERSION_MOTOR,
        'python': '.'.join(platform.python_version_tuple()[:2]),
        'semilla': semilla,
        'rapido': rapido,
        'fecha': str(ctx.get('corrida', {}).get('fecha', '')),
        'repo': ctx.get('repo', {}).get('nombre', ''),
        'commit': ctx.get('repo', {}).get('commit', ''),
        'entradas': entradas,
        'salidas': {r: huella_salida(corrida.ruta(r)) for r in salidas},
    }
