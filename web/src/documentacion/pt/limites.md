# Privacidade e limites

## O que acontece com o seu código

- **Quem o lê é o Claude Code,** igual a qualquer outra tarefa da sua sessão, com as condições da sua conta.
- **O motor roda na sua máquina,** em Python e sem rede. Não envia telemetria.
- **O render abre o endereço que você indica** com um navegador local. Se você apontar para um servidor público, esse servidor verá as visitas.
- **A verificação não sai da sua máquina.** Só aceita endereços locais e bloqueia os envios que o roteiro não simula, para não mandar formulários reais.
- **Pode consultar fontes públicas,** como o StatCounter ou o INE, quando falta um número. Guarda uma cópia na execução.

## O que ele escreve e o que não

- Escreve só na pasta da execução, `statfish/<fecha>-<nombre>/`. Não mexe no código do seu produto.
- Não cria issues, commits nem pull requests sem a sua confirmação. Também não instala o Playwright nem sobe um servidor sem perguntar.
- A execução guarda trechos do seu código e, com render, capturas do seu produto. Tenha isso em mente antes de compartilhá-la.

## Dados pessoais

As pessoas simuladas são inventadas, e os nomes delas saem de uma lista. O Statfish não precisa de dados dos seus usuários, e a calibração aceita só contagens agregadas.

## O que o Statfish não faz

- **Não faz previsões.** Sem dados, os níveis absolutos dependem de premissas. Serve para ordenar atritos e comparar correções.
- **O boca a boca é um modelo simples.** Com `[contagio]`, cada pessoa pode contar a sua experiência a quem chega depois, e o relatório diz quanto isso muda. Não simula conversas nem redes reais, e quanto se conta e quanto convence são premissas com faixa.
- **Só executa o seu produto se você permitir.** O render abre telas e a verificação repete os fluxos de um roteiro. Um erro que só aparece em outras condições pode ficar de fora.
- **Não substitui falar com pessoas.** Diz onde olhar primeiro.
- **Não encontra tudo.** A leitura do código é feita por um modelo de linguagem, que pode deixar passar uma regra. Uma busca com regras fixas marca onde olhar, mas também não chega a tudo. O que ele informa traz a sua citação, para que você confira.
