# 用真实数据校准

如果你有产品的计数数据，Statfish 会用它们来修正自己的假设。数据越多，相对于初始范围，它们的权重就越大。

## 哪些数据可用

**只用汇总计数**：某件事发生了多少次、没发生多少次。绝不使用电子邮件、IP 地址、姓名或个人记录。

先从报告中“值得测量的假设”排在最前面的那个假设开始。它对结果的影响最大。

## 写下计数

创建 `conteos.toml`。每个条目指向 `modelo.toml` 中的一个参数或一个分布：

```toml
[[conteos]]
parametro = "usa_whatsapp"
exitos = 38          # 通过 WhatsApp 联系的人
fracasos = 162       # 没有这样做的人
fuente = "WhatsApp 点击数，2026 年 11 月"

[[conteos]]
distribucion = "canal"
n = { google = 120, redes = 50, directo = 20 }
fuente = "网站分析，2026 年 11 月"
```

计数必须与参数测量的是同一件事。如果 `usa_whatsapp` 指的是没找到按钮的人，那么统计所有访问就会造成偏差。拿不准时，就不要用这个数据。

## 应用计数

```bash
statfish calibrar statfish/2026-12-03-agendar --conteos conteos.toml
statfish correr statfish/2026-12-03-agendar
```

第一条命令显示每个假设移动了多少，以及产生了什么影响：

```text
| 参数 | 先验 p50 [p10–p90] | n | 后验 p50 [p10–p90] |
|---|---|---|---|
| usa_whatsapp | 25.00% [12.00%–40.00%] | 200 | 19.41% [16.02%–22.92%] |

对指标的影响（p50，同一人群）：
  solicitudes：50.47% → 50.47%（0.00 pp）
  whatsapp：12.85% → 11.59%（−1.26 pp）
  perdida：21.61% → 22.73%（1.11 pp）
```

有了 200 个案例，`usa_whatsapp` 的范围从 28 个百分点缩小到 7 个。第二条命令写出校准后的报告。如果它因为[无法解析的标记](problemas.md#hay-marcadores-que-no-se-resuelven)而停下，说明报告中的那句话已不再成立，需要修改。

使用 `/statfish:calibrar` 时，Claude Code 会帮你把每个计数对应到它的参数，并在某个计数对不上时提醒你。

## 撤销

从运行中删除 `calibracion.toml`，然后重新运行。原来的假设仍然保存在 `modelo.toml` 中。
