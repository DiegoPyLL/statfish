# Problemas frecuentes

## Claude Code no encuentra `/statfish:simular`

El plugin se carga al abrir la sesión. Reinicia Claude Code y revisa que aparezca activo:

```bash
claude plugin list
```

Si lo instalaste con `--scope project`, solo existe en ese repositorio.

## `statfish: Python 3.9.6 < 3.11`

El `python3` de tu sistema es anterior a 3.11. Instala una versión más nueva y comprueba que `python3 --version` la muestre en la misma terminal donde abres Claude Code.

## `command not found: statfish`

La orden `statfish` solo existe dentro de Claude Code, con el plugin activo. En otra terminal, llama al motor por su ruta, como explica [Usar el motor sin Claude Code](instalar.md#usar-el-motor-sin-claude-code).

## La corrida no puede escribir sus archivos

La corrida prueba si puede guardar antes de gastar, y otra vez antes de escribir el modelo. Se detiene si le niegas el permiso para escribir en `statfish/`. Autoriza la escritura en esa carpeta y vuelve a empezar. Statfish no escribe en ninguna otra.

Si das el permiso al lanzar Claude Code, escribe la ruta absoluta de tu repositorio, con `//` adelante:

```bash
claude --allowedTools "Write(//ruta/a/tu-repo/statfish/**)"
```

Un permiso relativo, como `Write(statfish/**)`, se resuelve desde la carpeta en que está Claude Code en ese momento. Si cambia de carpeta, por ejemplo a la de la corrida, el mismo permiso apunta a otro lugar y cada escritura se niega, también la de los subagentes. El skill pide trabajar desde la raíz del repositorio, pero el permiso absoluto vale desde cualquier carpeta.

## `las ramas suman 0.5, no 1`

```text
  ✗ estado portada (p50): las ramas suman 0.5, no 1
```

En ese estado de `modelo.toml` falta una salida, o dos probabilidades no son complementarias. Escribe una como `q` y la otra como `1 - q`, no como números redondeados.

## `no está copiada en anclas/`

El modelo usa una cifra pública que la corrida no guardó. Cópiala:

```bash
statfish anclas --corrida statfish/2026-12-03-agendar --copiar
```

## `hay marcadores que no se resuelven`

```text
statfish: hay marcadores que no se resuelven:
  ✗ «robustez.top1_perdida.R1»: no existe «R1»
```

El texto de `lectura.md` o `hallazgos.toml` pide una cifra que ya no existe. Pasa al cambiar el modelo o al calibrar: en este ejemplo, `R1` dejó de quedar primera en algún sorteo. Corrige o borra esa frase y vuelve a correr.

## `parece una cifra escrita a mano`

Es un aviso, no un error. Las cifras de `lectura.md` van como marcadores para que se actualicen solas. Los formatos están en [Informe y marcadores](../../../plugins/statfish/referencias/informe.md).

## Una cita sale `desplazada` o `vencida`

El código cambió desde la corrida. Una cita desplazada trae su ubicación nueva, y basta con copiarla:

```text
  ✗ app.js:3 [desplazada → app.js:12] el texto se movió — modelo.toml.reglas[R1].evidencia[0]
```

Una vencida ya no está en el código. Revisa si la fricción se arregló antes de borrarla.

## `la corrida no tiene manifiesto.json`

Solo se puede reproducir una corrida terminada. Complétala con `statfish correr`, sin `--rapido`.

## `no encuentro Playwright`

El render necesita Playwright y no lo instala por su cuenta. El mensaje trae la orden exacta para tu sistema. También puedes seguir sin render: la corrida termina igual. Ver [Render de pantallas](render.md#instalar-playwright).

## Una fricción sale `no_comprobable`

El comprobador no pudo concluir nada, y el motivo dice por qué. Lo más común es que el flujo normal no llegue porque envía un formulario que el guion no simula:

```text
R4: no_comprobable · el flujo normal no llega: […]. Envía POST /api/solicitud y el guion no lo simula
```

Agrega esa respuesta en `simular`. Si el motivo es un selector, corrígelo en `pasos`. Ver [Comprobar fricciones](../../../plugins/statfish/referencias/comprobacion.md).

## `la comprobación dice que no ocurre, pero resta usuarios`

El navegador mostró que la fricción no existe y el modelo la sigue contando. Quita esa rama del modelo. Si crees que el guion está mal, corrígelo y vuelve a comprobar.

## Un elemento sale con 0 % y en la pantalla se ve

El selector del guion apunta a otro elemento, o algo lo tapa en ese tamaño. Abre la imagen en `salida/visual/` y mira dónde quedó el recuadro. Si la medida es correcta, encontraste una fricción.

## El resultado cambia entre dos corridas completas

El motor da siempre lo mismo con el mismo `modelo.toml`. Si pides `/statfish:simular` dos veces, en cambio, Claude Code vuelve a leer el código y puede armar un modelo algo distinto. Usa `statfish comparar` para ver cuánto cambió, y `statfish reproducir` para confirmar una corrida.

## No está tu problema

Abre un [issue en GitHub](https://github.com/DiegoPyLL/statfish/issues) con la orden que usaste, su salida y la versión del plugin. Quita antes lo que no quieras publicar.
