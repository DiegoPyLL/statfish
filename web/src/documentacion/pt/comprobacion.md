# Verificar que o atrito acontece

`statfish evidencia` confirma que o código citado está no arquivo. `statfish-comprobar` vai um passo além: abre o produto em um navegador, faz o que um usuário faria e vê se o atrito acontece. Não usa um LLM: segue um roteiro fixo.

Para cada regra ele roda dois fluxos, três vezes cada um, sempre em uma sessão nova:

- **o fluxo normal**, que deveria chegar;
- **o mesmo fluxo com a condição** que o quebraria: um nome com apóstrofo, um script bloqueado, um erro 500.

| Fluxo normal | Com a condição | Resultado | O que se pode dizer |
|---|---|---|---|
| Chega sempre | Nunca chega | `comprobada` | O atrito acontece |
| Chega sempre | Chega sempre | `no_ocurre` | A hipótese era falsa |
| Nunca chega | — | `no_comprobable` | Nada: o roteiro não serve ou falta simular algo |
| Qualquer mistura | Qualquer mistura | `inestable` | Às vezes acontece. Não é um fato |

Confirma que o mecanismo existe, **não com que frequência**. A probabilidade de cada regra continua saindo de uma âncora ou de um prior.

## O roteiro

`comprobacion/guion.json` traz uma entrada por regra:

```json
{
 "formato": 1,
 "reglas": {
  "R1": {
   "ruta": "/contacto.html",
   "simular": [{ "metodo": "POST", "url": "/api/solicitud", "estado": 201, "cuerpo": { "ok": true } }],
   "pasos": [
    { "accion": "llenar", "selector": "#nombre", "valor": "Ana Soto" },
    { "accion": "click", "selector": "#enviar" }
   ],
   "exito": { "ver": "#recibida" },
   "condicion": { "tipo": "entrada", "valores": { "#nombre": "Ana O'Ryan" } }
  },
  "R10": { "no_comprobable": "é o contraste de um botão: quem mede é o render" }
 }
}
```

| Chave | O que é |
|---|---|
| `ruta` | Onde o fluxo começa, a partir da raiz do produto |
| `pasos` | O que o usuário faz: `click`, `llenar`, `elegir` (em uma lista), `tecla` e `esperar`. Se o elemento não está visível ou está desativado, o passo falha, como aconteceria com uma pessoa |
| `exito` | O que o usuário vê se chegou (veja abaixo) |
| `condicion` | O que muda no segundo fluxo |
| `simular` | As respostas dos envios e dos serviços de terceiros: `url`, `metodo`, `estado`, `cuerpo` e `tipo_contenido` |
| `ventana`, `tactil` | O tamanho, `"1366x768"` se não for indicado, e se é touch |
| `plazo_ms`, `plazo_paso_ms` | Quanto espera o resultado (4000) e cada passo (3000) |
| `no_comprobable` | O motivo, se a regra não pode ser verificada com um fluxo. Substitui todo o resto |

`exito` e `salida` se escrevem igual: `ver` (um seletor visível), `texto` (sozinho, ou dentro de `ver`), `ruta` (a página em que terminou) e `abre` (um endereço que se tentou abrir, como `https://wa.me/*`). Se forem vários, todos são exigidos.

Em uma `url`, `/api/*` é uma rota do produto e `https://otro.example/*` é um endereço completo.

## As condições

| `tipo` | O que faz | Chaves |
|---|---|---|
| `entrada` | Muda o que o usuário escreve | `valores`: `{ selector: texto }` |
| `sin_js` | Desliga o JavaScript | — |
| `bloqueado` | Corta o carregamento de um recurso, como um bloqueador | `url` |
| `respuesta` | Muda a resposta de uma requisição | `url`, `estado`, `cuerpo` |
| `lenta` | Atrasa a resposta de uma requisição | `url`, `ms` |
| `api_ausente` | Tira uma API do navegador | `api`, como `localStorage` ou `navigator.clipboard` |
| `ventana` | Usa outro tamanho de tela | `ventana`, `tactil` |
| `camino` | Chega ao mesmo por outro lado | `ruta`, `pasos` |

**`salida`.** Com um erro 500 o envio não pode terminar bem, esteja bem ou mal resolvido. O que distingue um produto que lida com isso é o que ele mostra. Por isso a condição pode levar `salida`: o aviso ou a outra via que o usuário deveria ver. Se aparecer, esse fluxo conta como se tivesse chegado.

```json
"condicion": { "tipo": "respuesta", "url": "/api/solicitud", "estado": 500,
               "salida": { "ver": "#aviso", "texto": "WhatsApp" } }
```

Com um `estado` de erro, `salida` é obrigatória. E tem que ser algo que só apareça com a condição: se já é visível no fluxo normal, a regra fica `no_comprobable`.

## Nada sai da máquina

- Só aceita `localhost`, `file://` ou uma pasta que ele mesmo serve em `127.0.0.1` (`--sitio`). Qualquer outro endereço é rejeitado antes de abrir o navegador.
- Bloqueia **todo envio** (`POST`, `PUT`, …) que o roteiro não simule, também para `localhost`: um servidor local pode mandar e-mails ou escrever em uma base real. A regra fica `no_comprobable` e o motivo diz o que falta simular.
- Bloqueia as requisições a outros sites, e o Chromium roda sem resolver outros nomes. Um redirecionamento também não sai.
- Os `GET` ao seu servidor local passam, sim. Se algum tiver efeitos, simule-o.

## O que o motor faz com isso

`comprobacion/resultados.json` guarda, por regra, o estado, quantas vezes cada fluxo chegou e o que o usuário viu ao falhar. Não traz horários nem durações. Com ele:

- **`validar` rejeita** uma regra `no_ocurre` que ainda faça perder usuários. Também avisa os atritos sem verificar, os instáveis e um roteiro que mudou depois da verificação.
- **O relatório** soma a coluna “Acontece?” à tabela de regras.
- **Cada rascunho de issue** termina com “Como reproduzir” e “Pronto quando”, escritos a partir do roteiro.

A pasta é opcional. Sem ela, o relatório e os rascunhos ficam como sempre.
