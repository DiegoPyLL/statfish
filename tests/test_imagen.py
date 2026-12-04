"""Tests de las imágenes: el PNG que lee y escribe el motor (cada filtro y cada tipo de color), la huella que no
depende de zlib, el dibujo y la fuente, y la imagen de F16 de un render sintético, con captura y sin ella."""
import json
import math
import random
import struct
import unittest
import zlib

import apoyo  # noqa: F401  (pone el motor en el sys.path)
from statfish import imagen as IMG
from statfish import visual as VIS
from test_visual import ESCRITORIO, MOVIL, P50


def _trozo(tipo, datos):
    return struct.pack('>I', len(datos)) + tipo + datos + struct.pack('>I', zlib.crc32(tipo + datos) & 0xffffffff)


def _paeth(a, b, c):
    p = a + b - c
    pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
    if pa <= pb and pa <= pc:
        return a
    return b if pb <= pc else c


def _png_a_mano(ancho, alto, filas, tipo, filtros, paleta=None, trns=None):
    """Un PNG escrito byte a byte, con el filtro filtros[y % len(filtros)] en la fila y: la referencia para leer."""
    bpp = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}[tipo]
    crudo = bytearray()
    previa = bytes(ancho * bpp)
    for y, fila in enumerate(filas):
        f = filtros[y % len(filtros)]
        crudo.append(f)
        for i, x in enumerate(fila):
            a = fila[i - bpp] if i >= bpp else 0
            b = previa[i]
            c = previa[i - bpp] if i >= bpp else 0
            crudo.append((x - (0, a, b, (a + b) // 2, _paeth(a, b, c))[f]) & 255)
        previa = fila
    datos = IMG.FIRMA + _trozo(b'IHDR', struct.pack('>IIBBBBB', ancho, alto, 8, tipo, 0, 0, 0))
    if paleta:
        datos += _trozo(b'PLTE', paleta)
    if trns:
        datos += _trozo(b'tRNS', trns)
    z = zlib.compress(bytes(crudo))
    # Dos IDAT: el lector tiene que juntarlos.
    return datos + _trozo(b'IDAT', z[:len(z) // 2]) + _trozo(b'IDAT', z[len(z) // 2:]) + _trozo(b'IEND', b'')


def _azar(n, semilla):
    rng = random.Random(semilla)
    return bytes(rng.randrange(256) for _ in range(n))


class LeerYEscribir(unittest.TestCase):
    def test_cada_filtro(self):
        # Bytes al azar: cualquier acarreo mal llevado entre bytes vecinos (SWAR) se nota.
        for ancho in (1, 37, 300):
            filas = [_azar(3 * ancho, 1000 * ancho + y) for y in range(10)]
            img = IMG.leer_png(_png_a_mano(ancho, 10, filas, 2, [0, 1, 2, 3, 4]))
            self.assertEqual((img.ancho, img.alto), (ancho, 10))
            self.assertEqual([bytes(f) for f in img.filas], filas, ancho)

    def test_alfa_sobre_blanco(self):
        filas = [bytes([10, 20, 30, 255] * 5), bytes([200, 100, 0, 0] * 5), bytes([255, 0, 0, 128] * 5)]
        img = IMG.leer_png(_png_a_mano(5, 3, filas, 6, [4, 1, 2]))
        self.assertEqual(bytes(img.filas[0][:3]), bytes([10, 20, 30]))       # opaca: tal cual
        self.assertEqual(bytes(img.filas[1][:3]), bytes([255, 255, 255]))    # transparente: blanco
        self.assertEqual(bytes(img.filas[2][:3]), bytes([255, 127, 127]))    # a medias: (c·a + 255·(255 − a)) / 255

    def test_gris_y_paleta(self):
        gris = IMG.leer_png(_png_a_mano(2, 1, [bytes([0, 200])], 0, [1]))
        self.assertEqual(bytes(gris.filas[0]), bytes([0, 0, 0, 200, 200, 200]))
        gris_alfa = IMG.leer_png(_png_a_mano(2, 1, [bytes([0, 255, 0, 0])], 4, [3]))
        self.assertEqual(bytes(gris_alfa.filas[0]), bytes([0, 0, 0, 255, 255, 255]))
        # Paleta con tRNS: el 0 es rojo opaco y el 1, transparente (blanco).
        con = IMG.leer_png(_png_a_mano(3, 1, [bytes([0, 1, 1])], 3, [0], paleta=bytes([255, 0, 0, 0, 0, 255]),
                                       trns=bytes([255, 0])))
        self.assertEqual(bytes(con.filas[0]), bytes([255, 0, 0, 255, 255, 255, 255, 255, 255]))

    def test_ida_y_vuelta(self):
        img = IMG.Imagen(53, 17)
        for y, f in enumerate(img.filas):
            f[:] = _azar(len(f), 100 + y)
        self.assertEqual(IMG.leer_png(IMG.png(img)).filas, img.filas)

    def test_la_huella_no_depende_de_la_compresion(self):
        img = IMG.Imagen(40, 30)
        img.rect(5, 5, 20, 20, (232, 89, 12))
        datos = IMG.png(img)
        ihdr, comprimido, _, _ = IMG._cabecera(datos)
        # El mismo PNG con otra compresión (bloques sin comprimir): otros bytes, los mismos píxeles.
        otro = (IMG.FIRMA + _trozo(b'IHDR', struct.pack('>IIBBBBB', *ihdr))
                + _trozo(b'IDAT', zlib.compress(zlib.decompress(comprimido), 0)) + _trozo(b'IEND', b''))
        self.assertNotEqual(datos, otro)
        self.assertEqual(IMG.huella_png(datos), IMG.huella_png(otro))
        img.rect(0, 0, 1, 1, (0, 0, 0))
        self.assertNotEqual(IMG.huella_png(IMG.png(img)), IMG.huella_png(datos))

    def test_lo_que_no_se_lee(self):
        with self.assertRaises(ValueError):
            IMG.leer_png(b'png')
        dieciseis = (IMG.FIRMA + _trozo(b'IHDR', struct.pack('>IIBBBBB', 1, 1, 16, 2, 0, 0, 0))
                     + _trozo(b'IDAT', zlib.compress(bytes(7))) + _trozo(b'IEND', b''))
        with self.assertRaises(ValueError):
            IMG.leer_png(dieciseis)


class Dibujo(unittest.TestCase):
    def test_mezclar(self):
        img = IMG.Imagen(4, 2)
        img.mezclar(1, 0, 3, 1, (232, 89, 12), 0.5)
        self.assertEqual(bytes(img.filas[0][3:6]), bytes([244, 172, 134]))   # round(255 · 0,5 + c · 0,5)
        self.assertEqual(bytes(img.filas[0][:3]), bytes([255, 255, 255]))
        self.assertEqual(bytes(img.filas[1]), bytes([255] * 12))

    def test_rectangulos_recortados(self):
        img = IMG.Imagen(3, 3)
        img.rect(-5, -5, 2, 2, (0, 0, 0))
        img.marco(0, 0, 3, 3, (1, 1, 1))
        self.assertEqual(bytes(img.filas[1][3:6]), bytes([0, 0, 0]))
        self.assertEqual(bytes(img.filas[2][6:9]), bytes([1, 1, 1]))

    def test_fuente_y_texto(self):
        for ch, filas in IMG.GLIFOS.items():
            self.assertEqual(len(filas), IMG.ALTO_GLIFO, ch)
            self.assertTrue(all(c0 + n <= IMG.ANCHO_GLIFO for f in filas for c0, n in f), ch)
        img = IMG.Imagen(80, 30)
        x = img.texto(2, 2, 'P(e) 42 %', (17, 17, 17), escala=1)
        self.assertEqual(x, 2 + 9 * IMG.AVANCE)
        self.assertGreater(sum(f.count(17) for f in img.filas), 0)
        self.assertEqual(IMG._tramos('Á'), IMG._tramos('A'))                    # mayúscula con tilde: sin tilde
        self.assertEqual(IMG._tramos('☃'), IMG._tramos('?'))                    # lo que no está: «?»
        self.assertEqual(IMG.ancho_texto('abc', 2), 3 * IMG.AVANCE * 2 - 2)
        self.assertEqual(IMG.envolver('uno dos tres', 5 * IMG.AVANCE * 2 - 2, 2), ['uno', 'dos', 'tres'])
        self.assertEqual(IMG.envolver('abcdefgh', 3 * IMG.AVANCE, 1), ['abc', 'def', 'gh'])


class ImagenDeF16(unittest.TestCase):
    def _datos(self, render, ventana):
        datos = {'pantalla': 'portada', 'ventana_id': ventana,
                 'parametros': dict(zip(VIS.PARAMETROS.values(), P50))}
        datos.update(VIS.mapa(render, P50))
        return datos

    def setUp(self):
        self.render = json.loads(MOVIL)
        self.datos = self._datos(self.render, '360x800')
        self.pagina = IMG.Imagen(360, 2000, (250, 248, 244))

    def test_con_captura(self):
        datos = VIS.imagen(self.render, self.datos, self.pagina)
        self.assertEqual(datos, VIS.imagen(self.render, self.datos, self.pagina))      # determinista
        img = IMG.leer_png(datos)
        self.assertEqual(img.ancho, 360)
        cab = img.alto - 2000            # sin pie: el elemento oculto no es del guion
        self.assertGreater(cab, 100)
        # El centro del botón básico (x 180, y 324) queda teñido de naranja.
        r, g, b = img.filas[cab + 324][3 * 180:3 * 180 + 3]
        self.assertTrue(r > g > b and b < 200, (r, g, b))
        # Lejos de todo elemento y de las líneas de scroll, la captura sigue igual.
        self.assertEqual(bytes(img.filas[cab + 1800][30:33]), bytes([250, 248, 244]))
        # La línea del pliegue (y 800) atraviesa la página.
        self.assertEqual(bytes(img.filas[cab + 800][0:3]), bytes(VIS.TINTA))

    def test_sin_captura_va_un_esquema_y_el_aviso(self):
        img = IMG.leer_png(VIS.imagen(self.render, self.datos, None, 'sin captura: prueba'))
        con = IMG.leer_png(VIS.imagen(self.render, self.datos, self.pagina))
        self.assertGreater(img.alto, con.alto)                     # el aviso va en un pie
        cab = con.alto - 2000
        self.assertEqual(bytes(img.filas[cab + 1800][30:33]), bytes(VIS.PAPEL))

    def test_lo_que_no_compite_va_al_pie(self):
        tapado = json.loads(ESCRITORIO)                            # el premium está tapado
        libre = json.loads(ESCRITORIO)
        libre['elementos'][2]['tapado'] = False
        alto = [IMG.leer_png(VIS.imagen(r, self._datos(r, '1366x768'))).alto for r in (tapado, libre)]
        self.assertGreater(alto[0], alto[1])

    def test_una_variante_dice_su_css(self):
        variante = dict(self.render, estilo='.boton.secundario { background: #1d2433; color: #fff; }')
        alto = [IMG.leer_png(VIS.imagen(r, self.datos, self.pagina)).alto for r in (variante, self.render)]
        self.assertGreater(alto[0], alto[1])


class EnlacePartido(unittest.TestCase):
    """Un enlace que se parte en dos líneas: su caja envolvente incluye el texto de al lado."""

    def setUp(self):
        self.render = json.loads(MOVIL)
        self.render['elementos'][1].update(caja=[16, 300, 328, 44],
                                           fragmentos=[[200, 300, 144, 20], [16, 324, 100, 20]])

    def test_el_area_es_la_de_las_lineas(self):
        a = VIS.atenciones(self.render, *P50[:3])
        # sqrt(área / (W·H)) con el área de las dos líneas; contraste 12 (factor 1); arriba del pliegue; centro x = 180.
        esperado = math.sqrt((144 * 20 + 100 * 20) / (360 * 800)) * (1 - 0.2 * 180 / 360)
        self.assertAlmostEqual(a[1], esperado, places=12)

    def test_el_mapa_reparte_solo_en_las_lineas(self):
        mapa = VIS.mapa(self.render, P50)
        celdas, cols = dict(mapa['celdas']), mapa['columnas']
        # Entre las dos líneas (x 128 a 192, y 320 a 352) no hay masa: ahí está el texto de al lado.
        self.assertFalse([k for k in (f * cols + c for f in (20, 21) for c in range(8, 12)) if k in celdas])
        self.assertAlmostEqual(sum(celdas.values()), 1.0, places=4)
        el = next(e for e in mapa['elementos'] if e['id'] == 'basico')
        self.assertEqual(el['fragmentos'], [[200, 300, 144, 20], [16, 324, 100, 20]])
        self.assertEqual(VIS.cajas(el), el['fragmentos'])


if __name__ == '__main__':
    unittest.main()
