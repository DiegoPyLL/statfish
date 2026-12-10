"""Las dos planillas de la corrida: salida/perfiles.csv (un perfil por fila) y salida/usuarios.csv (un usuario
sintético por fila).

Solo se escriben con [personas]. Son CSV de la biblioteca estándar: UTF-8, coma como separador, punto decimal y fin de
línea \\n, para que otras herramientas los lean igual en cualquier sistema y para que `reproducir` compare los mismos
bytes. Las columnas de las dimensiones llevan el nombre de la dimensión (`nivel_socioeconomico`), no el de la variable
del modelo (`nse`): así dos productos distintos dan planillas con el mismo esquema. La correspondencia está en
`resultados.json`, en `personas.dimensiones`.

Las probabilidades van como proporción (0 a 1), con 6 cifras significativas.
"""
import csv
import io

from . import muestreo as MU
from . import personas as P


def _celda(v):
    if v is None:
        return ''
    if isinstance(v, bool):
        return 'true' if v else 'false'
    if isinstance(v, int):
        return str(v)
    if isinstance(v, float):
        return format(v, '.6g')
    return str(v)


def _csv(cabecera, filas):
    out = io.StringIO()
    w = csv.writer(out, lineterminator='\n')
    w.writerow(cabecera)
    for f in filas:
        w.writerow([_celda(x) for x in f])
    return out.getvalue()


def _dims(res):
    """Las dimensiones de [personas] en el orden fijo de DIMENSIONES, con su variable."""
    dv = res['personas']['dimensiones']
    return [(d, dv[d]) for d in P.DIMENSIONES if d in dv]


def perfiles(res):
    """Una fila por perfil: P(perfil) con su intervalo, la ficha, las métricas, los objetivos y la regla principal.

    Por cada dimensión van dos columnas: el valor de la ficha y `<dimension>_masa`, la parte del perfil que tiene ese
    valor. `ficha_masa` es la parte del perfil con la combinación completa de la ficha.
    """
    dims = _dims(res)
    metricas = list(res['metricas'])
    cats = list(res['objetivos']['categorias']) if res.get('objetivos') else []
    cab = ['id', 'nombre', 'texto', 'masa', 'masa_p5', 'masa_p95', 'n', 'ficha_masa', 'combinaciones_distintas']
    for d, _ in dims:
        cab += [d, f'{d}_masa']
    cab += [f'metrica_{k}' for k in metricas]
    for k in cats:
        cab += [f'objetivo_{k}', f'objetivo_{k}_p5', f'objetivo_{k}_p95']
    cab += ['regla_principal', 'regla_principal_perdida', 'regla_principal_friccion']
    filas = []
    for s, p in res['perfiles'].items():
        fi = p.get('ficha') or {}
        f = fi.get('ficha') or {}
        pasos = {x['dimension']: x for x in f.get('pasos', [])}
        fila = [s, p['nombre'], p.get('texto', ''), p['masa'], p.get('masa_p5'), p.get('masa_p95'), p['n'],
                f.get('masa'), fi.get('combinaciones_distintas')]
        for d, _ in dims:
            x = pasos.get(d)
            fila += [x['valor'], x['masa_marginal']] if x else [None, None]
        fila += [p['metricas'][k] for k in metricas]
        for k in cats:
            c = (p.get('objetivos') or {}).get(k) or {}
            fila += [c.get('valor'), c.get('p5'), c.get('p95')]
        top = next(iter(p['reglas'].items()), None)
        fila += [top[0], top[1]['perdida'], top[1]['friccion']] if top else [None, None, None]
        filas.append(fila)
    return _csv(cab, filas)


def usuarios(m, res, usuarios, trazas):
    """Una fila por usuario con traza: cómo se creó, su peso p/q, sus dimensiones, lo esperado y lo sorteado.

    `objetivo_<categoría>` y `metrica_<id>` son las probabilidades exactas de ese usuario; `desenlace` y `categoria`
    salen de su traza sorteada. `coherencia` vale `ok` o los ids de las cotas en cuyo conjunto improbable cae.
    `ventana` (solo con render) es el tamaño renderizado con que se miden sus `v.`. Con [contagio], `afecta` es F19 y
    `convence_favor` y `convence_contra`, a cuántas personas convence en promedio.
    Los usuarios de cobertura (`tipo = cobertura`) son raros a propósito: su `peso` p/q dice cuánto pesan de verdad.
    """
    dims = _dims(res)
    extras = [e for e in res['personas'].get('extras', []) if e in m.var]
    derivadas = [v for v in P.DERIVADAS if v in m.var]
    metricas = list(res['metricas'])
    cats = list(P.CATEGORIAS) if res.get('objetivos') else []
    con_coherencia = bool(res.get('coherencia'))
    clas = P.Clasificador(m)
    fs = MU.compilar_metricas(m)
    desenlace = {t['id']: t['desenlace'] for t in trazas if not t['forzada']}
    con_ventana = any('ventana' in x for x in usuarios)
    cab = ['id', 'tipo', 'peso', 'perfil', 'nombre'] + [d for d, _ in dims] + extras + derivadas
    cab += ['ventana'] if con_ventana else []
    con_afecta = any('afecta' in x for x in usuarios)
    cab += ['afecta', 'convence_favor', 'convence_contra'] if con_afecta else []
    cab += [f'objetivo_{k}' for k in cats] + [f'metrica_{k}' for k in metricas] + ['desenlace']
    cab += (['categoria'] if cats else []) + (['coherencia'] if con_coherencia else [])
    filas = []
    for x in usuarios:
        u = x['atributos']
        fila = [x['id'], x['tipo'], x['peso'], x['perfil'], x['nombre']]
        fila += [u.get(v) for _, v in dims] + [u.get(e) for e in extras] + [u.get(v) for v in derivadas]
        fila += [x.get('ventana')] if con_ventana else []
        if con_afecta:
            a = x['afecta']
            fila += [a['p'], a['favorable'], a['adversa']]
        fila += [(x.get('objetivo') or {}).get(k) for k in cats]
        met = MU.metricas(fs, x['esperado'])
        fila += [met[k] for k in metricas]
        d = desenlace.get(x['id'])
        fila.append(d)
        if cats:
            cat = None
            if d is not None and clas:
                c = clas.categorias(u, {d: 1.0})
                cat = next(k for k in cats if c[k] > 0)
            fila.append(cat)
        if con_coherencia:
            fila.append(';'.join(x.get('coherencia') or []) or 'ok')
        filas.append(fila)
    return _csv(cab, filas)
