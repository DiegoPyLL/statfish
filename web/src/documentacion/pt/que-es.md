# O que é e o que responde

Statfish é um plugin do Claude Code que simula os usuários do seu produto a partir do código dele. Ele responde uma pergunta concreta: **quem não consegue fazer o quê, em qual passo e por quê, e o que muda se você corrigir.**

Não precisa de dados dos seus usuários. Ele lê o repositório, monta uma população de pessoas coerentes com o seu produto e as faz percorrer os fluxos dele. Cada atrito do relatório cita o `archivo:línea` que o causa.

## Quem faz o quê

| Parte | O que faz | O que não faz |
|---|---|---|
| Claude Code | Lê o código, reúne as evidências, propõe faixas de probabilidade e redige a leitura | Não sorteia pessoas nem decide o que elas fazem |
| O motor `statfish` | Sorteia a população com uma semente, calcula os desfechos e escreve o relatório | Não usa modelo de linguagem nem a rede |
| O render, opcional | Abre o seu produto em vários tamanhos de tela e mede o que fica visível | Não navega nem envia formulários por conta própria |

Essa divisão é o que torna o resultado reproduzível: com as mesmas entradas e a mesma semente saem os mesmos bytes.

## O que você pode afirmar com um relatório

- **Sim:** quais atritos existem, em que ordem pesam, quem os sofre e quanto o modelo muda se você mudar o código.
- **Com cuidado:** os níveis, como “47 de cada 100 conseguem”. Eles vêm de premissas com faixa, então sempre aparecem com o seu intervalo.
- **Não:** previsões de vendas ou de tráfego. Os números descrevem o modelo, não o mercado.

Os detalhes estão em [Privacidade e limites](limites.md) e em [O método](../../../plugins/statfish/referencias/metodo.md).
