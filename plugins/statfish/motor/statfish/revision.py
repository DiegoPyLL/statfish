"""Revisión de coherencia por jueces: la muestra que leen los revisores y el consenso de sus marcas.

1. `statfish revision <corrida> muestra` arma `descubrimientos/revision/muestra.json` con la ficha de cada perfil,
   sus combinaciones más comunes y los usuarios más raros (los de cobertura con menor peso p/q).
2. Tres agentes `statfish:revisor`, con contexto limpio, dejan `revision/k1.json` … `k3.json`.
3. `statfish revision <corrida> consenso` se queda con lo que marcan al menos dos y escribe `revision/consenso.json`.
4. El agente decide qué hacer con cada marca en `descubrimientos/coherencia.toml`: una restricción, una cota, una
   dependencia nueva o descartarla. `validar` avisa las marcas sin decisión.

Con `[personas]`, el informe dice si hubo revisión, con cuántos jueces y cuántas marcas, y `validar` avisa si falta:
una corrida sin revisión no debe verse igual que una con ella.
"""
import json
import os
import re

TIPOS = ('imposible', 'improbable')
DECISIONES = ('restriccion', 'cota', 'dependencia', 'descartada')
CONSENSO = os.path.join('descubrimientos', 'revision', 'consenso.json')
COHERENCIA = os.path.join('descubrimientos', 'coherencia.toml')
_NOMBRES = {'restriccion': ('restricción', 'restricciones'), 'cota': ('cota', 'cotas'),
            'dependencia': ('dependencia nueva', 'dependencias nuevas'), 'descartada': ('descartada', 'descartadas')}
SIN_REVISION = 'sin revisión de coherencia'


def _natural(n):
    return [int(t) if t.isdigit() else t for t in re.split(r'(\d+)', n)]


def muestra(resultados, usuarios, personas, descubrimientos, raros=10):
    """Los ítems que revisan los jueces, con ids M1, M2, … en un orden fijo."""
    dims = list(personas['dimensiones'])
    extras = list(personas.get('extras', []))
    items = []

    def agregar(origen, persona, masa=None, peso=None):
        items.append({'id': f'M{len(items) + 1}', 'origen': origen, 'persona': persona,
                      **({'masa_en_perfil': masa} if masa is not None else {}),
                      **({'peso': peso} if peso is not None else {})})

    vistos = set()
    for s, p in resultados.get('perfiles', {}).items():
        f = p.get('ficha') or {}
        if f.get('ficha'):
            clave = json.dumps(f['ficha']['combinacion'], sort_keys=True, ensure_ascii=False)
            vistos.add(clave)
            agregar(f'ficha del perfil {s} ({p["nombre"]})', f['ficha']['combinacion'], masa=f['ficha']['masa'])
        for c in f.get('comunes', []):
            clave = json.dumps(c['combinacion'], sort_keys=True, ensure_ascii=False)
            if clave in vistos:
                continue
            vistos.add(clave)
            agregar(f'común en el perfil {s}', c['combinacion'], masa=c['masa'])
    var_de = personas['dimensiones']
    cobertura = sorted((x for x in usuarios if x['tipo'] != 'representativo'),
                       key=lambda x: (x['peso'], _natural(x['id'])))[:raros]
    representativos = [x for x in usuarios if x['tipo'] == 'representativo']
    for x in representativos + cobertura:
        persona = {d: x['atributos'].get(v) for d, v in var_de.items()}
        persona.update({e: x['atributos'].get(e) for e in extras})
        clave = json.dumps(persona, sort_keys=True, ensure_ascii=False)
        if clave in vistos:
            continue
        vistos.add(clave)
        agregar(f'usuario {x["id"]} ({x["tipo"]}, perfil {x["perfil"]})', persona, peso=x['peso'])
    return {
        'instrucciones': 'Marca las personas cuya combinación no tiene sentido para este producto. '
                         'Los usuarios de cobertura son raros a propósito: márcalos solo si son imposibles o '
                         'improbables, no por ser poco comunes.',
        'dimensiones': dims + extras,
        'producto': descubrimientos.get('producto', []),
        'objetivos': [{k: o.get(k) for k in ('id', 'texto', 'requisitos') if k in o}
                      for o in descubrimientos.get('objetivos', [])],
        'items': items,
    }


def leer_revisiones(base):
    if not os.path.isdir(base):
        return []
    salida = []
    for a in sorted((x for x in os.listdir(base) if re.match(r'^k\d+\.json$', x)), key=_natural):
        with open(os.path.join(base, a), encoding='utf-8') as f:
            try:
                datos = json.load(f)
            except json.JSONDecodeError as e:
                raise ValueError(f'revision/{a}: JSON no válido: {e}') from None
        salida.append((os.path.splitext(a)[0], datos))
    return salida


def consenso(revisiones, ids_validos, minimo=None):
    """Las marcas que repiten al menos `minimo` jueces (por defecto, la mayoría: 2 de 3)."""
    k = len(revisiones)
    minimo = minimo if minimo is not None else k // 2 + 1
    por_item = {}
    avisos = []
    for juez, datos in revisiones:
        vistos = set()
        for x in datos.get('marcas', []):
            iid = x.get('id')
            if iid not in ids_validos:
                avisos.append(f'{juez}: «{iid}» no está en la muestra')
                continue
            if iid in vistos:
                continue
            vistos.add(iid)
            tipo = x.get('tipo') if x.get('tipo') in TIPOS else 'improbable'
            m = por_item.setdefault(iid, {'id': iid, 'jueces': [], 'tipos': [], 'dimensiones': [], 'razones': []})
            m['jueces'].append(juez)
            m['tipos'].append(tipo)
            for d in x.get('dimensiones', []):
                if d not in m['dimensiones']:
                    m['dimensiones'].append(d)
            if x.get('razon'):
                m['razones'].append(f'{juez}: {x["razon"]}')
    marcas = []
    for iid in sorted(por_item, key=_natural):
        m = por_item[iid]
        if len(m['jueces']) < minimo:
            continue
        imp = m['tipos'].count('imposible')
        m['tipo'] = 'imposible' if imp > len(m['tipos']) - imp else 'improbable'
        del m['tipos']
        marcas.append(m)
    return {'jueces': k, 'minimo': minimo, 'marcas': marcas}, avisos


def sin_decision(consenso_datos, coherencia_toml):
    """Las marcas del consenso que todavía no tienen una decisión en descubrimientos/coherencia.toml."""
    decididas = {x.get('muestra') for x in (coherencia_toml or {}).get('marcas', [])
                 if x.get('decision') in DECISIONES}
    return [m['id'] for m in consenso_datos.get('marcas', []) if m['id'] not in decididas]


def revisar_decisiones(coherencia_toml):
    """Errores de forma en descubrimientos/coherencia.toml."""
    errores = []
    for i, x in enumerate((coherencia_toml or {}).get('marcas', [])):
        if x.get('decision') not in DECISIONES:
            errores.append(f'coherencia.toml marcas[{i}]: decision debe ser una de {", ".join(DECISIONES)}')
        if x.get('decision') != 'descartada' and not x.get('referencia'):
            errores.append(f'coherencia.toml marcas[{i}]: falta referencia (el id de la cota o la restricción, '
                           'o la dependencia agregada)')
    return errores


def resumen(consenso_datos, coherencia_toml):
    """Cuántos jueces, cuántas marcas de consenso y qué se decidió con ellas."""
    decididas = {x.get('muestra'): x['decision'] for x in (coherencia_toml or {}).get('marcas', [])
                 if x.get('decision') in DECISIONES}
    marcas = [m['id'] for m in consenso_datos.get('marcas', [])]
    cuenta = {}
    for mid in marcas:
        if mid in decididas:
            cuenta[decididas[mid]] = cuenta.get(decididas[mid], 0) + 1
    return {'jueces': consenso_datos.get('jueces', 0), 'minimo': consenso_datos.get('minimo', 0), 'marcas': len(marcas),
            'decisiones': {k: cuenta[k] for k in DECISIONES if k in cuenta},
            'sin_decision': [m for m in marcas if m not in decididas]}


def leer_resumen(corrida):
    """El resumen de la revisión de la corrida, o None si no tiene descubrimientos/revision/consenso.json."""
    if not corrida.existe(CONSENSO):
        return None
    with open(corrida.ruta(CONSENSO), encoding='utf-8') as f:
        return resumen(json.load(f), corrida.toml(COHERENCIA))


def frase(r):
    """Lo que dice el informe de la revisión de coherencia. `r` es el resumen, o None si no hubo revisión."""
    if r is None:
        return (f'Esta corrida quedó {SIN_REVISION}: no se corrió la etapa 3b. Ningún revisor leyó las personas, así '
                'que una combinación sin sentido que no prohíbe una restricción ni acota una cota puede seguir en la '
                'población.')
    jueces = '1 juez revisó' if r['jueces'] == 1 else f'{r["jueces"]} jueces revisaron'
    partes = [f'{n} {_NOMBRES[k][n != 1]}' for k, n in r['decisiones'].items()]
    if r['sin_decision']:
        partes.append(f'{len(r["sin_decision"])} sin decisión')
    marcas = ('no quedó ninguna marca' if r['marcas'] == 0 else
              ('quedó 1 marca' if r['marcas'] == 1 else f'quedaron {r["marcas"]} marcas')
              + (': ' + ', '.join(partes) if partes else ''))
    return (f'Revisión de coherencia: {jueces} una muestra de las personas. Con el consenso de al menos {r["minimo"]} '
            f'de {r["jueces"]}, {marcas}.')
