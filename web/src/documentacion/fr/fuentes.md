# Sources : ancres et littérature

## Registre des ancres

Elles se trouvent dans `datos/anclas/<fuente>/<país>/<periodo>.toml`. Chaque fichier regroupe les ancres d’une source, d’un pays et d’une période :

```toml
fuente = "statcounter"
titulo_fuente = "StatCounter Global Stats"
pais = "CL"
pais_nombre = "chile"            # pour le modèle d’URL
periodo = "2026-10"
consultado = 2026-11-20          # quand elle a été lue
vigencia_meses = 6               # combien de temps elle vaut avant d’être reconsultée
unidad = "%"

[[anclas]]
id = "statcounter-CL-plataforma-2026-10"
titulo = "Plataforma (escritorio, celular, tablet), Chile, oct-2026"
url = "https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/chile"
plantilla_url = "https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/{pais_nombre}"
valores = { escritorio = 50.05, movil = 49.12, tablet = 0.84 }   # tels que publiés
```

**Ordre de résolution** de chaque poids :

1. Une ancre valide du registre pour le pays et la période : `statfish anclas --pais CL`.
2. Si elle manque ou a expiré, l’agent la consulte avec sa `plantilla_url`, enregistre la copie dans `anclas/` de l’exécution avec ce même format et propose de l’ajouter au registre du plugin.
3. S’il n’y a pas de source publique, un a priori issu de K élicitations indépendantes, signalé comme a priori dans le rapport.

L’exécution garde une copie de chaque ancre qu’elle utilise (`statfish anclas --corrida <corrida> --copiar`), on peut donc la reproduire même si le registre change. Le moteur n’accède jamais au réseau : c’est l’agent qui fait les consultations, et elles restent enregistrées.

### Ancres initiales

Toutes ont été consultées pour le cas Volutus le 2026-11-20 :

| Id | Quoi | Validité |
|---|---|---|
| `statcounter-CL-plataforma-2026-10` | Ordinateur, mobile et tablette au Chili | 6 mois |
| `statcounter-CL-sistema-movil-2026-10` | Android et iOS au Chili | 6 mois |
| `statcounter-CL-sistema-escritorio-2026-10` | Windows, macOS et Linux au Chili | 6 mois |
| `statcounter-CL-navegador-2026-10` | Navigateurs au Chili, toutes plateformes | 6 mois |
| `sii-CL-empresas-tamano-2024` | Entreprises avec ventes, par taille (SII) | 12 mois |
| `ine-CL-empresas-activas-2025` | Entreprises actives (INE) | 12 mois |
| `webmcp-estado-2026-11` | État de WebMCP : origin trials et prise en charge | 2 mois |

## Littérature par technique

- **Profil opérationnel et chaîne d’usage.**
  - Musa, « Operational profiles in software-reliability engineering », IEEE Software, 1993.
  - [Whittaker et Thomason, 1994](https://www.site.uottawa.ca/~gvj/papers/Software%20Engineering%20IEEE%20Transactions%20on%201994%20Whittaker.pdf).
  - [Profil opérationnel, ACM Computing Surveys](https://dl.acm.org/doi/abs/10.1145/2518106).
- **Distributions verbalisées et mélange d’a priori.**
  - [Meister et al., NAACL 2025](https://arxiv.org/abs/2411.05403).
  - [Evi-DA](https://arxiv.org/pdf/2603.13305).
  - [AutoElicit, ICML 2025](https://arxiv.org/abs/2411.17284).
  - [Wisdom of the silicon crowd](https://www.science.org/doi/10.1126/sciadv.adp1528).
  - Pour les réponses sur une échelle : [SSR, Maier et al. 2025](https://arxiv.org/abs/2510.08338).
- **Personas synthétiques, la structure avant le récit.**
  - [LLM Generated Persona is a Promise with a Catch, NeurIPS 2025](https://arxiv.org/abs/2503.16527).
  - [Revue de 81 articles](https://arxiv.org/abs/2504.04927).
  - [Verbalized Sampling](https://arxiv.org/abs/2510.01171).
- **Tests combinatoires.** Kuhn et Wallace (2004) ; [Kuhn, NIST](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=910001).
- **Sensibilité.** Morris (1991) ; Saltelli ; [JASSS 17(3):11](https://jasss.soc.surrey.ac.uk/17/3/11.html).
- **LLM comme utilisateurs** (pourquoi ils ne décident pas des actions).
  - [ShopCART, Lu et al. 2025](https://arxiv.org/abs/2503.20749).
  - [UXAgent](https://arxiv.org/abs/2502.12561).
  - [Generative Agent Simulations of 1,000 People](https://arxiv.org/abs/2411.10109).
- **Parcours cognitif avec des LLM.**
  - [Synthetic Cognitive Walkthrough](https://arxiv.org/pdf/2512.03568).
  - [GenderMag avec des agents](https://dl.acm.org/doi/full/10.1145/3801978).
- **Opinion et contagion.**
  - [Kempe, Kleinberg et Tardos, KDD 2003](https://www.cs.cornell.edu/home/kleinber/kdd03-inf.pdf) : la cascade indépendante.
  - [Aral et Walker, Science 2012](https://pubmed.ncbi.nlm.nih.gov/22722253/) : influence et susceptibilité, séparément.
  - [Aral, Muchnik et Sundararajan, PNAS 2009](https://www.pnas.org/doi/10.1073/pnas.0908800106) : l’homophilie peut passer pour de la contagion.
  - [East, Hammond et Wright, IJRM 2007](https://researchinnovation.kingston.ac.uk/en/publications/the-relative-incidence-of-positive-and-negative-word-of-mouth-a-m-2/) : le bouche-à-oreille positif est environ 3 fois plus fréquent que le négatif.
  - [East, Hammond et Lomax, IJRM 2008](https://ideas.repec.org/a/eee/ijrema/v25y2008i3p215-224.html) : le positif fait en général davantage bouger la probabilité d’achat.
  - [Chuang et al., Findings of NAACL 2024](https://aclanthology.org/2024.findings-naacl.211/) : les agents de langage tendent au consensus, c’est pourquoi ils ne décident pas des opinions.
  - [MiroFish](https://github.com/666ghj/MiroFish) : le poids d’influence et la position de chaque agent, comme référence. Son code est sous AGPL-3.0 et n’est pas utilisé.
- **Vérifier des constats dans un navigateur.**
  - [Humanish](https://github.com/danielgwilson/humanish) : un banc d’essai avec des défauts plantés et chaque soupçon résolu.
  - [Gauntlet](https://github.com/jesposito/gauntlet) : répéter chaque constat et le classer.
- **Code et agents.**
  - [LocAgent](https://arxiv.org/abs/2503.09089).
  - [RepoGraph](https://github.com/ozyyshr/RepoGraph).
  - [AutoE2E](https://arxiv.org/abs/2408.01894).
- **Comparaison avec les essaims.**
  - [MiroFish](https://github.com/666ghj/MiroFish).
  - [Le test de WPP](https://cms.research.wpp.com/?research_feed=mirofish-is-swarm-intelligence-worth-the-cloud-bill).

La liste complète, avec le contexte de chaque référence, se trouve dans `docs/viabilidad.md#fuentes` du dépôt.
