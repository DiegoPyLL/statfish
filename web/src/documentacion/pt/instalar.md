# Instalar, atualizar e remover

## Requisitos

| O quê | Para quê |
|---|---|
| Claude Code, com suporte a plugins | Ler o código e conduzir a execução |
| Python 3.11 ou mais recente | O motor. Não instala dependências |
| Node 18 ou mais recente, com Playwright | Só para o [render das telas](render.md), que é opcional |

Confira a sua versão do Python antes de começar:

```bash
python3 --version
```

## Instalar

No terminal, uma vez por pessoa:

```bash
claude plugin marketplace add DiegoPyLL/statfish
claude plugin install statfish@statfish
```

A partir do Claude Code 2.1.275 basta um comando, que adiciona o marketplace se ele faltar:

```bash
claude plugin install statfish --marketplace DiegoPyLL/statfish
```

Depois abra uma sessão nova do Claude Code no repositório que você quer analisar. Se já tinha uma aberta, reinicie para que ela carregue o plugin.

Por padrão ele fica instalado para você, em todos os seus projetos. Com `--scope project` ele fica ativo só no repositório atual.

## Conferir se deu certo

```bash
claude plugin details statfish
```

Deve mostrar quatro skills (`calibrar`, `patron`, `reproducir` e `simular`) e três agentes (`elicitador`, `explorador` e `revisor`).

## Atualizar

```bash
claude plugin marketplace update statfish
claude plugin update statfish@statfish
```

Reinicie o Claude Code para aplicar a versão nova. As suas execuções não mudam: cada uma guarda no seu manifesto a versão do motor com que foi calculada.

## Remover

```bash
claude plugin uninstall statfish@statfish
claude plugin marketplace remove statfish
```

As pastas `statfish/` dos seus repositórios continuam lá. São suas e você pode apagá-las quando quiser.

## Usar o motor sem o Claude Code

O motor é um programa em Python que roda sozinho. Serve para recalcular uma execução em outra máquina ou em integração contínua. Clone o repositório e chame o motor pelo caminho:

```bash
git clone https://github.com/DiegoPyLL/statfish
python3 statfish/plugins/statfish/bin/statfish --help
```

Dentro do Claude Code, com o plugin ativo, basta escrever `statfish`. No Windows, use `python` em vez de `python3`.
