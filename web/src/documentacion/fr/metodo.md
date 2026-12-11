# La méthode : pourquoi chaque étape

Statfish sépare trois choses. Le code fixe le **possible** (support et contraintes). Les ancres et les a priori fixent le **probable**. Les données, quand elles existent, **corrigent** (calibrage).

Le LLM est utilisé là où il est performant : lire du code, verbaliser des distributions, juger la perception d’une étape et écrire le récit. Il n’est pas utilisé là où il échoue : échantillonner des utilisateurs et prédire des actions.

```mermaid
flowchart TB
  E0["0. Pregunta, contexto e inventario: medir el repo y repartir la lectura"] --> E1["1. Exploración por lotes: un explorador por lote, con evidencia"]
  E1 --> E2["2. Descubrimientos: producto, marca, objetivos, pantallas, reglas, entorno, audiencia"]
  E2 --> E3["3. Personas y modelo: variables, dependencias, anclas, K elicitaciones y perfiles"]
  E3 --> E3b["3b. Coherencia: restricciones, cotas F18 y tres revisores"]
  E3b --> E4["4. Render y campos: tamaños que cubren la población y F16"]
  E4 --> E5["5. Cadena y objetivos: acción sorteada, consecuencia del código, P(encuentra)"]
  E5 --> E6["6. Resultados: usuarios, absorción exacta, Monte Carlo, Morris, cobertura, hipótesis, CSV y HTML"]
  E6 --> E7["7. Calibración: conteos reales, actualización conjugada"]
  E7 -.-> E3
```

| Étape | Technique | Pourquoi celle-ci et pas une autre | Source |
|---|---|---|---|
| 0. Inventaire | Mesurer chaque fichier (lignes, octets, tokens ≈ octets/3,5, F17) et répartir la lecture en lots d’au plus 50 000 tokens, par priorité et par dossier | La taille du dépôt décide de la façon de le lire : un petit se lit en entier ; dans un grand, d’abord routes, formulaires, styles et schéma, et du reste seulement l’index. Tout lire n’améliore pas le rappel et consomme le contexte dont le modèle aura besoin ensuite. | — |
| 1. Exploration | D’abord un index structurel, puis une lecture ciblée, un lot par sous-agent avec un contexte propre ; `archivo:línea` avec extrait, toujours | Le graphe du code améliore la localisation (92,7 % au niveau du fichier). L’agent principal ne lit que le JSON compact de chaque lot. Sans preuve, l’agent invente des règles plausibles : dans le cas Volutus, trois se sont révélées fausses. | LocAgent, RepoGraph |
| 1. Candidats | Une recherche par règles fixes des endroits où un parcours échoue (erreurs interceptées, 4xx et 5xx, attentes, validations, scripts tiers), depuis les entrées de la question et en suivant leurs imports. L’explorateur répond à chacun | Un LLM qui lit librement saute des frictions : lors de l’exécution d’acceptation, il en a trouvé 7 sur 14. Une liste fermée transforme l’oubli en réponse en attente. La liste dit où regarder, pas qu’il y a un problème. | Humanish (chaque soupçon est résolu) |
| 2. Découvertes | Union déterministe des lots : on déduplique par id ou par citation, et ce qui n’a pas de preuve n’entre pas | Deux explorateurs peuvent voir la même chose ; l’union ne peut pas dépendre de l’ordre dans lequel ils finissent. Les découvertes sont la graine des personnes, des objectifs et du scénario du rendu. | — |
| 3. Variables | Le code donne le support et les contraintes (probabilité 0) | Le code montre le possible, pas le probable. Laisser le LLM inventer le domaine mélange les deux. | Cas Volutus |
| 3. Probabilités | Des ancres publiques pour les marginales ; pour le reste, le LLM **verbalise** p10, p50 et p90 en K = 5 appels indépendants, réunis dans un mélange (F3) | Le LLM décrit une distribution mieux qu’il n’en tire des échantillons. La verbalisation s’ancre à la forme de la question, il vaut donc mieux lui donner des preuves. Le mélange d’a priori peut être mis à jour. | Meister et al. (NAACL 2025), Evi-DA (2026), AutoElicit (ICML 2025) |
| 3. Personnes | Neuf dimensions de base (genre, âge, NSE, niveau technologique, lieu, objectif, besoin, appareil et écran) comme variables du réseau, avec des dépendances déclarées que `validar` vérifie. Le niveau technologique abaisse les probabilités avec des multiplicateurs qui sont des a priori avec plage. | Si l’objectif est tiré sans regarder le NSE, les combinaisons sortent avec le produit des marginales et des personnes sans sens apparaissent. Le réseau conditionnel l’empêche par construction. Avec les multiplicateurs comme paramètres, Morris dit combien pèse cette supposition. | — |
| 3. Profils | Partition du réseau en régions avec une masse ; la fiche est le mode séquentiel des dimensions | Le profil opérationnel : tester en proportion de l’usage. La fiche est toujours une personne qui existe dans la population. | Musa (1993) |
| 3b. Cohérence | Contraintes (P = 0), bornes avec la tolérance de 3σ de F12 (F18) et trois relecteurs indépendants qui signalent les combinaisons sans sens ; seul compte ce qu’au moins deux signalent | L’impossible vient du code et l’improbable des ancres ou des a priori. Le jugement d’un LLM sert à signaler une combinaison étrange, pas à lui donner un nombre : les relecteurs ne changent pas de chiffres, et l’agent transforme chaque signalement en contrainte, en borne ou en dépendance. | — |
| 4. Rendu et champs | Playwright dans quelques tailles qui couvrent au moins 90 % de la population, et un champ d’attention par écran (F16) : saillance par aire et contraste, décroissance avec le défilement, biais vers la gauche et choix de Luce | Le code ne dit pas où se trouve un bouton dans chaque taille ni si quelque chose le masque ; le rendu, si. F16 a quatre paramètres avec plage, donc P(trouve) entre dans l’incertitude et dans Morris, ce que ne permet pas un jugement sur la capture. | Luce (1959) ; WCAG 2 (contraste) ; les études de défilement et de regard de NN/g, comme ancres de r et β |
| 5. Parcours | Chaîne de Markov d’usage. L’action est tirée au sort, la conséquence vient du code et la perception, des 4 questions du parcours cognitif. | Les LLM devinent 11,86 % des actions réelles et achètent trop. Le parcours cognitif avec des LLM trouve de vrais problèmes même s’il n’imite pas une personne. | Whittaker et Thomason (1994) ; ShopCART (Lu et al. 2025) ; Wharton et al. |
| 5. Objectifs | Chaque dénouement se lit par rapport à l’objectif de l’utilisateur : atteint, autre parcours, autre objectif ou rien | Un contact n’est pas un succès si la personne venait pour autre chose, et arriver par WhatsApp n’est pas la même chose que se perdre. Séparer les quatre catégories montre pour qui le parcours prévu échoue. | — |
| 5b. Vérification | Une expérience à deux bras dans le navigateur, le parcours normal et le parcours avec la condition, trois fois chacun et avec un scénario fixe | Que le code cité existe ne prouve pas que la friction se produise. Le bras normal sert de témoin : sans lui, un scénario cassé passerait pour une friction. Répéter sépare ce qui arrive toujours de ce qui est instable. | Gauntlet (répéter chaque constat et le classer) |
| 5c. Contagion (facultative) | Une cascade indépendante entre cohortes : chaque dénouement laisse une opinion, celui qui l’a peut la raconter et celui qui arrive ensuite l’apporte comme `opinion_previa`. Influence et susceptibilité séparées, homophilie explicite et un a priori propre pour le bon et pour le mauvais. F19 et F20 sont exactes ou de champ moyen, et une simulation d’agents les vérifie à chaque exécution | Le bouche-à-oreille change qui arrive et avec quelle idée, et la chaîne peut le lire. La cascade indépendante donne à chaque personne une seule chance de convaincre chaque autre, avec une probabilité propre. Sans homophilie, la ressemblance entre ceux qui se parlent passerait pour de la contagion. | Kempe, Kleinberg et Tardos (2003) ; Aral et Walker (2012) ; Aral, Muchnik et Sundararajan (2009) ; East, Hammond et Wright (2007) |
| 6. Utilisateurs | D’abord la structure (tirage avec graine), ensuite le récit. Couverture par paires avec contraintes (AETG) et poids p/q. | Plus le LLM invente sur une personne, plus il la biaise. Entre 50 et 97 % des défaillances apparaissent avec un ou deux facteurs. | « LLM Generated Persona is a Promise with a Catch » (NeurIPS 2025) ; Kuhn et Wallace (2004), NIST |
| 6. Résultats | Absorption exacte par utilisateur (F7), Monte Carlo sur les paramètres (F9), Morris (F10), robustesse de l’ordre (F11), hypothèses comme changements de paramètres | Simuler des milliers d’utilisateurs avec un LLM pour l’agrégat coûte cher et n’est pas reproductible. Morris d’abord, Sobol si nécessaire. | Saltelli ; JASSS 17(3):11 |
| 7. Calibrage | Bêta-binomiale et Dirichlet-multinomiale avec des comptages sans données personnelles (F14) | La différence entre a priori et a posteriori mesure combien le résultat dépendait des suppositions | — |

## Ce qui a été écarté

| Alternative | Pourquoi pas |
|---|---|
| Des poids à l’œil, comme dans la v0 de Volutus | L’ordre des résultats dépendait des poids attribués |
| Des poids uniformes | C’est le modèle nul ; il sert de comparaison, pas d’a priori |
| Demander au LLM de générer des utilisateurs ou des personnes entières | Cela homogénéise et biaise |
| Un essaim d’agents qui décide de chaque clic, comme MiroFish ou UXAgent | Coûteux (croît avec agents × tours), non reproductible et sans validation publiée |
| Lire tout le dépôt sans index | Coûteux, et cela n’améliore pas le rappel |
| Des dimensions indépendantes entre elles | Il en sort des personnes sans sens, comme une personne de NSE bas avec l’objectif d’une personne de NSE élevé |
| Le mode de chaque dimension comme fiche | Il peut réunir des morceaux de sous-groupes différents et décrire quelqu’un que personne n’est |
| Laisser un LLM décider de l’avis de chaque personne, comme dans un essaim | Les agents de langage tendent au consensus et à l’information correcte, même quand on leur demande autre chose (Chuang et al., 2024). En outre, ce n’est pas reproductible |
| Un rendu par profil | Beaucoup de captures et aucune carte partageable. Avec quelques tailles qui couvrent la masse, chaque utilisateur utilise la plus proche de son appareil et de sa classe de breakpoint. |

## Ce qu’on peut affirmer et ce qu’on ne peut pas

- **Avec vérification :** que la friction se produit dans ces conditions. Pas combien de personnes les ont.
- **Avec contagion :** combien le modèle change si les opinions circulent, avec son intervalle, et quelle friction se raconte le plus en mal. Pas la taille du bouche-à-oreille réel : combien on raconte et combien cela convainc sont des a priori tant qu’ils ne sont pas calibrés.
- **Oui :** quelles frictions existent (avec preuves), leur **ordre** et leur robustesse, qui les subit, combien le modèle change si le code change (hypothèses) et quelle supposition vaut la peine d’être mesurée d’abord (Morris).
- **Pas sans données :** les niveaux absolus (combien prennent contact, combien partent). Ils viennent d’a priori d’intention que le code ne peut pas renseigner. On les présente comme un a priori avec intervalle.
- **Avec rendu :** où se trouve chaque élément dans chaque taille, et si quelque chose le masque, c’est une mesure. P(trouve) est un modèle avec des a priori : son ordre entre éléments et tailles vaut plus que son niveau.

## Élicitation : quoi donner à l’agent `elicitador`

Pour chaque paramètre sans ancre, le message contient quatre choses :

1. **Id et définition exacte :** de qui est la probabilité et conditionnée à quoi.
2. **Preuve :** `archivo:línea` avec son extrait, et l’ancre si elle renseigne quelque chose.
3. **Contexte :** produit, pays, public et question de l’exécution.
4. **Le format de sortie**, qui se trouve dans l’agent lui-même.

Les K appels partent en parallèle et sans réponses précédentes : si l’un voit l’autre, ils ne sont plus indépendants. Avec une divergence de Jensen-Shannon au-dessus de 0,05, la définition est généralement ambiguë. Précisez-la avant de faire la moyenne.

## Critères du PoC

D’après l’[étude de faisabilité](../../../docs/viabilidad.md#criterios-para-un-poc) du dépôt :

- rappel des règles et des variables ≥ 80 %, par rapport à une annotation manuelle ;
- précision des preuves ≥ 95 % (`statfish evidencia`) ;
- divergence de Jensen-Shannon ≤ 0,05 entre élicitations ;
- les frictions vérifiables, confirmées dans un navigateur (`statfish-comprobar`) ;
- 100 % des paires et des arcs, et ≥ 90 % des surfaces par classe ;
- coût ≤ 10 USD et ≤ 30 min par exécution sur un dépôt d’environ 2 Mo.
