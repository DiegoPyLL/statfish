"""En qué idioma le escribe statfish a la gente: el informe, los borradores de issue y los mensajes de la terminal.

La frase en español es la clave: `T('{0} citas distintas', n)` busca su traducción en datos/idiomas/<código>.json y
pone los valores en `{0}`, `{1}`… En español no hay catálogo, así que la salida es la frase tal cual: traducir no puede
cambiar un informe ya hecho. Una frase sin traducción también sale en español.

No se traduce lo que es contrato: las órdenes, las opciones, los nombres de archivo, las claves de los TOML y los JSON
y las columnas de los CSV. Los textos del modelo (reglas, perfiles, métricas) los escribe el agente, ya en el idioma de
la corrida.

El idioma se activa una vez por orden, con `usar`. Una corrida guarda el suyo en contexto.toml (`[corrida] idioma`), y
una sin esa clave es en español.
"""
import contextlib
import json
import os

ORIGINAL = 'es'
IDIOMAS = ('es', 'en', 'pt', 'fr', 'de', 'zh', 'ja')
CARPETA = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'datos', 'idiomas')

# Cómo lo dice un navegador o un lector de pantalla (<html lang>).
LANG = {'pt': 'pt-BR', 'zh': 'zh-Hans'}
# Cómo se escribe un número: (separador de miles, decimal, lo que va antes de %).
_NUMEROS = {'es': ('.', ',', ' '), 'pt': ('.', ',', ''), 'fr': ('\u202f', ',', '\u00a0'), 'de': ('.', ',', '\u00a0')}
_INGLES = (',', '.', '')

# Lo que el motor guarda como dato en sus JSON y traduce solo al mostrarlo, con T. El dato no cambia con el idioma.
VALORES = (
    'sí', 'no', 'en parte', 'representativo', 'cobertura', 'cobertura de arcos', 'vigente', 'desplazada', 'vencida',
    'sin_extracto', 'no_verificable', 'sin_fecha', 'no está', 'no se ve', 'tapado', 'única', 'directo', 'lotes', 'chico',
    'mediano', 'grande', 'configuracion', 'codigo', 'datos', 'contenido', 'otro', 'estilo', 'componente', 'plantilla',
    'pagina', 'idéntico', 'distinto', 'nueva', 'desaparece', 'imposible', 'improbable', 'presente', 'ausente',
    'no verificable', 'sin revisar', 'posible arreglo, verificar')

_activo = ORIGINAL
_catalogos = {ORIGINAL: {}}


def catalogo(codigo):
    if codigo not in _catalogos:
        with open(os.path.join(CARPETA, f'{codigo}.json'), encoding='utf-8') as f:
            _catalogos[codigo] = json.load(f)
    return _catalogos[codigo]


def actual():
    return _activo


@contextlib.contextmanager
def usar(codigo):
    """Todo lo que se escriba adentro sale en ese idioma."""
    global _activo
    anterior, _activo = _activo, codigo
    try:
        yield
    finally:
        _activo = anterior


def T(frase, *valores):
    """La frase en el idioma activo, con sus valores. Sin valores no se tocan las llaves que traiga."""
    texto = catalogo(_activo).get(frase, frase)
    return texto.format(*valores) if valores else texto


def N(frase):
    """Marca una frase que se guarda en una tabla y se traduce al mostrarla, con T. Aquí no hace nada."""
    return frase


def numeros():
    return _NUMEROS.get(_activo, _INGLES)


def en_frase(titulo):
    """Un título puesto en medio de una frase: en minúsculas, salvo en alemán, que las usa en cada sustantivo."""
    return titulo if _activo == 'de' else titulo.lower()


def de_corrida(contexto):
    """El idioma de una corrida, por su contexto.toml."""
    codigo = contexto.get('corrida', {}).get('idioma', ORIGINAL)
    return codigo if codigo in IDIOMAS else ORIGINAL


def del_sistema(entorno=os.environ):
    """El idioma de lo que no pertenece a una corrida, como la ayuda: STATFISH_IDIOMA o el del sistema.

    Quien tiene su sistema en un idioma que no está lo lee en inglés; sin idioma declarado, en español.
    """
    elegido = entorno.get('STATFISH_IDIOMA') or entorno.get('LC_ALL') or entorno.get('LC_MESSAGES') or entorno.get('LANG') or ''
    codigo = elegido[:2].lower()
    if codigo in IDIOMAS:
        return codigo
    return ORIGINAL if elegido.split('.')[0] in ('', 'C', 'POSIX') else 'en'
