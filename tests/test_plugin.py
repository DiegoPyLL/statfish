"""Lo que recibe quien instala el plugin: lanzadores que arrancan y una sola versión."""
import json
import os
import unittest

import apoyo

PLUGIN = os.path.join(apoyo.RAIZ, 'plugins', 'statfish')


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


if __name__ == '__main__':
    unittest.main()
