# Statfish（Claude Code のプラグイン）

[Español](README.md) · [English](README.en.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [简体中文](README.zh.md) · **日本語**

Statfish は**プロダクトのコードから**、そのユーザーをシミュレーションします。誰が、どのステップで、なぜ何をできずにいるのか、そして直すと何が変わるのかに答えます。

作業は二つに分かれます。

- **エージェント**は、リポジトリを読む作業をエクスプローラーに割り振り、`archivo:línea` の根拠付きで見つかったことをまとめ、人をつくり、範囲付きの事前分布を言葉で示します。
- **エンジン**（`statfish`、依存パッケージのない Python）は、人のネットワークと利用チェーンを組み立て、ペアごとのカバレッジでユーザーを生成し、厳密な帰結、不確実性、感度、仮説を計算します。プロファイルごとに、誰が目的を達成し、誰が別ルートで到達し、誰が別の目的で終わり、誰が何も達成しないかも示します。`[contagio]` を使うと口コミが加わり、各人が後から来る人に体験を話せるようになります。
- **レンダリング**（任意）は、大多数をカバーするサイズで各画面を Playwright で開き、各要素がどこにあるかを測ります。それを使って、エンジンは要素を見つける確率とヒートマップを計算します。

レポートの数字は一つも手で書かれず、同じシードからは同じバイト列が得られます。

## 必要なもの

- プラグインに対応した Claude Code。
- Python 3.11 以降（`tomllib` を使います）。エンジンはネットワークを使いません。
- 任意のレンダリングには、Node 18 以降と Playwright（`playwright` または `playwright-core`）。分析するリポジトリと Statfish のキャッシュで探します。skill は、インストールする前とサーバーを立ち上げる前に確認を求めます。

## 使い方

```text
/statfish:simular "問い合わせができないのは誰で、どのステップで、なぜか？"
```

skill は段階 0 から 7（棚卸し、探索、調査結果、人、整合性、レンダリング、チェーンと目的、結果、補正）をたどり、すべてを `<repo>/statfish/<fecha>-<slug>/` に残します。調査結果、モデル、レンダリング、根拠、ユーザー、トレース、`informe.md`、`informe.html`、`salida/perfiles.csv`、`salida/usuarios.csv`、`manifiesto.json` です。

レポート、issue の下書き、メッセージは問いの言語で出ます。スペイン語、英語、ポルトガル語、フランス語、ドイツ語、中国語、日本語です。skill とエージェントの指示、コマンド、TOML のキーは、取り決めなのでスペイン語のままです。

| Skill | 用途 |
|---|---|
| `/statfish:simular` | 実行全体。適切なときは Claude が自分の判断でも使います |
| `/statfish:reproducir` | 再計算してバイト単位で比べ、現在のコミットに照らして根拠を確かめます |
| `/statfish:calibrar` | 個人データなしで、実際の件数を使って事前分布を更新します |
| `/statfish:patron` | 確認済みの発見事項を共有カタログに加えます |

エージェントはまっさらなコンテキストで作業し、skill が並行して起動します。

| エージェント | 用途 |
|---|---|
| `statfish:explorador` | 棚卸しのバッチを一つ読み、見つけたことを根拠付きの JSON で返します。バッチごとに一つ |
| `statfish:elicitador` | 範囲付きの事前分布を言葉で示します。K = 5 回 |
| `statfish:revisor` | 意味をなさない人に、不可能またはありそうにないとして印を付けます。評価者は三つで、少なくとも二つが付けた印を数えます |

## エンジン

プラグインが有効な間、`statfish` は PATH にあります。Claude Code なしでも動きます。

```bash
bin/statfish validar <corrida>
bin/statfish correr <corrida> [--rapido]
bin/statfish reproducir <corrida>
```

| コマンド | すること |
|---|---|
| `contexto` | 技術スタックを検出し、実行を作り、リポジトリを測ります |
| `inventario` | リポジトリ（行数、バイト数、トークン数）を測り、読む作業をバッチに分けます |
| `descubrimientos` | エクスプローラーのバッチを `descubrimientos/*.toml` にまとめます |
| `revision muestra`、`revision consenso` | レビュアー向けの人のサンプルと、その印の合意 |
| `pantallas` | レンダリングするサイズを選び、レンダリングのスクリプトを書きます |
| `visual` | レンダリングを確認し、各要素を見つける確率をまとめます（F16） |
| `patrones` | その状況に当てはまるカタログのチェックリスト |
| `anclas` | 公開データの登録とその有効期限 |
| `evidencia` | 各引用をコミットに照らして確かめます |
| `validar` | スキーマ、合計、制約、分岐 |
| `elicitar combinar` | K 回のエリシテーションをまとめます（混合とジェンセン・シャノン情報量） |
| `correr` | ユーザー、トレース、結果、レポート、表、manifest |
| `reproducir` | 再計算してバイト単位で比べます |
| `comparar` | 二つの実行の違い |
| `calibrar` | 件数による共役更新 |

レンダリングは Node と Playwright が必要なので、別に動かします。

```bash
bin/statfish-render <corrida> --url <プロダクトのルート> [--repo <repo>] [--navegador <chromium のパス>]
```

`--url` には、ローカルサーバー、プレビュー、静的サイトのフォルダー（`file://`）を指定できます。`render/<pantalla>/<ancho>x<alto>.png` と `.json` を残します。エンジンはその JSON だけを読むので、`reproducir` は引き続きネットワークも Node も使いません。そのあと `statfish visual` と `statfish correr` が、各フィールドを画像として `salida/visual/<pantalla>/<ancho>x<alto>.png` に残します。注意の分布を重ねたスクリーンショットと、各要素の P(見つける) です。

## ここにあるもの

| フォルダー | 入っているもの |
|---|---|
| `skills/` | 四つの skill |
| `agents/` | エージェント `explorador`、`elicitador`、`revisor` |
| `bin/` | エンジン（`statfish`）、レンダリング（`statfish-render`）、検証役（`statfish-comprobar`）の起動プログラム |
| `motor/statfish/` | エンジン |
| `render/` | `statfish-render` と `statfish-comprobar` が使う Playwright のスクリプト |
| `referencias/` | 手法、計算式 F1〜F20、モデルの書式、式、検証、情報源、レポート |
| `datos/anclas/` | アンカーの登録 |
| `datos/patrones/` | プロジェクトごとに育つ調査結果のカタログ |
| `datos/idiomas/` | エンジンが人に向けて書く文章の翻訳。言語ごとに一つ |
| `plantillas/` | `statfish contexto` がコピーするもの |
| `evals/` | `claude plugin eval` のケース |

リポジトリには `banco/` もあります。Statfish を測るために欠陥を仕込んだ架空のサイトと、そこでの完全な実行で、回帰テストのケースになっています。
