# Den Bericht lesen

Die Beispiele in diesem Abschnitt stammen von Taller Brisa, einer Test-Website. Die Zahlen dienen der Veranschaulichung und stammen aus keinem echten Fall.

## Wo du anfängst

1. **Auswertung.** Beantwortet deine Frage in Prosa, das Wichtigste zuerst.
2. **Ziele.** Wie viele Personen erreichen, wofür sie gekommen sind, insgesamt und nach Profil.
3. **Befunde und Regeln.** Welcher Reibungspunkt im Code am meisten wiegt, mit seiner Fundstelle.
4. **Was sich ändert, wenn man es behebt.** Die Wirkung jeder Korrektur auf dieselbe Population.
5. **Welche Annahme sich zu messen lohnt.** Die Angabe, die das Ergebnis am stärksten bewegen würde, wenn du sie hättest.

Der Rest des Berichts zeigt, woher alles kommt: die Profile, die Bildschirme, die Kohärenz, die Abdeckung und die Belege. Die Kohärenz sagt, ob drei Prüfer die Personen gelesen haben und wie viele Markierungen sie hinterlassen haben. Steht dort „ohne Kohärenzprüfung“, hat niemand geprüft, ob die Kombinationen der Personen Sinn ergeben.

## Die vier Arten, zu enden

Jede Person wird nach ihrem eigenen Ziel eingeordnet, nicht danach, ob sie auf etwas geklickt hat.

| Kategorie | Was es bedeutet | Im Beispiel, von 100 |
|---|---|---|
| Erreicht das eigene Ziel | Kam auf dem Weg ans Ziel, den das Produkt vorgesehen hat | 47,2 (von 29,8 bis 67,8) |
| Erreicht es auf anderem Weg | Kam auf anderem Weg ans Ziel, etwa per WhatsApp statt über das Formular | 12,8 (von 4,8 bis 21,7) |
| Landet bei einem anderen Ziel | Hat etwas anderes angefragt, als sie suchte | 3,2 (von 0,7 bis 6,2) |
| Erreicht nichts | Ist gegangen, wegen des Codes oder aus eigenem Entschluss | 36,7 (von 24,8 bis 51,1) |

## Was ein Intervall sagt

Jede Zahl trägt den Bereich, in den sie fällt, wenn alle Annahmen gleichzeitig gezogen werden. Im Bericht reicht er vom 5. bis zum 95. Perzentil: In 9 von 10 Ziehungen lag das Ergebnis darin.

- **Ein breites Intervall** sagt, dass die Zahl von Annahmen abhängt, die der Code nicht bestätigen kann. Nutze sie nicht als Niveau.
- **Zwei Intervalle, die sich überschneiden,** beweisen keinen Unterschied. Um zu wissen, welcher Reibungspunkt mehr wiegt, schau auf die Robustheit der Reihenfolge.

## Reibungspunkte und Verlust

Ein Reibungspunkt ist eine Regel in deinem Code, die jemanden zum Gehen bringen oder aufhalten kann. Der Bericht sagt, wie viele Personen durch jeden verloren gehen, von 1.000 Besuchen. Der Verlust eines Weges wird dem letzten Reibungspunkt zugerechnet, den er hatte.

**Die Robustheit der Reihenfolge** sagt, in welchem Anteil der Ziehungen jeder Reibungspunkt vorne liegt. Im Beispiel streiten sich zwei mit 52 % und 46 % um den ersten Platz: Am besten behandelst du sie als Gleichstand. Liegt einer in 95 % vorne, ist die Reihenfolge fest.

## Was sich ändert, wenn man es behebt

Jede Hypothese ändert eine einzige Sache am Modell und misst sie an derselben Population, sodass der Unterschied nur auf die Korrektur zurückgeht.

Schau auf zwei Spalten: wie stark der Verlust sinkt und wie stark der Erfolg steigt. Sie stimmen nicht immer überein. Manche stoßen nicht mehr auf einen Reibungspunkt und gehen trotzdem, aus Gründen, die nicht im Code stehen.

## Welche Annahme sich zu messen lohnt

Die Sensitivitätsanalyse (Morris-Methode) durchläuft jede Annahme von einem Ende ihres Bereichs zum anderen. Die Spalte `μ*` sagt, um wie viele Punkte sie das Ergebnis bewegt. Die erste der Liste ist die echte Angabe, die sich am meisten zu beschaffen lohnt, und [Kalibrieren](calibrar.md) nimmt sie auf.

## Meinung und Ansteckung

Erscheint nur, wenn der Lauf `[contagio]` deklariert. Vergleicht jede Metrik ohne Mundpropaganda und nach mehreren Runden, mit ihrem Intervall. Kreuzt das Intervall der Differenz die Null, weiß das Modell nicht, ob die Mundpropaganda hilft oder schadet.

Die Tabelle „Was man dagegen erzählt“ ordnet die Reibungspunkte danach, wie viele Personen sie gegen das Produkt einnehmen, und sagt, wie oft jeder in den Ziehungen vorne liegt. Am Ende vergleicht eine Zeile die Formel mit einer Simulation der Personen, eine nach der anderen. Liegt der Abstand über 3 Standardfehlern, nutze diese Zahlen nicht.

## Die Profile

Ein Profil fasst Personen zusammen, die das Produkt ähnlich erleben. Seine Karte zeigt die repräsentativste Kombination aus Geschlecht, Alter, sozioökonomischem Status, technischem Niveau, Ort, Ziel, Bedarf, Gerät und Bildschirm. Es ist immer eine Person, die in der simulierten Population existiert, kein Durchschnitt.

Die Masse eines Profils ist der Anteil der Population, den es vertritt. Ein Profil mit Pech und wenig Masse kann weniger zählen als ein durchschnittliches mit viel Masse.

## Die Tabellen und die Entwürfe

- `salida/perfiles.csv` enthält ein Profil pro Zeile und `salida/usuarios.csv` eine Person pro Zeile. Sie öffnen sich in jeder Tabellenkalkulation.
- In `usuarios.csv` sind die Zeilen vom Typ `cobertura` absichtlich seltene Personen, um ungewöhnliche Kombinationen zu testen. Mittle sie nicht mit den anderen, ohne ihre Spalte `peso` zu nutzen.
- `salida/issues/` enthält einen Entwurf pro Befund, bereit, ein Issue zu werden. Daneben steht in `issues.json`, mit welchen Labels jedes Issue angelegt wird. Nichts wird ohne deine Bestätigung veröffentlicht.

Jede Spalte und jeder Marker stehen in [Bericht und Marker](../../../plugins/statfish/referencias/informe.md).
