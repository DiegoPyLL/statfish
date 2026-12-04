"""Tests de la evidencia visual: F16 con valores conocidos, `v.` en la cadena, la ventana de cada usuario, los
tamaños que se renderizan, el mapa de calor y la corrida completa con un render sintético (sin navegador)."""
import json
import math
import os
import shutil
import unittest

import apoyo
from statfish import cadena as C
from statfish import cli
from statfish import corrida as CR
from statfish import imagen as IMG
from statfish import modelo as M
from statfish import visual as VIS
from test_personas import PERSONAS

PARAMETROS_VISUALES = '''
[[parametros]]
id = "visual_retencion"
p50 = 0.3
p10 = 0.2
p90 = 0.45
fuente = "prior:elicitacion"

[[parametros]]
id = "visual_izquierda"
p50 = 0.2
p10 = 0.1
p90 = 0.35
fuente = "prior:elicitacion"

[[parametros]]
id = "visual_area"
p50 = 0.5
p10 = 0.3
p90 = 0.7
fuente = "prior:elicitacion"

[[parametros]]
id = "visual_persistencia"
p50 = 0.9
p10 = 0.8
p90 = 0.95
fuente = "prior:elicitacion"
'''

# El caso premium usa la medida visual en vez del prior `encuentra`.
VISUAL = PERSONAS.replace('[[variables]]\nid = "genero"', PARAMETROS_VISUALES + '\n[[variables]]\nid = "genero"', 1)
VISUAL = VISUAL.replace('''  [[estados.casos]]
    [[estados.casos.ramas]]
    prob = "q"
    va = "FIN:pide_premium"''', '''  [[estados.casos]]
  locales = { qv = "min(1, v.portada.premium * (p.mult_tec_bajo if tec == 'bajo' else 1))" }
    [[estados.casos.ramas]]
    prob = "qv"
    va = "FIN:pide_premium"''')
VISUAL = VISUAL.replace('''    prob = "(1 - q) * 0.5"
    va = "FIN:pide_basico"''', '''    prob = "(1 - qv) * 0.5"
    va = "FIN:pide_basico"''')
VISUAL = VISUAL.replace('''    prob = "(1 - q) * 0.5"
    va = "FIN:abandono_por_friccion"''', '''    prob = "(1 - qv) * 0.5"
    va = "FIN:abandono_por_friccion"''')
assert VISUAL.count('v.portada.premium') == 1 and VISUAL.count('qv') == 4


def _render(ancho, alto, dispositivo, pagina_alto, elementos):
    return json.dumps({'formato': 1, 'pantalla': 'portada', 'url': 'http://127.0.0.1/index.html',
                       'ventana': {'ancho': ancho, 'alto': alto, 'dispositivo': dispositivo,
                                   'tactil': dispositivo == 'movil'},
                       'pagina': {'ancho': ancho, 'alto': pagina_alto}, 'captura': f'{ancho}x{alto}.png',
                       'elementos': elementos}, ensure_ascii=False)


MOVIL = _render(360, 800, 'movil', 2000, [
    {'id': None, 'selector': 'nav button', 'texto': 'Menú', 'caja': [300, 10, 44, 44], 'visible': True,
     'tapado': False, 'contraste': 7.0},
    {'id': 'basico', 'selector': '#basico', 'texto': 'Básico', 'caja': [16, 300, 328, 48], 'visible': True,
     'tapado': False, 'contraste': 12.0},
    {'id': None, 'selector': 'a.oculto', 'texto': 'Oculto', 'caja': [0, 0, 0, 0], 'visible': False,
     'tapado': False, 'contraste': 7.0},
    {'id': 'premium', 'selector': '#premium', 'texto': 'Premium', 'caja': [16, 1300, 328, 48], 'visible': True,
     'tapado': False, 'contraste': 1.5},
])
ESCRITORIO = _render(1366, 768, 'escritorio', 900, [
    {'id': None, 'selector': 'nav a', 'texto': 'Inicio', 'caja': [1200, 10, 80, 30], 'visible': True,
     'tapado': False, 'contraste': 7.0},
    {'id': 'basico', 'selector': '#basico', 'texto': 'Básico', 'caja': [100, 300, 200, 48], 'visible': True,
     'tapado': False, 'contraste': 12.0},
    {'id': 'premium', 'selector': '#premium', 'texto': 'Premium', 'caja': [400, 300, 200, 48], 'visible': True,
     'tapado': True, 'contraste': 1.5},
])
ENTORNO = '''[[entorno]]
id = "breakpoint_md"
texto = "Bajo 768 px el menú se colapsa"
valores = ["<768", ">=768"]
'''
PANTALLAS = '''[[pantallas]]
id = "portada"
texto = "Portada"
ruta = "/index.html"
elementos = [{ id = "basico", selector = "#basico" }, { id = "premium", selector = "#premium" }]
'''
RENDER = {'render/portada/360x800.json': MOVIL, 'render/portada/1366x768.json': ESCRITORIO,
          'descubrimientos/entorno.toml': ENTORNO, 'descubrimientos/pantallas.toml': PANTALLAS}

P50 = (0.3, 0.2, 0.5, 0.9)


def _f16_a_mano(W, H, caja, contraste, r, beta, gamma):
    """F16 escrita de nuevo, sin el módulo: así el test no repite el código que prueba."""
    x, y, an, al = caja
    sal = math.sqrt(an * al / (W * H)) if gamma == 0.5 else (an * al / (W * H)) ** gamma
    sal *= min(1.0, math.log(contraste) / math.log(7))
    return sal * r ** (max(0, y - H) / H) * (1 - beta * (x + an / 2) / W)


def _errores(toml, extra):
    d = apoyo.escribir_corrida(toml, extra=extra)
    try:
        M.Corrida(d).modelo()
        return []
    except M.ErrorModelo as e:
        return e.errores
    finally:
        shutil.rmtree(d, ignore_errors=True)


class F16(unittest.TestCase):
    def test_valores_conocidos(self):
        r, beta, gamma, rho = P50
        menu = _f16_a_mano(360, 800, [300, 10, 44, 44], 7.0, r, beta, gamma)
        basico = _f16_a_mano(360, 800, [16, 300, 328, 48], 12.0, r, beta, gamma)
        premium = _f16_a_mano(360, 800, [16, 1300, 328, 48], 1.5, r, beta, gamma)
        total = menu + basico + premium
        s = premium / total
        med = VIS.medir(json.loads(MOVIL), P50)
        self.assertAlmostEqual(med['premium']['cuota'], s, places=12)
        self.assertAlmostEqual(med['premium']['encuentra'], s / (1 - rho * (1 - s)), places=12)
        self.assertAlmostEqual(med['basico']['cuota'], basico / total, places=12)
        # Números redondos para leer: la caja del premium queda a 0,625 pantallas bajo el pliegue.
        self.assertAlmostEqual(0.3 ** 0.625, 0.471195, places=6)
        self.assertAlmostEqual(med['premium']['cuota'], 0.069234, places=6)
        self.assertAlmostEqual(med['premium']['encuentra'], 0.426554, places=6)

    def test_tapado_e_invisible_no_compiten(self):
        med = VIS.medir(json.loads(ESCRITORIO), P50)
        self.assertEqual(med['premium']['encuentra'], 0.0)
        self.assertGreater(med['basico']['cuota'], 0.5)

    def test_contraste_y_busqueda(self):
        self.assertEqual(VIS.factor_contraste(1.0), 0.0)
        self.assertEqual(VIS.factor_contraste(21.0), 1.0)
        self.assertEqual(VIS.factor_contraste(None), 1.0)
        self.assertAlmostEqual(VIS.factor_contraste(4.5), math.log(4.5) / math.log(7))
        self.assertEqual(VIS.encuentra(0.3, 0.0), 0.3)          # una sola mirada
        self.assertAlmostEqual(VIS.encuentra(0.3, 1.0), 1.0)     # paciencia infinita
        self.assertEqual(VIS.encuentra(0.0, 0.9), 0.0)

    def test_mapa_reparte_la_cuota(self):
        mapa = VIS.mapa(json.loads(MOVIL), P50)
        self.assertEqual((mapa['columnas'], mapa['filas']), (23, 125))
        self.assertAlmostEqual(sum(v for _, v in mapa['celdas']), 1.0, places=4)
        # La masa dentro de la caja del premium (y de 1300 a 1348: filas 81 a 84) es su cuota.
        dentro = sum(v for k, v in mapa['celdas'] if 81 <= k // 23 <= 84)
        premium = next(e for e in mapa['elementos'] if e['id'] == 'premium')
        self.assertAlmostEqual(dentro, premium['cuota'], places=4)

    def test_breakpoints_y_clases(self):
        d = apoyo.escribir_corrida(extra={'descubrimientos/entorno.toml': ENTORNO.replace(
            '["<768", ">=768"]', '["max-width: 575px", ">=768", "<992"]')})
        try:
            self.assertEqual(VIS.breakpoints(d), [576, 768, 992])
        finally:
            shutil.rmtree(d, ignore_errors=True)
        self.assertEqual([VIS.clase(a, [576, 768]) for a in (360, 576, 767, 768, 1920)],
                         ['<576', '576–767', '576–767', '≥768', '≥768'])


class EnLaCadena(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.d = apoyo.escribir_corrida(VISUAL, extra=RENDER)
        cls.m = M.Corrida(cls.d).modelo()

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.d, ignore_errors=True)

    def test_v_es_p_encuentra_en_la_ventana_del_usuario(self):
        cad, t50 = C.Cadena(self.m), M.theta_p50(self.m)
        base = {'genero': 'mujer', 'edad': 'joven', 'nse': 'alto', 'zona': 'norte', 'necesidad': 'regular',
                'objetivo': 'premium'}
        movil = dict(base, tec='alto', dispositivo='movil', pantalla='360x800', ancho=360, alto=800)
        acum, _ = cad.evaluar(movil, t50)
        q = VIS.medir(json.loads(MOVIL), P50)['premium']['encuentra']
        self.assertAlmostEqual(acum['pide_premium'], q, places=12)
        # Nivel tecnológico bajo: la misma medida por el multiplicador.
        acum, _ = cad.evaluar(dict(movil, tec='bajo'), t50)
        self.assertAlmostEqual(acum['pide_premium'], q * 0.6, places=12)
        # En escritorio el botón está tapado: nadie lo encuentra y R1 se lleva todo.
        escritorio = dict(base, tec='alto', dispositivo='escritorio', pantalla='1366x768', ancho=1366, alto=768)
        acum, pr = cad.evaluar(escritorio, t50)
        self.assertEqual(acum.get('pide_premium', 0.0), 0.0)
        self.assertAlmostEqual(pr[('R1', 'abandono_por_friccion')], 0.5, places=12)

    def test_ventana_mas_cercana_del_mismo_dispositivo(self):
        vis = self.m.visual
        self.assertEqual(vis.ventana({'dispositivo': 'movil', 'ancho': 412, 'alto': 915}), '360x800')
        # Un escritorio angosto (bajo 768) no tiene render de su clase: va al de su dispositivo.
        self.assertEqual(vis.ventana({'dispositivo': 'escritorio', 'ancho': 700, 'alto': 600}), '1366x768')
        # Un dispositivo sin render usa el más cercano de cualquier otro, cuidando la clase.
        self.assertEqual(vis.ventana({'dispositivo': 'tablet', 'ancho': 800, 'alto': 1280}), '1366x768')

    def test_la_incertidumbre_mueve_la_medida(self):
        t = M.theta_p50(self.m).con({'visual_retencion': 0.6})
        u = {'dispositivo': 'movil', 'ancho': 360, 'alto': 800}
        self.assertGreater(self.m.visual(t.P, u, 'portada', 'premium'),
                           self.m.visual(M.theta_p50(self.m).P, u, 'portada', 'premium'))


class Validacion(unittest.TestCase):
    def test_sin_errores(self):
        self.assertEqual(_errores(VISUAL, RENDER), [])

    def test_v_sin_render(self):
        e = _errores(VISUAL, {})
        self.assertTrue(any('v.portada.premium' in x and 'render' in x for x in e), e)

    def test_elemento_que_no_esta_en_el_guion(self):
        e = _errores(VISUAL.replace('v.portada.premium', 'v.portada.oro'), RENDER)
        self.assertTrue(any('v.portada.oro' in x and 'guion' in x for x in e), e)

    def test_pantalla_sin_render(self):
        e = _errores(VISUAL.replace('v.portada.premium', 'v.contacto.premium'), RENDER)
        self.assertTrue(any('v.contacto.premium' in x for x in e), e)

    def test_v_fuera_de_la_cadena(self):
        e = _errores(VISUAL.replace('si = "objetivo == \'premium\'"', 'si = "v.portada.premium > 0.5"'), RENDER)
        self.assertTrue(any('solo se usa en la cadena' in x for x in e), e)

    def test_faltan_los_parametros(self):
        e = _errores(VISUAL.replace('id = "visual_area"', 'id = "visual_otro"'), RENDER)
        self.assertTrue(any('visual_area' in x for x in e), e)

    def test_render_de_un_dispositivo_que_no_existe(self):
        e = _errores(VISUAL, dict(RENDER, **{'render/portada/360x800.json': MOVIL.replace('"movil"', '"reloj"')}))
        self.assertTrue(any('reloj' in x for x in e), e)

    def test_sin_v_ni_render_no_cambia_nada(self):
        m = M.Corrida(apoyo.escribir_corrida(PERSONAS)).modelo()
        self.assertIsNone(m.visual)


class Pantallas(unittest.TestCase):
    def test_elige_tamanos_y_escribe_el_guion(self):
        d = apoyo.escribir_corrida(PERSONAS, extra={'descubrimientos/entorno.toml': ENTORNO,
                                                    'descubrimientos/pantallas.toml': PANTALLAS})
        try:
            self.assertEqual(cli.main(['pantallas', d, '--cobertura', '0.5', '--n', '2000']), 0)
            datos = M.leer_json(os.path.join(d, 'render', 'pantallas.json'))
            self.assertEqual(datos['breakpoints'], [768])
            t = {x['ventana']: x for x in datos['tamanos']}
            self.assertEqual(sorted(t), ['1366x768', '360x800'])
            self.assertEqual(t['360x800']['motivos'], ['el más chico', 'masa'])
            self.assertEqual(t['1366x768']['motivos'], ['el más chico'])
            self.assertEqual((t['360x800']['tactil'], t['1366x768']['tactil']), (True, False))
            self.assertAlmostEqual(t['360x800']['masa'] + t['1366x768']['masa'], 1.0, places=6)
            self.assertEqual(datos['cobertura'], 1.0)
            guion = M.leer_json(os.path.join(d, 'render', 'guion.json'))
            self.assertEqual(guion['pantallas'][0]['elementos'], {'basico': '#basico', 'premium': '#premium'})
            self.assertEqual(VIS.revisar_guion(guion), [])
            # Sin breakpoints ni el más chico de sobra: con 0,5 basta el grupo móvil y el escritorio entra igual.
            self.assertEqual(cli.main(['pantallas', d, '--cobertura', '0.5', '--n', '2000',
                                       '--tactil', 'escritorio']), 0)
            t = {x['ventana']: x for x in M.leer_json(os.path.join(d, 'render', 'pantallas.json'))['tamanos']}
            self.assertEqual((t['360x800']['tactil'], t['1366x768']['tactil']), (False, True))
        finally:
            shutil.rmtree(d, ignore_errors=True)

    def test_guion_con_ids_que_no_sirven(self):
        e = VIS.revisar_guion({'formato': 1, 'pantallas': [
            {'id': 'mi-portada', 'ruta': '/', 'elementos': {'cta 1': '#a'}, 'pasos': [{'accion': 'volar'}]}]})
        self.assertEqual(len(e), 3, e)

    def test_variante_con_estilo(self):
        # Una variante es la misma ruta con el CSS de un arreglo: se renderiza y se mide como cualquier pantalla.
        ok = {'formato': 1, 'pantallas': [{'id': 'portada_r4', 'ruta': '/', 'pasos': [], 'elementos': {},
                                            'estilo': '.boton { background: #1d2433; color: #fff; }'}]}
        self.assertEqual(VIS.revisar_guion(ok), [])
        ok['pantallas'][0]['estilo'] = 4
        self.assertEqual(len(VIS.revisar_guion(ok)), 1)
        d = apoyo.escribir_corrida(VISUAL, extra={'descubrimientos/pantallas.toml': PANTALLAS.replace(
            'ruta = "/index.html"', 'ruta = "/index.html"\nestilo = ".boton { color: #000; }"')})
        try:
            guion = VIS.guion_desde(d)
            self.assertEqual(guion['pantallas'][0]['estilo'], '.boton { color: #000; }')
        finally:
            shutil.rmtree(d, ignore_errors=True)


class CorridaConRender(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # Solo una de las dos capturas: el HTML enlaza la que existe y deja el mapa solo en la otra.
        cls.d = apoyo.escribir_corrida(VISUAL, extra=dict(RENDER, **{'render/portada/360x800.png': 'png'}))
        assert cli.main(['correr', cls.d, '--rapido']) == 0

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.d, ignore_errors=True)

    def test_salidas_visuales_en_el_manifiesto(self):
        man = M.leer_json(os.path.join(self.d, 'manifiesto.json'))
        for r in ('salida/visual/portada/360x800.json', 'salida/visual/portada/1366x768.json'):
            self.assertIn(r, man['salidas'])
        # Las imágenes van al manifiesto con la huella de sus píxeles, que no depende de zlib.
        for r in ('salida/visual/portada/360x800.png', 'salida/visual/portada/1366x768.png'):
            ruta = os.path.join(self.d, *r.split('/'))
            with open(ruta, 'rb') as f:
                datos = f.read()
            self.assertEqual(man['salidas'][r], IMG.huella_png(datos))
            self.assertEqual(man['salidas'][r], CR.huella_salida(ruta))
            self.assertEqual(IMG.leer_png(datos).ancho, int(r.rsplit('/', 1)[1].split('x')[0]))
        self.assertIn('render/portada/360x800.json', man['entradas'])
        res = M.leer_json(os.path.join(self.d, 'salida', 'resultados.json'))
        enc = res['visual']['pantallas']['portada']['360x800']['premium']['encuentra']
        self.assertAlmostEqual(enc, VIS.medir(json.loads(MOVIL), P50)['premium']['encuentra'], places=12)
        self.assertEqual([v['id'] for v in res['visual']['ventanas']], ['360x800', '1366x768'])
        self.assertTrue(set(res['visual']['perfiles']) <= {'S1', 'S2'})

    def test_usuarios_con_ventana(self):
        with open(os.path.join(self.d, 'salida', 'usuarios.csv'), encoding='utf-8') as f:
            cab, *filas = f.read().splitlines()
        self.assertIn('ventana', cab.split(','))
        us = M.leer_json(os.path.join(self.d, 'salida', 'usuarios.json'))
        for x in us:
            esperado = '360x800' if x['atributos']['dispositivo'] == 'movil' else '1366x768'
            self.assertEqual(x['ventana'], esperado)

    def test_informes_con_mapa(self):
        with open(os.path.join(self.d, 'informe.html'), encoding='utf-8') as f:
            h = f.read()
        self.assertTrue('id="visual"' in h and 'data-mapa=' in h)
        self.assertTrue('src="render/portada/360x800.png"' in h)
        self.assertFalse('src="render/portada/1366x768.png"' in h)
        self.assertEqual(h.count('<canvas class="calor"'), 2)
        self.assertIn('href="salida/visual/portada/360x800.png"', h)
        with open(os.path.join(self.d, 'informe.md'), encoding='utf-8') as f:
            md = f.read()
        self.assertIn('## Dónde se mira', md)

    def test_reproducible(self):
        self.assertEqual(cli.main(['reproducir', self.d]), 0)
        rep = M.leer_json(os.path.join(self.d, 'salida', 'reproduccion.json'))
        self.assertTrue(all(v == 'idéntico' for v in rep['salidas'].values()), rep['salidas'])

    def test_visual_resume(self):
        self.assertEqual(cli.main(['visual', self.d]), 1)      # sin guion.json: avisa y sale con 1
        with open(os.path.join(self.d, 'render', 'guion.json'), 'w', encoding='utf-8') as f:
            json.dump({'formato': 1, 'pantallas': [{'id': 'portada', 'ruta': '/', 'pasos': [],
                                                   'elementos': {'basico': '#basico', 'premium': '#premium'}}]}, f)
        try:
            self.assertEqual(cli.main(['visual', self.d]), 0)
        finally:
            os.remove(os.path.join(self.d, 'render', 'guion.json'))


if __name__ == '__main__':
    unittest.main()
