"""Lo que recibe quien instala el plugin: lanzadores que arrancan, una sola versión y rutas que viajan con él."""
import glob
import json
import os
import re
import unittest

import apoyo

PLUGIN = os.path.join(apoyo.RAIZ, 'plugins', 'statfish')
# Código en línea y destinos de enlaces de un markdown.
_SPAN = re.compile(r'`([^`\n]+)`|\]\(([^)\s]+)\)')
# Las corridas también tienen render/: ahí no se puede saber si la ruta es del plugin.
_AMBIGUAS = {'render'}


def _json(*ruta):
    with open(os.path.join(*ruta), encoding='utf-8') as f:
        return json.load(f)


class Lanzadores(unittest.TestCase):
    @unittest.skipIf(os.name == 'nt', 'Windows no tiene permiso de ejecución')
    def test_se_pueden_ejecutar(self):
        carpeta = os.path.join(PLUGIN, 'bin')
        nombres = sorted(os.listdir(carpeta))
        self.assertEqual(nombres, ['statfish', 'statfish-comprobar', 'statfish-render'])
        for nombre in nombres:
            with self.subTest(nombre):
                modo = os.stat(os.path.join(carpeta, nombre)).st_mode
                self.assertEqual(modo & 0o111, 0o111, f'{nombre} no tiene permiso de ejecución: {modo & 0o777:o}')


class Version(unittest.TestCase):
    def test_el_marketplace_ofrece_la_del_plugin(self):
        ofrecido, = _json(apoyo.RAIZ, '.claude-plugin', 'marketplace.json')['plugins']
        self.assertEqual(ofrecido['version'], _json(PLUGIN, '.claude-plugin', 'plugin.json')['version'])


def _rutas(texto):
    """Las palabras con «/» del código en línea y de los enlaces, sin comillas ni URLs."""
    for m in _SPAN.finditer(texto):
        for palabra in (m.group(1) or m.group(2)).split():
            palabra = palabra.strip('"\'`,;()')
            if '/' in palabra and '://' not in palabra:
                yield palabra


def _hasta_un_comodin(ruta):
    """La ruta hasta el primer segmento que no se puede comprobar (<fecha>, …, *)."""
    partes = []
    for p in ruta.split('/'):
        if any(c in p for c in '<>…*{}'):
            break
        partes.append(p)
    return '/'.join(partes)


class Rutas(unittest.TestCase):
    def test_lo_que_citan_skills_y_agentes_viaja_con_el_plugin(self):
        del_plugin = {x for x in os.listdir(PLUGIN) if not x.startswith('.')} - _AMBIGUAS
        de_la_raiz = {x for x in os.listdir(apoyo.RAIZ) if not x.startswith('.')} - {'plugins'}
        archivos = glob.glob(os.path.join(PLUGIN, 'skills', '*', '*.md')) + glob.glob(os.path.join(PLUGIN, 'agents', '*.md'))
        self.assertTrue(archivos)
        problemas, revisadas = [], 0
        for archivo in sorted(archivos):
            carpeta = os.path.dirname(archivo)
            nombre = os.path.relpath(archivo, PLUGIN)
            with open(archivo, encoding='utf-8') as f:
                texto = f.read()
            for palabra in sorted(set(_rutas(texto))):
                expandida = palabra.replace('${CLAUDE_SKILL_DIR}', carpeta).replace('${CLAUDE_PLUGIN_ROOT}', PLUGIN)
                ruta = _hasta_un_comodin(expandida)
                primero = ruta.split('/')[0]
                if expandida != palabra or ruta.startswith(('../', './')):
                    destino = os.path.normpath(os.path.join(carpeta, ruta))
                elif primero == 'plugins':
                    destino = os.path.normpath(os.path.join(apoyo.RAIZ, ruta))
                elif primero in del_plugin:
                    destino = os.path.normpath(os.path.join(PLUGIN, ruta))
                elif primero in de_la_raiz:
                    problemas.append(f'{nombre}: «{palabra}» está en el repositorio y no viaja con el plugin '
                                     '(remite a un archivo del plugin o enlaza a GitHub)')
                    continue
                else:
                    continue        # una ruta de la corrida o del repo analizado
                revisadas += 1
                if not (destino == PLUGIN or destino.startswith(PLUGIN + os.sep)):
                    problemas.append(f'{nombre}: «{palabra}» sale del plugin')
                elif not os.path.exists(destino):
                    problemas.append(f'{nombre}: «{palabra}» no existe en el plugin')
        self.assertGreater(revisadas, 10)
        self.assertEqual(problemas, [])


if __name__ == '__main__':
    unittest.main()
