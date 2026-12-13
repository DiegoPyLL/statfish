# `modelo.toml` 的格式

每次运行一个文件。`statfish validar` 读取它，`statfish correr` 根据它进行计算。表达式和模板遵循 [expresiones.md](expresiones.md)。`statfish contexto` 会在运行中留下一个已能通过校验的模板，可以从它开始写。

**顺序很重要**。参数和分布的顺序决定不确定性抽样的顺序。变量的顺序就是网络的求值顺序：每个变量只能使用排在它之前的变量。情形和分支的顺序决定适用哪一个，以及概率按什么顺序相加。顺序相同、种子相同，得到的字节就相同。

## 一个文件还是多个部分

模型可以整体放在 `modelo.toml` 中，也可以分散在 `modelo/*.toml` 中：

```text
modelo/
├── 1-cabecera.toml     [modelo], [corrida], [informe]
├── 2-red.toml          [[parametros]], [[distribuciones]], [[variables]], [personas]
├── 3-reglas.toml       [[reglas]], [[restricciones]], [[coherencia]]
├── 4-cadena.toml       [cadena], [[estados]]
└── 5-analisis.toml     [[metricas]], [[perfiles]], [[hipotesis]] 及其余部分
```

- 各部分按名称顺序合并，其中的数字按数值比较：`2-…` 排在 `10-…` 之前。
- 列表（`[[reglas]]`、`[[estados]]`）按该顺序拼接。表格相互补全，同一个键出现在两个部分中是错误。
- 只要 `modelo/` 中有任何部分，就不使用 `modelo.toml`。`validar` 会给出提醒，除非它是未改动的模板。

分部分编写可以避免在中途中断时丢失整个模型。`statfish validar <corrida> --parcial` 检查已经写好的内容：缺少的部分记为**待补**，写错的部分仍然是错误。没有待补项时，就进行完整校验。

## 头部与规模

```toml
[modelo]
nombre = "Volutus 着陆页：谁没能获取报价，也没能联系上"
descripcion = "…"
nota = "…"                     # 显示在报告中，标题区下方

[corrida]
semilla = 20261120
uniformes = 26                 # 可选：每个用户的均匀随机数个数（默认为网络所用的个数）
poblacion = 250000             # 默认值：有精确结局的用户，参数取 p50；可修改
representativos = 12           # 原样抽取的用户
sorteos_parametros = 200       # 不确定性的抽样次数（F9、F11）
usuarios_incertidumbre = 3000  # 每次抽样使用同一人群
usuarios_hipotesis = 20000

[informe]
titulo = "…"
metricas_principales = ["contacto_total", "perdida_por_codigo", "con_friccion"]
```

`statfish correr --rapido` 会缩小各项规模，便于迭代。manifest 会记录这是一次快速运行。

## 参数

```toml
[[parametros]]
id = "movil_si_redes"
texto = "如果从社交媒体来，使用手机的概率"
p50 = 0.80
p10 = 0.65
p90 = 0.90
fuente = "prior:elicitacion"          # ancla:<id> | prior:elicitacion | codigo:<regla> | definicion
anclas = ["statcounter-CL-plataforma-2026-10"]   # 可选：为先验提供信息的锚点
nota = "…"

[[parametros]]
id = "arreglo_r1"                     # 假说的开关：值为 false，不参与抽样
texto = "R1 的修复"
interruptor = true
```

- 要求 0 ≤ p10 ≤ p50 ≤ p90 ≤ 1。
- 在不确定性分析中，每个参数用按其分位数拟合的 Beta 进行抽样（F1）。
- 如果 p10 = p90，参数保持固定。

## 分类分布

```toml
[[distribuciones]]
id = "disp_base"
valores = { escritorio = 0.5005, movil = 0.4912, tablet = 0.0083 }
kappa = 200                                     # 可选：默认值取决于来源（F2）
fuente = "ancla:statcounter-CL-plataforma-2026-10"
nota = "平板调整为 0.83%，使总和为 1。"
```

- 各概率之和为 1，容差为 10⁻⁹。
- 在不确定性分析中，每个分布按 Dirichlet(κ·p) 抽样。
- 使用 `fuente = "ancla:<id>"` 时，`validar` 会把每个值与复制在 `anclas/` 中的锚点比较，偏差超过 1 个百分点时给出提醒。

## 变量（网络）

```toml
[[variables]]
id = "dispositivo"
valores = ["escritorio", "movil", "tablet"]     # 支撑集，来自代码
uniforme = 2                                    # 可选：所用均匀随机数的索引（F4）
soporte = [{ cita = "CLAUDE.md:102-119", extracto = "## 5. Responsive Design" }]
relato = false                                  # true：只用于叙述，不能影响流程

  [[variables.casos]]                           # 采用第一个匹配的情形
  si = "relacion == 'cliente_brief'"
  dist = "disp_cliente"                         # 一个已声明的分布

  [[variables.casos]]
  si = "canal == 'redes'"
  dist = { movil = "p.movil_si_redes", tablet = "0.01", escritorio = "1 - p.movil_si_redes - 0.01" }

  [[variables.casos]]
  dist = "disp_base"                            # 没有 si：总是匹配
```

每个情形恰好带有以下之一：

| 键 | 作用 | 是否消耗其均匀随机数 |
|---|---|---|
| `valor = "<expresión>"` | 确定性的值 | 否 |
| `prob = "<expresión>"` | 布尔值：u < p 时为 `true`（变量带有 `valores = [true, false]`） | 是 |
| `dist = "<id>"` | 从已声明的分布中抽样 | 是 |
| `dist = { v = "<expr>", … }` | 从行内分布中抽样，概率写成表达式 | 是 |

`dist` 可以带两个修饰项：

- **`inclinacion = { v = factor, … }`** 把每个概率乘以对应的因子（缺省为 1），然后归一化。空表同样会归一化。
- **`transformar = "<含 x 的表达式>"`** 把抽到的值 `x` 换成另一个值。最终值的概率是所有通向它的原始值的概率之和。

每个随机变量都有自己的均匀随机数。因此改动一个权重不会打乱其他变量的抽样（公共随机数，F4）。显式指定的索引会被保留，其余的按声明顺序取下一个空闲索引。

## 约束

```toml
[[restricciones]]
texto = "无论使用什么浏览器，iOS 和 iPadOS 都使用 WebKit"
expr = "sistema not in ('ios', 'ipados') or motor == 'webkit'"
evidencia = [{ cita = "CLAUDE.md:124", extracto = "…" }]
```

`validar` 在以 p50 抽取的用户、扁平化网络的用户以及参数抽样后的用户上检查约束。`correr` 在所有有轨迹的用户上检查约束。

## 人物

`[personas]` 说明网络中哪个变量承担每个基础维度。九个维度都是必需的；`extras` 把其他变量加入画像卡片和 CSV。

```toml
[personas]
genero = "genero"
edad = "edad"
nivel_socioeconomico = "nse"         # 该国的分组：在智利是 AIM 的 GSE 或 CASEN 的五分位
nivel_tecnologico = "nivel_tec"
ubicacion = "zona"
objetivo = "objetivo"                # 来这里想完成的事：取值即 [cadena.cumple] 中的目标
necesidad = "necesidad"
dispositivo = "dispositivo"
pantalla = "pantalla"                # 取值为“宽x高”，单位为 CSS px
extras = ["cliente"]

[personas.depende]                   # 每个维度（或变量）依赖什么
objetivo = ["nivel_socioeconomico", "cliente"]
necesidad = ["objetivo"]
nivel_tecnologico = ["edad", "nivel_socioeconomico"]
dispositivo = ["nivel_socioeconomico"]
pantalla = ["dispositivo", "nivel_socioeconomico"]
ubicacion = ["nivel_socioeconomico"]
```

- **没有 `[personas]`** 时，模型照常运行，但没有画像卡片、没有表格（`perfiles.csv` 和 `usuarios.csv`），也没有一致性检查。`validar` 会给出提醒。
- **依赖关系**。`validar` 检查每个维度的各个情形是否直接或间接读取了每个已声明的依赖。如果 `objetivo` 不读取 `nse`，就是错误：否则社会经济水平低的人可能会带着社会经济水平高的人的目标出现，频率等于边缘分布的乘积。每个条件分布（“给定社会经济水平为 D 或 E 时的目标”）都要单独锚定或引出。
- **`pantalla`**。其取值为“宽x高”，例如 `"360x800"`。引擎会推导出数值变量 `ancho` 和 `alto`，因此表达式可以使用 `ancho < 768`。不要声明它们。
- **`genero`** 应当只用于叙述（`relato = true`）。如果它影响了流程，`validar` 会提醒：只有在声明了带来源的效应时才可以这样做。
- **画像**。使用 `[personas]` 时，每个画像都要带 `texto`（见[画像](#perfiles)）。

**技术水平**是一种约定，而不是一个键。较低的技术水平通过乘数降低找到和解决问题的概率，乘数是一个带 p10 和 p90 的 `[[parametros]]`，因此会进入不确定性和 Morris 分析：

```toml
[estados.locales]
tec = "p.mult_tec_bajo if nivel_tec == 'bajo' else (p.mult_tec_medio if nivel_tec == 'medio' else 1)"
q = "min(1, p.encuentra_cta * tec)"  # 互补分支为 1 - q
```

画像的**卡片**是序贯众数：按网络的顺序，在已经具有之前所选值的人中，取每个维度最常见的值。它始终是人群中真实存在的一个人。分别取每个维度的众数是不行的，因为那可能把不同子群的片段拼在一起，描述出一个根本不存在的人。最常见的五个完整组合和各边缘分布另外列出，作为补充。

### 一致性：不太可能的情况

不可能的情况放在 `[[restricciones]]` 中，使其概率为 P = 0。不太可能的情况放在 `[[coherencia]]` 中，即对 P(expr | dado) 的界限：

```toml
[[coherencia]]
id = "C1"
texto = "社会经济水平为 D 或 E 时，几乎没有人会找 $189.000 的高级方案"
expr = "objetivo == 'plan_premium'"
dado = "nse in ('D', 'E')"           # 可选
maximo = 0.06                        # maximo、minimo，或两者都有
fuente = "prior:elicitacion"         # 可选：ancla:<id> | prior:elicitacion | codigo:<regla> | definicion
evidencia = [{ cita = "index.html:37", extracto = "<p class=\"precio\">$189.000 al año</p>" }]
nota = "…"
```

- `expr` 和 `dado` 只使用用户的变量，不能使用 `p.` 或 `d.`。
- 如果样本值超出界限的程度大于界限的 3 个标准差（F18），即视为违反，因此小样本不会引起误报。
- `validar` 用 p50 下的 1,500 个用户检查它，违反时失败。`correr` 在大人群上检查它，并把结果写入 `resultados.json`（`coherencia`）和报告。
- 在 `usuarios.csv` 中，`coherencia` 列的值为 `ok`，或用户落入其不太可能集合的那些界限的 id：擦边并不是错误，但值得看一看。
- 审阅代理的标记以及对每个标记的处理记录在 `descubrimientos/coherencia.toml` 中。对于尚未作出决定的标记，`validar` 会给出提醒。

## 规则

```toml
[[reglas]]
id = "R1"
texto = "姓名只接受字母、变音符号、空格和直撇号"
friccion = true                       # 可能导致失去或延误目标
patron = "P-NOMBRE-SOLO-LETRAS"       # 可选：目录中的模式
cw = ["sí", "sí", "sí", "en parte"]   # 认知走查：尝试、注意到、建立联系、看到进展
nota_cw = "提示说明了该怎么做，但要求用户换一种方式写自己的名字。"
evidencia = [{ cita = "src/lib/contacto.js:89-91", extracto = "export const NOMBRE_VALIDO = …" }]
```

证据是必需的：没有引用就不能进入模型。每个 `cw` 的取值为“sí”“no”或“en parte”。

对相关仓库的引用（`statfish contexto --repo-relacionado <ruta>`）在前面带上该仓库文件夹的名称：`{ cita = "backend:supabase/migrations/002.sql:14", extracto = "invitacion text not null" }`。`statfish
evidencia` 会对照那个仓库及其 commit 进行核对。完全位于注释中的摘录会被标出：对于只引用注释的摩擦规则，`validar` 会给出提醒。

## 使用链

```toml
[cadena]
inicio = "inicio"
profundidad_maxima = 30            # 按路径求和；超出时求解 (I − Q)⁻¹R（F7）
atribuibles = ["abandono_por_friccion", "perdida_silenciosa", "correo_directo", "contacto_con_friccion"]
perdida = ["abandono_por_friccion", "perdida_silenciosa"]   # 计为“流失”
con_friccion = { contacto = "contacto_con_friccion" }       # 出现过摩擦时结局会改变

[cadena.desenlaces]                # id = 文本；顺序即表格中的顺序
contacto = "没有摩擦的联系"
contacto_con_friccion = "经历摩擦后的联系"
abandono_por_friccion = "因代码中的摩擦点而离开"
```

使用 `[personas]` 时，`[cadena.cumple]` 说明每个结局完成了哪个目标，以及经由哪条路径：

```toml
[cadena.cumple]                    # 结局 = { 目标, 路径 }
solicitud_basica = { objetivo = "agendar_basica", ruta = "prevista" }
whatsapp_basica = { objetivo = "agendar_basica", ruta = "otra" }
solicitud_premium = { objetivo = "plan_premium", ruta = "prevista" }
```

每个用户按其自身的 `objetivo` 分类：

| 类别 | 何时 |
|---|---|
| `logra` | 结局经由预期路径完成了其目标 |
| `otra_ruta` | 经由其他路径完成了其目标（`ruta = "otra"`） |
| `otro_objetivo` | 完成了一个不属于他的目标 |
| `omite` | 结局不在 `[cadena.cumple]` 中：一无所获 |

`validar` 检查每个结局是否存在，以及每个目标是否是变量 `objetivo` 的一个取值。四个类别会按总体、按画像、按目标以及在每次不确定性抽样中分别计算。

一个状态可以有参数（`args`），`por_defecto` 可选，还可以有局部变量（`locales`），按顺序求值。它的分支可以直接给出（`[[estados.ramas]]`），也可以按情形给出（`[[estados.casos]]`）：采用第一个匹配的情形，并使用该情形自己的 `locales` 和 `ramas`。

```toml
[[estados]]
id = "envio_correo"
args = ["intento"]
por_defecto = { intento = 1 }
nombre = "通过电子邮件发送{'（第 2 次尝试）' if intento == 2 else ''}"   # 模板：状态在轨迹中的名称
superficies = ["POST /api/contacto"]                                     # 经过该状态时触及

[estados.locales]
tn = "p.token_no_listo_normal if intento == 1 else 0.002"
tf = "p.turnstile_falla_normal"

  [[estados.ramas]]
  prob = "(1 - tn) * (1 - tf)"
  va = "FIN:contacto"                 # FIN:<desenlace>、<estado> 或 $<argumento>
  accion = "提交：«¡Gracias por escribirnos!»"

  [[estados.ramas]]
  si = "agente"                       # 可选：只有匹配时该分支才存在
  prob = "tn"
  va = "tras_error"
  con = { intento = "intento", causa = "'R4'" }   # 目标状态的参数（表达式）
  accion = "在令牌到达之前提交：403"
  arco = "403 无令牌"                 # 可选：弧在覆盖统计中的标识（默认为 accion）
  regla = "R4"                        # 模板：可以写成 "{causa}"
  superficies = ["错误提示"]          # 可选：走这条分支时触及
```

每个状态的规则：

- 对每个用户，一个状态的各分支之和为 1。`validar` 会检查这一点。
- 概率为 0 的分支不存在：不会被抽到，不会被经过，也不计为弧。
- 一条路径的结局归于该路径上的**最后一条摩擦规则**（F8）。如果结局在 `con_friccion` 中且出现过摩擦，结局会改变。
- 弧是（状态，`arco` 或 `accion`）这一对，不含参数。具体的路由作为界面建模。
- 目标 `$siguiente` 从一个参数中取得状态。目标没有收到的参数取自它的 `por_defecto`。

### 视觉证据：`v.<pantalla>.<elemento>`

如果运行有渲染结果（`render/<pantalla>/<ancho>x<alto>.json`），链条中的表达式就可以使用 `v.<pantalla>.<elemento>`：用户在自己的窗口中找到该元素的概率（F16）。

```toml
[estados.locales]
q = "min(1, v.inicio.cta_portada * tec)"
```

- 每个用户的**窗口**是同一设备、同一断点类别中，与其 `pantalla` 最接近的已渲染尺寸。它记录在 `usuarios.csv` 的 `ventana` 列中。
- **在哪里使用**。只能在链条中使用：状态、情形和分支，以及它们的局部变量和模板。在网络、指标或画像中使用都是错误。
- **`validar` 检查什么**。屏幕和元素是否在脚本中。如果选择器在某个尺寸下找不到某个元素，该处的 P 为 0，并给出提醒。
- **F16 的四个参数**在有渲染时是必需的。它们是普通的 `[[parametros]]`，带 p10 到 p90，因此会纳入不确定性和 Morris 分析。它们不能是开关。
- **视觉修复要测量，而不是假设**。在 `render/guion.json` 中，变体是同一个 `ruta`，换一个 `id` 并加上 `estilo`：即修复所用的 CSS，渲染会在测量之前加入它。链条通过修复的开关读取它：

  ```toml
  locales = { q = "min(1, (v.inicio_r4.cta_premium if p.arreglo_r4 else v.inicio.cta_premium) * tec)" }
  ```

  如果修复之后用户仍然找不到该元素，这个分支就不再是代码的摩擦点：它走向 `FIN:abandono`，且没有规则。

| 参数 | 含义 | 符号 |
|---|---|---|
| `visual_retencion` | 每滚动一屏后剩余的注意力 | r |
| `visual_izquierda` | 视线偏向左侧的程度 | β |
| `visual_area` | 元素面积的权重 | γ |
| `visual_persistencia` | 看了别的东西之后继续寻找的概率 | ρ |

## 指标

```toml
[[metricas]]
id = "perdida_por_codigo"
texto = "可归因于代码的流失"
expr = "abandono_por_friccion + perdida_silenciosa"   # 各结局之和，按此顺序
```

## 画像

```toml
[[perfiles]]          # 采用第一个匹配的；最后一个应为 si = "True"
id = "S6"
nombre = "带着需求简报链接的客户"
si = "relacion == 'cliente_brief'"
texto = "收到了需求简报的链接，来填写它。"   # 使用 [personas] 时必填
```

报告按 id 的自然顺序列出它们：S1, S2, …, S10。使用 `[personas]` 时，`texto` 用一句话说明这是谁、来做什么；它会出现在画像卡片、HTML 和 `perfiles.csv` 中。

## 覆盖

```toml
[[factores]]          # 这些因子的所有取值对都必须出现（F6）
id = "plataforma"
expr = "'android' if sistema == 'android' else 'otra'"

[[superficies]]       # 除此之外，每条规则也计为一个界面
id = "/servicios/tiendas-online"
clase = "服务页面（src/paginas/Servicio.jsx）"   # 等价类
usuario = "agente"    # 可选：由用户触及，没有自己的分支

[cobertura]
candidatos_universo = 60000      # 用于估计成对组合全集的 q 中的用户数
candidatos_por_vuelta = 3000     # AETG 每一轮的候选数
universo_arcos = 20000           # 其中用于估计弧全集的用户数

[cobertura.aplanada.parametros]  # q：同一网络，但把少见情况放大
js_off = 0.15

[cobertura.aplanada.distribuciones]
canal = { google = 0.2, redes = 0.8 }
servicio_base = "uniforme"
```

## 敏感性

```toml
[sensibilidad]        # Morris（F10）；参数的顺序决定抽样
parametros = ["resuelve_nombre_claro", "pega_rapido_comparando"]
metricas = ["contacto_total", "perdida_por_codigo"]
ordenar_por = "perdida_por_codigo"
trayectorias = 10
niveles = 4
usuarios = 2000       # 不确定性人群中的前若干个用户
```

## 假说

```toml
[[hipotesis]]         # 只能改变参数；修复用开关表示
id = "r9"
texto = "R9：把标题区的«Cuéntanos tu proyecto»指向表单"
cambios = { usa_cta_brief_web = 0.0 }
```

## 看法与传染

可选。没有 `[contagio]` 时，每个用户独自使用产品，结果没有任何变化。有这一节时，每个人会根据自己的经历带着一种看法离开，并可以讲给之后到来的人：

```toml
[contagio]
texto = "客户之间的口碑"
comparte = "p.cuenta_mala if opinion == 'adversa' else p.cuenta_buena"   # P(讲述自己的经历)
alcance = "(20 if cliente == 'empresa' else 10) * p.alcance"             # 平均能传到多少人
convence = "p.convence"                     # P(听的人相信)
susceptible = "1"                           # 可选：听的人相信的程度，从 0 到 1
homofilia = "p.homofilia"                   # 可选：听众中与讲述者同组的比例
grupo = "cliente"                           # 可选：什么算“他的群体”；默认为其画像
rondas = 4                                  # 可选（5）：会有多少批新的到访者
agentes = 1500                              # 可选（2,000）：验证 F20 的模拟中的人数
repeticiones = 30                           # 可选（40）：该模拟的重复次数

[contagio.opinion]                          # 每个结局留下什么看法；不在此列的结局不产生看法
solicitud_basica = "favorable"
abandono_por_friccion = "adversa"
```

- **谁来讲、谁来听**。`comparte`、`alcance` 和 `convence` 描述讲述者，`susceptible` 描述听者。四者都可以读取 `opinion`，即所讲述的看法（`favorable` 或 `adversa`），以及用户的变量。`homofilia` 和 `grupo` 只能读取变量。凡是概率都在 0 到 1 之间；`alcance` 从 0 起。
- **好的和坏的，各有自己的先验**。引擎不假定坏的经历会被讲得更多。如果模型要这样设定，就要为两者各给一个带范围的先验。
- **`opinion_previa`**。有这一节时，引擎会加入这个变量：到访者带来的看法，取值为 `ninguna`、`favorable` 或 `adversa`。只有链条能读取它，因为它每一轮都会变化：

  ```toml
  [[estados]]
  id = "llegada"
  locales = { desiste = "p.desiste_si_adversa if opinion_previa == 'adversa' else 0.0" }
  ```

  `validar` 会用每种先前看法检查链条，并在没有任何地方读取它时给出提醒：那样的话，看法虽然被讲述，却不会改变任何人的行为。
- **公式**。F19 是每个用户说服某人的概率。F20 把看法从一批到访者带到下一批（见 [formulas.md](formulas.md)）。第 0 轮是没有传染的模型。
- **敏感性**。`sensibilidad = ["…"]` 指定哪些假设进入它的 Morris 分析。默认是本节表达式中用到且带范围的那些假设。

## 生成器的保真度

除了对网络中每个情形的自动检查（F12），还可以声明边缘分布：

```toml
[[fidelidad]]
texto = "给定手机时的 iOS（锚点）"
expr = "sistema == 'ios'"
dado = "dispositivo == 'movil'"
declarada = "d.sistema_movil.ios"
```

## 合成姓名

```toml
[nombres.listas]
mujer = ["Camila", "Javiera"]
hombre = ["Matías", "Diego"]
otro = ["Alex", "Ariel"]
apellido = ["González", "Muñoz"]
empresa = ["Reparto Rápido SpA"]

[[nombres.casos]]     # 采用第一个匹配的；按顺序抽取，最后一个为准
si = "cliente == 'empresa'"
sorteos = ["e:empresa"]
plantilla = "{e}"

[[nombres.casos]]
si = "genero == 'mujer'"
sorteos = ["n:mujer", "a:apellido"]
plantilla = "{n} {a}"

[[nombres.casos]]
sorteos = ["n:otro", "a:apellido"]
plantilla = "{n} {a}"
```

这些姓名不属于真实的人。如果出现重复，就重新抽取。使用 `[personas]` 时，姓名必须与性别相符：按性别分开名单，并用每个情形的 `si` 选择名单。如果没有任何情形读取 `genero` 变量，`validar` 会给出提醒。

## 运行中的其他文件

| 文件 | 由谁写 | 保存什么 |
|---|---|---|
| `contexto.toml` | `statfish contexto` | 问题、国家、受众、日期、报告语言、仓库及其相对路径、commit、技术栈 |
| `descubrimientos/inventario.json` | `statfish contexto` 或 `statfish inventario` | 带行数、字节数、token 数（F17）和类型的文件列表；仓库类别和阅读批次 |
| `descubrimientos/candidatos.json` | `statfish candidatos` | 按批次列出流程可能出错的地方，以及因上限或流程范围而排除了多少 |
| `descubrimientos/lotes/<lote>.json` | `explorador` 智能体 | 每个批次的发现（附证据），以及对每个候选的回答 |
| `descubrimientos/candidatos.toml` | `statfish descubrimientos` | 每个候选得到了什么回答以及原因 |
| `descubrimientos/*.toml` | `statfish descubrimientos` 和智能体 | `producto`、`marca`、`objetivos`、`pantallas`、`reglas`、`entorno`、`audiencia` 和 `datos`，已合并并附引用；`lotes.toml` 是阅读日志 |
| `descubrimientos/revision/` | `statfish revision` 和 `revisor` 智能体 | `muestra.json`、标记 `k*.json` 和 `consenso.json` |
| `descubrimientos/coherencia.toml` | 智能体 | 对每个标记的处理：约束、界限、依赖或舍弃 |
| `recorrido.toml` | 智能体 | 工作日志、代码地图、模式检查清单、被否定的假说 |
| `anclas/` | `statfish anclas --copiar` 或智能体 | 运行所用锚点的副本 |
| `elicitacion/k*.json` | `elicitador` 智能体 | K 份回答，原样保存 |
| `elicitacion/combinada.json` | `statfish elicitar combinar` | 混合分布（F3）和散度（F13） |
| `relatos.toml` | 智能体 | 每个用户一行，附其 `huella` |
| `hallazgos.toml`、`lectura.md` | 智能体 | 带标记（见 [informe.md](informe.md)） |
| `conteos.toml`、`calibracion.toml` | 智能体和 `statfish calibrar` | 真实计数和后验参数 |
| `render/pantallas.json` | `statfish pantallas` | 要渲染的尺寸、选择每个尺寸的原因、其质量，以及每个画像被覆盖的比例 |
| `render/guion.json` | `statfish pantallas`（根据 `pantallas.toml`）和智能体 | 每个屏幕的路由、步骤（`click`、`llenar`、`elegir`、`esperar`、`tecla`）、元素 `{id: selector}`，变体中还有 `estilo`：某个修复的 CSS |
| `render/<pantalla>/<ancho>x<alto>.{png,json}` | `statfish-render`（Playwright） | 整页截图和每个元素的测量结果：方框、是否可见、是否被遮挡及其对比度。折成两行的链接带有 `fragmentos`，每行一个方框 |
| `comprobacion/guion.json` | 智能体 | 如何在浏览器中验证每个摩擦点（见 [comprobacion.md](comprobacion.md)） |
| `comprobacion/resultados.json` | `statfish-comprobar`（Playwright） | 每个摩擦点是否发生，以及用户看到了什么 |
| `salida/`、`informe.md`、`informe.html`、`manifiesto.json` | `statfish correr` | 计算结果；不要手动编辑 |

`salida/` 中新增的内容，与 `resultados.json` 等文件放在一起：

- `perfiles.csv` 和 `usuarios.csv`：UTF-8，以逗号为分隔符，以点为小数点（见 [informe.md](informe.md)）。
- `visual/<pantalla>/<ancho>x<alto>.json`：p50 下的注意力场，以及每次渲染的热力图。
- `visual/<pantalla>/<ancho>x<alto>.png`：以图片形式呈现的同一注意力场，便于查看（见 [informe.md](informe.md)）。`statfish visual` 也会写出它。
