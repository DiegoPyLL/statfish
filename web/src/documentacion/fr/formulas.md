# Formules fixes

Chaque formule est implémentée une seule fois dans le moteur et a un test avec des valeurs connues : F1 à F15 dans `tests/test_formulas.py`, F16 dans `tests/test_visual.py`, F17 et F18 dans `tests/test_personas.py`, et F19 et F20 dans `tests/test_contagio.py`. Si une formule change, les octets des exécutions changent : montez la version du moteur.

| Id | Formule | Où |
|---|---|---|
| F1 | **Bêta à partir de (p10, p50, p90).** σ = (p90 − p10)/2,563 et var = min(σ², 0,95·m(1−m)), avec m = p50. Ensuite κ = m(1−m)/var − 1, α = max(mκ ; 0,05) et β = max((1−m)κ ; 0,05). Si var = 0, le paramètre reste fixe. | `incertidumbre.beta_desde` |
| F2 | **Dirichlet(κ·p).** κ selon la source : ancre 200, a priori 12 (de 10 à 15), définition ou code 1 000. Un `kappa` déclaré l’emporte. | `modelo.theta_sorteado` |
| F3 | **Mélange de K élicitations.** Chacune donne une Bêta par F1. p̄ est la moyenne des K. La variance du mélange est moyenne(var_k + m_k²) − p̄² : elle additionne celle de chaque élicitation et la dispersion entre elles. κ s’obtient par les moments, avec le plafond de F1. p10 et p90 sont les quantiles de cette Bêta. Pour les catégorielles, κ = Σ p̄(1−p̄)/Σ var − 1. | `incertidumbre.combinar_*` |
| F4 | **Échantillonnage ancestral avec nombres aléatoires communs.** Il y a une uniforme par variable aléatoire. Une booléenne vaut `true` si u < p. Une catégorielle prend la première valeur dont la cumulée dépasse u. log p additionne le log de chaque valeur choisie, ou la somme des valeurs brutes s’il y a `transformar`. | `red.generar_red` |
| F5 | **Poids d’importance.** w = exp(log p − log q) : combien de population représente un utilisateur de couverture par rapport à ce qu’on a gonflé pour le trouver. | `cobertura.cubrir_pares` |
| F6 | **Couverture par paires (AETG glouton).** L’univers des paires est estimé avec N utilisateurs du réseau aplati q. À chaque tour, on tire M candidats de q et on choisit le premier qui couvre le plus de paires nouvelles. Cela s’arrête quand il ne reste plus de paires ou qu’aucun candidat n’ajoute rien. | `cobertura.cubrir_pares` |
| F7 | **Absorption exacte.** Somme sur les chemins avec une profondeur bornée. Si elle est dépassée, par des cycles ou des chemins longs, on résout B = (I − Q)⁻¹R sur des états augmentés de la dernière friction. | `cadena.Cadena.evaluar` |
| F8 | **Attribution.** Chaque dénouement attribuable est attribué à la dernière règle de friction du chemin. S’il y a eu friction, le dénouement de `con_friccion` change : contact devient contact avec friction. Sans friction sur le chemin, il n’est attribué à rien, sauf une perte, qui reste `sin_regla` car aucune règle ne l’explique. | `cadena.Cadena._suma_por_caminos` |
| F9 | **Quantiles de S tirages.** Pour q ≤ 0,5, l’élément ⌊q·S⌋ des valeurs triées ; pour q > 0,5, l’élément S − 1 − ⌊(1−q)·S⌋. C’est symétrique : avec S = 200, p5, p50 et p95 sont les éléments 10, 100 et 189. | `incertidumbre.cuantil` |
| F10 | **Morris.** r trajectoires et p niveaux, avec Δ = p/(2(p−1)). Chaque paramètre vaut p10 + x·(p90 − p10), avec x ∈ [0, 1]. EE = ΔY/Δ, avec son signe. μ* est la moyenne de \|EE\| et σ l’écart type de EE. | `sensibilidad.morris` |
| F11 | **Robustesse de l’ordre.** La fréquence à laquelle chaque règle arrive 1re et parmi les 3 premières, par perte et par friction totale, sur les S tirages. | `incertidumbre.robustez` |
| F12 | **Fidélité.** \|déclarée − échantillon\| ≤ 3·√(p(1−p)/n). Elle est vérifiée pour chaque valeur de chaque cas du réseau, plus les marginales déclarées. | `muestreo.fiel` |
| F13 | **Divergence de Jensen-Shannon en base 2.** H(mélange) − moyenne de H, avec des poids égaux, de 0 à log2(K). Elle sert pour la stabilité entre élicitations et entre exécutions, avec un seuil de 0,05. | `incertidumbre.jsd` |
| F14 | **Calibrage conjugué.** Bêta(α + s, β + f) et Dirichlet(κ·p + n). L’a posteriori de p50 est la moyenne ; p10 et p90 sont les quantiles de la Bêta a posteriori. | `calibracion` |
| F15 | **Arc forcé.** Parmi les utilisateurs avec une trace, le chemin de probabilité maximale qui contient l’arc. En cas d’égalité, le premier l’emporte. | `cadena.Cadena.mejor_camino` |
| F16 | **Champ d’attention et P(trouve).** Pour chaque élément interactif i d’un écran vu dans une fenêtre de W × H px : saillance = (aire/(W·H))^γ · min(1 ; ln c / ln 7), avec c le contraste WCAG (sans mesure, le facteur vaut 1) et l’aire de ses lignes si c’est un lien coupé en deux (`fragmentos`) ; profondeur = r^(max(0 ; y − H)/H), avec y le bord supérieur ; position = max(0 ; 1 − β·x/W), avec x le centre horizontal. a = saillance · profondeur · position, et 0 s’il n’est pas visible ou si quelque chose le masque. Le premier regard est s = a/Σa (choix de Luce) et P(trouve) = s/(1 − ρ(1 − s)) : chaque regard tombe sur l’élément avec la probabilité s et, sinon, l’utilisateur continue de chercher avec la probabilité ρ. r, β, γ et ρ sont `visual_retencion`, `visual_izquierda`, `visual_area` et `visual_persistencia`. La carte de chaleur répartit chaque s dans des cellules de 16 px selon l’aire de la boîte (ou de ses lignes) dans chaque cellule. La fenêtre d’un utilisateur est la taille rendue de son même appareil et de sa même classe de breakpoint avec la plus petite différence de largeur, puis de hauteur. | `visual.medir`, `visual.mapa`, `visual.cercana`, `visual.imagen` |
| F17 | **Tokens estimés.** tokens = ⌈octets/3,5⌉ par fichier ; un binaire ne compte pas. Classe du dépôt : petit sous 60 000 tokens, grand à partir de 600 000. Les lots, d’au plus 50 000 tokens et 8 au total, se remplissent par (priorité, dossier) puis par chemin ; ce qui ne tient pas reste seulement dans l’index. Les tests n’ouvrent pas de lots : ils entrent dans le premier qui a de la place, ou restent seulement dans l’index. | `inventario.tokens`, `inventario.armar_lotes` |
| F18 | **Borne de cohérence.** L’échantillon est P(expr \| dado) dans la grande population, avec n utilisateurs qui vérifient `dado`. Elle est violée si échantillon − maximum > 3·√(maximum(1 − maximum)/n), ou si minimum − échantillon > 3·√(minimum(1 − minimum)/n). Avec n = 0, on ne juge pas. | `personas.f18` |
| F19 | **P(touche quelqu’un).** Avec P_i(o) la somme des dénouements exacts de i qui laissent l’opinion o (F7) : Σ_o P_i(o) · partage_i(o) · (1 − exp(−portée_i(o) · convainc_i(o) · s̄_i(o))), avec s̄_i(o) = h_i · moyenne de s(o) dans son groupe + (1 − h_i) · moyenne de s(o) dans la population, où s est la susceptibilité de celui qui écoute et h_i l’homophilie. Elle est exacte : avec des contacts de Poisson, ceux qui sont convaincus suivent aussi une loi de Poisson. Combien elle en convainc, en moyenne : P_i(o) · partage · portée · convainc · s̄_i(o). | `contagio.Contagio.afecta` |
| F20 | **Un tour de contagion.** À chaque tour arrive une cohorte avec la composition de la population. Celui qui arrive, j, du groupe g, reçoit des messages de l’opinion o au taux λ_j(o) = s_j(o) · (Σ_{i∈g} h_i P_i(o) taux_i(o)/N_g + Σ_i (1 − h_i) P_i(o) taux_i(o)/N), avec taux = partage · portée · convainc. Avec Λ = λ(favorable) + λ(défavorable), il arrive sans opinion avec la probabilité e^(−Λ) et avec l’opinion o avec (1 − e^(−Λ)) · λ(o)/Λ : c’est le premier message qui compte. Ses dénouements sont le mélange des dénouements exacts pour chaque opinion préalable. Le tour 0 est le modèle sans contagion. C’est un modèle de champ moyen, exact avec une grande population, et chaque exécution le compare à une simulation d’agents : l’écart doit rester sous 3 erreurs types. | `contagio.Contagio.correr`, `contagio.comprobar` |

## Graines par étape

Chaque étape a son propre générateur, si bien que changer la taille de l’une ne change pas les tirages des autres.

| Étape | Graine |
|---|---|
| Représentatifs | s |
| Grande population | s + 1 |
| Couverture (univers et tours) | s + 2 |
| Noms synthétiques | s + 3 |
| Utilisateurs de l’incertitude et de Morris | s + 4 |
| Tirages de paramètres | s + 5 |
| Morris (trajectoires) | s + 6 |
| Utilisateurs des hypothèses | s + 7 |
| `statfish pantallas` (l’échantillon avec lequel on choisit les tailles) | s + 8 |
| La simulation d’agents qui vérifie F20 | s + 9 |
| Morris des suppositions de la contagion | s + 10 |
| Trace de l’utilisateur i (1, 2, …) | 100·s + i |

## Bêta : quantiles

`beta_cdf` calcule la bêta incomplète régularisée avec la fraction continue de Lentz, et `beta_cuantil` l’inverse par dichotomie en 80 pas. Les deux sont déterministes et n’utilisent que la bibliothèque standard.
