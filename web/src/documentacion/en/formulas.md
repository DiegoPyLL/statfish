# Fixed formulas

Each formula is implemented only once in the engine and has a test with known values: F1 to F15 in `tests/test_formulas.py`, F16 in `tests/test_visual.py`, F17 and F18 in `tests/test_personas.py`, and F19 and F20 in `tests/test_contagio.py`. If a formula changes, the bytes of the runs change: bump the engine version.

| Id | Formula | Where |
|---|---|---|
| F1 | **Beta from (p10, p50, p90).** σ = (p90 − p10)/2.563 and var = min(σ², 0.95·m(1−m)), with m = p50. Then κ = m(1−m)/var − 1, α = max(mκ, 0.05) and β = max((1−m)κ, 0.05). If var = 0, the parameter stays fixed. | `incertidumbre.beta_desde` |
| F2 | **Dirichlet(κ·p).** κ by source: anchor 200, prior 12 (from 10 to 15), definition or code 1,000. A declared `kappa` takes precedence. | `modelo.theta_sorteado` |
| F3 | **Mixture of K elicitations.** Each one gives a Beta by F1. p̄ is the mean of the K. The variance of the mixture is mean(var_k + m_k²) − p̄²: it adds up the variance of each elicitation and the spread between them. κ comes from the moments, with the cap of F1. p10 and p90 are the quantiles of that Beta. For categorical ones, κ = Σ p̄(1−p̄)/Σ var − 1. | `incertidumbre.combinar_*` |
| F4 | **Ancestral sampling with common random numbers.** There is one uniform per random variable. A boolean is `true` if u < p. A categorical takes the first value whose cumulative exceeds u. log p adds up the log of each chosen value, or the sum of the raw ones if there is `transformar`. | `red.generar_red` |
| F5 | **Importance weight.** w = exp(log p − log q): how much population a coverage user represents compared with how much it was inflated to find it. | `cobertura.cubrir_pares` |
| F6 | **Pairwise coverage (greedy AETG).** The universe of pairs is estimated with N users of the flattened network q. In each round M candidates are drawn from q and the first one that covers the most new pairs is chosen. It ends when no pairs remain or no candidate adds any. | `cobertura.cubrir_pares` |
| F7 | **Exact absorption.** Sum over paths with bounded depth. If it is exceeded, because of cycles or long paths, B = (I − Q)⁻¹R is solved over states augmented with the last friction. | `cadena.Cadena.evaluar` |
| F8 | **Attribution.** Each attributable outcome is assigned to the last friction rule on the path. If there was friction, the outcome of `con_friccion` changes: contact becomes contact with friction. With no friction on the path it is attributed to nothing, except a loss, which stays as `sin_regla` because no rule explains it. | `cadena.Cadena._suma_por_caminos` |
| F9 | **Quantiles of S draws.** For q ≤ 0.5, the element ⌊q·S⌋ of the sorted values; for q > 0.5, the element S − 1 − ⌊(1−q)·S⌋. It is symmetric: with S = 200, p5, p50 and p95 are the elements 10, 100 and 189. | `incertidumbre.cuantil` |
| F10 | **Morris.** r trajectories and p levels, with Δ = p/(2(p−1)). Each parameter is p10 + x·(p90 − p10), with x ∈ [0, 1]. EE = ΔY/Δ, with its sign. μ* is the mean of \|EE\| and σ the standard deviation of EE. | `sensibilidad.morris` |
| F11 | **Robustness of the order.** How often each rule comes 1st and among the top 3, by loss and by total friction, across the S draws. | `incertidumbre.robustez` |
| F12 | **Fidelity.** \|declared − sample\| ≤ 3·√(p(1−p)/n). It is checked for each value of each case of the network, plus the declared marginals. | `muestreo.fiel` |
| F13 | **Jensen-Shannon divergence in base 2.** H(mixture) − mean of H, with equal weights, from 0 to log2(K). It is used for the stability between elicitations and between runs, with a threshold of 0.05. | `incertidumbre.jsd` |
| F14 | **Conjugate calibration.** Beta(α + s, β + f) and Dirichlet(κ·p + n). The posterior p50 is the mean; p10 and p90 are the quantiles of the posterior Beta. | `calibracion` |
| F15 | **Forced arc.** Among the users with a trace, the path of maximum probability that contains the arc. In a tie, the first one wins. | `cadena.Cadena.mejor_camino` |
| F16 | **Attention field and P(finds).** For each interactive element i of a screen seen in a window of W × H px: salience = (area/(W·H))^γ · min(1, ln c / ln 7), with c the WCAG contrast (without a measurement, the factor is 1) and the area of its lines if it is a link split in two (`fragmentos`); depth = r^(max(0, y − H)/H), with y the top edge; position = max(0, 1 − β·x/W), with x the horizontal center. a = salience · depth · position, and 0 if it is not visible or something covers it. The first look is s = a/Σa (Luce’s choice) and P(finds) = s/(1 − ρ(1 − s)): each look falls on the element with probability s and, if not, the user keeps looking with probability ρ. r, β, γ and ρ are `visual_retencion`, `visual_izquierda`, `visual_area` and `visual_persistencia`. The heat map spreads each s over 16 px cells according to the area of the box (or of its lines) in each cell. A user’s window is the rendered size of the same device and the same breakpoint class with the smallest difference in width and then in height. | `visual.medir`, `visual.mapa`, `visual.cercana`, `visual.imagen` |
| F17 | **Estimated tokens.** tokens = ⌈bytes/3.5⌉ per file; a binary does not count. Class of the repo: small under 60,000 tokens, large from 600,000. The batches, of at most 50,000 tokens and 8 in total, are filled by (priority, folder) and then by path; what does not fit stays only in the index. Tests do not open batches: they go into the first one with room to spare, or stay only in the index. | `inventario.tokens`, `inventario.armar_lotes` |
| F18 | **Coherence bound.** The sample is P(expr \| dado) in the large population, with n users who meet `dado`. It is violated if sample − maximum > 3·√(maximum(1 − maximum)/n), or if minimum − sample > 3·√(minimum(1 − minimum)/n). With n = 0 it is not judged. | `personas.f18` |
| F19 | **P(affects someone).** With P_i(o) the sum of the exact outcomes of i that leave the opinion o (F7): Σ_o P_i(o) · shares_i(o) · (1 − exp(−reach_i(o) · convinces_i(o) · s̄_i(o))), with s̄_i(o) = h_i · mean of s(o) in their group + (1 − h_i) · mean of s(o) in the population, where s is the susceptibility of the listener and h_i the homophily. It is exact: with Poisson contacts, those who are convinced are also Poisson. How many it convinces, on average: P_i(o) · shares · reach · convinces · s̄_i(o). | `contagio.Contagio.afecta` |
| F20 | **One round of contagion.** Each round a cohort arrives with the composition of the population. The arriving person j, from group g, receives messages of opinion o at the rate λ_j(o) = s_j(o) · (Σ_{i∈g} h_i P_i(o) rate_i(o)/N_g + Σ_i (1 − h_i) P_i(o) rate_i(o)/N), with rate = shares · reach · convinces. With Λ = λ(favorable) + λ(adverse), they arrive with no opinion with probability e^(−Λ) and with the opinion o with (1 − e^(−Λ)) · λ(o)/Λ: the first message counts. Their outcomes are the mixture of the exact ones with each prior opinion. Round 0 is the model without contagion. It is mean-field, exact with a large population, and each run compares it with an agent simulation: it must stay within 3 standard errors. | `contagio.Contagio.correr`, `contagio.comprobar` |

## Seeds by stage

Each stage has its own generator, so changing the size of one does not change the draws of the others.

| Stage | Seed |
|---|---|
| Representatives | s |
| Large population | s + 1 |
| Coverage (universe and rounds) | s + 2 |
| Synthetic names | s + 3 |
| Users of the uncertainty and of Morris | s + 4 |
| Draws of parameters | s + 5 |
| Morris (trajectories) | s + 6 |
| Users of the hypotheses | s + 7 |
| `statfish pantallas` (the sample used to choose the sizes) | s + 8 |
| The agent simulation that checks F20 | s + 9 |
| Morris of the contagion assumptions | s + 10 |
| Trace of user i (1, 2, …) | 100·s + i |

## Beta: quantiles

`beta_cdf` computes the regularized incomplete beta with Lentz’s continued fraction, and `beta_cuantil` inverts it by bisection in 80 steps. Both are deterministic and use only the standard library.
