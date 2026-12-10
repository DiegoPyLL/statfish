"""Opinión y contagio: F19 y F20 con valores conocidos, la comprobación con agentes y lo que valida el motor."""
import contextlib
import io
import math
import os
import random
import unittest

import apoyo
from statfish import cadena as C
from statfish import cli
from statfish import contagio as CT
from statfish import corrida as CR
from statfish import modelo as M
from statfish import red as R

# El juguete con contagio: quien llega con opinión adversa escribe menos.
CONTAGIO = apoyo.JUGUETE.replace('''[[parametros]]
id = "arreglo"''', '''[[parametros]]
id = "cuenta"
p50 = 0.4
p10 = 0.2
p90 = 0.6
fuente = "prior:elicitacion"

[[parametros]]
id = "alcance"
p50 = 0.5
p10 = 0.3
p90 = 0.7
fuente = "prior:elicitacion"

[[parametros]]
id = "convence"
p50 = 0.5
p10 = 0.3
p90 = 0.7
fuente = "prior:elicitacion"

[[parametros]]
id = "desiste"
p50 = 0.5
p10 = 0.3
p90 = 0.7
fuente = "prior:elicitacion"

[[parametros]]
id = "arreglo"''').replace('''nombre = "Llegada"
superficies = ["portada"]
  [[estados.ramas]]
  prob = "p.escribe"''', '''nombre = "Llegada"
superficies = ["portada"]
locales = { e = "p.escribe * (1 - p.desiste if opinion_previa == 'adversa' else 1)" }
  [[estados.ramas]]
  prob = "e"''').replace('''  prob = "1 - p.escribe"''', '''  prob = "1 - e"''') + '''
[contagio]
comparte = "p.cuenta"
alcance = "4 * p.alcance"
convence = "p.convence"
susceptible = "0.5 if movil else 1"
homofilia = "0.5"
grupo = "movil"
rondas = 3
agentes = 400
repeticiones = 30

[contagio.opinion]
contacto = "favorable"
contacto_con_friccion = "favorable"
abandono_por_friccion = "adversa"
'''
assert CONTAGIO.count("opinion_previa == 'adversa'") == 1


def correr(*args):
    out = io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        codigo = cli.main(list(args))
    return codigo, out.getvalue()


def errores(toml):
    try:
        M.Corrida(apoyo.escribir_corrida(toml)).modelo()
    except M.ErrorModelo as e:
        return e.errores
    return []


def persona(grupo, acum, c, a, v, s, h):
    """Un Usuario con números a mano: `acum` da los desenlaces [bien, mal] con cada opinión previa."""
    x = CT.Usuario()
    x.grupo, x.perfil, x.h, x.c, x.a, x.v, x.s = grupo, grupo, h, c, a, v, s
    x.tasa = tuple(c[o] * a[o] * v[o] for o in range(2))
    x.acum = acum
    x.op = [tuple(vec) for vec in acum]
    x.cats, x.reglas = None, {}
    return x


def a_mano():
    ct = CT.Contagio.__new__(CT.Contagio)
    ct.desenlaces, ct.signo, ct.rondas = ['bien', 'mal'], [0, 1], 1
    A = persona('x', [[0.8, 0.2], [0.9, 0.1], [0.5, 0.5]], (0.5, 0.6), (2.0, 3.0), (0.5, 0.4), (1.0, 0.8), 0.5)
    B = persona('y', [[0.6, 0.4], [0.7, 0.3], [0.3, 0.7]], (0.2, 0.5), (1.0, 4.0), (1.0, 0.5), (0.5, 1.0), 0.5)
    return ct, A, B


class F20Ronda(unittest.TestCase):
    def test_una_ronda_a_mano(self):
        ct, A, B = a_mano()
        rondas, previa = ct.correr([A, B])
        # A emite 0,8 · 0,5 = 0,4 favorable y 0,2 · 0,72 = 0,144 adverso; B, 0,6 · 0,2 = 0,12 y 0,4 · 1 = 0,4.
        # La mitad queda en su grupo (de un integrante) y la otra mitad se reparte entre los dos.
        lam_a = (1.0 * (0.2 + 0.26 / 2), 0.8 * (0.072 + 0.272 / 2))
        lam_b = (0.5 * (0.06 + 0.26 / 2), 1.0 * (0.2 + 0.272 / 2))
        for x, lam in ((previa[0], lam_a), (previa[1], lam_b)):
            L = sum(lam)
            q = 1 - math.exp(-L)
            for real, esperado in zip(x, (1 - q, q * lam[0] / L, q * lam[1] / L)):
                self.assertAlmostEqual(real, esperado, places=12)
        bien = sum(w * acum[0] for x, p in zip((A, B), previa) for w, acum in zip(p, x.acum)) / 2
        self.assertAlmostEqual(rondas[1]['desenlaces']['bien'], bien, places=12)
        self.assertAlmostEqual(rondas[0]['desenlaces']['bien'], 0.7, places=12)
        self.assertAlmostEqual(sum(rondas[1]['previa'].values()), 1, places=12)

    def test_sin_quien_cuente_nada_cambia(self):
        ct, A, B = a_mano()
        for x in (A, B):
            x.tasa = (0.0, 0.0)
        rondas, previa = ct.correr([A, B], rondas=4)
        self.assertEqual(previa, [(1.0, 0.0, 0.0)] * 2)
        self.assertEqual(rondas[0]['desenlaces'], rondas[-1]['desenlaces'])

    def test_con_homofilia_completa_no_cruza_de_grupo(self):
        ct, A, B = a_mano()
        A.h = B.h = 1.0
        B.tasa = (0.0, 0.0)
        _, previa = ct.correr([A, B])
        self.assertEqual(previa[1], (1.0, 0.0, 0.0))
        self.assertGreater(previa[0][2], 0)


class F19Afecta(unittest.TestCase):
    def test_a_mano(self):
        ct, A, B = a_mano()
        medias = ct.medias([A, B])
        self.assertEqual(medias['total'], (0.75, 0.9))
        p, conv = ct.afecta(A, medias)
        sb = (0.5 * 1.0 + 0.5 * 0.75, 0.5 * 0.8 + 0.5 * 0.9)
        esperado = 0.8 * 0.5 * (1 - math.exp(-2 * 0.5 * sb[0])) + 0.2 * 0.6 * (1 - math.exp(-3 * 0.4 * sb[1]))
        self.assertAlmostEqual(p, esperado, places=12)
        self.assertAlmostEqual(conv[1], 0.2 * 0.72 * sb[1], places=12)

    def test_es_exacta_frente_a_un_sorteo(self):
        # Contactos de Poisson y cada uno convencido con probabilidad v·s: P(al menos uno) = 1 − exp(−a·v·s̄).
        rng = random.Random(3)
        a, v, oyentes = 2.5, 0.4, [0.2, 0.9, 1.0, 0.5]
        n, si = 40_000, 0
        for _ in range(n):
            si += any(rng.random() < v * oyentes[rng.randrange(4)] for _ in range(CT.poisson(rng, a)))
        p = 1 - math.exp(-a * v * sum(oyentes) / 4)
        self.assertLess(abs(si / n - p), 3 * math.sqrt(p * (1 - p) / n))

    def test_poisson(self):
        rng = random.Random(4)
        for lam in (0.0, 0.7, 45.0):
            xs = [CT.poisson(rng, lam) for _ in range(20_000)]
            media = sum(xs) / len(xs)
            self.assertLess(abs(media - lam), 4 * math.sqrt(max(lam, 1e-9) / len(xs)) + 1e-12, lam)


class Comprobacion(unittest.TestCase):
    def test_la_formula_y_los_agentes_coinciden(self):
        m = M.Corrida(apoyo.escribir_corrida(CONTAGIO)).modelo()
        red, cad, t = R.Red(m), C.Cadena(m), M.theta_p50(m)
        ct = CT.Contagio(m, red, cad)
        datos = ct.preparar(red.uniformes(random.Random(1), 600), t)
        r = CT.comprobar(ct, datos, 3, 30, random.Random(2))
        self.assertTrue(r['dentro'], r['filas'])
        self.assertEqual(len(r['filas']), 6)
        self.assertGreater(r['filas'][-1]['formula'], 0)

    def test_delata_una_formula_que_no_es(self):
        m = M.Corrida(apoyo.escribir_corrida(CONTAGIO)).modelo()
        red, cad, t = R.Red(m), C.Cadena(m), M.theta_p50(m)
        ct = CT.Contagio(m, red, cad)
        datos = ct.preparar(red.uniformes(random.Random(1), 600), t)
        correr = ct.correr
        ct.correr = lambda d, rondas=None: (lambda r: ([{**x, 'previa': {k: v * 1.3 for k, v in x['previa'].items()}}
                                                        for x in r[0]], r[1]))(correr(d, rondas))
        self.assertFalse(CT.comprobar(ct, datos, 3, 30, random.Random(2))['dentro'])


class Corrida(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.d = apoyo.escribir_corrida(CONTAGIO)
        cls.codigo, cls.texto = correr('correr', cls.d, '--rapido')
        cls.res = M.leer_json(os.path.join(cls.d, 'salida', 'resultados.json'))
        cls.c = cls.res.get('contagio', {})

    def test_corre(self):
        self.assertEqual(self.codigo, 0, self.texto)
        self.assertEqual(len(self.c['por_ronda']), 4)
        self.assertTrue(self.c['lee'])
        self.assertTrue(self.c['comprobacion']['dentro'], self.c['comprobacion'])

    def test_la_ronda_0_es_el_modelo_de_hoy(self):
        for k, v in self.res['metricas'].items():
            self.assertAlmostEqual(self.c['por_ronda'][0]['metricas'][k], v, places=12)
            self.assertAlmostEqual(self.c['metricas'][k]['sin'], v, places=12)

    def test_la_opinion_adversa_resta_contactos(self):
        self.assertLess(self.c['metricas']['contacto_total']['diferencia'], 0)
        for r in self.c['por_ronda']:
            self.assertAlmostEqual(sum(r['previa'].values()), 1, places=12)
        adversa = [r['previa']['adversa'] for r in self.c['por_ronda']]
        self.assertEqual(adversa[0], 0)
        self.assertTrue(all(0 < x < 1 for x in adversa[1:]))

    def test_cada_fila_trae_su_intervalo(self):
        x = self.c['metricas']['perdida']
        self.assertLessEqual(x['con_p5_p95'][0], x['con_p5_p95'][1])
        self.assertEqual(set(self.c['hipotesis']), {'base', 'arreglo'})

    def test_lo_adverso_se_atribuye_a_la_friccion(self):
        self.assertEqual(list(self.c['reglas']), ['R1'])
        p = self.c['afecta']['p']
        self.assertTrue(0 < p < 1)

    def test_usuarios_e_informe(self):
        us = M.leer_json(os.path.join(self.d, 'salida', 'usuarios.json'))
        self.assertTrue(all(0 <= x['afecta']['p'] <= 1 for x in us))
        self.assertTrue(all(x['atributos'][CT.VARIABLE] == 'ninguna' for x in us))
        for nombre in ('informe.md', 'informe.html'):
            texto = M.leer_texto(os.path.join(self.d, nombre))
            self.assertIn('Opinión y contagio', texto)
            self.assertIn('Qué se cuenta en contra', texto)

    def test_reproduce(self):
        self.assertEqual(correr('reproducir', self.d)[0], 0)

    def test_sin_contagio_no_hay_nada_de_esto(self):
        d = apoyo.escribir_corrida()
        correr('correr', d, '--rapido')
        res = M.leer_json(os.path.join(d, 'salida', 'resultados.json'))
        self.assertNotIn('contagio', res)
        self.assertNotIn('agentes_contagio', res['tamanos'])
        self.assertNotIn('afecta', M.leer_json(os.path.join(d, 'salida', 'usuarios.json'))[0])

    def test_sin_quien_cuente_con_y_sin_dan_lo_mismo(self):
        d = apoyo.escribir_corrida(CONTAGIO.replace('comparte = "p.cuenta"', 'comparte = "0"'))
        correr('correr', d, '--rapido')
        c = M.leer_json(os.path.join(d, 'salida', 'resultados.json'))['contagio']
        self.assertTrue(all(x['diferencia'] == 0 for x in c['metricas'].values()))
        self.assertEqual(c['por_ronda'][-1]['previa']['ninguna'], 1.0)


class Validacion(unittest.TestCase):
    def test_valido(self):
        self.assertEqual(errores(CONTAGIO), [])
        codigo, texto = correr('validar', apoyo.escribir_corrida(CONTAGIO))
        self.assertEqual(codigo, 0, texto)

    def test_opinion_mal_escrita(self):
        e = errores(CONTAGIO.replace('abandono_por_friccion = "adversa"', 'abandono_por_friccion = "mala"\nnada = "adversa"'))
        self.assertTrue(any('«mala» no vale' in x for x in e), e)
        self.assertTrue(any('«nada» no está en [cadena.desenlaces]' in x for x in e), e)

    def test_opinion_previa_solo_en_la_cadena(self):
        e = errores(CONTAGIO.replace('si = "movil"\n', 'si = "movil and opinion_previa == \'ninguna\'"\n'))
        self.assertTrue(any('perfil P1' in x and 'solo la lee la cadena' in x for x in e), e)

    def test_sin_contagio_la_cadena_no_la_conoce(self):
        sin = CONTAGIO[:CONTAGIO.index('[contagio]')]
        self.assertTrue(any('«opinion_previa»' in x and 'existe con [contagio]' in x for x in errores(sin)), errores(sin))

    def test_no_se_declara(self):
        toml = CONTAGIO.replace('[[variables]]\nid = "movil"', '[[variables]]\nid = "opinion_previa"\nvalores = ["x"]\n'
                                '  [[variables.casos]]\n  valor = "\'x\'"\n\n[[variables]]\nid = "movil"')
        self.assertTrue(any('la agrega el motor' in x for x in errores(toml)))

    def test_opinion_no_va_en_homofilia(self):
        e = errores(CONTAGIO.replace('homofilia = "0.5"', 'homofilia = "0.9 if opinion == \'adversa\' else 0.5"'))
        self.assertTrue(any('«opinion» solo vale' in x for x in e), e)

    def test_probabilidad_fuera_de_rango(self):
        codigo, texto = correr('validar', apoyo.escribir_corrida(CONTAGIO.replace('comparte = "p.cuenta"',
                                                                                    'comparte = "3 * p.cuenta"')))
        self.assertEqual(codigo, 1)
        self.assertIn('[contagio] comparte (p50, opinión favorable): 1.2', texto)

    def test_la_cadena_se_revisa_con_cada_opinion_previa(self):
        roto = CONTAGIO.replace('''locales = { e = "p.escribe * (1 - p.desiste if opinion_previa == 'adversa' else 1)" }''',
                                '''locales = { e = "p.escribe", f = "0.1 if opinion_previa == 'adversa' else 0" }''')
        roto = roto.replace('  prob = "1 - e"', '  prob = "1 - e - f"')
        codigo, texto = correr('validar', apoyo.escribir_corrida(roto))
        self.assertEqual(codigo, 1)
        self.assertIn('opinión previa adversa): las ramas suman', texto)

    def test_avisa_si_la_cadena_no_la_lee(self):
        toml = CONTAGIO.replace("(1 - p.desiste if opinion_previa == 'adversa' else 1)", '1')
        m = M.Corrida(apoyo.escribir_corrida(toml)).modelo()
        self.assertTrue(any('no lee opinion_previa' in x for x in m.avisos))


if __name__ == '__main__':
    unittest.main()
