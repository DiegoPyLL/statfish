# Comandos del motor

Claude Code usa estas órdenes durante una corrida. También puedes correrlas tú, dentro de Claude Code o por la ruta del motor, como explica [Usar el motor sin Claude Code](instalar.md#usar-el-motor-sin-claude-code).

En todas, `<corrida>` es la carpeta de una corrida, como `statfish/2026-12-03-agendar`. Salen con código 0 si todo está bien y con 1 si hay errores. Cada una muestra su ayuda con `--help`.

## `contexto`

Empieza una corrida: detecta las tecnologías, crea la carpeta con sus plantillas y mide el repositorio.

```bash
statfish contexto . --slug agendar --pregunta "¿Quién no logra agendar?" --pais CL
```

| Opción | Qué hace |
|---|---|
| `--pregunta` | La pregunta de la corrida. Es obligatoria |
| `--slug` | El nombre corto de la carpeta: `statfish/<fecha>-<slug>` |
| `--corrida` | Otra carpeta, en lugar de la que arma `--slug` |
| `--pais` | El país de las cifras públicas. Por defecto, `CL` |
| `--publico` | A quién le habla el producto |
| `--fecha` | La fecha de la corrida, `AAAA-MM-DD`. Por defecto, hoy |

## `inventario`

Mide el repositorio y reparte la lectura en lotes, sin crear una corrida.

```bash
statfish inventario .
```

| Opción | Qué hace |
|---|---|
| `--corrida` | Guarda el inventario en esa corrida |
| `--presupuesto` | Los tokens que caben en un lote. Por defecto, 50.000 |
| `--max-lotes` | Cuántos lotes como máximo. Por defecto, 8 |
| `--json` | Imprime el resumen en JSON, sin la lista de archivos |

## `descubrimientos`

Une lo que encontró cada explorador en `descubrimientos/*.toml`. Lo que no trae evidencia queda fuera.

```bash
statfish descubrimientos <corrida>
```

## `patrones`

Lista los patrones del catálogo que aplican a tus tecnologías, con lo que hay que mirar en cada uno.

```bash
statfish patrones <corrida> --buscar
```

| Opción | Qué hace |
|---|---|
| `--buscar` | Busca las pistas de cada patrón en el código |
| `--repo` | La ruta del repositorio, si se movió |
| `--json` | Imprime la lista en JSON |

## `anclas`

Muestra las cifras públicas del registro y cuáles vencieron.

```bash
statfish anclas --pais CL --corrida <corrida> --copiar
```

| Opción | Qué hace |
|---|---|
| `--pais` | Solo las de ese país |
| `--corrida` | Muestra cuáles usa esa corrida |
| `--copiar` | Copia a la corrida las que usa y le faltan |
| `--hoy` | Revisa el vencimiento a otra fecha, `AAAA-MM-DD` |
| `--estricto` | Sale con código 1 si hay alguna vencida |

## `evidencia`

Busca cada cita en el código y dice si sigue vigente, si se movió o si venció.

```bash
statfish evidencia <corrida>
```

| Opción | Qué hace |
|---|---|
| `--repo` | La ruta del repositorio, si se movió |

## `validar`

Revisa `modelo.toml`: el formato, que las probabilidades sumen 1, las restricciones, la coherencia y las fuentes.

```bash
statfish validar <corrida>
```

Un `✗` es un error y hay que corregirlo. Un `⚠` es un aviso.

## `elicitar`

Junta las respuestas independientes de los elicitadores en un solo rango por supuesto, y avisa cuando no coinciden.

```bash
statfish elicitar combinar <corrida> --toml
```

| Opción | Qué hace |
|---|---|
| `--toml` | Imprime los bloques listos para pegar en `modelo.toml` |

## `revision`

Prepara la muestra de personas para los revisores y después reúne sus marcas.

```bash
statfish revision <corrida> muestra
statfish revision <corrida> consenso
```

| Opción | Qué hace |
|---|---|
| `--raros` | Cuántas personas poco comunes entran a la muestra. Por defecto, 10 |
| `--minimo` | Cuántos revisores deben coincidir. Por defecto, la mayoría |

## `pantallas`

Elige los tamaños de pantalla que cubren a la población y prepara el guion del render.

```bash
statfish pantallas <corrida>
```

| Opción | Qué hace |
|---|---|
| `--cobertura` | La parte de la población que deben cubrir. Por defecto, 0.9 |
| `--n` | Cuántas personas se sortean para medir la cobertura. Por defecto, 4.000 |
| `--breakpoints` | Los anchos de corte, como `576,768,992`. Por defecto, los que encontró en el código |
| `--tactil` | Los dispositivos que se abren como táctiles, como `movil,tablet` |

## `statfish-render`

Abre cada pantalla del guion con Playwright, la captura y la mide. Es un programa aparte, en Node.

```bash
node plugins/statfish/bin/statfish-render <corrida> --url http://127.0.0.1:8000/
```

| Opción | Qué hace |
|---|---|
| `--url` | La raíz de tu producto: un servidor o una carpeta `file://`. Es obligatoria |
| `--repo` | El repositorio donde buscar Playwright primero |
| `--navegador` | La ruta de un Chromium ya instalado |
| `--pantalla` | Solo esa pantalla del guion |
| `--ventana` | Solo ese tamaño, como `360x800` |

Sale con código 2 si no encuentra Playwright.

## `visual`

Resume la probabilidad de encontrar cada elemento y escribe las imágenes en `salida/visual/`.

```bash
statfish visual <corrida>
```

## `correr`

Sortea la población, calcula los resultados y escribe el informe, las planillas y el manifiesto.

```bash
statfish correr <corrida>
```

| Opción | Qué hace |
|---|---|
| `--rapido` | Usa poblaciones más chicas, para iterar. El manifiesto lo deja anotado |
| `--semilla` | Usa otra semilla, sin cambiar el modelo |
| `--repo` | La ruta del repositorio, si se movió |

## `reproducir`

Recalcula una corrida y la compara byte a byte con la guardada. Ver [Reproducir y comparar](reproducir.md).

```bash
statfish reproducir <corrida>
```

| Opción | Qué hace |
|---|---|
| `--repo` | La ruta del repositorio, si se movió |

## `comparar`

Muestra las diferencias entre dos corridas: métricas, perfiles, reglas y hallazgos.

```bash
statfish comparar <corrida-a> <corrida-b>
```

| Opción | Qué hace |
|---|---|
| `--json` | Imprime la comparación en JSON |

## `calibrar`

Corrige los supuestos con conteos reales. Ver [Calibrar con datos reales](calibrar.md).

```bash
statfish calibrar <corrida> --conteos conteos.toml
```

| Opción | Qué hace |
|---|---|
| `--conteos` | El archivo con los conteos. Es obligatoria |
