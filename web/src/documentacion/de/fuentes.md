# Quellen: Anker und Literatur

## Register der Anker

Sie liegen in `datos/anclas/<fuente>/<país>/<periodo>.toml`. Jede Datei fasst die Anker einer Quelle, eines Landes und eines Zeitraums zusammen:

```toml
fuente = "statcounter"
titulo_fuente = "StatCounter Global Stats"
pais = "CL"
pais_nombre = "chile"            # für die URL-Vorlage
periodo = "2026-10"
consultado = 2026-11-20          # wann sie gelesen wurde
vigencia_meses = 6               # wie lange sie gilt, bevor sie neu abgefragt wird
unidad = "%"

[[anclas]]
id = "statcounter-CL-plataforma-2026-10"
titulo = "Plataforma (escritorio, celular, tablet), Chile, oct-2026"
url = "https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/chile"
plantilla_url = "https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/{pais_nombre}"
valores = { escritorio = 50.05, movil = 49.12, tablet = 0.84 }   # so wie veröffentlicht
```

**Auflösungsreihenfolge** jedes Gewichts:

1. Ein gültiger Anker aus dem Register für das Land und den Zeitraum: `statfish anclas --pais CL`.
2. Fehlt er oder ist er abgelaufen, fragt der Agent ihn über seine `plantilla_url` ab, legt die Kopie im Format oben in `anclas/` des Laufs ab und schlägt vor, ihn ins Register des Plugins aufzunehmen.
3. Gibt es keine öffentliche Quelle, ein Prior aus K unabhängigen Befragungen, im Bericht als Prior gekennzeichnet.

Der Lauf bewahrt eine Kopie jedes verwendeten Ankers auf (`statfish anclas --corrida <corrida> --copiar`), sodass er sich reproduzieren lässt, auch wenn sich das Register ändert. Die Engine greift nie aufs Netz zu: Die Abfragen macht der Agent, und sie bleiben gespeichert.

### Anfängliche Anker

Alle wurden für den Fall Volutus am 2026-11-20 abgefragt:

| Id | Was | Gültigkeit |
|---|---|---|
| `statcounter-CL-plataforma-2026-10` | Desktop, Handy und Tablet in Chile | 6 Monate |
| `statcounter-CL-sistema-movil-2026-10` | Android und iOS in Chile | 6 Monate |
| `statcounter-CL-sistema-escritorio-2026-10` | Windows, macOS und Linux in Chile | 6 Monate |
| `statcounter-CL-navegador-2026-10` | Browser in Chile, alle Plattformen | 6 Monate |
| `sii-CL-empresas-tamano-2024` | Unternehmen mit Umsatz nach Größe (SII) | 12 Monate |
| `ine-CL-empresas-activas-2025` | Aktive Unternehmen (INE) | 12 Monate |
| `webmcp-estado-2026-11` | Stand von WebMCP: Origin Trials und Unterstützung | 2 Monate |

## Literatur nach Technik

- **Operationales Profil und Nutzungskette.**
  - Musa, „Operational profiles in software-reliability engineering“, IEEE Software, 1993.
  - [Whittaker und Thomason, 1994](https://www.site.uottawa.ca/~gvj/papers/Software%20Engineering%20IEEE%20Transactions%20on%201994%20Whittaker.pdf).
  - [Operationales Profil, ACM Computing Surveys](https://dl.acm.org/doi/abs/10.1145/2518106).
- **Verbalisierte Verteilungen und Mischung von Priors.**
  - [Meister et al., NAACL 2025](https://arxiv.org/abs/2411.05403).
  - [Evi-DA](https://arxiv.org/pdf/2603.13305).
  - [AutoElicit, ICML 2025](https://arxiv.org/abs/2411.17284).
  - [Wisdom of the silicon crowd](https://www.science.org/doi/10.1126/sciadv.adp1528).
  - Für Antworten auf einer Skala: [SSR, Maier et al. 2025](https://arxiv.org/abs/2510.08338).
- **Synthetische Personas, Struktur vor Erzählung.**
  - [LLM Generated Persona is a Promise with a Catch, NeurIPS 2025](https://arxiv.org/abs/2503.16527).
  - [Übersicht über 81 Arbeiten](https://arxiv.org/abs/2504.04927).
  - [Verbalized Sampling](https://arxiv.org/abs/2510.01171).
- **Kombinatorisches Testen.** Kuhn und Wallace (2004); [Kuhn, NIST](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=910001).
- **Sensitivität.** Morris (1991); Saltelli; [JASSS 17(3):11](https://jasss.soc.surrey.ac.uk/17/3/11.html).
- **LLMs als Nutzer** (warum sie keine Aktionen entscheiden).
  - [ShopCART, Lu et al. 2025](https://arxiv.org/abs/2503.20749).
  - [UXAgent](https://arxiv.org/abs/2502.12561).
  - [Generative Agent Simulations of 1,000 People](https://arxiv.org/abs/2411.10109).
- **Cognitive Walkthrough mit LLMs.**
  - [Synthetic Cognitive Walkthrough](https://arxiv.org/pdf/2512.03568).
  - [GenderMag mit Agenten](https://dl.acm.org/doi/full/10.1145/3801978).
- **Meinung und Ansteckung.**
  - [Kempe, Kleinberg und Tardos, KDD 2003](https://www.cs.cornell.edu/home/kleinber/kdd03-inf.pdf): die unabhängige Kaskade.
  - [Aral und Walker, Science 2012](https://pubmed.ncbi.nlm.nih.gov/22722253/): Einfluss und Empfänglichkeit, getrennt.
  - [Aral, Muchnik und Sundararajan, PNAS 2009](https://www.pnas.org/doi/10.1073/pnas.0908800106): Homophilie kann als Ansteckung durchgehen.
  - [East, Hammond und Wright, IJRM 2007](https://researchinnovation.kingston.ac.uk/en/publications/the-relative-incidence-of-positive-and-negative-word-of-mouth-a-m-2/): positive Mundpropaganda ist etwa 3-mal so häufig wie negative.
  - [East, Hammond und Lomax, IJRM 2008](https://ideas.repec.org/a/eee/ijrema/v25y2008i3p215-224.html): die positive bewegt die Kaufwahrscheinlichkeit meist stärker.
  - [Chuang et al., Findings of NAACL 2024](https://aclanthology.org/2024.findings-naacl.211/): Sprachagenten neigen zum Konsens, deshalb entscheiden sie keine Meinungen.
  - [MiroFish](https://github.com/666ghj/MiroFish): das Einflussgewicht und die Haltung jedes Agenten, als Referenz. Sein Code steht unter AGPL-3.0 und wird nicht verwendet.
- **Befunde in einem Browser prüfen.**
  - [Humanish](https://github.com/danielgwilson/humanish): ein Prüfstand mit eingebauten Fehlern, jeder Verdacht aufgelöst.
  - [Gauntlet](https://github.com/jesposito/gauntlet): jeden Befund wiederholen und einordnen.
- **Code und Agenten.**
  - [LocAgent](https://arxiv.org/abs/2503.09089).
  - [RepoGraph](https://github.com/ozyyshr/RepoGraph).
  - [AutoE2E](https://arxiv.org/abs/2408.01894).
- **Vergleich mit Schwärmen.**
  - [MiroFish](https://github.com/666ghj/MiroFish).
  - [Der Test von WPP](https://cms.research.wpp.com/?research_feed=mirofish-is-swarm-intelligence-worth-the-cloud-bill).

Die vollständige Liste, mit dem Kontext jedes Eintrags, steht in `docs/viabilidad.md#fuentes` des Repositorys.
