# Calibrar com dados reais

Se você tem contagens do seu produto, o Statfish as usa para corrigir as suas premissas. Quanto mais dados, mais eles pesam frente à faixa inicial.

## Quais dados servem

**Só contagens agregadas:** quantas vezes algo aconteceu e quantas não. Nunca e-mails, endereços IP, nomes nem registros de pessoas.

Comece pela premissa que encabeça “Qual premissa convém medir” no relatório. É a que mais move o resultado.

## Escrever as contagens

Crie `conteos.toml`. Cada entrada aponta para um parâmetro ou uma distribuição de `modelo.toml`:

```toml
[[conteos]]
parametro = "usa_whatsapp"
exitos = 38          # os que escreveram pelo WhatsApp
fracasos = 162       # os que não
fuente = "cliques no WhatsApp, novembro de 2026"

[[conteos]]
distribucion = "canal"
n = { google = 120, redes = 50, directo = 20 }
fuente = "analytics do site, novembro de 2026"
```

A contagem deve medir o mesmo que o parâmetro. Se `usa_whatsapp` fala de quem não encontrou o botão, contar todas as visitas o distorce. Na dúvida, deixe esse dado de fora.

## Aplicá-las

```bash
statfish calibrar statfish/2026-12-03-agendar --conteos conteos.toml
statfish correr statfish/2026-12-03-agendar
```

O primeiro comando mostra quanto cada premissa se moveu e que efeito tem:

```text
| Parâmetro | Prior p50 [p10–p90] | n | Posterior p50 [p10–p90] |
|---|---|---|---|
| usa_whatsapp | 25,00 % [12,00 %–40,00 %] | 200 | 19,41 % [16,02 %–22,92 %] |

Efeito nas métricas (p50, mesma população):
  solicitudes: 50,47 % → 50,47 % (0,00 pp)
  whatsapp: 12,85 % → 11,59 % (−1,26 pp)
  perdida: 21,61 % → 22,73 % (1,11 pp)
```

Com 200 casos, a faixa de `usa_whatsapp` se estreitou de 28 pontos para 7. O segundo comando escreve o relatório calibrado. Se ele parar por um [marcador que não se resolve](problemas.md#hay-marcadores-que-no-se-resuelven), essa frase do relatório já não se aplica e é preciso corrigi-la.

Com `/statfish:calibrar`, o Claude Code ajuda a associar cada contagem ao seu parâmetro e avisa quando uma não bate.

## Voltar atrás

Apague `calibracion.toml` da execução e rode de novo. As premissas originais continuam em `modelo.toml`.
