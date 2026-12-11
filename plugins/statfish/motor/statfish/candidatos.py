"""Candidatos: los lugares del código donde un flujo puede fallar, buscados con reglas fijas y sin LLM.

Un explorador que lee un lote entero se salta fricciones: en la corrida de aceptación se perdió la mitad. Esta lista le
da, por lote, los lugares que no puede pasar por alto, y le exige una respuesta por cada uno: `regla`, `sin_friccion` o
`fuera_del_flujo`. No dice que haya una fricción: dice dónde mirar.

Las líneas vecinas del mismo tipo se juntan en un solo candidato y cada lote tiene un tope. Lo que pasa el tope se cuenta por archivo
en `fuera_del_tope`: la lista puede quedar corta, pero lo dice.
"""
import json
import os
import re

from . import fuente
from . import inventario as INV
from .idiomas import N, T
from .modelo import parsear_cita

ARCHIVO = 'descubrimientos/candidatos.json'
TOPE_LOTE = 80            # candidatos por lote
SALTOS = 3                # imports, o tipos, que se siguen desde un lote o desde el flujo
VECINAS = 3               # líneas de distancia a las que dos marcas del mismo tipo son una
ALTO = 12                 # líneas que abarca un candidato como máximo
LARGO_LINEA = 400         # una línea más larga es código generado
RESPUESTAS = ('regla', 'sin_friccion', 'fuera_del_flujo')

_JS = r'\.(jsx?|tsx?|mjs|cjs|vue|svelte|astro|html?)$'
_ESTILO = r'\.(css|scss|sass|less|pcss)$'
# tipo → (peso, archivos donde se busca, qué es, regex)
TIPOS = {
    'error_http': (4, None, N('una respuesta 4xx o 5xx, o el código que la revisa'),
                   r'\bstatus\b\W{0,6}[45]\d\d\b|\b[45]\d\d\b\W{0,3}\bstatus\b|[!(]\s*\w+\.ok\b|'
                   r'\b(status|abort|json|send|HttpResponse\w*|HTTPException|Response)\([^)\n]*\b[45]\d\d\b|'
                   r'^\s*\}?,?\s*[45]\d\d\s*[,)]?;?\s*$'),
    'captura': (4, None, N('un error capturado: puede perderse en silencio'),
                r'\bcatch\b\s*[({]|\.catch\(|^\s*except\b|\brescue\b'),
    'aviso': (3, None, N('un aviso de error que ve el usuario'),
              r'role=["\'{]+\s*["\']?alert|aria-live=|\b(no pud(imos|o|e)|int[eé]nta(lo)?|vuelve a intentar|'
              r'algo sali[oó] mal|try again|something went wrong)\b|\b(toast|notify|snackbar)\.?(error|warn)?\('),
    'espera': (3, None, N('una espera, un tope de tiempo o una cuenta regresiva'),
               r'\bset(Timeout|Interval)\(|AbortController|AbortSignal|\btimeout\b\s*[:=]|\b(cooldown|countdown|debounce)|'
               r'\b[A-Z_]*(SEGUNDOS|_MS|TIMEOUT|ESPERA|SECONDS)[A-Z_]*\s*='),
    'validacion': (3, None, N('una validación que puede rechazar lo que escribe el usuario'),
                   r'\.test\(|\bpattern=|\b(min|max)[Ll]ength=|setCustomValidity|checkValidity|\bsafeParse\(|'
                   r'=\s*/(\^|\\A)[^/\n]+/[a-z]*|\bz\.\w+\([^)]*\)\.(min|max|regex|email)\('),
    'limite': (3, None, N('un límite de uso o un estado que impide seguir'),
               r'\b(ya|already)\s+(te|la|lo|le)?\s*(dejaste|enviamos|enviaste|recibimos|usaste|existe|exists|sent|used)\b|'
               r'\b(l[ií]mite|rate.?limit|too many|bloquead[oa]|expirad[oa]|vencid[oa]|expired)\b'),
    'si_falta': (2, None, N('si falta un dato, no muestra o no hace nada, y no avisa'),
                 r'\bif\s*\(.*\)\s*(\{\s*)?return\s*(null|undefined|false|\'\'|""|;|\}|$)'),
    'salida': (2, None, N('una salida del sitio: otra pestaña, otra app u otro dominio'),
               r'target=["\']_blank|window\.open\(|location\.(href\s*=|assign\(|replace\()|wa\.me/|api\.whatsapp\.com|'
               r'\b(mailto|tel):'),
    'dependencia': (2, None, N('algo que puede faltar: un script ajeno, un permiso o una API del navegador'),
                    r'<script[^>]+src=["\']https?:|\b(turnstile|captcha|recaptcha|hcaptcha)\b|\bwindow\.[a-z]\w+\??\.\w|'
                    r'\bnavigator\.(clipboard|geolocation|share|serviceWorker|mediaDevices|credentials)|'
                    r'\b(local|session)Storage\.|\bcrypto\.(randomUUID|subtle)|import\.meta\.env\.|process\.env\.'),
    'estado_url': (2, None, N('un estado que viaja entre páginas y se puede perder'),
                   r'URLSearchParams|searchParams|useSearchParams|\bhistory\.(push|replace)State|location\.(search|state)'),
    'sin_js': (2, _JS, N('algo que no existe, o no responde, hasta que corre el JavaScript'),
               r'<noscript|<form\b[^>]*\bhidden\b|<(form|main|section)\b[^>]*display:\s*none|\bhydrate(Root)?\('),
    'bloqueo': (2, _JS, N('un control que se apaga o un paso que no avanza'), r'\bdisabled(=\{|\s*=\s*)(?!["\']?false)'),
    'oculto': (1, _ESTILO, N('algo que se esconde en algún tamaño de pantalla'), r'display:\s*none|visibility:\s*hidden'),
    'enlace_roto': (4, r'\.html?$', N('un enlace interno a una página que no está en el repo'), None),
}
_REGEX = {t: (re.compile(donde, re.I) if donde else None, re.compile(rx, re.I if t in ('aviso', 'limite', 'dependencia')
                                                                     else 0) if rx else None)
          for t, (_, donde, _, rx) in TIPOS.items()}
# Además de las pruebas (inventario.PRUEBA), candidatos no mira lo que no corre en el producto: scripts y configuración.
# El inventario sí los lee, porque la configuración trae, por ejemplo, los breakpoints.
_AJENO = re.compile(r'(^|/)scripts/|\.config\.\w+$', re.I)
_COMENTARIO = re.compile(r'^\s*(//|\*|/\*|#|<!--)')
_IMPORT = re.compile(r'(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\(\s*)["\']([^"\']+)["\']')
# Lo que una página o una hoja de estilos carga sin un import de JavaScript: <script src>, <link href> y @import.
_CARGA = re.compile(r'(?:\b(?:src|href)=|@import\s+(?:url\()?)["\']([^"\'#?]+\.(?:js|mjs|jsx|ts|tsx|css|scss))["\'?#]', re.I)
_EXTENSIONES = ('', '.js', '.jsx', '.ts', '.tsx', '.mjs', '.vue', '.svelte', '.astro', '/index.js', '/index.jsx',
                '/index.ts', '/index.tsx')
_HREF = re.compile(r'\b(?:href|action)=["\']([^"\'#?]+\.html?)(?:[#?][^"\']*)?["\']', re.I)
_POR_IMPORTS = {'js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'vue', 'svelte', 'astro', 'html', 'htm', 'css', 'scss', 'sass',
                'less', 'pcss'}

# Lenguajes donde un import nombra un módulo y no un archivo: se siguen los tipos. Cada archivo declara nombres (un
# tipo, a cualquier sangría, o una función de nivel superior, en la columna 0), y otro archivo que nombra uno de ellos
# lo usa. Cada patrón captura (palabra clave, nombre). Las familias no se mezclan: en un monorepo, el `User` de la app
# iOS no es el de la de Android.
_SWIFT = r'(?:(?:@\w+(?:\([^)\n]*\))?|public|private|fileprivate|internal|open|final|indirect|nonisolated|static)\s+)*'
_JVM = r'(?:(?:public|private|protected|internal|abstract|final|open|sealed|data|enum|annotation|inner|static|value)\s+)*'
_CS = r'(?:(?:public|private|protected|internal|static|sealed|abstract|partial|readonly|ref|unsafe|file)\s+)*'
DECLARA = {
    'swift': (('swift',), (
        re.compile(r'^[ \t]*' + _SWIFT + r'(struct|class|enum|protocol|actor|extension|typealias)\s+([A-Za-z_]\w*)', re.M),
        re.compile(r'^' + _SWIFT + r'(func)\s+([A-Za-z_]\w*)\s*[(<]', re.M))),
    'jvm': (('kt', 'kts', 'java'), (
        re.compile(r'^[ \t]*' + _JVM + r'(class|interface|object|enum|record|typealias)\s+([A-Za-z_]\w*)', re.M),
        re.compile(r'^(?:(?:public|private|internal|suspend|inline)\s+)*(fun)\s+(?:<[^>\n]*>\s*)?([A-Za-z_]\w*)\s*\(',
                   re.M))),
    'cs': (('cs',), (
        re.compile(r'^[ \t]*' + _CS + r'(class|struct|interface|enum|record)\s+([A-Za-z_]\w*)', re.M),)),
    'go': (('go',), (
        re.compile(r'^(type)\s+([A-Za-z_]\w*)', re.M),
        re.compile(r'^(func)\s+([A-Za-z_]\w*)\s*[(\[]', re.M))),
}
_FAMILIA = {ext: fam for fam, (exts, _) in DECLARA.items() for ext in exts}
_RESERVADAS = {'func', 'fun', 'var', 'let', 'val', 'case', 'class', 'struct', 'enum', 'interface', 'object', 'record',
               'protocol', 'extension', 'actor', 'type'}
_IDENT = re.compile(r'\b[A-Za-z_]\w*\b')


def _rota(repo, ruta, linea):
    for destino in _HREF.findall(linea):
        if re.match(r'^[a-z]+:|^//', destino, re.I):
            continue
        base = repo if destino.startswith('/') else os.path.join(repo, os.path.dirname(ruta))
        if not os.path.exists(os.path.normpath(os.path.join(base, destino.lstrip('/')))):
            return True
    return False


def tipos_de(repo, ruta, linea):
    """Los tipos de candidato de una línea, en el orden de TIPOS."""
    if len(linea) > LARGO_LINEA or not linea.strip() or _COMENTARIO.match(linea):
        return []
    salida = []
    for t, (donde, rx) in _REGEX.items():
        if donde is not None and not donde.search(ruta):
            continue
        if _rota(repo, ruta, linea) if rx is None else rx.search(linea):
            salida.append(t)
    return salida


def de_archivo(repo, ruta, lineas):
    """Los candidatos de un archivo. Dos líneas marcadas se juntan si se tocan o si son vecinas del mismo tipo.

    Cada candidato recibe una sola respuesta, así que juntar de más taparía una fricción con la explicación de otra. Una
    línea en blanco siempre separa.
    """
    grupos = []
    for i, linea in enumerate(lineas, 1):
        ts = tipos_de(repo, ruta, linea)
        if not ts:
            continue
        g = grupos[-1] if grupos else None
        junta = g and i - g['a'] < ALTO and all(x.strip() for x in lineas[g['b']:i]) and (
            i - g['b'] == 1 or (i - g['b'] <= VECINAS and set(ts) & set(g['tipos'])))
        if junta:
            g['b'] = i
            g['tipos'] += [t for t in ts if t not in g['tipos']]
        else:
            grupos.append({'a': i, 'b': i, 'tipos': ts, 'extracto': linea.strip()[:160]})
    return grupos


def _destino(ruta, importado, rutas):
    """El archivo del repo al que apunta un import: relativo, o con los alias «@/» y «~/» (la raíz o src/)."""
    if importado.startswith('.'):
        bases = [os.path.normpath(os.path.join(os.path.dirname(ruta), importado))]
    elif importado[:2] in ('@/', '~/'):
        bases = [importado[2:], f'src/{importado[2:]}', f'app/{importado[2:]}', f'public/{importado[2:]}']
    else:
        return None
    for b in bases:
        for e in _EXTENSIONES:
            if b.replace(os.sep, '/') + e in rutas:
                return b.replace(os.sep, '/') + e
    return None


def _importa(textos):
    rutas = set(textos)
    salida = {}
    for r, t in textos.items():
        # Una ruta sin «./» en un src es relativa a la página; con «/», a la raíz del sitio (que suele ser public/).
        cargas = [f'./{c}' if c[0] not in './~@' else f'@{c}' if c[0] == '/' else c for c in _CARGA.findall(t)]
        salida[r] = [d for d in (_destino(r, i, rutas) for i in _IMPORT.findall(t) + cargas) if d]
    return salida


def _extension(ruta):
    return os.path.splitext(ruta)[1].lower().lstrip('.')


def _usa(textos):
    """Por cada archivo de un lenguaje de DECLARA, los archivos que declaran los nombres que usa.

    Se leen sin comentarios: nombrar un servicio en un comentario no es usarlo. Un `extension X` cuenta solo si X se
    declara en el repo: si no, `extension View` haría de cualquier vista de SwiftUI un usuario de ese archivo.
    """
    familia = {r: _FAMILIA.get(_extension(r)) for r in textos}
    indice, extensiones, nombres = {}, [], {}
    for r, t in textos.items():
        fam = familia[r]
        if fam is None:
            continue
        codigo = fuente.sin_comentarios(t, r)
        for rx in DECLARA[fam][1]:
            for clave, nombre in rx.findall(codigo):
                if len(nombre) < 3 or nombre in _RESERVADAS:
                    continue
                if clave == 'extension':
                    extensiones.append((fam, nombre, r))
                else:
                    indice.setdefault((fam, nombre), set()).add(r)
        nombres[r] = set(_IDENT.findall(codigo))
    for fam, nombre, r in extensiones:
        if (fam, nombre) in indice:
            indice[(fam, nombre)].add(r)
    return {r: sorted({d for n in ns for d in indice.get((familia[r], n), ()) if d != r}) for r, ns in nombres.items()}


def seguimiento(textos):
    """Qué lenguajes del repo se siguen por imports, cuáles por tipos y cuáles no se siguen."""
    exts = sorted({_extension(r) for r in textos} - {''})
    return {'imports': [e for e in exts if e in _POR_IMPORTS], 'tipos': [e for e in exts if e in _FAMILIA],
            'sin_seguir': [e for e in exts if e not in _POR_IMPORTS and e not in _FAMILIA]}


def envuelven(importa, entradas):
    """Los archivos que importan a las entradas, a lo más a SALTOS imports: la app, el router y el punto de montaje.

    Lo que envuelve a una página también le pasa a quien la usa (la hidratación, una sesión que se abre al cargar, un
    manejador de errores), pero un import solo se sigue hacia abajo. No se baja desde ahí: las otras páginas que importa
    el router no son del flujo.
    """
    importan = {}
    for r, ds in importa.items():
        for d in ds:
            importan.setdefault(d, []).append(r)
    visto, frontera = set(entradas), set(entradas)
    for _ in range(SALTOS):
        frontera = {r for d in frontera for r in importan.get(d, ()) if r not in visto}
        visto |= frontera
    return visto - set(entradas)


def del_flujo(textos, entradas, importa=None, usa=None):
    """Los archivos del flujo: las entradas (archivos o carpetas), todo lo que importan, directa o indirectamente, lo
    que usan por tipos, a lo más a SALTOS tipos de distancia, y lo que las envuelve (ver `envuelven`)."""
    importa = _importa(textos) if importa is None else importa
    usa = _usa(textos) if usa is None else usa
    inicio = set()
    for e in entradas:
        limpia = os.path.normpath(e).replace(os.sep, '/')
        propios = [r for r in textos if r == limpia or r.startswith(limpia + '/')]
        if not propios:
            raise ValueError(T('--flujo: «{0}» no es un archivo ni una carpeta de código del repo', e))
        inicio.update(propios)
    visto = set(inicio)

    def cerrar(nivel):
        """El nivel más todo lo que importa, sin límite."""
        pila = list(nivel)
        while pila:
            for d in importa.get(pila.pop(), ()):
                if d not in visto:
                    visto.add(d)
                    nivel.add(d)
                    pila.append(d)
        return nivel

    nivel = cerrar(inicio)
    for _ in range(SALTOS):
        nuevos = {d for r in nivel for d in usa.get(r, ()) if d not in visto}
        if not nuevos:
            break
        visto.update(nuevos)
        nivel = cerrar(nuevos)
    return visto | envuelven(importa, inicio)


def prestar(textos, lote_de, importa=None, usa=None):
    """El lote que lee cada archivo sin lote: el más cercano que lo importa, o que usa sus tipos, a lo más a SALTOS.

    En un repo mediano, las páginas entran en un lote y los hooks o librerías que usan, no. Sin esto, sus candidatos no
    tendrían quién los lea.
    """
    importa = _importa(textos) if importa is None else importa
    usa = _usa(textos) if usa is None else usa
    deps = {r: importa.get(r, []) + usa.get(r, []) for r in textos}
    lector = {}
    frontera = [(r, l) for r, l in sorted(lote_de.items(), key=lambda kv: (orden_natural(str(kv[1])), kv[0])) if l]
    visto = {r for r, _ in frontera}
    for _ in range(SALTOS):
        siguiente = []
        for r, l in frontera:
            for d in deps.get(r, []):
                if d not in visto:
                    visto.add(d)
                    lector[d] = l
                    siguiente.append((d, l))
        frontera = siguiente
    return lector


def buscar(repo, inventario, tope=TOPE_LOTE, flujo=()):
    """Los candidatos del repo, repartidos en los lotes del inventario y con un tope por lote.

    Con `flujo` (las entradas de la pregunta), solo los de esos archivos y de lo que importan: el resto se cuenta, pero
    no se lista.
    """
    encontrados, textos, datos = [], {}, {}
    for x in inventario['archivos']:
        if x['excluido'] or x['tipo'] not in ('componente', 'plantilla', 'codigo', 'estilo') or \
                INV.PRUEBA.search(x['ruta']) or _AJENO.search(x['ruta']):
            continue
        with open(os.path.join(repo, x['ruta']), encoding='utf-8', errors='ignore') as f:
            textos[x['ruta']] = f.read()
        datos[x['ruta']] = x
    importa, usa = _importa(textos), _usa(textos)
    dentro = del_flujo(textos, flujo, importa, usa) if flujo else set(textos)
    otros = 0
    lector = prestar(textos, {r: x.get('lote') for r, x in datos.items()}, importa, usa)
    for ruta, texto in textos.items():
        x = datos[ruta]
        grupos = de_archivo(repo, ruta, texto.split('\n'))
        if ruta not in dentro:
            otros += len(grupos)
            continue
        for g in grupos:
            encontrados.append({**g, 'ruta': ruta, 'lote': x.get('lote') or lector.get(ruta),
                                'prestado': not x.get('lote'), 'prioridad': x['prioridad'],
                                'peso': sum(TIPOS[t][0] for t in g['tipos'])})
    por_lote = {}
    for c in encontrados:
        por_lote.setdefault(c['lote'], []).append(c)
    elegidos, fuera = [], {}
    for lote, cs in por_lote.items():
        cs.sort(key=lambda c: (-c['peso'], c['prioridad'], c['ruta'], c['a']))
        corte = 0 if lote is None else tope       # sin lote no hay quién lo lea: va directo a fuera_del_tope
        elegidos += cs[:corte]
        for c in cs[corte:]:
            k = (c['lote'] or T('sin lote'), c['ruta'])
            fuera[k] = fuera.get(k, 0) + 1
    elegidos.sort(key=lambda c: (orden_natural(str(c['lote'])), c['ruta'], c['a']))
    salida = [{'id': f'C{i}', 'lote': c['lote'], 'tipos': c['tipos'],
               'cita': f'{c["ruta"]}:{c["a"]}' + (f'-{c["b"]}' if c['b'] > c['a'] else ''), 'extracto': c['extracto'],
               **({'fuera_del_lote': True} if c['prestado'] else {})}
              for i, c in enumerate(elegidos, 1)]
    por_tipo = {}
    for c in salida:
        for t in c['tipos']:
            por_tipo[t] = por_tipo.get(t, 0) + 1
    return {
        'version': 1, 'tope_por_lote': tope, 'flujo': sorted(flujo),
        'resumen': {'encontrados': len(encontrados) + otros, 'fuera_del_flujo': otros, 'candidatos': len(salida),
                    'fuera_del_tope': sum(fuera.values()),
                    'por_tipo': dict(sorted(por_tipo.items(), key=lambda kv: (-kv[1], kv[0])))},
        'tipos': {t: T(v[2]) for t, v in TIPOS.items()},
        'seguimiento': seguimiento(textos),
        'candidatos': salida,
        'fuera_del_tope': [{'lote': l, 'archivo': a, 'candidatos': n} for (l, a), n in sorted(fuera.items())],
    }


def orden_natural(texto):
    return [int(t) if t.isdigit() else t for t in re.split(r'(\d+)', texto)]


def leer(corrida):
    """descubrimientos/candidatos.json, o None si la corrida no lo tiene."""
    ruta = corrida.ruta(*ARCHIVO.split('/'))
    if not os.path.exists(ruta):
        return None
    with open(ruta, encoding='utf-8') as f:
        return json.load(f)


def toca(cita, otra, margen=VECINAS):
    try:
        (r1, a1, b1), (r2, a2, b2) = parsear_cita(cita), parsear_cita(otra)
    except ValueError:
        return False
    return r1 == r2 and a1 - margen <= b2 and a2 - margen <= b1


def revisar_respuestas(lista, lotes, reglas):
    """Cruza los candidatos con lo que respondió cada lote. Devuelve (filas, sin responder, avisos).

    Un candidato respondido con `regla` necesita una regla que cite ese lugar: si no, la respuesta no deja nada que
    el modelo pueda usar.
    """
    por_id = {c['id']: c for c in lista['candidatos']}
    dadas, avisos = {}, []
    for lote in lotes:
        lid = lote.get('lote')
        for r in lote.get('candidatos') or []:
            cid = r.get('id') if isinstance(r, dict) else None
            if cid not in por_id:
                avisos.append(T('{0}: respuesta a un candidato que no existe ({1})', lid, cid))
                continue
            if r.get('respuesta') not in RESPUESTAS:
                avisos.append(T('{0}, {1}: respuesta «{2}» no válida ({3})', lid, cid, r.get("respuesta"),
                                ", ".join(RESPUESTAS)))
                continue
            if not str(r.get('motivo') or '').strip():
                avisos.append(T('{0}, {1}: falta el motivo', lid, cid))
                continue
            dadas.setdefault(cid, {**r, 'lote': lid})
    citas = [e['cita'] for r in reglas for e in r.get('evidencia', [])]
    filas, sin = [], []
    for cid, c in por_id.items():
        r = dadas.get(cid)
        if r is None:
            sin.append(c)
            continue
        if r['respuesta'] == 'regla' and not any(toca(c['cita'], x) for x in citas):
            avisos.append(T('{0} ({1}): dice «regla», pero ninguna regla cita ese lugar', cid, c["cita"]))
        # `lugar` y no `cita`: lo escribió el motor, así que no cuenta en la precisión de la evidencia.
        filas.append({'id': cid, 'lugar': c['cita'], 'tipos': c['tipos'], 'respuesta': r['respuesta'],
                      'motivo': str(r['motivo']).strip(), 'lote': r['lote']})
    return filas, sin, avisos


def sin_modelo(respuestas, citas):
    """Los candidatos respondidos «regla» cuyo lugar no cita ninguna de `citas` (las del modelo y las descartadas).

    Un explorador que dice «regla» encontró una fricción posible. Si después no entra al modelo ni se descarta con su
    motivo, se pierde sin que nadie lo decida: en una corrida de aceptación, 20 de 31 quedaron así.
    """
    return [x for x in respuestas if x.get('respuesta') == 'regla' and not any(toca(x['lugar'], c) for c in citas)]


def resumen_texto(datos):
    r = datos['resumen']
    lineas = [T('candidatos: {0} de {1} lugares encontrados', r["candidatos"], r["encontrados"])
              + (T(' · {0} en archivos fuera del flujo', r["fuera_del_flujo"]) if r['fuera_del_flujo'] else '')
              + (T(' · {0} fuera del tope de {1} por lote o sin lote', r["fuera_del_tope"], datos["tope_por_lote"])
                 if r['fuera_del_tope'] else '')]
    lineas.append(T('por tipo: ') + (', '.join(f'{t} {n}' for t, n in r['por_tipo'].items()) or '—'))
    seg = datos.get('seguimiento') or {}
    partes = [f'{nombre} {", ".join(seg[k])}' for k, nombre in (('imports', T('por imports')), ('tipos', T('por tipos')),
                                                                  ('sin_seguir', T('sin seguir'))) if seg.get(k)]
    if partes:
        lineas.append(T('lenguajes seguidos: ') + ' · '.join(partes))
    por_lote = {}
    for c in datos['candidatos']:
        por_lote.setdefault(c['lote'], []).append(c['id'])
    for lote, ids in por_lote.items():
        lineas.append(f'  {lote}: {len(ids)} ({ids[0]} a {ids[-1]})')
    for f in datos['fuera_del_tope'][:10]:
        lineas.append(T('  fuera: {0} ({1}, {2})', f["archivo"], f["candidatos"], f["lote"]))
    if len(datos['fuera_del_tope']) > 10:
        lineas.append(T('  … y {0} archivos más (ver {1})', len(datos["fuera_del_tope"]) - 10, ARCHIVO))
    return '\n'.join(lineas)
