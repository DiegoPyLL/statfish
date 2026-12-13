# Sua primeira execução

## Antes de começar

- Abra o Claude Code na raiz do repositório do seu produto.
- **Deixe as suas mudanças em um commit.** A evidência fica presa a um commit, e com mudanças soltas as citações podem deixar de bater.
- Pense em um único fluxo. Uma pergunta delimitada dá um modelo menor e um relatório mais claro.

## Faça a pergunta

```claude
/statfish:simular "Quem não consegue entrar em contato, em qual passo e por quê?"
```

Uma boa pergunta nomeia o que a pessoa tenta conseguir. Outras que funcionam:

- “Quem não termina o cadastro e em qual campo desiste?”
- “Quem abandona o pagamento pelo celular?”
- “Quem procura o plano anual e acaba no mensal?”

Você também pode pedir com as suas palavras. O Claude Code usa o skill quando você pede para simular usuários ou buscar os atritos de um fluxo.

O relatório sai no idioma da sua pergunta: espanhol, inglês, português, francês, alemão, chinês ou japonês. Com outro idioma, sai em inglês.

## O que ele vai perguntar

- **O país e o público,** se o código não deixar claro. Daí saem os números públicos usados, como a divisão entre celular e desktop.
- **Permissão para escrever** na pasta `statfish/` do seu repositório. É o único lugar onde ele escreve, e sem essa permissão a execução não avança. Se você der a permissão com `--allowedTools`, use o caminho absoluto, como explica [A execução não consegue gravar seus arquivos](problemas.md#la-corrida-no-puede-escribir-sus-archivos).
- **Se você quiser o render,** o endereço onde o seu produto roda e a sua autorização para instalar o Playwright se ele faltar. Você pode dizer que não: a execução segue, com premissas no lugar de medidas.

## Quanto demora e quanto custa

O gasto está em ler o código, não na quantidade de pessoas. O motor calcula a população na sua máquina sem gastar tokens: por padrão são 250.000 pessoas, e a execução de exemplo leva menos de meio minuto.

Esse número pode ser mudado. Peça outra quantidade ao simular, ou edite `poblacion` na seção `[corrida]` do modelo da execução e rode `statfish correr` de novo. Mais pessoas dão números mais estáveis e demoram mais. Os detalhes estão em [Formato do modelo](formato-modelo.md).

A análise de viabilidade do projeto estima cerca de US$ 2,8 com o Claude Sonnet 5.5 para um repositório médio, e cerca de US$ 5,6 com o Claude Opus 5.5. São estimativas, não medições, e um repositório maior custa mais.

## O que você recebe

Ao terminar, o Claude Code resume a resposta e deixa os caminhos dos arquivos. Comece por `informe.html`, que abre em qualquer navegador:

```text
statfish/2026-12-03-agendar/
├── informe.html          o relatório, para ler
├── informe.md            o mesmo, em Markdown
├── salida/perfiles.csv   um perfil por linha
├── salida/usuarios.csv   uma pessoa por linha
└── manifiesto.json       a impressão digital de cada arquivo
```

Continue em [Ler o relatório](leer-informe.md).
