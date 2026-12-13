# `modelo.toml` の書式

実行ごとに一つのファイルです。`statfish validar` が読み、`statfish correr` が計算します。式とテンプレートは [expresiones.md](expresiones.md) に従います。`statfish contexto` は、すでに検証を通るテンプレートを実行の中に置くので、そこから書き始められます。

**順序が大事です**。パラメーターと分布の順序が、不確実性のサンプリングの順序を決めます。変数の順序はネットワークの評価順で、各変数はそれより前の変数しか使えません。ケースと分岐の順序は、何が適用されるかと、確率を足す順序を決めます。順序とシードが同じなら、同じバイト列が得られます。

## 一つのファイルか、複数の部分か

モデルは `modelo.toml` にまとめても、`modelo/*.toml` に分けてもかまいません。

```text
modelo/
├── 1-cabecera.toml     [modelo], [corrida], [informe]
├── 2-red.toml          [[parametros]], [[distribuciones]], [[variables]], [personas]
├── 3-reglas.toml       [[reglas]], [[restricciones]], [[coherencia]]
├── 4-cadena.toml       [cadena], [[estados]]
└── 5-analisis.toml     [[metricas]], [[perfiles]], [[hipotesis]] とその他
```

- 各部分は名前の順に結合し、数字は数値として比べます。`2-…` は `10-…` より前です。
- リスト（`[[reglas]]`、`[[estados]]`）はその順に連結します。テーブルは互いに補い合い、同じキーが二つの部分にあるとエラーです。
- `modelo/` に部分が一つでもあれば、`modelo.toml` は使いません。変更していないテンプレートでない限り、`validar` が警告します。

部分に分けて書くと、途中で中断してもモデル全体を失わずに済みます。`statfish validar <corrida> --parcial` はすでに書かれた部分を確認します。足りないものは**保留**として残り、書き方の誤りはエラーのままです。保留がなくなれば、全体を検証します。

## ヘッダーと規模

```toml
[modelo]
nombre = "Volutus のランディング：見積もりも問い合わせもできないのは誰か"
descripcion = "…"
nota = "…"                     # レポートのヘッダーの下に表示される

[corrida]
semilla = 20261120
uniformes = 26                 # 任意：ユーザーあたりの一様乱数の数（既定はネットワークが使う数）
poblacion = 250000             # 既定値：厳密な帰結を持つユーザー、パラメーターは p50。変更できます
representativos = 12           # そのままサンプリングするユーザー
sorteos_parametros = 200       # 不確実性のサンプリング回数（F9、F11）
usuarios_incertidumbre = 3000  # 各サンプリングで同じ母集団
usuarios_hipotesis = 20000

[informe]
titulo = "…"
metricas_principales = ["contacto_total", "perdida_por_codigo", "con_friccion"]
```

`statfish correr --rapido` は試行錯誤のために規模を縮めます。manifest には、それが速い実行だったことが記録されます。

## パラメーター

```toml
[[parametros]]
id = "movil_si_redes"
texto = "SNS から来た場合のスマートフォン"
p50 = 0.80
p10 = 0.65
p90 = 0.90
fuente = "prior:elicitacion"          # ancla:<id> | prior:elicitacion | codigo:<regla> | definicion
anclas = ["statcounter-CL-plataforma-2026-10"]   # 任意：事前分布の根拠となるアンカー
nota = "…"

[[parametros]]
id = "arreglo_r1"                     # 仮説のスイッチ：値は false で、サンプリングしない
texto = "R1 の修正"
interruptor = true
```

- 0 ≤ p10 ≤ p50 ≤ p90 ≤ 1 が必要です。
- 不確実性では、各パラメーターを分位点に合わせたベータ分布でサンプリングします（F1）。
- p10 = p90 なら、パラメーターは固定されます。

## カテゴリー分布

```toml
[[distribuciones]]
id = "disp_base"
valores = { escritorio = 0.5005, movil = 0.4912, tablet = 0.0083 }
kappa = 200                                     # 任意：既定値は情報源による（F2）
fuente = "ancla:statcounter-CL-plataforma-2026-10"
nota = "合計が 1 になるよう、タブレットを 0.83% に調整。"
```

- 確率の合計は 1 で、許容誤差は 10⁻⁹ です。
- 不確実性では、各分布を Dirichlet(κ·p) としてサンプリングします。
- `fuente = "ancla:<id>"` の場合、`validar` は各値を `anclas/` にコピーしたアンカーと比べ、1 ポイントを超えてずれていれば警告します。

## 変数（ネットワーク）

```toml
[[variables]]
id = "dispositivo"
valores = ["escritorio", "movil", "tablet"]     # 台。コードから得る
uniforme = 2                                    # 任意：使う一様乱数のインデックス（F4）
soporte = [{ cita = "CLAUDE.md:102-119", extracto = "## 5. Responsive Design" }]
relato = false                                  # true：物語専用で、フローには影響できない

  [[variables.casos]]                           # 最初に一致したものを適用
  si = "relacion == 'cliente_brief'"
  dist = "disp_cliente"                         # 宣言済みの分布

  [[variables.casos]]
  si = "canal == 'redes'"
  dist = { movil = "p.movil_si_redes", tablet = "0.01", escritorio = "1 - p.movil_si_redes - 0.01" }

  [[variables.casos]]
  dist = "disp_base"                            # si がない：常に一致
```

各ケースは次のうちちょうど一つを持ちます。

| キー | すること | 一様乱数を消費するか |
|---|---|---|
| `valor = "<expresión>"` | 決定的な値 | いいえ |
| `prob = "<expresión>"` | ブール値：u < p なら `true`（変数は `valores = [true, false]` を持つ） | はい |
| `dist = "<id>"` | 宣言済みの分布からサンプリングする | はい |
| `dist = { v = "<expr>", … }` | 確率を式で書いたインラインの分布からサンプリングする | はい |

`dist` には二つの修飾子を付けられます。

- **`inclinacion = { v = factor, … }`** は各確率に係数（なければ 1）を掛けてから正規化します。空のテーブルでも正規化します。
- **`transformar = "<x を使う式>"`** はサンプリングした値 `x` を別の値に変えます。最終的な値の確率は、そこに至る元の値の確率の合計です。

各確率変数には専用の一様乱数があります。そのため、ある重みを変えてもほかの変数の順序は変わりません（共通乱数、F4）。明示したインデックスはそのまま使い、残りは宣言順に次の空きを取ります。

## 制約

```toml
[[restricciones]]
texto = "iOS と iPadOS は、ブラウザーにかかわらず WebKit を使う"
expr = "sistema not in ('ios', 'ipados') or motor == 'webkit'"
evidencia = [{ cita = "CLAUDE.md:124", extracto = "…" }]
```

`validar` は、p50 でサンプリングしたユーザー、平坦化したネットワークのユーザー、パラメーターをサンプリングしたユーザーで制約を確認します。`correr` は、トレースのあるすべてのユーザーで確認します。

## 人

`[personas]` は、各基本次元をネットワークのどの変数が担うかを示します。九つすべてが必須です。`extras` はほかの変数をカードと CSV に加えます。

```toml
[personas]
genero = "genero"
edad = "edad"
nivel_socioeconomico = "nse"         # その国の区分：チリなら AIM の GSE か CASEN の五分位
nivel_tecnologico = "nivel_tec"
ubicacion = "zona"
objetivo = "objetivo"                # 達成しに来たこと：値は [cadena.cumple] のもの
necesidad = "necesidad"
dispositivo = "dispositivo"
pantalla = "pantalla"                # 値は「幅x高さ」、CSS px 単位
extras = ["cliente"]

[personas.depende]                   # 各次元（または変数）が何に依存するか
objetivo = ["nivel_socioeconomico", "cliente"]
necesidad = ["objetivo"]
nivel_tecnologico = ["edad", "nivel_socioeconomico"]
dispositivo = ["nivel_socioeconomico"]
pantalla = ["dispositivo", "nivel_socioeconomico"]
ubicacion = ["nivel_socioeconomico"]
```

- **`[personas]` がなければ**、モデルはこれまでどおり動きますが、カードも表（`perfiles.csv` と `usuarios.csv`）も整合性の確認もありません。`validar` が警告します。
- **依存関係**。`validar` は、各次元のケースが宣言した依存関係を直接または間接に読んでいるかを確認します。`objetivo` が `nse` を読まなければエラーです。そうでないと、社会経済的水準の低い人が、水準の高い人の目的を持って、周辺分布の積の頻度で現れかねません。各条件付き分布（「社会経済的水準が D または E のときの目的」）は、別々にアンカーを付けるかエリシテーションします。
- **`pantalla`**。値は「幅x高さ」で、たとえば `"360x800"` です。エンジンは数値変数 `ancho` と `alto` を導出するので、式で `ancho < 768` のように使えます。これらは宣言しないでください。
- **`genero`** は物語専用（`relato = true`）にすべきです。フローに影響する場合、`validar` が警告します。影響させてよいのは、情報源付きで宣言した効果があるときだけです。
- **プロファイル**。`[personas]` があれば、各プロファイルに `texto` が必要です（[プロファイル](#perfiles)を参照）。

**技術的水準**はキーではなく慣習です。水準が低いと、見つける確率と解決する確率が乗数で下がります。乗数は p10 と p90 を持つ `[[parametros]]` なので、不確実性と Morris に入ります。

```toml
[estados.locales]
tec = "p.mult_tec_bajo if nivel_tec == 'bajo' else (p.mult_tec_medio if nivel_tec == 'medio' else 1)"
q = "min(1, p.encuentra_cta * tec)"  # 補い合う分岐は 1 - q
```

プロファイルの**カード**は逐次的な最頻値です。ネットワークの順に、それまでに選んだ値をすでに持つ人の中で、各次元の最も多い値を取ります。それは常に、母集団に実在する一人です。次元ごとに別々に最頻値を取るのは使えません。異なるサブグループの断片をつなぎ合わせ、誰でもない人を描きかねないからです。最も多い五つの完全な組み合わせと周辺分布は、補足として別に示します。

### 整合性：ありそうにないこと

不可能なことは `[[restricciones]]` に書き、P = 0 にします。ありそうにないことは `[[coherencia]]` に書きます。P(expr | dado) に対する上下限です。

```toml
[[coherencia]]
id = "C1"
texto = "社会経済的水準が D か E なら、$189.000 のプレミアムプランを探す人はほとんどいない"
expr = "objetivo == 'plan_premium'"
dado = "nse in ('D', 'E')"           # 任意
maximo = 0.06                        # maximo、minimo、またはその両方
fuente = "prior:elicitacion"         # 任意：ancla:<id> | prior:elicitacion | codigo:<regla> | definicion
evidencia = [{ cita = "index.html:37", extracto = "<p class=\"precio\">$189.000 al año</p>" }]
nota = "…"
```

- `expr` と `dado` はユーザーの変数だけを使い、`p.` も `d.` も使いません。
- 標本値が上下限を、上下限の標準偏差の 3 倍を超えてはみ出すと違反です（F18）。そのため、小さな標本で誤報は出ません。
- `validar` は p50 の 1,500 人で確認し、違反があれば失敗します。`correr` は大きな母集団で確認し、結果を `resultados.json`（`coherencia`）とレポートに残します。
- `usuarios.csv` の `coherencia` 列は、`ok` か、そのユーザーが入るありそうにない集合を持つ上下限の id です。かすめるのはエラーではありませんが、見ておく価値はあります。
- レビュアーの印と、それぞれに対して行ったことは `descubrimientos/coherencia.toml` に残ります。決定のない印について、`validar` が警告します。

## ルール

```toml
[[reglas]]
id = "R1"
texto = "名前には文字、発音記号、空白、まっすぐなアポストロフィしか使えない"
friccion = true                       # 目的を失わせたり遅らせたりしうる
patron = "P-NOMBRE-SOLO-LETRAS"       # 任意：カタログのパターン
cw = ["sí", "sí", "sí", "en parte"]   # 認知的ウォークスルー：試みる、気づく、結びつける、進み具合が見える
nota_cw = "通知はどうすればよいかを伝えるが、名前を別の書き方で入力するよう求める。"
evidencia = [{ cita = "src/lib/contacto.js:89-91", extracto = "export const NOMBRE_VALIDO = …" }]
```

根拠は必須で、引用がなければモデルには入りません。各 `cw` の値は「sí」「no」「en parte」のいずれかです。

関連リポジトリ（`statfish contexto --repo-relacionado <ruta>`）への引用には、先頭にそのフォルダー名が付きます：`{ cita = "backend:supabase/migrations/002.sql:14", extracto = "invitacion text not null" }`。`statfish
evidencia` はそのリポジトリとコミットに照らして確認します。抜粋がすべてコメントの中にあれば印が付き、コメントしか引用していないフリクションのルールについて `validar` が警告します。

## 利用チェーン

```toml
[cadena]
inicio = "inicio"
profundidad_maxima = 30            # 経路の和。超えたら (I − Q)⁻¹R を解く（F7）
atribuibles = ["abandono_por_friccion", "perdida_silenciosa", "correo_directo", "contacto_con_friccion"]
perdida = ["abandono_por_friccion", "perdida_silenciosa"]   # 「失われる」として数える
con_friccion = { contacto = "contacto_con_friccion" }       # フリクションがあれば帰結が変わる

[cadena.desenlaces]                # id = テキスト。順序は表の順
contacto = "フリクションのない問い合わせ"
contacto_con_friccion = "フリクションの後の問い合わせ"
abandono_por_friccion = "コードのフリクションで去る"
```

`[personas]` があれば、`[cadena.cumple]` が、各帰結がどの目的をどのルートで果たすかを示します。

```toml
[cadena.cumple]                    # 帰結 = { 目的, ルート }
solicitud_basica = { objetivo = "agendar_basica", ruta = "prevista" }
whatsapp_basica = { objetivo = "agendar_basica", ruta = "otra" }
solicitud_premium = { objetivo = "plan_premium", ruta = "prevista" }
```

各ユーザーは自分の `objetivo` によって分類されます。

| 区分 | いつ |
|---|---|
| `logra` | 帰結が想定ルートで本人の目的を果たす |
| `otra_ruta` | 別のルートで本人の目的を果たす（`ruta = "otra"`） |
| `otro_objetivo` | 本人のものではない目的を果たす |
| `omite` | 帰結が `[cadena.cumple]` にない：何も達成しない |

`validar` は、各帰結が存在し、各目的が変数 `objetivo` の値であることを確認します。四つの区分は、全体、プロファイル別、目的別、不確実性の各サンプリングで計算します。

状態は引数（`args`、`por_defecto` は任意）とローカル（`locales`、順に評価）を持てます。分岐は直接（`[[estados.ramas]]`）書くか、ケース（`[[estados.casos]]`）で書きます。後者では、最初に一致したケースを、その `locales` と `ramas` とともに適用します。

```toml
[[estados]]
id = "envio_correo"
args = ["intento"]
por_defecto = { intento = 1 }
nombre = "メールで送信{'（2 回目）' if intento == 2 else ''}"   # テンプレート：トレース上の状態名
superficies = ["POST /api/contacto"]                                     # 状態を通るときに触れる

[estados.locales]
tn = "p.token_no_listo_normal if intento == 1 else 0.002"
tf = "p.turnstile_falla_normal"

  [[estados.ramas]]
  prob = "(1 - tn) * (1 - tf)"
  va = "FIN:contacto"                 # FIN:<desenlace>、<estado>、または $<argumento>
  accion = "送信：«¡Gracias por escribirnos!»"

  [[estados.ramas]]
  si = "agente"                       # 任意：一致するときだけ分岐が存在する
  prob = "tn"
  va = "tras_error"
  con = { intento = "intento", causa = "'R4'" }   # 行き先の引数（式）
  accion = "トークンが届く前に送信：403"
  arco = "トークンなしの 403"         # 任意：カバレッジでのアークの識別子（既定は accion）
  regla = "R4"                        # テンプレート："{causa}" にもできる
  superficies = ["エラー通知"]        # 任意：分岐を取るときに触れる
```

各状態のルール：

- ある状態の分岐の合計は、ユーザーごとに 1 です。`validar` が確認します。
- 確率 0 の分岐は存在しません。サンプリングされず、たどられず、アークとしても数えません。
- 経路の帰結は、その経路の**最後のフリクションのルール**に帰属させます（F8）。帰結が `con_friccion` にあり、フリクションがあった場合は帰結が変わります。
- アークは（状態、`arco` または `accion`）の組で、引数は含みません。具体的なルートはサーフェスとしてモデル化します。
- 行き先 `$siguiente` は、引数から状態を取ります。行き先が受け取らない引数は、その `por_defecto` から取ります。

### 見た目の根拠：`v.<pantalla>.<elemento>`

実行にレンダリング（`render/<pantalla>/<ancho>x<alto>.json`）があれば、チェーンの式で `v.<pantalla>.<elemento>` を使えます。ユーザーが自分のウィンドウでその要素を見つける確率です（F16）。

```toml
[estados.locales]
q = "min(1, v.inicio.cta_portada * tec)"
```

- 各ユーザーの**ウィンドウ**は、同じデバイス、同じブレークポイントのクラスのうち、その `pantalla` に最も近いレンダリング済みのサイズです。`usuarios.csv` の `ventana` 列に残ります。
- **使える場所**。チェーンの中だけです。状態、ケース、分岐と、それらのローカルとテンプレートです。ネットワーク、指標、プロファイルで使うとエラーです。
- **`validar` が確認すること**。画面と要素がスクリプトにあることです。あるサイズでセレクターが要素を見つけられなければ、そこでは P = 0 になり、警告が出ます。
- **F16 の四つのパラメーター**は、レンダリングがあれば必須です。p10 から p90 を持つ通常の `[[parametros]]` なので、不確実性と Morris に含まれます。スイッチにはできません。
- **見た目の修正は仮定せず、測ります**。`render/guion.json` では、変種は同じ `ruta` に別の `id` と `estilo`（修正の CSS。レンダリングが測る前に加える）を付けたものです。チェーンは修正のスイッチでそれを読みます。

  ```toml
  locales = { q = "min(1, (v.inicio_r4.cta_premium if p.arreglo_r4 else v.inicio.cta_premium) * tec)" }
  ```

  修正してもユーザーが要素を見つけられないなら、その分岐はもうコードのフリクションではありません。ルールなしで `FIN:abandono` に進みます。

| パラメーター | 意味 | 記号 |
|---|---|---|
| `visual_retencion` | スクロール 1 画面ごとに残る注意 | r |
| `visual_izquierda` | 視線の左への偏り | β |
| `visual_area` | 要素の面積の重み | γ |
| `visual_persistencia` | ほかのものを見た後も探し続ける確率 | ρ |

## 指標

```toml
[[metricas]]
id = "perdida_por_codigo"
texto = "コードに起因する損失"
expr = "abandono_por_friccion + perdida_silenciosa"   # 帰結の和、この順で
```

## プロファイル

```toml
[[perfiles]]          # 最初に一致したものを適用。最後は si = "True" にすべき
id = "S6"
nombre = "ブリーフのリンクを持つ顧客"
si = "relacion == 'cliente_brief'"
texto = "ブリーフのリンクを受け取り、記入しに来た。"   # [personas] があれば必須
```

レポートは id の自然な順に並べます：S1, S2, …, S10。`[personas]` があれば、`texto` が、どんな人で何をしに来たかを一文で示し、カード、HTML、`perfiles.csv` に入ります。

## カバレッジ

```toml
[[factores]]          # これらの因子の値のすべてのペアが現れなければならない（F6）
id = "plataforma"
expr = "'android' if sistema == 'android' else 'otra'"

[[superficies]]       # これらに加え、各ルールもサーフェスとして数える
id = "/servicios/tiendas-online"
clase = "サービスページ（src/paginas/Servicio.jsx）"   # 同値クラス
usuario = "agente"    # 任意：専用の分岐なしにユーザーが触れる

[cobertura]
candidatos_universo = 60000      # ペアの全体を見積もるための q のユーザー数
candidatos_por_vuelta = 3000     # AETG の 1 ラウンドあたりの候補数
universo_arcos = 20000           # そのうちアークの全体に使う数

[cobertura.aplanada.parametros]  # q：珍しいものを膨らませた同じネットワーク
js_off = 0.15

[cobertura.aplanada.distribuciones]
canal = { google = 0.2, redes = 0.8 }
servicio_base = "uniforme"
```

## 感度

```toml
[sensibilidad]        # Morris（F10）。パラメーターの順序がサンプリングを決める
parametros = ["resuelve_nombre_claro", "pega_rapido_comparando"]
metricas = ["contacto_total", "perdida_por_codigo"]
ordenar_por = "perdida_por_codigo"
trayectorias = 10
niveles = 4
usuarios = 2000       # 不確実性の母集団の先頭から
```

## 仮説

```toml
[[hipotesis]]         # パラメーターの変更だけ。修正はスイッチで表す
id = "r9"
texto = "R9：ヘッダーの«Cuéntanos tu proyecto»をフォームへ"
cambios = { usa_cta_brief_web = 0.0 }
```

## 意見と伝播

任意です。`[contagio]` がなければ、各ユーザーは一人でプロダクトをたどり、結果は何も変わりません。このセクションがあると、各人はどうだったかに応じた意見を持って去り、後から来る人にそれを話せます。

```toml
[contagio]
texto = "顧客間の口コミ"
comparte = "p.cuenta_mala if opinion == 'adversa' else p.cuenta_buena"   # P(体験を話す)
alcance = "(20 if cliente == 'empresa' else 10) * p.alcance"             # 平均して何人に届くか
convence = "p.convence"                     # P(聞いた人が信じる)
susceptible = "1"                           # 任意：聞いた人がどれだけ信じるか、0 から 1
homofilia = "p.homofilia"                   # 任意：聞き手のうち同じグループの人の割合
grupo = "cliente"                           # 任意：何を「その人のグループ」とするか。既定はプロファイル
rondas = 4                                  # 任意（5）：新しいコホートがいくつ来るか
agentes = 1500                              # 任意（2,000）：F20 を確かめるシミュレーションの人数
repeticiones = 30                           # 任意（40）：そのシミュレーションの繰り返し回数

[contagio.opinion]                          # 各帰結が残す意見。ないものは意見を残さない
solicitud_basica = "favorable"
abandono_por_friccion = "adversa"
```

- **話す人と聞く人**。`comparte`、`alcance`、`convence` は話す人を、`susceptible` は聞く人を記述します。四つとも、話される意見 `opinion`（`favorable` か `adversa`）とユーザーの変数を読めます。`homofilia` と `grupo` は変数だけを読みます。確率であるものはすべて 0 から 1 の間、`alcance` は 0 以上です。
- **よい体験と悪い体験には、それぞれの事前分布を**。エンジンは、悪い体験のほうが多く話されるとは仮定しません。モデルでそうするなら、それぞれに範囲付きの事前分布を与えてください。
- **`opinion_previa`**。このセクションがあると、エンジンはこの変数を加えます。来る人が持ってくるもので、`ninguna`、`favorable`、`adversa` のいずれかです。ラウンドごとに変わるので、チェーンだけが読めます。

  ```toml
  [[estados]]
  id = "llegada"
  locales = { desiste = "p.desiste_si_adversa if opinion_previa == 'adversa' else 0.0" }
  ```

  `validar` は各事前の意見でチェーンを確認し、誰も読んでいなければ警告します。その場合、意見は話されても、誰の行動も変えません。
- **計算式**。F19 は、各ユーザーが誰かを説得する確率です。F20 は、意見をあるコホートから次のコホートへ運びます（[formulas.md](formulas.md) を参照）。ラウンド 0 は伝播のないモデルです。
- **感度**。`sensibilidad = ["…"]` は、その Morris に入れる仮定を指定します。既定は、このセクションの式が使い、範囲を持つ仮定です。

## 生成器の忠実度

ネットワークの各ケースの自動確認（F12）に加えて、周辺分布を宣言できます。

```toml
[[fidelidad]]
texto = "スマートフォンを条件とした iOS（アンカー）"
expr = "sistema == 'ios'"
dado = "dispositivo == 'movil'"
declarada = "d.sistema_movil.ios"
```

## 合成した名前

```toml
[nombres.listas]
mujer = ["Camila", "Javiera"]
hombre = ["Matías", "Diego"]
otro = ["Alex", "Ariel"]
apellido = ["González", "Muñoz"]
empresa = ["Reparto Rápido SpA"]

[[nombres.casos]]     # 最初に一致したものを適用。順にサンプリングし、最後のものが優先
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

名前は実在の人物のものではありません。重複したらサンプリングし直します。`[personas]` があれば、名前は性別と合っていなければなりません。リストを性別で分け、各ケースの `si` でリストを選んでください。どのケースも `genero` の変数を読まなければ、`validar` が警告します。

## 実行のほかのファイル

| ファイル | 書くもの | 保存する内容 |
|---|---|---|
| `contexto.toml` | `statfish contexto` | 問い、国、対象者、日付、レポートの言語、リポジトリとその相対パス、コミット、技術スタック |
| `descubrimientos/inventario.json` | `statfish contexto` または `statfish inventario` | 行数、バイト数、トークン数（F17）、種類付きのファイル。リポジトリのクラスと、読むためのバッチ |
| `descubrimientos/candidatos.json` | `statfish candidatos` | バッチごとの、フローが失敗しうる場所と、上限やフローの範囲で外れた数 |
| `descubrimientos/lotes/<lote>.json` | `explorador` エージェント | 各バッチが見つけたもの（根拠付き）と、各候補への答え |
| `descubrimientos/candidatos.toml` | `statfish descubrimientos` | 各候補に何をどんな理由で答えたか |
| `descubrimientos/*.toml` | `statfish descubrimientos` とエージェント | `producto`、`marca`、`objetivos`、`pantallas`、`reglas`、`entorno`、`audiencia`、`datos`。統合済みで引用付き。`lotes.toml` は読んだものの記録 |
| `descubrimientos/revision/` | `statfish revision` と `revisor` エージェント | `muestra.json`、印 `k*.json`、`consenso.json` |
| `descubrimientos/coherencia.toml` | エージェント | 各印について行ったこと：制約、上下限、依存関係、却下 |
| `recorrido.toml` | エージェント | 作業記録、コードの地図、パターンのチェックリスト、却下した仮説 |
| `anclas/` | `statfish anclas --copiar` またはエージェント | 実行が使うアンカーのコピー |
| `elicitacion/k*.json` | `elicitador` エージェント | K 個の答え、そのまま |
| `elicitacion/combinada.json` | `statfish elicitar combinar` | 混合（F3）と情報量（F13） |
| `relatos.toml` | エージェント | ユーザーごとに 1 行、その `huella` 付き |
| `hallazgos.toml`、`lectura.md` | エージェント | マーカー付き（[informe.md](informe.md) を参照） |
| `conteos.toml`、`calibracion.toml` | エージェントと `statfish calibrar` | 実際の件数と事後のパラメーター |
| `render/pantallas.json` | `statfish pantallas` | レンダリングするサイズ、各サイズを選んだ理由、その質量、各プロファイルのカバーされる割合 |
| `render/guion.json` | `statfish pantallas`（`pantallas.toml` から）とエージェント | 画面ごとのルート、手順（`click`、`llenar`、`elegir`、`esperar`、`tecla`）、要素 `{id: selector}`、変種では `estilo`（修正の CSS） |
| `render/<pantalla>/<ancho>x<alto>.{png,json}` | `statfish-render`（Playwright） | ページ全体のスクリーンショットと、各要素の測定値：ボックス、見えるか、何かに覆われているか、コントラスト。2 行に折り返したリンクは `fragmentos` を持ち、行ごとに一つのボックス |
| `comprobacion/guion.json` | エージェント | 各フリクションをブラウザーでどう確かめるか（[comprobacion.md](comprobacion.md) を参照） |
| `comprobacion/resultados.json` | `statfish-comprobar`（Playwright） | 各フリクションが起きるかと、ユーザーに見えたもの |
| `salida/`、`informe.md`、`informe.html`、`manifiesto.json` | `statfish correr` | 計算結果。手で編集しない |

`salida/` に新しく加わるもの（`resultados.json` などと並ぶ）：

- `perfiles.csv` と `usuarios.csv`：UTF-8、区切りはコンマ、小数点はピリオド（[informe.md](informe.md) を参照）。
- `visual/<pantalla>/<ancho>x<alto>.json`：p50 での注意の場と、各レンダリングのヒートマップ。
- `visual/<pantalla>/<ancho>x<alto>.png`：同じ場を、見るための画像にしたもの（[informe.md](informe.md) を参照）。`statfish visual` もこれを書きます。
