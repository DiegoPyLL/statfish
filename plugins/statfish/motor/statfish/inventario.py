"""Inventario del repo (F17): líneas, bytes y tokens estimados por archivo, clase de tamaño y lotes de lectura.

Es la etapa 0 de la corrida. Sirve para repartir la lectura del código entre exploradores sin gastar tokens de más:
el agente principal lee solo este resumen, y cada explorador lee un lote.
"""
import math
import os
import re

from . import contexto as CTX
from . import util
from .idiomas import N, T

# F17: tokens estimados = ⌈bytes / 3,5⌉. Es una cota gruesa para código y texto en UTF-8.
BYTES_POR_TOKEN = 3.5
PRESUPUESTO_LOTE = 50_000     # tokens por explorador
MAX_LOTES = 8
UMBRAL_CHICO = 60_000         # bajo esto el agente principal lee todo: no hay exploradores
UMBRAL_GRANDE = 600_000       # desde esto, solo los lotes prioritarios; el resto queda en el índice
LINEA_MINIFICADA = 500        # bytes por línea, en promedio, desde los que un archivo se trata como minificado

TIPOS = {
    'estilo': ('.css', '.scss', '.sass', '.less', '.styl', '.pcss'),
    'componente': ('.jsx', '.tsx', '.vue', '.svelte', '.astro'),
    'plantilla': ('.html', '.htm', '.hbs', '.njk', '.ejs', '.liquid', '.twig', '.pug', '.erb'),
    'codigo': ('.js', '.ts', '.mjs', '.cjs', '.py', '.rb', '.php', '.go', '.java', '.kt', '.swift', '.cs', '.rs',
               '.dart', '.ex', '.exs', '.scala', '.lua', '.sh'),
    'datos': ('.sql', '.prisma', '.graphql', '.gql', '.dbml'),
    'configuracion': ('.json', '.jsonc', '.json5', '.toml', '.yaml', '.yml', '.ini', '.cfg', '.conf', '.env.example',
                      '.xml', '.webmanifest'),
    'contenido': ('.md', '.mdx', '.txt', '.rst', '.po', '.pot', '.csv', '.svg'),
    'binario': ('.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.ico', '.bmp', '.tiff', '.woff', '.woff2',
                '.ttf', '.otf', '.eot', '.mp4', '.webm', '.mov', '.mp3', '.wav', '.ogg', '.pdf', '.zip', '.gz',
                '.tar', '.7z', '.wasm', '.glb', '.gltf', '.bin', '.exe', '.dll', '.so', '.dylib', '.psd', '.fig'),
}
LOCKFILES = {'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb', 'bun.lock', 'poetry.lock',
             'Cargo.lock', 'composer.lock', 'Gemfile.lock', 'Pipfile.lock', 'uv.lock', 'go.sum', 'deno.lock'}
CONFIG_NOMBRES = re.compile(r'^(package\.json|tsconfig.*\.json|jsconfig\.json|(tailwind|vite|next|nuxt|astro|svelte|'
                            r'postcss|webpack|rollup|babel|eslint|prettier|vitest|jest|playwright)\.config\.\w+|'
                            r'wrangler\.(toml|jsonc?)|vercel\.json|netlify\.toml|Dockerfile|docker-compose\.ya?ml|'
                            r'\.env\.example|manifest\.json|robots\.txt|_headers|_redirects)$', re.I)
CARPETAS_PAGINAS = {'pages', 'paginas', 'routes', 'rutas', 'app', 'views', 'vistas', 'screens', 'pantallas'}
CARPETAS_SERVIDOR = {'api', 'server', 'servidor', 'functions', 'workers', 'backend', 'endpoints', 'handlers'}
CARPETAS_DATOS = {'migrations', 'migraciones', 'schema', 'schemas', 'esquema', 'prisma', 'db', 'database', 'models',
                  'modelos', 'supabase', 'drizzle'}
FORMULARIO = re.compile(r'<form[\s>]|onSubmit|useForm|handleSubmit|FormData\(|type=["\']submit', re.I)
# Pruebas: casi nunca dicen qué le pasa a un usuario. Es la única definición del motor (candidatos también la usa).
# Las carpetas no distinguen mayúsculas; los nombres en CamelCase sí, para que Contest.swift o Contests/ no cuenten.
PRUEBA = re.compile(
    r'(?i:(^|/)(tests?|__tests__|e2e|cypress|specs?|fixtures|mocks?|__mocks__|stories|androidTest)/)'
    r'|(^|/)[\w.]*(Tests|Specs)/'                                  # targets de Xcode y .NET: AppTests/, App.Tests/
    r'|(?i:\.(test|spec|stories)\.\w+$|(^|/)test_\w+\.py$|_test\.(py|go|dart|exs?)$|_spec\.rb$)'
    r'|\w(Tests?|Spec)\.(swift|kt|java|cs|scala)$')
# Prioridad de lectura: lo que define el flujo primero (0), el contenido después y las pruebas al final.
PRIORIDADES = {0: N('páginas y rutas'), 1: N('formularios'), 2: N('servidor y datos'), 3: N('estilos y configuración'),
               4: N('componentes y código'), 5: N('contenido'), 6: N('pruebas')}
PRIORIDAD_PRUEBAS = 6


def tokens(n_bytes):
    """F17: tokens estimados de un archivo de `n_bytes` bytes."""
    return math.ceil(n_bytes / BYTES_POR_TOKEN) if n_bytes > 0 else 0


def tipo_de(ruta):
    nombre = os.path.basename(ruta)
    bajo = nombre.lower()
    if CONFIG_NOMBRES.match(nombre):
        return 'configuracion'
    if bajo.endswith('.d.ts'):
        return 'codigo'
    partes = [p.lower() for p in ruta.split('/')[:-1]]
    ext = os.path.splitext(bajo)[1]
    if ext in ('.js', '.ts', '.mjs', '.cjs', '.py', '.rb', '.php', '.go') \
            and any(p in ('migrations', 'migraciones') for p in partes):
        return 'datos'
    for t, exts in TIPOS.items():
        if bajo.endswith(exts):
            # JSON, YAML o TOML fuera de la raíz y sin nombre de configuración: suelen ser datos estáticos
            # (traducciones, fixtures, salidas), que se leen como contenido.
            if t == 'configuracion' and partes and not any(p in ('config', 'configuracion', '.config') for p in partes):
                return 'contenido'
            return t
    return 'otro'


def _excluido(ruta, tipo, n_bytes, lineas):
    nombre = os.path.basename(ruta)
    bajo = nombre.lower()
    if nombre in LOCKFILES:
        return 'lockfile'
    if tipo == 'binario':
        return 'binario'
    if bajo.endswith('.map') or re.search(r'\.(min|bundle|chunk)\.(js|css|mjs)$', bajo) \
            or re.search(r'(^|/)(generated|__generated__|\.generated)(/|$)', ruta) or bajo.endswith('.snap'):
        return 'generado'
    if n_bytes > CTX.TOPE_ARCHIVO:
        return 'grande'
    if lineas and n_bytes / lineas > LINEA_MINIFICADA and tipo in ('codigo', 'estilo', 'componente', 'plantilla'):
        return 'minificado'
    return None


def prioridad(ruta, tipo, texto):
    if PRUEBA.search(ruta):
        return PRIORIDAD_PRUEBAS
    partes = [p.lower() for p in ruta.split('/')[:-1]]
    if tipo == 'contenido':
        return 5
    if tipo in ('componente', 'plantilla', 'codigo') and texto and FORMULARIO.search(texto):
        return 1
    if (tipo in ('componente', 'plantilla') and any(p in CARPETAS_PAGINAS for p in partes)) or (
            tipo == 'plantilla' and len(partes) <= 1):
        return 0
    if tipo == 'datos' or any(p in CARPETAS_SERVIDOR or p in CARPETAS_DATOS for p in partes):
        return 2
    if tipo in ('estilo', 'configuracion'):
        return 3
    if tipo in ('componente', 'plantilla', 'codigo'):
        return 4
    return 5


def _leer(ruta_abs):
    with open(ruta_abs, 'rb') as f:
        return f.read()


def medir(repo):
    """Cada archivo del repo con su tipo, líneas, bytes, tokens, prioridad y, si va, el motivo de exclusión."""
    salida = []
    for a in CTX.archivos_de(repo):
        ruta_abs = os.path.join(repo, a)
        if not os.path.isfile(ruta_abs):
            continue
        ruta = a.replace(os.sep, '/')
        tipo = tipo_de(ruta)
        n_bytes = os.path.getsize(ruta_abs)
        lineas = 0
        texto = None
        if tipo != 'binario' and n_bytes <= CTX.TOPE_ARCHIVO:
            crudo = _leer(ruta_abs)
            if b'\x00' in crudo[:8192]:
                tipo = 'binario'
            else:
                lineas = crudo.count(b'\n') + (1 if crudo and not crudo.endswith(b'\n') else 0)
                texto = crudo.decode('utf-8', errors='ignore')
        excl = _excluido(ruta, tipo, n_bytes, lineas)
        salida.append({
            'ruta': ruta, 'tipo': tipo, 'lineas': lineas, 'bytes': n_bytes,
            'tokens': 0 if tipo == 'binario' else tokens(n_bytes),
            'prioridad': prioridad(ruta, tipo, texto), 'excluido': excl,
        })
    return salida


def clase(total_tokens, umbral_chico=UMBRAL_CHICO, umbral_grande=UMBRAL_GRANDE):
    if total_tokens < umbral_chico:
        return 'chico'
    if total_tokens < umbral_grande:
        return 'mediano'
    return 'grande'


def armar_lotes(archivos, presupuesto=PRESUPUESTO_LOTE, max_lotes=MAX_LOTES):
    """Reparte los archivos legibles en lotes de a lo más `presupuesto` tokens (salvo un archivo que solo ya se pasa).

    Se agrupa por (prioridad, carpeta) y se recorre en ese orden, después por ruta: lo que define el flujo entra
    primero y un explorador recibe archivos que se leen juntos. Lo que no cabe en `max_lotes` queda solo en el índice.

    Las pruebas no abren lotes: cada una entra en el primer lote al que todavía le queda espacio, y si no cabe en
    ninguno queda solo en el índice. Así ningún explorador recibe un lote de puras pruebas.
    """
    grupos = {}
    for x in archivos:
        grupos.setdefault((x['prioridad'], os.path.dirname(x['ruta'])), []).append(x)
    prio = {x['ruta']: x['prioridad'] for x in archivos}
    lotes, solo_indice = [], []
    actual = None
    for (p, _), xs in sorted(grupos.items()):
        for x in sorted(xs, key=lambda y: y['ruta']):
            if p == PRIORIDAD_PRUEBAS:
                hueco = next((l for l in lotes if l['tokens'] + x['tokens'] <= presupuesto), None)
                if hueco is None:
                    solo_indice.append(x['ruta'])
                else:
                    hueco['archivos'].append(x['ruta'])
                    hueco['tokens'] += x['tokens']
                continue
            if actual is not None and actual['tokens'] + x['tokens'] <= presupuesto:
                actual['archivos'].append(x['ruta'])
                actual['tokens'] += x['tokens']
                continue
            if len(lotes) >= max_lotes:
                solo_indice.append(x['ruta'])
                continue
            actual = {'id': f'L{len(lotes) + 1}', 'tokens': x['tokens'], 'archivos': [x['ruta']]}
            lotes.append(actual)
    for lote in lotes:
        lote['carpetas'] = sorted({os.path.dirname(r) or '.' for r in lote['archivos']})
        lote['prioridad'] = min(prio[r] for r in lote['archivos'])
    return lotes, solo_indice


def inventario(repo, presupuesto=PRESUPUESTO_LOTE, max_lotes=MAX_LOTES, umbral_chico=UMBRAL_CHICO,
               umbral_grande=UMBRAL_GRANDE):
    """El inventario completo: resumen, totales por tipo y carpeta, exclusiones y el plan de lectura."""
    archivos = medir(repo)
    legibles = [x for x in archivos if not x['excluido']]
    total = sum(x['tokens'] for x in legibles)
    cl = clase(total, umbral_chico, umbral_grande)
    if cl == 'chico':
        modo = 'directo'
        lotes = []
        solo_indice = []
        directo = [x['ruta'] for x in sorted(legibles, key=lambda y: (y['prioridad'], y['ruta']))]
    else:
        modo = 'lotes'
        lotes, solo_indice = armar_lotes(legibles, presupuesto, max_lotes)
        directo = []
    en_lote = {r: l['id'] for l in lotes for r in l['archivos']}
    for x in archivos:
        x['lote'] = en_lote.get(x['ruta'], 'directo' if x['ruta'] in directo else None)

    def sumar(clave):
        acum = {}
        for x in archivos:
            k = clave(x)
            a = acum.setdefault(k, {'archivos': 0, 'lineas': 0, 'bytes': 0, 'tokens': 0})
            a['archivos'] += 1
            a['lineas'] += x['lineas']
            a['bytes'] += x['bytes']
            a['tokens'] += x['tokens']
        return dict(sorted(acum.items(), key=lambda kv: (-kv[1]['tokens'], -kv[1]['bytes'], kv[0])))

    excluidos = {}
    for x in archivos:
        if x['excluido']:
            excluidos.setdefault(x['excluido'], []).append(x['ruta'])
    pruebas = [x for x in legibles if x['prioridad'] == PRIORIDAD_PRUEBAS]
    return {
        'version': 1,
        'constantes': {'bytes_por_token': BYTES_POR_TOKEN, 'presupuesto_lote': presupuesto, 'max_lotes': max_lotes,
                       'umbral_chico': umbral_chico, 'umbral_grande': umbral_grande},
        'resumen': {
            'archivos': len(archivos), 'legibles': len(legibles),
            'lineas': sum(x['lineas'] for x in archivos), 'bytes': sum(x['bytes'] for x in archivos),
            'tokens': total, 'clase': cl, 'modo': modo, 'lotes': len(lotes),
            'tokens_en_lotes': sum(l['tokens'] for l in lotes),
            'tokens_solo_indice': sum(x['tokens'] for x in legibles if x['ruta'] in set(solo_indice)),
            'pruebas': {'archivos': len(pruebas), 'tokens': sum(x['tokens'] for x in pruebas),
                        'tokens_en_lotes': sum(x['tokens'] for x in pruebas if x['ruta'] in en_lote),
                        'tokens_solo_indice': sum(x['tokens'] for x in pruebas if x['ruta'] in set(solo_indice))},
        },
        'prioridades': {str(k): T(v) for k, v in PRIORIDADES.items()},
        'por_tipo': sumar(lambda x: x['tipo']),
        'por_carpeta': sumar(lambda x: x['ruta'].split('/')[0] if '/' in x['ruta'] else '.'),
        'mayores': [{'ruta': x['ruta'], 'tokens': x['tokens'], 'lineas': x['lineas']}
                    for x in sorted(legibles, key=lambda y: (-y['tokens'], y['ruta']))[:15]],
        'excluidos': {k: sorted(v) for k, v in sorted(excluidos.items())},
        'directo': directo,
        'lotes': lotes,
        'solo_indice': solo_indice,
        'archivos': archivos,
    }


def resumen_texto(inv):
    """Unas pocas líneas para la consola: es lo único que necesita leer el agente principal."""
    r = inv['resumen']
    e = util.entero
    lineas = [
        T('archivos: {0} ({1} legibles) · líneas: {2} · bytes: {3} · tokens estimados: {4}', r["archivos"],
          r["legibles"], e(r["lineas"]), e(r["bytes"]), e(r["tokens"])),
        T('clase: {0} · modo: {1}', T(r["clase"]), T(r["modo"]))
        + (T(' · {0} lotes, {1} tokens', r["lotes"], e(r["tokens_en_lotes"])) if r['lotes'] else ''),
    ]
    tipos = '; '.join(f'{T(k)} {e(v["tokens"])}' for k, v in inv['por_tipo'].items() if v['tokens'])
    if tipos:
        lineas.append(T('por tipo (tokens): {0}', tipos))
    for l in inv['lotes']:
        carpetas = ', '.join(l['carpetas'][:4]) + (' …' if len(l['carpetas']) > 4 else '')
        lineas.append(T('  {0}: {1} archivos, {2} tokens · {3} · {4}', l["id"], len(l["archivos"]), e(l["tokens"]),
                        T(PRIORIDADES[l["prioridad"]]), carpetas))
    if inv['solo_indice']:
        lineas.append(T('solo índice: {0} archivos, {1} tokens', len(inv["solo_indice"]), e(r["tokens_solo_indice"])))
    pr = r.get('pruebas') or {}
    if pr.get('archivos'):
        lineas.append(T('pruebas: {0} archivos, {1} tokens', pr["archivos"], e(pr["tokens"]))
                      + (T(' · {0} en lotes, solo en el espacio que sobra · {1} solo en el índice',
                           e(pr["tokens_en_lotes"]), e(pr["tokens_solo_indice"])) if r['modo'] == 'lotes'
                         else T(', al final de la lectura directa')))
    if inv['excluidos']:
        lineas.append(T('excluidos: ') + ', '.join(f'{k} {len(v)}' for k, v in inv['excluidos'].items()))
    return '\n'.join(lineas)
