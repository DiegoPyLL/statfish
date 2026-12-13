"""Lo que hace que una corrida no pierda trabajo ni fricciones: modelo por partes, `--parcial`, la prueba de escritura,
los candidatos con su respuesta y lo que el motor hace con la comprobación del navegador."""
import contextlib
import hashlib
import io
import json
import os
import shutil
import tempfile
import unittest

import apoyo
from statfish import candidatos as CAN
from statfish import cli
from statfish import comprobacion as COM
from statfish import corrida as CR
from statfish import evidencia as EV
from statfish import fuente as FU
from statfish import inventario as INV
from statfish import modelo as M


def correr(*args):
    """(código, lo impreso) de una orden."""
    out = io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        codigo = cli.main(list(args))
    return codigo, out.getvalue()


def partir(toml):
    """El mismo modelo en tres partes, cortado entre secciones."""
    a, b = toml.index('[[reglas]]'), toml.index('[[metricas]]')
    return {'modelo/1-red.toml': toml[:a], 'modelo/2-cadena.toml': toml[a:b], 'modelo/10-resto.toml': toml[b:]}


def corrida_por_partes(partes):
    d = apoyo.escribir_corrida(extra=partes)
    os.remove(os.path.join(d, 'modelo.toml'))
    return d


class Partes(unittest.TestCase):
    def test_da_lo_mismo_que_un_archivo(self):
        a = M.Corrida(apoyo.escribir_corrida()).modelo()
        b = M.Corrida(corrida_por_partes(partir(apoyo.JUGUETE))).modelo()
        self.assertEqual(M.json_estable(CR.calcular(a)['resultados']), M.json_estable(CR.calcular(b)['resultados']))

    def test_los_numeros_se_ordenan_como_numeros(self):
        c = M.Corrida(corrida_por_partes(partir(apoyo.JUGUETE)))
        self.assertEqual(M.partes_modelo(c.ruta('modelo')), ['1-red.toml', '2-cadena.toml', '10-resto.toml'])

    def test_una_clave_en_dos_partes_es_un_error(self):
        p = partir(apoyo.JUGUETE)
        p['modelo/3-otra.toml'] = '[corrida]\nsemilla = 9\n'
        with self.assertRaises(M.ErrorModelo) as e:
            M.Corrida(corrida_por_partes(p)).modelo()
        self.assertEqual(e.exception.errores, ['modelo/3-otra.toml: «corrida.semilla» ya está en otra parte'])

    def test_el_manifiesto_y_reproducir_las_siguen(self):
        d = corrida_por_partes(partir(apoyo.JUGUETE))
        self.assertEqual(correr('correr', d, '--rapido')[0], 0)
        man = M.leer_json(os.path.join(d, 'manifiesto.json'))
        self.assertIn('modelo/2-cadena.toml', man['entradas'])
        self.assertNotIn('modelo.toml', man['entradas'])
        self.assertEqual(correr('reproducir', d)[0], 0)

    def test_avisa_si_hay_un_modelo_que_no_se_usa(self):
        d = corrida_por_partes(partir(apoyo.JUGUETE))
        shutil.copy(M.PLANTILLA_MODELO, os.path.join(d, 'modelo.toml'))    # la plantilla intacta no molesta
        self.assertFalse(any('no se usa' in x for x in M.Corrida(d).modelo().avisos))
        with open(os.path.join(d, 'modelo.toml'), 'a', encoding='utf-8') as f:
            f.write('\n# cambio\n')
        self.assertTrue(any('modelo.toml no se usa' in x for x in M.Corrida(d).modelo().avisos))

    def test_la_evidencia_tambien_se_lee_de_las_partes(self):
        from statfish import evidencia as EV
        citas = EV.recoger_citas(M.Corrida(corrida_por_partes(partir(apoyo.JUGUETE))))
        self.assertIn(('modelo.reglas[R1].evidencia[0]', 'a.js:2', 'dos'), citas)


class Parcial(unittest.TestCase):
    def test_lo_que_falta_queda_pendiente(self):
        d = corrida_por_partes({'modelo/1-red.toml': partir(apoyo.JUGUETE)['modelo/1-red.toml']})
        codigo, texto = correr('validar', d, '--parcial')
        self.assertEqual(codigo, 0, texto)
        self.assertIn('pendiente: [[metricas]]', texto)
        self.assertEqual(correr('validar', d)[0], 1)         # sin --parcial sigue siendo un error

    def test_lo_mal_escrito_sigue_siendo_error(self):
        red = partir(apoyo.JUGUETE)['modelo/1-red.toml'].replace('google = 0.6', 'google = 0.9')
        codigo, texto = correr('validar', corrida_por_partes({'modelo/1-red.toml': red}), '--parcial')
        self.assertEqual(codigo, 1)
        self.assertIn('suman', texto)

    def test_pantallas_y_anclas_no_esperan_a_la_cadena(self):
        from test_personas import PERSONAS
        red = PERSONAS[:PERSONAS.index('[[reglas]]')]
        personas = PERSONAS[PERSONAS.index('[personas]'):]
        personas = personas[:personas.index('\n[[')]
        d = corrida_por_partes({'modelo/1-red.toml': red if '[personas]' in red else red + personas})
        self.assertEqual(correr('validar', d, '--parcial')[0], 0)
        codigo, texto = correr('pantallas', d)
        self.assertEqual(codigo, 0, texto)
        self.assertTrue(os.path.exists(os.path.join(d, 'render', 'pantallas.json')))
        self.assertEqual(correr('anclas', '--corrida', d)[0], 0)

    def test_completo_se_valida_entero(self):
        roto = apoyo.JUGUETE.replace('prob = "f * 0.5"\n  va = "reintento"', 'prob = "f * 0.6"\n  va = "reintento"')
        codigo, texto = correr('validar', apoyo.escribir_corrida(roto), '--parcial')
        self.assertEqual(codigo, 1)
        self.assertIn('las ramas suman', texto)


class Escritura(unittest.TestCase):
    def test_sin_el_archivo_del_agente_se_detiene(self):
        codigo, texto = correr('escritura', apoyo.escribir_corrida())
        self.assertEqual(codigo, 1)
        self.assertIn('Detente aquí', texto)

    def test_con_el_archivo_sigue_y_no_deja_rastro(self):
        d = apoyo.escribir_corrida(extra={'prueba-escritura.txt': 'ok'})
        antes = set(os.listdir(d)) - {'prueba-escritura.txt'}
        self.assertEqual(correr('escritura', d)[0], 0)
        self.assertEqual(set(os.listdir(d)), antes)


class Candidatos(unittest.TestCase):
    def _repo(self, archivos):
        d = tempfile.mkdtemp(prefix='statfish-repo-')
        for nombre, texto in archivos.items():
            os.makedirs(os.path.dirname(os.path.join(d, nombre)), exist_ok=True)
            with open(os.path.join(d, nombre), 'w', encoding='utf-8') as f:
                f.write(texto)
        return d

    def _tipos(self, linea, ruta='a.js'):
        return CAN.tipos_de('/no-existe', ruta, linea)

    def test_tipos(self):
        for linea, tipo in (
                ('} catch {', 'captura'), ('if (!res.ok) return', 'error_http'), ('return json(datos, 429)', 'error_http'),
                ('if (!/^[a-z]+$/.test(nombre)) return false', 'validacion'), ('setTimeout(cerrar, 5000)', 'espera'),
                ("setError('No pudimos guardar')", 'aviso'), ('if (!negocio) return null', 'si_falta'),
                ('<a target="_blank" href={url}>', 'salida'), ("navigator.clipboard.writeText(x)", 'dependencia')):
            with self.subTest(linea):
                self.assertIn(tipo, self._tipos(linea))

    def test_lo_corriente_no_es_candidato(self):
        for linea in ('const total = 400', '// catch (e) {', 'return datos', 'const ok = true', "import { useState } from 'react'"):
            with self.subTest(linea):
                self.assertEqual(self._tipos(linea), [])

    def test_no_junta_cosas_distintas(self):
        g = CAN.de_archivo('/x', 'a.js', ['} catch {', '}', '', 'if (!a) return null', 'x()', 'if (!b) return null'])
        self.assertEqual([(x['a'], x['b']) for x in g], [(1, 1), (4, 6)])

    def test_tope_se_informa(self):
        repo = self._repo({'a.js': '\n\n'.join('try { x() } catch {}' for _ in range(6))})
        d = CAN.buscar(repo, INV.inventario(repo), tope=4)
        self.assertEqual((d['resumen']['candidatos'], d['resumen']['fuera_del_tope']), (4, 2))
        self.assertEqual(d['fuera_del_tope'], [{'lote': 'directo', 'archivo': 'a.js', 'candidatos': 2}])

    def test_flujo_sigue_los_imports(self):
        repo = self._repo({
            'src/paginas/Alta.jsx': "import { enviar } from '@/lib/enviar'\n",
            'src/lib/enviar.js': "import x from './red'\n\ntry { x() } catch {}\n",
            'src/lib/red.js': 'if (!res.ok) throw 1\n',
            'src/admin/Panel.jsx': 'try { y() } catch {}\n'})
        d = CAN.buscar(repo, INV.inventario(repo), flujo=['src/paginas/Alta.jsx'])
        self.assertEqual([c['cita'] for c in d['candidatos']], ['src/lib/enviar.js:3', 'src/lib/red.js:1'])
        self.assertEqual(d['resumen']['fuera_del_flujo'], 1)
        with self.assertRaises(ValueError):
            CAN.buscar(repo, INV.inventario(repo), flujo=['src/no-esta.js'])

    def test_flujo_sigue_lo_que_carga_una_pagina(self):
        repo = self._repo({
            'a.html': '<link rel="stylesheet" href="css/a.css"><script src="/js/a.js?v=2"></script>',
            'css/a.css': '@import "b.css";', 'css/b.css': '.menu { display: none; }', 'js/a.js': 'try { x() } catch {}',
            'js/otro.js': 'try { x() } catch {}'})
        d = CAN.buscar(repo, INV.inventario(repo), flujo=['a.html'])
        self.assertEqual([c['cita'] for c in d['candidatos']], ['css/b.css:1', 'js/a.js:1'])

    def test_flujo_sigue_los_tipos_en_swift(self):
        repo = self._repo({
            'App/Vista.swift': 'import SwiftUI\n\n// Más adelante: cobrar con ServicioPagos\nstruct Vista: View {\n'
                               '    let servicio = ServicioCitas()\n    var body: some View { Text("Agendar") }\n}\n',
            'App/ServicioCitas.swift': 'final class ServicioCitas {\n    func agendar() async {\n'
                                       '        do { try await red() } catch { }\n    }\n}\n',
            'App/ServicioPagos.swift': 'final class ServicioPagos {\n    func pagar() {\n'
                                       '        do { try cobrar() } catch { }\n    }\n}\n'})
        d = CAN.buscar(repo, INV.inventario(repo), flujo=['App/Vista.swift'])
        self.assertEqual([c['cita'] for c in d['candidatos']], ['App/ServicioCitas.swift:3'])
        self.assertEqual(d['resumen']['fuera_del_flujo'], 1)
        self.assertEqual(d['seguimiento'], {'imports': [], 'tipos': ['swift'], 'sin_seguir': []})
        self.assertIn('lenguajes seguidos: por tipos swift', CAN.resumen_texto(d))

    def test_los_tipos_se_siguen_hasta_saltos_pasos(self):
        cadena = 'ABCDEF'
        textos = {f'{x}.swift': f'struct Tipo{x} {{\n    let siguiente = Tipo{y}()\n}}\n' for x, y in zip(cadena, cadena[1:])}
        textos['F.swift'] = 'struct TipoF {}\n'
        self.assertEqual(sorted(CAN.del_flujo(textos, ['A.swift'])), ['A.swift', 'B.swift', 'C.swift', 'D.swift'])
        self.assertEqual(CAN.SALTOS, 3)

    def test_que_declara_cada_lenguaje(self):
        for ruta, declara, usa in (
                ('a/Uso.kt', 'data class Pedido(val id: String)\nfun crearPedido(): Pedido = Pedido("1")\n',
                 'val p = crearPedido()'),
                ('a/Uso.java', 'public final class Pedido {\n    public static class Linea {}\n}\n', 'new Pedido.Linea()'),
                ('a/Uso.cs', 'public sealed partial class Pedido { }\n', 'var p = new Pedido();'),
                ('a/uso.go', 'package a\n\ntype Pedido struct{}\n\nfunc NuevoPedido() Pedido { return Pedido{} }\n',
                 'p := NuevoPedido()'),
                ('a/Uso.swift', '@MainActor\npublic final class Pedido {}\nextension Pedido { }\n', 'let p = Pedido()')):
            with self.subTest(ruta):
                ext = os.path.splitext(ruta)[1]
                textos = {f'a/Declara{ext}': declara, ruta: usa, f'a/Otro{ext}': 'nada que ver'}
                self.assertEqual(CAN._usa(textos)[ruta], [f'a/Declara{ext}'])
                self.assertEqual(CAN._usa(textos)[f'a/Otro{ext}'], [])

    def test_extension_de_un_tipo_ajeno_no_arrastra_nada(self):
        textos = {'Estilo.swift': 'extension View {\n    func tarjeta() -> some View { self }\n}\n',
                  'Vista.swift': 'struct Vista: View { var body: some View { Text("x") } }\n'}
        self.assertEqual(CAN._usa(textos), {'Estilo.swift': [], 'Vista.swift': []})

    def test_flujo_suma_lo_que_envuelve_a_la_entrada(self):
        repo = self._repo({
            'src/main.jsx': "import App from './App.jsx'\n\nhydrateRoot(raiz, app)\n",
            'src/App.jsx': "import Alta from './paginas/Alta.jsx'\nimport Otra from './paginas/Otra.jsx'\n",
            'src/paginas/Alta.jsx': 'try { x() } catch {}\n',
            'src/paginas/Otra.jsx': 'try { y() } catch {}\n'})
        d = CAN.buscar(repo, INV.inventario(repo), flujo=['src/paginas/Alta.jsx'])
        self.assertEqual([(c['cita'], c['tipos']) for c in d['candidatos']],
                         [('src/main.jsx:3', ['sin_js']), ('src/paginas/Alta.jsx:1', ['captura'])])
        self.assertEqual(d['resumen']['fuera_del_flujo'], 1)        # la otra página del router no entra

    def test_envuelven_hasta_saltos_imports(self):
        importa = {'a': ['b'], 'b': ['c'], 'c': ['d'], 'd': ['e'], 'x': ['e']}
        self.assertEqual(CAN.envuelven(importa, {'e'}), {'x', 'd', 'c', 'b'})

    def test_un_archivo_sin_lote_va_al_que_lo_importa(self):
        textos = {'p/a.jsx': "import '../l/b'", 'l/b.js': "import './c'", 'l/c.js': '', 'l/suelto.js': ''}
        self.assertEqual(CAN.prestar(textos, {'p/a.jsx': 'L2'}), {'l/b.js': 'L2', 'l/c.js': 'L2'})

    def test_enlace_roto(self):
        repo = self._repo({'a.html': '<a href="b.html">\n\n<a href="c.html?x=1">\n\n<a href="https://otro.example/d.html">',
                           'c.html': ''})
        d = CAN.buscar(repo, INV.inventario(repo))
        self.assertEqual([c['cita'] for c in d['candidatos'] if 'enlace_roto' in c['tipos']], ['a.html:1'])

    def test_respuestas(self):
        lista = {'candidatos': [{'id': f'C{i}', 'cita': f'a.js:{i * 10}', 'tipos': ['captura'], 'lote': 'L1'}
                                for i in range(1, 5)]}
        lotes = [{'lote': 'L1', 'candidatos': [
            {'id': 'C1', 'respuesta': 'regla', 'motivo': 'se pierde el error'},
            {'id': 'C2', 'respuesta': 'regla', 'motivo': 'x'},
            {'id': 'C3', 'respuesta': 'sin_friccion', 'motivo': ''},
            {'id': 'C9', 'respuesta': 'sin_friccion', 'motivo': 'x'}]}]
        filas, sin, avisos = CAN.revisar_respuestas(lista, lotes, [{'evidencia': [{'cita': 'a.js:11'}]}])
        self.assertEqual([f['id'] for f in filas], ['C1', 'C2'])
        self.assertEqual([c['id'] for c in sin], ['C3', 'C4'])
        self.assertTrue(any('C2' in a and 'ninguna regla cita' in a for a in avisos))
        self.assertFalse(any(a.startswith('C1') for a in avisos))
        self.assertTrue(any('C9' in a for a in avisos))

    def test_orden_completa(self):
        repo = self._repo({'a.js': 'try { x() } catch {}\n'})
        d = os.path.join(repo, 'statfish', 'prueba')
        self.assertEqual(correr('contexto', repo, '--corrida', d, '--pregunta', '¿?')[0], 0)
        self.assertEqual(correr('candidatos', d)[0], 0)
        CR.escribir(os.path.join(d, 'descubrimientos', 'lotes', 'L1.json'), json.dumps({'lote': 'L1', 'leidos': ['a.js']}))
        texto = correr('descubrimientos', d)[1]
        self.assertIn('sin respuesta: C1 [directo] a.js:1', texto)

    def test_avisa_los_lotes_que_faltan(self):
        from statfish import descubrimientos as DES
        self.assertEqual(DES.lotes_sin_entregar({'lotes': [{'id': 'L1'}, {'id': 'L2'}]}, [{'lote': 'L2'}]), ['L1'])


class CandidatosEnElModelo(unittest.TestCase):
    RESPUESTAS = """
[[candidatos]]
id = "C1"
lugar = "a.js:3"
tipos = ["captura"]
respuesta = "regla"
motivo = "la misma fricción que R1"

[[candidatos]]
id = "C2"
lugar = "a.js:40"
tipos = ["aviso"]
respuesta = "regla"
motivo = "avisa y deja reintentar, pero se pierde un intento"

[[candidatos]]
id = "C3"
lugar = "a.js:60"
tipos = ["espera"]
respuesta = "sin_friccion"
motivo = "no cuesta nada"
"""

    def _errores(self, extra):
        corrida = M.Corrida(apoyo.escribir_corrida(extra={'descubrimientos/candidatos.toml': self.RESPUESTAS, **extra}))
        return [e for e in cli.validar(corrida, corrida.modelo(), n=200, sorteos=1)[0] if e.startswith('candidato')]

    def test_un_candidato_regla_que_nada_cita_no_pasa(self):
        errores = self._errores({})
        self.assertEqual(len(errores), 1)
        self.assertTrue(errores[0].startswith('candidato C2 (a.js:40): el explorador lo respondió «regla»'))

    def test_una_descartada_con_su_motivo_lo_cierra(self):
        recorrido = ('[[descartadas]]\nid = "N-REINTENTO"\ntexto = "El aviso deja reintentar"\n'
                     'por_que = "El reintento no pierde lo escrito"\n'
                     'evidencia = [{ cita = "a.js:41", extracto = "reintentar" }]\n')
        self.assertEqual(self._errores({'recorrido.toml': recorrido}), [])


class Comentarios(unittest.TestCase):
    def test_quita_los_comentarios_y_deja_el_codigo(self):
        for ruta, texto, queda, se_va in (
                ('a.swift', 'let a = 1 // nota\n/* uno\ndos */ let b = 2', ['let a = 1', 'let b = 2'], ['nota', 'uno', 'dos']),
                ('a.js', 'const u = "https://x.cl/a" // fin', ['"https://x.cl/a"'], ['fin']),
                ('a.js', 'const t = `línea\n// sigue en el string`', ['// sigue en el string'], []),
                ('a.html', '<!-- oculto -->\n<a href=https://x.cl>ir</a>', ['https://x.cl', 'ir'], ['oculto']),
                ('a.py', 's = "# no"  # sí\nx = """\n# dentro\n"""', ['"# no"', '# dentro'], ['sí']),
                ('a.sql', "ALTER TABLE m DROP NOT NULL; -- antes era obligatoria\nSELECT '--x'", ['DROP NOT NULL', "'--x'"],
                 ['antes']),
                ('a.yaml', 'url: http://x/#frag # nota', ['http://x/#frag'], ['nota']),
                ('a.txt', '// sin sintaxis conocida', ['// sin sintaxis conocida'], [])):
            with self.subTest(ruta=ruta, texto=texto):
                c = FU.sin_comentarios(texto, ruta)
                self.assertEqual((len(c), c.count('\n')), (len(texto), texto.count('\n')))
                for x in queda:
                    self.assertIn(x, c)
                for x in se_va:
                    self.assertNotIn(x, c)


class RepoRelacionado(unittest.TestCase):
    def setUp(self):
        base = tempfile.mkdtemp(prefix='statfish-dos-repos-')
        self.app, self.backend = os.path.join(base, 'app'), os.path.join(base, 'backend')
        for ruta, texto in (
                (os.path.join(self.app, 'Paso.swift'),
                 'struct Paso {\n    // El paso exige una invitación\n    let negocio: String // obligatorio\n}\n'),
                (os.path.join(self.backend, 'migraciones', '002_invitacion.sql'),
                 '-- La invitación deja de ser obligatoria\nALTER TABLE miembros ALTER COLUMN invitacion DROP NOT NULL;\n')):
            os.makedirs(os.path.dirname(ruta), exist_ok=True)
            with open(ruta, 'w', encoding='utf-8') as f:
                f.write(texto)
        self.d = os.path.join(self.app, 'statfish', 'prueba')

    def test_separar(self):
        repos = {'': '/app', 'backend': '/backend'}
        self.assertEqual(EV.separar('backend:db/x.sql:3', repos), ('backend', 'db/x.sql:3'))
        self.assertEqual(EV.separar('otro:db/x.sql:3', repos), ('', 'otro:db/x.sql:3'))
        self.assertEqual(EV.separar('db/x.sql:3', repos), ('', 'db/x.sql:3'))

    def test_un_nombre_repetido_no_sirve_de_prefijo(self):
        codigo, texto = correr('contexto', self.app, '--corrida', self.d, '--pregunta', '¿?',
                               '--repo-relacionado', self.backend, '--repo-relacionado', self.backend)
        self.assertEqual(codigo, 1)
        self.assertIn('único', texto)

    def test_una_friccion_citada_en_un_comentario_queda_marcada(self):
        codigo, texto = correr('contexto', self.app, '--corrida', self.d, '--pregunta', '¿?',
                               '--repo-relacionado', self.backend)
        self.assertEqual(codigo, 0, texto)
        self.assertIn('relacionado: backend', texto)
        ctx = M.Corrida(self.d).contexto()
        self.assertEqual([(r['nombre'], r['ruta']) for r in ctx['relacionados']], [('backend', '../../../backend')])
        # R1 se apoya solo en un comentario de la app. La migración del backend dice otra cosa.
        modelo = apoyo.JUGUETE.replace('evidencia = [{ cita = "a.js:2", extracto = "dos" }]',
                                       'evidencia = [{ cita = "Paso.swift:2", extracto = "El paso exige una invitación" }]')
        modelo = modelo.replace('soporte = [{ cita = "a.js:1", extracto = "uno" }]',
                                'soporte = [{ cita = "Paso.swift:3", extracto = "let negocio: String" }]')
        self.assertNotIn('a.js', modelo)
        recorrido = """
[[descartadas]]
id = "N-INVITACION"
texto = "El paso exige una invitación"
por_que = "El backend ya no la exige"
evidencia = [{ cita = "backend:migraciones/002_invitacion.sql:2", extracto = "ALTER COLUMN invitacion DROP NOT NULL" }]

[[citas]]
id = "codigo_y_comentario"
evidencia = [{ cita = "Paso.swift:3", extracto = "let negocio: String // obligatorio" }]

[[citas]]
id = "comentario_del_backend"
evidencia = [{ cita = "backend:migraciones/002_invitacion.sql:1", extracto = "deja de ser obligatoria" }]
"""
        for nombre, texto in (('modelo.toml', modelo), ('recorrido.toml', recorrido)):
            with open(os.path.join(self.d, nombre), 'w', encoding='utf-8') as f:
                f.write(texto)
        ev = EV.verificar(M.Corrida(self.d))
        cita = {c['cita']: c for c in ev['citas']}
        self.assertEqual({k: (c['estado'], c.get('comentario', False)) for k, c in cita.items()}, {
            'Paso.swift:2': ('vigente', True),
            'Paso.swift:3': ('vigente', False),
            'backend:migraciones/002_invitacion.sql:2': ('vigente', False),
            'backend:migraciones/002_invitacion.sql:1': ('vigente', True)})
        self.assertEqual(ev['solo_comentario'], 2)
        self.assertEqual([r['nombre'] for r in ev['relacionados']], ['backend'])
        codigo, texto = correr('evidencia', self.d)
        self.assertEqual(codigo, 0, texto)
        self.assertIn('⚠ Paso.swift:2', texto)
        self.assertIn('relacionado backend', texto)
        codigo, texto = correr('validar', self.d)
        self.assertEqual(codigo, 0, texto)
        self.assertIn('regla R1: es fricción y toda su evidencia es un comentario', texto)

    def test_sin_el_repo_relacionado_sus_citas_no_se_verifican(self):
        self.assertEqual(correr('contexto', self.app, '--corrida', self.d, '--pregunta', '¿?',
                                '--repo-relacionado', self.backend)[0], 0)
        with open(os.path.join(self.d, 'recorrido.toml'), 'w', encoding='utf-8') as f:
            f.write('[[citas]]\nid = "x"\nevidencia = [{ cita = "backend:migraciones/002_invitacion.sql:2", '
                    'extracto = "DROP NOT NULL" }]\n')
        shutil.rmtree(self.backend)
        c, = [c for c in EV.verificar(M.Corrida(self.d))['citas'] if c['cita'].startswith('backend:')]
        self.assertEqual((c['estado'], c['motivo']), ('no_verificable', 'no se encontró el repo relacionado «backend»'))


GUION = {'formato': 1, 'reglas': {'R1': {
    'ruta': '/contacto.html', 'pasos': [{'accion': 'llenar', 'selector': '#nombre', 'valor': 'Ana'},
                                        {'accion': 'click', 'selector': '#enviar'}],
    'exito': {'ver': '#gracias'}, 'condicion': {'tipo': 'entrada', 'valores': {'#nombre': "O'Ryan"}}}}}


def comprobacion(estado, guion=GUION, **extra):
    """Los dos archivos de comprobacion/, con la huella que calza."""
    texto = json.dumps(guion)
    return {'comprobacion/guion.json': texto, 'comprobacion/resultados.json': json.dumps({
        'formato': 1, 'guion': hashlib.sha256(texto.encode()).hexdigest(), 'veces': 3,
        'reglas': {'R1': {'estado': estado, 'condicion': 'entrada', 'normal_llega': 3, 'condicion_llega': 0,
                          'observado': 'no llega. Ve «Revisa tu nombre.»', **extra}}})}


class Comprobacion(unittest.TestCase):
    def test_no_ocurre_no_puede_restar_usuarios(self):
        codigo, texto = correr('validar', apoyo.escribir_corrida(extra=comprobacion('no_ocurre')))
        self.assertEqual(codigo, 1)
        self.assertIn('la comprobación dice que no ocurre, pero resta usuarios', texto)

    def test_comprobada_pasa(self):
        codigo, texto = correr('validar', apoyo.escribir_corrida(extra=comprobacion('comprobada')))
        self.assertEqual(codigo, 0, texto)

    def test_no_ocurre_vale_si_ya_no_resta(self):
        # La regla sigue citada, pero con probabilidad 0 de hacer perder a alguien.
        toml = apoyo.JUGUETE.replace('f = "p.falla_movil if movil and not p.arreglo else 0.0"', 'f = "0.0"')
        codigo, texto = correr('validar', apoyo.escribir_corrida(toml, comprobacion('no_ocurre')))
        self.assertEqual(codigo, 0, texto)

    def test_avisa_si_el_guion_cambio(self):
        archivos = comprobacion('comprobada')
        archivos['comprobacion/guion.json'] += '\n'
        self.assertIn('el guion cambió después de comprobar', correr('validar', apoyo.escribir_corrida(extra=archivos))[1])

    def test_avisa_las_fricciones_sin_comprobar(self):
        archivos = comprobacion('comprobada', {'formato': 1, 'reglas': {}})
        res = json.loads(archivos['comprobacion/resultados.json'])
        res['reglas'] = {}
        archivos['comprobacion/resultados.json'] = json.dumps(res)
        self.assertIn('regla R1: es fricción y no está comprobada', correr('validar', apoyo.escribir_corrida(extra=archivos))[1])

    def test_una_regla_que_no_existe_es_un_error(self):
        archivos = comprobacion('comprobada', {'formato': 1, 'reglas': {'R1': GUION['reglas']['R1'], 'R7': {}}})
        self.assertEqual(correr('validar', apoyo.escribir_corrida(extra=archivos))[0], 1)

    def test_informe_y_borrador_de_issue(self):
        hallazgo = '[[hallazgos]]\nid = "H1"\nregla = "R1"\nclase = "falla"\ntitulo = "T"\ncuerpo = "## Qué pasa\\nX"\n'
        d = apoyo.escribir_corrida(extra={**comprobacion('comprobada'), 'hallazgos.toml': hallazgo})
        codigo, texto = correr('correr', d, '--rapido')
        self.assertEqual(codigo, 0, texto)
        for nombre in ('informe.md', 'informe.html'):
            self.assertIn('¿Ocurre?', M.leer_texto(os.path.join(d, nombre)))
        issue = M.leer_texto(os.path.join(d, 'salida', 'issues', 'H1.md'))
        for trozo in ('## Clase\n\nFalla.', '## Cómo reproducirlo', "2. Escribe «O'Ryan» en `#nombre`.",
                      'con la condición, 0 de 3', '## Listo cuando', 'da `no_ocurre` para R1'):
            self.assertIn(trozo, issue)
        indice = json.loads(M.leer_texto(os.path.join(d, 'salida', 'issues', 'issues.json')))
        self.assertEqual(indice, [{'id': 'H1', 'titulo': 'T', 'archivo': 'salida/issues/H1.md', 'etiquetas': ['statfish', 'bug']}])
        self.assertEqual(correr('reproducir', d)[0], 0)

    def test_las_etiquetas_del_hallazgo_reemplazan_las_de_su_clase(self):
        hallazgo = ('[[hallazgos]]\nid = "H1"\nclase = "confuso"\netiquetas = ["accessibility", "ux"]\n'
                    'titulo = "T"\ncuerpo = "X"\n')
        d = apoyo.escribir_corrida(extra={'hallazgos.toml': hallazgo})
        self.assertEqual(correr('correr', d, '--rapido')[0], 0)
        indice = json.loads(M.leer_texto(os.path.join(d, 'salida', 'issues', 'issues.json')))
        self.assertEqual(indice[0]['etiquetas'], ['statfish', 'accessibility', 'ux'])

    def test_un_borrador_sin_etiquetas_no_se_escribe(self):
        d = apoyo.escribir_corrida(extra={'hallazgos.toml': '[[hallazgos]]\nid = "H1"\ntitulo = "T"\ncuerpo = "X"\n'})
        codigo, texto = correr('correr', d, '--rapido')
        self.assertEqual(codigo, 1)
        self.assertIn('hallazgo H1: su borrador de issue sale solo con la etiqueta statfish', texto)
        self.assertFalse(os.path.exists(os.path.join(d, 'salida', 'issues')))

    def test_statfish_va_siempre_y_una_sola_vez(self):
        hallazgo = ('[[hallazgos]]\nid = "H1"\nclase = "falla"\netiquetas = ["base-de-datos", "statfish"]\n'
                    'titulo = "T"\ncuerpo = "X"\n')
        d = apoyo.escribir_corrida(extra={'hallazgos.toml': hallazgo})
        self.assertEqual(correr('correr', d, '--rapido')[0], 0)
        indice = json.loads(M.leer_texto(os.path.join(d, 'salida', 'issues', 'issues.json')))
        self.assertEqual(indice[0]['etiquetas'], ['statfish', 'base-de-datos'])

    def test_solo_statfish_no_basta(self):
        d = apoyo.escribir_corrida(extra={'hallazgos.toml': '[[hallazgos]]\nid = "H1"\netiquetas = ["statfish"]\ncuerpo = "X"\n'})
        self.assertIn('sin la que dice qué es', correr('validar', d)[1])

    def test_etiquetas_mal_escritas(self):
        d = apoyo.escribir_corrida(extra={'hallazgos.toml': '[[hallazgos]]\nid = "H1"\nclase = "falla"\netiquetas = "bug"\n'})
        self.assertIn('`etiquetas` va como una lista de textos', correr('validar', d)[1])

    def test_lo_que_no_es_falla_no_deja_borrador(self):
        hallazgo = '[[hallazgos]]\nid = "H1"\nregla = "R1"\nclase = "no_es_falla"\ncuerpo = "X"\n'
        d = apoyo.escribir_corrida(extra={'hallazgos.toml': hallazgo})
        self.assertEqual(correr('correr', d, '--rapido')[0], 0)
        self.assertFalse(os.path.exists(os.path.join(d, 'salida', 'issues')))

    def test_clase_desconocida(self):
        d = apoyo.escribir_corrida(extra={'hallazgos.toml': '[[hallazgos]]\nid = "H1"\nclase = "grave"\n'})
        self.assertIn('clase «grave» no válida', correr('validar', d)[1])

    def test_sin_comprobacion_el_informe_no_cambia(self):
        d = apoyo.escribir_corrida()
        correr('correr', d, '--rapido')
        self.assertNotIn('¿Ocurre?', M.leer_texto(os.path.join(d, 'informe.md')))
        self.assertIsNone(COM.leer(M.Corrida(d)))


if __name__ == '__main__':
    unittest.main()
