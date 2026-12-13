/** Los textos del sitio en chino simplificado. La forma y lo que va entre llaves están explicados en es.js. */
export default {
  paginas: {
    '/': {
      titulo: 'Statfish：从代码出发模拟你的用户',
      descripcion:
        'Claude Code 插件：读取你的代码仓库，一次模拟数千名用户，告诉你谁没能完成什么、卡在哪一步、原因是什么，所有数字均可复现。',
    },
    '/documentacion': {
      titulo: 'Statfish 文档：安装、使用与参考',
      descripcion:
        '在 Claude Code 中安装 Statfish，完成第一次运行，读懂报告并解决遇到的问题。包含每条命令、模型格式以及全部计算公式的说明。',
    },
    '/404': {
      titulo: '找不到页面 — Statfish',
      descripcion: '你要找的页面不存在。',
    },
  },
  altImagen:
    'Óscar，为 Statfish 做调查的橙色与珍珠色地图鱼，黑色背景，旁边是插件名称',
  enlaceExterno: '（在新标签页中打开）',
  saltar: '跳到正文',
  navegacion: {
    nombre: '主导航',
    metodo: '工作原理',
    informe: '报告',
    enjambre: '对比',
    preguntas: '常见问题',
    documentacion: '文档',
    instalar: '安装',
    tema: '浅色主题',
    idioma: '语言',
  },
  copiar: {
    boton: '复制',
    comando: '第 {n} 条命令',
    codigo: '代码',
    hecho: '已复制',
    fallo: '请手动复制',
    avisoHecho: '已复制到剪贴板。',
    avisoFallo: '无法复制。代码已选中。',
  },
  pie: {
    titulo: '让 Óscar\n调查你的\n仓库',
    alt: '一条天然体色的地图鱼，灰色身体带橙色斑纹，从角落游入，遮住标题的末尾',
    credito:
      '照片：一条天然体色的地图鱼，{autor} 摄，来自 Wikimedia Commons，许可协议为 {licencia}。已用 2006 年的原始版本找回阴影细节，用 Real-ESRGAN 放大、增强细节并去除背景。',
    codigo: 'GitHub 上的代码',
  },
  ficha: {
    titulo: '安装与使用',
    version: '版本 {version}',
    uso: '谁没能联系上我们？卡在哪一步？为什么？',
    pie: '前两条在终端中运行，第三条在你的仓库里的 Claude Code 中运行。需要 Python 3.11 或更高版本。{documentacion}。{codigo}',
    documentacion: '阅读文档',
    codigo: '在 GitHub 上查看代码',
  },
  portada: {
    guia: '首页',
    titulo: '从你的代码出发，\u200B一次模拟\u200B数千名用户。',
    bajada:
      '一个 Claude Code 插件，读取你的代码仓库，模拟数千人使用你的产品：谁没能完成什么、卡在哪一步、为什么，并指出造成问题的那一行代码。',
    alt: 'Óscar，一条地图鱼的侧面：珍珠色身体，橙色斑纹，黑色斑点',
    epigrafe: 'Óscar（{especie}），Statfish 的调查员 · 照片：{autor}，Pexels',
  },
  cifras: [
    ['250,000 名用户', '这是默认值，可以修改。更棒的是，他们全都装得进你的用量窗口'],
    ['1 个智能体', '读取代码，分配画像和概率，由引擎抽样'],
    ['确定性模型', '永远得到相同的结果'],
  ],
  metodo: {
    titulo: '工作原理',
    entrada:
      '一次运行经过八个阶段，从你的问题到报告。语言模型读取代码并描述概率。抽样和数字都来自引擎。',
    nota: '还有一个可选阶段：如果你有不含个人数据的真实计数，{calibrar} 会修正假设，并显示每个数字对假设的依赖程度。',
    pasos: [
      {
        quien: '你，在 Claude Code 中',
        titulo: '你提出一个问题',
        texto: '在你的仓库里写下你想知道的事。不需要你的用户数据。',
        detalle: '小仓库会完整读取。大仓库则先读路由、表单和样式。',
      },
      {
        quien: 'Claude Code 读取',
        titulo: '分批探索你的代码',
        texto: '每个批次一个探索代理，并行浏览屏幕、表单、样式和配置。每个发现都附带它的“文件:行号”。',
        detalle: '没有引用就没有规则：拿不出证据的内容不会进入模型。',
      },
      {
        quien: '引擎合并',
        titulo: '汇总探索结果',
        texto: '把各批次合并成你的产品地图：它的目标、屏幕、规则，以及它面向谁。画像由此而来。',
        detalle: 'statfish evidencia 检查每条引用在你的提交中是否仍然有效。',
      },
      {
        quien: 'Claude Code 声明，引擎计算',
        titulo: '从你的代码构建画像',
        texto: '每个画像都从九个基础特征开始，从年龄到屏幕。在你的代码中搜索后，再加上你的产品所区分的特征。',
        detalle: '每个特征来自公开来源，例如智利国家统计局（INE）或 StatCounter，或来自五次带区间的独立估计。',
      },
      {
        quien: 'Claude Code 审阅',
        titulo: '检查每个人是否合理',
        texto: '你的代码阻止的事不会发生，不太可能的事会设上限，这样就不会有模拟出来的人是不可能的组合。',
        detalle: '三个审阅代理各自独立，在样本中标出奇怪的组合。他们不改数字：每个标记都会变成一条规则。',
      },
      {
        quien: '渲染负责测量（如果你的网站能运行）',
        titulo: '查看每个屏幕上能看到什么',
        texto: '用 Playwright 以覆盖大多数人的尺寸打开你的产品，测量哪些按钮看得见、哪些被遮住、哪些落在首屏之外。',
        detalle: '这一步是可选的，安装任何东西之前都会先征求同意。没有渲染时，能否找到按钮就是一个带区间的假设。',
      },
      {
        quien: '引擎抽样，不用 LLM',
        titulo: '模拟数千人',
        texto: 'Claude Code 根据你的代码描出通向每个目标的路径，引擎用一个种子抽样出走这些路径的人。250,000 人花费 0 个 token。',
        detalle: '内部机制：画像的贝叶斯网络 P(画像)，以及使用过程的马尔可夫链 P(流程 | 画像)。',
      },
      {
        quien: '引擎撰写，不联网',
        titulo: '把报告交给你',
        texto: '报告留在你的仓库里，有 HTML 和 Markdown 两种格式，外加两张表格和一份清单。相同的种子得到相同的字节。',
        detalle: 'statfish reproducir 重新计算这次运行，不需要 Claude Code，也不需要任何 LLM。',
      },
    ],
  },
  vinetas: {
    ejemplo: '示例',
    pregunta: {
      lugar: '你的仓库',
      texto: '谁没能完成预约？',
      sigue: '{orden} 测量仓库，并把读取工作分成批次',
    },
    lotes: {
      modo: '并行',
      hallazgos: [
        '基础保养、高级套餐和企业套餐',
        '首页和表单，以及它们的按钮',
        '圣地亚哥的骑行者和配送车队',
        '姓名不接受连字符或撇号',
        '低于 768 px 时，菜单会折叠',
      ],
      pie: '每个发现都描述你的产品，并附上证明它的那一行。',
    },
    descubrimientos: { pie: 'statfish evidencia：所有引用在该提交中仍然有效。' },
    perfil: {
      nombre: '画像：手机或平板',
      base: '基础：{n} 个特征，取最常见的组合',
      rasgos: [
        ['性别', '男'],
        ['年龄', '18 至 29'],
        ['社会经济水平', 'D'],
        ['技术水平', '中等'],
        ['所在地', '圣地亚哥南部'],
        ['目标', '基础保养'],
        ['需求', '紧急'],
        ['设备', '手机'],
        ['屏幕', '360 × 800'],
      ],
      sumados: '在你的代码中搜索后新增的特征',
      rasgosSumados: [
        ['谁在咨询', '个人'],
        ['姓名带连字符或撇号', '否'],
      ],
    },
    coherencia: {
      filas: [
        ['约束', '没有企业税号，就没有人会询价企业套餐'],
        ['依赖', '目标取决于社会经济水平'],
        ['界限', 'SES 为 D 或 E 时，很少有人找高级套餐'],
        ['审阅代理', '三个中有两个标记的才算数'],
      ],
      pie: '审阅代理的每个标记都会变成这样一条规则。',
    },
    render: {
      filas: ['清晰可见', '看不见：藏在菜单里', '看得见，但对比度低'],
      pie: '由此得出每个按钮在每个人屏幕上的 P(找到)。',
    },
    poblacion: {
      titulo: '每 {n} 人中',
      semilla: '种子 {semilla}',
      pie: '这些是示例的中位数。区间见报告。',
    },
    carpeta: {
      archivos: ['报告，供阅读', '同一份报告，Markdown 格式', '每行一个画像', '每行一个人', '每个文件的指纹'],
      pie: 'statfish reproducir：31 个文件中有 31 个逐字节相同。',
    },
  },
  informe: {
    guia: '报告',
    titulo: '报告里有什么',
    entrada:
      '在测试网站 Taller Brisa 上的一次示例运行。数字仅作说明，并非来自真实案例。报告会说明有多少人达成目标、多少人因代码而流失，以及哪个摩擦点影响最大。',
    grafico: '在示例中，\u200B每 100 人有 {p50} 人\u200B通过预期路径\u200B达成目标\u200B（{p5} 至 {p95}）',
    leyenda: '以每 100 名到访者计。圆点表示中位数，色带表示可能的区间（p5 至 p95）。',
    desenlaces: {
      prevista: '通过预期路径达成',
      'otra-ruta': '通过其他路径达成',
      'otro-objetivo': '最终落在另一个目标',
      'sin-nada': '一无所获地离开',
      perdida: '因代码而流失',
    },
    intervalo: '{p50}，{p5} 至 {p95}',
    fricciones: '影响最大的摩擦点',
    friccion: '每 1,000 次到访有 {p50} 次离开（{p5} 至 {p95}）',
    textosFricciones: {
      R4: '套餐的按钮对比度低。',
      R3: '低于 768 px 时，预约按钮被收进折叠的菜单里。',
    },
  },
  comparacion: {
    guia: '对比',
    titulo: '为什么不用\u200B智能体群？',
    entrada:
      'MiroFish 之类的模拟器给每个人配一个语言智能体，让它在每一轮做决定。Statfish 只用一个智能体读取代码，把抽样交给确定性引擎。',
    columnas: ['方面', '智能体群', 'Statfish'],
    filas: [
      ['谁决定每一步', '每人一个语言智能体，每一轮都要', '用种子抽样的使用链，智能体只读取代码'],
      ['成本随什么增长', '人数乘以轮数', '代码的大小，而人群花费 0 个 token'],
      ['两次相同的运行', '得到不同的结果', '得到相同的字节'],
      ['概率', '不予说明', '明确给出，并附带区间'],
      ['发现从何而来', '来自智能体的回答', '来自一行代码，附带“文件:行号”'],
      ['用户之间的互动', '有，观点和传染', '到访者之间的口碑，附带公式和区间'],
    ],
    nota: '以 Claude Sonnet 5.5 计，项目的可行性分析估算：100 个智能体运行 40 轮的智能体群约需 52 美元，而 Statfish 在一个中等规模的仓库上运行一次约需 2.8 美元。这些是估算，不是实测。',
  },
  preguntas: {
    titulo: '常见问题',
    lista: [
      [
        '我需要提供用户数据吗？',
        '不需要。Statfish 从带区间的先验和公开锚点出发，例如各类设备的屏幕分布。如果你有真实计数，/statfish:calibrar 可以在不使用个人数据的情况下纳入它们。',
      ],
      [
        '我的代码会离开我的电脑吗？',
        '读取代码的是 Claude Code，与你会话中的任何其他任务一样。负责抽样和计算的引擎在你的电脑上运行，使用 Python，不联网。',
      ],
      [
        '这些数字是预测吗？',
        '不是。它们是根据代码计算出的带区间的先验，用来给摩擦点排序、比较修复方案，而不是预测销量。',
      ],
      [
        '它不做什么？',
        '它不模拟用户之间的对话。口碑以一个假设公开的模型纳入：每个人都可以把自己的经历告诉之后到访的人，报告会说明结果因此改变多少。',
      ],
      [
        '运行它需要什么？',
        '支持插件的 Claude Code，以及 Python 3.11 或更高版本。屏幕渲染是可选的：使用 Node 18 或更高版本和 Playwright，skill 会在安装前请你确认。',
      ],
    ],
  },
  noEncontrada: {
    titulo: '找不到页面',
    texto: '你要找的地址不存在。{volver}。',
    volver: '返回首页',
  },
  documentacion: {
    titulo: '文档',
    bajada: '安装 Statfish、在你的仓库中运行、读懂报告以及解决问题所需的一切。',
    indice: '目录',
    nombreIndice: '文档目录',
    rotulos: { terminal: '终端', salida: '输出' },
    grupos: { empezar: '开始', usar: '使用', referencia: '参考', proyecto: '项目' },
    secciones: {
      'que-es': '简介',
      instalar: '安装',
      'primera-corrida': '第一次运行',
      skills: 'Skill 与智能体',
      etapas: '阶段与文件夹',
      'leer-informe': '阅读报告',
      render: '屏幕渲染',
      reproducir: '复现与比较',
      calibrar: '校准',
      problemas: '常见故障',
      comandos: '命令',
      modelo: 'modelo.toml',
      expresiones: '表达式',
      comprobacion: '验证摩擦点',
      informe: '报告与标记',
      formulas: '公式',
      metodo: '方法',
      fuentes: '来源',
      limites: '隐私与局限',
      ampliar: '扩展与许可',
      glosario: '术语表',
    },
  },
}
