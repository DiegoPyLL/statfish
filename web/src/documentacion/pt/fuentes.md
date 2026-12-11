# Fontes: âncoras e literatura

## Registro de âncoras

Vivem em `datos/anclas/<fuente>/<país>/<periodo>.toml`. Cada arquivo agrupa as âncoras de uma fonte, um país e um período:

```toml
fuente = "statcounter"
titulo_fuente = "StatCounter Global Stats"
pais = "CL"
pais_nombre = "chile"            # para o modelo de URL
periodo = "2026-10"
consultado = 2026-11-20          # quando foi lida
vigencia_meses = 6               # quanto dura antes de consultá-la de novo
unidad = "%"

[[anclas]]
id = "statcounter-CL-plataforma-2026-10"
titulo = "Plataforma (escritorio, celular, tablet), Chile, oct-2026"
url = "https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/chile"
plantilla_url = "https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/{pais_nombre}"
valores = { escritorio = 50.05, movil = 49.12, tablet = 0.84 }   # tal como são publicados
```

**Ordem de resolução** de cada peso:

1. Uma âncora vigente do registro para o país e o período: `statfish anclas --pais CL`.
2. Se faltar ou tiver vencido, o agente a consulta com a sua `plantilla_url`, guarda a cópia em `anclas/` da execução com este mesmo formato e propõe somá-la ao registro do plugin.
3. Se não houver fonte pública, um prior de K elicitações independentes, marcado como prior no relatório.

A execução guarda uma cópia de cada âncora que usa (`statfish anclas --corrida <corrida> --copiar`), então pode ser reproduzida mesmo que o registro mude. O motor nunca acessa a rede: as consultas são feitas pelo agente e ficam guardadas.

### Âncoras iniciais

Todas foram consultadas para o caso Volutus em 2026-11-20:

| Id | O quê | Validade |
|---|---|---|
| `statcounter-CL-plataforma-2026-10` | Desktop, celular e tablet no Chile | 6 meses |
| `statcounter-CL-sistema-movil-2026-10` | Android e iOS no Chile | 6 meses |
| `statcounter-CL-sistema-escritorio-2026-10` | Windows, macOS e Linux no Chile | 6 meses |
| `statcounter-CL-navegador-2026-10` | Navegadores no Chile, todas as plataformas | 6 meses |
| `sii-CL-empresas-tamano-2024` | Empresas com vendas por porte (SII) | 12 meses |
| `ine-CL-empresas-activas-2025` | Empresas ativas (INE) | 12 meses |
| `webmcp-estado-2026-11` | Estado do WebMCP: origin trials e suporte | 2 meses |

## Literatura por técnica

- **Perfil operacional e cadeia de uso.**
  - Musa, “Operational profiles in software-reliability engineering”, IEEE Software, 1993.
  - [Whittaker e Thomason, 1994](https://www.site.uottawa.ca/~gvj/papers/Software%20Engineering%20IEEE%20Transactions%20on%201994%20Whittaker.pdf).
  - [Perfil operacional, ACM Computing Surveys](https://dl.acm.org/doi/abs/10.1145/2518106).
- **Distribuições verbalizadas e mistura de priors.**
  - [Meister et al., NAACL 2025](https://arxiv.org/abs/2411.05403).
  - [Evi-DA](https://arxiv.org/pdf/2603.13305).
  - [AutoElicit, ICML 2025](https://arxiv.org/abs/2411.17284).
  - [Wisdom of the silicon crowd](https://www.science.org/doi/10.1126/sciadv.adp1528).
  - Para respostas tipo escala: [SSR, Maier et al. 2025](https://arxiv.org/abs/2510.08338).
- **Personas sintéticas, estrutura antes do relato.**
  - [LLM Generated Persona is a Promise with a Catch, NeurIPS 2025](https://arxiv.org/abs/2503.16527).
  - [Revisão de 81 artigos](https://arxiv.org/abs/2504.04927).
  - [Verbalized Sampling](https://arxiv.org/abs/2510.01171).
- **Testes combinatórios.** Kuhn e Wallace (2004); [Kuhn, NIST](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=910001).
- **Sensibilidade.** Morris (1991); Saltelli; [JASSS 17(3):11](https://jasss.soc.surrey.ac.uk/17/3/11.html).
- **LLM como usuários** (por que não decidem ações).
  - [ShopCART, Lu et al. 2025](https://arxiv.org/abs/2503.20749).
  - [UXAgent](https://arxiv.org/abs/2502.12561).
  - [Generative Agent Simulations of 1,000 People](https://arxiv.org/abs/2411.10109).
- **Percurso cognitivo com LLM.**
  - [Synthetic Cognitive Walkthrough](https://arxiv.org/pdf/2512.03568).
  - [GenderMag com agentes](https://dl.acm.org/doi/full/10.1145/3801978).
- **Opinião e contágio.**
  - [Kempe, Kleinberg e Tardos, KDD 2003](https://www.cs.cornell.edu/home/kleinber/kdd03-inf.pdf): a cascata independente.
  - [Aral e Walker, Science 2012](https://pubmed.ncbi.nlm.nih.gov/22722253/): influência e suscetibilidade, separadamente.
  - [Aral, Muchnik e Sundararajan, PNAS 2009](https://www.pnas.org/doi/10.1073/pnas.0908800106): a homofilia pode se passar por contágio.
  - [East, Hammond e Wright, IJRM 2007](https://researchinnovation.kingston.ac.uk/en/publications/the-relative-incidence-of-positive-and-negative-word-of-mouth-a-m-2/): o boca a boca positivo é cerca de 3 vezes mais frequente que o negativo.
  - [East, Hammond e Lomax, IJRM 2008](https://ideas.repec.org/a/eee/ijrema/v25y2008i3p215-224.html): o positivo costuma mover mais a probabilidade de compra.
  - [Chuang et al., Findings of NAACL 2024](https://aclanthology.org/2024.findings-naacl.211/): os agentes de linguagem tendem ao consenso, por isso não decidem opiniões.
  - [MiroFish](https://github.com/666ghj/MiroFish): o peso de influência e a postura de cada agente, como referência. O seu código é AGPL-3.0 e não é usado.
- **Verificar achados em um navegador.**
  - [Humanish](https://github.com/danielgwilson/humanish): uma bancada com defeitos plantados e cada suspeita resolvida.
  - [Gauntlet](https://github.com/jesposito/gauntlet): repetir cada achado e classificá-lo.
- **Código e agentes.**
  - [LocAgent](https://arxiv.org/abs/2503.09089).
  - [RepoGraph](https://github.com/ozyyshr/RepoGraph).
  - [AutoE2E](https://arxiv.org/abs/2408.01894).
- **Comparação com enxames.**
  - [MiroFish](https://github.com/666ghj/MiroFish).
  - [Teste da WPP](https://cms.research.wpp.com/?research_feed=mirofish-is-swarm-intelligence-worth-the-cloud-bill).

A lista completa, com o contexto de cada uma, está em `docs/viabilidad.md#fuentes` do repositório.
