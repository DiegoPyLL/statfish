# Instalar, actualizar y quitar

## Requisitos

| Qué | Para qué |
|---|---|
| Claude Code, con soporte de plugins | Leer el código y conducir la corrida |
| Python 3.11 o más | El motor. No instala dependencias |
| Node 18 o más, con Playwright | Solo para el [render de pantallas](render.md), que es opcional |

Comprueba tu versión de Python antes de empezar:

```bash
python3 --version
```

## Instalar

En la terminal, una vez por persona:

```bash
claude plugin marketplace add DiegoPyLL/statfish
claude plugin install statfish@statfish
```

Desde Claude Code 2.1.275 basta con una orden, que agrega el marketplace si falta:

```bash
claude plugin install statfish --marketplace DiegoPyLL/statfish
```

Después abre una sesión nueva de Claude Code en el repositorio que quieres analizar. Si ya tenías una abierta, reiníciala para que cargue el plugin.

Por defecto queda instalado para ti, en todos tus proyectos. Con `--scope project` queda activo solo en el repositorio actual.

## Comprobar que quedó bien

```bash
claude plugin details statfish
```

Debe mostrar cuatro skills (`calibrar`, `patron`, `reproducir` y `simular`) y tres agentes (`elicitador`, `explorador` y `revisor`).

## Actualizar

```bash
claude plugin marketplace update statfish
claude plugin update statfish@statfish
```

Reinicia Claude Code para aplicar la versión nueva. Tus corridas no cambian: cada una guarda en su manifiesto la versión del motor con que se calculó.

## Quitar

```bash
claude plugin uninstall statfish@statfish
claude plugin marketplace remove statfish
```

Las carpetas `statfish/` de tus repositorios se quedan. Son tuyas y puedes borrarlas cuando quieras.

## Usar el motor sin Claude Code

El motor es un programa de Python que corre solo. Sirve para recalcular una corrida en otra máquina o en integración continua. Clona el repositorio y llámalo por su ruta:

```bash
git clone https://github.com/DiegoPyLL/statfish
python3 statfish/plugins/statfish/bin/statfish --help
```

Dentro de Claude Code, con el plugin activo, basta con escribir `statfish`. En Windows, usa `python` en lugar de `python3`.
