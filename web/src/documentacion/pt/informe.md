# Relatório, leitura, achados e issues

`statfish correr` escreve `informe.md` em duas partes: as tabelas fixas, que o motor calcula, e a `lectura.md` do agente com os seus marcadores resolvidos. **Nenhum número é escrito à mão.** Se o modelo muda, roda-se de novo e o texto é regenerado; não se edita.

Também escreve `informe.html`, com os mesmos resultados e a mesma leitura, e, com `[personas]`, duas planilhas: `salida/perfiles.csv` e `salida/usuarios.csv`. Tudo entra no manifesto, então `reproducir` também compara isso byte a byte.

## Marcadores

`{{ruta|filtro}}` pega um valor de `salida/resultados.json`, ou de `contexto.toml` com o prefixo `contexto.`, e o formata no idioma da execução:

| Marcador | Resultado |
|---|---|
| `{{metricas.perdida_por_codigo\|pct}}` | `1,3%` |
| `{{metricas.perdida_por_codigo\|pct:2}}` | `1,27%` |
| `{{metricas.contacto_total\|pp:1}}` | `23,6` (pontos, “de cada 100”) |
| `{{reglas.R9.perdida\|mil}}` | `3,59` (“de cada 1.000”) |
| `{{robustez.n}}` | `200` |
| `{{morris.0.parametro\|texto}}` | `resuelve_nombre_claro` |
| `{{contexto.repo.commit_corto\|texto}}` | `76b713a` |
| `{{objetivos.categorias.logra.valor\|pct}}` | `58,8%` |
| `{{perfiles.P3.objetivos.logra.valor\|pct:0}}` | `41%` |
| `{{coherencia.0.muestra\|pct}}` | `3,2%` |
| `{{ ( hipotesis.todos.perdida_por_codigo - hipotesis.base.perdida_por_codigo ) / hipotesis.base.perdida_por_codigo \|pct:0}}` | `−67%` |

Estes são os filtros:

| Filtro | O que faz |
|---|---|
| `pct[:d]` | ×100 com `d` decimais (1 por padrão) e “%” |
| `pp[:d]` | ×100, sem “%” (2 por padrão) |
| `mil[:d]` | ×1.000 (2 por padrão) |
| `dec[:d]` | O número, com `d` decimais (2 por padrão) |
| `num[:c]` | `c` algarismos significativos (3 por padrão) |
| `entero` | Inteiro com separador de milhares |
| `texto` | O texto tal como está |

Sem filtro, um inteiro sai com `entero` e um decimal com `num`. Se a rota não existe, o marcador fica sem resolver e `correr` falha, com a lista dos marcadores ruins.

Uma expressão dentro de um marcador leva espaços ao redor de cada operador e parêntese: `+`, `-`, `*`, `/`, `(` e `)`. Os ids com sinais, como `R1+R2`, funcionam em uma rota sozinha, sem espaços.

## O que há em `resultados.json`

| Rota | O que é |
|---|---|
| `metricas.<id>` | Cada métrica em p50, sobre a população grande |
| `desenlaces.<id>` | Probabilidade de cada desfecho (por chegada) |
| `intervalos.<métrica>.p5\|p50\|p95` | Intervalo dos sorteios (F9); também `intervalos.masa_<perfil>` |
| `perfiles.<id>.masa`, `.masa_p5`, `.masa_p95`, `.n` | P(perfil) e o seu intervalo |
| `perfiles.<id>.metricas.<m>`, `.desenlaces.<d>` | Dentro do perfil |
| `perfiles.<id>.reglas.<regla>.perdida\|friccion` | Por usuário do perfil |
| `reglas.<id>.perdida`, `.friccion`, `.total`, `.por_desenlace.<d>` | Por chegada |
| `robustez.n`, `.top1_perdida.<regla>`, `.top3_perdida.<regla>`, `.top3_friccion.<regla>` | F11 |
| `morris.<i>.parametro`, `.rango`, `.<métrica>.mu_estrella\|sigma` | F10, ordenado por `ordenar_por` |
| `hipotesis.base\|<id>.<métrica>`, `.texto` | Cada cenário |
| `cobertura.pares\|arcos\|superficies.…` | Cobertos, universo e faltantes |
| `fidelidad.declaradas`, `.automatica` | F12 |
| `parametros.<id>.p50\|p10\|p90\|fuente\|texto` | As premissas usadas |
| `usuarios.total\|representativos\|cobertura` | Quantos usuários há com rastro |
| `tamanos.<etapa>` | Os tamanhos com que se rodou |

Com `[personas]` e `[cadena.cumple]` há também:

| Rota | O que é |
|---|---|
| `personas.dimensiones.<dimensión>`, `.extras`, `.depende` | Qual variável cumpre cada dimensão e de que cada uma depende |
| `objetivos.categorias.<cat>.valor\|p5\|p95` | `logra`, `otra_ruta`, `otro_objetivo` ou `omite`, sobre a população grande e com o intervalo dos sorteios |
| `objetivos.por_objetivo.<objetivo>.masa\|<cat>` | Quantos trazem esse objetivo e como terminam |
| `objetivos.textos.<cat>`, `objetivos.cumple.<desenlace>.objetivo\|ruta` | Os textos das categorias e a tabela `[cadena.cumple]` |
| `intervalos.objetivo_<cat>`, `intervalos.objetivo_<cat>_<perfil>` | `.p5\|p50\|p95` de cada categoria, no total e por perfil |
| `perfiles.<id>.texto`, `.objetivos.<cat>.valor\|p5\|p95` | Quem é e como se sai com o seu objetivo |
| `perfiles.<id>.ficha.ficha.combinacion.<dimensión>`, `.ficha.ficha.masa` | A ficha (moda sequencial) e a parte do perfil com essa combinação exata |
| `perfiles.<id>.ficha.comunes.<i>.combinacion\|masa`, `.ficha.marginales.<dimensión>.valor\|masa` | As cinco combinações mais comuns e a moda de cada dimensão |
| `coherencia.<i>.id\|texto\|maximo\|minimo\|muestra\|n\|dentro` | Cada limite (F18) sobre a população grande; `dentro` é `true` se ele se cumpre |
| `hipotesis.<id>.objetivos.<cat>` | As quatro categorias em cada cenário |

Com render (`render/<pantalla>/<ancho>x<alto>.json`):

| Rota | O que é |
|---|---|
| `visual.parametros.visual_retencion\|visual_izquierda\|visual_area\|visual_persistencia` | r, β, γ e ρ em p50 |
| `visual.ventanas.<i>.id\|ancho\|alto\|clase\|dispositivo` | Os tamanhos renderizados |
| `visual.pantallas.<pantalla>.<ventana>.<elemento>.encuentra\|cuota\|estado` | F16 em p50: P(encontra), o primeiro olhar e o estado (“não está”, “não aparece”, “tapado” ou vazio) |
| `visual.perfiles.<id>` | A janela da ficha de cada perfil |
| `visual.breakpoints` | Os cortes de largura que separam as classes |

Com `[contagio]`:

| Rota | O que é |
|---|---|
| `contagio.metricas.<métrica>.sin\|con\|diferencia` | A métrica sem contágio (rodada 0) e na última rodada, sobre a população grande |
| `contagio.metricas.<métrica>.con_p5_p95.0\|1`, `.diferencia_p5_p95.0\|1` | p5 e p95 dos sorteios dos parâmetros |
| `contagio.objetivos.sin\|con.<cat>` | As quatro categorias, sem e com contágio |
| `contagio.por_ronda.<t>.previa.ninguna\|favorable\|adversa` | Com que opinião chega a coorte t; `.metricas.<m>` e `.opinion.<o>`, com qual sai |
| `contagio.afecta.p\|favorable\|adversa` | F19 por chegada: P(afeta alguém) e quantos convence de cada opinião; `.perfiles.<id>.…`, por perfil |
| `contagio.reglas.<regla>.adversa` | Quantos cada atrito coloca contra o produto, por chegada (F8 aplicado à opinião) |
| `contagio.robustez.top1\|top3.<regla>` | F11 sobre essa ordem |
| `contagio.hipotesis.<id>.con\|sin.<métrica>` | Cada correção, com contágio |
| `contagio.morris.<i>.parametro`, `.<métrica>.mu_estrella` | Morris das premissas do contágio |
| `contagio.comprobacion.max_z\|dentro` | A comparação de F20 com a simulação de agentes |

Uma janela vai tal como está na rota: `{{visual.pantallas.inicio.360x800.cta_portada.encuentra|pct:0}}`.

## `lectura.md`

Vai no relatório, abaixo do cabeçalho:

- **Primeiro o principal:** o nível com o seu intervalo, os atritos que explicam a perda, a perda silenciosa se houver e a ordem robusta.
- **Depois o que muda se for corrigido** (hipóteses) e qual premissa convém medir (Morris).
- **Separe o que o código explica do que depende dos priors de intenção.** Sem dados, o nível total não é uma previsão.
- **Os números, como marcadores.** `validar` avisa se encontra porcentagens ou decimais escritos à mão.
- **Com pessoas**, diga que parte alcança o seu objetivo, qual perfil fica pior e por quê. Com render, cite a P(encontra) do elemento que explica a diferença entre tamanhos.

Em `informe.html`, `lectura.md` e os achados são convertidos com um Markdown pequeno: títulos, parágrafos, listas, citações, tabelas, **negrito**, *itálico*, `código` e links. Um link só pode ir para `http(s)://`, para uma âncora `#…` ou para uma rota relativa; qualquer outro esquema vira `#`.

## `hallazgos.toml`

```toml
[[hallazgos]]
id = "H-R9"
regla = "R9"
patron = "P-MISMO-TEXTO-DOS-DESTINOS"
titulo = "“Cuéntanos tu proyecto” leva ao brief em um lugar e ao formulário em outro"
clase = "falla"                  # falla | confuso | funcion_que_falta | no_es_falla
estado = "nuevo"                 # nuevo | confirmado | issue #77 | resuelto | descartado
perfiles = ["S2"]
commit = "76b713a"
evidencia = [{ cita = "src/data/paginas-de-servicio.js:66", extracto = "proyecto: '/brief-web'," }]
resumen = "A maior perda em {{robustez.top1_perdida.R9|pct}} dos sorteios."
cuerpo = '''
## O que acontece
…com marcadores…
'''
```

- `resumen` vai na tabela de achados do relatório.
- Se o achado tem `cuerpo`, `correr` escreve `salida/issues/<id>.md` com o título e o corpo resolvidos. A issue é criada com esse arquivo, por exemplo `gh issue create --body-file`, **só com a confirmação de quem roda a ferramenta**.
- **Todo rascunho sai com etiquetas** (labels), e a issue é sempre criada com elas, um `--label` por etiqueta. `correr` as anota em `salida/issues/issues.json`, com o título e o arquivo de cada rascunho. A primeira é sempre `statfish`, seja o achado de UX, de dados ou do que for: diz de onde ele veio. Depois vêm as que dizem o que ele é: as de `etiquetas = [...]` se o achado as tiver, ou as da sua classe: `falla` → `bug`, `confuso` → `ux`, `funcion_que_falta` → `enhancement`. Um rascunho que não diz o que é é um erro de `validar`.
- `clase` é opcional e diz o que é o achado: uma falha, algo confuso, uma função que falta ou algo que não é uma falha. O último fica no relatório, mas não deixa rascunho.
- Com [verificação](comprobacion.md), o rascunho termina com a classe, “Como reproduzir”, o que deveria acontecer, o que acontece e “Pronto quando”. O motor os escreve a partir do roteiro: não os repita em `cuerpo`.
- Ao reproduzir em um commit novo, um achado com evidência vencida fica marcado como “possível correção, verificar”.

## As planilhas

Só são escritas com `[personas]`. São UTF-8, com vírgula como separador, ponto decimal e fim de linha `\n`. As probabilidades vão como proporção, de 0 a 1, com 6 algarismos significativos. As colunas das dimensões levam o nome da dimensão (`nivel_socioeconomico`), não o da variável (`nse`): assim dois produtos dão planilhas com o mesmo esquema.

**`salida/perfiles.csv`**, um perfil por linha:

| Colunas | O que são |
|---|---|
| `id`, `nombre`, `texto` | O perfil |
| `masa`, `masa_p5`, `masa_p95`, `n` | P(perfil), o seu intervalo e quantos usuários da população grande caem nele |
| `ficha_masa`, `combinaciones_distintas` | A parte do perfil com a combinação exata da ficha, e quantas combinações diferentes há |
| `<dimensión>`, `<dimensión>_masa` | O valor da ficha em cada dimensão e a parte do perfil que o tem |
| `metrica_<id>` | Cada métrica dentro do perfil |
| `objetivo_<cat>`, `objetivo_<cat>_p5`, `objetivo_<cat>_p95` | As quatro categorias, com o seu intervalo |
| `regla_principal`, `regla_principal_perdida`, `regla_principal_friccion` | A regra que mais pesa no perfil |

**`salida/usuarios.csv`**, um usuário com rastro por linha:

| Colunas | O que são |
|---|---|
| `id`, `tipo`, `peso`, `perfil`, `nombre` | `tipo` é `representativo` ou `cobertura`; `peso` é p/q e só os de cobertura o têm, que são raros de propósito |
| `<dimensión>`, extras, `ancho`, `alto` | Os seus atributos |
| `ventana` | Só com render: o tamanho com que se medem os seus `v.` |
| `afecta`, `convence_favor`, `convence_contra` | Só com `[contagio]`: F19 e quantos convence de cada opinião |
| `objetivo_<cat>`, `metrica_<id>` | O esperado para esse usuário: probabilidades exatas |
| `desenlace`, `categoria` | O que aconteceu no seu rastro sorteado |
| `coherencia` | `ok`, ou os ids dos limites em cujo conjunto improvável ele cai (separados por `;`) |

## `informe.html`

Um único arquivo, sem recursos externos: o CSS e um JS mínimo vão dentro. É aberto a partir da pasta da execução, porque as capturas são ligadas por rota relativa (`render/<pantalla>/<ventana>.png`); se faltar uma, o mapa de calor aparece igual sobre um fundo liso.

As suas seções, em ordem: números-chave, leitura, objetivos (barras empilhadas a 100% por perfil, com o seu intervalo), perfis com a sua ficha, “Para onde se olha” (a tabela de P(encontra) e, por tela e janela, a captura com o mapa de calor de F16, um quadro focável por cada elemento do roteiro e o link para a sua imagem), achados, opinião e contágio (se houver `[contagio]`), regras, hipóteses, sensibilidade, coerência, usuários sintéticos (os de cobertura vão marcados como raros de propósito), o que foi lido do código, e cobertura e evidência. Cada gráfico tem a sua tabela equivalente e um tooltip que abre com o ponteiro ou o teclado.

Com `[personas]`, “Coerência das pessoas” (em `informe.md` e em `informe.html`) começa dizendo se houve revisão de coerência (etapa 3b): quantos juízes, quantas marcas ficaram com consenso e o que se decidiu com cada uma. Se faltar `descubrimientos/revision/consenso.json`, diz que a execução ficou “sem revisão de coerência”.

## As imagens de F16

Com render, `statfish correr` e `statfish visual` deixam uma imagem por tela e tamanho em `salida/visual/<pantalla>/<ancho>x<alto>.png`, para olhar o campo e julgar se a medida faz sentido:

- **Em cima**, a tela, a janela, os quatro parâmetros em p50 e a legenda. Uma variante mostra o seu CSS.
- **No meio**, a captura da página completa. Por cima vai o primeiro olhar de cada elemento interativo, em células de 16 px com opacidade ∝ √(célula / máximo), o mesmo laranja de `informe.html`. Uma linha pontilhada marca cada tela de rolagem, com a parte da atenção que resta (r^k). Cada elemento do roteiro leva um quadro, um por linha se o link se partir, e um rótulo com P(encontra) e, entre parênteses, o primeiro olhar.
- **Embaixo**, os elementos do roteiro que não competem (não estão, não aparecem ou algo os cobre) e um aviso se a captura faltar ou não puder ser lida. Sem captura, a página é um esquema com a caixa de cada elemento.

Os PNG são escritos pelo motor, sem dependências. Os bytes comprimidos dependem da versão do zlib; os pixels não. Por isso o manifesto guarda de cada imagem o sha256 dos seus pixels sem comprimir, e `reproducir` compara isso.

## `relatos.toml`

```toml
[[relatos]]
id = "U13"
huella = "1f0c…"                 # a de salida/usuarios.json
texto = "Dono de uma cafeteria e cliente da Volutus. Navega com o JavaScript desligado…"
```

O relato é escrito com os atributos já fixados. Se o usuário muda porque o modelo mudou, o relatório o marca como desatualizado.
