"""Tests del flujo nuevo: inventario (F17), descubrimientos, personas, coherencia (F18), revisión por jueces, las
cuatro categorías de objetivo, el CSV y el HTML."""
import csv
import io
import json
import os
import shutil
import tempfile
import unittest

import apoyo
from statfish import cadena as C
from statfish import cli
from statfish import descubrimientos as DES
from statfish import informe_html as HTML
from statfish import inventario as INV
from statfish import modelo as M
from statfish import personas as P
from statfish import revision as REV

ROTO = os.path.join(apoyo.BANCO, 'roto')

# Un modelo con [personas]: nueve dimensiones, un objetivo que depende del NSE y una cadena con las cuatro categorías.
PERSONAS = '''
[modelo]
nombre = "personas"

[corrida]
semilla = 11
poblacion = 3000
representativos = 4
sorteos_parametros = 10
usuarios_incertidumbre = 300
usuarios_hipotesis = 300

[[parametros]]
id = "encuentra"
p50 = 0.7
p10 = 0.5
p90 = 0.85
fuente = "prior:elicitacion"

[[parametros]]
id = "mult_tec_bajo"
p50 = 0.6
p10 = 0.4
p90 = 0.8
fuente = "prior:elicitacion"

[[parametros]]
id = "arreglo"
interruptor = true

[[variables]]
id = "genero"
valores = ["mujer", "hombre"]
relato = true
  [[variables.casos]]
  dist = { mujer = "0.5", hombre = "0.5" }

[[variables]]
id = "edad"
valores = ["joven", "mayor"]
  [[variables.casos]]
  dist = { joven = "0.6", mayor = "0.4" }

[[variables]]
id = "nse"
valores = ["alto", "bajo"]
  [[variables.casos]]
  dist = { alto = "0.3", bajo = "0.7" }

[[variables]]
id = "tec"
valores = ["alto", "bajo"]
  [[variables.casos]]
  si = "edad == 'mayor'"
  dist = { alto = "0.3", bajo = "0.7" }
  [[variables.casos]]
  dist = { alto = "0.8", bajo = "0.2" }

[[variables]]
id = "zona"
valores = ["norte", "sur"]
relato = true
  [[variables.casos]]
  dist = { norte = "0.5", sur = "0.5" }

[[variables]]
id = "objetivo"
valores = ["basico", "premium"]
  [[variables.casos]]
  si = "nse == 'bajo'"
  dist = { basico = "0.97", premium = "0.03" }
  [[variables.casos]]
  dist = { basico = "0.6", premium = "0.4" }

[[variables]]
id = "necesidad"
valores = ["puntual", "regular"]
relato = true
  [[variables.casos]]
  si = "objetivo == 'premium'"
  dist = { puntual = "0.1", regular = "0.9" }
  [[variables.casos]]
  dist = { puntual = "0.7", regular = "0.3" }

[[variables]]
id = "dispositivo"
valores = ["movil", "escritorio"]
  [[variables.casos]]
  dist = { movil = "0.6", escritorio = "0.4" }

[[variables]]
id = "pantalla"
valores = ["360x800", "1366x768"]
  [[variables.casos]]
  valor = "'360x800' if dispositivo == 'movil' else '1366x768'"

[personas]
genero = "genero"
edad = "edad"
nivel_socioeconomico = "nse"
nivel_tecnologico = "tec"
ubicacion = "zona"
objetivo = "objetivo"
necesidad = "necesidad"
dispositivo = "dispositivo"
pantalla = "pantalla"

[personas.depende]
objetivo = ["nivel_socioeconomico"]
nivel_tecnologico = ["edad"]
pantalla = ["dispositivo"]

[[coherencia]]
id = "C1"
texto = "Con NSE bajo casi nadie busca el premium"
expr = "objetivo == 'premium'"
dado = "nse == 'bajo'"
maximo = 0.05
fuente = "prior:elicitacion"

[[reglas]]
id = "R1"
texto = "El botón del premium es gris"
friccion = true
cw = ["sí", "no", "sí", "sí"]
evidencia = [{ cita = "a.css:1", extracto = "gris" }]

[cadena]
inicio = "portada"
atribuibles = ["abandono_por_friccion", "pide_basico"]
perdida = ["abandono_por_friccion"]

[cadena.desenlaces]
pide_basico = "Pide el básico"
pide_premium = "Pide el premium"
chat_basico = "Pide el básico por chat"
abandono_por_friccion = "Se va por una fricción"
abandono = "Se va"

[cadena.cumple]
pide_basico = { objetivo = "basico", ruta = "prevista" }
pide_premium = { objetivo = "premium", ruta = "prevista" }
chat_basico = { objetivo = "basico", ruta = "otra" }

[[estados]]
id = "portada"
nombre = "Portada"
superficies = ["portada"]
locales = { q = "min(1, (0.95 if p.arreglo else p.encuentra) * (p.mult_tec_bajo if tec == 'bajo' else 1))" }
  [[estados.casos]]
  si = "objetivo == 'basico'"
    [[estados.casos.ramas]]
    prob = "q"
    va = "FIN:pide_basico"
    accion = "pide el básico"
    [[estados.casos.ramas]]
    prob = "(1 - q) * 0.5"
    va = "FIN:chat_basico"
    accion = "lo pide por chat"
    [[estados.casos.ramas]]
    prob = "(1 - q) * 0.5"
    va = "FIN:abandono"
    accion = "se va"
  [[estados.casos]]
    [[estados.casos.ramas]]
    prob = "q"
    va = "FIN:pide_premium"
    accion = "pide el premium"
    [[estados.casos.ramas]]
    prob = "(1 - q) * 0.5"
    va = "FIN:pide_basico"
    accion = "no ve el premium y pide el básico"
    regla = "R1"
    [[estados.casos.ramas]]
    prob = "(1 - q) * 0.5"
    va = "FIN:abandono_por_friccion"
    accion = "no ve el premium y se va"
    regla = "R1"

[[metricas]]
id = "pedidos"
expr = "pide_basico + pide_premium + chat_basico"

[[metricas]]
id = "perdida"
expr = "abandono_por_friccion"

[[perfiles]]
id = "S1"
nombre = "Premium"
texto = "Busca el plan premium."
si = "objetivo == 'premium'"

[[perfiles]]
id = "S2"
nombre = "Básico"
texto = "Busca el plan básico."
si = "True"

[[factores]]
id = "tec"
expr = "tec"

[[factores]]
id = "objetivo"
expr = "objetivo"

[[superficies]]
id = "portada"

[cobertura]
candidatos_universo = 200
candidatos_por_vuelta = 50
universo_arcos = 100

[[hipotesis]]
id = "arreglo"
texto = "El botón del premium con contraste"
cambios = { arreglo = true }

[nombres.listas]
mujer = ["Ana", "Rosa"]
hombre = ["Luis", "Pedro"]
apellido = ["Soto", "Rojas", "Díaz"]

[[nombres.casos]]
si = "genero == 'mujer'"
sorteos = ["n:mujer", "a:apellido"]
plantilla = "{n} {a}"

[[nombres.casos]]
sorteos = ["n:hombre", "a:apellido"]
plantilla = "{n} {a}"
'''


def _cargar(toml=PERSONAS):
    return M.Corrida(apoyo.escribir_corrida(toml)).modelo()


def _errores(toml):
    try:
        _cargar(toml)
    except M.ErrorModelo as e:
        return e.errores
    return []


class F17Tokens(unittest.TestCase):
    def test_bytes_sobre_tres_y_medio(self):
        self.assertEqual(INV.tokens(0), 0)
        self.assertEqual(INV.tokens(7), 2)
        self.assertEqual(INV.tokens(3500), 1000)
        self.assertEqual(INV.tokens(3501), 1001)


class Inventario(unittest.TestCase):
    def test_el_banco_es_chico_y_directo(self):
        inv = INV.inventario(ROTO)
        r = inv['resumen']
        self.assertEqual((r['archivos'], r['clase'], r['modo'], r['lotes']), (8, 'chico', 'directo', 0))
        self.assertEqual(r['tokens'], sum(INV.tokens(x['bytes']) for x in inv['archivos'] if not x['excluido']))

    def test_lotes_por_prioridad_y_carpeta(self):
        archivos = [
            {'ruta': 'b/z.js', 'prioridad': 4, 'tokens': 30},
            {'ruta': 'a/y.html', 'prioridad': 0, 'tokens': 50},
            {'ruta': 'c/w.css', 'prioridad': 3, 'tokens': 200},
            {'ruta': 'a/x.html', 'prioridad': 0, 'tokens': 40},
        ]
        lotes, solo = INV.armar_lotes(archivos, presupuesto=100, max_lotes=2)
        self.assertEqual([l['archivos'] for l in lotes], [['a/x.html', 'a/y.html'], ['c/w.css']])
        self.assertEqual([l['tokens'] for l in lotes], [90, 200])
        self.assertEqual(solo, ['b/z.js'])

    def test_reconoce_las_pruebas(self):
        for ruta, es in (
                ('Tests/AppTests/LoginTests.swift', True), ('PonleTests/Flujo.swift', True),
                ('AppUITests/Arranque.swift', True), ('src/test/java/app/PagoTest.java', True),
                ('src/a.test.js', True), ('src/__tests__/a.js', True), ('e2e/alta.spec.ts', True),
                ('test_pago.py', True), ('pkg/pago_test.go', True), ('spec/pago_spec.rb', True),
                ('App.Tests/PagoTests.cs', True), ('src/Componente.stories.jsx', True),
                ('App/Contest.swift', False), ('src/Contests/Lista.swift', False), ('src/latest/x.js', False),
                ('tailwind.config.js', False), ('src/paginas/Alta.jsx', False), ('App/Vista.swift', False)):
            with self.subTest(ruta):
                self.assertEqual(INV.prioridad(ruta, INV.tipo_de(ruta), '') == INV.PRIORIDAD_PRUEBAS, es)

    def test_las_pruebas_solo_ocupan_el_espacio_que_sobra(self):
        archivos = [
            {'ruta': 'a/x.html', 'prioridad': 0, 'tokens': 70},
            {'ruta': 'b/y.js', 'prioridad': 4, 'tokens': 90},
            {'ruta': 'Tests/t1.swift', 'prioridad': 6, 'tokens': 25},
            {'ruta': 'Tests/t2.swift', 'prioridad': 6, 'tokens': 40},
            {'ruta': 'Tests/t3.swift', 'prioridad': 6, 'tokens': 10},
            {'ruta': 'Tests/t4.swift', 'prioridad': 6, 'tokens': 30},
        ]
        lotes, solo = INV.armar_lotes(archivos, presupuesto=100, max_lotes=8)
        # Sobraban 30 tokens en L1 y 10 en L2: entran t1 y t3; t2 y t4 no caben y no abren un lote.
        self.assertEqual([l['archivos'] for l in lotes],
                         [['a/x.html', 'Tests/t1.swift'], ['b/y.js', 'Tests/t3.swift']])
        self.assertEqual(solo, ['Tests/t2.swift', 'Tests/t4.swift'])
        for l in lotes:
            self.assertTrue(any(INV.PRUEBA.search(r) is None for r in l['archivos']), l['id'])

    def test_el_resumen_dice_cuanto_de_las_pruebas_quedo_en_el_indice(self):
        repo = tempfile.mkdtemp(prefix='statfish-repo-')
        for ruta, n in (('src/paginas/Alta.jsx', 700), ('Tests/AltaTests.swift', 350), ('Tests/PagoTests.swift', 1400)):
            os.makedirs(os.path.dirname(os.path.join(repo, ruta)), exist_ok=True)
            with open(os.path.join(repo, ruta), 'w', encoding='utf-8') as f:
                f.write('x\n' * n)
        inv = INV.inventario(repo, presupuesto=1000, umbral_chico=0)
        pr = inv['resumen']['pruebas']
        self.assertEqual(pr, {'archivos': 2, 'tokens': 1000, 'tokens_en_lotes': 200, 'tokens_solo_indice': 800})
        self.assertEqual([l['archivos'] for l in inv['lotes']], [['src/paginas/Alta.jsx', 'Tests/AltaTests.swift']])
        self.assertIn('pruebas: 2 archivos, 1.000 tokens · 200 en lotes, solo en el espacio que sobra · '
                      '800 solo en el índice', INV.resumen_texto(inv))


class Descubrimientos(unittest.TestCase):
    def test_unir_deduplica_y_exige_evidencia(self):
        lotes = [
            {'lote': 'L1', 'leidos': ['x.html'],
             'objetivos': [{'id': 'a', 'texto': 'Agendar', 'rutas': ['formulario'],
                            'evidencia': [{'cita': 'x.html:1', 'extracto': 'agendar'}]}],
             'reglas': [{'texto': 'El nombre solo admite letras', 'evidencia': [{'cita': 'app.js:12', 'extracto': 'x'}]}],
             'marca': [{'campo': 'color', 'valor': '#fff'}]},
            {'lote': 'L2', 'leidos': ['y.html'],
             'objetivos': [{'id': 'a', 'texto': 'Otro texto', 'rutas': ['whatsapp'],
                            'evidencia': [{'cita': 'y.html:5', 'extracto': 'whatsapp'}]}]},
        ]
        cats, bitacora, descartados, avisos = DES.unir(lotes)
        self.assertEqual(len(cats['objetivos']), 1)
        o = cats['objetivos'][0]
        self.assertEqual(o['texto'], 'Agendar')
        self.assertEqual(o['rutas'], ['formulario', 'whatsapp'])
        self.assertEqual([e['cita'] for e in o['evidencia']], ['x.html:1', 'y.html:5'])
        self.assertEqual(cats['reglas'][0]['id'], 'RN1')
        self.assertEqual(cats['marca'], [])
        self.assertEqual(len(descartados), 1)
        self.assertEqual([b['lote'] for b in bitacora], ['L1', 'L2'])


class F18Cota(unittest.TestCase):
    def test_tres_errores_estandar_de_la_cota(self):
        # 3·√(0,05·0,95/400) = 0,0327: 0,08 queda dentro y 0,09 fuera.
        self.assertTrue(P.f18(0.08, 400, maximo=0.05))
        self.assertFalse(P.f18(0.09, 400, maximo=0.05))
        # Mínimo: 3·√(0,9·0,1/400) = 0,045.
        self.assertTrue(P.f18(0.86, 400, minimo=0.9))
        self.assertFalse(P.f18(0.85, 400, minimo=0.9))
        self.assertIsNone(P.f18(None, 0, maximo=0.05))


class Personas(unittest.TestCase):
    def test_modelo_valido_y_pantalla_derivada(self):
        m = _cargar()
        self.assertEqual(m.personas['dims']['nivel_socioeconomico'], 'nse')
        self.assertIn('ancho', m.var)
        self.assertIn('alto', m.var)
        self.assertFalse(any('[nombres]' in a for a in m.avisos), m.avisos)

    def test_dependencia_que_la_red_no_lee(self):
        toml = PERSONAS.replace('''  [[variables.casos]]
  si = "nse == 'bajo'"
  dist = { basico = "0.97", premium = "0.03" }
''', '')
        e = _errores(toml)
        self.assertTrue(any('[personas.depende]' in x and 'nse' in x for x in e), e)

    def test_texto_obligatorio_con_personas(self):
        e = _errores(PERSONAS.replace('texto = "Busca el plan premium."\n', ''))
        self.assertTrue(any('texto' in x for x in e), e)

    def test_nombres_que_no_leen_el_genero(self):
        m = _cargar(PERSONAS.replace('si = "genero == \'mujer\'"', 'si = "edad == \'joven\'"'))
        self.assertTrue(any('[nombres]' in a for a in m.avisos), m.avisos)

    def test_cota_violada_falla_en_validar(self):
        bien = apoyo.escribir_corrida(PERSONAS)
        errores, _ = cli.validar(M.Corrida(bien), M.Corrida(bien).modelo(), n=1500, sorteos=1)
        self.assertEqual(errores, [])
        mal = apoyo.escribir_corrida(PERSONAS.replace('maximo = 0.05', 'maximo = 0.01'))
        errores, _ = cli.validar(M.Corrida(mal), M.Corrida(mal).modelo(), n=1500, sorteos=1)
        self.assertTrue(any('C1' in x for x in errores), errores)

    def test_cuatro_categorias(self):
        m = _cargar()
        cad, t50, clas = C.Cadena(m), M.theta_p50(m), P.Clasificador(m)
        base = {'genero': 'mujer', 'edad': 'joven', 'nse': 'alto', 'zona': 'norte', 'necesidad': 'regular',
                'dispositivo': 'movil', 'pantalla': '360x800', 'ancho': 360, 'alto': 800}
        u = dict(base, tec='alto', objetivo='basico')
        acum, _ = cad.evaluar(u, t50)
        c = clas.categorias(u, acum)
        self.assertAlmostEqual(c['logra'], 0.7, places=12)
        self.assertAlmostEqual(c['otra_ruta'], 0.15, places=12)
        self.assertAlmostEqual(c['omite'], 0.15, places=12)
        self.assertEqual(c['otro_objetivo'], 0.0)
        # Nivel tecnológico bajo: q = 0,7 · 0,6 = 0,42; quien no ve el premium pide el básico (otro objetivo).
        u = dict(base, tec='bajo', objetivo='premium')
        acum, pr = cad.evaluar(u, t50)
        c = clas.categorias(u, acum)
        self.assertAlmostEqual(c['logra'], 0.42, places=12)
        self.assertAlmostEqual(c['otro_objetivo'], 0.29, places=12)
        self.assertAlmostEqual(c['omite'], 0.29, places=12)
        self.assertAlmostEqual(sum(c.values()), 1.0, places=12)
        # F8: el básico que se pide sin fricción no se atribuye a nada; el que sigue a R1 sí.
        u2 = dict(base, tec='alto', objetivo='basico')
        _, pr2 = cad.evaluar(u2, t50)
        self.assertEqual(pr2, {})
        self.assertAlmostEqual(pr[('R1', 'pide_basico')], 0.29, places=12)

    def test_ficha_es_una_persona_que_existe(self):
        # Las modas por separado dan (A, z), que nadie tiene; la moda secuencial da (A, x), que sí existe.
        class Var:
            def __init__(self, i):
                self.id = i

        class Falso:
            personas = {'dims': {'nivel_socioeconomico': 'nse', 'objetivo': 'objetivo'}}
            variables = [Var('nse'), Var('objetivo')]

        f = P.Fichas(Falso())
        for nse, obj, n in (('A', 'x', 2), ('A', 'y', 2), ('B', 'z', 3)):
            for _ in range(n):
                f.anotar('S1', {'nse': nse, 'objetivo': obj})
        r = f.resultado()['S1']
        self.assertEqual(r['ficha']['combinacion'], {'nivel_socioeconomico': 'A', 'objetivo': 'x'})
        self.assertEqual(r['marginales']['objetivo']['valor'], 'z')
        self.assertAlmostEqual(r['ficha']['masa'], 2 / 7)
        self.assertEqual([p['masa_marginal'] for p in r['ficha']['pasos']], [4 / 7, 2 / 7])


class Revision(unittest.TestCase):
    def test_consenso_dos_de_tres(self):
        revisiones = [
            ('k1', {'marcas': [{'id': 'M1', 'tipo': 'imposible', 'dimensiones': ['objetivo'], 'razon': 'a'},
                               {'id': 'M9', 'tipo': 'improbable'}]}),
            ('k2', {'marcas': [{'id': 'M1', 'tipo': 'improbable', 'dimensiones': ['nse'], 'razon': 'b'}]}),
            ('k3', {'marcas': [{'id': 'M2', 'tipo': 'imposible'}]}),
        ]
        con, avisos = REV.consenso(revisiones, {'M1', 'M2', 'M3'})
        self.assertEqual(con['minimo'], 2)
        self.assertEqual([m['id'] for m in con['marcas']], ['M1'])
        self.assertEqual(con['marcas'][0]['tipo'], 'improbable')      # empate: gana improbable
        self.assertEqual(con['marcas'][0]['dimensiones'], ['objetivo', 'nse'])
        self.assertEqual(len(avisos), 1)
        self.assertEqual(REV.sin_decision(con, {}), ['M1'])
        decisiones = {'marcas': [{'muestra': 'M1', 'decision': 'cota', 'referencia': 'C1'}]}
        self.assertEqual(REV.sin_decision(con, decisiones), [])
        self.assertEqual(REV.revisar_decisiones(decisiones), [])
        self.assertEqual(len(REV.revisar_decisiones({'marcas': [{'muestra': 'M1', 'decision': 'otra'}]})), 2)


class RevisionDeCoherencia(unittest.TestCase):
    CONSENSO = {'jueces': 3, 'minimo': 2, 'marcas': [
        {'id': 'M2', 'tipo': 'improbable', 'jueces': ['k1', 'k3'], 'dimensiones': ['objetivo'], 'razones': []},
        {'id': 'M5', 'tipo': 'improbable', 'jueces': ['k2', 'k3'], 'dimensiones': ['edad'], 'razones': []}]}
    DECISIONES = '[[marcas]]\nmuestra = "M2"\ndecision = "cota"\nreferencia = "C1"\n'

    def _avisos(self, d):
        corrida = M.Corrida(d)
        return cli.validar(corrida, corrida.modelo(), n=200, sorteos=1)[1]

    def test_sin_consenso_validar_avisa(self):
        self.assertTrue(any(a.startswith('sin revisión de coherencia') for a in self._avisos(apoyo.escribir_corrida(PERSONAS))))

    def test_sin_personas_no_hay_nada_que_revisar(self):
        self.assertFalse(any('revisión de coherencia' in a for a in self._avisos(apoyo.escribir_corrida())))

    def test_con_revision_el_informe_dice_cuantos_jueces_y_marcas(self):
        d = apoyo.escribir_corrida(PERSONAS, extra={'descubrimientos/revision/consenso.json': json.dumps(self.CONSENSO),
                                                    'descubrimientos/coherencia.toml': self.DECISIONES})
        avisos = self._avisos(d)
        self.assertFalse(any(a.startswith('sin revisión de coherencia') for a in avisos))
        self.assertTrue(any('1 marcas sin decisión' in a and 'M5' in a for a in avisos))
        self.assertEqual(cli.main(['correr', d, '--rapido']), 0)
        frase = ('Revisión de coherencia: 3 jueces revisaron una muestra de las personas. Con el consenso de al menos 2 '
                 'de 3, quedaron 2 marcas: 1 cota, 1 sin decisión.')
        for nombre in ('informe.md', 'informe.html'):
            with self.subTest(nombre), open(os.path.join(d, nombre), encoding='utf-8') as f:
                texto = f.read()
                self.assertIn(frase, texto)
                self.assertNotIn('sin revisión de coherencia', texto)
        shutil.rmtree(d, ignore_errors=True)

    def test_la_frase(self):
        self.assertEqual(REV.frase({'jueces': 3, 'minimo': 2, 'marcas': 0, 'decisiones': {}, 'sin_decision': []}),
                         'Revisión de coherencia: 3 jueces revisaron una muestra de las personas. Con el consenso de al '
                         'menos 2 de 3, no quedó ninguna marca.')
        r = REV.resumen(self.CONSENSO, {'marcas': [{'muestra': 'M2', 'decision': 'cota', 'referencia': 'C1'},
                                                   {'muestra': 'M5', 'decision': 'descartada'}]})
        self.assertEqual(r, {'jueces': 3, 'minimo': 2, 'marcas': 2, 'decisiones': {'cota': 1, 'descartada': 1},
                             'sin_decision': []})
        self.assertTrue(REV.frase(r).endswith('quedaron 2 marcas: 1 cota, 1 descartada.'))


class SalidasNuevas(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.d = apoyo.escribir_corrida(PERSONAS, extra={
            'lectura.md': '## Lectura\n\n**{{objetivos.categorias.logra.valor|pct}}** logran su objetivo. '
                          '<script>x</script> [mal](javascript:alert(1))\n'})
        assert cli.main(['correr', cls.d, '--rapido']) == 0

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.d, ignore_errors=True)

    def _leer(self, ruta):
        with open(os.path.join(self.d, ruta), encoding='utf-8') as f:
            return f.read()

    def _csv(self, nombre):
        with open(os.path.join(self.d, 'salida', nombre), encoding='utf-8', newline='') as f:
            return list(csv.DictReader(f))

    def test_perfiles_csv(self):
        filas = self._csv('perfiles.csv')
        self.assertEqual([f['id'] for f in filas], ['S1', 'S2'])
        s1 = filas[0]
        self.assertEqual(s1['objetivo'], 'premium')
        self.assertEqual(s1['texto'], 'Busca el plan premium.')
        for k in ('masa', 'masa_p5', 'objetivo_logra', 'objetivo_logra_p95', 'nivel_socioeconomico_masa'):
            self.assertRegex(s1[k], r'^[0-9.e-]+$', k)
        total = sum(float(s1[f'objetivo_{k}']) for k in P.CATEGORIAS)
        self.assertAlmostEqual(total, 1.0, places=4)

    def test_el_informe_dice_que_no_hubo_revision_de_coherencia(self):
        for nombre in ('informe.md', 'informe.html'):
            with self.subTest(nombre):
                texto = self._leer(nombre)
                self.assertIn('Coherencia de las personas', texto)
                self.assertIn('sin revisión de coherencia', texto)

    def test_usuarios_csv(self):
        filas = self._csv('usuarios.csv')
        us = M.leer_json(os.path.join(self.d, 'salida', 'usuarios.json'))
        self.assertEqual([f['id'] for f in filas], [x['id'] for x in us])
        for f in filas:
            self.assertIn(f['categoria'], P.CATEGORIAS)
            self.assertTrue(f['coherencia'] == 'ok' or f['coherencia'] == 'C1', f['coherencia'])
            self.assertEqual(f['pantalla'], f'{f["ancho"]}x{f["alto"]}')
            if f['tipo'] == 'representativo':
                self.assertEqual(f['peso'], '')
            # El nombre calza con el género.
            self.assertEqual(f['nombre'].split()[0] in ('Ana', 'Rosa'), f['genero'] == 'mujer')

    def test_informes(self):
        md = self._leer('informe.md')
        for titulo in ('## Personas: la ficha de cada perfil', '## Objetivos: logra, otra ruta, otro objetivo u omite',
                       '## Coherencia de las personas'):
            self.assertIn(titulo, md)
        h = self._leer('informe.html')
        self.assertTrue(h.startswith('<!doctype html>'))
        self.assertIn('class="seg o0"', h)
        self.assertIn('Ver como tabla', h)
        # La insignia va solo en los usuarios de cobertura, que son raros a propósito.
        us = M.leer_json(os.path.join(self.d, 'salida', 'usuarios.json'))
        self.assertEqual('raro a propósito' in h, any(x['tipo'] == 'cobertura' for x in us))
        self.assertNotIn('joven años', h)
        self.assertNotIn('<script>x</script>', h)
        self.assertIn('&lt;script&gt;x&lt;/script&gt;', h)
        self.assertNotIn('href="javascript:', h)

    def test_reproducir_compara_csv_y_html(self):
        man = M.leer_json(os.path.join(self.d, 'manifiesto.json'))
        for r in ('informe.html', 'salida/perfiles.csv', 'salida/usuarios.csv'):
            self.assertIn(r, man['salidas'])
        self.assertEqual(cli.main(['reproducir', self.d]), 0)
        rep = M.leer_json(os.path.join(self.d, 'salida', 'reproduccion.json'))
        self.assertTrue(all(v == 'idéntico' for v in rep['salidas'].values()), rep['salidas'])

    def test_sin_personas_no_hay_csv(self):
        d = apoyo.escribir_corrida()
        try:
            self.assertEqual(cli.main(['correr', d, '--rapido']), 0)
            self.assertFalse(os.path.exists(os.path.join(d, 'salida', 'perfiles.csv')))
            self.assertTrue(os.path.exists(os.path.join(d, 'informe.html')))
            with open(os.path.join(d, 'informe.md'), encoding='utf-8') as f:
                self.assertNotIn('## Objetivos', f.read())
        finally:
            shutil.rmtree(d, ignore_errors=True)


class Markdown(unittest.TestCase):
    def test_escapa_y_enlaza_solo_lo_seguro(self):
        self.assertEqual(HTML.en_linea('**a** `<b>` [x](https://e.cl/?a=1&b=2)'),
                         '<strong>a</strong> <code>&lt;b&gt;</code> <a href="https://e.cl/?a=1&amp;b=2">x</a>')
        for malo in ('javascript:alert(1)', 'JaVaScRiPt:x', 'data:text/html,x', 'vbscript:x'):
            self.assertIn('href="#"', HTML.en_linea(f'[x]({malo})'), malo)
        self.assertIn('href="otra.html#a"', HTML.en_linea('[x](otra.html#a)'))
        # Un nivel de paréntesis en el destino, sin dejar un «)» suelto.
        self.assertEqual(HTML.en_linea('[w](https://e.cl/A_(b)) fin'), '<a href="https://e.cl/A_(b)">w</a> fin')
        self.assertEqual(HTML.en_linea('[m](javascript:alert(1))'), '<a href="#">m</a>')
        # Los asteriscos en el destino romperían el atributo al aplicar la negrita.
        self.assertIn('href="#"', HTML.en_linea('[x](a**b**c)'))

    def test_bloques(self):
        h = HTML.markdown('## T\n\nUno\ndos.\n\n- a\n  b\n- c\n\n> nota\n\n| x | y |\n|---|---|\n| 1 | 2 |\n')
        self.assertIn('<h2>T</h2>', h)
        self.assertIn('<p>Uno dos.</p>', h)
        self.assertIn('<li>a b</li><li>c</li>', h)
        self.assertIn('<blockquote><p>nota</p></blockquote>', h)
        self.assertIn('<td>1</td><td>2</td>', h)


if __name__ == '__main__':
    unittest.main()
