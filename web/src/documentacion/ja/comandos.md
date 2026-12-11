# エンジンのコマンド

Claude Code は実行中にこれらのコマンドを使います。[Claude Code なしでエンジンを使う](instalar.md#usar-el-motor-sin-claude-code)にあるとおり、Claude Code の中でも、エンジンのパスを指定しても、自分で実行できます。

どのコマンドでも、`<corrida>` は `statfish/2026-12-03-agendar` のような実行のフォルダーです。問題がなければコード 0 で、エラーがあればコード 1 で終了します。どれも `--help` でヘルプを表示します。

メッセージは実行の言語で出ます。ヘルプのように実行に属さないものは、システムの言語で出ます。別の言語にするには、`STATFISH_IDIOMA=en` のように `STATFISH_IDIOMA` を設定します。

## `contexto`

実行を始めます。使われている技術を検出し、テンプレート付きのフォルダーを作り、リポジトリを測ります。

```bash
statfish contexto . --slug agendar --pregunta "予約できないのは誰か？" --pais CL
```

| オプション | すること |
|---|---|
| `--pregunta` | 実行の問い。必須です |
| `--slug` | フォルダーの短い名前：`statfish/<fecha>-<slug>` |
| `--corrida` | `--slug` から作られるものの代わりに使う別のフォルダー |
| `--pais` | 公開データの国。既定は `CL` |
| `--publico` | プロダクトが語りかける相手 |
| `--idioma` | レポート、issue の下書き、メッセージの言語：`es`、`en`、`pt`、`fr`、`de`、`zh`、`ja`。既定は `es` |
| `--fecha` | 実行の日付、`AAAA-MM-DD`。既定は今日 |
| `--repo-relacionado` | 実行が読んで引用できる別のリポジトリ（バックエンドのものなど）。リポジトリごとに 1 回ずつ繰り返して指定します。その引用には `backend:migraciones/002.sql:14` のように先頭にフォルダー名が付き、コミットは `contexto.toml` に記録されます |

## `inventario`

実行を作らずに、リポジトリを測って読む作業をバッチに分けます。テストは最後に読みます。バッチに余裕があるときだけ入り、なければ索引に残ります。要約には、そのトークンのうちどれだけが外れたかが示されます。

```bash
statfish inventario .
```

| オプション | すること |
|---|---|
| `--corrida` | 棚卸しをその実行に保存する |
| `--presupuesto` | 1 バッチに入るトークン数。既定は 50,000 |
| `--max-lotes` | バッチの最大数。既定は 8 |
| `--json` | ファイル一覧なしで、要約を JSON で出力する |

## `escritura`

トークンを使う前に、Claude Code とエンジンが実行に保存できることを確認します。Claude Code が先にテスト用のファイル `prueba-escritura.txt` を置き、このコマンドがそれを確認して削除します。実行はモデルを書く前にもう一度これを行います。

```bash
statfish escritura <corrida>
```

## `candidatos`

フローが失敗しうる場所を固定ルールで探します。捕捉されたエラー、4xx と 5xx の応答、入力検証、待機、外部のスクリプトです。各エクスプローラーは自分の候補に答えなければなりません。

```bash
statfish candidatos <corrida> --flujo src/pages/Contacto.jsx
```

| オプション | すること |
|---|---|
| `--flujo` | フローが始まるファイルかフォルダー。エンジンはその import をたどり、それ以外は外します。import がファイルではなくモジュールを指す Swift、Kotlin、Java、C#、Go では、各ファイルが名前を出す型と関数を最大 3 段階たどります。アプリやルーターのように入口を包むものも、上方向に最大 3 段階の import まで加えます。どの言語をどうたどったかは要約に示されます |
| `--tope` | バッチあたりの候補の最大数。既定は 80。入りきらないものは報告されます |
| `--repo` | リポジトリが移動した場合のパス |

## `descubrimientos`

各エクスプローラーが見つけたものを `descubrimientos/*.toml` にまとめます。根拠のないものは外れます。足りないバッチと、答えのない候補も一覧にします。

```bash
statfish descubrimientos <corrida>
```

## `patrones`

使われている技術に当てはまるカタログのパターンを、それぞれで見るべきことと一緒に一覧にします。

```bash
statfish patrones <corrida> --buscar
```

| オプション | すること |
|---|---|
| `--buscar` | 各パターンの手がかりをコードの中で探す |
| `--repo` | リポジトリが移動した場合のパス |
| `--json` | 一覧を JSON で出力する |

## `anclas`

登録された公開データと、期限切れのものを示します。

```bash
statfish anclas --pais CL --corrida <corrida> --copiar
```

| オプション | すること |
|---|---|
| `--pais` | その国のものだけ |
| `--corrida` | その実行が使っているものを示す |
| `--copiar` | 実行が使っていて足りないものを、実行にコピーする |
| `--hoy` | 別の日付 `AAAA-MM-DD` で期限を確認する |
| `--estricto` | 期限切れが一つでもあればコード 1 で終了する |

## `evidencia`

コードの中で各引用を探し、まだ有効か、移動したか、失効したかを示します。関連リポジトリの引用は、そのリポジトリで探します。コメントだけの引用にも印を付けます。コメントが言うのは誰かが信じたことで、コードが実際にすることではありません。ほかに根拠のないフリクションについては、`validar` が警告します。

```bash
statfish evidencia <corrida>
```

| オプション | すること |
|---|---|
| `--repo` | リポジトリが移動した場合のパス |

## `validar`

`modelo.toml`、または `modelo/` に分割されたモデルを確認します。書式、確率の合計が 1 になること、制約、整合性、情報源です。

```bash
statfish validar <corrida>
```

| オプション | すること |
|---|---|
| `--parcial` | 書きかけのモデルを受け付ける。書かれた部分を確認し、足りないものを一覧にする |

`✗` はエラーで、直す必要があります。`⚠` は警告です。エクスプローラーがルールとして答えた候補は、どれもモデルのルールに引用されるか、理由を添えて `recorrido.toml` で却下されていなければなりません。[検証](../../../plugins/statfish/referencias/comprobacion.md)がある場合、起きなかったフリクションがユーザーを減らすことはできません。

## `elicitar`

エリシターたちの独立した答えを、仮定ごとに一つの範囲にまとめ、食い違うときは警告します。

```bash
statfish elicitar combinar <corrida> --toml
```

| オプション | すること |
|---|---|
| `--toml` | `modelo.toml` にそのまま貼れるブロックを出力する |

## `revision`

レビュアー向けの人のサンプルを準備し、そのあと彼らの印を集めます。

```bash
statfish revision <corrida> muestra
statfish revision <corrida> consenso
```

| オプション | すること |
|---|---|
| `--raros` | サンプルに入れる珍しい人の数。既定は 10 |
| `--minimo` | 一致が必要なレビュアーの数。既定は過半数 |

## `pantallas`

母集団をカバーする画面サイズを選び、レンダリングのスクリプトを準備します。

```bash
statfish pantallas <corrida>
```

| オプション | すること |
|---|---|
| `--cobertura` | カバーすべき母集団の割合。既定は 0.9 |
| `--n` | カバー率を測るためにサンプリングする人数。既定は 4,000 |
| `--breakpoints` | `576,768,992` のようなブレークポイントの幅。既定はコードで見つかったもの |
| `--tactil` | `movil,tablet` のように、タッチデバイスとして開くデバイス |

## `statfish-render`

スクリプトの各画面を Playwright で開き、キャプチャして測ります。Node で書かれた別のプログラムです。

```bash
node plugins/statfish/bin/statfish-render <corrida> --url http://127.0.0.1:8000/
```

| オプション | すること |
|---|---|
| `--url` | プロダクトのルート。サーバーか `file://` のフォルダー。必須です |
| `--repo` | 最初に Playwright を探すリポジトリ |
| `--navegador` | インストール済みの Chromium のパス |
| `--pantalla` | スクリプトのその画面だけ |
| `--ventana` | `360x800` のように、そのサイズだけ |

Playwright が見つからなければコード 2 で終了します。

## `statfish-comprobar`

各フリクションを、通常のフローと、フローを壊すはずの条件の両方でブラウザーで実行し、起きるかどうかを示します。Node で書かれた別のプログラムです。スクリプトは[フリクションの検証](../../../plugins/statfish/referencias/comprobacion.md)にあります。

```bash
node plugins/statfish/bin/statfish-comprobar <corrida> --url http://127.0.0.1:8000/
```

| オプション | すること |
|---|---|
| `--sitio` | 静的なフォルダーを、手元のマシンだけで配信する |
| `--url` | すでに動いているローカルサーバー。二つのうちどちらかを指定します |
| `--regla` | そのルールだけ。繰り返し指定できます |
| `--veces` | 各フローを何回実行するか。既定は 3 |
| `--guion` | `comprobacion/guion.json` の代わりに使う別のスクリプト |
| `--salida` | `comprobacion/resultados.json` の代わりに使う別のファイル |
| `--repo` | 最初に Playwright を探すリポジトリ |
| `--navegador` | インストール済みの Chromium のパス |

ローカルのアドレスだけを受け付け、スクリプトがシミュレーションしていない送信はブロックします。Playwright が見つからなければコード 2 で終了します。

## `visual`

各要素を見つける確率をまとめ、画像を `salida/visual/` に書き出します。

```bash
statfish visual <corrida>
```

## `correr`

母集団をサンプリングし、結果を計算して、レポート、表、manifest を書きます。

```bash
statfish correr <corrida>
```

| オプション | すること |
|---|---|
| `--rapido` | 試行錯誤のために小さな母集団を使う。manifest にそのことが記録されます |
| `--semilla` | モデルを変えずに、別のシードを使う |
| `--repo` | リポジトリが移動した場合のパス |

## `reproducir`

実行を再計算し、保存済みのものとバイト単位で比べます。[再現と比較](reproducir.md)を参照してください。

```bash
statfish reproducir <corrida>
```

| オプション | すること |
|---|---|
| `--repo` | リポジトリが移動した場合のパス |

## `comparar`

二つの実行の違いを示します。指標、プロファイル、ルール、発見事項です。

```bash
statfish comparar <corrida-a> <corrida-b>
```

| オプション | すること |
|---|---|
| `--json` | 比較を JSON で出力する |

## `calibrar`

実際の件数で仮定を補正します。[実データで補正する](calibrar.md)を参照してください。

```bash
statfish calibrar <corrida> --conteos conteos.toml
```

| オプション | すること |
|---|---|
| `--conteos` | 件数を書いたファイル。必須です |
