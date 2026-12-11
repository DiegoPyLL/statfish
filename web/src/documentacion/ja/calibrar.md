# 実データで補正する

プロダクトの件数データがあれば、Statfish はそれを使って仮定を補正します。データが多いほど、初めの範囲に比べて重みが増します。

## 使えるデータ

**集計した件数だけ**：何かが起きた回数と起きなかった回数です。メールアドレス、IP アドレス、氏名、個人の記録は決して使いません。

レポートの「測る価値のある仮定」の先頭にある仮定から始めます。結果を最も大きく動かすものです。

## 件数を書く

`conteos.toml` を作ります。各項目は `modelo.toml` のパラメーターか分布を指します。

```toml
[[conteos]]
parametro = "usa_whatsapp"
exitos = 38          # WhatsApp で連絡した人
fracasos = 162       # しなかった人
fuente = "WhatsApp のクリック数、2026 年 11 月"

[[conteos]]
distribucion = "canal"
n = { google = 120, redes = 50, directo = 20 }
fuente = "サイトのアクセス解析、2026 年 11 月"
```

件数はパラメーターと同じものを測っていなければなりません。`usa_whatsapp` がボタンを見つけられなかった人についてのものなら、すべての訪問を数えると歪みます。迷ったら、そのデータは外してください。

## 適用する

```bash
statfish calibrar statfish/2026-12-03-agendar --conteos conteos.toml
statfish correr statfish/2026-12-03-agendar
```

最初のコマンドは、各仮定がどれだけ動き、どんな影響があるかを示します。

```text
| パラメーター | 事前 p50 [p10–p90] | n | 事後 p50 [p10–p90] |
|---|---|---|---|
| usa_whatsapp | 25.00% [12.00%–40.00%] | 200 | 19.41% [16.02%–22.92%] |

指標への影響（p50、同じ母集団）：
  solicitudes：50.47% → 50.47%（0.00 pp）
  whatsapp：12.85% → 11.59%（−1.26 pp）
  perdida：21.61% → 22.73%（1.11 pp）
```

200 件で、`usa_whatsapp` の範囲は 28 ポイントから 7 ポイントに狭まりました。2 番目のコマンドは補正後のレポートを書きます。[解決できないマーカー](problemas.md#hay-marcadores-que-no-se-resuelven)で止まった場合、レポートのその文はもう当てはまらないので、直す必要があります。

`/statfish:calibrar` を使うと、Claude Code が各件数を対応するパラメーターに結びつける手伝いをし、合わないものがあれば知らせます。

## 元に戻す

実行から `calibracion.toml` を削除して、もう一度実行します。元の仮定は `modelo.toml` に残っています。
