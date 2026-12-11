<h1><img src="web/public/og-ja.png" alt="Statfish"></h1>

[Español](README.md) · [English](README.en.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [简体中文](README.zh.md) · **日本語**

MiroFish に代わる、単一エージェントの選択肢です。エージェントが `archivo:línea` の根拠付きでプロダクトのコードを読み、決定的なエンジンがそこから二つの部品を組み立てます。ベイジアンネットワークである P(プロファイル) と、利用のマルコフ連鎖である P(フロー | プロファイル) です。そのうえでユーザーを生成し、プロダクトをたどらせます。

「誰が、どのステップで、なぜ何をできずにいるのか。コードを変えると何が変わるのか」に、再現可能な数字で答えます。数字は区間付きの事前分布として示し、予測としては決して示しません。

## インストール

一人につき一度だけ実行します。

```bash
claude plugin marketplace add DiegoPyLL/statfish
claude plugin install statfish@statfish
```

Python 3.11 以降が必要です。

## 使い方

どのリポジトリでも：

```text
/statfish:simular "問い合わせができないのは誰で、どのステップで、なぜか？"
```

Claude Code も LLM も使わずに実行を再計算するには：

```bash
plugins/statfish/bin/statfish reproducir <repo>/statfish/<corrida>
```

レポートは問いの言語で書かれます。スペイン語、英語、ポルトガル語、フランス語、ドイツ語、中国語、日本語です。サイトとドキュメントも同じ七つの言語で読めます。

プラグイン、その skill とコマンドは [plugins/statfish/README.ja.md](plugins/statfish/README.ja.md) で説明しています。

## 構成

コードを共有しない二つの部分からなるモノレポです。依存パッケージのない Python で書かれたプラグインと、React と Vite でつくったそのサイトです。サイトのドキュメントは `plugins/statfish/referencias/` のリファレンスを公開します。`claude plugin marketplace add DiegoPyLL/statfish` がルートを探すので、marketplace はルートに置いています。

| パス | 内容 |
|---|---|
| `.claude-plugin/marketplace.json` | このリポジトリが marketplace です |
| `plugins/statfish/` | プラグイン：skill、エージェント、エンジン、リファレンス、データ、テンプレート、eval。インストールされるのはこれだけです |
| `tests/` | プラグインのテスト、`python3 -m unittest`（プラグインには含まれません） |
| `banco/` | Statfish を測るための欠陥を仕込んだサイトと、回帰テストのケース。[banco/README.md](banco/README.md)（スペイン語）を参照 |
| `web/` | ランディングページとドキュメント：React 19 と Vite で、静的な HTML に事前レンダリングします。ルールは [web/CLAUDE.md](web/CLAUDE.md)（スペイン語）にあります |
| `docs/` | 共有の資料（スペイン語）：[実現可能性](docs/viabilidad.md)、[ツールの計画](docs/plan-herramienta.md)、Óscar の元の写真を含む[ブランドガイド](docs/marca/identidad.html) |

## 開発

### プラグイン

```bash
claude --plugin-dir ./plugins/statfish            # インストールせずにプラグインを試す
claude plugin validate ./ --strict                # marketplace
claude plugin validate ./plugins/statfish --strict
cd tests && python3 -m unittest                   # 約 10 秒。Statfish のキャッシュに Playwright があればブラウザーのテストも加わる
STATFISH_LENTO=1 python3 -m unittest              # ベンチの二つのサイトも Chromium で確認する（2 分）
plugins/statfish/bin/statfish reproducir banco/corrida
claude plugin eval ./plugins/statfish --scaffold --allow-tools Bash --runs 1 --no-publish
```

`banco/corrida` は回帰テストのケースです。そのバイト列が変わったら、計算式が変わったということです。変更によって Statfish の発見が良くなるかを測るには、[banco/README.md](banco/README.md) を参照してください。

### サイト

```bash
git submodule update --init   # サイトのデザイン用 skill（impeccable、emil）、クローンごとに一度
cd web
pnpm install
pnpm dev                      # 開発サーバー
pnpm test                     # テスト、カバレッジ 100%
pnpm build                    # 事前レンダリングした HTML を web/dist/ に出力
```

サイトは `web/dist/` から公開します。ホスティングでは、プロジェクトのルートディレクトリは `web` です。skill を使ってデザインを進めるには、skill が読み込まれる `web/` で Claude Code を開くか、`/cd web` を使ってください。

## ライセンス

コードとドキュメントは [MIT](LICENSE) ライセンスです。第三者のものは対象外で、それぞれのライセンスに従います。

| 対象 | ライセンス |
|---|---|
| Óscar の写真（`web/public/oscar-*`、`favicon.svg`、`og-*.png`、`docs/marca/oscar-pexels-15431850.jpg`） | [Pexels ライセンス](https://www.pexels.com/license/)、撮影 Daniel Franco |
| フッターのオスカーの写真（`web/public/astronotus-pie-*`） | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)、Wikimedia Commons の Jón Helgi Jónsson による |
