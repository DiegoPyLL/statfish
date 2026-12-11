# 运行的阶段与文件夹

## 各个阶段

每个阶段都会在运行中留下文件，并以一条引擎命令结束。中断不会丢失已经写下的内容。

| 阶段 | 谁 | 发生什么 | 留下什么 |
|---|---|---|---|
| 0. 上下文与清单 | 引擎 | 检测所用技术，测量每个文件并分配阅读任务。确认可以保存，并查找摩擦点候选 | `contexto.toml`、`descubrimientos/inventario.json`、`descubrimientos/candidatos.json` |
| 1. 探索 | 每个批次一个探索代理 | 查找目标、屏幕、规则、环境和受众，并回答每个候选 | `descubrimientos/lotes/` |
| 2. 探索结果 | 引擎和 Claude Code | 合并各批次，核对每条引用，并检查模式目录 | `descubrimientos/*.toml`、`recorrido.toml` |
| 3. 人群与模型 | Claude Code 和五个引出代理 | 声明人群及其概率，依据公开来源或范围 | `modelo/`、`anclas/`、`elicitacion/` |
| 3b. 一致性 | 三个审阅代理 | 标出说不通的组合，每个标记都会变成一条规则 | `descubrimientos/revision/` |
| 4. 渲染（可选） | Playwright | 测量每个按钮在每种屏幕尺寸下的位置 | `render/`、`salida/visual/` |
| 5. 链条与目标 | Claude Code | 逐步描述通往每个目标的路径 | `modelo/` |
| 5b. 验证（可选） | Playwright | 在浏览器中逐个运行摩擦点，判断它是否发生 | `comprobacion/` |
| 5c. 传染（可选） | Claude Code | 描述每个人会把自己的经历讲给多少人听，以及听者会有什么变化 | `modelo/` |
| 6. 结果 | 引擎 | 抽样人群、进行计算并写出报告 | `informe.html`、`informe.md`、`salida/` |
| 7. 校准（可选） | 你和引擎 | 用真实计数修正假设 | `calibracion.toml` |

## 阅读如何分配

清单会估计每个文件的 token 数，并给仓库分类。参与工作的探索代理数量由此决定。

| 类别 | 估计 token 数 | 如何阅读 |
|---|---|---|
| 小 | 少于 60,000 | Claude Code 完整阅读，不用探索代理 |
| 中 | 60,000 到 600,000 | 每个批次一个探索代理，并行进行。最多八个批次，放不下的部分只留在索引中 |
| 大 | 600,000 或以上 | 只读优先批次：路由、表单、样式和数据结构。其余部分只有索引 |

不开始运行，也可以查看仓库的类别：

```bash
statfish inventario .
```

```text
文件：6（6 个可读）· 行数：229 · 字节：9,948 · 估计 token：2,846
类别：小 · 模式：直接
按类型（token）：模板 1,628; 样式 615; 代码 481; 内容 122
```

## 运行的文件夹

所有内容都放在仓库内的 `statfish/<fecha>-<nombre>/` 中：

```text
statfish/2026-12-03-agendar/
├── contexto.toml         问题、commit 和所用技术
├── descubrimientos/      从代码中读到的内容，附引用
├── recorrido.toml        工作日志和已检查的模式
├── modelo/               人群、规则、链条和假说，分为多个部分
├── anclas/               所用公开数据的副本
├── elicitacion/          每个引出代理提出的范围
├── render/               截图和测量结果（如果做了渲染）
├── comprobacion/         哪些摩擦点在浏览器中会发生（如果做了验证）
├── lectura.md            报告正文，带标记
├── hallazgos.toml        每个发现及其状态
├── informe.html          报告，供阅读
├── informe.md            同一份报告的 Markdown 版
├── salida/               结果、表格、图片和草稿
└── manifiesto.json       每个输入和每个输出的指纹
```

`informe.*`、`salida/` 和 `manifiesto.json` 由引擎写出，不要编辑它们。要改变结果，请修改模型或 `lectura.md`，然后重新运行。小模型可以放在一个文件里，即 `modelo.toml`。

这个文件夹可以纳入版本控制，也可以忽略。纳入版本控制后，其他人可以复现这次运行，并与下一次运行比较。在此之前，请确认截图中没有你不想公开的内容。
