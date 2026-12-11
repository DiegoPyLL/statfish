"""Descubrimientos: une los lotes de los exploradores en `descubrimientos/*.toml`, de forma determinista.

Cada explorador lee un lote del inventario y deja `descubrimientos/lotes/<lote>.json`. Este módulo junta todo,
deduplica por id o por cita, descarta lo que no trae evidencia («sin cita no hay hallazgo») y escribe un TOML por
categoría. El agente principal lee solo el resumen que imprime `statfish descubrimientos`.
"""
import json
import os
import re

from . import util
from .idiomas import N, T

# categoría → (archivo, cómo se identifica un ítem, texto del encabezado)
CATEGORIAS = {
    'producto': ('producto.toml', 'campo_valor', N('Qué es el producto: nombre, propuesta, público declarado, idioma '
                                                   'y país.')),
    'marca': ('marca.toml', 'campo_valor', N('La marca: tono, colores, tipografías y logo.')),
    'objetivos': ('objetivos.toml', 'id', N('Los flujos objetivo: entrada, éxito, rutas alternativas y requisitos.')),
    'pantallas': ('pantallas.toml', 'id', N('Las pantallas: ruta, cómo llegar y elementos clave con su selector.')),
    'reglas': ('reglas.toml', 'cita', N('Las reglas de negocio: validaciones, límites, precios y permisos.')),
    'entorno': ('entorno.toml', 'id', N('Lo del entorno que el código distingue: breakpoints, @media, preferencias.')),
    'audiencia': ('audiencia.toml', 'texto', N('Pistas de quién es el usuario: textos, precios, idioma, accesibilidad.')),
    'datos': ('datos.toml', 'entidad', N('El esquema de datos y sus migraciones.')),
}
LISTAS_UNION = {'rutas', 'valores'}                   # listas simples que se unen sin repetir
LISTAS_POR_ID = {'elementos': 'id', 'requisitos': 'texto', 'como_llegar': None}
_ESPACIOS = re.compile(r'\s+')


def _norm(texto):
    return _ESPACIOS.sub(' ', str(texto)).strip().lower()


def leer(corrida):
    """Los descubrimientos ya unidos de una corrida: categoría → lista de ítems. Las que no están, no aparecen."""
    salida = {}
    for cat, (archivo, _, _) in CATEGORIAS.items():
        datos = corrida.toml(os.path.join('descubrimientos', archivo)) or {}
        if datos.get(cat):
            salida[cat] = datos[cat]
    return salida


def leer_lotes(dir_lotes):
    """Los JSON de los exploradores, en orden de nombre (L1, L2, …, L10)."""
    if not os.path.isdir(dir_lotes):
        return []
    nombres = [a for a in os.listdir(dir_lotes) if a.endswith('.json')]

    def natural(n):
        return [int(t) if t.isdigit() else t for t in re.split(r'(\d+)', n)]

    salida = []
    for a in sorted(nombres, key=natural):
        with open(os.path.join(dir_lotes, a), encoding='utf-8') as f:
            try:
                datos = json.load(f)
            except json.JSONDecodeError as e:
                raise ValueError(T('lotes/{0}: JSON no válido: {1}', a, e)) from None
        datos.setdefault('lote', os.path.splitext(a)[0])
        salida.append(datos)
    return salida


def _evidencias(item):
    ev = item.get('evidencia') or []
    if isinstance(ev, dict):
        ev = [ev]
    return [e for e in ev if isinstance(e, dict) and isinstance(e.get('cita'), str) and e['cita'].strip()]


def _unir_evidencia(a, b):
    vistas = {e['cita'] for e in a}
    for e in b:
        if e['cita'] not in vistas:
            a.append({'cita': e['cita'], 'extracto': e.get('extracto', '')})
            vistas.add(e['cita'])
    return a


def _clave(cat, modo, item):
    if modo == 'campo_valor':
        return (str(item.get('campo', '')), json.dumps(item.get('valor'), ensure_ascii=False, sort_keys=True))
    if modo == 'id':
        return str(item.get('id', ''))
    if modo == 'cita':
        ev = _evidencias(item)
        return ev[0]['cita'] if ev else _norm(item.get('texto', ''))
    if modo == 'entidad':
        return _norm(item.get('entidad') or item.get('texto', ''))
    return _norm(item.get('texto', ''))


def _fusionar(base, nuevo):
    """Suma a `base` lo que trae `nuevo`: el primero que da un campo gana; listas y evidencia se unen."""
    for k, v in nuevo.items():
        if k == 'evidencia':
            continue
        if k in LISTAS_UNION and isinstance(v, list):
            actual = base.setdefault(k, [])
            for x in v:
                if x not in actual:
                    actual.append(x)
        elif k in LISTAS_POR_ID and isinstance(v, list):
            actual = base.setdefault(k, [])
            campo = LISTAS_POR_ID[k]
            if campo is None:
                if not actual:
                    base[k] = v
                continue
            vistos = {_norm(x.get(campo, '')) for x in actual if isinstance(x, dict)}
            for x in v:
                if isinstance(x, dict) and _norm(x.get(campo, '')) not in vistos:
                    if 'evidencia' in x:
                        x = dict(x, evidencia=_evidencias(x))
                    actual.append(x)
                    vistos.add(_norm(x.get(campo, '')))
        elif k not in base or base[k] in ('', None, [], {}):
            base[k] = v
    _unir_evidencia(base.setdefault('evidencia', []), _evidencias(nuevo))
    return base


def unir(lotes):
    """Junta los lotes. Devuelve (categorías, bitácora, descartados, avisos)."""
    cats = {c: {} for c in CATEGORIAS}
    descartados = []
    avisos = []
    bitacora = []
    for lote in lotes:
        lid = str(lote.get('lote'))
        bitacora.append({'lote': lid, 'leidos': sorted(set(lote.get('leidos') or [])),
                         'pendientes': list(lote.get('pendientes') or [])})
        for k in lote:
            if k not in CATEGORIAS and k not in ('lote', 'leidos', 'pendientes', 'candidatos'):
                avisos.append(T('{0}: categoría desconocida «{1}» (se ignora)', lid, k))
        for cat, (_, modo, _) in CATEGORIAS.items():
            for item in lote.get(cat) or []:
                if not isinstance(item, dict):
                    avisos.append(T('{0}.{1}: un ítem no es una tabla', lid, cat))
                    continue
                if not _evidencias(item):
                    descartados.append(f'{lid}.{cat}: {item.get("id") or item.get("campo") or item.get("texto", "")[:60]}')
                    continue
                if modo == 'id' and not item.get('id'):
                    avisos.append(T('{0}.{1}: un ítem sin id (se descarta)', lid, cat))
                    continue
                clave = _clave(cat, modo, item)
                if clave in cats[cat]:
                    _fusionar(cats[cat][clave], item)
                else:
                    cats[cat][clave] = _fusionar({}, item)
    salida = {}
    for cat, items in cats.items():
        modo = CATEGORIAS[cat][1]
        lista = list(items.values())
        if modo == 'cita':
            lista.sort(key=lambda x: (x['evidencia'][0]['cita'] if x['evidencia'] else '', _norm(x.get('texto', ''))))
            for i, x in enumerate(lista, 1):
                if not x.get('id'):
                    x['id'] = f'RN{i}'
        elif modo == 'id':
            lista.sort(key=lambda x: str(x['id']))
        elif modo == 'campo_valor':
            lista.sort(key=lambda x: (str(x.get('campo', '')), json.dumps(x.get('valor'), ensure_ascii=False)))
        else:
            lista.sort(key=lambda x: (_norm(x.get('entidad') or x.get('texto', '')),))
        salida[cat] = [_ordenar_claves(x) for x in lista]
    return salida, bitacora, descartados, avisos


def _ordenar_claves(item):
    """id, campo, valor, texto primero; evidencia al final: el TOML se lee mejor y sale siempre igual."""
    primero = [k for k in ('id', 'campo', 'valor', 'entidad', 'texto') if k in item]
    resto = sorted(k for k in item if k not in primero and k != 'evidencia')
    salida = {k: item[k] for k in primero + resto if item[k] is not None}
    salida['evidencia'] = item.get('evidencia', [])
    return salida


def lotes_sin_entregar(inventario, lotes):
    """Los lotes del inventario que no dejaron su archivo: su explorador no terminó o no pudo escribir."""
    entregados = {str(l.get('lote')) for l in lotes}
    return [l['id'] for l in (inventario or {}).get('lotes', []) if l['id'] not in entregados]


def cobertura_lectura(inventario, bitacora):
    """Qué archivos de cada lote no declaró leídos su explorador, y cuáles leyó fuera de su lote."""
    if not inventario:
        return {}
    por_lote = {l['id']: set(l['archivos']) for l in inventario.get('lotes', [])}
    salida = {}
    for b in bitacora:
        esperados = por_lote.get(b['lote'])
        if esperados is None:
            continue
        leidos = set(b['leidos'])
        salida[b['lote']] = {'sin_leer': sorted(esperados - leidos), 'fuera_del_lote': sorted(leidos - esperados)}
    return salida


def escribir(corrida, categorias, bitacora, escribir_archivo):
    """Un TOML por categoría, más `lotes.toml` con la bitácora. Devuelve las rutas escritas."""
    escritas = []
    for cat, (archivo, _, encabezado) in CATEGORIAS.items():
        ruta = corrida.ruta('descubrimientos', archivo)
        texto = util.a_toml({cat: categorias[cat]} if categorias[cat] else {},
                            T('{0}\nLo escribe `statfish descubrimientos` uniendo los lotes; no se edita a mano.',
                              encabezado))
        escribir_archivo(ruta, texto)
        escritas.append(f'descubrimientos/{archivo}')
    ruta = corrida.ruta('descubrimientos', 'lotes.toml')
    escribir_archivo(ruta, util.a_toml({'lotes': bitacora} if bitacora else {},
                                       T('Bitácora de la exploración: qué leyó cada lote y qué dejó pendiente.')))
    escritas.append('descubrimientos/lotes.toml')
    return escritas


def resumen_texto(categorias, bitacora, descartados, avisos, cobertura):
    lineas = [f'lotes: {len(bitacora)} ({", ".join(b["lote"] for b in bitacora) or "—"})']
    for cat in CATEGORIAS:
        items = categorias[cat]
        if CATEGORIAS[cat][1] in ('id', 'cita'):
            ids = ', '.join(str(x['id']) for x in items[:8]) + (' …' if len(items) > 8 else '')
            lineas.append(f'{cat} ({len(items)}){": " + ids if ids else ""}')
        else:
            lineas.append(f'{cat} ({len(items)})')
    sin_leer = sum(len(v['sin_leer']) for v in cobertura.values())
    fuera = sum(len(v['fuera_del_lote']) for v in cobertura.values())
    if cobertura:
        lineas.append(T('lectura: {0} archivos de los lotes sin leer, {1} leídos fuera de su lote', sin_leer, fuera))
    pendientes = sum(len(b['pendientes']) for b in bitacora)
    if pendientes:
        lineas.append(T('pendientes: {0} (ver descubrimientos/lotes.toml)', pendientes))
    if descartados:
        lineas.append(T('descartados por no traer evidencia: {0}', len(descartados)))
        lineas += [f'  - {d}' for d in descartados[:10]]
    for a in avisos:
        lineas.append(f'  ⚠ {a}')
    return '\n'.join(lineas)
