# 报告、解读、发现与 issue

`statfish correr` 写出的 `informe.md` 分为两部分：由引擎计算的固定表格，以及智能体写的 `lectura.md`，其中的标记已被解析。**任何数字都不手写**。如果模型改变了，就重新运行，文本会重新生成，而不是手动编辑。

它还会写出 `informe.html`，结果和解读与前者相同；使用 `[personas]` 时还会写出两张表格：`salida/perfiles.csv` 和 `salida/usuarios.csv`。所有文件都记入 manifest，因此 `reproducir` 也会逐字节比较它们。

## 标记

`{{ruta|filtro}}` 从 `salida/resultados.json` 中取一个值，或者加上前缀 `contexto.` 从 `contexto.toml` 中取值，并按运行的语言进行格式化：

| 标记 | 结果 |
|---|---|
| `{{metricas.perdida_por_codigo\|pct}}` | `1.3%` |
| `{{metricas.perdida_por_codigo\|pct:2}}` | `1.27%` |
| `{{metricas.contacto_total\|pp:1}}` | `23.6`（百分点，“每 100 人中”） |
| `{{reglas.R9.perdida\|mil}}` | `3.59`（“每 1,000 人中”） |
| `{{robustez.n}}` | `200` |
| `{{morris.0.parametro\|texto}}` | `resuelve_nombre_claro` |
| `{{contexto.repo.commit_corto\|texto}}` | `76b713a` |
| `{{objetivos.categorias.logra.valor\|pct}}` | `58.8%` |
| `{{perfiles.P3.objetivos.logra.valor\|pct:0}}` | `41%` |
| `{{coherencia.0.muestra\|pct}}` | `3.2%` |
| `{{ ( hipotesis.todos.perdida_por_codigo - hipotesis.base.perdida_por_codigo ) / hipotesis.base.perdida_por_codigo \|pct:0}}` | `−67%` |

过滤器如下：

| 过滤器 | 作用 |
|---|---|
| `pct[:d]` | ×100，保留 `d` 位小数（默认 1 位），并加上“%” |
| `pp[:d]` | ×100，不加“%”（默认 2 位） |
| `mil[:d]` | ×1,000（默认 2 位） |
| `dec[:d]` | 数字本身，保留 `d` 位小数（默认 2 位） |
| `num[:c]` | `c` 位有效数字（默认 3 位） |
| `entero` | 带千位分隔符的整数 |
| `texto` | 原样输出文本 |

没有过滤器时，整数按 `entero` 输出，小数按 `num` 输出。如果路径不存在，标记就无法解析，`correr` 会失败，并列出有问题的标记。

标记中的表达式要在每个运算符和括号两侧加空格：`+`、`-`、`*`、`/`、`(` 和 `)`。带符号的 id，例如 `R1+R2`，只能单独作为路径使用，不加空格。

## `resultados.json` 中有什么

| 路径 | 含义 |
|---|---|
| `metricas.<id>` | 每个指标在大人群上的 p50 |
| `desenlaces.<id>` | 每个结局的概率（按每次到访） |
| `intervalos.<métrica>.p5\|p50\|p95` | 抽样的区间（F9）；另有 `intervalos.masa_<perfil>` |
| `perfiles.<id>.masa`、`.masa_p5`、`.masa_p95`、`.n` | P(画像) 及其区间 |
| `perfiles.<id>.metricas.<m>`、`.desenlaces.<d>` | 画像内部的值 |
| `perfiles.<id>.reglas.<regla>.perdida\|friccion` | 按画像中每个用户计 |
| `reglas.<id>.perdida`、`.friccion`、`.total`、`.por_desenlace.<d>` | 按每次到访计 |
| `robustez.n`、`.top1_perdida.<regla>`、`.top3_perdida.<regla>`、`.top3_friccion.<regla>` | F11 |
| `morris.<i>.parametro`、`.rango`、`.<métrica>.mu_estrella\|sigma` | F10，按 `ordenar_por` 排序 |
| `hipotesis.base\|<id>.<métrica>`、`.texto` | 每个情景 |
| `cobertura.pares\|arcos\|superficies.…` | 已覆盖、全集和缺失项 |
| `fidelidad.declaradas`、`.automatica` | F12 |
| `parametros.<id>.p50\|p10\|p90\|fuente\|texto` | 使用的假设 |
| `usuarios.total\|representativos\|cobertura` | 有轨迹的用户数量 |
| `tamanos.<etapa>` | 运行时使用的规模 |

使用 `[personas]` 和 `[cadena.cumple]` 时还有：

| 路径 | 含义 |
|---|---|
| `personas.dimensiones.<dimensión>`、`.extras`、`.depende` | 每个维度由哪个变量承担，以及各自依赖什么 |
| `objetivos.categorias.<cat>.valor\|p5\|p95` | `logra`、`otra_ruta`、`otro_objetivo` 或 `omite`，在大人群上的值以及抽样区间 |
| `objetivos.por_objetivo.<objetivo>.masa\|<cat>` | 带着该目标来的人有多少，以及他们如何结束 |
| `objetivos.textos.<cat>`、`objetivos.cumple.<desenlace>.objetivo\|ruta` | 各类别的文本和 `[cadena.cumple]` 表 |
| `intervalos.objetivo_<cat>`、`intervalos.objetivo_<cat>_<perfil>` | 每个类别的 `.p5\|p50\|p95`，总体和按画像 |
| `perfiles.<id>.texto`、`.objetivos.<cat>.valor\|p5\|p95` | 这个画像是谁，以及其目标达成得怎样 |
| `perfiles.<id>.ficha.ficha.combinacion.<dimensión>`、`.ficha.ficha.masa` | 画像卡片（序贯众数），以及画像中恰好是这个组合的比例 |
| `perfiles.<id>.ficha.comunes.<i>.combinacion\|masa`、`.ficha.marginales.<dimensión>.valor\|masa` | 最常见的五个组合，以及每个维度的众数 |
| `coherencia.<i>.id\|texto\|maximo\|minimo\|muestra\|n\|dentro` | 每个界限（F18）在大人群上的结果；满足时 `dentro` 为 `true` |
| `hipotesis.<id>.objetivos.<cat>` | 每个情景中的四个类别 |

有渲染时（`render/<pantalla>/<ancho>x<alto>.json`）：

| 路径 | 含义 |
|---|---|
| `visual.parametros.visual_retencion\|visual_izquierda\|visual_area\|visual_persistencia` | r、β、γ 和 ρ 的 p50 |
| `visual.ventanas.<i>.id\|ancho\|alto\|clase\|dispositivo` | 已渲染的尺寸 |
| `visual.pantallas.<pantalla>.<ventana>.<elemento>.encuentra\|cuota\|estado` | F16 的 p50：P(找到)、第一眼，以及状态（“不存在”“不可见”“被遮挡”或空） |
| `visual.perfiles.<id>` | 每个画像卡片所在的窗口 |
| `visual.breakpoints` | 划分类别的宽度断点 |

使用 `[contagio]` 时：

| 路径 | 含义 |
|---|---|
| `contagio.metricas.<métrica>.sin\|con\|diferencia` | 没有传染时（第 0 轮）和最后一轮的指标，在大人群上计算 |
| `contagio.metricas.<métrica>.con_p5_p95.0\|1`、`.diferencia_p5_p95.0\|1` | 参数抽样的 p5 和 p95 |
| `contagio.objetivos.sin\|con.<cat>` | 四个类别，没有传染和有传染时 |
| `contagio.por_ronda.<t>.previa.ninguna\|favorable\|adversa` | 第 t 批到访者带着什么看法到来；`.metricas.<m>` 和 `.opinion.<o>` 表示带着什么离开 |
| `contagio.afecta.p\|favorable\|adversa` | 每次到访的 F19：P(影响到某人)，以及每种看法说服了多少人；`.perfiles.<id>.…` 为按画像的值 |
| `contagio.reglas.<regla>.adversa` | 每个摩擦点每次到访让多少人转为反对（F8 应用于看法） |
| `contagio.robustez.top1\|top3.<regla>` | 该排序上的 F11 |
| `contagio.hipotesis.<id>.con\|sin.<métrica>` | 每项修复在有传染时的结果 |
| `contagio.morris.<i>.parametro`、`.<métrica>.mu_estrella` | 传染假设的 Morris 分析 |
| `contagio.comprobacion.max_z\|dentro` | F20 与智能体模拟的比较 |

窗口原样写在路径中：`{{visual.pantallas.inicio.360x800.cta_portada.encuentra|pct:0}}`。

## `lectura.md`

放在报告中、标题区下方：

- **最重要的先说**：带区间的水平、解释流失的摩擦点、如果有的话还有无声流失，以及稳健的排序。
- **然后说修复后会有什么变化**（假说），以及值得测量的假设（Morris）。
- **把代码能解释的部分与取决于意图先验的部分分开**。没有数据时，总体水平不是预测。
- **数字一律用标记**。`validar` 发现手写的百分比或小数时会提醒。
- **有人物时**，说明多大比例达成了目标、哪个画像表现最差以及原因。有渲染时，引用能解释不同尺寸之间差异的那个元素的 P(找到)。

在 `informe.html` 中，`lectura.md` 和各项发现用一个小型 Markdown 转换：标题、段落、列表、引用、表格、**粗体**、*斜体*、`código` 和链接。链接只能指向 `http(s)://`、锚点 `#…` 或相对路径；其他任何协议都会变成 `#`。

## `hallazgos.toml`

```toml
[[hallazgos]]
id = "H-R9"
regla = "R9"
patron = "P-MISMO-TEXTO-DOS-DESTINOS"
titulo = "“Cuéntanos tu proyecto”在一处通向需求简报，在另一处通向表单"
clase = "falla"                  # falla | confuso | funcion_que_falta | no_es_falla
estado = "nuevo"                 # nuevo | confirmado | issue #77 | resuelto | descartado
perfiles = ["S2"]
commit = "76b713a"
evidencia = [{ cita = "src/data/paginas-de-servicio.js:66", extracto = "proyecto: '/brief-web'," }]
resumen = "在 {{robustez.top1_perdida.R9|pct}} 的抽样中流失最大。"
cuerpo = '''
## 发生了什么
……带标记……
'''
```

- `resumen` 会放进报告的发现表中。
- 如果发现带有 `cuerpo`，`correr` 会写出 `salida/issues/<id>.md`，其中的标题和正文都已解析。issue 用这个文件创建，例如 `gh issue create --body-file`，**且只有在运行工具的人确认后才创建**。
- **每份草稿都带标签**（labels），创建 issue 时也总是带上它们，每个标签一个 `--label`。`correr` 把它们和每份草稿的标题、文件一起写进 `salida/issues/issues.json`。第一个标签总是 `statfish`，无论发现涉及 UX、数据还是别的：它说明发现的来源。之后是说明它是什么的标签：如果发现带有 `etiquetas = [...]`，就用这些，否则用它的类别对应的标签：`falla` → `bug`，`confuso` → `ux`，`funcion_que_falta` → `enhancement`。没有说明它是什么的草稿是 `validar` 的错误。
- `clase` 是可选的，说明这个发现是什么：故障、令人困惑之处、缺少的功能，或不是故障的东西。最后一种会留在报告中，但不生成草稿。
- 做了[验证](comprobacion.md)时，草稿结尾会列出类别、“如何复现”、应该发生什么、实际发生什么以及“完成标准”。这些由引擎根据脚本写出：不要在 `cuerpo` 中重复。
- 在新的 commit 上复现时，证据已过期的发现会被标为“可能已修复，请核实”。

## 表格

只有使用 `[personas]` 时才写出。它们采用 UTF-8 编码，以逗号为分隔符，以点为小数点，行尾为 `\n`。概率以比例表示，从 0 到 1，保留 6 位有效数字。维度列使用维度的名称（`nivel_socioeconomico`），而不是变量的名称（`nse`）：这样两个产品得到的表格结构相同。

**`salida/perfiles.csv`**，每行一个画像：

| 列 | 含义 |
|---|---|
| `id`、`nombre`、`texto` | 画像 |
| `masa`、`masa_p5`、`masa_p95`、`n` | P(画像)、其区间，以及大人群中有多少用户落入其中 |
| `ficha_masa`、`combinaciones_distintas` | 画像中恰好是卡片组合的比例，以及有多少种不同的组合 |
| `<dimensión>`、`<dimensión>_masa` | 卡片在每个维度上的值，以及画像中具有该值的比例 |
| `metrica_<id>` | 画像内部的每个指标 |
| `objetivo_<cat>`、`objetivo_<cat>_p5`、`objetivo_<cat>_p95` | 四个类别及其区间 |
| `regla_principal`、`regla_principal_perdida`、`regla_principal_friccion` | 在该画像中影响最大的规则 |

**`salida/usuarios.csv`**，每行一个有轨迹的用户：

| 列 | 含义 |
|---|---|
| `id`、`tipo`、`peso`、`perfil`、`nombre` | `tipo` 为 `representativo` 或 `cobertura`；`peso` 为 p/q，只有覆盖用户才有，他们是刻意选出的少见的人 |
| `<dimensión>`、额外属性、`ancho`、`alto` | 用户的属性 |
| `ventana` | 仅在有渲染时：测量其 `v.` 所用的尺寸 |
| `afecta`、`convence_favor`、`convence_contra` | 仅在使用 `[contagio]` 时：F19，以及每种看法说服了多少人 |
| `objetivo_<cat>`、`metrica_<id>` | 对该用户的期望：精确概率 |
| `desenlace`、`categoria` | 在其抽样轨迹中发生了什么 |
| `coherencia` | `ok`，或用户落入其不太可能集合的那些界限的 id（以 `;` 分隔） |

## `informe.html`

单个文件，没有外部资源：CSS 和一段最小的 JS 都内嵌其中。它需要从运行的文件夹中打开，因为截图通过相对路径链接（`render/<pantalla>/<ventana>.png`）；如果缺少某张截图，热力图仍会显示在纯色背景上。

各部分依次为：关键数字、解读、目标（按画像堆叠到 100% 的条形图，附区间）、带卡片的画像、“视线去向”（P(找到) 的表格，以及按屏幕和窗口给出的截图、F16 的热力图、脚本中每个元素的一个可聚焦方框和指向其图片的链接）、发现、看法与传染（如果有 `[contagio]`）、规则、假说、敏感性、一致性、合成用户（覆盖用户会标为刻意选出的少见的人）、从代码中读到的内容，以及覆盖与证据。每张图都有对应的表格，以及可以用指针或键盘打开的提示框。

使用 `[personas]` 时，“人物的一致性”（在 `informe.md` 和 `informe.html` 中）一开始会说明是否做过一致性审查（阶段 3b）：有几个评审、多少标记达成了共识，以及对每个标记作出了什么决定。如果缺少 `descubrimientos/revision/consenso.json`，就会说明这次运行“未经一致性审查”。

## F16 的图片

有渲染时，`statfish correr` 和 `statfish visual` 会为每个屏幕和尺寸在 `salida/visual/<pantalla>/<ancho>x<alto>.png` 中留下一张图片，用来查看注意力场，并判断测量是否合理：

- **上方**是屏幕、窗口、四个参数的 p50 和图例。变体会显示它的 CSS。
- **中间**是整页截图。上面叠加每个交互元素的第一眼，以 16 px 的单元格显示，不透明度 ∝ √(单元格 / 最大值)，颜色与 `informe.html` 相同的橙色。一条虚线标出每一屏滚动的位置，并注明剩余的注意力份额（r^k）。脚本中的每个元素都有一个方框，链接折行时每行一个，并有一个标签写着 P(找到)，括号中是第一眼。
- **下方**是不参与竞争的脚本元素（不存在、不可见或被遮挡），以及截图缺失或无法读取时的提示。没有截图时，页面是一张示意图，画出每个元素的方框。

PNG 由引擎写出，没有依赖。压缩后的字节取决于 zlib 的版本，像素则不然。因此 manifest 为每张图片保存其未压缩像素的 sha256，`reproducir` 比较的就是它。

## `relatos.toml`

```toml
[[relatos]]
id = "U13"
huella = "1f0c…"                 # 即 salida/usuarios.json 的指纹
texto = "一家咖啡馆的老板，也是 Volutus 的客户。浏览时关闭了 JavaScript……"
```

叙述是在属性已经固定之后写的。如果因为模型变化而导致用户改变，报告会把叙述标为已过时。
