# Comandos do motor

O Claude Code usa estes comandos durante uma execução. Você também pode rodá-los, dentro do Claude Code ou pelo caminho do motor, como explica [Usar o motor sem o Claude Code](instalar.md#usar-el-motor-sin-claude-code).

Em todos, `<corrida>` é a pasta de uma execução, como `statfish/2026-12-03-agendar`. Saem com código 0 se tudo está bem e com 1 se há erros. Cada um mostra a sua ajuda com `--help`.

As mensagens saem no idioma da execução. As que não pertencem a uma, como a ajuda, saem no idioma do seu sistema. Para escolher outro, defina `STATFISH_IDIOMA`, por exemplo `STATFISH_IDIOMA=en`.

## `contexto`

Começa uma execução: detecta as tecnologias, cria a pasta com os seus modelos e mede o repositório.

```bash
statfish contexto . --slug agendar --pregunta "Quem não consegue agendar?" --pais CL
```

| Opção | O que faz |
|---|---|
| `--pregunta` | A pergunta da execução. É obrigatória |
| `--slug` | O nome curto da pasta: `statfish/<fecha>-<slug>` |
| `--corrida` | Outra pasta, no lugar da que `--slug` monta |
| `--pais` | O país dos números públicos. Por padrão, `CL` |
| `--publico` | Com quem o produto fala |
| `--idioma` | Em que idioma saem o relatório, os rascunhos de issue e as mensagens: `es`, `en`, `pt`, `fr`, `de`, `zh` ou `ja`. Por padrão, `es` |
| `--fecha` | A data da execução, `AAAA-MM-DD`. Por padrão, hoje |
| `--repo-relacionado` | Outro repositório que a execução pode ler e citar, como o do backend. Repete-se, uma vez por repositório. As suas citações levam o nome da pasta na frente, como `backend:migraciones/002.sql:14`, e o seu commit fica em `contexto.toml` |

## `inventario`

Mede o repositório e reparte a leitura em lotes, sem criar uma execução. Os testes são lidos por último: entram em um lote só se sobrar espaço, e se não ficam no índice. O resumo diz quantos tokens deles ficaram de fora.

```bash
statfish inventario .
```

| Opção | O que faz |
|---|---|
| `--corrida` | Guarda o inventário nessa execução |
| `--presupuesto` | Os tokens que cabem em um lote. Por padrão, 50.000 |
| `--max-lotes` | Quantos lotes no máximo. Por padrão, 8 |
| `--json` | Imprime o resumo em JSON, sem a lista de arquivos |

## `escritura`

Confirma que o Claude Code e o motor conseguem gravar na execução, antes de consumir tokens. O Claude Code deixa antes um arquivo de teste, `prueba-escritura.txt`, e este comando o verifica e o apaga. A execução repete isso antes de escrever o modelo.

```bash
statfish escritura <corrida>
```

## `candidatos`

Procura com regras fixas os lugares onde um fluxo pode falhar: erros capturados, respostas 4xx e 5xx, validações, esperas e scripts de terceiros. Cada explorador tem que responder os seus.

```bash
statfish candidatos <corrida> --flujo src/pages/Contacto.jsx
```

| Opção | O que faz |
|---|---|
| `--flujo` | Os arquivos ou pastas onde o fluxo começa. O motor segue os imports deles e deixa o resto de fora. Em Swift, Kotlin, Java, C# e Go, onde um import nomeia um módulo e não um arquivo, segue os tipos e funções que cada arquivo nomeia, até 3 passos. Também soma o que envolve a entrada, como o app e o router, até 3 imports para cima. O resumo diz quais linguagens seguiu e como |
| `--tope` | Quantos candidatos por lote, no máximo. Por padrão, 80. Os que não cabem são informados |
| `--repo` | O caminho do repositório, se ele mudou de lugar |

## `descubrimientos`

Junta o que cada explorador encontrou em `descubrimientos/*.toml`. O que não traz evidência fica de fora. Também lista os lotes que faltam e os candidatos sem resposta.

```bash
statfish descubrimientos <corrida>
```

## `patrones`

Lista os padrões do catálogo que se aplicam às suas tecnologias, com o que é preciso olhar em cada um.

```bash
statfish patrones <corrida> --buscar
```

| Opção | O que faz |
|---|---|
| `--buscar` | Procura as pistas de cada padrão no código |
| `--repo` | O caminho do repositório, se ele mudou de lugar |
| `--json` | Imprime a lista em JSON |

## `anclas`

Mostra os números públicos do registro e quais venceram.

```bash
statfish anclas --pais CL --corrida <corrida> --copiar
```

| Opção | O que faz |
|---|---|
| `--pais` | Só as desse país |
| `--corrida` | Mostra quais essa execução usa |
| `--copiar` | Copia para a execução as que ela usa e lhe faltam |
| `--hoy` | Verifica a validade em outra data, `AAAA-MM-DD` |
| `--estricto` | Sai com código 1 se houver alguma vencida |

## `evidencia`

Procura cada citação no código e diz se continua vigente, se se moveu ou se venceu. As de um repositório relacionado são procuradas nesse repositório. Também marca as citações que são só um comentário: um comentário diz o que alguém acreditou, não o que o código faz, e `validar` avisa o atrito que não tem outra evidência.

```bash
statfish evidencia <corrida>
```

| Opção | O que faz |
|---|---|
| `--repo` | O caminho do repositório, se ele mudou de lugar |

## `validar`

Revisa o modelo, em `modelo.toml` ou por partes em `modelo/`: o formato, que as probabilidades somem 1, as restrições, a coerência e as fontes.

```bash
statfish validar <corrida>
```

| Opção | O que faz |
|---|---|
| `--parcial` | Aceita um modelo pela metade: revisa o que está escrito e lista o que falta |

Um `✗` é um erro e é preciso corrigi-lo. Um `⚠` é um aviso. Cada candidato que um explorador respondeu como regra tem que estar citado por uma regra do modelo ou descartado em `recorrido.toml` com o seu motivo. Se houver [verificação](../../../plugins/statfish/referencias/comprobacion.md), um atrito que não aconteceu não pode tirar usuários.

## `elicitar`

Junta as respostas independentes dos elicitadores em uma única faixa por premissa, e avisa quando elas não coincidem.

```bash
statfish elicitar combinar <corrida> --toml
```

| Opção | O que faz |
|---|---|
| `--toml` | Imprime os blocos prontos para colar em `modelo.toml` |

## `revision`

Prepara a amostra de pessoas para os revisores e depois reúne as suas marcas.

```bash
statfish revision <corrida> muestra
statfish revision <corrida> consenso
```

| Opção | O que faz |
|---|---|
| `--raros` | Quantas pessoas pouco comuns entram na amostra. Por padrão, 10 |
| `--minimo` | Quantos revisores devem coincidir. Por padrão, a maioria |

## `pantallas`

Escolhe os tamanhos de tela que cobrem a população e prepara o roteiro do render.

```bash
statfish pantallas <corrida>
```

| Opção | O que faz |
|---|---|
| `--cobertura` | A parte da população que devem cobrir. Por padrão, 0.9 |
| `--n` | Quantas pessoas são sorteadas para medir a cobertura. Por padrão, 4.000 |
| `--breakpoints` | As larguras de corte, como `576,768,992`. Por padrão, as que encontrou no código |
| `--tactil` | Os dispositivos que se abrem como touch, como `movil,tablet` |

## `statfish-render`

Abre cada tela do roteiro com o Playwright, a captura e a mede. É um programa à parte, em Node.

```bash
node plugins/statfish/bin/statfish-render <corrida> --url http://127.0.0.1:8000/
```

| Opção | O que faz |
|---|---|
| `--url` | A raiz do seu produto: um servidor ou uma pasta `file://`. É obrigatória |
| `--repo` | O repositório onde procurar o Playwright primeiro |
| `--navegador` | O caminho de um Chromium já instalado |
| `--pantalla` | Só essa tela do roteiro |
| `--ventana` | Só esse tamanho, como `360x800` |

Sai com código 2 se não encontrar o Playwright.

## `statfish-comprobar`

Roda cada atrito em um navegador, com o fluxo normal e com a condição que o quebraria, e diz se ele acontece. É um programa à parte, em Node. O roteiro está em [Verificar atritos](../../../plugins/statfish/referencias/comprobacion.md).

```bash
node plugins/statfish/bin/statfish-comprobar <corrida> --url http://127.0.0.1:8000/
```

| Opção | O que faz |
|---|---|
| `--sitio` | Serve uma pasta estática, só na sua máquina |
| `--url` | Um servidor local que você já tem rodando. Vai um dos dois |
| `--regla` | Só essa regra. Pode se repetir |
| `--veces` | Quantas vezes cada fluxo roda. Por padrão, 3 |
| `--guion` | Outro roteiro, no lugar de `comprobacion/guion.json` |
| `--salida` | Outro arquivo, no lugar de `comprobacion/resultados.json` |
| `--repo` | O repositório onde procurar o Playwright primeiro |
| `--navegador` | O caminho de um Chromium já instalado |

Só aceita endereços locais e bloqueia os envios que o roteiro não simula. Sai com código 2 se não encontrar o Playwright.

## `visual`

Resume a probabilidade de encontrar cada elemento e escreve as imagens em `salida/visual/`.

```bash
statfish visual <corrida>
```

## `correr`

Sorteia a população, calcula os resultados e escreve o relatório, as planilhas e o manifesto.

```bash
statfish correr <corrida>
```

| Opção | O que faz |
|---|---|
| `--rapido` | Usa populações menores, para iterar. O manifesto deixa isso anotado |
| `--semilla` | Usa outra semente, sem mudar o modelo |
| `--repo` | O caminho do repositório, se ele mudou de lugar |

## `reproducir`

Recalcula uma execução e a compara byte a byte com a guardada. Veja [Reproduzir e comparar](reproducir.md).

```bash
statfish reproducir <corrida>
```

| Opção | O que faz |
|---|---|
| `--repo` | O caminho do repositório, se ele mudou de lugar |

## `comparar`

Mostra as diferenças entre duas execuções: métricas, perfis, regras e achados.

```bash
statfish comparar <corrida-a> <corrida-b>
```

| Opção | O que faz |
|---|---|
| `--json` | Imprime a comparação em JSON |

## `calibrar`

Corrige as premissas com contagens reais. Veja [Calibrar com dados reais](calibrar.md).

```bash
statfish calibrar <corrida> --conteos conteos.toml
```

| Opção | O que faz |
|---|---|
| `--conteos` | O arquivo com as contagens. É obrigatória |
