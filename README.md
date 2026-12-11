<h1><img src="web/public/og-es.png" alt="Statfish"></h1>

**Español** · [English](README.en.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [简体中文](README.zh.md) · [日本語](README.ja.md)

La alternativa de un solo agente a MiroFish. Un agente recorre el código de un producto con evidencia
`archivo:línea`, y un motor determinista arma con eso dos piezas: P(perfil), una red bayesiana, y P(flujo |
perfil), una cadena de Markov de uso. Después crea usuarios y los hace recorrer el producto.

Responde «¿quién no logra qué, en qué paso y por qué, y qué cambia si cambio el código?» con cifras
reproducibles, presentadas como prior con intervalo y nunca como pronóstico.

## Instalación

Se hace una vez por persona:

```bash
claude plugin marketplace add DiegoPyLL/statfish
claude plugin install statfish@statfish
```

Necesita Python 3.11 o más.

## Uso

En cualquier repo:

```text
/statfish:simular "¿Quién no logra contactar, en qué paso y por qué?"
```

Para recalcular una corrida sin Claude Code ni ningún LLM:

```bash
plugins/statfish/bin/statfish reproducir <repo>/statfish/<corrida>
```

El informe sale en el idioma de la pregunta: español, inglés, portugués, francés, alemán, chino o japonés. El sitio y su documentación están en esos mismos siete idiomas.

El plugin, sus skills y sus comandos se describen en [plugins/statfish/README.md](plugins/statfish/README.md).

## Estructura

Monorepo con dos piezas que no comparten código: el plugin, en Python y sin dependencias, y su sitio, en React
y Vite. La documentación del sitio publica las referencias de `plugins/statfish/referencias/`. El marketplace se
queda en la raíz porque `claude plugin marketplace add DiegoPyLL/statfish` lo busca ahí.

| Ruta | Qué es |
|---|---|
| `.claude-plugin/marketplace.json` | Este repo es el marketplace |
| `plugins/statfish/` | El plugin: skills, agente, motor, referencias, datos, plantillas y evals. Es lo único que se instala |
| `tests/` | Pruebas del plugin, `python3 -m unittest` (no viajan con el plugin) |
| `banco/` | Un sitio con defectos plantados para medir Statfish, y el caso de regresión. Ver [banco/README.md](banco/README.md) |
| `web/` | La landing y la documentación: React 19 y Vite, prerenderizadas a HTML estático. Sus reglas están en [web/CLAUDE.md](web/CLAUDE.md) |
| `docs/` | Compartido: [viabilidad](docs/viabilidad.md), [plan de la herramienta](docs/plan-herramienta.md) y la [guía de marca](docs/marca/identidad.html), con la foto original de Óscar |

## Desarrollo

### Plugin

```bash
claude --plugin-dir ./plugins/statfish            # probar el plugin sin instalarlo
claude plugin validate ./ --strict                # marketplace
claude plugin validate ./plugins/statfish --strict
cd tests && python3 -m unittest                   # unos 10 s; con Playwright en la caché de Statfish, suma el navegador
STATFISH_LENTO=1 python3 -m unittest              # comprueba además los dos sitios del banco en Chromium (2 min)
plugins/statfish/bin/statfish reproducir banco/corrida
claude plugin eval ./plugins/statfish --scaffold --allow-tools Bash --runs 1 --no-publish
```

`banco/corrida` es el caso de regresión: si sus bytes cambian, cambió una fórmula. Para medir si un cambio mejora lo que
Statfish encuentra, ver [banco/README.md](banco/README.md).

### Web

```bash
git submodule update --init   # las skills de diseño de la web (impeccable, emil), una vez por clon
cd web
pnpm install
pnpm dev                      # servidor de desarrollo
pnpm test                     # pruebas, con 100 % de cobertura
pnpm build                    # HTML prerenderizado en web/dist/
```

La web se publica desde `web/dist/`: en el hosting, el directorio raíz del proyecto es `web`. Para trabajar su
diseño con las skills, abre Claude Code en `web/` (o usa `/cd web`), que es donde se cargan.

## Licencia

El código y la documentación van con licencia [MIT](LICENSE). No cubre lo que es de terceros, que conserva la suya:

| Qué | Licencia |
|---|---|
| Fotos de Óscar (`web/public/oscar-*`, `favicon.svg`, `og-*.png`, `docs/marca/oscar-pexels-15431850.jpg`) | [Licencia de Pexels](https://www.pexels.com/license/), foto de Daniel Franco |
| Foto del óscar del pie (`web/public/astronotus-pie-*`) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/deed.es), de Jón Helgi Jónsson en Wikimedia Commons |
