# Was es ist und was es beantwortet

Statfish ist ein Plugin für Claude Code, das die Nutzer deines Produkts anhand seines Codes simuliert. Es beantwortet eine konkrete Frage: **Wer schafft was nicht, an welchem Schritt und warum, und was ändert sich, wenn du es behebst.**

Es braucht keine Daten deiner Nutzer. Es liest das Repository, baut eine Population von Personen, die zu deinem Produkt passen, und schickt sie durch seine Abläufe. Jeder Reibungspunkt im Bericht nennt die Stelle `archivo:línea`, die ihn verursacht.

## Wer was macht

| Teil | Was er macht | Was er nicht macht |
|---|---|---|
| Claude Code | Liest den Code, sammelt die Belege, schlägt Wahrscheinlichkeitsbereiche vor und schreibt die Lesart | Zieht keine Personen und entscheidet nicht, was sie tun |
| Die Engine `statfish` | Zieht die Population mit einem Seed, berechnet die Ausgänge und schreibt den Bericht | Nutzt weder ein Sprachmodell noch das Netz |
| Das Rendering, optional | Öffnet dein Produkt in mehreren Bildschirmgrößen und misst, was sichtbar ist | Navigiert nicht und sendet keine Formulare von sich aus |

Diese Aufteilung macht das Ergebnis reproduzierbar: Mit denselben Eingaben und demselben Seed entstehen dieselben Bytes.

## Was du mit einem Bericht behaupten kannst

- **Ja:** welche Reibungspunkte es gibt, in welcher Reihenfolge sie wiegen, wen sie treffen und wie stark sich das Modell ändert, wenn du den Code änderst.
- **Mit Vorsicht:** die Niveaus, etwa „47 von 100 schaffen es“. Sie beruhen auf Annahmen mit Bereich und stehen deshalb immer mit ihrem Intervall.
- **Nein:** Umsatz- oder Traffic-Prognosen. Die Zahlen beschreiben das Modell, nicht den Markt.

Die Einzelheiten stehen in [Datenschutz und Grenzen](limites.md) und in [Die Methode](../../../plugins/statfish/referencias/metodo.md).
