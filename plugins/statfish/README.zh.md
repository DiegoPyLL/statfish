# Statfish（Claude Code 插件）

[Español](README.md) · [English](README.en.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **简体中文** · [日本語](README.ja.md)

Statfish **根据产品的代码**模拟产品的用户。它回答谁在哪一步、因为什么原因做不成什么事，以及修复之后会有什么变化。

工作分为两部分：

- **智能体**把仓库的阅读任务分配给多个探索代理，汇总带有 `archivo:línea` 证据的发现，构建人物，并用语言给出带范围的先验。
- **引擎**（`statfish`，没有依赖的 Python）构建人物网络和使用链，生成带成对覆盖的用户，并计算精确结局、不确定性、敏感性和各项假说。它还会按画像说明谁达成了目标、谁通过其他路径到达、谁最终落在其他目标、谁一无所获。使用 `[contagio]` 时，还会加入口碑：每个人都可以把自己的经历讲给之后到来的人。
- **渲染**（可选）用 Playwright 在覆盖大多数人的尺寸下打开每个屏幕，测量每个元素的位置。引擎据此计算找到该元素的概率，并生成热力图。

报告中的数字都不是手写的，相同的种子会得到相同的字节。

## 前提条件

- 支持插件的 Claude Code。
- Python 3.11 或更高版本（使用 `tomllib`）。引擎不联网。
- 渲染是可选的，需要 Node 18 或更高版本以及 Playwright（`playwright` 或 `playwright-core`）。会在被分析的仓库和 Statfish 的缓存中查找。skill 在安装它和启动服务器之前都会请求确认。

## 使用

```text
/statfish:simular "谁没能联系上我们，卡在哪一步，为什么？"
```

skill 会依次经过阶段 0 到 7（清单、探索、探索结果、人物、一致性、渲染、链条与目标、结果和校准），并把所有内容放在 `<repo>/statfish/<fecha>-<slug>/` 中：探索结果、模型、渲染、证据、用户、轨迹、`informe.md`、`informe.html`、`salida/perfiles.csv`、`salida/usuarios.csv` 和 `manifiesto.json`。

报告、issue 草稿和消息使用提问的语言：西班牙语、英语、葡萄牙语、法语、德语、中文或日语。skill 和智能体的指令、命令以及 TOML 的键仍然是西班牙语，因为它们是约定。

| Skill | 用途 |
|---|---|
| `/statfish:simular` | 完整的一次运行；在合适的时候 Claude 也会主动使用它 |
| `/statfish:reproducir` | 重新计算并逐字节比较；对照当前 commit 核对证据 |
| `/statfish:calibrar` | 用不含个人数据的真实计数更新先验 |
| `/statfish:patron` | 把已确认的发现加入共享目录 |

智能体在干净的上下文中工作，由 skill 并行启动：

| 智能体 | 用途 |
|---|---|
| `statfish:explorador` | 阅读清单中的一个批次，以 JSON 返回发现并附证据；每个批次一个 |
| `statfish:elicitador` | 用语言给出带范围的先验；K = 5 次 |
| `statfish:revisor` | 标出说不通的人，分为不可能或不太可能；三个评审，至少两个标出的才计入 |

## 引擎

插件启用期间，`statfish` 会在 PATH 中。它也可以不依赖 Claude Code 运行：

```bash
bin/statfish validar <corrida>
bin/statfish correr <corrida> [--rapido]
bin/statfish reproducir <corrida>
```

| 命令 | 作用 |
|---|---|
| `contexto` | 检测技术栈，创建运行并测量仓库 |
| `inventario` | 测量仓库（行数、字节、token），并把阅读任务分成批次 |
| `descubrimientos` | 把探索代理的各批次合并到 `descubrimientos/*.toml` |
| `revision muestra`、`revision consenso` | 为审阅代理准备人物样本，并汇总其标记的共识 |
| `pantallas` | 选择要渲染的尺寸并写出渲染脚本 |
| `visual` | 检查渲染结果，汇总找到每个元素的概率（F16） |
| `patrones` | 适用于该上下文的目录检查清单 |
| `anclas` | 公开数字的登记及其有效期 |
| `evidencia` | 对照 commit 核对每条引用 |
| `validar` | 结构、求和、约束和分支 |
| `elicitar combinar` | 合并 K 次引出（混合分布和 Jensen-Shannon 散度） |
| `correr` | 用户、轨迹、结果、报告、表格和 manifest |
| `reproducir` | 重新计算并逐字节比较 |
| `comparar` | 两次运行之间的差异 |
| `calibrar` | 用计数进行共轭更新 |

渲染单独运行，因为它需要 Node 和 Playwright：

```bash
bin/statfish-render <corrida> --url <产品的根地址> [--repo <repo>] [--navegador <chromium 的路径>]
```

`--url` 可以是本地服务器、预览地址或静态网站的文件夹（`file://`）。它会留下 `render/<pantalla>/<ancho>x<alto>.png` 和 `.json`。引擎只读取这些 JSON，因此 `reproducir` 仍然不需要网络和 Node。之后，`statfish visual` 和 `statfish correr` 会把每个注意力场以图片形式留在 `salida/visual/<pantalla>/<ancho>x<alto>.png` 中：截图上叠加注意力分布，以及每个元素的 P(找到)。

## 这里有什么

| 文件夹 | 存放什么 |
|---|---|
| `skills/` | 四个 skill |
| `agents/` | 智能体 `explorador`、`elicitador` 和 `revisor` |
| `bin/` | 引擎（`statfish`）、渲染（`statfish-render`）和验证器（`statfish-comprobar`）的启动程序 |
| `motor/statfish/` | 引擎 |
| `render/` | `statfish-render` 和 `statfish-comprobar` 使用的 Playwright 脚本 |
| `referencias/` | 方法、公式 F1 至 F20、模型格式、表达式、验证、来源和报告 |
| `datos/anclas/` | 锚点登记 |
| `datos/patrones/` | 随每个项目增长的发现目录 |
| `datos/idiomas/` | 引擎面向用户输出内容的翻译，每种语言一份 |
| `plantillas/` | `statfish contexto` 复制的内容 |
| `evals/` | `claude plugin eval` 的用例 |

仓库中还有 `banco/`：一个植入了缺陷、用于衡量 Statfish 的虚构网站，以及在它上面完成的一次完整运行，即回归用例。
