# Datenschutz und Grenzen

## Was mit deinem Code passiert

- **Claude Code liest ihn,** wie bei jeder anderen Aufgabe deiner Sitzung, zu den Bedingungen deines Kontos.
- **Die Engine läuft auf deinem Rechner,** in Python und ohne Netz. Sie sendet keine Telemetrie.
- **Das Rendering öffnet die Adresse, die du angibst,** mit einem lokalen Browser. Wenn du auf einen öffentlichen Server zeigst, sieht dieser Server die Besuche.
- **Die Prüfung verlässt deinen Rechner nicht.** Sie nimmt nur lokale Adressen an und blockiert die Sendungen, die das Skript nicht simuliert, damit keine echten Formulare verschickt werden.
- **Es kann öffentliche Quellen abfragen,** etwa StatCounter oder das INE, wenn eine Zahl fehlt. Es legt eine Kopie im Lauf ab.

## Was es schreibt und was nicht

- Es schreibt nur in den Ordner des Laufs, `statfish/<fecha>-<nombre>/`. Den Code deines Produkts fasst es nicht an.
- Es erstellt keine Issues, Commits oder Pull Requests ohne deine Bestätigung. Es installiert auch kein Playwright und startet keinen Server, ohne zu fragen.
- Der Lauf speichert Auszüge deines Codes und, mit Rendering, Screenshots deines Produkts. Denk daran, bevor du ihn teilst.

## Personenbezogene Daten

Die simulierten Personen sind erfunden, und ihre Namen stammen aus einer Liste. Statfish braucht keine Daten deiner Nutzer, und die Kalibrierung nimmt nur aggregierte Zählungen an.

## Was Statfish nicht macht

- **Es macht keine Prognosen.** Ohne Daten hängen die absoluten Niveaus von Annahmen ab. Es dient dazu, Reibungspunkte zu ordnen und Korrekturen zu vergleichen.
- **Die Mundpropaganda ist ein einfaches Modell.** Mit `[contagio]` kann jede Person ihre Erfahrung denen erzählen, die später kommen, und der Bericht sagt, wie viel das ändert. Es simuliert keine echten Gespräche oder Netzwerke, und wie viel erzählt wird und wie sehr es überzeugt, sind Annahmen mit Bereich.
- **Es führt dein Produkt nur aus, wenn du es erlaubst.** Das Rendering öffnet Bildschirme, und die Prüfung spielt die Abläufe eines Skripts nach. Ein Fehler, der nur unter anderen Bedingungen auftritt, kann unentdeckt bleiben.
- **Es ersetzt nicht das Gespräch mit Menschen.** Es sagt dir, wo du zuerst hinschauen solltest.
- **Es findet nicht alles.** Den Code liest ein Sprachmodell, und das kann eine Regel übersehen. Eine Suche mit festen Regeln zeigt ihm, wo es hinschauen soll, erreicht aber auch nicht alles. Was es meldet, trägt seine Fundstelle, damit du es prüfen kannst.
