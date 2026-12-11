# Fórmulas fixas

Cada fórmula está implementada uma única vez no motor e tem um teste com valores conhecidos: F1 a F15 em `tests/test_formulas.py`, F16 em `tests/test_visual.py`, F17 e F18 em `tests/test_personas.py`, e F19 e F20 em `tests/test_contagio.py`. Se uma fórmula muda, mudam os bytes das execuções: suba a versão do motor.

| Id | Fórmula | Onde |
|---|---|---|
| F1 | **Beta a partir de (p10, p50, p90).** σ = (p90 − p10)/2,563 e var = min(σ², 0,95·m(1−m)), com m = p50. Depois κ = m(1−m)/var − 1, α = máx(mκ; 0,05) e β = máx((1−m)κ; 0,05). Se var = 0, o parâmetro fica fixo. | `incertidumbre.beta_desde` |
| F2 | **Dirichlet(κ·p).** κ segundo a fonte: âncora 200, prior 12 (de 10 a 15), definição ou código 1.000. Um `kappa` declarado prevalece. | `modelo.theta_sorteado` |
| F3 | **Mistura de K elicitações.** Cada uma dá uma Beta por F1. p̄ é a média das K. A variância da mistura é média(var_k + m_k²) − p̄²: soma a de cada elicitação e a dispersão entre elas. κ sai pelos momentos, com o teto de F1. p10 e p90 são os quantis dessa Beta. Nas categóricas, κ = Σ p̄(1−p̄)/Σ var − 1. | `incertidumbre.combinar_*` |
| F4 | **Amostragem ancestral com números aleatórios comuns.** Há um uniforme por variável aleatória. Uma booleana é `true` se u < p. Uma categórica toma o primeiro valor cuja acumulada supera u. log p soma o log de cada valor escolhido, ou a soma dos brutos se houver `transformar`. | `red.generar_red` |
| F5 | **Peso de importância.** w = exp(log p − log q): quanta população um usuário de cobertura representa frente ao quanto se inflou para encontrá-lo. | `cobertura.cubrir_pares` |
| F6 | **Cobertura de pares (AETG guloso).** O universo de pares é estimado com N usuários da rede achatada q. Em cada rodada se sorteiam M candidatos de q e se escolhe o primeiro que cobre mais pares novos. Termina quando não restam pares ou nenhum candidato soma. | `cobertura.cubrir_pares` |
| F7 | **Absorção exata.** Soma por caminhos com profundidade limitada. Se passar do limite, por ciclos ou caminhos longos, resolve-se B = (I − Q)⁻¹R sobre estados aumentados com o último atrito. | `cadena.Cadena.evaluar` |
| F8 | **Atribuição.** Cada desfecho atribuível é atribuído à última regra de atrito do caminho. Se houve atrito, o desfecho de `con_friccion` muda: contato passa a contato com atrito. Sem atrito no caminho não se atribui a nada, salvo uma perda, que fica como `sin_regla` porque nenhuma regra a explica. | `cadena.Cadena._suma_por_caminos` |
| F9 | **Quantis de S sorteios.** Para q ≤ 0,5, o elemento ⌊q·S⌋ dos valores ordenados; para q > 0,5, o elemento S − 1 − ⌊(1−q)·S⌋. É simétrico: com S = 200, p5, p50 e p95 são os elementos 10, 100 e 189. | `incertidumbre.cuantil` |
| F10 | **Morris.** r trajetórias e p níveis, com Δ = p/(2(p−1)). Cada parâmetro vale p10 + x·(p90 − p10), com x ∈ [0, 1]. EE = ΔY/Δ, com o seu sinal. μ* é a média de \|EE\| e σ o desvio-padrão de EE. | `sensibilidad.morris` |
| F11 | **Robustez da ordem.** A frequência com que cada regra fica em 1.º e entre as 3 primeiras, por perda e por atrito total, ao longo dos S sorteios. | `incertidumbre.robustez` |
| F12 | **Fidelidade.** \|declarada − amostra\| ≤ 3·√(p(1−p)/n). É verificada para cada valor de cada caso da rede, mais as marginais declaradas. | `muestreo.fiel` |
| F13 | **Divergência de Jensen-Shannon na base 2.** H(mistura) − média de H, com pesos iguais, de 0 a log2(K). É usada para a estabilidade entre elicitações e entre execuções, com limiar 0,05. | `incertidumbre.jsd` |
| F14 | **Calibração conjugada.** Beta(α + s, β + f) e Dirichlet(κ·p + n). O posterior de p50 é a média; p10 e p90 são os quantis da Beta posterior. | `calibracion` |
| F15 | **Arco forçado.** Entre os usuários com rastro, o caminho de máxima probabilidade que contém o arco. Em caso de empate, ganha o primeiro. | `cadena.Cadena.mejor_camino` |
| F16 | **Campo de atenção e P(encontra).** Para cada elemento interativo i de uma tela vista em uma janela de W × H px: saliência = (área/(W·H))^γ · mín(1; ln c / ln 7), com c o contraste WCAG (sem medida, o fator vale 1) e a área das suas linhas se for um link partido em dois (`fragmentos`); profundidade = r^(máx(0; y − H)/H), com y a borda de cima; posição = máx(0; 1 − β·x/W), com x o centro horizontal. a = saliência · profundidade · posição, e 0 se não está visível ou algo o cobre. O primeiro olhar é s = a/Σa (escolha de Luce) e P(encontra) = s/(1 − ρ(1 − s)): cada olhar cai no elemento com probabilidade s e, se não, o usuário continua procurando com probabilidade ρ. r, β, γ e ρ são `visual_retencion`, `visual_izquierda`, `visual_area` e `visual_persistencia`. O mapa de calor reparte cada s em células de 16 px segundo a área da caixa (ou das suas linhas) em cada célula. A janela de um usuário é o tamanho renderizado do seu mesmo dispositivo e da sua mesma classe de breakpoint com menor diferença de largura e depois de altura. | `visual.medir`, `visual.mapa`, `visual.cercana`, `visual.imagen` |
| F17 | **Tokens estimados.** tokens = ⌈bytes/3,5⌉ por arquivo; um binário não conta. Classe do repositório: pequeno abaixo de 60.000 tokens, grande a partir de 600.000. Os lotes, de no máximo 50.000 tokens e 8 no total, são preenchidos por (prioridade, pasta) e depois por caminho; o que não cabe fica só no índice. Os testes não abrem lotes: entram no primeiro que tiver espaço sobrando, ou ficam só no índice. | `inventario.tokens`, `inventario.armar_lotes` |
| F18 | **Limite de coerência.** A amostra é P(expr \| dado) na população grande, com n usuários que cumprem `dado`. É violado se amostra − máximo > 3·√(máximo(1 − máximo)/n), ou se mínimo − amostra > 3·√(mínimo(1 − mínimo)/n). Com n = 0 não se julga. | `personas.f18` |
| F19 | **P(afeta alguém).** Com P_i(o) a soma dos desfechos exatos de i que deixam a opinião o (F7): Σ_o P_i(o) · compartilha_i(o) · (1 − exp(−alcance_i(o) · convence_i(o) · s̄_i(o))), com s̄_i(o) = h_i · média de s(o) no seu grupo + (1 − h_i) · média de s(o) na população, onde s é a suscetibilidade de quem escuta e h_i a homofilia. É exata: com contatos de Poisson, os que se convencem também são de Poisson. Quantos convence, em média: P_i(o) · compartilha · alcance · convence · s̄_i(o). | `contagio.Contagio.afecta` |
| F20 | **Uma rodada de contágio.** Em cada rodada chega uma coorte com a composição da população. Quem chega, j, do grupo g, recebe mensagens da opinião o à taxa λ_j(o) = s_j(o) · (Σ_{i∈g} h_i P_i(o) taxa_i(o)/N_g + Σ_i (1 − h_i) P_i(o) taxa_i(o)/N), com taxa = compartilha · alcance · convence. Com Λ = λ(favorável) + λ(adversa), chega sem opinião com probabilidade e^(−Λ) e com a opinião o com (1 − e^(−Λ)) · λ(o)/Λ: pesa a primeira mensagem. Os seus desfechos são a mistura dos exatos com cada opinião prévia. A rodada 0 é o modelo sem contágio. É de campo médio, exata com uma população grande, e cada execução a compara com uma simulação de agentes: deve ficar a menos de 3 erros-padrão. | `contagio.Contagio.correr`, `contagio.comprobar` |

## Sementes por etapa

Cada etapa tem o seu próprio gerador, então mudar o tamanho de uma não muda os sorteios das outras.

| Etapa | Semente |
|---|---|
| Representativos | s |
| População grande | s + 1 |
| Cobertura (universo e rodadas) | s + 2 |
| Nomes sintéticos | s + 3 |
| Usuários da incerteza e de Morris | s + 4 |
| Sorteios de parâmetros | s + 5 |
| Morris (trajetórias) | s + 6 |
| Usuários das hipóteses | s + 7 |
| `statfish pantallas` (a amostra com que se escolhem os tamanhos) | s + 8 |
| A simulação de agentes que verifica F20 | s + 9 |
| Morris das premissas do contágio | s + 10 |
| Rastro do usuário i (1, 2, …) | 100·s + i |

## Beta: quantis

`beta_cdf` calcula a beta incompleta regularizada com a fração contínua de Lentz, e `beta_cuantil` a inverte por bissecção em 80 passos. Ambas são determinísticas e só usam a biblioteca padrão.
