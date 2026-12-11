"""Evidencia con extracto: cada `archivo:línea` se verifica contra el commit actual del repo.

Estados:
- vigente: el extracto está en las líneas citadas;
- desplazada: el extracto está en el archivo, pero en otras líneas (se informa la cita nueva);
- vencida: el archivo no existe, el rango no es válido o el extracto ya no está;
- sin_extracto: la cita no trae el texto que cita (no se puede verificar).

Una cita vigente o desplazada lleva además `comentario: true` si todo su extracto está dentro de un comentario: un
comentario dice lo que alguien creyó, no lo que el código hace.

Una cita puede apuntar a un repo relacionado (`statfish contexto --repo-relacionado`) con su nombre adelante:
`backend:migraciones/002.sql:14`. Se verifica igual, contra ese repo.
"""
import os
import re
import subprocess

from . import fuente
from .idiomas import T
from .modelo import leer_crudo, parsear_cita

_ESPACIOS = re.compile(r'\s+')


def normalizar(texto):
    return _ESPACIOS.sub(' ', texto).strip()


def recoger_citas(corrida):
    """Todas las citas de la corrida: (origen, cita, extracto)."""
    citas = []

    def rec(obj, donde):
        if isinstance(obj, dict):
            if 'cita' in obj and isinstance(obj.get('cita'), str):
                citas.append((donde, obj['cita'], obj.get('extracto', '')))
                return
            for k, v in obj.items():
                rec(v, f'{donde}.{k}' if donde else k)
        elif isinstance(obj, list):
            for i, v in enumerate(obj):
                ident = v.get('id') if isinstance(v, dict) and isinstance(v.get('id'), str) else None
                rec(v, f'{donde}[{ident or i}]')

    for nombre in ('recorrido.toml', 'modelo.toml', 'hallazgos.toml'):
        if nombre == 'modelo.toml' and corrida.por_partes():
            nombre, datos = 'modelo', leer_crudo(corrida.ruta_modelo())
        else:
            datos = corrida.toml(nombre)
        if datos:
            rec(datos, nombre)
    base = corrida.ruta('descubrimientos')
    if os.path.isdir(base):
        for archivo in sorted(os.listdir(base)):
            if archivo.endswith('.toml') and archivo != 'lotes.toml':
                nombre = f'descubrimientos/{archivo}'
                datos = corrida.toml(os.path.join('descubrimientos', archivo))
                if datos:
                    rec(datos, nombre)
    return citas


def commit_actual(repo):
    try:
        r = subprocess.run(['git', '-C', repo, 'rev-parse', 'HEAD'], capture_output=True, text=True, timeout=10)
        return r.stdout.strip() if r.returncode == 0 else None
    except (OSError, subprocess.SubprocessError):
        return None


def _archivo(repo, ruta, cache):
    """Las líneas de un archivo del repo (y, al pedirlas, las mismas sin comentarios), o None si no se puede leer."""
    clave = (repo, ruta)
    if clave not in cache:
        try:
            with open(os.path.join(repo, ruta), encoding='utf-8') as f:
                texto = f.read()
            cache[clave] = {'texto': texto, 'lineas': texto.split('\n'), 'codigo': None}
        except (OSError, UnicodeDecodeError):
            cache[clave] = None
    return cache[clave]


def _solo_comentario(archivo, ruta, a, b, extracto):
    """¿Todo el extracto, en las líneas a..b, cae dentro de comentarios?"""
    if fuente.sintaxis_de(ruta) is None:
        return False
    if archivo['codigo'] is None:
        archivo['codigo'] = fuente.sin_comentarios(archivo['texto'], ruta).split('\n')
    ventana = '\n'.join(archivo['lineas'][a - 1:b])
    m = re.search(r'\s+'.join(map(re.escape, extracto.split())), ventana)
    return bool(m) and not '\n'.join(archivo['codigo'][a - 1:b])[m.start():m.end()].strip()


def verificar_cita(repo, cita, extracto, cache):
    try:
        ruta, a, b = parsear_cita(cita)
    except ValueError as e:
        return {'estado': 'vencida', 'motivo': str(e)}
    archivo = _archivo(repo, ruta, cache)
    if archivo is None:
        return {'estado': 'vencida', 'motivo': T('el archivo no existe o no se puede leer')}
    lineas = archivo['lineas']
    if not extracto:
        sugerido = next((x.strip() for x in lineas[a - 1:b] if len(x.strip()) > 3), '')
        return {'estado': 'sin_extracto', 'motivo': T('falta el extracto'), 'sugerido': sugerido[:120]}
    def marca(desde, hasta):
        return {'comentario': True} if _solo_comentario(archivo, ruta, desde, hasta, extracto) else {}

    objetivo = normalizar(extracto)
    if b <= len(lineas) and objetivo in normalizar('\n'.join(lineas[a - 1:b])):
        return {'estado': 'vigente', **marca(a, b)}
    # ¿Está en otras líneas? Se busca una ventana del mismo alto que el extracto.
    alto = max(1, extracto.count('\n') + 1)
    for i in range(len(lineas)):
        ventana = normalizar('\n'.join(lineas[i:i + alto]))
        if objetivo in ventana:
            nueva = f'{ruta}:{i + 1}' if alto == 1 else f'{ruta}:{i + 1}-{i + alto}'
            motivo = T('el rango citado pasa el final del archivo') if b > len(lineas) else T('el texto se movió')
            return {'estado': 'desplazada', 'motivo': motivo, 'nueva_cita': nueva, **marca(i + 1, i + alto)}
    if b > len(lineas):
        return {'estado': 'vencida', 'motivo': T('el archivo tiene {0} líneas y el extracto ya no está', len(lineas))}
    return {'estado': 'vencida', 'motivo': T('el extracto ya no está en el archivo')}


def repos_de(corrida, repo=None):
    """{'': el repo analizado, <nombre>: cada repo relacionado}, con las rutas de contexto.toml (relativas a la corrida)."""
    ctx = corrida.contexto()
    if repo is None:
        rel = ctx.get('repo', {}).get('ruta')
        repo = os.path.normpath(os.path.join(corrida.raiz, rel)) if rel else None
    repos = {'': repo}
    for r in ctx.get('relacionados', []):
        repos[r['nombre']] = os.path.normpath(os.path.join(corrida.raiz, r['ruta']))
    return repos


def separar(cita, repos):
    """('backend', 'db/x.sql:3') para 'backend:db/x.sql:3' si backend es un repo relacionado; si no, ('', cita)."""
    nombre, sep, resto = cita.partition(':')
    return (nombre, resto) if sep and nombre and nombre in repos else ('', cita)


def verificar_en(repos, cita, extracto, cache):
    """verificar_cita en el repo que corresponde: el analizado o el relacionado que nombra la cita."""
    nombre, local = separar(cita, repos)
    base = repos.get(nombre)
    if not base or not os.path.isdir(base):
        return {'estado': 'no_verificable', 'motivo': T('no se encontró el repo relacionado «{0}»', nombre) if nombre
                else T('no se encontró el repo (usa --repo)')}
    r = verificar_cita(base, local, extracto, cache)
    if nombre and r.get('nueva_cita'):
        r['nueva_cita'] = f'{nombre}:{r["nueva_cita"]}'
    return r


def verificar(corrida, repo=None):
    """Verifica todas las citas de la corrida y devuelve el informe de evidencia."""
    ctx = corrida.contexto()
    repos = repos_de(corrida, repo)
    citas = recoger_citas(corrida)
    salida = {'repo': ctx.get('repo', {}).get('nombre', ''), 'commit_corrida': ctx.get('repo', {}).get('commit', ''),
              'commit_actual': None, 'citas': [], 'resumen': {}}
    if repos[''] and os.path.isdir(repos['']):
        salida['commit_actual'] = commit_actual(repos[''])
    if ctx.get('relacionados'):
        salida['relacionados'] = [{'nombre': r['nombre'], 'commit_corrida': r.get('commit', ''),
                                   'commit_actual': commit_actual(repos[r['nombre']])
                                   if os.path.isdir(repos[r['nombre']]) else None} for r in ctx['relacionados']]
    cache = {}
    vistos = {}
    for donde, cita, extracto in citas:
        clave = (cita, extracto)
        if clave not in vistos:
            vistos[clave] = verificar_en(repos, cita, extracto, cache)
        salida['citas'].append({'origen': donde, 'cita': cita, 'extracto': extracto, **vistos[clave]})
    resumen = {}
    for c in salida['citas']:
        resumen[c['estado']] = resumen.get(c['estado'], 0) + 1
    unicas = {(c['cita'], c['extracto']): c['estado'] for c in salida['citas']}
    salida['resumen'] = {'citas': len(salida['citas']), 'unicas': len(unicas), **resumen,
                         'vigentes_unicas': sum(1 for e in unicas.values() if e == 'vigente')}
    salida['precision'] = (salida['resumen']['vigentes_unicas'] / len(unicas)) if unicas else None
    salida['solo_comentario'] = len({(c['cita'], c['extracto']) for c in salida['citas'] if c.get('comentario')})
    return salida


def fricciones_en_comentarios(corrida, m, repo=None):
    """Las reglas de fricción cuya evidencia, toda la que se pudo revisar, es solo un comentario.

    Si no se encuentra el repo, no se revisa nada: `statfish evidencia` ya avisa las citas que no se pueden verificar.
    """
    repos = repos_de(corrida, repo)
    if not repos[''] or not os.path.isdir(repos['']):
        return []
    cache, salida = {}, []
    for rid in sorted(m.fricciones):
        marcas = []
        for e in m.reglas[rid].evidencia:
            r = verificar_en(repos, e['cita'], e.get('extracto', ''), cache)
            if r['estado'] in ('vigente', 'desplazada'):
                marcas.append(bool(r.get('comentario')))
        if marcas and all(marcas):
            salida.append(rid)
    return salida


def hallazgos_afectados(corrida, evidencia):
    """Hallazgos con alguna cita vencida: «posible arreglo, verificar»."""
    malas = {c['cita'] for c in evidencia['citas'] if c['estado'] == 'vencida'}
    datos = corrida.toml('hallazgos.toml') or {}
    salida = []
    for h in datos.get('hallazgos', []):
        citas = [e.get('cita') for e in h.get('evidencia', [])]
        if any(c in malas for c in citas):
            salida.append({'id': h.get('id'), 'estado': h.get('estado'), 'aviso': 'posible arreglo, verificar',
                           'citas_vencidas': [c for c in citas if c in malas]})
    return salida
