# Statfish (plugin do Claude Code)

[Español](README.md) · [English](README.en.md) · **Português** · [Français](README.fr.md) · [Deutsch](README.de.md) · [简体中文](README.zh.md) · [日本語](README.ja.md)

O Statfish simula os usuários de um produto **a partir do seu código**. Responde quem não consegue fazer o quê, em qual passo e por quê, e o que muda se for corrigido.

O trabalho se divide em dois:

- **O agente** reparte a leitura do repositório entre exploradores, junta o que foi descoberto com evidência `archivo:línea`, monta as pessoas e verbaliza priors com faixa.
- **O motor** (`statfish`, Python sem dependências) monta uma rede de pessoas e uma cadeia de uso, cria usuários com cobertura por pares e calcula os desfechos exatos, a incerteza, a sensibilidade e as hipóteses. Também diz, por perfil, quem alcança o seu objetivo, quem chega por outro caminho, quem termina em outro objetivo e quem não consegue nada. Com `[contagio]`, soma o boca a boca: cada pessoa pode contar como foi para quem chega depois.
- **O render** (opcional) abre cada tela com o Playwright nos tamanhos que cobrem a maioria e mede onde fica cada elemento. Com isso o motor calcula a probabilidade de encontrá-lo e um mapa de calor.

Nenhum número do relatório é escrito à mão, e a mesma semente dá os mesmos bytes.

## Requisitos

- Claude Code com suporte a plugins.
- Python 3.11 ou mais recente (usa `tomllib`). O motor não usa a rede.
- Para o render, que é opcional: Node 18 ou mais recente e Playwright (`playwright` ou `playwright-core`). Ele é procurado no repositório analisado e no cache do Statfish. O skill pede confirmação antes de instalá-lo e antes de subir um servidor.

## Uso

```text
/statfish:simular "Quem não consegue entrar em contato, em qual passo e por quê?"
```

O skill percorre as etapas 0 a 7 (inventário, exploração, descobertas, pessoas, coerência, render, cadeia e objetivos, resultados e calibração) e deixa tudo em `<repo>/statfish/<fecha>-<slug>/`: descobertas, modelo, render, evidência, usuários, rastros, `informe.md`, `informe.html`, `salida/perfiles.csv`, `salida/usuarios.csv` e `manifiesto.json`.

O relatório, os rascunhos de issue e as mensagens saem no idioma da pergunta: espanhol, inglês, português, francês, alemão, chinês ou japonês. As instruções dos skills e dos agentes, os comandos e as chaves dos TOML continuam em espanhol, porque são o contrato.

| Skill | Para quê |
|---|---|
| `/statfish:simular` | A execução completa; o Claude também o usa sozinho quando corresponde |
| `/statfish:reproducir` | Recalcula e compara byte a byte; verifica a evidência contra o commit atual |
| `/statfish:calibrar` | Atualiza os priors com contagens reais, sem dados pessoais |
| `/statfish:patron` | Promove um achado confirmado ao catálogo compartilhado |

Os agentes trabalham com contexto limpo e o skill os lança em paralelo:

| Agente | Para quê |
|---|---|
| `statfish:explorador` | Lê um lote do inventário e devolve o descoberto em JSON, com evidência; um por lote |
| `statfish:elicitador` | Verbaliza priors com faixa; K = 5 vezes |
| `statfish:revisor` | Marca as pessoas que não fazem sentido, como impossíveis ou improváveis; três juízes, conta o que pelo menos dois marcam |

## O motor

`statfish` fica no PATH enquanto o plugin está ativo. Também roda sem o Claude Code:

```bash
bin/statfish validar <corrida>
bin/statfish correr <corrida> [--rapido]
bin/statfish reproducir <corrida>
```

| Comando | O que faz |
|---|---|
| `contexto` | Detecta o stack, cria a execução e mede o repositório |
| `inventario` | Mede o repositório (linhas, bytes, tokens) e reparte a leitura em lotes |
| `descubrimientos` | Junta os lotes dos exploradores em `descubrimientos/*.toml` |
| `revision muestra`, `revision consenso` | A amostra de pessoas para os revisores e o consenso das suas marcas |
| `pantallas` | Escolhe os tamanhos a renderizar e escreve o roteiro do render |
| `visual` | Revisa o render e resume a probabilidade de encontrar cada elemento (F16) |
| `patrones` | Checklist do catálogo para esse contexto |
| `anclas` | Registro de números públicos e a sua validade |
| `evidencia` | Verifica cada citação contra o commit |
| `validar` | Esquema, somas, restrições e ramos |
| `elicitar combinar` | Junta as K elicitações (mistura e divergência de Jensen-Shannon) |
| `correr` | Usuários, rastros, resultados, relatórios, planilhas e manifesto |
| `reproducir` | Recalcula e compara byte a byte |
| `comparar` | Diferenças entre duas execuções |
| `calibrar` | Atualização conjugada com contagens |

O render vai à parte, porque precisa do Node e do Playwright:

```bash
bin/statfish-render <corrida> --url <raiz do produto> [--repo <repo>] [--navegador <caminho do chromium>]
```

`--url` pode ser um servidor local, um preview ou a pasta de um site estático (`file://`). Deixa `render/<pantalla>/<ancho>x<alto>.png` e `.json`. O motor só lê esses JSON, então `reproducir` continua sem rede e sem Node. Depois, `statfish visual` e `statfish correr` deixam cada campo como imagem em `salida/visual/<pantalla>/<ancho>x<alto>.png`: a captura com a atenção por cima e P(encontra) de cada elemento.

## O que há aqui

| Pasta | O que guarda |
|---|---|
| `skills/` | Os quatro skills |
| `agents/` | Os agentes `explorador`, `elicitador` e `revisor` |
| `bin/` | Os lançadores do motor (`statfish`), do render (`statfish-render`) e do verificador (`statfish-comprobar`) |
| `motor/statfish/` | O motor |
| `render/` | Os scripts do Playwright que `statfish-render` e `statfish-comprobar` usam |
| `referencias/` | Método, fórmulas F1 a F20, formato do modelo, expressões, verificação, fontes e relatório |
| `datos/anclas/` | Registro de âncoras |
| `datos/patrones/` | Catálogo de descobertas que cresce com cada projeto |
| `datos/idiomas/` | As traduções do que o motor escreve para as pessoas, uma por idioma |
| `plantillas/` | O que `statfish contexto` copia |
| `evals/` | Casos de `claude plugin eval` |

No repositório também está `banco/`: um site fictício com defeitos plantados para medir o Statfish, e uma execução completa sobre ele, que é o caso de regressão.
