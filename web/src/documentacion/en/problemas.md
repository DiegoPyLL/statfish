# Common problems

## Claude Code does not find `/statfish:simular`

The plugin loads when the session opens. Restart Claude Code and check that it shows as active:

```bash
claude plugin list
```

If you installed it with `--scope project`, it only exists in that repository.

## `statfish: Python 3.9.6 < 3.11`

The `python3` on your system is older than 3.11. Install a newer version and check that `python3 --version` shows it in the same terminal where you open Claude Code.

## `command not found: statfish`

The `statfish` command only exists inside Claude Code, with the plugin active. In another terminal, call the engine by its path, as explained in [Use the engine without Claude Code](instalar.md#usar-el-motor-sin-claude-code).

## The run cannot write its files

The run checks whether it can save before spending, and again before writing the model. It stops if you deny it permission to write in `statfish/`. Allow writing in that folder and start again. Statfish writes in no other folder.

If you grant the permission when launching Claude Code, write the absolute path of your repository, with `//` in front:

```bash
claude --allowedTools "Write(//path/to/your-repo/statfish/**)"
```

A relative permission, such as `Write(statfish/**)`, is resolved from the folder Claude Code is in at that moment. If it changes folder, for example to the run’s folder, the same permission points somewhere else and every write is denied, including those of the subagents. The skill asks to work from the root of the repository, but the absolute permission works from any folder.

## `the branches add up to 0.5, not 1`

```text
  ✗ state portada (p50): the branches add up to 0.5, not 1
```

That state in `modelo.toml` is missing an exit, or two probabilities are not complementary. Write one as `q` and the other as `1 - q`, not as rounded numbers.

## `it is not copied in anclas/`

The model uses a public figure that the run did not save. Copy it:

```bash
statfish anclas --corrida statfish/2026-12-03-agendar --copiar
```

## `there are markers that do not resolve`

```text
statfish: there are markers that do not resolve:
  ✗ «robustez.top1_perdida.R1»: «R1» does not exist
```

The text of `lectura.md` or `hallazgos.toml` asks for a figure that no longer exists. It happens after changing the model or calibrating: in this example, `R1` stopped coming first in some draw. Fix or delete that sentence and run again.

## `looks like a figure written by hand`

It is a warning, not an error. The figures in `lectura.md` go in as markers so that they update on their own. The formats are in [Report and markers](../../../plugins/statfish/referencias/informe.md).

## A citation comes out `desplazada` or `vencida`

The code changed since the run. A moved citation brings its new location, and copying it is enough:

```text
  ✗ app.js:3 [moved → app.js:12] the text moved — modelo.toml.reglas[R1].evidencia[0]
```

An expired one is no longer in the code. Check whether the friction was fixed before deleting it.

## `the run has no manifiesto.json`

Only a finished run can be reproduced. Complete it with `statfish correr`, without `--rapido`.

## `I cannot find Playwright`

Rendering needs Playwright and does not install it on its own. The message carries the exact command for your system. You can also go on without rendering: the run finishes all the same. See [Screen rendering](render.md#instalar-playwright).

## A friction comes out `no_comprobable`

The checker could not conclude anything, and the reason says why. Most often the normal flow does not get there because it submits a form that the script does not simulate:

```text
R4: no_comprobable · the normal flow does not get there: […]. It sends POST /api/solicitud and the script does not simulate it
```

Add that response in `simular`. If the reason is a selector, fix it in `pasos`. See [Check frictions](../../../plugins/statfish/referencias/comprobacion.md).

## `the check says it does not happen, but it takes users away`

The browser showed that the friction does not exist and the model still counts it. Remove that branch from the model. If you think the script is wrong, fix it and check again.

## An element shows 0% and is visible on the screen

The script’s selector points to another element, or something covers it at that size. Open the image in `salida/visual/` and look at where the box landed. If the measurement is right, you found a friction.

## The result changes between two full runs

The engine always gives the same result with the same `modelo.toml`. If you ask for `/statfish:simular` twice, however, Claude Code reads the code again and may build a slightly different model. Use `statfish comparar` to see how much it changed, and `statfish reproducir` to confirm a run.

## Your problem is not here

Open an [issue on GitHub](https://github.com/DiegoPyLL/statfish/issues) with the command you used, its output and the plugin version. Remove first anything you do not want to publish.
