"""statfish: el motor determinista de Statfish (sin LLM y sin red).

    statfish contexto <repo> --slug <slug> --pregunta "…" [--pais CL] [--publico "…"] [--repo-relacionado <ruta> …]
    statfish inventario <repo> [--corrida <corrida>] [--presupuesto N] [--max-lotes N] [--json]
    statfish escritura <corrida>
    statfish candidatos <corrida> [--flujo <archivo> …] [--tope N]
    statfish descubrimientos <corrida>
    statfish revision <corrida> muestra|consenso [--raros N] [--minimo N]
    statfish patrones <corrida> [--buscar] [--json]
    statfish anclas [--pais CL] [--corrida <corrida> [--copiar]] [--hoy AAAA-MM-DD]
    statfish evidencia <corrida> [--repo <ruta>]
    statfish validar <corrida> [--parcial]
    statfish elicitar combinar <corrida> [--toml]
    statfish correr <corrida> [--semilla N] [--rapido] [--repo <ruta>]
    statfish reproducir <corrida> [--repo <ruta>]
    statfish comparar <a> <b> [--json]
    statfish calibrar <corrida> --conteos conteos.toml
"""
import argparse
import datetime
import json
import math
import os
import random
import re
import shutil
import sys
import tempfile

from . import cadena as C
from . import calibracion as CAL
from . import candidatos as CAN
from . import comprobacion as COM
from . import contagio as CT
from . import contexto as CTX
from . import corrida as CR
from . import descubrimientos as DES
from . import evidencia as EV
from . import incertidumbre as I
from . import informe as INF
from . import informe_html as HTML
from . import inventario as INV
from . import modelo as M
from . import muestreo as MU
from . import personas as PER
from . import red as R
from . import revision as REV
from . import tablas as TAB
from . import util
from . import visual as VIS

PLANTILLAS = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'plantillas')


def _err(msg):
    print(f'statfish: {msg}', file=sys.stderr)


def _cargar(corrida, parcial=False):
    try:
        return corrida.modelo(parcial=parcial)
    except M.ErrorModelo as e:
        _err('el modelo tiene errores:')
        for x in e.errores:
            print(f'  ✗ {x}', file=sys.stderr)
        sys.exit(1)


def _hoy(texto):
    return datetime.date.fromisoformat(texto) if texto else datetime.date.today()


# --------------------------------------------------------------------------------------------
# contexto
# --------------------------------------------------------------------------------------------
def cmd_contexto(a):
    repo = os.path.abspath(a.repo)
    if not os.path.isdir(repo):
        _err(f'no existe el repo {repo}')
        return 1
    fecha = _hoy(a.fecha)
    if a.corrida:
        destino = os.path.abspath(a.corrida)
    else:
        if not a.slug:
            _err('indica --slug (la carpeta será statfish/<fecha>-<slug> dentro del repo) o --corrida')
            return 1
        destino = os.path.join(repo, 'statfish', f'{fecha.isoformat()}-{a.slug}')
    relacionados = []
    for r in a.repo_relacionado or []:
        ruta = os.path.abspath(r)
        nombre = os.path.basename(ruta)
        if not os.path.isdir(ruta):
            _err(f'no existe el repo relacionado {ruta}')
            return 1
        if ruta == repo:
            _err(f'--repo-relacionado: {ruta} es el mismo repo que se analiza')
            return 1
        if not re.fullmatch(r'[\w.-]+', nombre) or nombre in {n for n, _ in relacionados}:
            _err(f'--repo-relacionado: el nombre de la carpeta, «{nombre}», es el prefijo de sus citas y debe ser '
                 'único y sin «:» ni espacios')
            return 1
        relacionados.append((nombre, ruta))
    os.makedirs(destino, exist_ok=True)
    ctx = CTX.armar_contexto(repo, destino, a.pregunta, a.pais, a.publico or '', fecha, relacionados)
    CR.escribir(os.path.join(destino, 'contexto.toml'),
                util.a_toml(ctx, 'Contexto de la corrida: lo escribe `statfish contexto` (determinista).'))
    copiadas = []
    for nombre in ('modelo.toml', 'hallazgos.toml', 'lectura.md', 'recorrido.toml'):
        origen = os.path.join(PLANTILLAS, nombre)
        if os.path.exists(origen) and not os.path.exists(os.path.join(destino, nombre)):
            shutil.copy(origen, os.path.join(destino, nombre))
            copiadas.append(nombre)
    inv = INV.inventario(repo)
    CR.escribir(os.path.join(destino, 'descubrimientos', 'inventario.json'), M.json_estable(inv))
    print(f'corrida: {destino}')
    print(f'repo: {ctx["repo"]["nombre"]} @ {ctx["repo"]["commit_corto"]}'
          + (' (con cambios locales)' if ctx['repo']['cambios_locales'] else ''))
    st = ctx['stack']
    print(f'stack: {", ".join(st["rasgos"]) or "—"}')
    print(f'formularios: {st["formularios"]} · páginas: {st["paginas"]} · archivos: {st["archivos"]}')
    for r in ctx.get('relacionados', []):
        print(f'relacionado: {r["nombre"]} @ {r["commit_corto"] or "—"}'
              + (' (con cambios locales)' if r['cambios_locales'] else '')
              + f' · sus citas van como {r["nombre"]}:archivo:línea')
    if copiadas:
        print(f'plantillas copiadas: {", ".join(copiadas)}')
    print('inventario (descubrimientos/inventario.json):')
    print(INV.resumen_texto(inv))
    return 0


# --------------------------------------------------------------------------------------------
# inventario
# --------------------------------------------------------------------------------------------
def cmd_inventario(a):
    repo = os.path.abspath(a.repo)
    if not os.path.isdir(repo):
        _err(f'no existe el repo {repo}')
        return 1
    inv = INV.inventario(repo, presupuesto=a.presupuesto, max_lotes=a.max_lotes)
    if a.corrida:
        CR.escribir(os.path.join(os.path.abspath(a.corrida), 'descubrimientos', 'inventario.json'), M.json_estable(inv))
    if a.json:
        print(M.json_estable({k: v for k, v in inv.items() if k != 'archivos'}), end='')
    else:
        print(INV.resumen_texto(inv))
        if a.corrida:
            print('escrito: descubrimientos/inventario.json')
    return 0


# --------------------------------------------------------------------------------------------
# escritura (etapa 0: comprobar que se puede guardar antes de gastar)
# --------------------------------------------------------------------------------------------
PRUEBA_ESCRITURA = 'prueba-escritura.txt'


def cmd_escritura(a):
    """Confirma que el agente y el motor pueden escribir en la corrida.

    Una corrida perdió el modelo porque al agente le negaron la escritura y el texto solo existía en su contexto. El
    motor escribe por su cuenta, así que no nota esa negativa: por eso el archivo de prueba lo deja el agente.
    """
    corrida = M.Corrida(a.corrida)
    ruta = corrida.ruta(PRUEBA_ESCRITURA)
    if not os.path.isdir(corrida.raiz):
        _err(f'no existe la corrida {corrida.raiz}')
        return 1
    if not os.path.exists(ruta) or not M.leer_texto(ruta).strip():
        _err(f'el agente no pudo escribir {ruta}. Detente aquí: sin permiso de escritura se pierde el trabajo. '
             f'Pide al usuario que permita escribir en {corrida.raiz}')
        return 1
    try:
        carpeta = corrida.ruta('.statfish-prueba')
        CR.escribir(os.path.join(carpeta, 'ok.txt'), 'ok\n')
        shutil.rmtree(carpeta)
    except OSError as e:
        _err(f'el motor no puede escribir en la corrida: {e}')
        return 1
    os.remove(ruta)
    print(f'escritura: el agente y el motor pueden guardar en {corrida.raiz}')
    return 0


# --------------------------------------------------------------------------------------------
# candidatos
# --------------------------------------------------------------------------------------------
def _repo_de(corrida, repo=None):
    rel = corrida.contexto().get('repo', {}).get('ruta')
    return repo or (os.path.normpath(os.path.join(corrida.raiz, rel)) if rel else None)


def cmd_candidatos(a):
    corrida = M.Corrida(a.corrida)
    repo = _repo_de(corrida, a.repo)
    if not repo or not os.path.isdir(repo):
        _err('no encuentro el repo: corre antes `statfish contexto` o indica --repo')
        return 1
    ruta_inv = corrida.ruta('descubrimientos', 'inventario.json')
    inv = M.leer_json(ruta_inv) if os.path.exists(ruta_inv) else INV.inventario(repo)
    try:
        datos = CAN.buscar(repo, inv, a.tope, a.flujo or ())
    except ValueError as e:
        _err(str(e))
        return 1
    CR.escribir(corrida.ruta(*CAN.ARCHIVO.split('/')), M.json_estable(datos))
    print(CAN.resumen_texto(datos))
    print(f'escrito: {CAN.ARCHIVO} · cada explorador responde los suyos: {", ".join(CAN.RESPUESTAS)}')
    return 0


# --------------------------------------------------------------------------------------------
# revision (coherencia por jueces)
# --------------------------------------------------------------------------------------------
def cmd_revision(a):
    corrida = M.Corrida(a.corrida)
    base = corrida.ruta('descubrimientos', 'revision')
    if a.paso == 'muestra':
        if not corrida.existe(os.path.join('salida', 'resultados.json')):
            _err('falta salida/resultados.json: corre antes `statfish correr <corrida> --rapido`')
            return 1
        res = M.leer_json(corrida.ruta('salida', 'resultados.json'))
        if 'personas' not in res:
            _err('el modelo no declara [personas]: no hay nada que revisar')
            return 1
        us = M.leer_json(corrida.ruta('salida', 'usuarios.json'))
        mu = REV.muestra(res, us, res['personas'], DES.leer(corrida), raros=a.raros)
        CR.escribir(os.path.join(base, 'muestra.json'), M.json_estable(mu))
        print(f'muestra: {len(mu["items"])} personas para revisar · escrito: descubrimientos/revision/muestra.json')
        print('lanza 3 agentes statfish:revisor con ese archivo; cada uno deja revision/k<n>.json')
        return 0
    # consenso
    if not os.path.exists(os.path.join(base, 'muestra.json')):
        _err('falta descubrimientos/revision/muestra.json: corre antes `statfish revision <corrida> muestra`')
        return 1
    mu = M.leer_json(os.path.join(base, 'muestra.json'))
    try:
        revs = REV.leer_revisiones(base)
    except ValueError as e:
        _err(str(e))
        return 1
    if not revs:
        _err('no hay revisiones: cada revisor deja descubrimientos/revision/k<n>.json')
        return 1
    con, avisos = REV.consenso(revs, {x['id'] for x in mu['items']}, minimo=a.minimo)
    CR.escribir(os.path.join(base, 'consenso.json'), M.json_estable(con))
    items = {x['id']: x for x in mu['items']}
    print(f'{con["jueces"]} jueces · consenso con al menos {con["minimo"]}: {len(con["marcas"])} marcas')
    for m in con['marcas']:
        print(f'  {m["id"]} [{m["tipo"]}] {items[m["id"]]["origen"]} · {", ".join(m["dimensiones"]) or "—"}')
        for r in m['razones'][:3]:
            print(f'      {r}')
    for x in avisos:
        print(f'  ⚠ {x}')
    falta = REV.sin_decision(con, corrida.toml(os.path.join('descubrimientos', 'coherencia.toml')))
    if falta:
        print(f'sin decisión en descubrimientos/coherencia.toml: {", ".join(falta)}')
    print('escrito: descubrimientos/revision/consenso.json')
    return 0


# --------------------------------------------------------------------------------------------
# descubrimientos
# --------------------------------------------------------------------------------------------
def cmd_descubrimientos(a):
    corrida = M.Corrida(a.corrida)
    try:
        lotes = DES.leer_lotes(corrida.ruta('descubrimientos', 'lotes'))
    except ValueError as e:
        _err(str(e))
        return 1
    if not lotes:
        _err('no hay lotes: cada explorador deja descubrimientos/lotes/<lote>.json')
        return 1
    cats, bitacora, descartados, avisos = DES.unir(lotes)
    inv = M.leer_json(corrida.ruta('descubrimientos', 'inventario.json')) \
        if corrida.existe(os.path.join('descubrimientos', 'inventario.json')) else None
    cob = DES.cobertura_lectura(inv, bitacora)
    escritas = DES.escribir(corrida, cats, bitacora, CR.escribir)
    print(DES.resumen_texto(cats, bitacora, descartados, avisos, cob))
    faltan = DES.lotes_sin_entregar(inv, lotes)
    if faltan:
        print(f'  ⚠ lotes sin entregar: {", ".join(faltan)}. Vuelve a lanzar esos exploradores')
    lista = CAN.leer(corrida)
    if lista is not None:
        filas, sin, avisos_c = CAN.revisar_respuestas(lista, lotes, cats['reglas'])
        ruta = 'descubrimientos/candidatos.toml'
        CR.escribir(corrida.ruta(*ruta.split('/')), util.a_toml(
            {'candidatos': filas} if filas else {},
            'Qué respondió cada explorador por cada candidato.\nLo escribe `statfish descubrimientos`; no se edita a mano.'))
        escritas.append(ruta)
        cuenta = {r: sum(1 for f in filas if f['respuesta'] == r) for r in CAN.RESPUESTAS}
        print(f'candidatos: {len(filas)} de {len(lista["candidatos"])} respondidos ('
              + ', '.join(f'{k} {v}' for k, v in cuenta.items()) + ')')
        for c in sin:
            print(f'  ✗ sin respuesta: {c["id"]} [{c["lote"]}] {c["cita"]} ({", ".join(c["tipos"])})')
        for x in avisos_c:
            print(f'  ⚠ {x}')
    print(f'escrito: {", ".join(escritas)}')
    return 0


# --------------------------------------------------------------------------------------------
# pantallas y visual (evidencia visual, F16)
# --------------------------------------------------------------------------------------------
def cmd_pantallas(a):
    """Elige los tamaños que se renderizan y escribe render/pantallas.json (y el guion, si falta)."""
    corrida = M.Corrida(a.corrida)
    m = _cargar(corrida, parcial=True)      # solo hace falta la red: la cadena se escribe después del render
    if not m.personas or 'dispositivo' not in m.personas['dims'] or 'ancho' not in m.var:
        _err('statfish pantallas necesita dispositivo y pantalla en [personas]')
        return 1
    try:
        cortes = sorted({int(x) for x in a.breakpoints.split(',')}) if a.breakpoints \
            else VIS.breakpoints(corrida.raiz)
    except ValueError:
        _err('--breakpoints es una lista de anchos en px, por ejemplo 576,768,992')
        return 1
    tactiles = {x.strip() for x in a.tactil.split(',') if x.strip()} if a.tactil else None
    rng = random.Random(m.corrida['semilla'] + CR.SEMILLA_PANTALLAS)
    try:
        datos, avisos = VIS.elegir_tamanos(m, R.Red(m), M.theta_p50(m), rng, a.n, a.cobertura, cortes, tactiles)
    except KeyError as e:
        _err(f'a la red le falta {e}: revisa `statfish validar <corrida> --parcial`')
        return 1
    CR.escribir(corrida.ruta('render', 'pantallas.json'), M.json_estable(datos))
    escritos = ['render/pantallas.json']
    ruta_guion = corrida.ruta('render', 'guion.json')
    if not os.path.exists(ruta_guion):
        guion = VIS.guion_desde(corrida.raiz)
        if guion is not None:
            CR.escribir(ruta_guion, M.json_estable(guion))
            escritos.append('render/guion.json')
    print(f'{len(datos["tamanos"])} tamaños cubren {util.pct(datos["cobertura"])} de la población '
          f'(pedido: {util.pct(a.cobertura)}; breakpoints: {", ".join(map(str, cortes)) or "ninguno"})')
    for t in datos['tamanos']:
        print(f'  {t["ventana"]:>10}  {t["dispositivo"]}{" (táctil)" if t["tactil"] else ""}, clase {t["clase"]}: '
              f'{util.pct(t["masa"])} de los usuarios ({", ".join(t["motivos"])})')
    for g in datos['sin_cubrir']:
        print(f'  sin render: {g["dispositivo"]}, clase {g["clase"]} ({util.pct(g["masa"])})')
    bajos = [f'{s} ({util.pct(p["cubierta"])})' for s, p in datos['perfiles'].items() if p['cubierta'] < a.cobertura]
    if bajos:
        print(f'  ⚠ perfiles bajo la cobertura pedida: {", ".join(bajos)}')
    for x in avisos:
        print(f'  ⚠ {x}')
    if os.path.exists(ruta_guion):
        for x in VIS.revisar_guion(M.leer_json(ruta_guion)):
            print(f'  ✗ {x}')
    else:
        print('  ✗ falta render/guion.json: escríbelo desde descubrimientos/pantallas.toml')
    print(f'escrito: {", ".join(escritos)}')
    print('siguiente: bin/statfish-render <corrida> --url <servidor del producto>, y luego statfish visual <corrida>')
    return 0


def cmd_visual(a):
    """Revisa el render y resume F16 en p50: P(encuentra) de cada elemento del guion y quién le compite."""
    corrida = M.Corrida(a.corrida)
    m = _cargar(corrida)
    if m.visual is None:
        _err('la corrida no tiene render: corre statfish pantallas y bin/statfish-render')
        return 1
    ruta_guion = corrida.ruta('render', 'guion.json')
    errores = VIS.revisar_guion(M.leer_json(ruta_guion)) if os.path.exists(ruta_guion) \
        else ['falta render/guion.json']
    vals = VIS.valores(M.theta_p50(m).P)
    print('F16 en p50: r = {:.2f}, β = {:.2f}, γ = {:.2f}, ρ = {:.2f}'.format(*vals))
    for p in sorted(m.visual.render):
        print(p)
        for vid in sorted(m.visual.render[p], key=VIS.ancho_alto):
            render = m.visual.render[p][vid]
            at = VIS.atenciones(render, *vals[:3])
            total = sum(at)
            med = VIS.medir(render, vals)
            print(f'  {vid} ({render["ventana"].get("dispositivo")}): {sum(1 for x in at if x > 0)} elementos '
                  f'interactivos a la vista; la página mide {render["pagina"]["alto"]} px de alto')
            for e in render['elementos']:
                if not e.get('id'):
                    continue
                x = med[e['id']]
                estado = ('el selector no encuentra nada' if e.get('encontrado') is False else
                          'no se ve' if not e.get('visible') else 'algo lo tapa' if e.get('tapado') else '')
                print(f'    {e["id"]:<24} encuentra {util.pct(x["encuentra"]):>7}  (primera mirada '
                      f'{util.pct(x["cuota"])}){"  · " + estado if estado else ""}')
            otros = sorted(((ai / total, i) for i, (ai, e) in enumerate(zip(at, render['elementos']))
                            if ai > 0 and not e.get('id')), key=lambda t: (-t[0], t[1]))[:3]
            if otros:
                print('    compiten: ' + '; '.join(
                    f'«{render["elementos"][i].get("texto") or render["elementos"][i].get("selector")}» '
                    f'{util.pct(s)}' for s, i in otros))
    # Los campos en JSON y en imagen, los mismos que deja `statfish correr`, para mirarlos antes de correr todo.
    t50 = M.theta_p50(m)
    campos = VIS.salidas(m, t50)
    dir_visual = corrida.ruta('salida', 'visual')
    if os.path.isdir(dir_visual):
        shutil.rmtree(dir_visual)
    for r, datos in sorted(campos.items()):
        CR.escribir(corrida.ruta(*r.split('/')), M.json_estable(datos))
    imagenes = VIS.imagenes(m, campos, corrida.raiz)
    for r, datos in sorted(imagenes.items()):
        CR.escribir_bytes(corrida.ruta(*r.split('/')), datos)
    print(f'imágenes: {", ".join(sorted(imagenes))}')
    for x in errores:
        print(f'  ✗ {x}')
    for x in m.avisos:
        if 'render' in x or x.startswith('v.'):
            print(f'  ⚠ {x}')
    return 1 if errores else 0


# --------------------------------------------------------------------------------------------
# patrones
# --------------------------------------------------------------------------------------------
def cmd_patrones(a):
    corrida = M.Corrida(a.corrida)
    ctx = corrida.contexto()
    if not ctx:
        _err('la corrida no tiene contexto.toml: corre primero `statfish contexto`')
        return 1
    catalogo = CTX.leer_patrones(a.catalogo)
    aplican, _ = CTX.patrones_aplicables(ctx, catalogo)
    estado = {}
    rec = corrida.toml('recorrido.toml') or {}
    for p in rec.get('patrones', []):
        estado[p.get('id')] = p.get('estado')
    repo = None
    if a.buscar:
        rel = ctx.get('repo', {}).get('ruta')
        repo = a.repo or (os.path.normpath(os.path.join(corrida.raiz, rel)) if rel else None)
    salida = []
    for p in aplican:
        fila = {'id': p['id'], 'tipo': p.get('tipo', 'patron'), 'titulo': p.get('titulo', ''),
                'estado': estado.get(p['id'], 'sin revisar'), 'pistas': p.get('deteccion', {}).get('pistas', [])}
        if repo:
            fila['lugares'] = CTX.buscar_pistas(repo, p)
        salida.append(fila)
    if a.json:
        print(json.dumps(salida, ensure_ascii=False, indent=1))
        return 0
    pat = [x for x in salida if x['tipo'] != 'descartada']
    des = [x for x in salida if x['tipo'] == 'descartada']
    print(f'{len(pat)} patrones aplican a este contexto (revisa cada uno: presente, ausente o no verificable):')
    for x in pat:
        print(f'\n  [{x["estado"]}] {x["id"]}: {x["titulo"]}')
        for pista in x['pistas']:
            print(f'      · {pista}')
        for l in x.get('lugares', []):
            print(f'      → {l["cita"]}: {l["texto"]}')
    if des:
        print(f'\n{len(des)} hipótesis ya descartadas en otros casos (no las propongas sin evidencia nueva):')
        for x in des:
            print(f'  - {x["id"]}: {x["titulo"]}')
    return 0


# --------------------------------------------------------------------------------------------
# anclas
# --------------------------------------------------------------------------------------------
def cmd_anclas(a):
    hoy = _hoy(a.hoy)
    registro = CTX.leer_registro(a.registro)
    filas = []
    for aid, (an, archivo) in sorted(registro.items()):
        if a.pais and an.get('pais') not in (a.pais, None, ''):
            continue
        estado, vence = CTX.estado_ancla(an, hoy)
        filas.append((aid, an, archivo, estado, vence))
    print(f'Registro de anclas ({len(filas)}), al {hoy.isoformat()}:')
    for aid, an, archivo, estado, vence in filas:
        marca = '⚠ vencida' if estado == 'vencida' else estado
        print(f'  {aid}  [{marca}, vence {vence}]  {an.get("titulo", "")}  ({archivo})')
    vencidas = [f for f in filas if f[3] == 'vencida']
    if vencidas:
        print(f'\n{len(vencidas)} anclas vencidas: consúltalas de nuevo con su plantilla de URL antes de usarlas.')
    if a.corrida:
        corrida = M.Corrida(a.corrida)
        m = _cargar(corrida, parcial=True)
        usadas = m.anclas_usadas()
        propias = corrida.anclas()
        print(f'\nLa corrida usa {len(usadas)} anclas:')
        faltan = []
        for aid, ids in sorted(usadas.items()):
            if aid in propias:
                print(f'  ✓ {aid} (copiada) ← {", ".join(sorted(ids))}')
            elif aid in registro:
                faltan.append(aid)
                print(f'  · {aid} (en el registro, sin copiar) ← {", ".join(sorted(ids))}')
            else:
                print(f'  ✗ {aid}: no está en el registro ni en la corrida ← {", ".join(sorted(ids))}')
        if a.copiar:
            for archivo in sorted({registro[aid][1] for aid in faltan}):
                origen = os.path.join(a.registro or os.path.join(CTX.DATOS, 'anclas'), archivo)
                destino = corrida.ruta('anclas', archivo)
                os.makedirs(os.path.dirname(destino), exist_ok=True)
                shutil.copy(origen, destino)
                print(f'  copiada: anclas/{archivo}')
    return 1 if vencidas and a.estricto else 0


# --------------------------------------------------------------------------------------------
# evidencia
# --------------------------------------------------------------------------------------------
def cmd_evidencia(a):
    corrida = M.Corrida(a.corrida)
    ev = EV.verificar(corrida, a.repo)
    CR.escribir(corrida.ruta('salida', 'evidencia.json'), M.json_estable(ev))
    r = ev['resumen']
    print(f'{r["citas"]} citas ({r["unicas"]} distintas) contra {(ev.get("commit_actual") or "—")[:7]} '
          f'(corrida: {ev["commit_corrida"][:7] or "—"}):')
    for k in ('vigente', 'desplazada', 'vencida', 'sin_extracto', 'no_verificable'):
        if r.get(k):
            print(f'  {k}: {r[k]}')
    for x in ev.get('relacionados', []):
        print(f'  relacionado {x["nombre"]}: {(x["commit_actual"] or "—")[:7]} (corrida: {x["commit_corrida"][:7] or "—"})')
    vistos = set()
    for c in ev['citas']:
        if c['estado'] == 'vigente' or (c['cita'], c['estado']) in vistos:
            continue
        vistos.add((c['cita'], c['estado']))
        extra = f' → {c["nueva_cita"]}' if c.get('nueva_cita') else ''
        sug = f' (sugerido: «{c["sugerido"]}»)' if c.get('sugerido') else ''
        print(f'  ✗ {c["cita"]} [{c["estado"]}{extra}] {c.get("motivo", "")}{sug} — {c["origen"]}')
    if ev['solo_comentario']:
        print(f'solo comentario: {ev["solo_comentario"]} citas. Un comentario dice lo que alguien creyó, no lo que '
              'hace el código: cita la línea que aplica la regla')
        vistos = set()
        for c in ev['citas']:
            if c.get('comentario') and c['cita'] not in vistos:
                vistos.add(c['cita'])
                print(f'  ⚠ {c["cita"]} — {c["origen"]}')
    if ev.get('precision') is not None:
        print(f'precisión automática: {util.pct(ev["precision"])}')
    return 0 if not any(r.get(k) for k in ('vencida', 'sin_extracto')) else 1


# --------------------------------------------------------------------------------------------
# validar
# --------------------------------------------------------------------------------------------
def validar(corrida, m, n=4000, sorteos=8):
    """Revisión dinámica sobre una muestra de usuarios (p50, aplanada y parámetros sorteados)."""
    errores, avisos = [], list(m.avisos)
    red = R.Red(m)
    cad = C.Cadena(m)
    rng = random.Random(m.corrida['semilla'] + 99)
    thetas = [('p50', M.theta_p50(m), n), ('aplanada', M.theta_aplanado(m), n)]
    rng_t = random.Random(m.corrida['semilla'] + 98)
    for i in range(sorteos):
        thetas.append((f'sorteo {i + 1}', M.theta_sorteado(m, rng_t), max(n // 10, 50)))
    valores = {v.id: set(map(_clave, v.valores)) for v in m.variables}
    vistos = set()
    negativos = 0
    coherencia = PER.Coherencia(m) if m.coherencia else None
    comp = COM.leer(corrida)
    e_comp, a_comp = COM.revisar(comp, m)
    errores += e_comp
    avisos += a_comp
    no_ocurren = {r for r in (comp or {}).get('reglas', {}) if COM.estado(comp, r) == 'no_ocurre'}
    ct = CT.Contagio(m, red, cad) if m.contagio else None
    # Con contagio, la cadena se revisa con cada opinión previa que puede traer quien llega.
    previas = CT.PREVIAS if ct and ct.lee else (None,)

    def anotar(lista, msg):
        if msg not in vistos:
            vistos.add(msg)
            lista.append(msg)

    for nombre, th, k in thetas:
        for _ in range(k):
            try:
                u, _ = red.muestrear(red.uno(rng), th)
            except R.SinCaso as e:
                anotar(errores, f'red ({nombre}): ningún caso de la variable {e} calzó con un usuario')
                continue
            except Exception as e:
                anotar(errores, f'red ({nombre}): {type(e).__name__}: {e}')
                continue
            for var, val in u.items():
                if _clave(val) not in valores[var]:
                    anotar(errores, f'variable {var}: el valor «{val}» no está en valores')
            for i in red.restricciones(u):
                anotar(errores, f'restricción violada ({nombre}): {m.restricciones[i]["texto"]}')
            if coherencia is not None and nombre == 'p50':
                coherencia.anotar(u)
            if red.perfil(u) is None:
                anotar(errores, 'un usuario no calzó con ningún perfil: el último debería ser si = "True"')
            try:
                red.factores(u)
            except Exception as e:
                anotar(errores, f'factores: {type(e).__name__}: {e}')
            if ct is not None:
                try:
                    por, h, _ = ct.valores(u, th)
                except Exception as e:
                    anotar(errores, f'[contagio] ({nombre}): {type(e).__name__}: {e}')
                    por, h = None, 0.0
                for o, vals in zip(CT.OPINIONES, por or ()):
                    for k, x in zip(CT.POR_OPINION, vals):
                        malo = not math.isfinite(x) or x < -1e-12 or (k in CT.EN_0_1 and x > 1 + 1e-12)
                        if malo and nombre.startswith('sorteo'):
                            negativos += 1
                        elif malo:
                            anotar(errores, f'[contagio] {k} ({nombre}, opinión {o}): {x!r}, fuera de '
                                            + ('[0, 1]' if k in CT.EN_0_1 else '[0, ∞)'))
                if not 0 <= h <= 1:
                    anotar(errores, f'[contagio] homofilia ({nombre}): {h!r}, fuera de [0, 1]')
            for previa in previas:
                uu = u if previa is None else {**u, CT.VARIABLE: previa}
                con = '' if previa in (None, 'ninguna') else f', opinión previa {previa}'
                # Ramas de cada estado alcanzable.
                try:
                    pila, visto = [cad.inicio], set()
                    cache = {}
                    while pila:
                        s = pila.pop()
                        if s in visto:
                            continue
                        visto.add(s)
                        rs = cad.ramas(uu, th, s, cache)
                        total = sum(r[0] for r in rs)
                        if abs(total - 1) > 1e-9:
                            anotar(errores, f'estado {s[0]} ({nombre}{con}): las ramas suman {total!r}, no 1')
                        for r in rs:
                            if r[0] < -1e-12 or r[0] > 1 + 1e-12:
                                if nombre.startswith('sorteo'):
                                    negativos += 1
                                else:
                                    anotar(errores, f'estado {s[0]} ({nombre}{con}): probabilidad fuera de [0, 1]: '
                                                    f'{r[0]!r}')
                            if r[3] and r[3] not in m.reglas:
                                anotar(errores, f'estado {s[0]}: la regla «{r[3]}» no está en [[reglas]]')
                            if r[1][0] != C.FIN and r[0] > 0:
                                pila.append(r[1])
                    acum, por_regla = cad.evaluar(uu, th)
                    if no_ocurren:
                        for r, _ in COM.restan(comp, m, por_regla):
                            anotar(errores, f'regla {r}: la comprobación dice que no ocurre, pero resta usuarios. '
                                            'Quita la fricción del modelo o corrige el guion y vuelve a comprobar')
                    if abs(sum(acum.values()) - 1) > 1e-9:
                        anotar(errores, f'cadena ({nombre}{con}): los desenlaces de un usuario suman '
                                        f'{sum(acum.values())!r}')
                except (C.SinCaso, C.ErrorCadena) as e:
                    anotar(errores, f'cadena ({nombre}{con}): {e}')
                except Exception as e:
                    anotar(errores, f'cadena ({nombre}{con}): {type(e).__name__}: {e}')
    if negativos:
        avisos.append(f'con parámetros sorteados aparecen {negativos} probabilidades fuera de [0, 1]: '
                      'revisa las expresiones del tipo 1 − a − b')
    # Coherencia de las personas (F18), con los usuarios en p50.
    if coherencia is not None:
        for c in coherencia.resultado():
            cota = ' y '.join(x for x in (f'≤ {util.pct(c["maximo"], 1)}' if c['maximo'] is not None else '',
                                          f'≥ {util.pct(c["minimo"], 1)}' if c['minimo'] is not None else '') if x)
            if c['dentro'] is None:
                avisos.append(f'coherencia {c["id"]}: ningún usuario en p50 cumple «dado», no se puede revisar')
            elif not c['dentro']:
                errores.append(f'coherencia {c["id"]}: {c["texto"]}: la red da {util.pct(c["muestra"], 1)} '
                               f'(n = {c["n"]}) y la cota es {cota} (F18). Condiciona la variable para respetarla')
    # Anclas: copiadas en la corrida y vigentes a la fecha de la corrida.
    propias = corrida.anclas()
    ctx = corrida.contexto()
    fecha = ctx.get('corrida', {}).get('fecha')
    for aid, ids in sorted(m.anclas_usadas().items()):
        if aid not in propias:
            errores.append(f'ancla {aid}: no está copiada en anclas/ (statfish anclas --corrida … --copiar)')
            continue
        an, _ = propias[aid]
        if isinstance(fecha, datetime.date):
            estado, vence = CTX.estado_ancla(an, fecha)
            if estado == 'vencida':
                avisos.append(f'ancla {aid}: venció el {vence}, antes de la fecha de la corrida')
        for did in ids:
            x = m.dist.get(did)
            if x is not None and x.fuente == ('ancla', aid) and isinstance(an.get('valores'), dict):
                for val, p in x.valores:
                    if val in an['valores'] and abs(p - an['valores'][val] / 100) > 0.01:
                        avisos.append(f'distribución {did}: «{val}» = {p} se aparta más de 1 pp del ancla '
                                      f'({an["valores"][val]} %)')
    # Revisión de coherencia: con [personas] tiene que haberla, y cada marca del consenso necesita una decisión.
    if corrida.existe(REV.CONSENSO):
        decisiones = corrida.toml(REV.COHERENCIA)
        errores += REV.revisar_decisiones(decisiones)
        falta = REV.sin_decision(M.leer_json(corrida.ruta(REV.CONSENSO)), decisiones)
        if falta:
            avisos.append(f'revisión de coherencia: {len(falta)} marcas sin decisión en '
                          f'descubrimientos/coherencia.toml ({", ".join(falta)})')
    elif m.personas:
        avisos.append(f'{REV.SIN_REVISION}: falta descubrimientos/revision/consenso.json. Corre la etapa 3b '
                      '(statfish revision <corrida> muestra, tres revisores y statfish revision <corrida> consenso). '
                      'Si no, el informe dirá que no hubo revisión')
    # Patrones citados por las reglas.
    ids_patrones = {p['id'] for p in CTX.leer_patrones()}
    for r in m.reglas.values():
        if r.patron and r.patron not in ids_patrones:
            avisos.append(f'regla {r.id}: el patrón {r.patron} no está en el catálogo')
    # Cada candidato que un explorador respondió «regla» entra al modelo o se descarta con su motivo.
    respuestas = (corrida.toml(os.path.join('descubrimientos', 'candidatos.toml')) or {}).get('candidatos', [])
    if respuestas:
        citas = [e['cita'] for r in m.reglas.values() for e in r.evidencia]
        citas += [e.get('cita', '') for d in (corrida.toml('recorrido.toml') or {}).get('descartadas', [])
                  for e in d.get('evidencia', []) if isinstance(e, dict)]
        for x in CAN.sin_modelo(respuestas, citas):
            errores.append(f'candidato {x["id"]} ({x["lugar"]}): el explorador lo respondió «regla» y nada del modelo '
                           'cita ese lugar. Agrega la cita a la regla que lo cubre, escribe la regla, o descártalo en '
                           '[[descartadas]] de recorrido.toml con su por_que')
    # Fricciones que solo citan comentarios (contra el repo, si está a mano).
    for rid in EV.fricciones_en_comentarios(corrida, m):
        avisos.append(f'regla {rid}: es fricción y toda su evidencia es un comentario. Cita el código que la aplica, '
                      'en este repo o en uno relacionado (statfish contexto --repo-relacionado), o déjala como prior '
                      'y di por qué en «Lo que el código no ve»')
    # Hallazgos: la clase, si la traen.
    for h in (corrida.toml('hallazgos.toml') or {}).get('hallazgos', []):
        if 'clase' in h and h['clase'] not in COM.CLASES:
            errores.append(f'hallazgo {h.get("id")}: clase «{h["clase"]}» no válida ({", ".join(COM.CLASES)})')
    # Lectura: cifras a mano.
    if corrida.existe('lectura.md'):
        avisos += INF.cifras_a_mano(M.leer_texto(corrida.ruta('lectura.md')))
    return errores, avisos


def _clave(v):
    return ('b', v) if isinstance(v, bool) else ('v', v)


def cmd_validar(a):
    corrida = M.Corrida(a.corrida)
    if a.parcial and not corrida.por_partes() and not corrida.existe('modelo.toml'):
        _err('todavía no hay modelo: escribe modelo/<parte>.toml o modelo.toml')
        return 1
    try:
        m = corrida.modelo(parcial=a.parcial)
    except M.ErrorModelo as e:
        for x in e.errores:
            print(f'  ✗ {x}')
        for x in e.avisos:
            print(f'  ⚠ {x}')
        print(f'{len(e.errores)} errores')
        return 1
    if m.pendientes:
        # Con referencias sin resolver no se puede sortear a nadie: se revisa lo escrito y se lista lo que falta.
        for x in m.pendientes:
            print(f'  · pendiente: {x}')
        for x in m.avisos:
            print(f'  ⚠ {x}')
        print(f'lo escrito está bien · {len(m.pendientes)} pendientes · {len(m.avisos)} avisos')
        return 0
    errores, avisos = validar(corrida, m)
    for x in errores:
        print(f'  ✗ {x}')
    for x in avisos:
        print(f'  ⚠ {x}')
    print(f'{len(m.variables)} variables, {len(m.parametros)} parámetros, {len(m.distribuciones)} distribuciones, '
          f'{len(m.reglas)} reglas ({len(m.fricciones)} de fricción), {len(m.estados)} estados, '
          f'{len(m.perfiles)} perfiles, {len(m.factores)} factores, {len(m.hipotesis)} hipótesis')
    print('válido' if not errores else f'{len(errores)} errores', f'· {len(avisos)} avisos')
    return 1 if errores else 0


# --------------------------------------------------------------------------------------------
# elicitar combinar
# --------------------------------------------------------------------------------------------
def cmd_elicitar(a):
    corrida = M.Corrida(a.corrida)
    base = corrida.ruta('elicitacion')
    archivos = sorted(f for f in os.listdir(base) if f.startswith('k') and f.endswith('.json')) if os.path.isdir(base) else []
    if not archivos:
        _err('no hay elicitacion/k*.json: lanza antes el agente statfish:elicitador K veces')
        return 1
    ks = [M.leer_json(os.path.join(base, f)) for f in archivos]
    params = {}
    for k in ks:
        for pid, v in k.get('parametros', {}).items():
            params.setdefault(pid, []).append((float(v['p10']), float(v['p50']), float(v['p90'])))
    dists = {}
    for k in ks:
        for did, v in k.get('distribuciones', {}).items():
            dists.setdefault(did, []).append((v['valores'], v.get('kappa')))
    salida = {'k': len(ks), 'archivos': archivos, 'parametros': {}, 'distribuciones': {}}
    jsds = []
    for pid, lista in params.items():
        r = I.combinar_binarias(lista)
        salida['parametros'][pid] = r
        if r['jsd'] is not None:
            jsds.append((r['jsd'], pid))
        if len(lista) != len(ks):
            r['aviso'] = f'solo {len(lista)} de {len(ks)} elicitaciones lo responden'
    for did, lista in dists.items():
        r = I.combinar_categoricas(lista)
        salida['distribuciones'][did] = r
        if r['jsd'] is not None:
            jsds.append((r['jsd'], did))
    salida['jsd_max'] = max(jsds)[0] if jsds else None
    salida['inestables'] = [x for j, x in sorted(jsds, reverse=True) if j > I.UMBRAL_JSD]
    CR.escribir(os.path.join(base, 'combinada.json'), M.json_estable(salida))
    print(f'K = {len(ks)} elicitaciones: {len(params)} parámetros y {len(dists)} distribuciones → elicitacion/combinada.json')
    if salida['jsd_max'] is not None:
        print(f'JSD máxima: {util.dec(salida["jsd_max"], 3)} (umbral {util.dec(I.UMBRAL_JSD, 2)})')
    for x in salida['inestables']:
        print(f'  ⚠ {x}: las elicitaciones no coinciden (JSD > 0,05); revisa la definición o busca un ancla')
    if a.toml:
        print()
        for pid, r in salida['parametros'].items():
            print(f'[[parametros]]\nid = "{pid}"\np50 = {r["p50"]!r}\np10 = {r["p10"]!r}\np90 = {r["p90"]!r}\n'
                  f'fuente = "prior:elicitacion"\n')
        for did, r in salida['distribuciones'].items():
            vals = ', '.join(f'{_clave_toml(v)} = {p!r}' for v, p in r['valores'].items())
            print(f'[[distribuciones]]\nid = "{did}"\nvalores = {{ {vals} }}\nkappa = {r["kappa"]!r}\n'
                  f'fuente = "prior:elicitacion"\n')
    return 0


def _clave_toml(k):
    return util._clave(k)


# --------------------------------------------------------------------------------------------
# correr
# --------------------------------------------------------------------------------------------
def correr(corrida, semilla=None, rapido=False, repo=None, reusar_evidencia=False, silencioso=False):
    m = _cargar(corrida)
    errores, avisos = validar(corrida, m, n=1500, sorteos=4)
    if errores:
        _err('el modelo no pasa validar:')
        for x in errores:
            print(f'  ✗ {x}', file=sys.stderr)
        return 1
    log = CR.Bitacora(silencioso)
    out = CR.calcular(m, semilla=semilla, rapido=rapido, bitacora=log)
    res = out['resultados']
    ctx = corrida.contexto()
    # Evidencia: se verifica contra el repo, salvo que se reuse la guardada (reproducir).
    ruta_ev = corrida.ruta('salida', 'evidencia.json')
    if reusar_evidencia and os.path.exists(ruta_ev):
        ev = M.leer_json(ruta_ev)
    else:
        ev = EV.verificar(corrida, repo)
    CR.escribir(corrida.ruta('salida', 'usuarios.json'), M.json_estable(out['usuarios']))
    CR.escribir(corrida.ruta('salida', 'trazas.json'), M.json_estable(out['trazas']))
    CR.escribir(corrida.ruta('salida', 'resultados.json'), M.json_estable(res))
    CR.escribir(ruta_ev, M.json_estable(ev))
    hallazgos = (corrida.toml('hallazgos.toml') or {}).get('hallazgos', [])
    relatos = (corrida.toml('relatos.toml') or {}).get('relatos', [])
    lectura = M.leer_texto(corrida.ruta('lectura.md')) if corrida.existe('lectura.md') else ''
    fecha = ctx.get('corrida', {}).get('fecha')
    anclas = {}
    for aid, (an, _) in corrida.anclas().items():
        if isinstance(fecha, datetime.date):
            estado, vence = CTX.estado_ancla(an, fecha)
        else:
            estado, vence = 'sin fecha de corrida', None
        anclas[aid] = (an, estado, vence)
    elic = None
    if corrida.existe('elicitacion/combinada.json'):
        elic = M.leer_json(corrida.ruta('elicitacion', 'combinada.json'))
    comp = COM.leer(corrida)
    revision = REV.leer_resumen(corrida)
    texto, err = INF.generar(m, res, ctx, lectura, ev, hallazgos, relatos, anclas, elic, out['usuarios'],
                             out['trazas'], comprobacion=comp, revision=revision)
    borradores, err2 = INF.issues(res, ctx, hallazgos, comprobacion=comp)
    inv = M.leer_json(corrida.ruta('descubrimientos', 'inventario.json')) \
        if corrida.existe(os.path.join('descubrimientos', 'inventario.json')) else None
    mapas = {(d['pantalla'], d['ventana_id']): d for d in out['visual'].values()}
    capturas = {f'render/{p}/{v}.png' for p, v in mapas if corrida.existe(f'render/{p}/{v}.png')}
    texto_html, err3 = HTML.generar(m, res, ctx, lectura, ev, hallazgos, out['usuarios'], out['trazas'],
                                    descubrimientos=DES.leer(corrida), inventario=inv, mapas=mapas,
                                    capturas=capturas, comprobacion=comp, revision=revision)
    err = list(dict.fromkeys(err + err2 + err3))
    if err:
        _err('hay marcadores que no se resuelven:')
        for x in err:
            print(f'  ✗ {x}', file=sys.stderr)
        return 1
    CR.escribir(corrida.ruta('informe.md'), texto)
    CR.escribir(corrida.ruta('informe.html'), texto_html)
    salidas = ['salida/usuarios.json', 'salida/trazas.json', 'salida/resultados.json', 'salida/evidencia.json',
               'informe.md', 'informe.html']
    # Las planillas de personas: solo con [personas] (sin eso no hay dimensiones que poner en columnas).
    for nombre in ('perfiles.csv', 'usuarios.csv'):
        if os.path.exists(corrida.ruta('salida', nombre)):
            os.remove(corrida.ruta('salida', nombre))
    if m.personas:
        CR.escribir(corrida.ruta('salida', 'perfiles.csv'), TAB.perfiles(res))
        CR.escribir(corrida.ruta('salida', 'usuarios.csv'), TAB.usuarios(m, res, out['usuarios'], out['trazas']))
        salidas += ['salida/perfiles.csv', 'salida/usuarios.csv']
    # Mapas de calor (F16 en p50): solo con render en la corrida.
    dir_visual = corrida.ruta('salida', 'visual')
    if os.path.isdir(dir_visual):
        shutil.rmtree(dir_visual)
    for r, datos in sorted(out['visual'].items()):
        CR.escribir(corrida.ruta(*r.split('/')), M.json_estable(datos))
        salidas.append(r)
    # Los mismos campos en imagen, para mirarlos: la captura con la atención encima (ver visual.imagen).
    if out['visual']:
        for r, datos in sorted(VIS.imagenes(m, out['visual'], corrida.raiz).items()):
            CR.escribir_bytes(corrida.ruta(*r.split('/')), datos)
            salidas.append(r)
    dir_issues = corrida.ruta('salida', 'issues')
    if os.path.isdir(dir_issues):
        shutil.rmtree(dir_issues)
    for hid, cuerpo in sorted(borradores.items()):
        CR.escribir(os.path.join(dir_issues, f'{hid}.md'), cuerpo)
        salidas.append(f'salida/issues/{hid}.md')
    man = CR.manifiesto(corrida, res['semilla'], rapido, salidas)
    CR.escribir(corrida.ruta('manifiesto.json'), M.json_estable(man))
    if not silencioso:
        for x in avisos:
            print(f'  ⚠ {x}', file=sys.stderr)
        met = res['metricas']
        print('métricas (p50): ' + ', '.join(f'{k} = {util.pct(v, 2)}' for k, v in met.items()))
        cp, ca = res['cobertura']['pares'], res['cobertura']['arcos']
        print(f'cobertura: {cp["cubiertos"]}/{cp["universo"]} pares, {ca["cubiertos_total"]}/{ca["universo"]} arcos')
        print(f'evidencia: {ev["resumen"].get("vigente", 0)} vigentes de {ev["resumen"]["citas"]} citas')
        visuales = [s for s in salidas if s.startswith('salida/visual/')]
        otras = [s for s in salidas if s.startswith('salida/') and s not in visuales]
        print('escrito: informe.md, informe.html, manifiesto.json, ' + ', '.join(otras)
              + (f'; salida/visual/: {len(visuales) // 2} campos, en JSON y en PNG' if visuales else ''))
    return 0


def cmd_correr(a):
    return correr(M.Corrida(a.corrida), a.semilla, a.rapido, a.repo)


# --------------------------------------------------------------------------------------------
# reproducir
# --------------------------------------------------------------------------------------------
def cmd_reproducir(a):
    corrida = M.Corrida(a.corrida)
    if not corrida.existe('manifiesto.json'):
        _err('la corrida no tiene manifiesto.json: córrela primero con `statfish correr`')
        return 1
    man = M.leer_json(corrida.ruta('manifiesto.json'))
    informe = {'motor_guardado': man['motor'], 'motor_actual': M.VERSION_MOTOR, 'entradas_cambiadas': [],
               'salidas': {}, 'evidencia': {}, 'hallazgos': []}
    for r, h in man['entradas'].items():
        if not corrida.existe(r):
            informe['entradas_cambiadas'].append(f'{r} (ya no está)')
        elif CR.sha256(corrida.ruta(r)) != h:
            informe['entradas_cambiadas'].append(r)
    nuevas = [r for r in corrida.archivos_entrada() if r not in man['entradas'] and r != 'manifiesto.json']
    informe['entradas_cambiadas'] += [f'{r} (nueva)' for r in nuevas]
    with tempfile.TemporaryDirectory(prefix='statfish-') as tmp:
        copia = os.path.join(tmp, 'corrida')
        shutil.copytree(corrida.raiz, copia, ignore=shutil.ignore_patterns('informe.md', 'informe.html',
                                                                          'manifiesto.json'))
        for x in os.listdir(os.path.join(copia, 'salida')) if os.path.isdir(os.path.join(copia, 'salida')) else []:
            if x != 'evidencia.json':
                p = os.path.join(copia, 'salida', x)
                shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
        codigo = correr(M.Corrida(copia), man['semilla'], man['rapido'], reusar_evidencia=True, silencioso=True)
        if codigo:
            _err('no se pudo recalcular la corrida')
            return 1
        iguales = True
        for r in man['salidas']:
            if r == 'salida/evidencia.json':
                continue
            nuevo = os.path.join(copia, r)
            ok = (os.path.exists(nuevo) and corrida.existe(r)
                  and CR.huella_salida(nuevo) == CR.huella_salida(corrida.ruta(r)))
            informe['salidas'][r] = 'idéntico' if ok else 'distinto'
            iguales &= ok
    # Evidencia contra el commit actual.
    ev = EV.verificar(corrida, a.repo)
    guardada = M.leer_json(corrida.ruta('salida', 'evidencia.json')) \
        if corrida.existe('salida/evidencia.json') else {'citas': []}
    antes = {(c['cita'], c['extracto']): c['estado'] for c in guardada['citas']}
    cambios = []
    for c in ev['citas']:
        previo = antes.get((c['cita'], c['extracto']))
        if previo and previo != c['estado']:
            cambios.append({'cita': c['cita'], 'antes': previo, 'ahora': c['estado'], 'nueva_cita': c.get('nueva_cita')})
    informe['evidencia'] = {'commit_corrida': man.get('commit', ''), 'commit_actual': ev.get('commit_actual'),
                            'resumen': ev['resumen'], 'cambios': list({x['cita']: x for x in cambios}.values())}
    informe['hallazgos'] = EV.hallazgos_afectados(corrida, ev)
    CR.escribir(corrida.ruta('salida', 'reproduccion.json'), M.json_estable(informe))
    print(f'motor: guardado {man["motor"]}, actual {M.VERSION_MOTOR}')
    if informe['entradas_cambiadas']:
        print('entradas que cambiaron desde la corrida: ' + ', '.join(informe['entradas_cambiadas']))
    for r, e in informe['salidas'].items():
        print(f'  {"✓" if e == "idéntico" else "✗"} {r}: {e}')
    print(f'evidencia contra {(ev.get("commit_actual") or "—")[:7]} (corrida: {man.get("commit", "")[:7]}): '
          + ', '.join(f'{v} {k}' for k, v in ev['resumen'].items() if k not in ('citas', 'unicas', 'vigentes_unicas')))
    for c in informe['evidencia']['cambios']:
        print(f'  · {c["cita"]}: {c["antes"]} → {c["ahora"]}' + (f' ({c["nueva_cita"]})' if c.get('nueva_cita') else ''))
    for h in informe['hallazgos']:
        print(f'  ⚠ hallazgo {h["id"]}: {h["aviso"]} ({", ".join(h["citas_vencidas"])})')
    imagenes = any(r.endswith('.png') for r in man['salidas'])
    print(('reproducible: los mismos bytes' + (' (en las imágenes, los mismos píxeles)' if imagenes else ''))
          if iguales else 'NO reproducible: hay salidas distintas')
    return 0 if iguales else 1


# --------------------------------------------------------------------------------------------
# comparar
# --------------------------------------------------------------------------------------------
def cmd_comparar(a):
    ra = M.leer_json(os.path.join(a.a, 'salida', 'resultados.json'))
    rb = M.leer_json(os.path.join(a.b, 'salida', 'resultados.json'))
    salida = {'metricas': {}, 'desenlaces_jsd': None, 'perfiles_jsd': None, 'reglas': {}, 'top3': {}, 'hallazgos': {}}
    for k in sorted(set(ra['metricas']) | set(rb['metricas'])):
        va, vb = ra['metricas'].get(k), rb['metricas'].get(k)
        salida['metricas'][k] = {'a': va, 'b': vb, 'diferencia': None if va is None or vb is None else vb - va}
    ds = list(dict.fromkeys(list(ra['desenlaces']) + list(rb['desenlaces'])))
    salida['desenlaces_jsd'] = I.jsd([[ra['desenlaces'].get(d, 0) for d in ds], [rb['desenlaces'].get(d, 0) for d in ds]])
    ps = list(dict.fromkeys(list(ra['perfiles']) + list(rb['perfiles'])))
    salida['perfiles_jsd'] = I.jsd([[ra['perfiles'].get(s, {}).get('masa', 0) for s in ps],
                                    [rb['perfiles'].get(s, {}).get('masa', 0) for s in ps]])
    for r in sorted(set(ra['reglas']) | set(rb['reglas'])):
        pa = ra['reglas'].get(r, {}).get('perdida')
        pb = rb['reglas'].get(r, {}).get('perdida')
        salida['reglas'][r] = {'a': pa, 'b': pb, 'estado': 'nueva' if pa is None else ('desaparece' if pb is None else 'en las dos')}
    top = lambda res: [r for r, _ in sorted(res['reglas'].items(), key=lambda kv: -kv[1]['perdida'])[:3]]
    salida['top3'] = {'a': top(ra), 'b': top(rb)}
    for nombre, ruta in (('a', a.a), ('b', a.b)):
        h = M.Corrida(ruta).toml('hallazgos.toml') or {}
        salida['hallazgos'][nombre] = sorted(x.get('id', '') for x in h.get('hallazgos', []))
    if a.json:
        print(json.dumps(salida, ensure_ascii=False, indent=1))
        return 0
    print(f'| Métrica | {os.path.basename(os.path.normpath(a.a))} | {os.path.basename(os.path.normpath(a.b))} | Diferencia (pp) |')
    print('|---|---|---|---|')
    for k, v in salida['metricas'].items():
        f = lambda x: '—' if x is None else util.pct(x, 2)
        print(f'| {k} | {f(v["a"])} | {f(v["b"])} | {"—" if v["diferencia"] is None else util.pp(v["diferencia"])} |')
    print(f'\nJSD de los desenlaces: {util.dec(salida["desenlaces_jsd"], 4)} · de los perfiles: '
          f'{util.dec(salida["perfiles_jsd"], 4)} (umbral 0,05)')
    print(f'Tres fricciones principales: {", ".join(salida["top3"]["a"])} → {", ".join(salida["top3"]["b"])}')
    for r, v in salida['reglas'].items():
        if v['estado'] != 'en las dos':
            print(f'  regla {r}: {v["estado"]}')
    ha, hb = set(salida['hallazgos']['a']), set(salida['hallazgos']['b'])
    for x in sorted(hb - ha):
        print(f'  hallazgo nuevo: {x}')
    for x in sorted(ha - hb):
        print(f'  hallazgo que desaparece: {x}')
    return 0


# --------------------------------------------------------------------------------------------
# calibrar
# --------------------------------------------------------------------------------------------
def cmd_calibrar(a):
    corrida = M.Corrida(a.corrida)
    try:
        m = M.cargar_modelo(corrida.ruta_modelo())
    except M.ErrorModelo as e:
        for x in e.errores:
            print(f'  ✗ {x}')
        return 1
    ruta = a.conteos if os.path.isabs(a.conteos) or os.path.exists(a.conteos) else corrida.ruta(a.conteos)
    import tomllib
    with open(ruta, 'rb') as f:
        conteos = tomllib.load(f)
    if os.path.abspath(ruta) != corrida.ruta('conteos.toml'):
        shutil.copy(ruta, corrida.ruta('conteos.toml'))
    cal = CAL.calibrar(m, conteos)
    for x in cal['avisos']:
        print(f'  ⚠ {x}')
    datos = CAL.a_calibracion_toml(cal)
    CR.escribir(corrida.ruta('calibracion.toml'), util.a_toml(
        datos, 'Parámetros posteriores: los escribe `statfish calibrar` desde conteos.toml.\n'
               'statfish correr los aplica sobre los priors de modelo.toml.'))
    # Efecto en las métricas: p50 del prior contra p50 de la posterior, con la misma población.
    red, cad = R.Red(m), C.Cadena(m)
    fs = MU.compilar_metricas(m)
    US = red.uniformes(random.Random(m.corrida['semilla'] + CR.SEMILLA_HIPOTESIS), min(m.corrida['usuarios_hipotesis'], 20_000))
    t_prior = M.theta_p50(m)
    cambios_p = {pid: r['posterior']['p50'] for pid, r in cal['parametros'].items()}
    cambios_d = {did: [(v, r['posterior']['valores'][v]) for v, _ in m.dist[did].valores]
                 for did, r in cal['distribuciones'].items()}
    t_post = t_prior.con(cambios_p, cambios_d)
    antes = MU.metricas(fs, MU.poblacion(red, cad, m, t_prior, US)['desenlaces'])
    despues = MU.metricas(fs, MU.poblacion(red, cad, m, t_post, US)['desenlaces'])
    informe = {'parametros': cal['parametros'], 'distribuciones': cal['distribuciones'],
               'metricas': {k: {'prior': antes[k], 'posterior': despues[k], 'diferencia': despues[k] - antes[k]}
                            for k in antes}}
    CR.escribir(corrida.ruta('salida', 'calibracion.json'), M.json_estable(informe))
    print('| Parámetro | Prior p50 [p10–p90] | n | Posterior p50 [p10–p90] |')
    print('|---|---|---|---|')
    for pid, r in cal['parametros'].items():
        p, q = r['prior'], r['posterior']
        print(f'| {pid} | {util.pct(p["p50"], 2)} [{util.pct(p["p10"], 2)}–{util.pct(p["p90"], 2)}] | {r["n"]} | '
              f'{util.pct(q["p50"], 2)} [{util.pct(q["p10"], 2)}–{util.pct(q["p90"], 2)}] |')
    for did, r in cal['distribuciones'].items():
        print(f'| {did} (κ {util.dec(r["prior"]["kappa"], 0)} → {util.dec(r["posterior"]["kappa"], 0)}) | '
              + ', '.join(f'{v} {util.pct(p, 1)}' for v, p in r['prior']['valores'].items()) + f' | {r["n"]} | '
              + ', '.join(f'{v} {util.pct(p, 1)}' for v, p in r['posterior']['valores'].items()) + ' |')
    print('\nEfecto en las métricas (p50, misma población):')
    for k, v in informe['metricas'].items():
        print(f'  {k}: {util.pct(v["prior"], 2)} → {util.pct(v["posterior"], 2)} ({util.pp(v["diferencia"])} pp)')
    print('escrito: calibracion.toml, salida/calibracion.json · corre `statfish correr` para el informe calibrado')
    return 0


# --------------------------------------------------------------------------------------------
def _salida_utf8():
    """En Windows la consola suele ser cp1252 y no imprime «✓»: se fuerza UTF-8 en stdout y stderr."""
    for flujo in (sys.stdout, sys.stderr):
        if hasattr(flujo, 'reconfigure') and (flujo.encoding or '').lower().replace('-', '') != 'utf8':
            try:
                flujo.reconfigure(encoding='utf-8', errors='replace')
            except (ValueError, OSError):
                pass


def main(argv=None):
    _salida_utf8()
    p = argparse.ArgumentParser(prog='statfish', description='Motor determinista de Statfish (sin LLM, sin red).')
    sub = p.add_subparsers(dest='comando', required=True)

    s = sub.add_parser('contexto', help='detecta el stack y escribe contexto.toml')
    s.add_argument('repo')
    s.add_argument('--corrida', help='carpeta de la corrida (por defecto <repo>/statfish/<fecha>-<slug>)')
    s.add_argument('--slug')
    s.add_argument('--pregunta', required=True)
    s.add_argument('--pais', default='CL')
    s.add_argument('--publico', default='')
    s.add_argument('--fecha', help='AAAA-MM-DD (por defecto hoy)')
    s.add_argument('--repo-relacionado', action='append', metavar='RUTA',
                   help='otro repo que la corrida puede leer y citar como <carpeta>:archivo:línea (se repite)')
    s.set_defaults(f=cmd_contexto)

    s = sub.add_parser('inventario', help='mide el repo (líneas, bytes, tokens) y reparte la lectura en lotes')
    s.add_argument('repo')
    s.add_argument('--corrida', help='escribe descubrimientos/inventario.json en esa corrida')
    s.add_argument('--presupuesto', type=int, default=INV.PRESUPUESTO_LOTE, help='tokens por lote (explorador)')
    s.add_argument('--max-lotes', type=int, default=INV.MAX_LOTES)
    s.add_argument('--json', action='store_true', help='imprime el inventario sin la lista de archivos')
    s.set_defaults(f=cmd_inventario)

    s = sub.add_parser('escritura', help='confirma que se puede guardar en la corrida, antes de gastar tokens')
    s.add_argument('corrida')
    s.set_defaults(f=cmd_escritura)

    s = sub.add_parser('candidatos', help='busca con reglas fijas dónde puede fallar un flujo')
    s.add_argument('corrida')
    s.add_argument('--flujo', nargs='+', help='archivos o carpetas donde empieza el flujo de la pregunta')
    s.add_argument('--tope', type=int, default=CAN.TOPE_LOTE, help='candidatos por lote')
    s.add_argument('--repo')
    s.set_defaults(f=cmd_candidatos)

    s = sub.add_parser('descubrimientos', help='une los lotes de los exploradores en descubrimientos/*.toml')
    s.add_argument('corrida')
    s.set_defaults(f=cmd_descubrimientos)

    s = sub.add_parser('revision', help='coherencia por jueces: la muestra para los revisores y su consenso')
    s.add_argument('corrida')
    s.add_argument('paso', choices=['muestra', 'consenso'])
    s.add_argument('--raros', type=int, default=10, help='usuarios de cobertura más raros que entran a la muestra')
    s.add_argument('--minimo', type=int, help='jueces que deben coincidir (por defecto, la mayoría)')
    s.set_defaults(f=cmd_revision)

    s = sub.add_parser('pantallas', help='elige los tamaños de pantalla a renderizar (render/pantallas.json)')
    s.add_argument('corrida')
    s.add_argument('--cobertura', type=float, default=0.9, help='parte de la población que deben cubrir')
    s.add_argument('--n', type=int, default=4000, help='usuarios sorteados en p50 para medir la cobertura')
    s.add_argument('--breakpoints', help='anchos de corte, por ejemplo 576,768,992 (por omisión, de entorno.toml)')
    s.add_argument('--tactil', help='dispositivos que se emulan táctiles, por ejemplo movil,tablet')
    s.set_defaults(f=cmd_pantallas)

    s = sub.add_parser('visual', help='revisa el render y resume F16: P(encuentra) de cada elemento')
    s.add_argument('corrida')
    s.set_defaults(f=cmd_visual)

    s = sub.add_parser('patrones', help='patrones del catálogo que aplican al contexto')
    s.add_argument('corrida')
    s.add_argument('--buscar', action='store_true', help='busca las pistas de cada patrón en el repo')
    s.add_argument('--repo')
    s.add_argument('--catalogo', help=argparse.SUPPRESS)
    s.add_argument('--json', action='store_true')
    s.set_defaults(f=cmd_patrones)

    s = sub.add_parser('anclas', help='lista el registro de anclas y avisa las vencidas')
    s.add_argument('--pais')
    s.add_argument('--corrida')
    s.add_argument('--copiar', action='store_true', help='copia a la corrida las anclas que usa y le faltan')
    s.add_argument('--hoy', help='AAAA-MM-DD (por defecto hoy)')
    s.add_argument('--estricto', action='store_true', help='sale con 1 si hay anclas vencidas')
    s.add_argument('--registro', help=argparse.SUPPRESS)
    s.set_defaults(f=cmd_anclas)

    s = sub.add_parser('evidencia', help='verifica cada cita contra el commit actual')
    s.add_argument('corrida')
    s.add_argument('--repo')
    s.set_defaults(f=cmd_evidencia)

    s = sub.add_parser('validar', help='revisa el modelo: esquema, sumas, restricciones y ramas')
    s.add_argument('corrida')
    s.add_argument('--parcial', action='store_true', help='acepta un modelo a medias y lista lo que falta')
    s.set_defaults(f=cmd_validar)

    s = sub.add_parser('elicitar', help='junta las K elicitaciones independientes')
    ss = s.add_subparsers(dest='sub', required=True)
    s2 = ss.add_parser('combinar')
    s2.add_argument('corrida')
    s2.add_argument('--toml', action='store_true', help='imprime los bloques para modelo.toml')
    s2.set_defaults(f=cmd_elicitar)

    s = sub.add_parser('correr', help='calcula usuarios, trazas, resultados, informe y manifiesto')
    s.add_argument('corrida')
    s.add_argument('--semilla', type=int)
    s.add_argument('--rapido', action='store_true', help='poblaciones más chicas, para iterar')
    s.add_argument('--repo')
    s.set_defaults(f=cmd_correr)

    s = sub.add_parser('reproducir', help='recalcula y compara byte a byte; verifica la evidencia')
    s.add_argument('corrida')
    s.add_argument('--repo')
    s.set_defaults(f=cmd_reproducir)

    s = sub.add_parser('comparar', help='diferencias entre dos corridas')
    s.add_argument('a')
    s.add_argument('b')
    s.add_argument('--json', action='store_true')
    s.set_defaults(f=cmd_comparar)

    s = sub.add_parser('calibrar', help='actualiza los parámetros con conteos reales (conjugada)')
    s.add_argument('corrida')
    s.add_argument('--conteos', required=True)
    s.set_defaults(f=cmd_calibrar)

    a = p.parse_args(argv)
    try:
        return a.f(a) or 0
    except M.ErrorModelo as e:
        for x in e.errores:
            print(f'  ✗ {x}', file=sys.stderr)
        return 1
    except FileNotFoundError as e:
        _err(f'no existe {e.filename}')
        return 1


if __name__ == '__main__':
    sys.exit(main())
