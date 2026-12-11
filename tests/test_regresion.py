"""El caso de regresión: banco/corrida, una corrida completa sobre el sitio roto del banco.

Si una de estas pruebas falla después de tocar el motor, cambió una fórmula o un sorteo: las corridas ya hechas dejarían
de reproducirse. Si el cambio es a propósito, vuelve a correr `statfish correr banco/corrida` y explica por qué.
"""
import contextlib
import io
import json
import os
import random
import re
import shutil
import subprocess
import sys
import tempfile
import unittest

import apoyo
import test_comprobar as TC
from statfish import cadena as C
from statfish import candidatos as CAN
from statfish import cli
from statfish import comprobacion as COM
from statfish import modelo as M
from statfish import red as R

sys.path.insert(0, apoyo.BANCO)
import puntuar as PU  # noqa: E402

LENTO = os.environ.get('STATFISH_LENTO') == '1'


def copia():
    """banco/ en una carpeta temporal, para que reproducir no escriba en el repo."""
    d = tempfile.mkdtemp(prefix='statfish-banco-')
    for nombre in ('roto', 'corrida'):
        shutil.copytree(os.path.join(apoyo.BANCO, nombre), os.path.join(d, nombre))
    return os.path.join(d, 'corrida')


class Corrida(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.corrida = M.Corrida(apoyo.CORRIDA)
        cls.modelo = cls.corrida.modelo()
        cls.res = M.leer_json(cls.corrida.ruta('salida', 'resultados.json'))

    def test_reproduce_los_mismos_bytes(self):
        d = copia()
        out = io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            codigo = cli.main(['reproducir', d])
        self.assertEqual(codigo, 0, out.getvalue())
        rep = M.leer_json(os.path.join(d, 'salida', 'reproduccion.json'))
        self.assertEqual(rep['entradas_cambiadas'], [])
        self.assertTrue(rep['salidas'])
        self.assertEqual(set(rep['salidas'].values()), {'idéntico'})
        self.assertEqual(rep['evidencia']['resumen'].get('vigente'), rep['evidencia']['resumen']['citas'])

    def test_cobertura_completa(self):
        cob = self.res['cobertura']
        self.assertEqual(cob['pares']['cubiertos'], cob['pares']['universo'])
        self.assertEqual(cob['arcos']['cubiertos_total'], cob['arcos']['universo'])
        self.assertEqual(self.res['fidelidad']['automatica']['fuera'], 0)
        self.assertEqual(self.res['restricciones']['violaciones'], [])

    def test_los_desenlaces_suman_uno_y_nada_queda_sin_regla(self):
        self.assertAlmostEqual(sum(self.res['desenlaces'].values()), 1, places=12)
        self.assertNotIn('sin_regla', self.res['reglas'])
        self.assertAlmostEqual(self.res['hipotesis']['todos']['perdida'], 0, places=12)

    def test_caminos_igual_lineal(self):
        red, cad, t = R.Red(self.modelo), C.Cadena(self.modelo), M.theta_p50(self.modelo)
        for U in red.uniformes(random.Random(5), 200):
            u, _ = red.muestrear(U, t)
            (a1, r1), (a2, r2) = cad._suma_por_caminos(u, t), cad._absorcion_lineal(u, t)
            for x, y in ((a1, a2), (r1, r2)):
                for k in set(x) | set(y):
                    self.assertAlmostEqual(x.get(k, 0), y.get(k, 0), places=12)

    def test_responde_todos_los_candidatos(self):
        from statfish import descubrimientos as DES
        lotes = DES.leer_lotes(self.corrida.ruta('descubrimientos', 'lotes'))
        filas, sin, avisos = CAN.revisar_respuestas(CAN.leer(self.corrida), lotes, DES.leer(self.corrida)['reglas'])
        self.assertEqual((len(filas), sin, avisos), (23, [], []))

    def test_encuentra_la_clave_entera(self):
        # Se escribió conociendo la clave: prueba al puntuador y a la corrida, no a Statfish.
        r = PU.puntuar(PU.marcas_de(self.corrida), PU.leer_clave())
        self.assertEqual((r['recall'], r['precision'], r['trampas'], r['sin_calce']), (1, 1, [], []))

    def test_contagio(self):
        c = self.res['contagio']
        self.assertTrue(c['lee'])
        self.assertEqual(len(c['por_ronda']), c['rondas'] + 1)
        self.assertTrue(c['comprobacion']['dentro'], c['comprobacion']['max_z'])
        self.assertEqual(next(iter(c['reglas'])), 'R10')
        self.assertEqual(c['por_ronda'][0]['metricas'], self.res['metricas'])

    def test_el_informe_lleva_el_titulo_del_modelo(self):
        # Las tablas del contagio tienen su propio título: no pueden quedar en la pestaña ni en la cabecera.
        titulo = self.modelo.informe['titulo']
        html = M.leer_texto(self.corrida.ruta('informe.html'))
        self.assertEqual(re.search(r'<title>(.*?)</title>', html)[1], f'Statfish · {titulo}')
        self.assertEqual(re.search(r'<h1>(.*?)</h1>', html)[1], titulo)

    def test_no_guarda_rutas_de_la_maquina(self):
        for base, _, archivos in os.walk(apoyo.CORRIDA):
            for a in archivos:
                if not a.endswith('.png'):
                    texto = M.leer_texto(os.path.join(base, a))
                    self.assertNotRegex(texto, r'/(Users|home|private)/|file:///', a)


class ComprobacionGuardada(unittest.TestCase):
    def test_confirma_los_defectos_comprobables(self):
        comp = COM.leer(M.Corrida(apoyo.CORRIDA))
        self.assertTrue(comp['al_dia'])
        esperado = {d['id'].replace('D', 'R'): 'comprobada' if d.get('condicion') else 'no_comprobable'
                    for d in PU.leer_clave()['defectos']}
        self.assertEqual({r: x['estado'] for r, x in comp['reglas'].items()}, esperado)

    @unittest.skipUnless(LENTO and TC.NODE and TC.NAVEGADOR, 'abre el navegador unos 2 min: STATFISH_LENTO=1 y Playwright')
    def test_en_el_navegador_roto_los_tiene_y_limpio_no(self):
        for sitio, esperado in (('roto', 'comprobada'), ('limpio', 'no_ocurre')):
            salida = os.path.join(tempfile.mkdtemp(prefix='statfish-comp-'), 'r.json')
            r = subprocess.run([TC.NODE, TC.COMPROBAR, apoyo.CORRIDA, '--sitio', os.path.join(apoyo.BANCO, sitio),
                                '--salida', salida, '--veces', '2'], capture_output=True, text=True, timeout=900)
            self.assertEqual(r.returncode, 0, r.stderr)
            with open(salida, encoding='utf-8') as f:
                reglas = json.load(f)['reglas']
            self.assertEqual({k: x['estado'] for k, x in reglas.items()},
                             {k: 'no_comprobable' if k == 'R10' else esperado for k in reglas}, sitio)


if __name__ == '__main__':
    unittest.main()
