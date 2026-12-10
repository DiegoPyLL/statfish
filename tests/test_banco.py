"""El banco de medición: que la clave siga calzando con roto/ y que el puntuador cuente lo que dice."""
import filecmp
import os
import sys
import unittest

import apoyo
from statfish import candidatos as CAN
from statfish import evidencia as EV
from statfish import inventario as INV

sys.path.insert(0, apoyo.BANCO)
import puntuar as PU  # noqa: E402

ROTO, LIMPIO = os.path.join(apoyo.BANCO, 'roto'), os.path.join(apoyo.BANCO, 'limpio')


def _marca(i, *citas):
    return {'id': i, 'citas': list(citas)}


class Clave(unittest.TestCase):
    def setUp(self):
        self.clave = PU.leer_clave()

    def test_diez_defectos_y_tres_trampas(self):
        self.assertEqual((len(self.clave['defectos']), len(self.clave['trampas'])), (10, 3))

    def test_cada_cita_esta_en_su_lugar(self):
        for x in self.clave['defectos'] + self.clave['trampas']:
            for e in x['evidencia']:
                with self.subTest(x['id'], cita=e['cita']):
                    self.assertEqual(EV.verificar_cita(ROTO, e['cita'], e['extracto'], {})['estado'], 'vigente')

    def test_los_defectos_no_estan_en_limpio_y_las_trampas_si(self):
        for x in self.clave['defectos']:
            en_limpio = [EV.verificar_cita(LIMPIO, e['cita'], e['extracto'], {})['estado'] for e in x['evidencia']]
            self.assertIn('vencida', en_limpio, x['id'])
        for x in self.clave['trampas']:
            for e in x['evidencia']:
                self.assertNotEqual(EV.verificar_cita(LIMPIO, e['cita'], e['extracto'], {})['estado'], 'vencida', x['id'])

    def test_el_sitio_no_delata_la_clave(self):
        self.assertEqual(sorted(os.listdir(ROTO)), sorted(os.listdir(LIMPIO)))
        for nombre in os.listdir(ROTO):
            with open(os.path.join(ROTO, nombre), encoding='utf-8') as f:
                texto = f.read().lower()
            for pista in ('defecto', 'trampa', 'plantado', 'a propósito', 'bug', 'fixme', 'fricción'):
                self.assertNotIn(pista, texto, nombre)
        self.assertFalse(filecmp.cmp(os.path.join(ROTO, 'app.js'), os.path.join(LIMPIO, 'app.js'), shallow=False))


class Puntuar(unittest.TestCase):
    def setUp(self):
        self.clave = PU.leer_clave()

    def test_recall_y_precision(self):
        r = PU.puntuar([_marca('R1', 'app.js:14'), _marca('R2', 'app.js:73'), _marca('R3', 'index.html:30')], self.clave)
        self.assertEqual((r['encontrados'], r['recall']), (2, 0.2))
        self.assertAlmostEqual(r['precision'], 2 / 3)
        self.assertEqual(r['sin_calce'], ['R3'])

    def test_una_trampa_baja_la_precision_y_se_nombra(self):
        r = PU.puntuar([_marca('R1', 'app.js:14'), _marca('R2', 'app.js:10-12')], self.clave)
        self.assertEqual((r['precision'], r['trampas']), (0.5, ['T1']))

    def test_gana_lo_mas_cercano(self):
        # La línea 73 es D3; la trampa T3 termina en la 71 y quedaría dentro del margen.
        self.assertEqual(PU.cruzar([_marca('R', 'app.js:73')], self.clave)[0], {'id': 'R', 'defectos': ['D3'], 'trampas': []})

    def test_citar_el_archivo_entero_no_cuenta(self):
        self.assertEqual(PU.puntuar([_marca('R', 'app.js:1-95')], self.clave)['encontrados'], 0)

    def test_acepta_la_ruta_desde_la_raiz_del_repo(self):
        self.assertEqual(PU.puntuar([_marca('R', 'banco/roto/app.js:14')], self.clave)['encontrados'], 1)

    def test_sin_reglas_no_hay_precision(self):
        r = PU.puntuar([], self.clave)
        self.assertEqual((r['recall'], r['precision'], len(r['faltan'])), (0, None, 10))


class CandidatosDelBanco(unittest.TestCase):
    def test_llegan_a_los_defectos_que_se_ven_en_el_codigo(self):
        datos = CAN.buscar(ROTO, INV.inventario(ROTO))
        r = PU.puntuar([_marca(c['id'], c['cita']) for c in datos['candidatos']], PU.leer_clave())
        # D7 (un enlace que no lleva su plan) y D10 (un color) no tienen una forma que una regla fija reconozca.
        self.assertEqual(r['faltan'], ['D7', 'D10'])


if __name__ == '__main__':
    unittest.main()
