# Feste Formeln

Jede Formel ist nur einmal in der Engine implementiert und hat einen Test mit bekannten Werten: F1 bis F15 in `tests/test_formulas.py`, F16 in `tests/test_visual.py`, F17 und F18 in `tests/test_personas.py` sowie F19 und F20 in `tests/test_contagio.py`. Ändert sich eine Formel, ändern sich die Bytes der Läufe: Erhöhe die Version der Engine.

| Id | Formel | Wo |
|---|---|---|
| F1 | **Beta aus (p10, p50, p90).** σ = (p90 − p10)/2,563 und var = min(σ², 0,95·m(1−m)), mit m = p50. Dann κ = m(1−m)/var − 1, α = max(mκ; 0,05) und β = max((1−m)κ; 0,05). Ist var = 0, bleibt der Parameter fest. | `incertidumbre.beta_desde` |
| F2 | **Dirichlet(κ·p).** κ je nach Quelle: Anker 200, Prior 12 (von 10 bis 15), Definition oder Code 1.000. Ein deklariertes `kappa` hat Vorrang. | `modelo.theta_sorteado` |
| F3 | **Mischung aus K Befragungen.** Jede ergibt eine Beta nach F1. p̄ ist der Mittelwert der K. Die Varianz der Mischung ist Mittel(var_k + m_k²) − p̄²: Sie addiert die jeder Befragung und die Streuung zwischen ihnen. κ ergibt sich über die Momente, mit der Obergrenze von F1. p10 und p90 sind die Quantile dieser Beta. Bei kategorialen gilt κ = Σ p̄(1−p̄)/Σ var − 1. | `incertidumbre.combinar_*` |
| F4 | **Ancestrales Sampling mit gemeinsamen Zufallszahlen.** Es gibt eine Gleichverteilte pro Zufallsvariable. Eine boolesche ist `true`, wenn u < p. Eine kategoriale nimmt den ersten Wert, dessen kumulierte Wahrscheinlichkeit u übersteigt. log p summiert den log jedes gewählten Werts oder, wenn es `transformar` gibt, die Summe der Rohwerte. | `red.generar_red` |
| F5 | **Importanzgewicht.** w = exp(log p − log q): wie viel Population ein Abdeckungsnutzer vertritt, gemessen daran, wie stark man aufblähen musste, um ihn zu finden. | `cobertura.cubrir_pares` |
| F6 | **Paarweise Abdeckung (gieriges AETG).** Das Universum der Paare wird mit N Nutzern des abgeflachten Netzes q geschätzt. In jeder Runde werden M Kandidaten aus q gezogen, und der erste, der die meisten neuen Paare abdeckt, wird gewählt. Es endet, wenn keine Paare übrig sind oder kein Kandidat etwas beiträgt. | `cobertura.cubrir_pares` |
| F7 | **Exakte Absorption.** Summe über Pfade mit begrenzter Tiefe. Wird sie überschritten, durch Zyklen oder lange Pfade, wird B = (I − Q)⁻¹R über Zustände gelöst, die um den letzten Reibungspunkt erweitert sind. | `cadena.Cadena.evaluar` |
| F8 | **Zurechnung.** Jeder zurechenbare Ausgang wird der letzten Reibungsregel des Pfads zugerechnet. Gab es Reibung, ändert sich der Ausgang von `con_friccion`: Kontakt wird zu Kontakt mit Reibung. Ohne Reibung auf dem Pfad wird nichts zugerechnet, außer einem Verlust, der als `sin_regla` bleibt, weil keine Regel ihn erklärt. | `cadena.Cadena._suma_por_caminos` |
| F9 | **Quantile aus S Ziehungen.** Für q ≤ 0,5 das Element ⌊q·S⌋ der sortierten Werte, für q > 0,5 das Element S − 1 − ⌊(1−q)·S⌋. Es ist symmetrisch: Mit S = 200 sind p5, p50 und p95 die Elemente 10, 100 und 189. | `incertidumbre.cuantil` |
| F10 | **Morris.** r Trajektorien und p Stufen, mit Δ = p/(2(p−1)). Jeder Parameter ist p10 + x·(p90 − p10), mit x ∈ [0, 1]. EE = ΔY/Δ, mit Vorzeichen. μ* ist der Mittelwert von \|EE\| und σ die Standardabweichung von EE. | `sensibilidad.morris` |
| F11 | **Robustheit der Reihenfolge.** Wie oft jede Regel 1. wird und unter den ersten 3 liegt, nach Verlust und nach gesamter Reibung, über die S Ziehungen. | `incertidumbre.robustez` |
| F12 | **Treue.** \|deklariert − Stichprobe\| ≤ 3·√(p(1−p)/n). Wird für jeden Wert jedes Falls des Netzes geprüft, dazu die deklarierten Randverteilungen. | `muestreo.fiel` |
| F13 | **Jensen-Shannon-Divergenz zur Basis 2.** H(Mischung) − Mittel von H, mit gleichen Gewichten, von 0 bis log2(K). Wird für die Stabilität zwischen Befragungen und zwischen Läufen genutzt, mit Schwelle 0,05. | `incertidumbre.jsd` |
| F14 | **Konjugierte Kalibrierung.** Beta(α + s, β + f) und Dirichlet(κ·p + n). Der Posterior von p50 ist der Mittelwert, p10 und p90 sind die Quantile der Posterior-Beta. | `calibracion` |
| F15 | **Erzwungener Bogen.** Unter den Nutzern mit Spur der Pfad maximaler Wahrscheinlichkeit, der den Bogen enthält. Bei Gleichstand gewinnt der erste. | `cadena.Cadena.mejor_camino` |
| F16 | **Aufmerksamkeitsfeld und P(findet).** Für jedes interaktive Element i eines Bildschirms, gesehen in einem Fenster von W × H px: Salienz = (Fläche/(W·H))^γ · min(1; ln c / ln 7), mit c dem WCAG-Kontrast (ohne Messung ist der Faktor 1) und der Fläche seiner Zeilen, wenn es ein in zwei Teile umbrochener Link ist (`fragmentos`); Tiefe = r^(max(0; y − H)/H), mit y der Oberkante; Position = max(0; 1 − β·x/W), mit x der horizontalen Mitte. a = Salienz · Tiefe · Position, und 0, wenn es nicht sichtbar ist oder etwas es verdeckt. Der erste Blick ist s = a/Σa (Luce-Wahl) und P(findet) = s/(1 − ρ(1 − s)): Jeder Blick fällt mit Wahrscheinlichkeit s auf das Element, und sonst sucht der Nutzer mit Wahrscheinlichkeit ρ weiter. r, β, γ und ρ sind `visual_retencion`, `visual_izquierda`, `visual_area` und `visual_persistencia`. Die Heatmap verteilt jedes s auf Zellen von 16 px nach der Fläche der Box (oder ihrer Zeilen) in jeder Zelle. Das Fenster eines Nutzers ist die gerenderte Größe desselben Geräts und derselben Breakpoint-Klasse mit dem kleinsten Unterschied in der Breite und dann in der Höhe. | `visual.medir`, `visual.mapa`, `visual.cercana`, `visual.imagen` |
| F17 | **Geschätzte Tokens.** Tokens = ⌈Bytes/3,5⌉ pro Datei, eine Binärdatei zählt nicht. Klasse des Repositorys: klein unter 60.000 Tokens, groß ab 600.000. Die Batches, mit höchstens 50.000 Tokens und 8 insgesamt, werden nach (Priorität, Ordner) und dann nach Pfad gefüllt. Was nicht passt, bleibt nur im Index. Tests eröffnen keine Batches: Sie kommen in den ersten, der Platz übrig hat, oder bleiben nur im Index. | `inventario.tokens`, `inventario.armar_lotes` |
| F18 | **Kohärenzschranke.** Die Stichprobe ist P(expr \| dado) in der großen Population, mit n Nutzern, die `dado` erfüllen. Sie ist verletzt, wenn Stichprobe − Maximum > 3·√(Maximum(1 − Maximum)/n) oder wenn Minimum − Stichprobe > 3·√(Minimum(1 − Minimum)/n). Mit n = 0 wird nicht geurteilt. | `personas.f18` |
| F19 | **P(erreicht jemanden).** Mit P_i(o) der Summe der exakten Ausgänge von i, die die Meinung o hinterlassen (F7): Σ_o P_i(o) · teilt_i(o) · (1 − exp(−Reichweite_i(o) · überzeugt_i(o) · s̄_i(o))), mit s̄_i(o) = h_i · Mittel von s(o) in seiner Gruppe + (1 − h_i) · Mittel von s(o) in der Population, wobei s die Empfänglichkeit der zuhörenden Person und h_i die Homophilie ist. Sie ist exakt: Bei Poisson-Kontakten sind auch die Überzeugten Poisson-verteilt. Wie viele im Mittel überzeugt werden: P_i(o) · teilt · Reichweite · überzeugt · s̄_i(o). | `contagio.Contagio.afecta` |
| F20 | **Eine Ansteckungsrunde.** In jeder Runde kommt eine Kohorte mit der Zusammensetzung der Population. Wer ankommt, j, aus der Gruppe g, erhält Botschaften der Meinung o mit der Rate λ_j(o) = s_j(o) · (Σ_{i∈g} h_i P_i(o) Rate_i(o)/N_g + Σ_i (1 − h_i) P_i(o) Rate_i(o)/N), mit Rate = teilt · Reichweite · überzeugt. Mit Λ = λ(positiv) + λ(negativ) kommt die Person mit Wahrscheinlichkeit e^(−Λ) ohne Meinung an und mit (1 − e^(−Λ)) · λ(o)/Λ mit der Meinung o: Die erste Botschaft zählt. Ihre Ausgänge sind die Mischung der exakten Ausgänge für jede vorherige Meinung. Runde 0 ist das Modell ohne Ansteckung. Es ist ein Mean-Field-Modell, exakt bei großer Population, und jeder Lauf vergleicht es mit einer Agentensimulation: Der Abstand muss unter 3 Standardfehlern bleiben. | `contagio.Contagio.correr`, `contagio.comprobar` |

## Seeds pro Etappe

Jede Etappe hat ihren eigenen Generator, sodass eine Größenänderung in einer die Ziehungen der anderen nicht verändert.

| Etappe | Seed |
|---|---|
| Repräsentative | s |
| Große Population | s + 1 |
| Abdeckung (Universum und Runden) | s + 2 |
| Synthetische Namen | s + 3 |
| Nutzer der Unsicherheit und von Morris | s + 4 |
| Ziehungen der Parameter | s + 5 |
| Morris (Trajektorien) | s + 6 |
| Nutzer der Hypothesen | s + 7 |
| `statfish pantallas` (die Stichprobe, mit der die Größen gewählt werden) | s + 8 |
| Die Agentensimulation, die F20 prüft | s + 9 |
| Morris der Annahmen zur Ansteckung | s + 10 |
| Spur des Nutzers i (1, 2, …) | 100·s + i |

## Beta: Quantile

`beta_cdf` berechnet die regularisierte unvollständige Beta-Funktion mit dem Kettenbruch nach Lentz, und `beta_cuantil` invertiert sie per Bisektion in 80 Schritten. Beide sind deterministisch und nutzen nur die Standardbibliothek.
