# 情報源：アンカーと文献

## アンカーの登録

アンカーは `datos/anclas/<fuente>/<país>/<periodo>.toml` にあります。各ファイルは、一つの情報源、一つの国、一つの期間のアンカーをまとめたものです。

```toml
fuente = "statcounter"
titulo_fuente = "StatCounter Global Stats"
pais = "CL"
pais_nombre = "chile"            # URL テンプレート用
periodo = "2026-10"
consultado = 2026-11-20          # 読み取った日
vigencia_meses = 6               # 再確認が必要になるまでの有効期間
unidad = "%"

[[anclas]]
id = "statcounter-CL-plataforma-2026-10"
titulo = "Plataforma (escritorio, celular, tablet), Chile, oct-2026"
url = "https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/chile"
plantilla_url = "https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/{pais_nombre}"
valores = { escritorio = 50.05, movil = 49.12, tablet = 0.84 }   # 公表されたとおり
```

各重みの**決定の順序**：

1. その国と期間について、登録にある有効なアンカー：`statfish anclas --pais CL`。
2. ないか期限切れなら、エージェントが `plantilla_url` で調べ、同じ書式で実行の `anclas/` にコピーを保存し、プラグインの登録への追加を提案します。
3. 公開された情報源がなければ、K 回の独立したエリシテーションによる事前分布を使い、レポートで事前分布と明示します。

実行は使ったアンカーのコピーを保存する（`statfish anclas --corrida <corrida> --copiar`）ので、登録が変わっても再現できます。エンジンはネットワークに一切アクセスしません。調べるのはエージェントで、その結果は保存されます。

### 初期のアンカー

すべて 2026-11-20 に Volutus の事例のために調べたものです。

| Id | 内容 | 有効期間 |
|---|---|---|
| `statcounter-CL-plataforma-2026-10` | チリのデスクトップ、スマートフォン、タブレット | 6 か月 |
| `statcounter-CL-sistema-movil-2026-10` | チリの Android と iOS | 6 か月 |
| `statcounter-CL-sistema-escritorio-2026-10` | チリの Windows、macOS、Linux | 6 か月 |
| `statcounter-CL-navegador-2026-10` | チリのブラウザー、全プラットフォーム | 6 か月 |
| `sii-CL-empresas-tamano-2024` | 売上のある企業の規模別の数（SII） | 12 か月 |
| `ine-CL-empresas-activas-2025` | 活動中の企業（INE） | 12 か月 |
| `webmcp-estado-2026-11` | WebMCP の状況：origin trial と対応状況 | 2 か月 |

## 技法別の文献

- **運用プロファイルと利用チェーン。**
  - Musa「Operational profiles in software-reliability engineering」IEEE Software、1993 年。
  - [Whittaker と Thomason、1994 年](https://www.site.uottawa.ca/~gvj/papers/Software%20Engineering%20IEEE%20Transactions%20on%201994%20Whittaker.pdf)。
  - [運用プロファイル、ACM Computing Surveys](https://dl.acm.org/doi/abs/10.1145/2518106)。
- **言語化された分布と事前分布の混合。**
  - [Meister et al., NAACL 2025](https://arxiv.org/abs/2411.05403)。
  - [Evi-DA](https://arxiv.org/pdf/2603.13305)。
  - [AutoElicit, ICML 2025](https://arxiv.org/abs/2411.17284)。
  - [Wisdom of the silicon crowd](https://www.science.org/doi/10.1126/sciadv.adp1528)。
  - 尺度型の回答には：[SSR, Maier et al. 2025](https://arxiv.org/abs/2510.08338)。
- **合成ペルソナ：物語より先に構造。**
  - [LLM Generated Persona is a Promise with a Catch, NeurIPS 2025](https://arxiv.org/abs/2503.16527)。
  - [81 本の論文のレビュー](https://arxiv.org/abs/2504.04927)。
  - [Verbalized Sampling](https://arxiv.org/abs/2510.01171)。
- **組み合わせテスト**。Kuhn と Wallace（2004）、[Kuhn, NIST](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=910001)。
- **感度**。Morris（1991）、Saltelli、[JASSS 17(3):11](https://jasss.soc.surrey.ac.uk/17/3/11.html)。
- **ユーザーとしての LLM**（行動を決めさせない理由）。
  - [ShopCART, Lu et al. 2025](https://arxiv.org/abs/2503.20749)。
  - [UXAgent](https://arxiv.org/abs/2502.12561)。
  - [Generative Agent Simulations of 1,000 People](https://arxiv.org/abs/2411.10109)。
- **LLM による認知的ウォークスルー。**
  - [Synthetic Cognitive Walkthrough](https://arxiv.org/pdf/2512.03568)。
  - [エージェントによる GenderMag](https://dl.acm.org/doi/full/10.1145/3801978)。
- **意見と伝播。**
  - [Kempe、Kleinberg、Tardos、KDD 2003](https://www.cs.cornell.edu/home/kleinber/kdd03-inf.pdf)：独立カスケードモデル。
  - [Aral と Walker、Science 2012](https://pubmed.ncbi.nlm.nih.gov/22722253/)：影響力と受容性を分けて扱う。
  - [Aral、Muchnik、Sundararajan、PNAS 2009](https://www.pnas.org/doi/10.1073/pnas.0908800106)：同類性は伝播と取り違えられることがある。
  - [East、Hammond、Wright、IJRM 2007](https://researchinnovation.kingston.ac.uk/en/publications/the-relative-incidence-of-positive-and-negative-word-of-mouth-a-m-2/)：肯定的な口コミは否定的な口コミの約 3 倍多い。
  - [East、Hammond、Lomax、IJRM 2008](https://ideas.repec.org/a/eee/ijrema/v25y2008i3p215-224.html)：購入確率をより大きく動かすのは、たいてい肯定的な口コミ。
  - [Chuang et al., Findings of NAACL 2024](https://aclanthology.org/2024.findings-naacl.211/)：言語エージェントは合意に向かいやすいので、意見は決めさせない。
  - [MiroFish](https://github.com/666ghj/MiroFish)：各エージェントの影響の重みと立場、参考として。コードは AGPL-3.0 で、使っていません。
- **ブラウザーで発見事項を確かめる。**
  - [Humanish](https://github.com/danielgwilson/humanish)：欠陥を仕込み、疑いを一つずつ解決したベンチマーク。
  - [Gauntlet](https://github.com/jesposito/gauntlet)：各発見事項を繰り返し、分類する。
- **コードとエージェント。**
  - [LocAgent](https://arxiv.org/abs/2503.09089)。
  - [RepoGraph](https://github.com/ozyyshr/RepoGraph)。
  - [AutoE2E](https://arxiv.org/abs/2408.01894)。
- **スウォームとの比較。**
  - [MiroFish](https://github.com/666ghj/MiroFish)。
  - [WPP のテスト](https://cms.research.wpp.com/?research_feed=mirofish-is-swarm-intelligence-worth-the-cloud-bill)。

一覧の全体と各項目の背景は、リポジトリの `docs/viabilidad.md#fuentes` にあります。
