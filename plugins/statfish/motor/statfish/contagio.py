"""Opinión y contagio: cuánto afecta cada usuario a otros según cómo le fue (F19) y qué cambia ronda a ronda (F20).

Sin `[contagio]` cada usuario recorre el producto solo. Con la sección, su desenlace le deja una opinión (`favorable`,
`adversa` o ninguna, según `[contagio.opinion]`). Con ella puede contarle a otros, y quien llega después trae una
**opinión previa** que la cadena lee como `opinion_previa` (`ninguna`, `favorable` o `adversa`).

Es una cascada independiente (Kempe, Kleinberg y Tardos, 2003) entre cohortes: quien opina tiene una sola oportunidad
de convencer a cada persona que alcanza. La influencia (cuánto cuenta y a cuántos) y la susceptibilidad (cuánto le cree
quien escucha) van por separado, como en Aral y Walker (2012), y la homofilia es explícita para no confundir parecido
con contagio (Aral, Muchnik y Sundararajan, 2009). Lo bueno y lo malo llevan parámetros propios: el motor no supone
que una mala experiencia pese más.

Para cada usuario i y cada opinión o:

    P_i(o)    suma de sus desenlaces exactos (F7) con esa opinión
    tasa_i(o) = comparte_i(o) · alcance_i(o) · convence_i(o)
    h_i       homofilia: la parte de quienes escucha que es de su grupo g(i); el resto, de toda la población
    s_j(o)    la susceptibilidad de quien escucha

F19, P(i afecta a alguien) = Σ_o P_i(o) · comparte_i(o) · (1 − exp(−alcance_i(o) · convence_i(o) · s̄_i(o))),
    con s̄_i(o) = h_i · media de s(o) en g(i) + (1 − h_i) · media de s(o) en la población. Es exacta: si los contactos
    son de Poisson, los que se convencen también lo son.

F20, de una ronda a la siguiente. Cada ronda llega una cohorte con la misma composición que la población. Para quien
llega, j, en el grupo g:

    λ_j(o) = s_j(o) · ( Σ_{i∈g} h_i P_i(o) tasa_i(o) / N_g  +  Σ_i (1 − h_i) P_i(o) tasa_i(o) / N )
    Λ_j    = λ_j(favorable) + λ_j(adversa)
    P(opinión previa = ninguna) = e^(−Λ_j);  P(= o) = (1 − e^(−Λ_j)) · λ_j(o) / Λ_j    (pesa el primer mensaje)

y sus desenlaces en esa ronda son la mezcla de los exactos con cada opinión previa. La ronda 0 es el modelo sin
contagio. F20 es de campo medio: exacta cuando la población es grande. Cada corrida la compara con una simulación de
agentes (semilla s + 9) que hace lo mismo persona por persona.

El LLM no decide opiniones: sus agentes tienden al consenso (Chuang et al., 2024). Todo sale de expresiones con
parámetros que tienen rango, así que entra en la incertidumbre y en Morris.
"""
import math

from . import expresiones as ex
from . import personas as PER
from .idiomas import N, T

VARIABLE = 'opinion_previa'
OPINIONES = ('favorable', 'adversa')
PREVIAS = ('ninguna',) + OPINIONES
CLAVES = {'texto', 'comparte', 'alcance', 'convence', 'susceptible', 'homofilia', 'grupo', 'rondas', 'opinion',
          'sensibilidad', 'agentes', 'repeticiones'}
POR_OPINION = ('comparte', 'alcance', 'convence', 'susceptible')     # pueden leer `opinion`
EN_0_1 = ('comparte', 'convence', 'susceptible', 'homofilia')
TEXTOS = {
    'comparte': N('la probabilidad de contar su experiencia'),
    'alcance': N('a cuántas personas llega, en promedio'),
    'convence': N('la probabilidad de que quien escucha le crea'),
    'susceptible': N('cuánto le cree quien escucha, de 0 a 1'),
    'homofilia': N('la parte de quienes escuchan que es de su mismo grupo'),
}
POR_DEFECTO = {'susceptible': '1', 'homofilia': '0', 'rondas': 5, 'agentes': 2000, 'repeticiones': 40}
LIMITE_Z = 3.0


# --------------------------------------------------------------------------------------------
# Lectura y revisión de [contagio]
# --------------------------------------------------------------------------------------------
def leer(reg, m, t):
    """Lee [contagio] y agrega la variable `opinion_previa`, que solo la cadena puede leer."""
    from . import modelo as M
    m.contagio = None
    if t is None:
        return
    if not reg.claves('[contagio]', t, 'contagio'):
        return
    c = {'texto': t.get('texto', '')}
    nombres = set(m.var) | {VARIABLE}
    for k in POR_OPINION + ('homofilia',):
        if k not in t and k not in POR_DEFECTO:
            reg.error('[contagio]', T('falta {0}: {1}', k, T(TEXTOS[k])))
            c[k] = None
            continue
        a = M._expr(reg, f'[contagio] {k}', t.get(k, POR_DEFECTO.get(k)))
        c[k] = a
        if a is not None:
            _revisar_expr(reg, m, f'[contagio] {k}', a, nombres, k in POR_OPINION)
    c['grupo'] = None
    if 'grupo' in t:
        c['grupo'] = M._expr(reg, '[contagio] grupo', t['grupo'])
        if c['grupo'] is not None:
            _revisar_expr(reg, m, '[contagio] grupo', c['grupo'], nombres, False)
    for k, minimo, maximo in (('rondas', 1, 50), ('agentes', 50, 100_000), ('repeticiones', 2, 1000)):
        x = t.get(k, POR_DEFECTO[k])
        if not isinstance(x, int) or isinstance(x, bool) or not minimo <= x <= maximo:
            reg.error('[contagio]', T('{0} es un entero entre {1} y {2}', k, minimo, maximo))
            x = POR_DEFECTO[k]
        c[k] = x
    c['opinion'] = {}
    op = t.get('opinion')
    if not isinstance(op, dict) or not op:
        reg.error('[contagio.opinion]', T('es una tabla { desenlace = "favorable" | "adversa" }: con qué opinión deja '
                                          'a cada uno su desenlace. Los que no estén no opinan'))
    else:
        for d, o in op.items():
            if d not in m.cadena['desenlaces']:
                reg.falta('[contagio.opinion]', T('«{0}» no está en [cadena.desenlaces]', d))
            if o not in OPINIONES:
                reg.error('[contagio.opinion]', T('{0}: «{1}» no vale (favorable o adversa)', d, o))
                continue
            c['opinion'][d] = o
    c['sensibilidad'] = None
    if 'sensibilidad' in t:
        c['sensibilidad'] = list(t['sensibilidad'])
        for k in c['sensibilidad']:
            if k not in m.param:
                reg.falta('[contagio] sensibilidad', T('«{0}» no es un parámetro', k))
            elif m.param[k].interruptor or m.param[k].p10 == m.param[k].p90:
                reg.error('[contagio] sensibilidad', T('«{0}» no tiene rango (p10 = p90 o es interruptor)', k))
    if VARIABLE in m.var:
        reg.error(T('variable {0}', VARIABLE), T('con [contagio] la agrega el motor: no la declares'))
        return
    if m.personas and m.personas['dims'].get('genero'):
        g = m.personas['dims']['genero']
        if any(c[k] is not None and g in c[k].nombres for k in POR_OPINION + ('homofilia', 'grupo')):
            reg.aviso('[contagio]', T('lee «{0}», el género: hazlo solo con un efecto declarado con fuente', g))
    m.var[VARIABLE] = _variable(M)
    m.variables.append(m.var[VARIABLE])
    m.contagio = c


def _revisar_expr(reg, m, donde, a, nombres, con_opinion):
    for n in sorted(a.nombres - nombres - ({'opinion'} if con_opinion else set())):
        if n == 'opinion':
            reg.error(donde, T('«opinion» solo vale en comparte, alcance, convence y susceptible'))
        else:
            reg.falta(donde, T('usa «{0}», que no es una variable', n))
    if VARIABLE in a.nombres:
        reg.error(donde, T('{0} es lo que trae quien llega, no lo que cuenta: aquí usa «opinion»', VARIABLE))
    for pid in sorted(a.parametros):
        if pid not in m.param:
            reg.falta(donde, T('p.{0} no está en [[parametros]]', pid))
    for did, val in sorted(a.distribuciones):
        if did not in m.dist:
            reg.falta(donde, T('d.{0} no está en [[distribuciones]]', did))


def _variable(M):
    v = M.Variable()
    v.id = VARIABLE
    v.texto = T('La opinión con que llega, por lo que le contaron (la agrega [contagio])')
    v.valores = list(PREVIAS)
    v.soporte = []
    v.relato = False
    v.uniforme = None
    v.aleatoria = False
    k = M.CasoVariable()
    k.si = ex.analizar('True')
    k.tipo = 'valor'
    k.valor = ex.analizar("'ninguna'")
    k.prob = k.dist = k.dist_inline = k.inclinacion = k.transformar = None
    v.casos = [k]
    return v


def revisar_uso(reg, m):
    """`opinion_previa` cambia ronda a ronda: solo la cadena la puede leer. Anota si la lee (`lee`)."""
    if not m.contagio:
        return
    fuera = [(f'perfil {p["id"]}', p['si']) for p in m.perfiles]
    fuera += [(f'factor {f["id"]}', f['expr']) for f in m.factores]
    fuera += [('restricciones', r['expr']) for r in m.restricciones]
    fuera += [(f'coherencia {c["id"]}', a) for c in m.coherencia for a in (c['expr'], c['dado'])]
    fuera += [('fidelidad', a) for f in m.fidelidad for a in (f['expr'], f['dado'])]
    fuera += [(f'superficie {s["id"]}', s['usuario']) for s in m.superficies]
    fuera += [('[nombres]', c['si']) for c in (m.nombres or {}).get('casos', [])]
    for donde, a in fuera:
        if a is not None and VARIABLE in a.nombres:
            reg.error(donde, T('{0} solo la lee la cadena: cambia de una ronda a otra', VARIABLE))
    lee = False
    for e in m.estados.values():
        exprs = [a for _, a in e.locales]
        for c in e.casos:
            exprs += [c.si] + [a for _, a in c.locales]
            for r in c.ramas:
                exprs += [r.si, r.prob] + [a for _, a in r.con]
                if r.regla and VARIABLE in r.regla[1]:
                    lee = True
        lee = lee or any(a is not None and VARIABLE in a.nombres for a in exprs)
    m.contagio['lee'] = lee
    if not lee:
        reg.aviso('[contagio]', T('la cadena no lee {0}: las opiniones se cuentan, pero no cambian lo que hace nadie',
                                  VARIABLE))


def parametros_sensibilidad(m):
    """Los supuestos del contagio que entran en su Morris: los declarados o, si no, los que usan sus expresiones."""
    c = m.contagio
    if c['sensibilidad'] is not None:
        return list(c['sensibilidad'])
    usados = set()
    for k in POR_OPINION + ('homofilia', 'grupo'):
        if c.get(k) is not None:
            usados |= c[k].parametros
    return [x.id for x in m.parametros if x.id in usados and not x.interruptor and x.p10 != x.p90]


# --------------------------------------------------------------------------------------------
# Cálculo
# --------------------------------------------------------------------------------------------
class Usuario:
    """Lo que el contagio necesita de un usuario, con cada opinión previa."""

    __slots__ = ('grupo', 'perfil', 'h', 'c', 'a', 'v', 's', 'tasa', 'acum', 'op', 'cats', 'reglas')


class Contagio:
    """[contagio] compilado, sobre la red y la cadena de un modelo."""

    def __init__(self, m, red, cad):
        c = m.contagio
        self.m, self.red, self.cad = m, red, cad
        self.f = {k: ex.compilar(c[k].texto, locales=('opinion',)) for k in POR_OPINION}
        self.f_h = ex.compilar(c['homofilia'].texto)
        self.f_g = ex.compilar(c['grupo'].texto) if c['grupo'] is not None else None
        self.desenlaces = list(m.cadena['desenlaces'])
        self.signo = [OPINIONES.index(c['opinion'][d]) if d in c['opinion'] else -1 for d in self.desenlaces]
        self.adversos = {d for d, o in c['opinion'].items() if o == 'adversa'}
        self.lee = c['lee']
        self.rondas = c['rondas']

    def valores(self, u, theta):
        """(comparte, alcance, convence, susceptibilidad) de cada opinión, la homofilia y el grupo de un usuario."""
        P, D = theta.P, theta.D
        por = [[float(self.f[k](u, P, D, {'opinion': o})) for k in POR_OPINION] for o in OPINIONES]
        h = float(self.f_h(u, P, D, None))
        g = str(self.f_g(u, P, D, None)) if self.f_g else str(self.red.perfil(u))
        return por, h, g

    def usuario(self, u, theta, clas=None, reglas=False):
        x = Usuario()
        por, x.h, x.grupo = self.valores(u, theta)
        x.perfil = self.red.perfil(u)
        x.c, x.a, x.v, x.s = (tuple(por[o][k] for o in range(2)) for k in range(4))
        x.tasa = tuple(x.c[o] * x.a[o] * x.v[o] for o in range(2))
        x.acum, x.op, x.cats, x.reglas = [], [], [] if clas else None, None
        for p in (PREVIAS if self.lee else PREVIAS[:1]):
            acum, por_regla = self.cad.evaluar({**u, VARIABLE: p}, theta)
            vec = [acum.get(d, 0.0) for d in self.desenlaces]
            x.acum.append(vec)
            x.op.append(tuple(sum(q for q, sg in zip(vec, self.signo) if sg == o) for o in range(2)))
            if clas:
                cat = clas.categorias({**u, VARIABLE: p}, acum)
                x.cats.append([cat[k] for k in PER.CATEGORIAS])
            if reglas and p == 'ninguna':
                x.reglas = {}
                for (r, d), q in por_regla.items():
                    if d in self.adversos:
                        x.reglas[r] = x.reglas.get(r, 0.0) + q
        if not self.lee:
            x.acum, x.op = x.acum * 3, x.op * 3
            if clas:
                x.cats = x.cats * 3
        return x

    def preparar(self, US, theta, clas=None, reglas=False):
        return [self.usuario(self.red.muestrear(U, theta)[0], theta, clas, reglas) for U in US]

    def correr(self, datos, rondas=None):
        """F20: cada ronda, los desenlaces, las opiniones y las categorías de la cohorte que llega."""
        R = self.rondas if rondas is None else rondas
        N = len(datos)
        n_g = {}
        for x in datos:
            n_g[x.grupo] = n_g.get(x.grupo, 0) + 1
        nd = len(self.desenlaces)
        previa = [(1.0, 0.0, 0.0)] * N
        salida = []
        for t in range(R + 1):
            des = [0.0] * nd
            cats = [0.0] * len(PER.CATEGORIAS)
            mezcla = [0.0, 0.0, 0.0]
            opina = [0.0, 0.0]
            sale_g = {g: [0.0, 0.0] for g in n_g}
            sale = [0.0, 0.0]
            for w, x in zip(previa, datos):
                for k in range(3):
                    if w[k]:
                        mezcla[k] += w[k]
                        vec = x.acum[k]
                        for i in range(nd):
                            des[i] += w[k] * vec[i]
                        if x.cats is not None:
                            for i, q in enumerate(x.cats[k]):
                                cats[i] += w[k] * q
                for o in range(2):
                    p = w[0] * x.op[0][o] + w[1] * x.op[1][o] + w[2] * x.op[2][o]
                    opina[o] += p
                    r = p * x.tasa[o]
                    sale_g[x.grupo][o] += x.h * r
                    sale[o] += (1 - x.h) * r
            fila = {'ronda': t,
                    'previa': {p: mezcla[k] / N for k, p in enumerate(PREVIAS)},
                    'opinion': {o: opina[i] / N for i, o in enumerate(OPINIONES)},
                    'desenlaces': {d: des[i] / N for i, d in enumerate(self.desenlaces)}}
            if datos and datos[0].cats is not None:
                fila['objetivos'] = {k: cats[i] / N for i, k in enumerate(PER.CATEGORIAS)}
            salida.append(fila)
            if t == R:
                break
            nueva = []
            for x in datos:
                lam = [x.s[o] * (sale_g[x.grupo][o] / n_g[x.grupo] + sale[o] / N) for o in range(2)]
                L = lam[0] + lam[1]
                if L <= 0:
                    nueva.append((1.0, 0.0, 0.0))
                else:
                    q = -math.expm1(-L)
                    nueva.append((1.0 - q, q * lam[0] / L, q * lam[1] / L))
            previa = nueva
        return salida, previa

    def medias(self, datos):
        """La susceptibilidad media de quienes escuchan, en toda la población y en cada grupo."""
        tot, por = [0.0, 0.0], {}
        for x in datos:
            g = por.setdefault(x.grupo, [0, 0.0, 0.0])
            g[0] += 1
            for o in range(2):
                tot[o] += x.s[o]
                g[1 + o] += x.s[o]
        n = len(datos)
        return {'total': tuple(q / n for q in tot), 'grupos': {k: (v[1] / v[0], v[2] / v[0]) for k, v in por.items()}}

    def oyente(self, x, medias):
        """s̄_i(o): la susceptibilidad media de quienes escucha i."""
        g = medias['grupos'].get(x.grupo, medias['total'])
        return tuple(x.h * g[o] + (1 - x.h) * medias['total'][o] for o in range(2))

    def afecta(self, x, medias):
        """F19 con la opinión que le dejó el modelo de hoy: P(afecta a alguien) y a cuántos convence de cada opinión."""
        sb = self.oyente(x, medias)
        p = sum(x.op[0][o] * x.c[o] * -math.expm1(-x.a[o] * x.v[o] * sb[o]) for o in range(2))
        return p, tuple(x.op[0][o] * x.tasa[o] * sb[o] for o in range(2))


# --------------------------------------------------------------------------------------------
# Comprobación: la misma cascada, persona por persona
# --------------------------------------------------------------------------------------------
def poisson(rng, lam):
    """Un sorteo de Poisson exacto: Knuth por partes de a lo más 30, para que e^(−λ) no se vaya a cero."""
    n = 0
    while lam > 0:
        trozo = min(lam, 30.0)
        lam -= trozo
        limite, prod = math.exp(-trozo), rng.random()
        while prod > limite:
            n += 1
            prod *= rng.random()
    return n


def simular(datos, rondas, repeticiones, rng):
    """La cascada con agentes: cada persona sortea su desenlace, si lo cuenta, a cuántos y a quién convence.

    Cada ronda es una cohorte nueva con las mismas personas tipo. Devuelve, por ronda (desde la 1), las fracciones de
    la cohorte que llegó con opinión favorable y adversa en cada repetición.
    """
    N = len(datos)
    grupos = {}
    for j, x in enumerate(datos):
        grupos.setdefault(x.grupo, []).append(j)
    salida = [[[], []] for _ in range(rondas)]
    for _ in range(repeticiones):
        previa = [0] * N
        for t in range(rondas):
            cuenta = [[0, 0] for _ in range(N)]
            for i, x in enumerate(datos):
                pf, pa = x.op[previa[i]]
                u = rng.random()
                o = 0 if u < pf else 1 if u < pf + pa else None
                if o is None or rng.random() >= x.c[o]:
                    continue
                propio = grupos[x.grupo]
                for _ in range(poisson(rng, x.a[o])):
                    j = propio[rng.randrange(len(propio))] if rng.random() < x.h else rng.randrange(N)
                    if rng.random() < x.v[o] * datos[j].s[o]:
                        cuenta[j][o] += 1
            previa = []
            for f, a in cuenta:
                previa.append(0 if f + a == 0 else (1 if rng.random() * (f + a) < f else 2))
            for o in range(2):
                salida[t][o].append(sum(1 for p in previa if p == o + 1) / N)
    return salida


def comprobar(ct, datos, rondas, repeticiones, rng):
    """Compara F20 con `simular` sobre las mismas personas. Una diferencia de más de 3 errores estándar delata un error
    en la fórmula o en el código, no en los supuestos."""
    formula, _ = ct.correr(datos, rondas)
    sim = simular(datos, rondas, repeticiones, rng)
    filas = []
    for t in range(rondas):
        for o, nombre in enumerate(OPINIONES):
            xs = sim[t][o]
            media = sum(xs) / len(xs)
            ee = math.sqrt(sum((v - media) ** 2 for v in xs) / (len(xs) - 1) / len(xs))
            f = formula[t + 1]['previa'][nombre]
            # Sin variación entre repeticiones, una diferencia no tiene escala: z queda vacío y no pasa.
            z = (media - f) / ee if ee > 0 else (0.0 if abs(media - f) < 1e-12 else None)
            filas.append({'ronda': t + 1, 'opinion': nombre, 'formula': f, 'agentes': media, 'ee': ee, 'z': z})
    zs = [abs(x['z']) for x in filas if x['z'] is not None]
    peor = max(zs, default=0.0)
    return {'personas': len(datos), 'repeticiones': repeticiones, 'max_z': peor,
            'dentro': len(zs) == len(filas) and peor <= LIMITE_Z, 'filas': filas}
