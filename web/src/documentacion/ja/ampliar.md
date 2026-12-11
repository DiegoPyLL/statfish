# Statfish を拡張する、ライセンス

## パターンのカタログ

パターンとは、あるプロダクトですでに現れ、ほかのプロダクトでも探す価値のあるフリクションです。各実行は、使われている技術に当てはまるパターンを確認します。

```bash
statfish patrones statfish/2026-12-03-agendar --buscar
```

カタログには、新しい根拠なしに再び提案しないよう、却下された仮説も保存されています。

| パターン | 探すもの |
|---|---|
| `P-ANTIBOT-SILENCIO-SIN-JS` | 何も送らずに「送信しました」と答えるボット対策フィルター |
| `P-ESTADO-PERDIDO-ENTRE-PAGINAS` | 別ページのフォームに移り、選んだ内容が失われるボタン |
| `P-MISMO-TEXTO-DOS-DESTINOS` | 同じボタンの文言なのに行き先が違う |
| `P-NOMBRE-SOLO-LETRAS` | ハイフン、ピリオド、アポストロフィを受け付けない名前欄 |
| `P-RESPUESTA-SIN-JS-SIN-ENLACE` | JavaScript なしの応答で、入力した内容が失われる |
| `P-TURNSTILE-SIN-ESPERA` | Turnstile の確認を待たずに送信する |
| `P-WEBMCP-SIN-ORIGIN-TRIAL` | 有効にするトークンのない WebMCP のアノテーション |

追加するには、実行で発見事項を確認し、リポジトリのクローンで `/statfish:patron` を使います。skill がファイルを書き、検証し、変更を見せてくれます。コミットとプルリクエストは、あなたが確認したときだけ作られます。

## アンカー

アンカーとは、情報源、期間、有効期限の付いた公開データです。プラグインに含まれるアンカーを見るには次のようにします。

```bash
statfish anclas --pais CL
```

現在の登録はチリだけです。ほかの国でも Statfish は同じように動きます。Claude Code が情報源を調べて実行の中に保存し、見つからなければ範囲を使います。書式は[情報源](../../../plugins/statfish/referencias/fuentes.md)にあります。

## プラグインを開発する

リポジトリをクローンし、インストールせずにプラグインを読み込みます。変更は次のセッションから反映されます。

```bash
git clone https://github.com/DiegoPyLL/statfish
claude --plugin-dir ./statfish/plugins/statfish
```

| `plugins/statfish/` のフォルダー | 入っているもの |
|---|---|
| `skills/` と `agents/` | 各 skill と各エージェントの指示 |
| `motor/statfish/` | 依存パッケージのない Python で書かれたエンジン |
| `render/` | Playwright のスクリプト（レンダリングと検証役） |
| `datos/` | アンカーとパターンのカタログ |
| `referencias/` | 手法と書式。このページのリファレンスはここから来ています |

変更によって Statfish の発見が良くなるかを知るために、リポジトリの `banco/` フォルダーには、欠陥を仕込んだサイト、その正解、採点プログラムが入っています。

バグやアイデアは[リポジトリの issue](https://github.com/DiegoPyLL/statfish/issues) へどうぞ。

## ライセンス

Statfish は [MIT ライセンス](https://github.com/DiegoPyLL/statfish/blob/plugin-statfish/LICENSE)で配布されています。著作権表示を残せば、商用プロダクトを含めて、使用、改変、再配布ができます。第三者の写真、フォント、skill はそれぞれのライセンスに従います。
