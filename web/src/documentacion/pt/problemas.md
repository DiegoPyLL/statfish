# Problemas frequentes

## O Claude Code não encontra `/statfish:simular`

O plugin é carregado ao abrir a sessão. Reinicie o Claude Code e confira que ele aparece ativo:

```bash
claude plugin list
```

Se você o instalou com `--scope project`, ele só existe nesse repositório.

## `statfish: Python 3.9.6 < 3.11`

O `python3` do seu sistema é anterior ao 3.11. Instale uma versão mais nova e confira que `python3 --version` a mostra no mesmo terminal onde você abre o Claude Code.

## `command not found: statfish`

O comando `statfish` só existe dentro do Claude Code, com o plugin ativo. Em outro terminal, chame o motor pelo caminho, como explica [Usar o motor sem o Claude Code](instalar.md#usar-el-motor-sin-claude-code).

## A execução não consegue gravar seus arquivos

A execução testa se consegue gravar antes de gastar, e de novo antes de escrever o modelo. Ela para se você negar a permissão para escrever em `statfish/`. Autorize a escrita nessa pasta e comece de novo. O Statfish não escreve em nenhuma outra.

Se você der a permissão ao abrir o Claude Code, escreva o caminho absoluto do seu repositório, com `//` na frente:

```bash
claude --allowedTools "Write(//caminho/do/seu-repo/statfish/**)"
```

Uma permissão relativa, como `Write(statfish/**)`, é resolvida a partir da pasta em que o Claude Code está naquele momento. Se ele muda de pasta, por exemplo para a da execução, a mesma permissão aponta para outro lugar e cada escrita é negada, inclusive a dos subagentes. O skill pede para trabalhar a partir da raiz do repositório, mas a permissão absoluta vale de qualquer pasta.

## `os ramos somam 0.5, não 1`

```text
  ✗ estado portada (p50): os ramos somam 0.5, não 1
```

Nesse estado de `modelo.toml` falta uma saída, ou duas probabilidades não são complementares. Escreva uma como `q` e a outra como `1 - q`, não como números arredondados.

## `não está copiada em anclas/`

O modelo usa um número público que a execução não guardou. Copie-o:

```bash
statfish anclas --corrida statfish/2026-12-03-agendar --copiar
```

## `há marcadores que não se resolvem`

```text
statfish: há marcadores que não se resolvem:
  ✗ «robustez.top1_perdida.R1»: «R1» não existe
```

O texto de `lectura.md` ou `hallazgos.toml` pede um número que já não existe. Acontece ao mudar o modelo ou ao calibrar: neste exemplo, `R1` deixou de ficar em primeiro em algum sorteio. Corrija ou apague essa frase e rode de novo.

## `parece um número escrito à mão`

É um aviso, não um erro. Os números de `lectura.md` vão como marcadores para que se atualizem sozinhos. Os formatos estão em [Relatório e marcadores](../../../plugins/statfish/referencias/informe.md).

## Uma citação sai `desplazada` ou `vencida`

O código mudou desde a execução. Uma citação deslocada traz a sua localização nova, e basta copiá-la:

```text
  ✗ app.js:3 [deslocada → app.js:12] o texto se deslocou — modelo.toml.reglas[R1].evidencia[0]
```

Uma vencida já não está no código. Verifique se o atrito foi corrigido antes de apagá-la.

## `a execução não tem manifiesto.json`

Só é possível reproduzir uma execução terminada. Complete-a com `statfish correr`, sem `--rapido`.

## `não encontro o Playwright`

O render precisa do Playwright e não o instala por conta própria. A mensagem traz o comando exato para o seu sistema. Você também pode seguir sem render: a execução termina do mesmo jeito. Veja [Render das telas](render.md#instalar-playwright).

## Um atrito sai `no_comprobable`

O verificador não conseguiu concluir nada, e o motivo diz por quê. O mais comum é que o fluxo normal não chegue porque envia um formulário que o roteiro não simula:

```text
R4: no_comprobable · o fluxo normal não chega: […]. Envia POST /api/solicitud e o roteiro não o simula
```

Adicione essa resposta em `simular`. Se o motivo é um seletor, corrija-o em `pasos`. Veja [Verificar atritos](../../../plugins/statfish/referencias/comprobacion.md).

## `a verificação diz que não acontece, mas tira usuários`

O navegador mostrou que o atrito não existe e o modelo continua a contá-lo. Retire esse ramo do modelo. Se você acha que o roteiro está errado, corrija-o e verifique de novo.

## Um elemento sai com 0% e na tela ele aparece

O seletor do roteiro aponta para outro elemento, ou algo o cobre nesse tamanho. Abra a imagem em `salida/visual/` e veja onde ficou o quadro. Se a medida estiver certa, você encontrou um atrito.

## O resultado muda entre duas execuções completas

O motor dá sempre o mesmo com o mesmo `modelo.toml`. Se você pedir `/statfish:simular` duas vezes, porém, o Claude Code volta a ler o código e pode montar um modelo um pouco diferente. Use `statfish comparar` para ver quanto mudou, e `statfish reproducir` para confirmar uma execução.

## O seu problema não está aqui

Abra uma [issue no GitHub](https://github.com/DiegoPyLL/statfish/issues) com o comando que você usou, a saída dele e a versão do plugin. Antes, retire o que não quiser publicar.
