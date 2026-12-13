# レポート、読み解き、発見事項、issue

`statfish correr` が書く `informe.md` は二つの部分からなります。エンジンが計算する固定の表と、マーカーを解決したエージェントの `lectura.md` です。**手で書く数字は一つもありません**。モデルが変われば実行し直し、テキストを再生成します。編集はしません。

同じ結果と同じ読み解きを持つ `informe.html` も書き、`[personas]` があれば二つの表 `salida/perfiles.csv` と `salida/usuarios.csv` も書きます。すべて manifest に入るので、`reproducir` はこれらもバイト単位で比べます。

## マーカー

`{{ruta|filtro}}` は `salida/resultados.json` から、または接頭辞 `contexto.` を付けて `contexto.toml` から値を取り、実行の言語で書式を整えます。

| マーカー | 結果 |
|---|---|
| `{{metricas.perdida_por_codigo\|pct}}` | `1.3%` |
| `{{metricas.perdida_por_codigo\|pct:2}}` | `1.27%` |
| `{{metricas.contacto_total\|pp:1}}` | `23.6`（ポイント、「100 人あたり」） |
| `{{reglas.R9.perdida\|mil}}` | `3.59`（「1,000 人あたり」） |
| `{{robustez.n}}` | `200` |
| `{{morris.0.parametro\|texto}}` | `resuelve_nombre_claro` |
| `{{contexto.repo.commit_corto\|texto}}` | `76b713a` |
| `{{objetivos.categorias.logra.valor\|pct}}` | `58.8%` |
| `{{perfiles.P3.objetivos.logra.valor\|pct:0}}` | `41%` |
| `{{coherencia.0.muestra\|pct}}` | `3.2%` |
| `{{ ( hipotesis.todos.perdida_por_codigo - hipotesis.base.perdida_por_codigo ) / hipotesis.base.perdida_por_codigo \|pct:0}}` | `−67%` |

フィルターは次のとおりです。

| フィルター | すること |
|---|---|
| `pct[:d]` | ×100 して小数 `d` 桁（既定は 1）にし、「%」を付ける |
| `pp[:d]` | ×100 して「%」は付けない（既定は 2） |
| `mil[:d]` | ×1,000（既定は 2） |
| `dec[:d]` | 数値そのものを小数 `d` 桁で（既定は 2） |
| `num[:c]` | 有効数字 `c` 桁（既定は 3） |
| `entero` | 桁区切りの付いた整数 |
| `texto` | テキストをそのまま |

フィルターがなければ、整数は `entero`、小数は `num` で出力します。パスが存在しなければマーカーは解決されないまま残り、`correr` は問題のあるマーカーの一覧を出して失敗します。

マーカーの中の式では、各演算子とかっこの前後に空白を入れます。`+`、`-`、`*`、`/`、`(`、`)` です。`R1+R2` のような記号を含む id は、空白なしでパス単独なら使えます。

## `resultados.json` の中身

| パス | 意味 |
|---|---|
| `metricas.<id>` | 大きな母集団での各指標の p50 |
| `desenlaces.<id>` | 各帰結の確率（来訪あたり） |
| `intervalos.<métrica>.p5\|p50\|p95` | サンプリングの区間（F9）。`intervalos.masa_<perfil>` もあります |
| `perfiles.<id>.masa`、`.masa_p5`、`.masa_p95`、`.n` | P(プロファイル) とその区間 |
| `perfiles.<id>.metricas.<m>`、`.desenlaces.<d>` | プロファイル内の値 |
| `perfiles.<id>.reglas.<regla>.perdida\|friccion` | プロファイルのユーザーあたり |
| `reglas.<id>.perdida`、`.friccion`、`.total`、`.por_desenlace.<d>` | 来訪あたり |
| `robustez.n`、`.top1_perdida.<regla>`、`.top3_perdida.<regla>`、`.top3_friccion.<regla>` | F11 |
| `morris.<i>.parametro`、`.rango`、`.<métrica>.mu_estrella\|sigma` | F10。`ordenar_por` の順 |
| `hipotesis.base\|<id>.<métrica>`、`.texto` | 各シナリオ |
| `cobertura.pares\|arcos\|superficies.…` | カバー済み、全体、不足分 |
| `fidelidad.declaradas`、`.automatica` | F12 |
| `parametros.<id>.p50\|p10\|p90\|fuente\|texto` | 使った仮定 |
| `usuarios.total\|representativos\|cobertura` | トレースのあるユーザーの数 |
| `tamanos.<etapa>` | 実行に使った規模 |

`[personas]` と `[cadena.cumple]` があれば、さらに次のものがあります。

| パス | 意味 |
|---|---|
| `personas.dimensiones.<dimensión>`、`.extras`、`.depende` | 各次元をどの変数が担い、それぞれが何に依存するか |
| `objetivos.categorias.<cat>.valor\|p5\|p95` | 大きな母集団での `logra`、`otra_ruta`、`otro_objetivo`、`omite` と、サンプリングの区間 |
| `objetivos.por_objetivo.<objetivo>.masa\|<cat>` | その目的を持って来る人の数と、どう終わるか |
| `objetivos.textos.<cat>`、`objetivos.cumple.<desenlace>.objetivo\|ruta` | 区分のテキストと `[cadena.cumple]` の表 |
| `intervalos.objetivo_<cat>`、`intervalos.objetivo_<cat>_<perfil>` | 各区分の `.p5\|p50\|p95`、全体とプロファイル別 |
| `perfiles.<id>.texto`、`.objetivos.<cat>.valor\|p5\|p95` | どんな人で、目的に対してどうなるか |
| `perfiles.<id>.ficha.ficha.combinacion.<dimensión>`、`.ficha.ficha.masa` | カード（逐次的な最頻値）と、そのとおりの組み合わせを持つプロファイルの割合 |
| `perfiles.<id>.ficha.comunes.<i>.combinacion\|masa`、`.ficha.marginales.<dimensión>.valor\|masa` | 最も多い五つの組み合わせと、各次元の最頻値 |
| `coherencia.<i>.id\|texto\|maximo\|minimo\|muestra\|n\|dentro` | 大きな母集団での各上下限（F18）。満たしていれば `dentro` は `true` |
| `hipotesis.<id>.objetivos.<cat>` | 各シナリオでの四つの区分 |

レンダリングがあれば（`render/<pantalla>/<ancho>x<alto>.json`）：

| パス | 意味 |
|---|---|
| `visual.parametros.visual_retencion\|visual_izquierda\|visual_area\|visual_persistencia` | r、β、γ、ρ の p50 |
| `visual.ventanas.<i>.id\|ancho\|alto\|clase\|dispositivo` | レンダリングしたサイズ |
| `visual.pantallas.<pantalla>.<ventana>.<elemento>.encuentra\|cuota\|estado` | F16 の p50：P(見つける)、第一視線、状態（「存在しない」「見えない」「隠れている」または空） |
| `visual.perfiles.<id>` | 各プロファイルのカードのウィンドウ |
| `visual.breakpoints` | クラスを分ける幅の区切り |

`[contagio]` があれば：

| パス | 意味 |
|---|---|
| `contagio.metricas.<métrica>.sin\|con\|diferencia` | 大きな母集団での、伝播なし（ラウンド 0）と最後のラウンドの指標 |
| `contagio.metricas.<métrica>.con_p5_p95.0\|1`、`.diferencia_p5_p95.0\|1` | パラメーターのサンプリングの p5 と p95 |
| `contagio.objetivos.sin\|con.<cat>` | 伝播なしとありでの四つの区分 |
| `contagio.por_ronda.<t>.previa.ninguna\|favorable\|adversa` | コホート t がどんな意見を持って来るか。`.metricas.<m>` と `.opinion.<o>` はどんな意見で去るか |
| `contagio.afecta.p\|favorable\|adversa` | 来訪あたりの F19：P(誰かに影響する) と、各意見で何人を説得するか。`.perfiles.<id>.…` はプロファイル別 |
| `contagio.reglas.<regla>.adversa` | 各フリクションが来訪あたり何人を否定的にさせるか（F8 を意見に適用） |
| `contagio.robustez.top1\|top3.<regla>` | その順位についての F11 |
| `contagio.hipotesis.<id>.con\|sin.<métrica>` | 伝播ありでの各修正 |
| `contagio.morris.<i>.parametro`、`.<métrica>.mu_estrella` | 伝播の仮定の Morris |
| `contagio.comprobacion.max_z\|dentro` | F20 とエージェントのシミュレーションの比較 |

ウィンドウはそのままパスに入れます：`{{visual.pantallas.inicio.360x800.cta_portada.encuentra|pct:0}}`。

## `lectura.md`

レポートのヘッダーの下に入ります。

- **重要なことから先に**：区間付きの水準、損失を説明するフリクション、あれば静かな損失、頑健な順位。
- **次に、修正すると何が変わるか**（仮説）と、測る価値のある仮定（Morris）。
- **コードで説明できることと、意図の事前分布に左右されることを分ける**。データがなければ、全体の水準は予測ではありません。
- **数字はマーカーで書く**。手で書いた割合や小数を見つけると、`validar` が警告します。
- **人がいる場合は**、目的を達成する割合、最も悪いプロファイルとその理由を書きます。レンダリングがあれば、サイズ間の差を説明する要素の P(見つける) を引用します。

`informe.html` では、`lectura.md` と発見事項を小さな Markdown で変換します。見出し、段落、リスト、引用、表、**太字**、*斜体*、`código`、リンクです。リンクの行き先は `http(s)://`、アンカー `#…`、相対パスのいずれかに限られ、ほかのスキームは `#` になります。

## `hallazgos.toml`

```toml
[[hallazgos]]
id = "H-R9"
regla = "R9"
patron = "P-MISMO-TEXTO-DOS-DESTINOS"
titulo = "「Cuéntanos tu proyecto」が、ある場所ではブリーフへ、別の場所ではフォームへ進む"
clase = "falla"                  # falla | confuso | funcion_que_falta | no_es_falla
estado = "nuevo"                 # nuevo | confirmado | issue #77 | resuelto | descartado
perfiles = ["S2"]
commit = "76b713a"
evidencia = [{ cita = "src/data/paginas-de-servicio.js:66", extracto = "proyecto: '/brief-web'," }]
resumen = "{{robustez.top1_perdida.R9|pct}} のサンプリングで最大の損失。"
cuerpo = '''
## 何が起きるか
……マーカー付き……
'''
```

- `resumen` はレポートの発見事項の表に入ります。
- 発見事項に `cuerpo` があれば、`correr` はタイトルと本文を解決した `salida/issues/<id>.md` を書きます。issue はそのファイルで作ります（たとえば `gh issue create --body-file`）。**ツールを実行する人が確認したときだけです**。
- **下書きにはすべてラベルが付きます**。issue も必ずそのラベルで作り、ラベルごとに `--label` を一つ付けます。`correr` は各下書きのタイトルとファイルと一緒に、ラベルを `salida/issues/issues.json` に書きます。最初のラベルは、UX でもデータでもそれ以外でも、必ず `statfish` です。発見事項の出どころを示します。その後に何であるかを示すラベルが続きます：発見事項に `etiquetas = [...]` があればそれを、なければクラスのラベルを使います：`falla` → `bug`、`confuso` → `ux`、`funcion_que_falta` → `enhancement`。何であるかを示さない下書きは `validar` のエラーです。
- `clase` は任意で、発見事項の種類を示します。不具合、わかりにくいこと、足りない機能、不具合ではないもの、のいずれかです。最後のものはレポートには残りますが、下書きは作りません。
- [検証](comprobacion.md)がある場合、下書きは分類、「再現手順」、起きるべきこと、実際に起きること、「完了条件」で終わります。これらはエンジンがスクリプトから書くので、`cuerpo` で繰り返さないでください。
- 新しいコミットで再現すると、根拠が失効した発見事項には「修正済みの可能性あり、要確認」の印が付きます。

## 表

`[personas]` があるときだけ書きます。UTF-8 で、区切りはコンマ、小数点はピリオド、行末は `\n` です。確率は 0 から 1 の割合で、有効数字 6 桁で書きます。次元の列には、変数名（`nse`）ではなく次元名（`nivel_socioeconomico`）を付けます。こうすると、二つのプロダクトで同じスキーマの表になります。

**`salida/perfiles.csv`**、1 行に 1 プロファイル：

| 列 | 意味 |
|---|---|
| `id`、`nombre`、`texto` | プロファイル |
| `masa`、`masa_p5`、`masa_p95`、`n` | P(プロファイル)、その区間、大きな母集団のうち何人が入るか |
| `ficha_masa`、`combinaciones_distintas` | カードのとおりの組み合わせを持つプロファイルの割合と、異なる組み合わせの数 |
| `<dimensión>`、`<dimensión>_masa` | 各次元でのカードの値と、それを持つプロファイルの割合 |
| `metrica_<id>` | プロファイル内の各指標 |
| `objetivo_<cat>`、`objetivo_<cat>_p5`、`objetivo_<cat>_p95` | 四つの区分と、その区間 |
| `regla_principal`、`regla_principal_perdida`、`regla_principal_friccion` | プロファイルで最も重いルール |

**`salida/usuarios.csv`**、1 行にトレースのあるユーザー 1 人：

| 列 | 意味 |
|---|---|
| `id`、`tipo`、`peso`、`perfil`、`nombre` | `tipo` は `representativo` か `cobertura`。`peso` は p/q で、意図的に珍しく選んだカバレッジ用のユーザーだけが持ちます |
| `<dimensión>`、追加属性、`ancho`、`alto` | その属性 |
| `ventana` | レンダリングがあるときだけ：その `v.` を測るサイズ |
| `afecta`、`convence_favor`、`convence_contra` | `[contagio]` があるときだけ：F19 と、各意見で何人を説得するか |
| `objetivo_<cat>`、`metrica_<id>` | そのユーザーについての期待値：厳密な確率 |
| `desenlace`、`categoria` | サンプリングしたトレースで起きたこと |
| `coherencia` | `ok`、または、そのユーザーが入るありそうにない集合を持つ上下限の id（`;` 区切り） |

## `informe.html`

外部リソースのない単一のファイルで、CSS と最小限の JS は中に入っています。スクリーンショットは相対パス（`render/<pantalla>/<ventana>.png`）でリンクしているので、実行のフォルダーから開きます。一つ欠けていても、ヒートマップは無地の背景の上にそのまま表示されます。

セクションの順は次のとおりです。主要な数字、読み解き、目的（プロファイルごとに 100% まで積み上げた棒と区間）、カード付きのプロファイル、「視線の行き先」（P(見つける) の表と、画面とウィンドウごとのスクリーンショット、F16 のヒートマップ、スクリプトの各要素のフォーカス可能な枠、その画像へのリンク）、発見事項、意見と伝播（`[contagio]` がある場合）、ルール、仮説、感度、整合性、合成ユーザー（カバレッジ用は意図的に珍しいものとして印が付きます）、コードから読み取った内容、カバレッジと根拠。各グラフには同等の表と、ポインターかキーボードで開くツールチップがあります。

`[personas]` があれば、「ペルソナの整合性」（`informe.md` と `informe.html`）は、整合性レビュー（段階 3b）があったかどうかから始まります。評価者の数、合意に達した印の数、それぞれについて何を決めたかです。`descubrimientos/revision/consenso.json` がなければ、実行が「整合性レビューなし」のままだと書かれます。

## F16 の画像

レンダリングがあれば、`statfish correr` と `statfish visual` は、画面とサイズごとに一つの画像を `salida/visual/<pantalla>/<ancho>x<alto>.png` に残します。注意の場を見て、測定が筋の通ったものか判断するためです。

- **上部**：画面、ウィンドウ、四つのパラメーターの p50、凡例。変種なら CSS も示します。
- **中央**：ページ全体のスクリーンショット。その上に、各インタラクティブ要素の第一視線を 16 px のセルで重ねます。不透明度は √(セル / 最大値) に比例し、色は `informe.html` と同じオレンジです。点線がスクロールの各画面を示し、残る注意の割合（r^k）を添えます。スクリプトの各要素には枠が付き（リンクが折り返すなら行ごとに一つ）、P(見つける) と、かっこ内に第一視線を書いたラベルが付きます。
- **下部**：競合しないスクリプトの要素（存在しない、見えない、何かに覆われている）と、スクリーンショットがないか読めなかった場合の通知。スクリーンショットがなければ、ページは各要素の箱を描いた略図になります。

PNG はエンジンが依存パッケージなしで書きます。圧縮後のバイト列は zlib のバージョンに左右されますが、ピクセルは左右されません。そのため manifest には各画像の非圧縮ピクセルの sha256 を保存し、`reproducir` はそれを比べます。

## `relatos.toml`

```toml
[[relatos]]
id = "U13"
huella = "1f0c…"                 # salida/usuarios.json のもの
texto = "カフェの経営者で、Volutus の顧客。JavaScript をオフにして閲覧している……"
```

物語は、属性がすでに固定された状態で書きます。モデルが変わってユーザーが変わると、レポートはその物語を古いものとして印を付けます。
