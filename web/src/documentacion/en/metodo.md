# The method: why each stage

Statfish separates three things. The code fixes what is **possible** (support and constraints). The anchors and the priors fix what is **probable**. The data, when they exist, **correct** (calibration).

The LLM is used where it performs: reading code, verbalizing distributions, judging the perception of a step and writing the story. It is not used where it fails: sampling users and predicting actions.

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

| Stage | Technique | Why this one and not another | Source |
|---|---|---|---|
| 0. Inventory | Measure each file (lines, bytes, tokens ≈ bytes/3.5, F17) and split the reading into batches of at most 50,000 tokens, by priority and folder | The size of the repo decides how it is read: a small one is read whole; in a large one, first routes, forms, styles and schema, and of the rest only the index. Reading everything does not improve recall and uses up the context that is needed later for the model. | — |
| 1. Exploration | First a structural index and then targeted reading, one batch per subagent with a clean context; `archivo:línea` with an excerpt, always | The code graph improves localization (92.7% at file level). The main agent only reads the compact JSON of each batch. Without evidence, the agent invents plausible rules: in the Volutus case, three turned out to be false. | LocAgent, RepoGraph |
| 1. Candidates | A search with fixed rules for the places where a flow fails (caught errors, 4xx and 5xx, waits, validations, third-party scripts), from the entry points of the question and following their imports. The explorer answers each one | An LLM reading freely skips frictions: in the acceptance run it found 7 of 14. A closed list turns forgetting into a pending answer. The list says where to look, not that there is a problem. | Humanish (each suspicion gets resolved) |
| 2. Discoveries | Deterministic merge of the batches: deduplicated by id or by citation, and whatever has no evidence does not get in | Two explorers can see the same thing; the merge cannot depend on the order in which they finish. The discoveries are the seed of the people, the goals and the rendering script. | — |
| 3. Variables | The code gives the support and the constraints (probability 0) | The code shows what is possible, not what is probable. Letting the LLM invent the domain mixes the two. | Volutus case |
| 3. Probabilities | Public anchors for the marginals; for the rest, the LLM **verbalizes** p10, p50 and p90 in K = 5 independent calls, which are joined in a mixture (F3) | The LLM describes a distribution better than it samples from it. Verbalization anchors to the form of the question, so it is worth giving it evidence. The mixture of priors can be updated. | Meister et al. (NAACL 2025), Evi-DA (2026), AutoElicit (ICML 2025) |
| 3. People | Nine base dimensions (gender, age, SES, technology level, location, goal, need, device and screen) as variables of the network, with declared dependencies that `validar` verifies. The technology level lowers the probabilities with multipliers that are priors with a range. | If the goal is drawn without looking at SES, the combinations come out with the product of the marginals and people that make no sense appear. The conditional network prevents it by construction. With the multipliers as parameters, Morris says how much that assumption weighs. | — |
| 3. Profiles | Partition of the network into regions with mass; the card is the sequential mode of the dimensions | The operational profile: test in proportion to use. The card is always a person who exists in the population. | Musa (1993) |
| 3b. Coherence | Constraints (P = 0), bounds with the 3σ tolerance of F12 (F18) and three independent reviewers who flag combinations that make no sense; only what at least two flag counts | The impossible comes from the code and the improbable from anchors or priors. An LLM’s judgment serves to flag an odd combination, not to put a number on it: the reviewers do not change figures, and the agent turns each flag into a constraint, a bound or a dependency. | — |
| 4. Rendering and fields | Playwright at a few sizes that cover at least 90% of the population, and an attention field per screen (F16): salience by area and contrast, decay with scroll, leftward bias and Luce’s choice | The code does not say where a button sits at each size or whether something covers it; the renderer does. F16 has four parameters with a range, so P(finds) enters the uncertainty and Morris, which a judgment about the screenshot does not allow. | Luce (1959); WCAG 2 (contrast); NN/g’s scroll and gaze studies, as anchors for r and β |
| 5. Flows | Markov usage chain. The action is drawn, the consequence comes from the code and the perception from the 4 questions of the cognitive walkthrough. | LLMs get 11.86% of real actions right and buy too much. The cognitive walkthrough with LLMs finds real problems even though it does not imitate a person. | Whittaker and Thomason (1994); ShopCART (Lu et al. 2025); Wharton et al. |
| 5. Goals | Each outcome is read against the user’s goal: reaches it, another path, another goal or nothing | A contact is not a success if the person came for something else, and getting there by WhatsApp is not the same as getting lost. Separating the four categories shows whom the intended flow fails. | — |
| 5b. Check | A two-arm experiment in the browser, the normal flow and the flow with the condition, three times each and with a fixed script | That the cited code exists does not prove that the friction happens. The normal arm acts as a control: without it, a broken script would pass for a friction. Repeating separates what always happens from what is unstable. | Gauntlet (repeat each finding and classify it) |
| 5c. Contagion (optional) | An independent cascade between cohorts: each outcome leaves an opinion, whoever holds it can tell it, and whoever arrives later brings it as `opinion_previa`. Influence and susceptibility separately, explicit homophily and its own prior for the good and for the bad. F19 and F20 are exact or mean-field, and an agent simulation checks them in each run | Word of mouth changes who arrives and with what idea, and the chain can read that. The independent cascade gives each person a single chance to convince each other person, with its own probability. Without homophily, the similarity between those who talk would pass for contagion. | Kempe, Kleinberg and Tardos (2003); Aral and Walker (2012); Aral, Muchnik and Sundararajan (2009); East, Hammond and Wright (2007) |
| 6. Users | First the structure (seeded draw) and then the story. Pairwise coverage with constraints (AETG) and p/q weights. | The more the LLM invents about a person, the more biased it gets. Between 50 and 97% of failures appear with one or two factors. | “LLM Generated Persona is a Promise with a Catch” (NeurIPS 2025); Kuhn and Wallace (2004), NIST |
| 6. Results | Exact absorption per user (F7), Monte Carlo over the parameters (F9), Morris (F10), robustness of the order (F11), hypotheses as parameter changes | Simulating thousands of users with an LLM for the aggregate is expensive and not reproducible. Morris first, Sobol if needed. | Saltelli; JASSS 17(3):11 |
| 7. Calibration | Beta-binomial and Dirichlet-multinomial with counts without personal data (F14) | The difference between prior and posterior measures how much the result depended on the assumptions | — |

## What was discarded

| Alternative | Why not |
|---|---|
| Eyeballed weights, as in Volutus v0 | The order of the results depended on the weights assigned |
| Uniform weights | It is the null model; it serves as a comparison, not as a prior |
| Asking the LLM to generate whole users or personas | It homogenizes and biases |
| A swarm of agents that decides each click, like MiroFish or UXAgent | Expensive (grows with agents × rounds), not reproducible and with no published validation |
| Reading the whole repo without an index | Expensive, and it does not improve recall |
| Dimensions independent of each other | People that make no sense come out, such as one with low SES and the goal of one with high SES |
| The mode of each dimension as the card | It can join pieces of different subgroups and describe someone nobody is |
| Letting an LLM decide what each person thinks, as in a swarm | Language agents tend toward consensus and correct information, even when asked otherwise (Chuang et al., 2024). Besides, it is not reproducible |
| One rendering per profile | Many screenshots and no shareable map. With a few sizes that cover the mass, each user uses the closest one for their device and breakpoint class. |

## What can be claimed and what cannot

- **With a check:** that the friction happens under those conditions. Not how many people have them.
- **With contagion:** how much the model changes if opinions circulate, with its interval, and which friction is talked about most against the product. Not the size of real word of mouth: how much is told and how much it convinces are priors until calibrated.
- **Yes:** which frictions exist (with evidence), their **order** and their robustness, who suffers them, how much the model changes if the code changes (hypotheses) and which assumption is worth measuring first (Morris).
- **Not without data:** the absolute levels (how many get in touch, how many leave). They come from intention priors that the code cannot inform. They are presented as a prior with an interval.
- **With rendering:** where each element sits at each size, and whether something covers it, is a measurement. P(finds) is a model with priors: its order across elements and sizes is worth more than its level.

## Elicitation: what to give the `elicitador` agent

For each parameter without an anchor, the message carries four things:

1. **Id and exact definition:** whose probability it is and conditioned on what.
2. **Evidence:** `archivo:línea` with its excerpt, and the anchor if it informs something.
3. **Context:** product, country, audience and question of the run.
4. **The output format**, which is in the agent itself.

The K calls go in parallel and without previous answers: if one sees another, they are no longer independent. With the Jensen-Shannon divergence above 0.05, the definition is usually ambiguous. Make it precise before averaging.

## PoC criteria

From the repo’s [feasibility analysis](../../../docs/viabilidad.md#criterios-para-un-poc):

- recall of rules and variables ≥ 80%, against a manual annotation;
- precision of the evidence ≥ 95% (`statfish evidencia`);
- Jensen-Shannon divergence ≤ 0.05 between elicitations;
- the checkable frictions, confirmed in a browser (`statfish-comprobar`);
- 100% of pairs and arcs, and ≥ 90% of surfaces per class;
- cost ≤ USD 10 and ≤ 30 min per run on a repo of about 2 MB.
