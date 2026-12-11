# Statfish (plugin de Claude Code)

**Español** · [English](README.en.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [简体中文](README.zh.md) · [日本語](README.ja.md)

Statfish simula usuarios de un producto **a partir de su código**. Responde quién no logra qué, en qué paso y
por qué, y qué cambia si se arregla.

El trabajo se divide en dos:

- **El agente** reparte la lectura del repo entre exploradores, junta lo descubierto con evidencia
  `archivo:línea`, arma las personas y verbaliza priors con rango.
- **El motor** (`statfish`, Python sin dependencias) arma una red de personas y una cadena de uso, crea
  usuarios con cobertura por pares y calcula los desenlaces exactos, la incertidumbre, la sensibilidad y las
  hipótesis. También dice, por perfil, quién logra su objetivo, quién llega por otra ruta, quién termina en otro
  objetivo y quién no logra nada. Con `[contagio]`, suma el boca a boca: cada persona puede contar cómo le fue a
  quienes llegan después.
- **El render** (opcional) abre cada pantalla con Playwright en los tamaños que cubren a la mayoría y mide dónde
  queda cada elemento. Con eso el motor calcula la probabilidad de encontrarlo y un mapa de calor.

Ninguna cifra del informe se escribe a mano y la misma semilla da los mismos bytes.

## Requisitos

- Claude Code con soporte de plugins.
- Python 3.11 o más (usa `tomllib`). El motor no usa la red.
- Para el render, que es opcional: Node 18 o más y Playwright (`playwright` o `playwright-core`). Se busca en el
  repo analizado y en la caché de Statfish. El skill pide confirmación antes de instalarlo y antes de levantar un
  servidor.

## Uso

```text
/statfish:simular "¿Quién no logra contactar, en qué paso y por qué?"
```

El skill recorre las etapas 0 a 7 (inventario, exploración, descubrimientos, personas, coherencia, render, cadena y
objetivos, resultados y calibración) y deja todo en `<repo>/statfish/<fecha>-<slug>/`: descubrimientos, modelo,
render, evidencia, usuarios, trazas, `informe.md`, `informe.html`, `salida/perfiles.csv`, `salida/usuarios.csv` y
`manifiesto.json`.

El informe, los borradores de issue y los mensajes salen en el idioma de la pregunta: español, inglés, portugués,
francés, alemán, chino o japonés. Las instrucciones de los skills y los agentes, los comandos y las claves de los
TOML siguen en español, porque son el contrato.

| Skill | Para qué |
|---|---|
| `/statfish:simular` | La corrida completa; Claude también lo usa solo cuando corresponde |
| `/statfish:reproducir` | Recalcula y compara byte a byte; verifica la evidencia contra el commit actual |
| `/statfish:calibrar` | Actualiza los priors con conteos reales sin datos personales |
| `/statfish:patron` | Promueve un hallazgo confirmado al catálogo compartido |

Los agentes trabajan con contexto limpio y el skill los lanza en paralelo:

| Agente | Para qué |
|---|---|
| `statfish:explorador` | Lee un lote del inventario y devuelve lo descubierto en JSON, con evidencia; uno por lote |
| `statfish:elicitador` | Verbaliza priors con rango; K = 5 veces |
| `statfish:revisor` | Marca las personas que no tienen sentido, como imposibles o improbables; tres jueces, cuenta lo que marcan al menos dos |

## El motor

`statfish` queda en el PATH mientras el plugin está activo. También corre sin Claude Code:

```bash
bin/statfish validar <corrida>
bin/statfish correr <corrida> [--rapido]
bin/statfish reproducir <corrida>
```

| Comando | Qué hace |
|---|---|
| `contexto` | Detecta el stack, crea la corrida y mide el repo |
| `inventario` | Mide el repo (líneas, bytes, tokens) y reparte la lectura en lotes |
| `descubrimientos` | Une los lotes de los exploradores en `descubrimientos/*.toml` |
| `revision muestra`, `revision consenso` | La muestra de personas para los revisores y el consenso de sus marcas |
| `pantallas` | Elige los tamaños a renderizar y escribe el guion del render |
| `visual` | Revisa el render y resume la probabilidad de encontrar cada elemento (F16) |
| `patrones` | Checklist del catálogo para ese contexto |
| `anclas` | Registro de cifras públicas y su vigencia |
| `evidencia` | Verifica cada cita contra el commit |
| `validar` | Esquema, sumas, restricciones y ramas |
| `elicitar combinar` | Junta las K elicitaciones (mezcla y divergencia de Jensen-Shannon) |
| `correr` | Usuarios, trazas, resultados, informes, planillas y manifiesto |
| `reproducir` | Recalcula y compara byte a byte |
| `comparar` | Diferencias entre dos corridas |
| `calibrar` | Actualización conjugada con conteos |

El render va aparte, porque necesita Node y Playwright:

```bash
bin/statfish-render <corrida> --url <raíz del producto> [--repo <repo>] [--navegador <ruta de chromium>]
```

`--url` puede ser un servidor local, un preview o la carpeta de un sitio estático (`file://`). Deja
`render/<pantalla>/<ancho>x<alto>.png` y `.json`. El motor solo lee esos JSON, así que `reproducir` sigue sin red y
sin Node. Después, `statfish visual` y `statfish correr` dejan cada campo como imagen en
`salida/visual/<pantalla>/<ancho>x<alto>.png`: la captura con la atención encima y P(encuentra) de cada elemento.

## Qué hay aquí

| Carpeta | Qué guarda |
|---|---|
| `skills/` | Los cuatro skills |
| `agents/` | Los agentes `explorador`, `elicitador` y `revisor` |
| `bin/` | Los lanzadores del motor (`statfish`), del render (`statfish-render`) y del comprobador (`statfish-comprobar`) |
| `motor/statfish/` | El motor |
| `render/` | Los scripts de Playwright que usan `statfish-render` y `statfish-comprobar` |
| `referencias/` | Método, fórmulas F1 a F20, formato del modelo, expresiones, comprobación, fuentes e informe |
| `datos/anclas/` | Registro de anclas |
| `datos/patrones/` | Catálogo de descubrimientos que crece con cada proyecto |
| `datos/idiomas/` | Las traducciones de lo que el motor le escribe a la gente, una por idioma |
| `plantillas/` | Lo que copia `statfish contexto` |
| `evals/` | Casos de `claude plugin eval` |

En el repositorio está además `banco/`: un sitio ficticio con defectos plantados para medir Statfish, y una corrida
completa sobre él, que es el caso de regresión.
