# Reproduzir e comparar

## Reproduzir uma execução

```bash
statfish reproducir statfish/2026-12-03-agendar
```

Recalcula tudo em uma pasta temporária, com a mesma semente, e compara cada saída com a guardada. Não usa a rede nem um modelo de linguagem. Termina com uma destas respostas:

| Resposta | O que significa |
|---|---|
| `reproduzível: os mesmos bytes` | As saídas são idênticas |
| `reproduzível: os mesmos bytes (nas imagens, os mesmos pixels)` | O mesmo, com render. De um PNG se comparam os pixels, porque a sua compressão depende do sistema |
| `NÃO reproduzível: há saídas diferentes` | Algo mudou. A lista acima diz qual arquivo |

Se não for reproduzível, veja primeiro se a saída nomeia entradas que mudaram. Se você editou `modelo.toml`, as saídas antigas já não correspondem e basta `statfish correr`. Se nenhuma entrada mudou, compare as versões do motor que a primeira linha mostra.

O comando sai com código 1 quando há diferenças, então serve em integração contínua.

## Revisar a evidência depois de mudar o código

O mesmo comando volta a procurar cada citação no seu commit atual:

| Estado | O que significa | O que fazer |
|---|---|---|
| `vigente` | O trecho continua nessa linha | Nada |
| `desplazada` | O trecho se moveu | Usar a citação nova que ele sugere |
| `vencida` | O trecho já não está lá | Revisar: talvez alguém tenha corrigido o atrito |

As citações de um repositório relacionado são procuradas nesse repositório. Uma citação vigente cujo trecho é só um comentário sai marcada à parte: o código não a contradiz, mas também não a prova.

Se a evidência de um achado vence, o motor avisa. Com `/statfish:reproducir`, o Claude Code também lê o código atual e diz se o atrito continua. O achado passa a `resuelto` só se você confirmar.

## Comparar duas execuções

Serve para ver o que mudou depois de uma correção, ou entre duas versões do seu produto:

```bash
statfish comparar statfish/2026-12-03-agendar statfish/2026-12-03-agendar-semilla-7
```

```text
| Métrica | 2026-12-03-agendar | 2026-12-03-agendar-semilla-7 | Diferença (pp) |
|---|---|---|---|
| perdida | 21,48 % | 21,61 % | 0,13 |
| solicitudes | 50,46 % | 50,33 % | −0,14 |
| whatsapp | 12,82 % | 12,88 % | 0,06 |

JSD dos desfechos: 0,0000 · dos perfis: 0,0000 (limiar 0,05)
Três atritos principais: R4, R3, R1 → R4, R3, R1
```

As colunas levam o nome de cada pasta. Neste exemplo o modelo é o mesmo e só muda a semente: as diferenças são ruído do sorteio. Uma mudança real as supera com clareza, ou mexe na ordem dos atritos.

## Mudar a semente

```bash
statfish correr statfish/2026-12-03-agendar --semilla 7
```

Sobrescreve as saídas dessa execução. Para guardar as duas, copie a pasta antes.
