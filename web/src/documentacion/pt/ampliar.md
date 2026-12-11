# Ampliar o Statfish e licença

## O catálogo de padrões

Um padrão é um atrito que já apareceu em um produto e que vale a pena procurar nos outros. Cada execução revisa os que se aplicam às suas tecnologias:

```bash
statfish patrones statfish/2026-12-03-agendar --buscar
```

O catálogo também guarda hipóteses descartadas, para não voltar a propô-las sem evidência nova.

| Padrão | O que procura |
|---|---|
| `P-ANTIBOT-SILENCIO-SIN-JS` | Um filtro contra bots que responde “enviado” sem enviar nada |
| `P-ESTADO-PERDIDO-ENTRE-PAGINAS` | Um botão que leva a um formulário de outra página e perde o que já foi escolhido |
| `P-MISMO-TEXTO-DOS-DESTINOS` | O mesmo texto de botão levando a lugares diferentes |
| `P-NOMBRE-SOLO-LETRAS` | Um campo de nome que rejeita hífen, ponto ou apóstrofo |
| `P-RESPUESTA-SIN-JS-SIN-ENLACE` | Uma resposta sem JavaScript que perde o que foi escrito |
| `P-TURNSTILE-SIN-ESPERA` | Um envio que não espera a verificação do Turnstile |
| `P-WEBMCP-SIN-ORIGIN-TRIAL` | Anotações WebMCP sem o token que as ativa |

Para somar um, confirme o achado na sua execução e use `/statfish:patron` com um clone do repositório. O skill escreve o arquivo, verifica e mostra a mudança. O commit e o pull request só são feitos se você confirmar.

## As âncoras

Uma âncora é um número público com a sua fonte, o seu período e a sua validade. Para ver as que o plugin traz:

```bash
statfish anclas --pais CL
```

Hoje o registro cobre o Chile. Em outro país o Statfish funciona igual: o Claude Code consulta a fonte e a guarda na execução, ou usa uma faixa se não houver uma. O formato está em [Fontes](../../../plugins/statfish/referencias/fuentes.md).

## Desenvolver o plugin

Clone o repositório e carregue o plugin sem instalá-lo. As mudanças se aplicam na sessão seguinte:

```bash
git clone https://github.com/DiegoPyLL/statfish
claude --plugin-dir ./statfish/plugins/statfish
```

| Pasta de `plugins/statfish/` | O que guarda |
|---|---|
| `skills/` e `agents/` | As instruções de cada skill e de cada agente |
| `motor/statfish/` | O motor, em Python sem dependências |
| `render/` | Os scripts do Playwright: o render e o verificador |
| `datos/` | As âncoras e o catálogo de padrões |
| `referencias/` | O método e os formatos. A referência desta página sai dali |

Para saber se uma mudança melhora o que o Statfish encontra, a pasta `banco/` do repositório traz um site com defeitos plantados, o seu gabarito e um pontuador.

Os erros e as ideias vão nas [issues do repositório](https://github.com/DiegoPyLL/statfish/issues).

## Licença

O Statfish é distribuído com [licença MIT](https://github.com/DiegoPyLL/statfish/blob/plugin-statfish/LICENSE). Você pode usá-lo, modificá-lo e redistribuí-lo, também em produtos comerciais, se mantiver o aviso de direitos autorais. As fotos, as fontes tipográficas e os skills de terceiros mantêm a sua.
