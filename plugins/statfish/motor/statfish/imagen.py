"""Imágenes PNG con la biblioteca estándar: leer una captura, dibujar encima y escribir el resultado.

Sirve para las imágenes de F16 (ver visual.py): la captura del render con la atención encima, los elementos del guion
con su P(encuentra) y una línea por cada pantalla de scroll.

- **Lee** PNG de 8 bits por canal y sin entrelazado: escala de grises, RGB o paleta, con alfa o sin él (el alfa se
  compone sobre blanco). Las filas con filtro None, Sub o Up se desfiltran con enteros grandes, todos los bytes de la
  fila a la vez (SWAR). Average y Paeth van byte a byte. Chromium usa sobre todo Up, así que una captura de página
  completa se lee en menos de un segundo.
- **Escribe** PNG RGB de 8 bits, con el filtro Up en cada fila salvo la primera.
- **Dibuja** rectángulos, mezclas con alfa, marcos, líneas punteadas y texto con una fuente de mapa de bits de 5 × 9.

Los bytes comprimidos dependen de la versión de zlib (Python 3.14 en Windows trae zlib-ng); los píxeles no. Por eso
el manifiesto guarda, de cada PNG que escribe el motor, `huella_png`: el sha256 de la cabecera y de las filas sin
comprimir.
"""
import hashlib
import struct
import unicodedata
import zlib

from .idiomas import T

FIRMA = b'\x89PNG\r\n\x1a\n'
_CANALES = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}       # tipo de color → bytes por pixel (8 bits por canal)


class Imagen:
    """RGB de 8 bits: `filas` es una lista de bytearray de 3 · ancho bytes, de arriba hacia abajo."""

    __slots__ = ('ancho', 'alto', 'filas')

    def __init__(self, ancho, alto, fondo=(255, 255, 255)):
        self.ancho, self.alto = int(ancho), int(alto)
        fila = bytes(fondo) * self.ancho
        self.filas = [bytearray(fila) for _ in range(self.alto)]

    # ----------------------------------------------------------------------------------------
    # Dibujo: coordenadas en px, el rectángulo va de (x0, y0) a (x1, y1) sin incluir el borde final
    # ----------------------------------------------------------------------------------------
    def _recortar(self, x0, y0, x1, y1):
        return (max(0, int(x0)), max(0, int(y0)), min(self.ancho, int(x1)), min(self.alto, int(y1)))

    def pegar(self, otra, x, y):
        """Copia `otra` con su esquina en (x, y), recortada a esta imagen."""
        for j, fila in enumerate(otra.filas):
            yy = y + j
            if 0 <= yy < self.alto:
                x0, x1 = max(0, x), min(self.ancho, x + otra.ancho)
                if x0 < x1:
                    self.filas[yy][3 * x0:3 * x1] = fila[3 * (x0 - x):3 * (x1 - x)]

    def rect(self, x0, y0, x1, y1, color):
        x0, y0, x1, y1 = self._recortar(x0, y0, x1, y1)
        if x0 >= x1:
            return
        trozo = bytes(color) * (x1 - x0)
        for y in range(y0, y1):
            self.filas[y][3 * x0:3 * x1] = trozo

    def mezclar(self, x0, y0, x1, y1, color, alfa):
        """Pinta `color` con opacidad `alfa` (de 0 a 1) sobre lo que hay: c · alfa + fondo · (1 − alfa)."""
        x0, y0, x1, y1 = self._recortar(x0, y0, x1, y1)
        if x0 >= x1 or alfa <= 0:
            return
        tablas = _tablas_mezcla(tuple(color), round(alfa, 4))
        for y in range(y0, y1):
            fila = self.filas[y]
            for c in range(3):
                fila[3 * x0 + c:3 * x1:3] = fila[3 * x0 + c:3 * x1:3].translate(tablas[c])

    def marco(self, x0, y0, x1, y1, color, grosor=1):
        """El borde de un rectángulo, `grosor` px hacia adentro."""
        g = grosor
        self.rect(x0, y0, x1, y0 + g, color)
        self.rect(x0, y1 - g, x1, y1, color)
        self.rect(x0, y0 + g, x0 + g, y1 - g, color)
        self.rect(x1 - g, y0 + g, x1, y1 - g, color)

    def punteada(self, x0, x1, y, grosor, trazo, hueco, color, color_hueco=None):
        """Una línea horizontal punteada de `grosor` px de alto."""
        x = x0
        while x < x1:
            self.rect(x, y, min(x1, x + trazo), y + grosor, color)
            if color_hueco is not None:
                self.rect(x + trazo, y, min(x1, x + trazo + hueco), y + grosor, color_hueco)
            x += trazo + hueco

    def texto(self, x, y, cadena, color, escala=2, negrita=False):
        """Escribe `cadena` con su esquina de arriba a la izquierda en (x, y). Devuelve el x final."""
        for ch in cadena:
            for fila, tramos in enumerate(_tramos(ch)):
                yy = y + fila * escala
                for c0, largo in tramos:
                    xx = x + c0 * escala
                    self.rect(xx, yy, xx + largo * escala + (1 if negrita else 0), yy + escala, color)
            x += AVANCE * escala
        return x


# --------------------------------------------------------------------------------------------
# Mezcla con alfa: una tabla de 256 bytes por canal, para bytes.translate
# --------------------------------------------------------------------------------------------
_TABLAS = {}


def _tablas_mezcla(color, alfa):
    clave = (color, alfa)
    t = _TABLAS.get(clave)
    if t is None:
        t = _TABLAS[clave] = tuple(bytes(min(255, max(0, round(v * (1 - alfa) + c * alfa))) for v in range(256))
                                   for c in color)
    return t


# --------------------------------------------------------------------------------------------
# SWAR: suma y resta byte a byte, módulo 256, sobre enteros grandes (cada byte de la fila es un carril)
# --------------------------------------------------------------------------------------------
_MASCARAS = {}


def _mascaras(n):
    m = _MASCARAS.get(n)
    if m is None:
        m = _MASCARAS[n] = (int.from_bytes(b'\x7f' * n, 'little'), int.from_bytes(b'\x80' * n, 'little'))
    return m


def _sumar(a, b, bajos, altos):
    """(a + b) mod 256 en cada byte: los 7 bits de abajo se suman sin pasar al byte vecino y el de arriba es un xor."""
    return ((a & bajos) + (b & bajos)) ^ ((a ^ b) & altos)


def _restar(a, b, bajos, altos):
    """(a − b) mod 256 en cada byte: con el bit de arriba prendido en a, ningún byte le pide prestado al vecino."""
    return ((a | altos) - (b & bajos)) ^ (((a ^ b) & altos) ^ altos)


def _desfiltrar_sub(linea, bpp, bajos, altos):
    """Sub: cada byte suma el de bpp bytes antes ya reconstruido. Es una suma prefija, en log₂(n/bpp) pasos."""
    n = len(linea)
    x = int.from_bytes(linea, 'little')
    tope = (1 << (8 * n)) - 1
    s = bpp
    while s < n:
        x = _sumar(x, (x << (8 * s)) & tope, bajos, altos)
        s <<= 1
    return x.to_bytes(n, 'little')


def _desfiltrar_average(linea, previa, bpp):
    out = bytearray(linea)
    for i in range(len(out)):
        a = out[i - bpp] if i >= bpp else 0
        out[i] = (out[i] + ((a + previa[i]) >> 1)) & 255
    return bytes(out)


def _desfiltrar_paeth(linea, previa, bpp):
    out = bytearray(linea)
    for i in range(bpp):
        out[i] = (out[i] + previa[i]) & 255
    for i in range(bpp, len(out)):
        a = out[i - bpp]
        b = previa[i]
        c = previa[i - bpp]
        pa = b - c
        pb = a - c
        pc = pa + pb
        if pa < 0:
            pa = -pa
        if pb < 0:
            pb = -pb
        if pc < 0:
            pc = -pc
        if pa <= pb and pa <= pc:
            out[i] = (out[i] + a) & 255
        elif pb <= pc:
            out[i] = (out[i] + b) & 255
        else:
            out[i] = (out[i] + c) & 255
    return bytes(out)


# --------------------------------------------------------------------------------------------
# Leer
# --------------------------------------------------------------------------------------------
def _trozos(datos):
    if datos[:8] != FIRMA:
        raise ValueError(T('no es un PNG'))
    i = 8
    while i + 8 <= len(datos):
        n, tipo = struct.unpack('>I4s', datos[i:i + 8])
        yield tipo, datos[i + 8:i + 8 + n]
        i += 12 + n
        if tipo == b'IEND':
            return


def _cabecera(datos):
    ihdr, idat, paleta, trns = None, [], None, None
    for tipo, d in _trozos(datos):
        if tipo == b'IHDR':
            ihdr = struct.unpack('>IIBBBBB', d)
        elif tipo == b'PLTE':
            paleta = d
        elif tipo == b'tRNS':
            trns = d
        elif tipo == b'IDAT':
            idat.append(d)
    if ihdr is None:
        raise ValueError(T('el PNG no tiene IHDR'))
    return ihdr, b''.join(idat), paleta, trns


def leer_png(datos):
    """Los bytes de un PNG → Imagen RGB."""
    (ancho, alto, prof, tipo, _, _, entrelazado), comprimido, paleta, trns = _cabecera(datos)
    if prof != 8 or entrelazado != 0 or tipo not in _CANALES:
        raise ValueError(T('PNG no soportado: {0} bits por canal, tipo de color {1}, entrelazado {2}', prof, tipo, entrelazado))
    if tipo == 3 and not paleta:
        raise ValueError(T('PNG con paleta pero sin PLTE'))
    bpp = _CANALES[tipo]
    n = ancho * bpp
    crudo = zlib.decompress(comprimido)
    if len(crudo) < alto * (n + 1):
        raise ValueError(T('el PNG está truncado'))
    bajos, altos = _mascaras(n)
    img = Imagen(0, 0)
    img.ancho, img.alto = ancho, alto
    previa = bytes(n)
    convertir = _convertidor(tipo, ancho, paleta, trns)
    for y in range(alto):
        k = y * (n + 1)
        f = crudo[k]
        linea = crudo[k + 1:k + 1 + n]
        if f == 0:
            fila = linea
        elif f == 1:
            fila = _desfiltrar_sub(linea, bpp, bajos, altos)
        elif f == 2:
            fila = _sumar(int.from_bytes(linea, 'little'), int.from_bytes(previa, 'little'), bajos,
                          altos).to_bytes(n, 'little')
        elif f == 3:
            fila = _desfiltrar_average(linea, previa, bpp)
        elif f == 4:
            fila = _desfiltrar_paeth(linea, previa, bpp)
        else:
            raise ValueError(T('filtro {0} desconocido en la fila {1}', f, y))
        img.filas.append(convertir(fila))
        previa = fila
    return img


def _sobre_blanco(color, alfa):
    return (color * alfa + 255 * (255 - alfa) + 127) // 255


def _convertidor(tipo, ancho, paleta, trns):
    """Una función fila → bytearray RGB, según el tipo de color."""
    if tipo == 2:
        return bytearray

    if tipo == 0:
        def gris(fila):
            out = bytearray(3 * ancho)
            out[0::3] = out[1::3] = out[2::3] = fila
            return out
        return gris

    if tipo == 3:
        alfas = (trns or b'') + b'\xff' * 256
        colores = [tuple(paleta[3 * i:3 * i + 3]) if 3 * i + 3 <= len(paleta) else (0, 0, 0) for i in range(256)]
        tablas = [bytes(_sobre_blanco(colores[i][c], alfas[i]) for i in range(256)) for c in range(3)]

        def con_paleta(fila):
            out = bytearray(3 * ancho)
            for c in range(3):
                out[c::3] = fila.translate(tablas[c])
            return out
        return con_paleta

    paso = 4 if tipo == 6 else 2

    def con_alfa(fila):
        out = bytearray(3 * ancho)
        alfa = fila[paso - 1::paso]
        if paso == 4:
            canales = (fila[0::4], fila[1::4], fila[2::4])
        else:
            canales = (fila[0::2],) * 3
        if alfa.count(255) == ancho:            # opaca: basta con sacar el alfa
            for c in range(3):
                out[c::3] = canales[c]
            return out
        for c in range(3):
            out[c::3] = bytes(_sobre_blanco(v, a) for v, a in zip(canales[c], alfa))
        return out
    return con_alfa


# --------------------------------------------------------------------------------------------
# Escribir
# --------------------------------------------------------------------------------------------
def _trozo(tipo, datos):
    return struct.pack('>I', len(datos)) + tipo + datos + struct.pack('>I', zlib.crc32(tipo + datos) & 0xffffffff)


def _crudo(img):
    """Las filas filtradas, listas para comprimir: None en la primera y Up en las demás."""
    n = 3 * img.ancho
    bajos, altos = _mascaras(n)
    partes = []
    previa = None
    for fila in img.filas:
        x = int.from_bytes(fila, 'little')
        if previa is None:
            partes.append(b'\x00' + bytes(fila))
        else:
            partes.append(b'\x02' + _restar(x, previa, bajos, altos).to_bytes(n, 'little'))
        previa = x
    return b''.join(partes)


def png(img, nivel=9):
    """La Imagen como bytes de un PNG RGB de 8 bits."""
    cab = struct.pack('>IIBBBBB', img.ancho, img.alto, 8, 2, 0, 0, 0)
    return FIRMA + _trozo(b'IHDR', cab) + _trozo(b'IDAT', zlib.compress(_crudo(img), nivel)) + _trozo(b'IEND', b'')


def huella_png(datos):
    """sha256 de la cabecera y de las filas sin comprimir: no depende de la versión de zlib que comprimió."""
    ihdr, comprimido, paleta, _ = _cabecera(datos)
    h = hashlib.sha256()
    h.update(struct.pack('>IIBBBBB', *ihdr))
    if paleta:
        h.update(paleta)
    h.update(zlib.decompress(comprimido))
    return h.hexdigest()


# --------------------------------------------------------------------------------------------
# Fuente de mapa de bits: 5 columnas × 9 filas (7 para las mayúsculas y 2 para lo que baja de la línea)
# --------------------------------------------------------------------------------------------
ANCHO_GLIFO, ALTO_GLIFO = 5, 9
AVANCE = ANCHO_GLIFO + 1          # una columna de aire entre letras
INTERLINEA = ALTO_GLIFO + 2

_FUENTE = r"""
0 .###. #...# #..## #.#.# ##..# #...# .###.
1 ..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.
2 .###. #...# ....# ...#. ..#.. .#... #####
3 ##### ...#. ..#.. ...#. ....# #...# .###.
4 ...#. ..##. .#.#. #..#. ##### ...#. ...#.
5 ##### #.... ####. ....# ....# #...# .###.
6 ..##. .#... #.... ####. #...# #...# .###.
7 ##### ....# ...#. ..#.. .#... .#... .#...
8 .###. #...# #...# .###. #...# #...# .###.
9 .###. #...# #...# .#### ....# ...#. .##..
A .###. #...# #...# ##### #...# #...# #...#
B ####. #...# #...# ####. #...# #...# ####.
C .###. #...# #.... #.... #.... #...# .###.
D ###.. #..#. #...# #...# #...# #..#. ###..
E ##### #.... #.... ####. #.... #.... #####
F ##### #.... #.... ####. #.... #.... #....
G .###. #...# #.... #.### #...# #...# .####
H #...# #...# #...# ##### #...# #...# #...#
I .###. ..#.. ..#.. ..#.. ..#.. ..#.. .###.
J ..### ...#. ...#. ...#. ...#. #..#. .##..
K #...# #..#. #.#.. ##... #.#.. #..#. #...#
L #.... #.... #.... #.... #.... #.... #####
M #...# ##.## #.#.# #.#.# #...# #...# #...#
N #...# #...# ##..# #.#.# #..## #...# #...#
O .###. #...# #...# #...# #...# #...# .###.
P ####. #...# #...# ####. #.... #.... #....
Q .###. #...# #...# #...# #.#.# #..#. .##.#
R ####. #...# #...# ####. #.#.. #..#. #...#
S .#### #.... #.... .###. ....# ....# ####.
T ##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..
U #...# #...# #...# #...# #...# #...# .###.
V #...# #...# #...# #...# #...# .#.#. ..#..
W #...# #...# #...# #.#.# #.#.# #.#.# .#.#.
X #...# #...# .#.#. ..#.. .#.#. #...# #...#
Y #...# #...# .#.#. ..#.. ..#.. ..#.. ..#..
Z ##### ....# ...#. ..#.. .#... #.... #####
a ..... ..... .###. ....# .#### #...# .####
b #.... #.... #.##. ##..# #...# #...# ####.
c ..... ..... .###. #.... #.... #...# .###.
d ....# ....# .##.# #..## #...# #...# .####
e ..... ..... .###. #...# ##### #.... .###.
f ..##. .#..# .#... ###.. .#... .#... .#...
g ..... ..... .#### #...# #...# #...# .#### ....# .###.
h #.... #.... #.##. ##..# #...# #...# #...#
i ..#.. ..... .##.. ..#.. ..#.. ..#.. .###.
j ...#. ..... ..##. ...#. ...#. ...#. ...#. #..#. .##..
k #.... #.... #..#. #.#.. ##... #.#.. #..#.
l .##.. ..#.. ..#.. ..#.. ..#.. ..#.. .###.
m ..... ..... ##.#. #.#.# #.#.# #.#.# #.#.#
n ..... ..... #.##. ##..# #...# #...# #...#
o ..... ..... .###. #...# #...# #...# .###.
p ..... ..... ####. #...# #...# #...# ####. #.... #....
q ..... ..... .#### #...# #...# #...# .#### ....# ....#
r ..... ..... #.##. ##..# #.... #.... #....
s ..... ..... .###. #.... .###. ....# ####.
t .#... .#... ###.. .#... .#... .#..# ..##.
u ..... ..... #...# #...# #...# #..## .##.#
v ..... ..... #...# #...# #...# .#.#. ..#..
w ..... ..... #...# #...# #.#.# #.#.# .#.#.
x ..... ..... #...# .#.#. ..#.. .#.#. #...#
y ..... ..... #...# #...# #...# #...# .#### ....# .###.
z ..... ..... ##### ...#. ..#.. .#... #####
á ...#. ..#.. .###. ....# .#### #...# .####
é ...#. ..#.. .###. #...# ##### #.... .###.
í ...#. ..#.. .##.. ..#.. ..#.. ..#.. .###.
ó ...#. ..#.. .###. #...# #...# #...# .###.
ú ...#. ..#.. #...# #...# #...# #..## .##.#
ñ .##.# #..#. #.##. ##..# #...# #...# #...#
ü .#.#. ..... #...# #...# #...# #..## .##.#
β .###. #...# #..#. ####. #...# #...# ####. #.... #....
γ ..... ..... #...# .#.#. .#.#. ..#.. .#.#. .#.#. ..#..
ρ ..... ..... ..##. .#..# .#..# .#..# .###. .#... #....
. ..... ..... ..... ..... ..... .##.. .##..
, ..... ..... ..... ..... ..... .##.. .##.. ..#.. .#...
: ..... .##.. .##.. ..... .##.. .##.. .....
; ..... .##.. .##.. ..... .##.. .##.. ..#.. .#...
% ##... ##..# ...#. ..#.. .#... #..## ...##
( ...#. ..#.. .#... .#... .#... ..#.. ...#.
) .#... ..#.. ...#. ...#. ...#. ..#.. .#...
[ .###. .#... .#... .#... .#... .#... .###.
] .###. ...#. ...#. ...#. ...#. ...#. .###.
- ..... ..... ..... .###. ..... ..... .....
_ ..... ..... ..... ..... ..... ..... ..... #####
/ ....# ...#. ...#. ..#.. .#... .#... #....
\ #.... .#... .#... ..#.. ...#. ...#. ....#
+ ..... ..#.. ..#.. ##### ..#.. ..#.. .....
= ..... ..... ##### ..... ##### ..... .....
< ...#. ..#.. .#... #.... .#... ..#.. ...#.
> .#... ..#.. ...#. ....# ...#. ..#.. .#...
≥ #.... .##.. ...## .##.. #.... ..... #####
≤ ....# ..##. ##... ..##. ....# ..... #####
· ..... ..... ..... ..#.. ..... ..... .....
× ..... ..... #...# .#.#. ..#.. .#.#. #...#
→ ..... ..#.. ...#. ##### ...#. ..#.. .....
– ..... ..... ..... ##### ..... ..... .....
— ..... ..... ..... ##### ..... ..... .....
' ..#.. ..#.. .#... ..... ..... ..... .....
" .#.#. .#.#. ..... ..... ..... ..... .....
! ..#.. ..#.. ..#.. ..#.. ..#.. ..... ..#..
? .###. #...# ....# ...#. ..#.. ..... ..#..
¿ ..#.. ..... ..#.. .#... #.... #...# .###.
¡ ..#.. ..... ..#.. ..#.. ..#.. ..#.. ..#..
# .#.#. .#.#. ##### .#.#. ##### .#.#. .#.#.
| ..#.. ..#.. ..#.. ..#.. ..#.. ..#.. ..#.. ..#.. ..#..
* ..... ..#.. #.#.# .###. #.#.# ..#.. .....
& .##.. #..#. #.#.. .#... #.#.# #..#. .##.#
~ ..... ..... .##.# #..#. ..... ..... .....
@ .###. #...# #.### #.#.# #.### #.... .###.
$ ..#.. .#### #.#.. .###. ..#.# ####. ..#..
{ ...## ..#.. ..#.. .#... ..#.. ..#.. ...##
} ##... ..#.. ..#.. ...#. ..#.. ..#.. ##...
^ ..#.. .#.#. #...# ..... ..... ..... .....
` .#... ..#.. ..... ..... ..... ..... .....
"""
_ESPACIOS = {' ', '\u00a0', '\u202f', '\u2009', '\t'}   # espacio, sin corte, angosto, fino, tab


def _leer_fuente(texto):
    glifos = {}
    for linea in texto.strip('\n').split('\n'):
        partes = linea.split()
        ch, filas = partes[0], partes[1:]
        filas += ['.' * ANCHO_GLIFO] * (ALTO_GLIFO - len(filas))
        if len(ch) != 1 or len(filas) != ALTO_GLIFO or any(len(f) != ANCHO_GLIFO or set(f) - {'#', '.'} for f in filas):
            raise ValueError(f'glifo mal formado: {linea!r}')
        tramos = []
        for f in filas:
            t = []
            c = 0
            while c < ANCHO_GLIFO:
                if f[c] == '#':
                    c0 = c
                    while c < ANCHO_GLIFO and f[c] == '#':
                        c += 1
                    t.append((c0, c - c0))
                else:
                    c += 1
            tramos.append(tuple(t))
        glifos[ch] = tuple(tramos)
    return glifos


GLIFOS = _leer_fuente(_FUENTE)
_VACIO = ((),) * ALTO_GLIFO


def _tramos(ch):
    if ch in _ESPACIOS:
        return _VACIO
    # Una letra sin su forma propia (Á, ç, ä) va sin el signo, y la ß, como la β que sí está.
    g = GLIFOS.get(ch) or GLIFOS.get('β' if ch == 'ß' else unicodedata.normalize('NFD', ch)[0])
    return g if g is not None else GLIFOS['?']


def ancho_texto(cadena, escala=2):
    """El ancho en px de `cadena` (sin la columna de aire de la última letra)."""
    return max(0, len(cadena) * AVANCE * escala - escala)


def envolver(cadena, ancho, escala=2):
    """Parte `cadena` en líneas que caben en `ancho` px, por palabras (una palabra muy larga se corta)."""
    por_linea = max(1, (ancho + escala) // (AVANCE * escala))
    lineas, actual = [], ''
    for palabra in cadena.split(' '):
        while len(palabra) > por_linea:
            if actual:
                lineas.append(actual)
                actual = ''
            lineas.append(palabra[:por_linea])
            palabra = palabra[por_linea:]
        prueba = f'{actual} {palabra}' if actual else palabra
        if len(prueba) <= por_linea:
            actual = prueba
        else:
            lineas.append(actual)
            actual = palabra
    if actual or not lineas:
        lineas.append(actual)
    return lineas
