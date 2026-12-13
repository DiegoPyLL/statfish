# Formato de `modelo.toml`

Um arquivo por execução. `statfish validar` o lê e `statfish correr` o calcula. As expressões e os modelos de texto seguem [expresiones.md](expresiones.md). `statfish contexto` deixa na execução um modelo que já valida, para partir dali.

**A ordem importa.** A ordem dos parâmetros e das distribuições fixa a ordem dos sorteios da incerteza. A das variáveis é a ordem de avaliação da rede: cada variável só pode usar as anteriores. A dos casos e dos ramos fixa o que se aplica e em que ordem as probabilidades são somadas. Com a mesma ordem e a mesma semente saem os mesmos bytes.

## Um arquivo ou várias partes

O modelo pode ir inteiro em `modelo.toml` ou repartido em `modelo/*.toml`:

```text
modelo/
├── 1-cabecera.toml     [modelo], [corrida], [informe]
├── 2-red.toml          [[parametros]], [[distribuciones]], [[variables]], [personas]
├── 3-reglas.toml       [[reglas]], [[restricciones]], [[coherencia]]
├── 4-cadena.toml       [cadena], [[estados]]
└── 5-analisis.toml     [[metricas]], [[perfiles]], [[hipotesis]] e o resto
```

- As partes são unidas por ordem de nome, com os números como números: `2-…` vai antes de `10-…`.
- As listas (`[[reglas]]`, `[[estados]]`) se juntam nessa ordem. As tabelas se completam entre si, e uma mesma chave em duas partes é um erro.
- Se `modelo/` tem alguma parte, `modelo.toml` não é usado. `validar` avisa, salvo se for o modelo sem mudanças.

Escrever por partes evita perder o modelo inteiro se algo for interrompido. `statfish validar <corrida> --parcial` revisa o que já está: o que falta fica como **pendente** e o que está mal escrito continua sendo um erro. Sem pendentes, valida completo.

## Cabeçalho e tamanhos

```toml
[modelo]
nombre = "Volutus, landing: quem não consegue pedir orçamento nem entrar em contato"
descripcion = "…"
nota = "…"                     # aparece no relatório, abaixo do cabeçalho

[corrida]
semilla = 20261120
uniformes = 26                 # opcional: uniformes por usuário (por padrão, os que a rede usa)
poblacion = 250000             # padrão: usuários com desfecho exato, parâmetros em p50; modificável
representativos = 12           # usuários sorteados tal como são
sorteos_parametros = 200       # sorteios da incerteza (F9, F11)
usuarios_incertidumbre = 3000  # mesma população em cada sorteio
usuarios_hipotesis = 20000

[informe]
titulo = "…"
metricas_principales = ["contacto_total", "perdida_por_codigo", "con_friccion"]
```

`statfish correr --rapido` divide os tamanhos para iterar. O manifesto registra que a execução foi rápida.

## Parâmetros

```toml
[[parametros]]
id = "movil_si_redes"
texto = "Celular, se chega pelas redes sociais"
p50 = 0.80
p10 = 0.65
p90 = 0.90
fuente = "prior:elicitacion"          # ancla:<id> | prior:elicitacion | codigo:<regla> | definicion
anclas = ["statcounter-CL-plataforma-2026-10"]   # opcional: âncoras que informam o prior
nota = "…"

[[parametros]]
id = "arreglo_r1"                     # interruptor de uma hipótese: vale false, não é sorteado
texto = "Correção de R1"
interruptor = true
```

- Exige-se 0 ≤ p10 ≤ p50 ≤ p90 ≤ 1.
- Na incerteza, cada parâmetro é sorteado com uma Beta ajustada aos seus quantis (F1).
- Se p10 = p90, o parâmetro fica fixo.

## Distribuições categóricas

```toml
[[distribuciones]]
id = "disp_base"
valores = { escritorio = 0.5005, movil = 0.4912, tablet = 0.0083 }
kappa = 200                                     # opcional: por padrão segundo a fonte (F2)
fuente = "ancla:statcounter-CL-plataforma-2026-10"
nota = "Tablet ajustado para 0,83% para que a soma dê 1."
```

- As probabilidades somam 1, com uma tolerância de 10⁻⁹.
- Na incerteza, cada distribuição é sorteada como Dirichlet(κ·p).
- Com `fuente = "ancla:<id>"`, `validar` compara cada valor com a âncora copiada em `anclas/` e avisa se ele se afasta mais de 1 ponto.

## Variáveis (a rede)

```toml
[[variables]]
id = "dispositivo"
valores = ["escritorio", "movil", "tablet"]     # o suporte, que sai do código
uniforme = 2                                    # opcional: índice do seu uniforme (F4)
soporte = [{ cita = "CLAUDE.md:102-119", extracto = "## 5. Responsive Design" }]
relato = false                                  # true: só relato, não pode tocar o fluxo

  [[variables.casos]]                           # aplica-se o primeiro que bate
  si = "relacion == 'cliente_brief'"
  dist = "disp_cliente"                         # uma distribuição declarada

  [[variables.casos]]
  si = "canal == 'redes'"
  dist = { movil = "p.movil_si_redes", tablet = "0.01", escritorio = "1 - p.movil_si_redes - 0.01" }

  [[variables.casos]]
  dist = "disp_base"                            # sem si: sempre bate
```

Cada caso leva exatamente um destes:

| Chave | O que faz | Consome o seu uniforme |
|---|---|---|
| `valor = "<expresión>"` | Valor determinístico | Não |
| `prob = "<expresión>"` | Booleana: `true` se u < p (a variável leva `valores = [true, false]`) | Sim |
| `dist = "<id>"` | Sorteia de uma distribuição declarada | Sim |
| `dist = { v = "<expr>", … }` | Sorteia de uma distribuição em linha, com probabilidades como expressões | Sim |

Com `dist` podem ir dois modificadores:

- **`inclinacion = { v = factor, … }`** multiplica cada probabilidade pelo seu fator, que vale 1 se faltar, e normaliza. Uma tabela vazia também normaliza.
- **`transformar = "<expressão com x>"`** troca o valor sorteado `x` por outro. A probabilidade do valor final soma a dos valores brutos que levam a ele.

Cada variável aleatória tem o seu próprio uniforme. Por isso mudar um peso não reordena as demais (números aleatórios comuns, F4). Os índices explícitos são respeitados; os demais pegam o próximo livre em ordem de declaração.

## Restrições

```toml
[[restricciones]]
texto = "iOS e iPadOS usam WebKit, seja qual for o navegador"
expr = "sistema not in ('ios', 'ipados') or motor == 'webkit'"
evidencia = [{ cita = "CLAUDE.md:124", extracto = "…" }]
```

`validar` as revisa sobre usuários sorteados com p50, com a rede achatada e com parâmetros sorteados. `correr` as revisa sobre todos os usuários com rastro.

## Pessoas

`[personas]` diz qual variável da rede cumpre cada dimensão base. As nove são obrigatórias; `extras` soma outras variáveis à ficha e aos CSV.

```toml
[personas]
genero = "genero"
edad = "edad"
nivel_socioeconomico = "nse"         # os grupos do país: no Chile, os GSE da AIM ou os quintis da CASEN
nivel_tecnologico = "nivel_tec"
ubicacion = "zona"
objetivo = "objetivo"                # o que vem conseguir: os seus valores são os de [cadena.cumple]
necesidad = "necesidad"
dispositivo = "dispositivo"
pantalla = "pantalla"                # valores “LARGURAxALTURA” em px CSS
extras = ["cliente"]

[personas.depende]                   # de que depende cada dimensão (ou variável)
objetivo = ["nivel_socioeconomico", "cliente"]
necesidad = ["objetivo"]
nivel_tecnologico = ["edad", "nivel_socioeconomico"]
dispositivo = ["nivel_socioeconomico"]
pantalla = ["dispositivo", "nivel_socioeconomico"]
ubicacion = ["nivel_socioeconomico"]
```

- **Sem `[personas]`** o modelo roda igual a antes, mas sem ficha, sem planilhas (`perfiles.csv` e `usuarios.csv`) e sem coerência. `validar` avisa.
- **Dependências.** `validar` verifica se os casos de cada dimensão leem, direta ou indiretamente, cada dependência declarada. Se `objetivo` não lê `nse`, é um erro: sem isso, uma pessoa de NSE baixo pode sair com o objetivo de uma de NSE alto, com a frequência do produto das marginais. Cada distribuição condicional (“objetivo dado NSE D ou E”) é ancorada ou elicitada separadamente.
- **`pantalla`.** Os seus valores são “LARGURAxALTURA”, por exemplo `"360x800"`. O motor deriva `ancho` e `alto` como variáveis numéricas, então as expressões podem usar `ancho < 768`. Não as declare.
- **`genero`** deveria ser de relato (`relato = true`). Se toca o fluxo, `validar` avisa: só o faz com um efeito declarado com fonte.
- **Perfis.** Com `[personas]`, cada perfil leva `texto` (veja [Perfis](#perfiles)).

**O nível tecnológico** é uma convenção, não uma chave. Um nível baixo baixa as probabilidades de encontrar e de resolver com um multiplicador, que é um `[[parametros]]` com p10 e p90, então entra na incerteza e em Morris:

```toml
[estados.locales]
tec = "p.mult_tec_bajo if nivel_tec == 'bajo' else (p.mult_tec_medio if nivel_tec == 'medio' else 1)"
q = "min(1, p.encuentra_cta * tec)"  # o ramo complementar é 1 - q
```

**A ficha** de um perfil é a moda sequencial: na ordem da rede, o valor mais comum de cada dimensão entre quem já tem os valores escolhidos antes. É sempre uma pessoa que existe na população. A moda de cada dimensão separadamente não serve, porque pode juntar pedaços de subgrupos diferentes e descrever alguém que ninguém é. As cinco combinações completas mais comuns e as marginais vão à parte, como apoio.

### Coerência: o improvável

O impossível vai em `[[restricciones]]`, que o deixam em P = 0. O improvável vai em `[[coherencia]]`, um limite sobre P(expr | dado):

```toml
[[coherencia]]
id = "C1"
texto = "Com NSE D ou E, quase ninguém procura o plano premium de $189.000"
expr = "objetivo == 'plan_premium'"
dado = "nse in ('D', 'E')"           # opcional
maximo = 0.06                        # maximo, minimo ou os dois
fuente = "prior:elicitacion"         # opcional: ancla:<id> | prior:elicitacion | codigo:<regla> | definicion
evidencia = [{ cita = "index.html:37", extracto = "<p class=\"precio\">$189.000 al año</p>" }]
nota = "…"
```

- `expr` e `dado` só usam variáveis do usuário, sem `p.` nem `d.`.
- É violado se a amostra passar do limite em mais de 3 desvios-padrão do limite (F18), então uma amostra pequena não dá falsos alarmes.
- `validar` o revisa com 1.500 usuários em p50 e falha se ele for violado. `correr` o revisa sobre a população grande e o deixa em `resultados.json` (`coherencia`) e no relatório.
- Em `usuarios.csv`, a coluna `coherencia` vale `ok` ou os ids dos limites em cujo conjunto improvável o usuário cai: roçar um deles não é um erro, mas convém olhar.
- As marcas dos revisores e o que se fez com cada uma ficam em `descubrimientos/coherencia.toml`. `validar` avisa as marcas sem decisão.

## Regras

```toml
[[reglas]]
id = "R1"
texto = "O nome só aceita letras, acentos, espaço e apóstrofo reto"
friccion = true                       # pode fazer perder ou atrasar o objetivo
patron = "P-NOMBRE-SOLO-LETRAS"       # opcional: padrão do catálogo
cw = ["sí", "sí", "sí", "en parte"]   # percurso cognitivo: tenta, nota, associa, vê o progresso
nota_cw = "O aviso diz o que fazer, mas pede para escrever o nome de outra forma."
evidencia = [{ cita = "src/lib/contacto.js:89-91", extracto = "export const NOMBRE_VALIDO = …" }]
```

A evidência é obrigatória: sem citação não entra no modelo. Cada `cw` vale “sí”, “no” ou “en parte”.

Uma citação a um repositório relacionado (`statfish contexto --repo-relacionado <ruta>`) leva o nome da sua pasta na frente: `{ cita = "backend:supabase/migrations/002.sql:14", extracto = "invitacion text not null" }`. `statfish
evidencia` a verifica contra esse repositório e o seu commit. Um trecho que está inteiro dentro de um comentário sai marcado: `validar` avisa a regra de atrito que só cita comentários.

## A cadeia de uso

```toml
[cadena]
inicio = "inicio"
profundidad_maxima = 30            # soma por caminhos; se passar, resolve-se (I − Q)⁻¹R (F7)
atribuibles = ["abandono_por_friccion", "perdida_silenciosa", "correo_directo", "contacto_con_friccion"]
perdida = ["abandono_por_friccion", "perdida_silenciosa"]   # contam como “se perdem”
con_friccion = { contacto = "contacto_con_friccion" }       # o desfecho muda se houve atrito

[cadena.desenlaces]                # id = texto; a ordem é a das tabelas
contacto = "Contato sem atrito"
contacto_con_friccion = "Contato depois de um atrito"
abandono_por_friccion = "Vai embora por um atrito do código"
```

Com `[personas]`, `[cadena.cumple]` diz que objetivo cada desfecho cumpre e por qual caminho:

```toml
[cadena.cumple]                    # desfecho = { objetivo, caminho }
solicitud_basica = { objetivo = "agendar_basica", ruta = "prevista" }
whatsapp_basica = { objetivo = "agendar_basica", ruta = "otra" }
solicitud_premium = { objetivo = "plan_premium", ruta = "prevista" }
```

Cada usuário é classificado pelo seu próprio `objetivo`:

| Categoria | Quando |
|---|---|
| `logra` | O desfecho cumpre o seu objetivo pelo caminho previsto |
| `otra_ruta` | Cumpre o seu objetivo por outro caminho (`ruta = "otra"`) |
| `otro_objetivo` | Cumpre um objetivo que não é o seu |
| `omite` | O desfecho não está em `[cadena.cumple]`: não consegue nada |

`validar` verifica se cada desfecho existe e se cada objetivo é um valor da variável `objetivo`. As quatro categorias são calculadas no total, por perfil, por objetivo e em cada sorteio da incerteza.

Um estado pode ter argumentos (`args`), com `por_defecto` opcional, e locais (`locales`), que são avaliados em ordem. Os seus ramos vão diretos (`[[estados.ramas]]`) ou por casos (`[[estados.casos]]`): aplica-se o primeiro caso que bate, com os seus próprios `locales` e `ramas`.

```toml
[[estados]]
id = "envio_correo"
args = ["intento"]
por_defecto = { intento = 1 }
nombre = "Envio por e-mail{' (2.ª tentativa)' if intento == 2 else ''}"   # modelo de texto: o estado no rastro
superficies = ["POST /api/contacto"]                                     # são tocadas ao passar pelo estado

[estados.locales]
tn = "p.token_no_listo_normal if intento == 1 else 0.002"
tf = "p.turnstile_falla_normal"

  [[estados.ramas]]
  prob = "(1 - tn) * (1 - tf)"
  va = "FIN:contacto"                 # FIN:<desenlace>, <estado> ou $<argumento>
  accion = "envia: «¡Gracias por escribirnos!»"

  [[estados.ramas]]
  si = "agente"                       # opcional: o ramo só existe se bater
  prob = "tn"
  va = "tras_error"
  con = { intento = "intento", causa = "'R4'" }   # argumentos do destino (expressões)
  accion = "envia antes de o token chegar: 403"
  arco = "403 sem token"              # opcional: identidade do arco na cobertura (por padrão, accion)
  regla = "R4"                        # modelo de texto: pode ser "{causa}"
  superficies = ["aviso de erro"]     # opcional: são tocadas ao tomar o ramo
```

As regras de cada estado:

- Os ramos de um estado somam 1 para cada usuário. `validar` verifica isso.
- Os ramos com probabilidade 0 não existem: não são sorteados, não são percorridos e não contam como arcos.
- O desfecho de um caminho é atribuído à **última regra de atrito** do caminho (F8). Se o desfecho está em `con_friccion` e houve atrito, ele muda.
- Um arco é o par (estado, `arco` ou `accion`), sem os argumentos. As rotas concretas são modeladas como superfícies.
- Um destino `$siguiente` pega o estado de um argumento. Os argumentos que o destino não recebe saem do seu `por_defecto`.

### Evidência visual: `v.<pantalla>.<elemento>`

Se a execução tem render (`render/<pantalla>/<ancho>x<alto>.json`), as expressões da cadeia podem usar `v.<pantalla>.<elemento>`: a probabilidade de que o usuário encontre esse elemento na sua janela (F16).

```toml
[estados.locales]
q = "min(1, v.inicio.cta_portada * tec)"
```

- **A janela** de cada usuário é o tamanho renderizado do seu mesmo dispositivo e da sua mesma classe de breakpoint mais próximo da sua `pantalla`. Fica na coluna `ventana` de `usuarios.csv`.
- **Onde se usa.** Só na cadeia: estados, casos e ramos, com os seus locais e modelos de texto. Na rede, nas métricas ou nos perfis é um erro.
- **O que `validar` verifica.** Que a tela e o elemento estejam no roteiro. Um elemento que o seletor não encontra em algum tamanho dá P = 0 ali, com um aviso.
- **Os quatro parâmetros de F16** são obrigatórios com render. São `[[parametros]]` comuns, com p10 a p90, então a incerteza e Morris os incluem. Não podem ser interruptores.
- **Uma correção visual se mede, não se supõe.** Em `render/guion.json`, uma variante é a mesma `ruta` com outro `id` e um `estilo`: o CSS da correção, que o render adiciona antes de medir. A cadeia a lê com o interruptor da correção:

  ```toml
  locales = { q = "min(1, (v.inicio_r4.cta_premium if p.arreglo_r4 else v.inicio.cta_premium) * tec)" }
  ```

  Se com a correção o usuário mesmo assim não encontra o elemento, esse ramo já não é um atrito do código: vai para `FIN:abandono` e sem regra.

| Parâmetro | O que é | Símbolo |
|---|---|---|
| `visual_retencion` | A atenção que resta depois de cada tela de rolagem | r |
| `visual_izquierda` | O viés do olhar para a esquerda | β |
| `visual_area` | Quanto pesa a área do elemento | γ |
| `visual_persistencia` | A probabilidade de continuar procurando depois de olhar outra coisa | ρ |

## Métricas

```toml
[[metricas]]
id = "perdida_por_codigo"
texto = "Perda atribuível ao código"
expr = "abandono_por_friccion + perdida_silenciosa"   # soma de desfechos, nesta ordem
```

## Perfis

```toml
[[perfiles]]          # aplica-se o primeiro que bate; o último deveria ser si = "True"
id = "S6"
nombre = "Cliente com o link do brief"
si = "relacion == 'cliente_brief'"
texto = "Recebeu o link do brief e vem completá-lo."   # obrigatório com [personas]
```

O relatório os lista por id, em ordem natural: S1, S2, …, S10. Com `[personas]`, `texto` diz em uma frase quem é e a que vem; vai na ficha, no HTML e em `perfiles.csv`.

## Cobertura

```toml
[[factores]]          # todos os pares de valores destes fatores devem aparecer (F6)
id = "plataforma"
expr = "'android' if sistema == 'android' else 'otra'"

[[superficies]]       # além destas, cada regra conta como superfície
id = "/servicios/tiendas-online"
clase = "página de serviço (src/paginas/Servicio.jsx)"   # classe de equivalência
usuario = "agente"    # opcional: é tocada pelo usuário, sem um ramo próprio

[cobertura]
candidatos_universo = 60000      # usuários de q para estimar o universo de pares
candidatos_por_vuelta = 3000     # candidatos por rodada do AETG
universo_arcos = 20000           # desses, quantos se usam para o universo de arcos

[cobertura.aplanada.parametros]  # q: a mesma rede com o raro inflado
js_off = 0.15

[cobertura.aplanada.distribuciones]
canal = { google = 0.2, redes = 0.8 }
servicio_base = "uniforme"
```

## Sensibilidade

```toml
[sensibilidad]        # Morris (F10); a ordem dos parâmetros fixa os sorteios
parametros = ["resuelve_nombre_claro", "pega_rapido_comparando"]
metricas = ["contacto_total", "perdida_por_codigo"]
ordenar_por = "perdida_por_codigo"
trayectorias = 10
niveles = 4
usuarios = 2000       # os primeiros da população de incerteza
```

## Hipóteses

```toml
[[hipotesis]]         # só mudanças de parâmetros; uma correção é um interruptor
id = "r9"
texto = "R9: «Cuéntanos tu proyecto» do cabeçalho para o formulário"
cambios = { usa_cta_brief_web = 0.0 }
```

## Opinião e contágio

Opcional. Sem `[contagio]` cada usuário percorre o produto sozinho e o resultado não muda em nada. Com a seção, cada um sai com uma opinião segundo como foi para ele e pode contá-la a quem chega depois:

```toml
[contagio]
texto = "O boca a boca entre clientes"
comparte = "p.cuenta_mala if opinion == 'adversa' else p.cuenta_buena"   # P(conta a sua experiência)
alcance = "(20 if cliente == 'empresa' else 10) * p.alcance"             # a quantas pessoas chega, em média
convence = "p.convence"                     # P(quem escuta acredita)
susceptible = "1"                           # opcional: quanto quem escuta acredita, de 0 a 1
homofilia = "p.homofilia"                   # opcional: a parte de quem escuta que é do seu mesmo grupo
grupo = "cliente"                           # opcional: o que é “o seu grupo”; por padrão, o seu perfil
rondas = 4                                  # opcional (5): quantas coortes novas chegam
agentes = 1500                              # opcional (2.000): pessoas da simulação que verifica F20
repeticiones = 30                           # opcional (40): repetições dessa simulação

[contagio.opinion]                          # com que opinião cada desfecho deixa; os que não estão não opinam
solicitud_basica = "favorable"
abandono_por_friccion = "adversa"
```

- **Quem conta e quem escuta.** `comparte`, `alcance` e `convence` descrevem quem conta e `susceptible`, quem escuta. As quatro podem ler `opinion`, a opinião que se conta (`favorable` ou `adversa`), e as variáveis do usuário. `homofilia` e `grupo` só leem variáveis. Tudo o que é probabilidade vai entre 0 e 1; `alcance`, a partir de 0.
- **O bom e o ruim, com o seu próprio prior.** O motor não supõe que uma experiência ruim se conte mais. Se o modelo disser isso, que seja com um prior com faixa para cada uma.
- **`opinion_previa`.** Com a seção, o motor adiciona esta variável: o que traz quem chega, `ninguna`, `favorable` ou `adversa`. Só a cadeia pode lê-la, porque muda de uma rodada para outra:

  ```toml
  [[estados]]
  id = "llegada"
  locales = { desiste = "p.desiste_si_adversa if opinion_previa == 'adversa' else 0.0" }
  ```

  `validar` verifica a cadeia com cada opinião prévia e avisa se ninguém a lê: então as opiniões são contadas, mas não mudam o que ninguém faz.
- **As fórmulas.** F19 é a probabilidade de que cada usuário convença alguém. F20 leva as opiniões de uma coorte à seguinte (veja [formulas.md](formulas.md)). A rodada 0 é o modelo sem contágio.
- **Sensibilidade.** `sensibilidad = ["…"]` diz quais premissas entram no seu Morris. Por padrão, as que as expressões da seção usam e que têm faixa.

## Fidelidade do gerador

Além da revisão automática de cada caso da rede (F12), podem-se declarar marginais:

```toml
[[fidelidad]]
texto = "iOS, dado celular (âncora)"
expr = "sistema == 'ios'"
dado = "dispositivo == 'movil'"
declarada = "d.sistema_movil.ios"
```

## Nomes sintéticos

```toml
[nombres.listas]
mujer = ["Camila", "Javiera"]
hombre = ["Matías", "Diego"]
otro = ["Alex", "Ariel"]
apellido = ["González", "Muñoz"]
empresa = ["Reparto Rápido SpA"]

[[nombres.casos]]     # aplica-se o primeiro que bate; sorteios em ordem, o último ganha
si = "cliente == 'empresa'"
sorteos = ["e:empresa"]
plantilla = "{e}"

[[nombres.casos]]
si = "genero == 'mujer'"
sorteos = ["n:mujer", "a:apellido"]
plantilla = "{n} {a}"

[[nombres.casos]]
sorteos = ["n:otro", "a:apellido"]
plantilla = "{n} {a}"
```

Os nomes não são de pessoas reais. Se um se repete, é sorteado de novo. Com `[personas]`, o nome tem que bater com o gênero: separe as listas por gênero e escolha a lista com o `si` de cada caso. Se nenhum caso lê a variável de `genero`, `validar` avisa.

## Os outros arquivos da execução

| Arquivo | Quem o escreve | O que guarda |
|---|---|---|
| `contexto.toml` | `statfish contexto` | Pergunta, país, público, data, idioma do relatório, repositório e o seu caminho relativo, commit, stack |
| `descubrimientos/inventario.json` | `statfish contexto` ou `statfish inventario` | Arquivos com linhas, bytes, tokens (F17) e tipo; a classe do repositório e os lotes de leitura |
| `descubrimientos/candidatos.json` | `statfish candidatos` | Os lugares onde um fluxo pode falhar, por lote, e quantos ficaram de fora pelo teto ou pelo fluxo |
| `descubrimientos/lotes/<lote>.json` | Os agentes `explorador` | O que cada lote encontrou, com evidência, e a sua resposta a cada candidato |
| `descubrimientos/candidatos.toml` | `statfish descubrimientos` | O que se respondeu para cada candidato e por quê |
| `descubrimientos/*.toml` | `statfish descubrimientos` e o agente | `producto`, `marca`, `objetivos`, `pantallas`, `reglas`, `entorno`, `audiencia` e `datos`, unidos e com citação; `lotes.toml` é o diário do que foi lido |
| `descubrimientos/revision/` | `statfish revision` e os agentes `revisor` | `muestra.json`, as marcas `k*.json` e `consenso.json` |
| `descubrimientos/coherencia.toml` | O agente | O que se fez com cada marca: restrição, limite, dependência ou descartada |
| `recorrido.toml` | O agente | Diário de bordo, mapa do código, checklist de padrões, hipóteses descartadas |
| `anclas/` | `statfish anclas --copiar` ou o agente | Cópias das âncoras que a execução usa |
| `elicitacion/k*.json` | O agente `elicitador` | As K respostas, tal como vieram |
| `elicitacion/combinada.json` | `statfish elicitar combinar` | A mistura (F3) e a divergência (F13) |
| `relatos.toml` | O agente | Uma linha por usuário, com a sua `huella` |
| `hallazgos.toml`, `lectura.md` | O agente | Com marcadores (veja [informe.md](informe.md)) |
| `conteos.toml`, `calibracion.toml` | O agente e `statfish calibrar` | Contagens reais e parâmetros posteriores |
| `render/pantallas.json` | `statfish pantallas` | Os tamanhos que se renderizam, por que cada um foi escolhido, a sua massa e que parte de cada perfil fica coberta |
| `render/guion.json` | `statfish pantallas` (a partir de `pantallas.toml`) e o agente | Por tela: rota, passos (`click`, `llenar`, `elegir`, `esperar`, `tecla`), elementos `{id: selector}` e, em uma variante, `estilo`: o CSS de uma correção |
| `render/<pantalla>/<ancho>x<alto>.{png,json}` | `statfish-render` (Playwright) | A captura da página completa e a medida de cada elemento: caixa, se está visível, se algo o cobre e o seu contraste. Um link partido em duas linhas traz `fragmentos`, uma caixa por linha |
| `comprobacion/guion.json` | O agente | Como verificar cada atrito em um navegador (veja [comprobacion.md](comprobacion.md)) |
| `comprobacion/resultados.json` | `statfish-comprobar` (Playwright) | Se cada atrito acontece, e o que o usuário viu |
| `salida/`, `informe.md`, `informe.html`, `manifiesto.json` | `statfish correr` | O calculado; não se edita à mão |

O que há de novo em `salida/`, junto a `resultados.json` e os demais:

- `perfiles.csv` e `usuarios.csv`: UTF-8, vírgula como separador e ponto decimal (veja [informe.md](informe.md)).
- `visual/<pantalla>/<ancho>x<alto>.json`: o campo de atenção em p50 e o mapa de calor de cada render.
- `visual/<pantalla>/<ancho>x<alto>.png`: o mesmo campo como imagem, para olhá-lo (veja [informe.md](informe.md)). `statfish visual` também o escreve.
