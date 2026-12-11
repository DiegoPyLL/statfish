<h1><img src="web/public/og-pt.png" alt="Statfish"></h1>

[Español](README.md) · [English](README.en.md) · **Português** · [Français](README.fr.md) · [Deutsch](README.de.md) · [简体中文](README.zh.md) · [日本語](README.ja.md)

A alternativa de um único agente ao MiroFish. Um agente percorre o código de um produto com evidência `archivo:línea`, e um motor determinístico monta com isso duas peças: P(perfil), uma rede bayesiana, e P(fluxo | perfil), uma cadeia de Markov de uso. Depois cria usuários e os faz percorrer o produto.

Responde “quem não consegue fazer o quê, em qual passo e por quê, e o que muda se eu mudar o código?” com números reproduzíveis, apresentados como prior com intervalo e nunca como previsão.

## Instalação

Uma vez por pessoa:

```bash
claude plugin marketplace add DiegoPyLL/statfish
claude plugin install statfish@statfish
```

Precisa do Python 3.11 ou mais recente.

## Uso

Em qualquer repositório:

```text
/statfish:simular "Quem não consegue entrar em contato, em qual passo e por quê?"
```

Para recalcular uma execução sem o Claude Code nem nenhum LLM:

```bash
plugins/statfish/bin/statfish reproducir <repo>/statfish/<corrida>
```

O relatório sai no idioma da pergunta: espanhol, inglês, português, francês, alemão, chinês ou japonês. O site e a sua documentação estão nesses mesmos sete idiomas.

O plugin, os seus skills e os seus comandos estão descritos em [plugins/statfish/README.pt.md](plugins/statfish/README.pt.md).

## Estrutura

Monorepo com duas peças que não compartilham código: o plugin, em Python e sem dependências, e o seu site, em React e Vite. A documentação do site publica as referências de `plugins/statfish/referencias/`. O marketplace fica na raiz porque `claude plugin marketplace add DiegoPyLL/statfish` o procura ali.

| Caminho | O que é |
|---|---|
| `.claude-plugin/marketplace.json` | Este repositório é o marketplace |
| `plugins/statfish/` | O plugin: skills, agente, motor, referências, dados, modelos e evals. É a única coisa que se instala |
| `tests/` | Testes do plugin, `python3 -m unittest` (não viajam com o plugin) |
| `banco/` | Um site com defeitos plantados para medir o Statfish, e o caso de regressão. Veja [banco/README.md](banco/README.md), em espanhol |
| `web/` | A landing e a documentação: React 19 e Vite, pré-renderizadas em HTML estático. As suas regras estão em [web/CLAUDE.md](web/CLAUDE.md), em espanhol |
| `docs/` | Compartilhado, em espanhol: [viabilidade](docs/viabilidad.md), [plano da ferramenta](docs/plan-herramienta.md) e o [guia de marca](docs/marca/identidad.html), com a foto original do Óscar |

## Desenvolvimento

### Plugin

```bash
claude --plugin-dir ./plugins/statfish            # testar o plugin sem instalá-lo
claude plugin validate ./ --strict                # marketplace
claude plugin validate ./plugins/statfish --strict
cd tests && python3 -m unittest                   # uns 10 s; com o Playwright no cache do Statfish, soma o navegador
STATFISH_LENTO=1 python3 -m unittest              # verifica também os dois sites da bancada no Chromium (2 min)
plugins/statfish/bin/statfish reproducir banco/corrida
claude plugin eval ./plugins/statfish --scaffold --allow-tools Bash --runs 1 --no-publish
```

`banco/corrida` é o caso de regressão: se os seus bytes mudam, mudou uma fórmula. Para medir se uma mudança melhora o que o Statfish encontra, veja [banco/README.md](banco/README.md).

### Web

```bash
git submodule update --init   # os skills de design da web (impeccable, emil), uma vez por clone
cd web
pnpm install
pnpm dev                      # servidor de desenvolvimento
pnpm test                     # testes, com 100% de cobertura
pnpm build                    # HTML pré-renderizado em web/dist/
```

A web é publicada a partir de `web/dist/`: na hospedagem, o diretório raiz do projeto é `web`. Para trabalhar o design com os skills, abra o Claude Code em `web/` (ou use `/cd web`), que é onde eles são carregados.

## Licença

O código e a documentação vão com licença [MIT](LICENSE). Ela não cobre o que é de terceiros, que mantém a sua:

| O quê | Licença |
|---|---|
| Fotos do Óscar (`web/public/oscar-*`, `favicon.svg`, `og-*.png`, `docs/marca/oscar-pexels-15431850.jpg`) | [Licença do Pexels](https://www.pexels.com/license/), foto de Daniel Franco |
| Foto do oscar do rodapé (`web/public/astronotus-pie-*`) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), de Jón Helgi Jónsson no Wikimedia Commons |
