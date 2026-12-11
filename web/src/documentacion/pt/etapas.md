# Etapas e pasta da execução

## As etapas

Cada etapa deixa arquivos na execução e termina com um comando do motor. Uma interrupção não perde o que já ficou escrito.

| Etapa | Quem | O que acontece | O que deixa |
|---|---|---|---|
| 0. Contexto e inventário | Motor | Detecta as tecnologias, mede cada arquivo e reparte a leitura. Confirma que é possível gravar e procura os candidatos a atrito | `contexto.toml`, `descubrimientos/inventario.json`, `descubrimientos/candidatos.json` |
| 1. Exploração | Um explorador por lote | Procura objetivos, telas, regras, ambiente e público, e responde cada candidato | `descubrimientos/lotes/` |
| 2. Descobertas | Motor e Claude Code | Junta os lotes, verifica cada citação e revisa o catálogo de padrões | `descubrimientos/*.toml`, `recorrido.toml` |
| 3. Pessoas e modelo | Claude Code e cinco elicitadores | Declara as pessoas e as suas probabilidades, com fontes públicas ou faixas | `modelo/`, `anclas/`, `elicitacion/` |
| 3b. Coerência | Três revisores | Marcam combinações sem sentido, e cada marca vira uma regra | `descubrimientos/revision/` |
| 4. Render, opcional | Playwright | Mede onde fica cada botão em cada tamanho de tela | `render/`, `salida/visual/` |
| 5. Cadeia e objetivos | Claude Code | Descreve o caminho de cada objetivo, passo a passo | `modelo/` |
| 5b. Verificação, opcional | Playwright | Roda cada atrito em um navegador e diz se ele acontece | `comprobacion/` |
| 5c. Contágio, opcional | Claude Code | Descreve quanto cada pessoa conta da sua experiência e o que muda em quem a escuta | `modelo/` |
| 6. Resultados | Motor | Sorteia a população, calcula e escreve o relatório | `informe.html`, `informe.md`, `salida/` |
| 7. Calibração, opcional | Você e o motor | Corrige as premissas com contagens reais | `calibracion.toml` |

## Como a leitura é repartida

O inventário estima os tokens de cada arquivo e classifica o repositório. Disso depende quantos exploradores trabalham.

| Classe | Tokens estimados | Como é lido |
|---|---|---|
| Pequeno | Menos de 60.000 | O Claude Code lê inteiro, sem exploradores |
| Médio | De 60.000 a 600.000 | Um explorador por lote, em paralelo. Até oito lotes, e o que não cabe fica no índice |
| Grande | 600.000 ou mais | Só os lotes prioritários: rotas, formulários, estilos e esquema. Do resto fica o índice |

Para ver a classe do seu repositório sem começar uma execução:

```bash
statfish inventario .
```

```text
arquivos: 6 (6 legíveis) · linhas: 229 · bytes: 9.948 · tokens estimados: 2.846
classe: pequeno · modo: direto
por tipo (tokens): modelo 1.628; estilo 615; código 481; conteúdo 122
```

## A pasta da execução

Tudo fica em `statfish/<fecha>-<nombre>/`, dentro do seu repositório:

```text
statfish/2026-12-03-agendar/
├── contexto.toml         a pergunta, o commit e as tecnologias
├── descubrimientos/      o que se leu do código, com citações
├── recorrido.toml        o diário de bordo e os padrões revisados
├── modelo/               pessoas, regras, cadeia e hipóteses, em partes
├── anclas/               cópia dos números públicos usados
├── elicitacion/          as faixas que cada elicitador propôs
├── render/               capturas e medidas, se houve render
├── comprobacion/         quais atritos acontecem em um navegador, se houve verificação
├── lectura.md            o texto do relatório, com marcadores
├── hallazgos.toml        cada achado, com o seu estado
├── informe.html          o relatório, para ler
├── informe.md            o mesmo, em Markdown
├── salida/               resultados, planilhas, imagens e rascunhos
└── manifiesto.json       a impressão digital de cada entrada e cada saída
```

`informe.*`, `salida/` e `manifiesto.json` são escritos pelo motor: não os edite. Para mudar um resultado, mude o modelo ou `lectura.md` e rode de novo. Um modelo pequeno pode ir em um único arquivo, `modelo.toml`.

Você pode versionar a pasta ou ignorá-la. Se versionar, outra pessoa pode reproduzir a execução e comparar a seguinte. Antes, confira que as capturas não mostram nada que você não queira publicar.
