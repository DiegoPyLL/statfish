# Calibrate with real data

If you have counts from your product, Statfish uses them to correct its assumptions. The more data, the more they weigh against the initial range.

## Which data work

**Only aggregate counts:** how many times something happened and how many times it did not. Never emails, IP addresses, names or records of people.

Start with the assumption at the top of “Which assumption is worth measuring” in the report. It is the one that moves the result the most.

## Write the counts

Create `conteos.toml`. Each entry points to a parameter or a distribution in `modelo.toml`:

```toml
[[conteos]]
parametro = "usa_whatsapp"
exitos = 38          # those who wrote on WhatsApp
fracasos = 162       # those who did not
fuente = "WhatsApp clicks, November 2026"

[[conteos]]
distribucion = "canal"
n = { google = 120, redes = 50, directo = 20 }
fuente = "site analytics, November 2026"
```

The count must measure the same thing as the parameter. If `usa_whatsapp` is about those who did not find the button, counting all visits distorts it. When in doubt, leave that data out.

## Apply them

```bash
statfish calibrar statfish/2026-12-03-agendar --conteos conteos.toml
statfish correr statfish/2026-12-03-agendar
```

The first command shows how much each assumption moved and what effect it has:

```text
| Parameter | Prior p50 [p10–p90] | n | Posterior p50 [p10–p90] |
|---|---|---|---|
| usa_whatsapp | 25.00% [12.00%–40.00%] | 200 | 19.41% [16.02%–22.92%] |

Effect on the metrics (p50, same population):
  solicitudes: 50.47% → 50.47% (0.00 pp)
  whatsapp: 12.85% → 11.59% (−1.26 pp)
  perdida: 21.61% → 22.73% (1.11 pp)
```

With 200 cases, the range of `usa_whatsapp` narrowed from 28 points to 7. The second command writes the calibrated report. If it stops on a [marker that does not resolve](problemas.md#hay-marcadores-que-no-se-resuelven), that sentence of the report no longer applies and has to be corrected.

With `/statfish:calibrar`, Claude Code helps you match each count with its parameter and warns you when one does not fit.

## Go back

Delete `calibracion.toml` from the run and run it again. The original assumptions are still in `modelo.toml`.
