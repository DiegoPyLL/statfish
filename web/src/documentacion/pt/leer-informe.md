# Ler o relatório

Os exemplos desta seção vêm do Taller Brisa, um site de teste. Os números são ilustrativos e não vêm de um caso real.

## Por onde começar

1. **Leitura.** Responde a sua pergunta em prosa, com o principal primeiro.
2. **Objetivos.** Quantas pessoas conseguem o que vieram fazer, no total e por perfil.
3. **Achados e regras.** Qual atrito do código pesa mais, com a sua citação.
4. **O que muda se for corrigido.** O efeito de cada correção sobre a mesma população.
5. **Qual premissa convém medir.** O dado que mais moveria o resultado se você o tivesse.

O resto do relatório mostra de onde saiu tudo: os perfis, as telas, a coerência, a cobertura e a evidência. A coerência diz se três revisores leram as pessoas e quantas marcas deixaram. Se disser “sem revisão de coerência”, ninguém verificou se as combinações de pessoas fazem sentido.

## As quatro maneiras de terminar

Cada pessoa é classificada pelo seu próprio objetivo, não por ter clicado em algo.

| Categoria | O que significa | No exemplo, de cada 100 |
|---|---|---|
| Alcança seu objetivo | Chegou pelo caminho que o produto previu | 47,2 (de 29,8 a 67,8) |
| Consegue por outro caminho | Chegou por outra via, como o WhatsApp em vez do formulário | 12,8 (de 4,8 a 21,7) |
| Termina em outro objetivo | Pediu algo diferente do que buscava | 3,2 (de 0,7 a 6,2) |
| Não consegue nada | Foi embora, por causa do código ou por decisão própria | 36,7 (de 24,8 a 51,1) |

## O que diz um intervalo

Cada número traz a faixa em que cai ao sortear todas as premissas ao mesmo tempo. No relatório ela vai do percentil 5 ao 95: em 9 de cada 10 sorteios, o resultado ficou ali dentro.

- **Um intervalo largo** diz que o número depende de premissas que o código não pode confirmar. Não o use como nível.
- **Dois intervalos que se cruzam** não provam uma diferença. Para saber qual atrito pesa mais, olhe a robustez da ordem.

## Atritos e perda

Um atrito é uma regra do seu código que pode fazer alguém ir embora ou demorar. O relatório diz quantas pessoas se perdem por cada um, de cada 1.000 que chegam. A perda de um caminho é atribuída ao último atrito que ele teve.

**A robustez da ordem** diz em que parte dos sorteios cada atrito fica em primeiro. No exemplo, dois disputam o primeiro lugar com 52% e 46%: convém tratá-los como um empate. Se um fica em primeiro em 95%, a ordem é firme.

## O que muda se for corrigido

Cada hipótese muda uma única coisa do modelo e a mede com a mesma população, então a diferença se deve só à correção.

Olhe duas colunas: quanto cai a perda e quanto sobe o sucesso. Nem sempre coincidem. Há gente que deixa de esbarrar em um atrito e mesmo assim vai embora, por razões que não estão no código.

## Qual premissa convém medir

A sensibilidade (método de Morris) percorre cada premissa de uma ponta à outra da sua faixa. A coluna `μ*` diz quantos pontos ela move o resultado. A primeira da lista é o dado real que mais vale a pena conseguir, e [calibrar](calibrar.md) o incorpora.

## Opinião e contágio

Aparece só se a execução declara `[contagio]`. Compara cada métrica sem boca a boca e depois de várias rodadas, com o seu intervalo. Se o intervalo da diferença cruza o zero, o modelo não sabe se o boca a boca ajuda ou atrapalha.

A tabela “O que se conta contra” ordena os atritos por quantas pessoas eles colocam contra o produto, e diz com que frequência cada um fica em primeiro nos sorteios. No final, uma linha compara a fórmula com uma simulação de pessoas uma a uma. Se passar de 3 erros-padrão, não use esses números.

## Os perfis

Um perfil agrupa pessoas que vivem o produto de maneira parecida. A sua ficha mostra a combinação mais representativa de gênero, idade, nível socioeconômico, nível tecnológico, localização, objetivo, necessidade, dispositivo e tela. É sempre uma pessoa que existe na população simulada, não uma média.

A massa de um perfil é a parte da população que ele representa. Um perfil com má sorte e pouca massa pode importar menos que um regular com muita.

## As planilhas e os rascunhos

- `salida/perfiles.csv` traz um perfil por linha e `salida/usuarios.csv`, uma pessoa por linha. Abrem em qualquer planilha eletrônica.
- Em `usuarios.csv`, as linhas do tipo `cobertura` são pessoas raras de propósito, para testar combinações pouco comuns. Não faça a média delas com as demais sem usar a sua coluna `peso`.
- `salida/issues/` traz um rascunho por achado, pronto para virar uma issue. Ao lado, `issues.json` traz as etiquetas com que cada issue é criada. Nada é publicado sem a sua confirmação.

Cada coluna e cada marcador estão em [Relatório e marcadores](../../../plugins/statfish/referencias/informe.md).
