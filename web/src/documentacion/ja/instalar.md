# インストール、更新、削除

## 必要なもの

| もの | 用途 |
|---|---|
| プラグインに対応した Claude Code | コードを読み、実行を進める |
| Python 3.11 以降 | エンジン。依存パッケージは何もインストールしません |
| Node 18 以降と Playwright | 任意の[画面のレンダリング](render.md)にだけ使います |

始める前に Python のバージョンを確認してください。

```bash
python3 --version
```

## インストール

ターミナルで、一人につき一度だけ実行します。

```bash
claude plugin marketplace add DiegoPyLL/statfish
claude plugin install statfish@statfish
```

Claude Code 2.1.275 以降は一つのコマンドで済みます。marketplace がなければ追加されます。

```bash
claude plugin install statfish --marketplace DiegoPyLL/statfish
```

そのあと、分析したいリポジトリで Claude Code の新しいセッションを開きます。すでに開いていた場合は、プラグインを読み込むために再起動してください。

既定では、あなた自身のすべてのプロジェクトにインストールされます。`--scope project` を付けると、現在のリポジトリでだけ有効になります。

## 正しく入ったか確認する

```bash
claude plugin details statfish
```

四つの skill（`calibrar`、`patron`、`reproducir`、`simular`）と三つのエージェント（`elicitador`、`explorador`、`revisor`）が表示されるはずです。

## 更新

```bash
claude plugin marketplace update statfish
claude plugin update statfish@statfish
```

新しいバージョンを反映するには Claude Code を再起動します。これまでの実行は変わりません。各実行は、計算に使ったエンジンのバージョンを manifest に記録しています。

## 削除

```bash
claude plugin uninstall statfish@statfish
claude plugin marketplace remove statfish
```

リポジトリの `statfish/` フォルダーは残ります。あなたのものなので、いつでも削除できます。

## Claude Code なしでエンジンを使う

エンジンは単独で動く Python プログラムです。別のマシンや継続的インテグレーションで実行を再計算するのに使えます。リポジトリをクローンし、パスを指定して呼び出します。

```bash
git clone https://github.com/DiegoPyLL/statfish
python3 statfish/plugins/statfish/bin/statfish --help
```

プラグインが有効な Claude Code の中なら、`statfish` と書くだけで足ります。Windows では `python3` の代わりに `python` を使います。
