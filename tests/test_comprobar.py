"""statfish-comprobar: el veredicto y el guion, en Node; y, si hay Playwright, los dos sitios del banco en un navegador.

Las pruebas con navegador usan el Playwright de la caché de Statfish (STATFISH_CACHE o ~/.cache/statfish). Sin él se
saltan, porque instalarlo es decisión del usuario.
"""
import http.server
import json
import os
import shutil
import subprocess
import tempfile
import threading
import unittest

import apoyo

NODE = shutil.which('node')
PLUGIN = os.path.join(apoyo.RAIZ, 'plugins', 'statfish')
COMPROBAR = os.path.join(PLUGIN, 'bin', 'statfish-comprobar')
RENDER = os.path.join(PLUGIN, 'bin', 'statfish-render')
CACHE = os.environ.get('STATFISH_CACHE') or os.path.join(os.path.expanduser('~'), '.cache', 'statfish')
NAVEGADOR = any(os.path.isdir(os.path.join(CACHE, 'render', 'node_modules', p)) for p in ('playwright', 'playwright-core'))


def en_node(expresion):
    """El valor de una expresión que usa el módulo `c` (comprobar.mjs)."""
    modulo = 'file://' + os.path.join(PLUGIN, 'render', 'comprobar.mjs')
    codigo = f'import * as c from {json.dumps(modulo)}; console.log(JSON.stringify({expresion}))'
    r = subprocess.run([NODE, '--input-type=module', '-e', codigo], capture_output=True, text=True, timeout=60)
    if r.returncode:
        raise AssertionError(r.stderr)
    return json.loads(r.stdout)


def comprobar(guion, *args):
    """(código, salida, resultados) de statfish-comprobar con ese guion."""
    d = tempfile.mkdtemp(prefix='statfish-comp-')
    os.makedirs(os.path.join(d, 'comprobacion'))
    with open(os.path.join(d, 'comprobacion', 'guion.json'), 'w', encoding='utf-8') as f:
        json.dump(guion, f)
    r = subprocess.run([NODE, COMPROBAR, d, *args], capture_output=True, text=True, timeout=600)
    ruta = os.path.join(d, 'comprobacion', 'resultados.json')
    res = None
    if os.path.exists(ruta):
        with open(ruta, encoding='utf-8') as f:
            res = json.load(f)
    return r.returncode, r.stdout + r.stderr, res


@unittest.skipUnless(NODE, 'necesita Node')
class Veredicto(unittest.TestCase):
    def test_tabla(self):
        si, no, mezcla = [1, 1, 1], [0, 0, 0], [1, 0, 1]
        casos = [(si, no, 'comprobada'), (si, si, 'no_ocurre'), (si, mezcla, 'inestable'), (mezcla, no, 'inestable'),
                 (mezcla, si, 'inestable'), (no, [], 'no_comprobable')]
        dados = en_node(f'{json.dumps([[a, b] for a, b, _ in casos])}.map(([a, b]) => c.veredicto(a, b))')
        self.assertEqual(dados, [e for _, _, e in casos])

    def test_patrones_de_url(self):
        casos = [('/api/x', 'http://127.0.0.1:8/api/x', True), ('/api/*', 'http://127.0.0.1:8/api/x/y?z=1', True),
                 ('/api/x', 'http://127.0.0.1:8/api/x?z=1', True), ('/api/x', 'http://otro.example/api/x', False),
                 ('https://otro.example/*', 'https://otro.example/a.js', True), ('/api/x', 'http://127.0.0.1:8/api/xy', False)]
        dados = en_node(f'{json.dumps([c[:2] for c in casos])}.map(([p, u]) => '
                        'c.coincide(p, new URL(u), new URL("http://127.0.0.1:8/")))')
        self.assertEqual(dados, [e for *_, e in casos])

    def test_solo_acepta_lo_local(self):
        casos = [('http://localhost:5173/', True), ('http://127.0.0.1/', True), ('http://[::1]:80/', True),
                 ('file:///tmp/sitio/', True), ('https://statfish.example/', False), ('http://localhost.example/', False),
                 ('http://127.0.0.1.example/', False), ('http://192.168.0.10/', False), ('ftp://localhost/', False),
                 ('nada', False)]
        dados = en_node(f'{json.dumps([c[0] for c in casos])}.map((u) => !!c.baseLocal(u))')
        self.assertEqual(dados, [e for _, e in casos])

    def test_un_error_sin_salida_no_dice_nada(self):
        regla = {'ruta': '/', 'exito': {'ver': '#x'}, 'condicion': {'tipo': 'respuesta', 'url': '/api', 'estado': 500}}
        errores = en_node(f'c.revisarGuion({json.dumps({"formato": 1, "reglas": {"R1": regla}})})')
        self.assertEqual(len(errores), 1)
        self.assertIn('Agrega salida', errores[0])

    def test_guion_mal_escrito(self):
        reglas = {'R1': {'ruta': '/', 'exito': {}, 'condicion': {'tipo': 'otra'}},
                  'R2': {'ruta': '/', 'exito': {'ver': '#x'}, 'pasos': [{'accion': 'evaluar', 'selector': 'x'}],
                         'condicion': {'tipo': 'entrada', 'valores': {'#nada': 'x'}}}}
        errores = en_node(f'c.revisarGuion({json.dumps({"formato": 1, "reglas": reglas})})')
        self.assertEqual(len(errores), 4, errores)

    def test_una_url_ajena_se_rechaza_antes_de_abrir_nada(self):
        codigo, texto, res = comprobar({'formato': 1, 'reglas': {}}, '--url', 'https://statfish.example/')
        self.assertEqual((codigo, res), (1, None))
        self.assertIn('no es local', texto)


@unittest.skipUnless(NODE and NAVEGADOR, 'necesita Playwright en la caché de Statfish')
class EnElNavegador(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.sitio = tempfile.mkdtemp(prefix='statfish-sitio-')
        paginas = {
            'index.html': '<form action="/api/real" method="post"><button id="b">Enviar</button></form><p id="ya">Hola</p>',
            'beacon.html': '<button id="b">x</button><p id="ok" hidden>listo</p><script>b.onclick = () => fetch("/api/real", '
                           '{method: "POST"}).then(() => { ok.hidden = false; });</script>',
            'fuera.html': '<p id="ok" hidden>listo</p><script>fetch("https://ajeno.example/x").then(() => { ok.hidden = false; })'
                          '</script>',
        }
        for nombre, texto in paginas.items():
            with open(os.path.join(cls.sitio, nombre), 'w', encoding='utf-8') as f:
                f.write(f'<!doctype html><meta charset="utf-8">{texto}')

    def test_un_envio_sin_simular_no_llega_ni_a_localhost(self):
        recibidos = []
        sitio = self.sitio

        class Servidor(http.server.SimpleHTTPRequestHandler):
            def __init__(self, *a, **k):
                super().__init__(*a, directory=sitio, **k)

            def do_POST(self):
                recibidos.append(self.path)
                self.send_response(204)
                self.end_headers()

            def log_message(self, *a):
                pass

        s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Servidor)
        threading.Thread(target=s.serve_forever, daemon=True).start()
        try:
            guion = {'formato': 1, 'reglas': {k: {
                'ruta': f'/{k}.html', 'plazo_ms': 500, 'pasos': [{'accion': 'click', 'selector': '#b'}],
                'exito': {'ver': '#ok'}, 'condicion': {'tipo': 'sin_js'}} for k in ('index', 'beacon')}}
            codigo, texto, res = comprobar(guion, '--url', f'http://127.0.0.1:{s.server_port}/', '--veces', '1')
        finally:
            s.shutdown()
            s.server_close()
        self.assertEqual(codigo, 0, texto)
        self.assertEqual(recibidos, [])
        for k in ('index', 'beacon'):
            self.assertEqual(res['reglas'][k]['estado'], 'no_comprobable')
            self.assertEqual(res['reglas'][k]['envios_bloqueados'], ['POST /api/real'])

    def test_lo_externo_se_bloquea_y_se_nombra(self):
        guion = {'formato': 1, 'reglas': {'R1': {'ruta': '/fuera.html', 'plazo_ms': 500, 'exito': {'ver': '#ok'},
                                                 'condicion': {'tipo': 'sin_js'}}}}
        _, _, res = comprobar(guion, '--sitio', self.sitio, '--veces', '1')
        self.assertEqual(res['reglas']['R1']['externos_bloqueados'], ['ajeno.example'])

    def test_una_salida_que_se_ve_siempre_no_prueba_nada(self):
        guion = {'formato': 1, 'reglas': {'R1': {'ruta': '/index.html', 'exito': {'ver': '#ya'},
                                                 'condicion': {'tipo': 'sin_js', 'salida': {'texto': 'Hola'}}}}}
        _, _, res = comprobar(guion, '--sitio', self.sitio, '--veces', '1')
        self.assertEqual(res['reglas']['R1']['estado'], 'no_comprobable')
        self.assertIn('la salida ya se ve', res['reglas']['R1']['motivo'])

    def test_el_servidor_no_sale_de_su_carpeta(self):
        vecino = self.sitio + '-vecino.txt'
        with open(vecino, 'w', encoding='utf-8') as f:
            f.write('secreto')
        self.addCleanup(os.remove, vecino)
        datos = en_node(f'await (async () => {{ const s = await c.servir({json.dumps(self.sitio)}); const r = []; '
                        f'for (const u of ["index.html", "..%2f{os.path.basename(vecino)}", "nada.html"]) '
                        'r.push((await fetch(s.url + u)).status); '
                        'r.push((await fetch(s.url, {method: "POST"})).status); await s.cerrar(); return r; })()')
        self.assertEqual(datos, [200, 403, 404, 405])

    def test_una_pantalla_que_falla_no_aborta_las_demas(self):
        d = tempfile.mkdtemp(prefix='statfish-render-')
        os.makedirs(os.path.join(d, 'render', 'mala'))
        viejo = os.path.join(d, 'render', 'mala', '800x600.json')
        for ruta, datos in (
                (os.path.join(d, 'render', 'guion.json'), {'formato': 1, 'pantallas': [
                    {'id': 'mala', 'ruta': '/index.html', 'pasos': [{'accion': 'saltar', 'selector': '#b'}]},
                    {'id': 'buena', 'ruta': '/index.html', 'elementos': {'enviar': '#b'}}]}),
                (os.path.join(d, 'render', 'pantallas.json'), {'formato': 1, 'tamanos': [
                    {'ventana': '800x600', 'ancho': 800, 'alto': 600, 'dispositivo': 'escritorio'}]}),
                (viejo, {})):
            with open(ruta, 'w', encoding='utf-8') as f:
                json.dump(datos, f)
        r = subprocess.run([NODE, RENDER, d, '--url', f'file://{self.sitio}/'], capture_output=True, text=True, timeout=120)
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn('1 de 2 renders fallaron', r.stderr)
        self.assertTrue(os.path.exists(os.path.join(d, 'render', 'buena', '800x600.json')))
        self.assertFalse(os.path.exists(viejo), 'la medida vieja de una pantalla que falla se borra')


if __name__ == '__main__':
    unittest.main()
