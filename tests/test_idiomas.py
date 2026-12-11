"""Los siete idiomas del plugin: los catálogos, el idioma activo y una corrida entera en otro idioma.

El español no tiene catálogo: la frase es la clave. Estas pruebas cuidan que cada catálogo tenga justo las frases que
usa el código, que una traducción no cambie un valor, un código ni una etiqueta, y que una corrida en otro idioma dé las
mismas cifras que en español.

    STATFISH_LENTO=1 python3 -m unittest test_idiomas   → la corrida, en los seis idiomas
"""
import contextlib
import glob
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest

import apoyo
import frases
from statfish import cli
from statfish import comprobacion as COM
from statfish import idiomas as I
from statfish import modelo as M
from statfish import util

LENTO = os.environ.get('STATFISH_LENTO') == '1'
NODE = shutil.which('node')
OTROS = I.IDIOMAS[1:]
CATALOGOS = {}
for _c in OTROS:
    with open(os.path.join(I.CARPETA, f'{_c}.json'), encoding='utf-8') as _f:
        CATALOGOS[_c] = json.load(_f)

_MARCAS = re.compile(r'(?<!\{)\{(?:\d+|:\.2f)\}')
_CODIGO = re.compile(r'`[^`]*`')
# Solo etiquetas de HTML: `<corrida>` en una ayuda es el nombre de un valor y se traduce.
_HTML = ('a abbr b blockquote br caption circle code dd details div dl dt em figcaption figure footer g h1 h2 h3 h4 h5 h6 '
         'header i img kbd li line main mark nav ol p path polygon polyline pre rect section small span strong sub '
         'summary sup svg table tbody td text th thead title tr tspan ul').split()
_ETIQUETAS = re.compile(r'</?(?:' + '|'.join(_HTML) + r')(?:\s+[a-z-]+="[^"]*")*\s*/?>')
_TEXTO_DE_ATRIBUTO = re.compile(r'(aria-label|title|alt)="[^"]*"')


def correr(*args):
    """(código, lo impreso) de una orden."""
    out = io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        codigo = cli.main(list(args))
    return codigo, out.getvalue()


def copia_del_banco(codigo):
    """banco/ en una carpeta temporal, con la corrida pasada a ese idioma."""
    d = tempfile.mkdtemp(prefix=f'statfish-{codigo}-')
    for nombre in ('roto', 'corrida'):
        shutil.copytree(os.path.join(apoyo.BANCO, nombre), os.path.join(d, nombre))
    corrida = os.path.join(d, 'corrida')
    ruta = os.path.join(corrida, 'contexto.toml')
    texto = M.leer_texto(ruta)
    texto = re.sub(r'^(\[corrida\]\n(?:[^\[\n].*\n)*?fecha = .*\n)', rf'\1idioma = "{codigo}"\n', texto, count=1, flags=re.M)
    with open(ruta, 'w', encoding='utf-8') as f:
        f.write(texto)
    return corrida


class Catalogos(unittest.TestCase):
    def test_cada_catalogo_tiene_justo_las_frases_del_codigo(self):
        claves = frases.todas()
        for codigo, cat in CATALOGOS.items():
            with self.subTest(codigo):
                self.assertEqual(sorted(claves - set(cat)), [], 'faltan: python3 tests/frases.py')
                self.assertEqual(sorted(set(cat) - claves), [], 'sobran: python3 tests/frases.py')

    def test_el_motor_no_arma_frases_que_no_se_pueden_traducir(self):
        # N(variable) no deja una clave que buscar: la frase tiene que estar escrita en N(…).
        self.assertEqual(frases.del_motor()[1], [])

    def test_ninguna_traduccion_queda_vacia(self):
        for codigo, cat in CATALOGOS.items():
            with self.subTest(codigo):
                self.assertEqual([k for k, v in cat.items() if not v.strip()], [])

    def test_una_traduccion_conserva_valores_codigo_y_etiquetas(self):
        def etiquetas(s):
            return sorted(_ETIQUETAS.findall(_TEXTO_DE_ATRIBUTO.sub(r'\1=""', s)))

        for codigo, cat in CATALOGOS.items():
            for clave, valor in cat.items():
                with self.subTest(codigo, clave=clave):
                    self.assertEqual(sorted(_MARCAS.findall(valor)), sorted(_MARCAS.findall(clave)))
                    self.assertEqual(sorted(_CODIGO.findall(valor)), sorted(_CODIGO.findall(clave)))
                    self.assertEqual(etiquetas(valor), etiquetas(clave))
                    self.assertEqual(valor.count('\n'), clave.count('\n'))
                    self.assertEqual(valor.count('{{'), clave.count('{{'))

    def test_cada_traduccion_se_puede_rellenar(self):
        for codigo, cat in CATALOGOS.items():
            for clave, valor in cat.items():
                try:
                    clave.format(*[1.5] * 9)
                except (IndexError, KeyError, ValueError):
                    continue        # trae llaves de verdad y se usa sin valores
                with self.subTest(codigo, clave=clave):
                    valor.format(*[1.5] * 9)

    def test_los_valores_guardados_como_dato_se_traducen(self):
        for codigo, cat in CATALOGOS.items():
            with self.subTest(codigo):
                self.assertEqual([v for v in I.VALORES if v not in cat], [])


class Idioma(unittest.TestCase):
    def test_en_espanol_la_frase_es_la_clave(self):
        self.assertEqual(I.actual(), 'es')
        self.assertEqual(I.T('{0} citas distintas', 3), '3 citas distintas')
        self.assertEqual(I.T('una frase que no está en ningún catálogo'), 'una frase que no está en ningún catálogo')

    def test_traduce_y_sin_traduccion_queda_en_espanol(self):
        with I.usar('en'):
            self.assertEqual(I.T('Cobertura y evidencia'), CATALOGOS['en']['Cobertura y evidencia'])
            self.assertNotEqual(I.T('Cobertura y evidencia'), 'Cobertura y evidencia')
            self.assertEqual(I.T('una frase que no está en ningún catálogo'), 'una frase que no está en ningún catálogo')
        self.assertEqual(I.T('Cobertura y evidencia'), 'Cobertura y evidencia')

    def test_sin_valores_no_toca_las_llaves(self):
        with I.usar('en'):
            self.assertEqual(I.T('{0} y {{literal}}'), '{0} y {{literal}}')

    def test_usar_vuelve_al_idioma_anterior_aunque_falle(self):
        with self.assertRaises(RuntimeError):
            with I.usar('ja'):
                with I.usar('de'):
                    self.assertEqual(I.actual(), 'de')
                self.assertEqual(I.actual(), 'ja')
                raise RuntimeError
        self.assertEqual(I.actual(), 'es')

    def test_cada_idioma_escribe_sus_numeros(self):
        fino, duro = '\u202f', '\u00a0'
        esperado = {'es': ('12.345,6', '47,2 %', '−1.500'), 'en': ('12,345.6', '47.2%', '−1,500'),
                    'pt': ('12.345,6', '47,2%', '−1.500'), 'fr': (f'12{fino}345,6', f'47,2{duro}%', f'−1{fino}500'),
                    'de': ('12.345,6', f'47,2{duro}%', '−1.500'), 'zh': ('12,345.6', '47.2%', '−1,500'),
                    'ja': ('12,345.6', '47.2%', '−1,500')}
        for codigo, (decimal, porcentaje, entero) in esperado.items():
            with self.subTest(codigo), I.usar(codigo):
                self.assertEqual(util.dec(12345.6, 1), decimal)
                self.assertEqual(util.pct(0.472), porcentaje)
                self.assertEqual(util.entero(-1500), entero)

    def test_un_titulo_en_medio_de_una_frase(self):
        with I.usar('en'):
            self.assertEqual(I.en_frase('Pérdida Total'), 'pérdida total')
        with I.usar('de'):
            self.assertEqual(I.en_frase('Verlust Gesamt'), 'Verlust Gesamt')

    def test_el_idioma_de_una_corrida(self):
        self.assertEqual(I.de_corrida({}), 'es')
        self.assertEqual(I.de_corrida({'corrida': {'idioma': 'ja'}}), 'ja')
        self.assertEqual(I.de_corrida({'corrida': {'idioma': 'tlh'}}), 'es')
        # [stack] idioma es el del producto, no el del informe.
        self.assertEqual(I.de_corrida({'stack': {'idioma': 'en'}, 'corrida': {}}), 'es')

    def test_el_idioma_del_sistema(self):
        casos = [({}, 'es'), ({'LANG': 'C'}, 'es'), ({'LANG': 'C.UTF-8'}, 'es'), ({'LANG': 'POSIX'}, 'es'),
                 ({'LANG': 'pt_BR.UTF-8'}, 'pt'), ({'LANG': 'it_IT.UTF-8'}, 'en'),
                 ({'LANG': 'de_DE.UTF-8', 'LC_ALL': 'fr_FR.UTF-8'}, 'fr'),
                 ({'LANG': 'de_DE.UTF-8', 'LC_MESSAGES': 'zh_CN.UTF-8'}, 'zh'),
                 ({'LC_ALL': 'de_DE.UTF-8', 'STATFISH_IDIOMA': 'ja'}, 'ja'),
                 ({'STATFISH_IDIOMA': 'EN'}, 'en')]
        for entorno, codigo in casos:
            with self.subTest(entorno):
                self.assertEqual(I.del_sistema(entorno), codigo)

    def test_la_clase_de_un_issue_termina_con_su_puntuacion(self):
        for codigo in ('es', 'ja'):
            with self.subTest(codigo), I.usar(codigo):
                texto = COM.seccion_issue(None, 'R1', 'falla')
                self.assertIn(I.T('Falla') + I.T('.'), texto)
                if codigo == 'ja':
                    self.assertNotIn(I.T('Falla') + '.', texto)


class Ordenes(unittest.TestCase):
    def test_contexto_guarda_el_idioma_pedido(self):
        repo = tempfile.mkdtemp(prefix='statfish-repo-')
        with open(os.path.join(repo, 'index.html'), 'w', encoding='utf-8') as f:
            f.write('<a href="/x">x</a>\n')
        d = os.path.join(repo, 'statfish', 'prueba')
        codigo, texto = correr('contexto', repo, '--corrida', d, '--pregunta', 'Who?', '--idioma', 'en')
        self.assertEqual(codigo, 0, texto)
        self.assertEqual(I.de_corrida(M.Corrida(d).contexto()), 'en')
        self.assertIn(CATALOGOS['en']['formularios: {0} · páginas: {1} · archivos: {2}'].split('{0}')[0], texto)
        self.assertEqual(I.actual(), 'es')

    def test_sin_idioma_la_corrida_queda_en_espanol(self):
        repo = tempfile.mkdtemp(prefix='statfish-repo-')
        d = os.path.join(repo, 'statfish', 'prueba')
        self.assertEqual(correr('contexto', repo, '--corrida', d, '--pregunta', '¿?')[0], 0)
        self.assertEqual(I.de_corrida(M.Corrida(d).contexto()), 'es')

    def test_la_ayuda_sale_en_el_idioma_del_sistema(self):
        entorno = dict(os.environ, STATFISH_IDIOMA='ja')
        r = subprocess.run([sys.executable, '-m', 'statfish', '--help'], cwd=apoyo.MOTOR, env=entorno,
                           capture_output=True, text=True, timeout=60)
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn(CATALOGOS['ja']['Motor determinista de Statfish (sin LLM, sin red).'], r.stdout)
        self.assertIn(CATALOGOS['ja']['detecta el stack y escribe contexto.toml'], r.stdout)


@unittest.skipUnless(NODE, 'necesita Node')
class Node(unittest.TestCase):
    def en_node(self, expresion):
        modulo = 'file://' + os.path.join(apoyo.RAIZ, 'plugins', 'statfish', 'render', 'idiomas.mjs')
        codigo = f'import * as i from {json.dumps(modulo)}; console.log(JSON.stringify({expresion}))'
        r = subprocess.run([NODE, '--input-type=module', '-e', codigo], capture_output=True, text=True, timeout=60)
        if r.returncode:
            raise AssertionError(r.stderr)
        return json.loads(r.stdout)

    def test_lee_el_idioma_de_la_corrida_y_no_el_del_producto(self):
        contexto = '[stack]\nidioma = "en"\n\n[corrida]\npregunta = "x"\nidioma = "ja"\n\n[repo]\nnombre = "a"\n'
        sin = '[stack]\nidioma = "en"\n\n[corrida]\npregunta = "x"\n'
        al_final = '[corrida]\nidioma = "de"'
        self.assertEqual(self.en_node(f'[i.deCorrida({json.dumps(contexto)}), i.deCorrida({json.dumps(sin)}), '
                                      f'i.deCorrida({json.dumps(al_final)}), i.deCorrida("")]'), ['ja', 'es', 'de', 'es'])

    def test_el_idioma_del_sistema_como_el_motor(self):
        casos = [{}, {'LANG': 'C'}, {'LANG': 'it_IT.UTF-8'}, {'LANG': 'de_DE.UTF-8', 'LC_ALL': 'fr_FR.UTF-8'},
                 {'STATFISH_IDIOMA': 'ja', 'LANG': 'de_DE'}]
        self.assertEqual(self.en_node(f'{json.dumps(casos)}.map((e) => i.delSistema(e))'),
                         [I.del_sistema(e) for e in casos])

    def test_traduce_con_el_mismo_catalogo(self):
        frase = 'no existe {0}'
        dados = self.en_node(f'(() => {{ const a = i.T({json.dumps(frase)}, "x"); i.usar("fr"); '
                             f'const b = i.T({json.dumps(frase)}, "x"); i.usar("es"); return [a, b]; }})()')
        self.assertEqual(dados, ['no existe x', CATALOGOS['fr'][frase].format('x')])


class CorridaEnOtroIdioma(unittest.TestCase):
    """banco/corrida en otro idioma: las mismas cifras, el texto traducido."""
    IDIOMAS = OTROS if LENTO else ('en', 'ja')

    @classmethod
    def setUpClass(cls):
        cls.corridas = {}
        for codigo in cls.IDIOMAS:
            d = copia_del_banco(codigo)
            out = io.StringIO()
            with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
                if cli.main(['correr', d]):
                    raise AssertionError(out.getvalue())
            cls.corridas[codigo] = d

    def test_da_las_mismas_cifras(self):
        def sin_textos(x):
            if isinstance(x, dict):
                return {k: sin_textos(v) for k, v in x.items() if k not in ('texto', 'textos')}
            if isinstance(x, list):
                return [sin_textos(v) for v in x]
            return x

        iguales = ['salida/usuarios.json', 'salida/trazas.json', 'salida/perfiles.csv', 'salida/usuarios.csv']
        iguales += [os.path.relpath(r, apoyo.CORRIDA) for r in glob.glob(os.path.join(apoyo.CORRIDA, 'salida', 'visual', '*', '*.json'))]
        original = sin_textos(M.leer_json(os.path.join(apoyo.CORRIDA, 'salida', 'resultados.json')))
        for codigo, d in self.corridas.items():
            with self.subTest(codigo):
                for r in iguales:
                    self.assertEqual(M.leer_texto(os.path.join(d, r)), M.leer_texto(os.path.join(apoyo.CORRIDA, r)), r)
                self.assertEqual(sin_textos(M.leer_json(os.path.join(d, 'salida', 'resultados.json'))), original)

    def test_no_quedan_frases_del_motor_en_espanol(self):
        # Lo que escribió el agente (modelo, lectura, hallazgos) y lo que observó el navegador está en el idioma en que
        # se escribió: solo cuentan las frases del motor que no vienen de ahí.
        claves = frases.todas()
        for codigo, d in self.corridas.items():
            entradas = ''.join(M.leer_texto(r) for r in glob.glob(os.path.join(d, '**', '*'), recursive=True)
                               if os.path.isfile(r) and not r.endswith('.png') and not r.startswith(os.path.join(d, 'salida'))
                               and os.path.basename(r) not in ('informe.md', 'informe.html', 'manifiesto.json'))
            trozos = set()
            for k in claves:
                if CATALOGOS[codigo][k] == k:
                    continue
                for parte in re.split(r'\{[^}]*\}|<[^>]+>|`[^`]*`|\*\*|\n|[a-z-]+="', k):
                    parte = parte.strip(' .,:;()«»—-|"')
                    if len(parte.split()) >= 3 and parte not in entradas:
                        trozos.add(parte)
            salidas = ['informe.md', 'informe.html'] + [os.path.relpath(r, d) for r in glob.glob(os.path.join(d, 'salida', 'issues', '*.md'))]
            for r in salidas:
                with self.subTest(codigo, archivo=r):
                    texto = M.leer_texto(os.path.join(d, r))
                    self.assertEqual(sorted(t for t in trozos if t in texto), [])

    def test_el_html_declara_su_idioma(self):
        for codigo, d in self.corridas.items():
            with self.subTest(codigo):
                html = M.leer_texto(os.path.join(d, 'informe.html'))
                self.assertIn(f'<html lang="{I.LANG.get(codigo, codigo)}">', html)

    def test_reproduce_en_su_idioma(self):
        for codigo in (self.IDIOMAS if LENTO else self.IDIOMAS[:1]):
            with self.subTest(codigo):
                d = self.corridas[codigo]
                codigo_salida, texto = correr('reproducir', d)
                self.assertEqual(codigo_salida, 0, texto)
                rep = M.leer_json(os.path.join(d, 'salida', 'reproduccion.json'))
                self.assertEqual(set(rep['salidas'].values()), {'idéntico'})
                with I.usar(codigo):
                    self.assertIn(I.T('idéntico'), texto)


if __name__ == '__main__':
    unittest.main()
