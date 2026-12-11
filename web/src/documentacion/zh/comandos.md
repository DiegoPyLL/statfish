# 引擎命令

Claude Code 在运行过程中使用这些命令。你也可以自己执行它们，在 Claude Code 中或通过引擎的路径执行，详见[不用 Claude Code 使用引擎](instalar.md#usar-el-motor-sin-claude-code)。

在所有命令中，`<corrida>` 都是一次运行的文件夹，例如 `statfish/2026-12-03-agendar`。一切正常时以代码 0 退出，有错误时以代码 1 退出。每条命令都可以用 `--help` 查看帮助。

消息使用运行的语言。不属于某次运行的消息（例如帮助）使用你系统的语言。要换一种语言，请设置 `STATFISH_IDIOMA`，例如 `STATFISH_IDIOMA=en`。

## `contexto`

开始一次运行：检测所用技术，创建带模板的文件夹，并测量仓库。

```bash
statfish contexto . --slug agendar --pregunta "谁没能预约成功？" --pais CL
```

| 选项 | 作用 |
|---|---|
| `--pregunta` | 本次运行的问题。必填 |
| `--slug` | 文件夹的短名称：`statfish/<fecha>-<slug>` |
| `--corrida` | 另一个文件夹，代替由 `--slug` 生成的文件夹 |
| `--pais` | 公开数据所属的国家。默认为 `CL` |
| `--publico` | 产品面向的人群 |
| `--idioma` | 报告、issue 草稿和消息使用的语言：`es`、`en`、`pt`、`fr`、`de`、`zh` 或 `ja`。默认为 `es` |
| `--fecha` | 运行的日期，格式为 `AAAA-MM-DD`。默认为今天 |
| `--repo-relacionado` | 运行可以读取和引用的另一个仓库，例如后端的仓库。可以重复，每个仓库一次。它的引用在前面带有文件夹名，例如 `backend:migraciones/002.sql:14`，它的 commit 会记录在 `contexto.toml` 中 |

## `inventario`

测量仓库并把阅读任务分成批次，不创建运行。测试文件最后读取：只有批次还有空间时才放进去，否则只留在索引中。摘要会说明其中有多少 token 被排除在外。

```bash
statfish inventario .
```

| 选项 | 作用 |
|---|---|
| `--corrida` | 把清单保存到这次运行中 |
| `--presupuesto` | 一个批次能容纳的 token 数。默认为 50,000 |
| `--max-lotes` | 最多多少个批次。默认为 8 |
| `--json` | 以 JSON 输出摘要，不含文件列表 |

## `escritura`

在消耗 token 之前，确认 Claude Code 和引擎能够在运行中保存文件。Claude Code 会先留下一个测试文件 `prueba-escritura.txt`，这条命令检查后将其删除。运行在写入模型之前会再做一次。

```bash
statfish escritura <corrida>
```

## `candidatos`

用固定规则查找流程可能出错的地方：被捕获的错误、4xx 和 5xx 响应、校验、等待以及第三方脚本。每个探索代理都要回答自己的那些候选。

```bash
statfish candidatos <corrida> --flujo src/pages/Contacto.jsx
```

| 选项 | 作用 |
|---|---|
| `--flujo` | 流程开始的文件或文件夹。引擎会追踪它们的 import，其余部分不计入。在 Swift、Kotlin、Java、C# 和 Go 中，import 指向的是模块而不是文件，引擎会追踪每个文件提到的类型和函数，最多 3 步。它还会加入包裹入口的部分，例如 app 和路由，向上最多 3 层 import。摘要会说明追踪了哪些语言以及如何追踪 |
| `--tope` | 每个批次最多多少个候选。默认为 80。放不下的会在输出中说明 |
| `--repo` | 仓库的路径（如果它被移动过） |

## `descubrimientos`

把每个探索代理的发现合并到 `descubrimientos/*.toml` 中。没有证据的内容不计入。它还会列出缺少的批次和尚未回答的候选。

```bash
statfish descubrimientos <corrida>
```

## `patrones`

列出目录中适用于你所用技术的模式，以及每个模式需要查看的内容。

```bash
statfish patrones <corrida> --buscar
```

| 选项 | 作用 |
|---|---|
| `--buscar` | 在代码中查找每个模式的线索 |
| `--repo` | 仓库的路径（如果它被移动过） |
| `--json` | 以 JSON 输出列表 |

## `anclas`

显示登记中的公开数字，以及哪些已经过期。

```bash
statfish anclas --pais CL --corrida <corrida> --copiar
```

| 选项 | 作用 |
|---|---|
| `--pais` | 只显示该国家的锚点 |
| `--corrida` | 显示这次运行用到了哪些 |
| `--copiar` | 把运行用到但缺少的锚点复制进去 |
| `--hoy` | 按另一个日期检查有效期，格式为 `AAAA-MM-DD` |
| `--estricto` | 只要有一个过期，就以代码 1 退出 |

## `evidencia`

在代码中查找每条引用，说明它是否仍然有效、是否移动了位置或是否已经过期。相关仓库的引用在那个仓库中查找。它还会标出只是注释的引用：注释说的是某人的想法，而不是代码的行为。对于没有其他证据的摩擦点，`validar` 会给出提醒。

```bash
statfish evidencia <corrida>
```

| 选项 | 作用 |
|---|---|
| `--repo` | 仓库的路径（如果它被移动过） |

## `validar`

检查模型，无论它在 `modelo.toml` 中还是分成多个部分放在 `modelo/` 中：格式、概率之和是否为 1、约束、一致性和来源。

```bash
statfish validar <corrida>
```

| 选项 | 作用 |
|---|---|
| `--parcial` | 接受未完成的模型：检查已写的部分并列出缺少的部分 |

`✗` 是错误，必须修正。`⚠` 是提醒。探索代理回答为规则的每个候选，都必须被模型中的某条规则引用，或者在 `recorrido.toml` 中注明理由后舍弃。如果做了[验证](../../../plugins/statfish/referencias/comprobacion.md)，没有发生的摩擦点就不能让用户流失。

## `elicitar`

把各个引出代理的独立回答合并为每个假设的单一范围，并在它们不一致时给出提醒。

```bash
statfish elicitar combinar <corrida> --toml
```

| 选项 | 作用 |
|---|---|
| `--toml` | 输出可直接粘贴到 `modelo.toml` 的块 |

## `revision`

为审阅代理准备人物样本，之后汇总他们的标记。

```bash
statfish revision <corrida> muestra
statfish revision <corrida> consenso
```

| 选项 | 作用 |
|---|---|
| `--raros` | 有多少不常见的人进入样本。默认为 10 |
| `--minimo` | 需要多少个审阅代理意见一致。默认为多数 |

## `pantallas`

选出覆盖人群的屏幕尺寸，并准备渲染脚本。

```bash
statfish pantallas <corrida>
```

| 选项 | 作用 |
|---|---|
| `--cobertura` | 需要覆盖的人群比例。默认为 0.9 |
| `--n` | 为测量覆盖率而抽样的人数。默认为 4,000 |
| `--breakpoints` | 断点宽度，例如 `576,768,992`。默认使用在代码中找到的值 |
| `--tactil` | 以触屏方式打开的设备，例如 `movil,tablet` |

## `statfish-render`

用 Playwright 打开脚本中的每个屏幕，截图并测量。它是一个独立的 Node 程序。

```bash
node plugins/statfish/bin/statfish-render <corrida> --url http://127.0.0.1:8000/
```

| 选项 | 作用 |
|---|---|
| `--url` | 产品的根地址：一个服务器或一个 `file://` 文件夹。必填 |
| `--repo` | 优先查找 Playwright 的仓库 |
| `--navegador` | 已安装的 Chromium 的路径 |
| `--pantalla` | 只处理脚本中的这个屏幕 |
| `--ventana` | 只处理这个尺寸，例如 `360x800` |

找不到 Playwright 时以代码 2 退出。

## `statfish-comprobar`

在浏览器中逐个运行摩擦点，分别使用正常流程和会破坏流程的条件，并判断它是否发生。它是一个独立的 Node 程序。脚本说明见[验证摩擦点](../../../plugins/statfish/referencias/comprobacion.md)。

```bash
node plugins/statfish/bin/statfish-comprobar <corrida> --url http://127.0.0.1:8000/
```

| 选项 | 作用 |
|---|---|
| `--sitio` | 提供一个静态文件夹，只在你的机器上 |
| `--url` | 一个你已经在运行的本地服务器。二者选其一 |
| `--regla` | 只验证这条规则。可以重复 |
| `--veces` | 每个流程运行多少次。默认为 3 |
| `--guion` | 另一个脚本，代替 `comprobacion/guion.json` |
| `--salida` | 另一个文件，代替 `comprobacion/resultados.json` |
| `--repo` | 优先查找 Playwright 的仓库 |
| `--navegador` | 已安装的 Chromium 的路径 |

它只接受本地地址，并拦截脚本没有模拟的提交。找不到 Playwright 时以代码 2 退出。

## `visual`

汇总找到每个元素的概率，并把图片写入 `salida/visual/`。

```bash
statfish visual <corrida>
```

## `correr`

抽样人群、计算结果，并写出报告、表格和 manifest。

```bash
statfish correr <corrida>
```

| 选项 | 作用 |
|---|---|
| `--rapido` | 使用更小的人群，便于迭代。manifest 会记下这一点 |
| `--semilla` | 使用另一个种子，不改变模型 |
| `--repo` | 仓库的路径（如果它被移动过） |

## `reproducir`

重新计算一次运行，并与保存的结果逐字节比较。见[复现与比较](reproducir.md)。

```bash
statfish reproducir <corrida>
```

| 选项 | 作用 |
|---|---|
| `--repo` | 仓库的路径（如果它被移动过） |

## `comparar`

显示两次运行之间的差异：指标、画像、规则和发现。

```bash
statfish comparar <corrida-a> <corrida-b>
```

| 选项 | 作用 |
|---|---|
| `--json` | 以 JSON 输出比较结果 |

## `calibrar`

用真实计数修正假设。见[用真实数据校准](calibrar.md)。

```bash
statfish calibrar <corrida> --conteos conteos.toml
```

| 选项 | 作用 |
|---|---|
| `--conteos` | 包含计数的文件。必填 |
