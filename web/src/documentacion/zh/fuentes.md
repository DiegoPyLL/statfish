# 来源：锚点与文献

## 锚点登记

它们存放在 `datos/anclas/<fuente>/<país>/<periodo>.toml` 中。每个文件汇集一个来源、一个国家和一个时期的锚点：

```toml
fuente = "statcounter"
titulo_fuente = "StatCounter Global Stats"
pais = "CL"
pais_nombre = "chile"            # 用于 URL 模板
periodo = "2026-10"
consultado = 2026-11-20          # 读取的日期
vigencia_meses = 6               # 需要重新查询之前的有效期
unidad = "%"

[[anclas]]
id = "statcounter-CL-plataforma-2026-10"
titulo = "Plataforma (escritorio, celular, tablet), Chile, oct-2026"
url = "https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/chile"
plantilla_url = "https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/{pais_nombre}"
valores = { escritorio = 50.05, movil = 49.12, tablet = 0.84 }   # 与发布时一致
```

每个权重的**确定顺序**：

1. 登记中该国家、该时期仍然有效的锚点：`statfish anclas --pais CL`。
2. 如果缺少或已过期，智能体用它的 `plantilla_url` 查询，以同样的格式把副本保存到运行的 `anclas/` 中，并建议把它加入插件的登记。
3. 如果没有公开来源，就用 K 次独立引出得到的先验，并在报告中标为先验。

运行会保存它用到的每个锚点的副本（`statfish anclas --corrida <corrida> --copiar`），因此即使登记发生变化也能复现。引擎从不联网：查询由智能体完成，并被保存下来。

### 初始锚点

全部于 2026-11-20 为 Volutus 案例查询：

| Id | 内容 | 有效期 |
|---|---|---|
| `statcounter-CL-plataforma-2026-10` | 智利的桌面电脑、手机和平板 | 6 个月 |
| `statcounter-CL-sistema-movil-2026-10` | 智利的 Android 和 iOS | 6 个月 |
| `statcounter-CL-sistema-escritorio-2026-10` | 智利的 Windows、macOS 和 Linux | 6 个月 |
| `statcounter-CL-navegador-2026-10` | 智利的浏览器，所有平台 | 6 个月 |
| `sii-CL-empresas-tamano-2024` | 按规模划分的有销售额的企业（SII） | 12 个月 |
| `ine-CL-empresas-activas-2025` | 活跃企业（INE） | 12 个月 |
| `webmcp-estado-2026-11` | WebMCP 的状态：origin trial 与支持情况 | 2 个月 |

## 按技术分类的文献

- **运行剖面与使用链。**
  - Musa，“Operational profiles in software-reliability engineering”，IEEE Software，1993。
  - [Whittaker 与 Thomason，1994](https://www.site.uottawa.ca/~gvj/papers/Software%20Engineering%20IEEE%20Transactions%20on%201994%20Whittaker.pdf)。
  - [运行剖面，ACM Computing Surveys](https://dl.acm.org/doi/abs/10.1145/2518106)。
- **言语化的分布与先验的混合。**
  - [Meister et al., NAACL 2025](https://arxiv.org/abs/2411.05403)。
  - [Evi-DA](https://arxiv.org/pdf/2603.13305)。
  - [AutoElicit, ICML 2025](https://arxiv.org/abs/2411.17284)。
  - [Wisdom of the silicon crowd](https://www.science.org/doi/10.1126/sciadv.adp1528)。
  - 量表类回答：[SSR, Maier et al. 2025](https://arxiv.org/abs/2510.08338)。
- **合成人物：先有结构，后有叙述。**
  - [LLM Generated Persona is a Promise with a Catch, NeurIPS 2025](https://arxiv.org/abs/2503.16527)。
  - [81 篇论文的综述](https://arxiv.org/abs/2504.04927)。
  - [Verbalized Sampling](https://arxiv.org/abs/2510.01171)。
- **组合测试**。Kuhn 与 Wallace（2004）；[Kuhn, NIST](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=910001)。
- **敏感性**。Morris（1991）；Saltelli；[JASSS 17(3):11](https://jasss.soc.surrey.ac.uk/17/3/11.html)。
- **把 LLM 当作用户**（为什么它们不决定行为）。
  - [ShopCART, Lu et al. 2025](https://arxiv.org/abs/2503.20749)。
  - [UXAgent](https://arxiv.org/abs/2502.12561)。
  - [Generative Agent Simulations of 1,000 People](https://arxiv.org/abs/2411.10109)。
- **用 LLM 做认知走查。**
  - [Synthetic Cognitive Walkthrough](https://arxiv.org/pdf/2512.03568)。
  - [用智能体做 GenderMag](https://dl.acm.org/doi/full/10.1145/3801978)。
- **看法与传染。**
  - [Kempe、Kleinberg 与 Tardos，KDD 2003](https://www.cs.cornell.edu/home/kleinber/kdd03-inf.pdf)：独立级联模型。
  - [Aral 与 Walker，Science 2012](https://pubmed.ncbi.nlm.nih.gov/22722253/)：影响力与易感性，分开处理。
  - [Aral、Muchnik 与 Sundararajan，PNAS 2009](https://www.pnas.org/doi/10.1073/pnas.0908800106)：同质性可能被误认为传染。
  - [East、Hammond 与 Wright，IJRM 2007](https://researchinnovation.kingston.ac.uk/en/publications/the-relative-incidence-of-positive-and-negative-word-of-mouth-a-m-2/)：正面口碑的频率约为负面口碑的 3 倍。
  - [East、Hammond 与 Lomax，IJRM 2008](https://ideas.repec.org/a/eee/ijrema/v25y2008i3p215-224.html)：正面口碑通常更能影响购买概率。
  - [Chuang et al., Findings of NAACL 2024](https://aclanthology.org/2024.findings-naacl.211/)：语言智能体倾向于达成共识，所以它们不决定看法。
  - [MiroFish](https://github.com/666ghj/MiroFish)：每个智能体的影响力权重和立场，仅作参考。它的代码采用 AGPL-3.0 许可，没有被使用。
- **在浏览器中验证发现。**
  - [Humanish](https://github.com/danielgwilson/humanish)：一个植入缺陷的基准，每个疑点都有结论。
  - [Gauntlet](https://github.com/jesposito/gauntlet)：重复每个发现并加以分类。
- **代码与智能体。**
  - [LocAgent](https://arxiv.org/abs/2503.09089)。
  - [RepoGraph](https://github.com/ozyyshr/RepoGraph)。
  - [AutoE2E](https://arxiv.org/abs/2408.01894)。
- **与智能体群的比较。**
  - [MiroFish](https://github.com/666ghj/MiroFish)。
  - [WPP 的测试](https://cms.research.wpp.com/?research_feed=mirofish-is-swarm-intelligence-worth-the-cloud-bill)。

完整列表及每一项的背景说明见仓库中的 `docs/viabilidad.md#fuentes`。
