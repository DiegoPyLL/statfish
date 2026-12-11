# Sources: anchors and literature

## Anchor registry

They live in `datos/anclas/<fuente>/<país>/<periodo>.toml`. Each file groups the anchors of one source, one country and one period:

```toml
fuente = "statcounter"
titulo_fuente = "StatCounter Global Stats"
pais = "CL"
pais_nombre = "chile"            # for the URL template
periodo = "2026-10"
consultado = 2026-11-20          # when it was read
vigencia_meses = 6               # how long it lasts before it has to be looked up again
unidad = "%"

[[anclas]]
id = "statcounter-CL-plataforma-2026-10"
titulo = "Plataforma (escritorio, celular, tablet), Chile, oct-2026"
url = "https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/chile"
plantilla_url = "https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/{pais_nombre}"
valores = { escritorio = 50.05, movil = 49.12, tablet = 0.84 }   # as published
```

**Resolution order** for each weight:

1. A current anchor from the registry for the country and the period: `statfish anclas --pais CL`.
2. If it is missing or has expired, the agent looks it up with its `plantilla_url`, saves the copy in the run’s `anclas/` with this same format and proposes adding it to the plugin’s registry.
3. If there is no public source, a prior from K independent elicitations, marked as a prior in the report.

The run keeps a copy of each anchor it uses (`statfish anclas --corrida <corrida> --copiar`), so it can be reproduced even if the registry changes. The engine never accesses the network: the agent does the lookups and they are saved.

### Initial anchors

All of them were looked up for the Volutus case on 2026-11-20:

| Id | What | Validity |
|---|---|---|
| `statcounter-CL-plataforma-2026-10` | Desktop, phone and tablet in Chile | 6 months |
| `statcounter-CL-sistema-movil-2026-10` | Android and iOS in Chile | 6 months |
| `statcounter-CL-sistema-escritorio-2026-10` | Windows, macOS and Linux in Chile | 6 months |
| `statcounter-CL-navegador-2026-10` | Browsers in Chile, all platforms | 6 months |
| `sii-CL-empresas-tamano-2024` | Companies with sales, by size (SII) | 12 months |
| `ine-CL-empresas-activas-2025` | Active companies (INE) | 12 months |
| `webmcp-estado-2026-11` | Status of WebMCP: origin trials and support | 2 months |

## Literature by technique

- **Operational profile and usage chain.**
  - Musa, “Operational profiles in software-reliability engineering”, IEEE Software, 1993.
  - [Whittaker and Thomason, 1994](https://www.site.uottawa.ca/~gvj/papers/Software%20Engineering%20IEEE%20Transactions%20on%201994%20Whittaker.pdf).
  - [Operational profile, ACM Computing Surveys](https://dl.acm.org/doi/abs/10.1145/2518106).
- **Verbalized distributions and mixing of priors.**
  - [Meister et al., NAACL 2025](https://arxiv.org/abs/2411.05403).
  - [Evi-DA](https://arxiv.org/pdf/2603.13305).
  - [AutoElicit, ICML 2025](https://arxiv.org/abs/2411.17284).
  - [Wisdom of the silicon crowd](https://www.science.org/doi/10.1126/sciadv.adp1528).
  - For scale-type answers: [SSR, Maier et al. 2025](https://arxiv.org/abs/2510.08338).
- **Synthetic personas, structure before story.**
  - [LLM Generated Persona is a Promise with a Catch, NeurIPS 2025](https://arxiv.org/abs/2503.16527).
  - [Review of 81 papers](https://arxiv.org/abs/2504.04927).
  - [Verbalized Sampling](https://arxiv.org/abs/2510.01171).
- **Combinatorial testing.** Kuhn and Wallace (2004); [Kuhn, NIST](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=910001).
- **Sensitivity.** Morris (1991); Saltelli; [JASSS 17(3):11](https://jasss.soc.surrey.ac.uk/17/3/11.html).
- **LLMs as users** (why they do not decide actions).
  - [ShopCART, Lu et al. 2025](https://arxiv.org/abs/2503.20749).
  - [UXAgent](https://arxiv.org/abs/2502.12561).
  - [Generative Agent Simulations of 1,000 People](https://arxiv.org/abs/2411.10109).
- **Cognitive walkthrough with LLMs.**
  - [Synthetic Cognitive Walkthrough](https://arxiv.org/pdf/2512.03568).
  - [GenderMag with agents](https://dl.acm.org/doi/full/10.1145/3801978).
- **Opinion and contagion.**
  - [Kempe, Kleinberg and Tardos, KDD 2003](https://www.cs.cornell.edu/home/kleinber/kdd03-inf.pdf): the independent cascade.
  - [Aral and Walker, Science 2012](https://pubmed.ncbi.nlm.nih.gov/22722253/): influence and susceptibility, separately.
  - [Aral, Muchnik and Sundararajan, PNAS 2009](https://www.pnas.org/doi/10.1073/pnas.0908800106): homophily can pass for contagion.
  - [East, Hammond and Wright, IJRM 2007](https://researchinnovation.kingston.ac.uk/en/publications/the-relative-incidence-of-positive-and-negative-word-of-mouth-a-m-2/): positive word of mouth is about 3 times more frequent than negative.
  - [East, Hammond and Lomax, IJRM 2008](https://ideas.repec.org/a/eee/ijrema/v25y2008i3p215-224.html): positive word of mouth usually moves the purchase probability more.
  - [Chuang et al., Findings of NAACL 2024](https://aclanthology.org/2024.findings-naacl.211/): language agents tend toward consensus, which is why they do not decide opinions.
  - [MiroFish](https://github.com/666ghj/MiroFish): the influence weight and the stance of each agent, as a reference. Its code is AGPL-3.0 and is not used.
- **Checking findings in a browser.**
  - [Humanish](https://github.com/danielgwilson/humanish): a benchmark with planted defects and each suspicion resolved.
  - [Gauntlet](https://github.com/jesposito/gauntlet): repeat each finding and classify it.
- **Code and agents.**
  - [LocAgent](https://arxiv.org/abs/2503.09089).
  - [RepoGraph](https://github.com/ozyyshr/RepoGraph).
  - [AutoE2E](https://arxiv.org/abs/2408.01894).
- **Comparison with swarms.**
  - [MiroFish](https://github.com/666ghj/MiroFish).
  - [WPP’s test](https://cms.research.wpp.com/?research_feed=mirofish-is-swarm-intelligence-worth-the-cloud-bill).

The full list, with the context of each one, is in `docs/viabilidad.md#fuentes` of the repo.
