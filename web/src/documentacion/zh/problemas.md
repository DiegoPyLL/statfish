# 常见故障

## Claude Code 找不到 `/statfish:simular`

插件在打开会话时加载。重启 Claude Code，并检查它是否显示为已启用：

```bash
claude plugin list
```

如果你是用 `--scope project` 安装的，它只存在于那个仓库中。

## `statfish: Python 3.9.6 < 3.11`

你系统中的 `python3` 低于 3.11。请安装更新的版本，并在打开 Claude Code 的同一个终端中确认 `python3 --version` 显示的是新版本。

## `command not found: statfish`

`statfish` 命令只存在于启用了插件的 Claude Code 中。在其他终端里，请按路径调用引擎，详见[不用 Claude Code 使用引擎](instalar.md#usar-el-motor-sin-claude-code)。

## 运行无法写入自己的文件

运行会在产生花费之前测试能否保存，并在写入模型之前再测试一次。如果你拒绝它写入 `statfish/` 的权限，它就会停下。请允许写入该文件夹，然后重新开始。Statfish 不会写入其他任何文件夹。

如果在启动 Claude Code 时授予权限，请写出仓库的绝对路径，并在前面加上 `//`：

```bash
claude --allowedTools "Write(//path/to/your-repo/statfish/**)"
```

相对路径的权限，例如 `Write(statfish/**)`，是从 Claude Code 当时所在的文件夹解析的。如果它切换了文件夹，例如切到运行的文件夹，同一个权限就会指向别处，每次写入都会被拒绝，子智能体的写入也一样。skill 要求从仓库根目录工作，但绝对路径的权限在任何文件夹下都有效。

## `分支之和为 0.5，而不是 1`

```text
  ✗ 状态 portada（p50）：分支之和为 0.5，而不是 1
```

`modelo.toml` 的这个状态缺少一个出口，或者两个概率并不互补。把一个写成 `q`，另一个写成 `1 - q`，不要写成四舍五入的数字。

## `未复制到 anclas/`

模型使用了一个运行没有保存的公开数字。复制它：

```bash
statfish anclas --corrida statfish/2026-12-03-agendar --copiar
```

## `有无法解析的标记`

```text
statfish：有无法解析的标记：
  ✗ «robustez.top1_perdida.R1»：«R1» 不存在
```

`lectura.md` 或 `hallazgos.toml` 的文本引用了一个已经不存在的数字。这会在修改模型或校准后发生：在这个例子中，`R1` 在某次抽样中不再排第一。修改或删除那句话，然后重新运行。

## `看起来像手写的数字`

这是提醒，不是错误。`lectura.md` 中的数字要写成标记，这样它们会自动更新。格式见[报告与标记](../../../plugins/statfish/referencias/informe.md)。

## 某条引用显示为 `desplazada` 或 `vencida`

自运行以来代码发生了变化。已移位的引用会附带新位置，复制过来即可：

```text
  ✗ app.js:3 [已移位 → app.js:12] 文本已移动 — modelo.toml.reglas[R1].evidencia[0]
```

已过期的引用已经不在代码中了。删除它之前，先检查这个摩擦点是否已被修复。

## `本次运行没有 manifiesto.json`

只有完成的运行才能复现。请用 `statfish correr` 完成它，不要加 `--rapido`。

## `找不到 Playwright`

渲染需要 Playwright，但不会自行安装。提示信息中带有适用于你系统的确切命令。你也可以不做渲染继续：运行照样会完成。见[屏幕渲染](render.md#instalar-playwright)。

## 某个摩擦点显示为 `no_comprobable`

验证器无法得出结论，原因说明了为什么。最常见的情况是正常流程无法到达，因为它提交了一个脚本没有模拟的表单：

```text
R4: no_comprobable · 正常流程未到达：[…]。它发送 POST /api/solicitud，而脚本没有模拟它
```

在 `simular` 中加入这个响应。如果原因是选择器，就在 `pasos` 中修正它。见[验证摩擦点](../../../plugins/statfish/referencias/comprobacion.md)。

## `验证表明它不会发生，但它让用户流失了`

浏览器显示这个摩擦点并不存在，模型却仍在计入它。把那个分支从模型中去掉。如果你认为脚本有误，修正后重新验证。

## 某个元素显示为 0%，但屏幕上能看到它

脚本中的选择器指向了另一个元素，或者在那个尺寸下有东西遮住了它。打开 `salida/visual/` 中的图片，看看方框落在哪里。如果测量是正确的，那你就找到了一个摩擦点。

## 两次完整运行的结果不同

同一个 `modelo.toml`，引擎给出的结果总是相同。但如果你两次调用 `/statfish:simular`，Claude Code 会重新阅读代码，可能构建出略有不同的模型。用 `statfish comparar` 查看变化有多大，用 `statfish reproducir` 确认一次运行。

## 这里没有你的问题

在 GitHub 上开一个 [issue](https://github.com/DiegoPyLL/statfish/issues)，写明你使用的命令、它的输出和插件版本。先删掉你不想公开的内容。
