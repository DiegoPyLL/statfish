# Skills e agentes

Os skills são os comandos que você escreve no Claude Code. Os agentes são lançados pelo próprio skill: você não precisa chamá-los.

## `/statfish:simular`

```claude
/statfish:simular "Quem não consegue agendar, em qual passo e por quê?"
```

A execução completa, da pergunta ao relatório. É o único skill que o Claude Code também pode usar por iniciativa própria, quando você pede para simular usuários ou estimar o que muda com uma correção.

## `/statfish:reproducir`

```claude
/statfish:reproducir statfish/2026-12-03-agendar
```

Recalcula uma execução, compara cada saída byte a byte e verifica se as citações continuam valendo no seu código atual. Sem argumento, usa a execução mais recente. Veja [Reproduzir e comparar](reproducir.md).

## `/statfish:calibrar`

```claude
/statfish:calibrar statfish/2026-12-03-agendar conteos.toml
```

Corrige as premissas com contagens reais, sem dados pessoais. Veja [Calibrar com dados reais](calibrar.md).

## `/statfish:patron`

```claude
/statfish:patron statfish/2026-12-03-agendar H-R1
```

Converte um achado confirmado em uma entrada do catálogo compartilhado, para que a próxima execução o procure em outros produtos. Precisa de um clone do repositório do plugin. Veja [Ampliar o Statfish](ampliar.md).

## Os agentes

Cada um trabalha com o seu próprio contexto, sem ver as respostas dos outros.

| Agente | Quantos | O que faz | O que pode usar |
|---|---|---|---|
| `statfish:explorador` | Um por lote de arquivos | Lê o seu lote, anota o que encontrou com `archivo:línea` e responde cada candidato a atrito | Ler e buscar arquivos, e guardar a sua resposta |
| `statfish:elicitador` | Cinco | Propõe a faixa de cada premissa que não tem fonte pública | Guardar a sua resposta. Não lê nada, assim não vê a dos outros |
| `statfish:revisor` | Três | Marca as pessoas que não fazem sentido. Conta o que pelo menos dois marcam | Ler a amostra e guardar a sua resposta |

Cada um guarda o seu próprio arquivo na execução, para que uma interrupção não perca o trabalho. Nenhum muda números nem escreve no seu código. O explorador e o revisor usam o Sonnet, que custa menos.
