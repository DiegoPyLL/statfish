#!/usr/bin/env python3
"""Puntúa una corrida sobre banco/roto/ contra banco/clave.toml: recall y precisión por `archivo:línea`, sin LLM.

    python3 banco/puntuar.py <corrida>                 las reglas de fricción del modelo
    python3 banco/puntuar.py <corrida> --candidatos    los lugares que marcó `statfish candidatos`

Una regla encuentra un defecto si alguna de sus citas cae en sus líneas, o a lo más a MARGEN líneas. Si cae cerca de
varios, cuenta el más cercano. Una cita de más de ALTO líneas no señala nada y no cuenta: si no, bastaría con citar el
archivo entero.

- recall = defectos encontrados / defectos de la clave
- precisión = reglas de fricción que encuentran un defecto / reglas de fricción

Con un solo sitio de 10 defectos, cada uno mueve el recall 10 puntos: sirve para comparar dos versiones de Statfish
sobre lo mismo, no para estimar su recall en otro producto.
"""
import argparse
import json
import os
import sys
import tomllib

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(AQUI), 'plugins', 'statfish', 'motor'))

from statfish import candidatos as CAN  # noqa: E402
from statfish import modelo as M  # noqa: E402

MARGEN = 3
ALTO = 15
PREFIJO = 'banco/roto/'


def _cita(texto):
    try:
        ruta, a, b = M.parsear_cita(texto)
    except ValueError:
        return None
    ruta = ruta.removeprefix('./').removeprefix(PREFIJO)
    return None if b - a + 1 > ALTO else (ruta, a, b)


def distancia(citas, item):
    """Las líneas que separan la cita más cercana de las del ítem de la clave; None si no comparten archivo."""
    mejor = None
    for c in citas:
        for e in item['evidencia']:
            r, a, b = M.parsear_cita(e['cita'])
            if c is None or c[0] != r:
                continue
            d = max(a - c[2], c[1] - b, 0)
            mejor = d if mejor is None else min(mejor, d)
    return mejor


def cruzar(marcas, clave):
    """Por cada marca {id, citas}: los defectos y las trampas más cercanos, si están a MARGEN líneas o menos."""
    filas = []
    for m in marcas:
        citas = [_cita(c) for c in m['citas']]
        d = {x['id']: distancia(citas, x) for x in clave['defectos'] + clave['trampas']}
        d = {k: v for k, v in d.items() if v is not None and v <= MARGEN}
        cerca = [k for k, v in d.items() if v == min(d.values())]
        filas.append({'id': m['id'], 'defectos': [x['id'] for x in clave['defectos'] if x['id'] in cerca],
                      'trampas': [x['id'] for x in clave['trampas'] if x['id'] in cerca]})
    return filas


def puntuar(marcas, clave):
    filas = cruzar(marcas, clave)
    hallados = {d for f in filas for d in f['defectos']}
    aciertos = [f for f in filas if f['defectos']]
    return {
        'defectos': len(clave['defectos']), 'encontrados': len(hallados), 'marcas': len(filas),
        'recall': len(hallados) / len(clave['defectos']),
        'precision': len(aciertos) / len(filas) if filas else None,
        'faltan': [x['id'] for x in clave['defectos'] if x['id'] not in hallados],
        'trampas': sorted({t for f in filas if not f['defectos'] for t in f['trampas']}),
        'sin_calce': [f['id'] for f in filas if not f['defectos'] and not f['trampas']],
        'filas': filas,
    }


def leer_clave(ruta=os.path.join(AQUI, 'clave.toml')):
    with open(ruta, 'rb') as f:
        return tomllib.load(f)


def marcas_de(corrida, candidatos=False):
    if candidatos:
        lista = CAN.leer(corrida)
        if lista is None:
            raise SystemExit('la corrida no tiene descubrimientos/candidatos.json: corre antes `statfish candidatos`')
        return [{'id': c['id'], 'citas': [c['cita']]} for c in lista['candidatos']]
    crudo = M.leer_crudo(corrida.ruta_modelo())
    return [{'id': r['id'], 'citas': [e['cita'] for e in r.get('evidencia', [])]}
            for r in crudo.get('reglas', []) if r.get('friccion')]


def main(argv=None):
    p = argparse.ArgumentParser(description='Recall y precisión de una corrida sobre banco/roto/.')
    p.add_argument('corrida')
    p.add_argument('--candidatos', action='store_true', help='puntúa los candidatos en vez de las reglas')
    p.add_argument('--json', action='store_true')
    a = p.parse_args(argv)
    clave = leer_clave()
    r = puntuar(marcas_de(M.Corrida(a.corrida), a.candidatos), clave)
    if a.json:
        print(json.dumps(r, ensure_ascii=False, indent=1))
        return 0
    textos = {x['id']: x['texto'] for x in clave['defectos'] + clave['trampas']}
    que = 'candidatos' if a.candidatos else 'reglas de fricción'
    pct = lambda x: '—' if x is None else f'{100 * x:.0f} %'
    print(f'recall: {pct(r["recall"])} ({r["encontrados"]} de {r["defectos"]} defectos)')
    print(f'precisión: {pct(r["precision"])} ({r["marcas"]} {que})')
    for d in r['faltan']:
        print(f'  ✗ falta {d}: {textos[d]}')
    for t in r['trampas']:
        print(f'  ⚠ cayó en {t}: {textos[t]}')
    if r['sin_calce'] and not a.candidatos:
        print(f'  · sin calce en la clave: {", ".join(r["sin_calce"])}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
