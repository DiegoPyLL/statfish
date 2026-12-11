# 画面のレンダリング

レンダリングは任意です。大多数をカバーする画面サイズでプロダクトを開き、どのボタンが見えているか、どれが隠れているか、どれがスクロールしないと見えない位置にあるかを測ります。レンダリングがなければ、ボタンを見つけられるかどうかは範囲付きの仮定のままです。

実行中は Claude Code が進めます。自分で行う場合のために、コマンドを載せておきます。

## Playwright をインストールする

Statfish は、分析するリポジトリ、自分のキャッシュ、プラグインの隣の順に Playwright を探します。見つからなければ止まり、プロジェクトには手を付けずにキャッシュへインストールするための正確なコマンドを表示します。macOS と Linux では次のとおりです（Windows ではキャッシュは `%LOCALAPPDATA%\statfish\render` にあります）。

```bash
npm install --prefix ~/.cache/statfish/render playwright
npx --prefix ~/.cache/statfish/render playwright install chromium
```

すでに Chromium があるなら、`playwright-core` だけをインストールし、`--navegador` でブラウザーを指定します。

## サイズを選ぶ

```bash
statfish pantallas statfish/2026-12-03-agendar
```

```text
5 個のサイズで母集団の 100.0% をカバー（要求：90.0%、ブレークポイント：768）
    1366x768  escritorio、クラス ≥768：ユーザーの 24.1%（最小）
   1920x1080  escritorio、クラス ≥768：ユーザーの 15.3%（質量）
     360x640  movil（タッチ）、クラス <768：ユーザーの 8.2%（最小）
     360x800  movil（タッチ）、クラス <768：ユーザーの 51.5%（質量）
    768x1024  tablet（タッチ）、クラス ≥768：ユーザーの 0.8%（最小）
```

サイズを記した `render/pantallas.json` と、開くべきものを記した `render/guion.json` を書き出します。

## スクリプトを確認する

各画面には、そのルート、そこへたどり着く手順、重要な要素があり、要素にはそれぞれセレクターが付いています。

```json
{
  "formato": 1,
  "pantallas": [
    {
      "id": "inicio",
      "ruta": "/index.html",
      "pasos": [],
      "elementos": {
        "cta_portada": "#cta-agendar-portada",
        "cta_premium": "#cta-premium"
      }
    }
  ]
}
```

手順は、開いたメニューのように自分のアドレスを持たない画面に使います。`click`、`llenar`、`elegir`、`esperar`、`tecla` が使えます。

## 開いて測る

実行と同じコミットでプロダクトを動かした状態で、次のようにします。

```bash
node plugins/statfish/bin/statfish-render statfish/2026-12-03-agendar --url http://127.0.0.1:8000/
statfish visual statfish/2026-12-03-agendar
```

最初のパスはプラグインのものです。リポジトリのクローンか、Claude Code がインストールしたフォルダーを指します。静的サイトならサーバーは要りません。`--url` は `file:///ruta/al/sitio/` のようなフォルダーも受け付けます。

測る前に、レンダリングはページの変化が止まるまで最大 10 秒待ちます。ある画面で失敗してもほかの画面を続け、最後に失敗した画面を一覧にしてコード 1 で終了します。

`statfish visual` は各要素の測定結果をまとめます。

```text
inicio
  360x800（movil）：表示されているインタラクティブ要素 7 個、ページの高さ 1529 px
    cta_cabecera             見つける   0.0%  （第一視線 0.0%）  · 見えない
    cta_portada              見つける  74.2%  （第一視線 30.2%）
    cta_premium              見つける  34.1%  （第一視線 7.2%）
```

- **見つける**は、その要素を探している人がそれに行き当たる確率です。
- **第一視線**は、競合するものすべての中で、来たときにその要素が得る注意の割合です。

## 画像を見る

数字を使う前に `salida/visual/<pantalla>/<ancho>x<alto>.png` を開きます。スクリーンショットに注意の分布を重ね、要素ごとに枠を描いたものです。各枠が正しい位置にあるか確かめてください。合っていなければ、スクリプトのセレクターを直してやり直します。

## 見た目の修正を測る

スタイルの変更が効くかを知るには、同じルートを別の `id` でスクリプトに加え、修正の CSS を `estilo` に書きます。レンダリングは、コードには手を付けずに、測る前にそれを適用します。

```json
{
  "id": "inicio_r4",
  "ruta": "/index.html",
  "pasos": [],
  "estilo": ".boton.secundario { background: #1d2433; color: #fff; }",
  "elementos": { "cta_premium": "#cta-premium" }
}
```
