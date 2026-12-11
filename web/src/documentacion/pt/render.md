# Render das telas

O render é opcional. Ele abre o seu produto nos tamanhos de tela que cobrem a maioria e mede quais botões ficam visíveis, quais ficam cobertos e quais ficam abaixo da dobra. Sem ele, encontrar um botão fica como uma premissa com faixa.

Durante uma execução, quem o conduz é o Claude Code. Estes são os comandos, caso você queira fazer por conta própria.

## Instalar o Playwright

O Statfish procura o Playwright no repositório que você analisa, no seu próprio cache e junto ao plugin. Se não encontrar, ele para e mostra o comando exato para instalá-lo no cache, sem mexer no seu projeto. No macOS e no Linux é este (no Windows, o cache fica em `%LOCALAPPDATA%\statfish\render`):

```bash
npm install --prefix ~/.cache/statfish/render playwright
npx --prefix ~/.cache/statfish/render playwright install chromium
```

Se você já tem um Chromium, instale só o `playwright-core` e indique o navegador com `--navegador`.

## Escolher os tamanhos

```bash
statfish pantallas statfish/2026-12-03-agendar
```

```text
5 tamanhos cobrem 100,0 % da população (pedido: 90,0 %; breakpoints: 768)
    1366x768  escritorio, classe ≥768: 24,1 % dos usuários (o menor)
   1920x1080  escritorio, classe ≥768: 15,3 % dos usuários (massa)
     360x640  movil (toque), classe <768: 8,2 % dos usuários (o menor)
     360x800  movil (toque), classe <768: 51,5 % dos usuários (massa)
    768x1024  tablet (toque), classe ≥768: 0,8 % dos usuários (o menor)
```

Ele escreve `render/pantallas.json`, com os tamanhos, e `render/guion.json`, com o que é preciso abrir.

## Revisar o roteiro

Cada tela tem a sua rota, os passos para chegar a ela e os elementos que importam, cada um com o seu seletor:

```json
{
  "formato": 1,
  "pantallas": [
    {
      "id": "inicio",
      "ruta": "/index.html",
      "pasos": [],
      "elementos": {
        "cta_portada": "#cta-agendar-portada",
        "cta_premium": "#cta-premium"
      }
    }
  ]
}
```

Os passos servem para telas que não têm um endereço próprio, como um menu aberto. Podem ser `click`, `llenar`, `elegir`, `esperar` e `tecla`.

## Abrir e medir

Com o seu produto rodando no mesmo commit da execução:

```bash
node plugins/statfish/bin/statfish-render statfish/2026-12-03-agendar --url http://127.0.0.1:8000/
statfish visual statfish/2026-12-03-agendar
```

O primeiro caminho é o do plugin: em um clone do repositório, ou na pasta onde o Claude Code o instalou. Um site estático não precisa de servidor, porque `--url` também aceita uma pasta, como `file:///ruta/al/sitio/`.

Antes de medir, o render espera a página parar de mudar, por até 10 segundos. Se uma tela falhar, ele segue com as outras, e no final lista as que falharam e sai com código 1.

`statfish visual` resume a medida de cada elemento:

```text
inicio
  360x800 (movil): 7 elementos interativos à vista; a página mede 1529 px de altura
    cta_cabecera             encontra   0,0 %  (primeiro olhar 0,0 %)  · não aparece
    cta_portada              encontra  74,2 %  (primeiro olhar 30,2 %)
    cta_premium              encontra  34,1 %  (primeiro olhar 7,2 %)
```

- **Encontra** é a probabilidade de que alguém que procura esse elemento dê com ele.
- **Primeiro olhar** é a parte da atenção que ele leva ao chegar, entre tudo o que compete com ele.

## Olhar as imagens

Antes de usar um número, abra `salida/visual/<pantalla>/<ancho>x<alto>.png`. Ela mostra a captura com a atenção por cima e um quadro por elemento. Confira que cada quadro está onde deve. Se não bater, corrija o seletor no roteiro e repita.

## Medir uma correção visual

Para saber se uma mudança de estilo ajuda, adicione ao roteiro a mesma rota com outro `id` e o CSS da correção em `estilo`. O render aplica o CSS antes de medir, sem mexer no seu código:

```json
{
  "id": "inicio_r4",
  "ruta": "/index.html",
  "pasos": [],
  "estilo": ".boton.secundario { background: #1d2433; color: #fff; }",
  "elementos": { "cta_premium": "#cta-premium" }
}
```
