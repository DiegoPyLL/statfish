"""Comentarios del código fuente: dónde están, para no tomarlos como evidencia de una regla ni como uso de un tipo.

`sin_comentarios` devuelve el mismo texto con cada comentario cambiado por espacios: conserva los saltos de línea y las
columnas, así que una línea o un tramo del original se compara con el mismo tramo sin comentarios. Respeta los strings:
un `//` dentro de "https://…" no es un comentario. Es una heurística sin parser: ante la duda, deja el texto como código.
"""
import os
import re

# (extensiones, comentarios de línea, comentarios de bloque (abre, cierra), delimitadores de string)
_FAMILIAS = (
    (('js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'jsonc', 'json5'), ('//',), (('/*', '*/'),), ('`', '"', "'")),
    (('swift',), ('//',), (('/*', '*/'),), ('"""', '"')),
    (('kt', 'kts', 'scala', 'dart', 'groovy', 'gradle'), ('//',), (('/*', '*/'),), ('"""', "'''", '"', "'")),
    (('java', 'cs', 'c', 'h', 'cc', 'cpp', 'hpp', 'm', 'mm', 'rs'), ('//',), (('/*', '*/'),), ('"', "'")),
    (('go',), ('//',), (('/*', '*/'),), ('`', '"', "'")),
    (('scss', 'sass', 'less'), ('//',), (('/*', '*/'),), ('"', "'")),
    (('css', 'pcss'), (), (('/*', '*/'),), ('"', "'")),
    (('py', 'pyi', 'toml'), ('#',), (), ('"""', "'''", '"', "'")),
    (('rb', 'sh', 'bash', 'zsh', 'yml', 'yaml', 'r', 'pl', 'ex', 'exs', 'tf', 'properties', 'conf'), ('#',), (),
     ('"', "'")),
    (('ini', 'cfg'), ('#', ';'), (), ('"', "'")),
    (('sql',), ('--',), (('/*', '*/'),), ("'", '"')),
    (('lua',), ('--',), (('--[[', ']]'),), ('"', "'")),
    # Plantillas: HTML más el JavaScript y el CSS de sus <script> y <style>.
    (('html', 'htm', 'vue', 'svelte', 'astro', 'erb', 'hbs', 'njk', 'ejs', 'liquid', 'twig'), ('//',),
     (('<!--', '-->'), ('/*', '*/')), ('`', '"', "'")),
    (('php',), ('//', '#'), (('/*', '*/'), ('<!--', '-->')), ('"', "'")),
    (('xml', 'svg'), (), (('<!--', '-->'),), ('"', "'")),
    (('md', 'mdx'), (), (('<!--', '-->'),), ()),
)
# Estos abren un comentario solo al principio de la línea o después de un espacio: `$#`, `a#b` o `x;y` no lo son.
_TRAS_ESPACIO = ('#', ';')


class _Sintaxis:
    def __init__(self, lineas, bloques, strings):
        self.lineas = lineas
        self.cierre = dict(bloques)
        self.strings = strings
        marcas = sorted(set(lineas) | set(self.cierre) | set(strings), key=lambda x: (-len(x), x))
        self.abre = re.compile('|'.join(map(re.escape, marcas)))
        # Dentro de un string: un escape, el cierre o, si es de una línea, el salto de línea.
        self.dentro = {d: re.compile(r'\\.|' + re.escape(d) + ('' if len(d) == 3 or d == '`' else r'|\n'), re.S)
                       for d in strings}


SINTAXIS = {ext: _Sintaxis(lineas, bloques, strings)
            for exts, lineas, bloques, strings in _FAMILIAS for ext in exts}
_NO_SALTO = re.compile(r'[^\n]')


def sintaxis_de(ruta):
    return SINTAXIS.get(os.path.splitext(ruta)[1].lower().lstrip('.'))


def _blanco(texto):
    return _NO_SALTO.sub(' ', texto)


def _abre_linea(texto, i, marca):
    antes = texto[i - 1] if i else '\n'
    if marca == '//' and antes == ':':          # https://, file://: no es un comentario
        return False
    return marca not in _TRAS_ESPACIO or antes.isspace()


def sin_comentarios(texto, ruta):
    """El texto con cada comentario cambiado por espacios, según la extensión de `ruta`. Sin sintaxis conocida, igual."""
    s = sintaxis_de(ruta)
    if s is None:
        return texto
    salida, i, n = [], 0, len(texto)
    while i < n:
        m = s.abre.search(texto, i)
        if not m:
            salida.append(texto[i:])
            break
        j, marca = m.start(), m.group()
        salida.append(texto[i:j])
        if marca in s.dentro:
            k = m.end()
            while True:
                f = s.dentro[marca].search(texto, k)
                if f is None:
                    fin = n
                    break
                if f.group().startswith('\\'):
                    k = f.end()
                    continue
                fin = f.end() if f.group() == marca else f.start()
                break
            salida.append(texto[j:fin])
        elif marca in s.cierre:
            k = texto.find(s.cierre[marca], m.end())
            fin = n if k < 0 else k + len(s.cierre[marca])
            salida.append(_blanco(texto[j:fin]))
        elif _abre_linea(texto, j, marca):
            k = texto.find('\n', m.end())
            fin = n if k < 0 else k
            salida.append(_blanco(texto[j:fin]))
        else:
            fin = m.end()
            salida.append(marca)
        i = fin
    return ''.join(salida)
