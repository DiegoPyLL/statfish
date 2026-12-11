# O método: por que cada etapa

O Statfish separa três coisas. O código fixa o **possível** (suporte e restrições). As âncoras e os priors fixam o **provável**. Os dados, quando existem, **corrigem** (calibração).

O LLM é usado onde rende: ler código, verbalizar distribuições, julgar a percepção de um passo e escrever o relato. Não é usado onde falha: amostrar usuários e prever ações.

```mermaid
flowchart TB
  E0["0. Pregunta, contexto e inventario: medir el repo y repartir la lectura"] --> E1["1. Exploración por lotes: un explorador por lote, con evidencia"]
  E1 --> E2["2. Descubrimientos: producto, marca, objetivos, pantallas, reglas, entorno, audiencia"]
  E2 --> E3["3. Personas y modelo: variables, dependencias, anclas, K elicitaciones y perfiles"]
  E3 --> E3b["3b. Coherencia: restricciones, cotas F18 y tres revisores"]
  E3b --> E4["4. Render y campos: tamaños que cubren la población y F16"]
  E4 --> E5["5. Cadena y objetivos: acción sorteada, consecuencia del código, P(encuentra)"]
  E5 --> E6["6. Resultados: usuarios, absorción exacta, Monte Carlo, Morris, cobertura, hipótesis, CSV y HTML"]
  E6 --> E7["7. Calibración: conteos reales, actualización conjugada"]
  E7 -.-> E3
```

| Etapa | Técnica | Por que esta e não outra | Fonte |
|---|---|---|---|
| 0. Inventário | Medir cada arquivo (linhas, bytes, tokens ≈ bytes/3,5, F17) e repartir a leitura em lotes de no máximo 50.000 tokens, por prioridade e pasta | O tamanho do repositório decide como ele é lido: um pequeno é lido inteiro; em um grande, primeiro rotas, formulários, estilos e esquema, e do resto só o índice. Ler tudo não melhora o recall e gasta o contexto que depois faz falta para o modelo. | — |
| 1. Exploração | Primeiro um índice estrutural e depois leitura dirigida, um lote por subagente com contexto limpo; `archivo:línea` com trecho, sempre | O grafo do código melhora a localização (92,7 % no nível de arquivo). O agente principal só lê o JSON compacto de cada lote. Sem evidência, o agente inventa regras plausíveis: no caso Volutus, três se mostraram falsas. | LocAgent, RepoGraph |
| 1. Candidatos | Uma busca com regras fixas dos lugares onde um fluxo falha (erros capturados, 4xx e 5xx, esperas, validações, scripts de terceiros), a partir das entradas da pergunta e seguindo os seus imports. O explorador responde cada um | Um LLM que lê livremente pula atritos: na execução de aceitação encontrou 7 de 14. Uma lista fechada transforma o esquecimento em uma resposta pendente. A lista diz onde olhar, não que haja um problema. | Humanish (cada suspeita fica resolvida) |
| 2. Descobertas | União determinística dos lotes: deduplica-se por id ou por citação e o que não traz evidência não entra | Dois exploradores podem ver a mesma coisa; a união não pode depender da ordem em que terminam. As descobertas são a semente das pessoas, dos objetivos e do roteiro do render. | — |
| 3. Variáveis | O código dá o suporte e as restrições (probabilidade 0) | O código mostra o possível, não o provável. Deixar o LLM inventar o domínio mistura as duas coisas. | Caso Volutus |
| 3. Probabilidades | Âncoras públicas para as marginais; para o resto, o LLM **verbaliza** p10, p50 e p90 em K = 5 chamadas independentes, que se juntam em uma mistura (F3) | O LLM descreve uma distribuição melhor do que amostra dela. A verbalização se ancora na forma da pergunta, então convém dar evidência a ele. A mistura de priors pode ser atualizada. | Meister et al. (NAACL 2025), Evi-DA (2026), AutoElicit (ICML 2025) |
| 3. Pessoas | Nove dimensões base (gênero, idade, NSE, nível tecnológico, localização, objetivo, necessidade, dispositivo e tela) como variáveis da rede, com dependências declaradas que `validar` verifica. O nível tecnológico baixa as probabilidades com multiplicadores que são priors com faixa. | Se o objetivo é sorteado sem olhar o NSE, as combinações saem com o produto das marginais e aparecem pessoas sem sentido. A rede condicional impede isso por construção. Com os multiplicadores como parâmetros, Morris diz quanto pesa essa premissa. | — |
| 3. Perfis | Partição da rede em regiões com massa; a ficha é a moda sequencial das dimensões | O perfil operacional: testar em proporção ao uso. A ficha é sempre uma pessoa que existe na população. | Musa (1993) |
| 3b. Coerência | Restrições (P = 0), limites com a tolerância de 3σ de F12 (F18) e três revisores independentes que marcam combinações sem sentido; só conta o que pelo menos dois marcam | O impossível sai do código e o improvável, de âncoras ou priors. O julgamento de um LLM serve para marcar uma combinação estranha, não para dar um número a ela: os revisores não mudam números, e o agente transforma cada marca em uma restrição, um limite ou uma dependência. | — |
| 4. Render e campos | Playwright em poucos tamanhos que cobrem pelo menos 90 % da população, e um campo de atenção por tela (F16): saliência por área e contraste, queda com o scroll, viés para a esquerda e escolha de Luce | O código não diz onde fica um botão em cada tamanho nem se algo o cobre; o render diz. F16 tem quatro parâmetros com faixa, então P(encontra) entra na incerteza e em Morris, coisa que um julgamento sobre a captura não permite. | Luce (1959); WCAG 2 (contraste); os estudos de scroll e de olhar da NN/g, como âncoras de r e β |
| 5. Fluxos | Cadeia de Markov de uso. A ação é sorteada, a consequência sai do código e a percepção, das 4 perguntas do percurso cognitivo. | Os LLM acertam 11,86 % das ações reais e compram demais. O percurso cognitivo com LLM encontra problemas reais embora não imite uma pessoa. | Whittaker e Thomason (1994); ShopCART (Lu et al. 2025); Wharton et al. |
| 5. Objetivos | Cada desfecho é lido contra o objetivo do usuário: consegue, outro caminho, outro objetivo ou nada | Um contato não é um sucesso se a pessoa veio por outra coisa, e chegar pelo WhatsApp não é o mesmo que se perder. Separar as quatro categorias mostra para quem o fluxo previsto falha. | — |
| 5b. Verificação | Um experimento de dois braços no navegador, o fluxo normal e o fluxo com a condição, três vezes cada um e com um roteiro fixo | Que o código citado exista não prova que o atrito aconteça. O braço normal funciona como controle: sem ele, um roteiro quebrado passaria por atrito. Repetir separa o que acontece sempre do que é instável. | Gauntlet (repetir cada achado e classificá-lo) |
| 5c. Contágio (opcional) | Uma cascata independente entre coortes: cada desfecho deixa uma opinião, quem a tem pode contá-la e quem chega depois a traz como `opinion_previa`. Influência e suscetibilidade separadas, homofilia explícita e um prior próprio para o bom e para o ruim. F19 e F20 são exatas ou de campo médio, e uma simulação de agentes as verifica em cada execução | O boca a boca muda quem chega e com que ideia, e isso a cadeia pode ler. A cascata independente dá a cada pessoa uma única oportunidade de convencer cada outra, com uma probabilidade própria. Sem homofilia, a semelhança entre quem conversa passaria por contágio. | Kempe, Kleinberg e Tardos (2003); Aral e Walker (2012); Aral, Muchnik e Sundararajan (2009); East, Hammond e Wright (2007) |
| 6. Usuários | Primeiro a estrutura (sorteio com semente) e depois o relato. Cobertura de pares com restrições (AETG) e pesos p/q. | Quanto mais o LLM inventa sobre uma pessoa, mais ela se enviesa. Entre 50 e 97 % das falhas aparecem com um ou dois fatores. | “LLM Generated Persona is a Promise with a Catch” (NeurIPS 2025); Kuhn e Wallace (2004), NIST |
| 6. Resultados | Absorção exata por usuário (F7), Monte Carlo sobre os parâmetros (F9), Morris (F10), robustez da ordem (F11), hipóteses como mudanças de parâmetros | Simular milhares de usuários com LLM para o agregado é caro e não reproduzível. Morris primeiro, Sobol se precisar. | Saltelli; JASSS 17(3):11 |
| 7. Calibração | Beta-binomial e Dirichlet-multinomial com contagens sem dados pessoais (F14) | A diferença entre prior e posterior mede quanto o resultado dependia das premissas | — |

## O que foi descartado

| Alternativa | Por que não |
|---|---|
| Pesos no olho, como na v0 da Volutus | A ordem dos resultados dependia dos pesos atribuídos |
| Pesos uniformes | É o modelo nulo; serve de comparação, não de prior |
| Pedir ao LLM que gere usuários ou pessoas inteiras | Homogeneíza e enviesa |
| Um enxame de agentes que decide cada clique, como MiroFish ou UXAgent | Caro (cresce com agentes × rodadas), não reproduzível e sem validação publicada |
| Ler o repositório inteiro sem índice | Caro, e não melhora o recall |
| Dimensões independentes entre si | Saem pessoas sem sentido, como uma de NSE baixo com o objetivo de uma de NSE alto |
| A moda de cada dimensão como ficha | Pode juntar pedaços de subgrupos diferentes e descrever alguém que ninguém é |
| Deixar um LLM decidir o que cada pessoa pensa, como em um enxame | Os agentes de linguagem tendem ao consenso e à informação correta, mesmo quando se pede outra coisa (Chuang et al., 2024). Além disso, não é reproduzível |
| Um render por perfil | Muitas capturas e nenhum mapa compartilhável. Com poucos tamanhos que cobrem a massa, cada usuário usa o mais próximo do seu dispositivo e da sua classe de breakpoint. |

## O que se pode afirmar e o que não

- **Com verificação:** que o atrito acontece nessas condições. Não quanta gente as tem.
- **Com contágio:** quanto o modelo muda se as opiniões circulam, com o seu intervalo, e qual atrito é mais contado contra o produto. Não o tamanho do boca a boca real: quanto se conta e quanto convence são priors até serem calibrados.
- **Sim:** quais atritos existem (com evidência), a sua **ordem** e a sua robustez, quem os sofre, quanto o modelo muda se o código muda (hipóteses) e qual premissa convém medir primeiro (Morris).
- **Não sem dados:** os níveis absolutos (quantos entram em contato, quantos vão embora). Saem de priors de intenção que o código não pode informar. São apresentados como prior com intervalo.
- **Com render:** onde fica cada elemento em cada tamanho, e se algo o cobre, é uma medida. P(encontra) é um modelo com priors: vale mais a sua ordem entre elementos e tamanhos que o seu nível.

## Elicitação: o que dar ao agente `elicitador`

Para cada parâmetro sem âncora, a mensagem leva quatro coisas:

1. **Id e definição exata:** de quem é a probabilidade e condicionada a quê.
2. **Evidência:** `archivo:línea` com o seu trecho, e a âncora se ela informar algo.
3. **Contexto:** produto, país, público e pergunta da execução.
4. **O formato de saída**, que está no próprio agente.

As K chamadas vão em paralelo e sem respostas anteriores: se uma vê a outra, já não são independentes. Com a divergência de Jensen-Shannon acima de 0,05, a definição costuma estar ambígua. Torne-a precisa antes de tirar a média.

## Critérios da PoC

Da [análise de viabilidade](../../../docs/viabilidad.md#criterios-para-un-poc) do repositório:

- recall de regras e variáveis ≥ 80 %, contra uma anotação manual;
- precisão da evidência ≥ 95 % (`statfish evidencia`);
- divergência de Jensen-Shannon ≤ 0,05 entre elicitações;
- os atritos verificáveis, confirmados em um navegador (`statfish-comprobar`);
- 100 % de pares e de arcos, e ≥ 90 % de superfícies por classe;
- custo ≤ USD 10 e ≤ 30 min por execução em um repositório de uns 2 MB.
