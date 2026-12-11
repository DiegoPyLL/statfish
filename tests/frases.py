"""Las frases que el plugin le escribe a la gente: las claves que necesita cada catálogo de datos/idiomas/.

Salen del código: los literales de T(…) y N(…) en el motor (Python) y de T(…) en render/ (Node), y los VALORES que el
motor guarda como dato y traduce al mostrarlos.

    python3 tests/frases.py            → imprime las que le faltan o le sobran a cada catálogo
"""
import ast
import glob
import json
import os
import re

import apoyo
from statfish import idiomas

PLUGIN = os.path.join(apoyo.RAIZ, 'plugins', 'statfish')
_JS_T = re.compile(r"(?<![\w.])T\(\s*((?:'(?:[^'\\]|\\.)*'(?:\s*\+\s*)?)+|`[^`$]*`)")


def del_motor():
    frases, dinamicas = set(), []
    for ruta in sorted(glob.glob(os.path.join(PLUGIN, 'motor', 'statfish', '*.py'))):
        if os.path.basename(ruta) == 'idiomas.py':
            continue
        with open(ruta, encoding='utf-8') as f:
            arbol = ast.parse(f.read())
        for n in ast.walk(arbol):
            if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in ('T', 'N'):
                if isinstance(n.args[0], ast.Constant):
                    frases.add(n.args[0].value)
                elif n.func.id == 'N':
                    dinamicas.append(f'{os.path.basename(ruta)}:{n.lineno}')
    return frases, dinamicas


def de_node():
    frases = set()
    for ruta in sorted(glob.glob(os.path.join(PLUGIN, 'render', '*.mjs'))):
        if os.path.basename(ruta) == 'idiomas.mjs':
            continue
        with open(ruta, encoding='utf-8') as f:
            for m in _JS_T.finditer(f.read()):
                literal = m.group(1)
                if literal.startswith('`'):
                    frases.add(literal[1:-1])
                else:
                    partes = re.findall(r"'((?:[^'\\]|\\.)*)'", literal)
                    frases.add(''.join(p.replace("\\'", "'").replace('\\n', '\n').replace('\\\\', '\\') for p in partes))
    return frases


def todas():
    return del_motor()[0] | de_node() | set(idiomas.VALORES)


if __name__ == '__main__':
    claves = todas()
    for codigo in idiomas.IDIOMAS[1:]:
        ruta = os.path.join(idiomas.CARPETA, f'{codigo}.json')
        cat = json.load(open(ruta, encoding='utf-8')) if os.path.exists(ruta) else {}
        print(f'{codigo}: faltan {len(claves - set(cat))}, sobran {len(set(cat) - claves)}')
        for x in sorted(claves - set(cat))[:20]:
            print('  falta', json.dumps(x, ensure_ascii=False))
        for x in sorted(set(cat) - claves)[:20]:
            print('  sobra', json.dumps(x, ensure_ascii=False))
