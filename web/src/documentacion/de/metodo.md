# Die Methode: warum jede Etappe

Statfish trennt drei Dinge. Der Code legt das **Mögliche** fest (Träger und Einschränkungen). Anker und Priors legen das **Wahrscheinliche** fest. Die Daten, wenn es sie gibt, **korrigieren** (Kalibrierung).

Das LLM wird dort eingesetzt, wo es etwas leistet: Code lesen, Verteilungen verbalisieren, die Wahrnehmung eines Schritts beurteilen und die Erzählung schreiben. Es wird nicht dort eingesetzt, wo es versagt: Nutzer ziehen und Aktionen vorhersagen.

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

| Etappe | Technik | Warum diese und keine andere | Quelle |
|---|---|---|---|
| 0. Inventar | Jede Datei messen (Zeilen, Bytes, Tokens ≈ Bytes/3,5, F17) und das Lesen in Batches von höchstens 50.000 Tokens aufteilen, nach Priorität und Ordner | Die Größe des Repositorys entscheidet, wie gelesen wird: Ein kleines wird ganz gelesen, bei einem großen zuerst Routen, Formulare, Styles und Schema, und vom Rest nur der Index. Alles zu lesen verbessert den Recall nicht und verbraucht den Kontext, der später für das Modell fehlt. | — |
| 1. Erkundung | Zuerst ein struktureller Index, dann gezieltes Lesen, ein Batch pro Subagent mit sauberem Kontext; `archivo:línea` mit Auszug, immer | Der Codegraph verbessert die Lokalisierung (92,7 % auf Dateiebene). Der Hauptagent liest nur das kompakte JSON jedes Batches. Ohne Belege erfindet der Agent plausible Regeln: Im Fall Volutus erwiesen sich drei als falsch. | LocAgent, RepoGraph |
| 1. Kandidaten | Eine Suche mit festen Regeln nach den Stellen, an denen ein Ablauf scheitert (abgefangene Fehler, 4xx und 5xx, Wartezeiten, Validierungen, fremde Skripte), ausgehend von den Einstiegen der Frage und ihren Imports folgend. Der Explorer beantwortet jeden | Ein frei lesendes LLM überspringt Reibungspunkte: Im Abnahmelauf fand es 7 von 14. Eine geschlossene Liste macht aus dem Vergessen eine offene Antwort. Die Liste sagt, wo man hinschauen soll, nicht dass es ein Problem gibt. | Humanish (jeder Verdacht wird aufgelöst) |
| 2. Entdeckungen | Deterministische Vereinigung der Batches: Dedupliziert wird nach Id oder Fundstelle, und was keinen Beleg hat, kommt nicht hinein | Zwei Explorer können dasselbe sehen; die Vereinigung darf nicht von der Reihenfolge abhängen, in der sie fertig werden. Die Entdeckungen sind der Keim der Personen, der Ziele und des Skripts für das Rendering. | — |
| 3. Variablen | Der Code liefert den Träger und die Einschränkungen (Wahrscheinlichkeit 0) | Der Code zeigt das Mögliche, nicht das Wahrscheinliche. Wenn das LLM die Domäne erfindet, vermischt es beides. | Fall Volutus |
| 3. Wahrscheinlichkeiten | Öffentliche Anker für die Randverteilungen; für den Rest **verbalisiert** das LLM p10, p50 und p90 in K = 5 unabhängigen Aufrufen, die zu einer Mischung zusammengeführt werden (F3) | Das LLM beschreibt eine Verteilung besser, als es aus ihr zieht. Die Verbalisierung orientiert sich an der Form der Frage, deshalb lohnt es sich, ihm Belege zu geben. Die Mischung von Priors lässt sich aktualisieren. | Meister et al. (NAACL 2025), Evi-DA (2026), AutoElicit (ICML 2025) |
| 3. Personen | Neun Basisdimensionen (Geschlecht, Alter, SES, technisches Niveau, Ort, Ziel, Bedarf, Gerät und Bildschirm) als Variablen des Netzes, mit deklarierten Abhängigkeiten, die `validar` prüft. Das technische Niveau senkt die Wahrscheinlichkeiten mit Multiplikatoren, die Priors mit Bereich sind. | Wird das Ziel gezogen, ohne auf den SES zu schauen, entstehen die Kombinationen aus dem Produkt der Randverteilungen, und es tauchen unsinnige Personen auf. Das bedingte Netz verhindert das per Konstruktion. Mit den Multiplikatoren als Parametern sagt Morris, wie viel diese Annahme wiegt. | — |
| 3. Profile | Aufteilung des Netzes in Regionen mit Masse; die Karte ist der sequenzielle Modus der Dimensionen | Das operationale Profil: im Verhältnis zur Nutzung testen. Die Karte ist immer eine Person, die in der Population existiert. | Musa (1993) |
| 3b. Kohärenz | Einschränkungen (P = 0), Schranken mit der Toleranz von 3σ aus F12 (F18) und drei unabhängige Prüfer, die unsinnige Kombinationen markieren; es zählt nur, was mindestens zwei markieren | Das Unmögliche kommt aus dem Code und das Unwahrscheinliche aus Ankern oder Priors. Das Urteil eines LLM taugt, um eine seltsame Kombination zu markieren, nicht, um ihr eine Zahl zu geben: Die Prüfer ändern keine Zahlen, und der Agent macht aus jeder Markierung eine Einschränkung, eine Schranke oder eine Abhängigkeit. | — |
| 4. Rendering und Felder | Playwright in wenigen Größen, die mindestens 90 % der Population abdecken, und ein Aufmerksamkeitsfeld pro Bildschirm (F16): Salienz nach Fläche und Kontrast, Abfall beim Scrollen, Linksneigung und Luce-Wahl | Der Code sagt nicht, wo ein Button in jeder Größe liegt oder ob etwas ihn verdeckt; das Rendering schon. F16 hat vier Parameter mit Bereich, sodass P(findet) in die Unsicherheit und in Morris eingeht, was ein Urteil über den Screenshot nicht erlaubt. | Luce (1959); WCAG 2 (Kontrast); die Scroll- und Blickstudien von NN/g, als Anker für r und β |
| 5. Abläufe | Markow-Kette der Nutzung. Die Aktion wird gezogen, die Folge kommt aus dem Code und die Wahrnehmung aus den 4 Fragen des Cognitive Walkthrough. | LLMs treffen 11,86 % der echten Aktionen und kaufen zu viel. Der Cognitive Walkthrough mit LLMs findet echte Probleme, auch wenn er keine Person nachahmt. | Whittaker und Thomason (1994); ShopCART (Lu et al. 2025); Wharton et al. |
| 5. Ziele | Jeder Ausgang wird am Ziel des Nutzers gemessen: erreicht, anderer Weg, anderes Ziel oder nichts | Ein Kontakt ist kein Erfolg, wenn die Person wegen etwas anderem kam, und per WhatsApp ankommen ist nicht dasselbe wie sich verirren. Die vier Kategorien zu trennen zeigt, bei wem der vorgesehene Ablauf scheitert. | — |
| 5b. Prüfung | Ein Experiment mit zwei Armen im Browser, der normale Ablauf und der Ablauf mit der Bedingung, je dreimal und mit festem Skript | Dass der zitierte Code existiert, beweist nicht, dass der Reibungspunkt auftritt. Der normale Arm dient als Kontrolle: Ohne ihn ginge ein kaputtes Skript als Reibungspunkt durch. Wiederholen trennt, was immer passiert, von dem, was instabil ist. | Gauntlet (jeden Befund wiederholen und einordnen) |
| 5c. Ansteckung (optional) | Eine unabhängige Kaskade zwischen Kohorten: Jeder Ausgang hinterlässt eine Meinung, wer sie hat, kann sie erzählen, und wer später kommt, bringt sie als `opinion_previa` mit. Einfluss und Empfänglichkeit getrennt, explizite Homophilie und ein eigener Prior für das Gute und für das Schlechte. F19 und F20 sind exakt oder Mean-Field, und eine Agentensimulation prüft sie in jedem Lauf | Mundpropaganda ändert, wer kommt und mit welcher Vorstellung, und das kann die Kette lesen. Die unabhängige Kaskade gibt jeder Person eine einzige Chance, jede andere zu überzeugen, mit eigener Wahrscheinlichkeit. Ohne Homophilie ginge die Ähnlichkeit zwischen denen, die miteinander reden, als Ansteckung durch. | Kempe, Kleinberg und Tardos (2003); Aral und Walker (2012); Aral, Muchnik und Sundararajan (2009); East, Hammond und Wright (2007) |
| 6. Nutzer | Zuerst die Struktur (Ziehung mit Seed), dann die Erzählung. Paarweise Abdeckung mit Einschränkungen (AETG) und Gewichten p/q. | Je mehr das LLM über eine Person erfindet, desto verzerrter wird sie. Zwischen 50 und 97 % der Fehler treten mit einem oder zwei Faktoren auf. | „LLM Generated Persona is a Promise with a Catch“ (NeurIPS 2025); Kuhn und Wallace (2004), NIST |
| 6. Ergebnisse | Exakte Absorption pro Nutzer (F7), Monte Carlo über die Parameter (F9), Morris (F10), Robustheit der Reihenfolge (F11), Hypothesen als Parameteränderungen | Tausende Nutzer mit LLMs für das Aggregat zu simulieren ist teuer und nicht reproduzierbar. Zuerst Morris, Sobol, wenn nötig. | Saltelli; JASSS 17(3):11 |
| 7. Kalibrierung | Beta-Binomial und Dirichlet-Multinomial mit Zählungen ohne personenbezogene Daten (F14) | Der Unterschied zwischen Prior und Posterior misst, wie stark das Ergebnis von den Annahmen abhing | — |

## Was verworfen wurde

| Alternative | Warum nicht |
|---|---|
| Gewichte nach Augenmaß, wie in der v0 von Volutus | Die Reihenfolge der Ergebnisse hing von den vergebenen Gewichten ab |
| Gleichmäßige Gewichte | Das ist das Nullmodell; es dient zum Vergleich, nicht als Prior |
| Das LLM ganze Nutzer oder Personen erzeugen lassen | Es vereinheitlicht und verzerrt |
| Ein Schwarm von Agenten, der jeden Klick entscheidet, wie MiroFish oder UXAgent | Teuer (wächst mit Agenten × Runden), nicht reproduzierbar und ohne veröffentlichte Validierung |
| Das ganze Repository ohne Index lesen | Teuer, und es verbessert den Recall nicht |
| Voneinander unabhängige Dimensionen | Es entstehen unsinnige Personen, etwa eine mit niedrigem SES und dem Ziel einer Person mit hohem SES |
| Der Modus jeder Dimension als Karte | Er kann Stücke verschiedener Untergruppen zusammenfügen und jemanden beschreiben, den es nicht gibt |
| Ein LLM entscheiden lassen, was jede Person meint, wie in einem Schwarm | Sprachagenten neigen zum Konsens und zur korrekten Information, auch wenn man etwas anderes verlangt (Chuang et al., 2024). Außerdem ist es nicht reproduzierbar |
| Ein Rendering pro Profil | Viele Screenshots und keine teilbare Karte. Mit wenigen Größen, die die Masse abdecken, nutzt jeder Nutzer die, die seinem Gerät und seiner Breakpoint-Klasse am nächsten kommt. |

## Was sich behaupten lässt und was nicht

- **Mit Prüfung:** dass der Reibungspunkt unter diesen Bedingungen auftritt. Nicht, wie viele Menschen diese Bedingungen haben.
- **Mit Ansteckung:** wie stark sich das Modell ändert, wenn Meinungen zirkulieren, mit seinem Intervall, und über welchen Reibungspunkt am meisten Negatives erzählt wird. Nicht das Ausmaß der echten Mundpropaganda: Wie viel erzählt wird und wie sehr es überzeugt, sind Priors, bis sie kalibriert sind.
- **Ja:** welche Reibungspunkte es gibt (mit Belegen), ihre **Reihenfolge** und ihre Robustheit, wen sie treffen, wie stark sich das Modell ändert, wenn sich der Code ändert (Hypothesen), und welche Annahme sich zuerst zu messen lohnt (Morris).
- **Nicht ohne Daten:** die absoluten Niveaus (wie viele Kontakt aufnehmen, wie viele gehen). Sie stammen aus Priors zur Absicht, über die der Code nichts sagen kann. Sie werden als Prior mit Intervall dargestellt.
- **Mit Rendering:** wo jedes Element in jeder Größe liegt und ob etwas es verdeckt, ist eine Messung. P(findet) ist ein Modell mit Priors: Seine Reihenfolge zwischen Elementen und Größen zählt mehr als sein Niveau.

## Befragung: was man dem Agenten `elicitador` gibt

Für jeden Parameter ohne Anker enthält die Nachricht vier Dinge:

1. **Id und genaue Definition:** wessen Wahrscheinlichkeit es ist und worauf sie bedingt ist.
2. **Beleg:** `archivo:línea` mit seinem Auszug und der Anker, falls er etwas aussagt.
3. **Kontext:** Produkt, Land, Zielgruppe und Frage des Laufs.
4. **Das Ausgabeformat**, das im Agenten selbst steht.

Die K Aufrufe laufen parallel und ohne vorherige Antworten: Sieht einer den anderen, sind sie nicht mehr unabhängig. Liegt die Jensen-Shannon-Divergenz über 0,05, ist die Definition meist mehrdeutig. Präzisiere sie, bevor du mittelst.

## Kriterien des PoC

Aus der [Machbarkeitsanalyse](../../../docs/viabilidad.md#criterios-para-un-poc) des Repositorys:

- Recall von Regeln und Variablen ≥ 80 %, gegenüber einer manuellen Annotation;
- Präzision der Belege ≥ 95 % (`statfish evidencia`);
- Jensen-Shannon-Divergenz ≤ 0,05 zwischen Befragungen;
- die prüfbaren Reibungspunkte, in einem Browser bestätigt (`statfish-comprobar`);
- 100 % der Paare und Bögen und ≥ 90 % der Oberflächen pro Klasse;
- Kosten ≤ 10 USD und ≤ 30 min pro Lauf in einem Repository von etwa 2 MB.
