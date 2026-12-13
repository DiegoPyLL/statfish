# Dein erster Lauf

## Bevor du anfängst

- Öffne Claude Code im Stammverzeichnis des Repositorys deines Produkts.
- **Lege deine Änderungen in einem Commit ab.** Die Belege hängen an einem Commit, und mit losen Änderungen können die Fundstellen aufhören zu passen.
- Denk an einen einzigen Ablauf. Eine eng gefasste Frage ergibt ein kleineres Modell und einen klareren Bericht.

## Stell die Frage

```claude
/statfish:simular "Wer schafft es nicht, Kontakt aufzunehmen, an welchem Schritt und warum?"
```

Eine gute Frage nennt, was die Person erreichen will. Weitere, die funktionieren:

- „Wer schließt die Registrierung nicht ab und bei welchem Feld steigt er aus?“
- „Wer bricht die Zahlung auf dem Handy ab?“
- „Wer sucht den Jahrestarif und landet beim Monatstarif?“

Du kannst es auch mit eigenen Worten verlangen. Claude Code nutzt den Skill, wenn du es bittest, Nutzer zu simulieren oder die Reibungspunkte eines Ablaufs zu suchen.

Der Bericht erscheint in der Sprache deiner Frage: Spanisch, Englisch, Portugiesisch, Französisch, Deutsch, Chinesisch oder Japanisch. In jeder anderen Sprache erscheint er auf Englisch.

## Was es dich fragen wird

- **Das Land und die Zielgruppe,** wenn der Code sie nicht klar macht. Davon hängen die öffentlichen Zahlen ab, die verwendet werden, etwa die Aufteilung zwischen Handy und Desktop.
- **Die Erlaubnis zu schreiben** im Ordner `statfish/` deines Repositorys. Das ist der einzige Ort, an dem es schreibt, und ohne diese Erlaubnis kommt der Lauf nicht weiter. Wenn du sie mit `--allowedTools` erteilst, nimm den absoluten Pfad, wie [Der Lauf kann seine Dateien nicht schreiben](problemas.md#la-corrida-no-puede-escribir-sus-archivos) erklärt.
- **Wenn du das Rendering willst,** die Adresse, unter der dein Produkt läuft, und deine Zustimmung, Playwright zu installieren, falls es fehlt. Du kannst ablehnen: Der Lauf geht weiter, mit Annahmen statt Messungen.

## Wie lange es dauert und was es kostet

Die Kosten entstehen beim Lesen des Codes, nicht durch die Zahl der Personen. Die Engine berechnet die Population auf deinem Rechner, ohne Tokens zu verbrauchen: Standardmäßig sind es 250.000 Personen, und der Beispiellauf dauert weniger als eine halbe Minute.

Diese Zahl lässt sich ändern. Bitte beim Simulieren um eine andere Anzahl, oder ändere `poblacion` im Abschnitt `[corrida]` des Modells des Laufs und führe `statfish correr` erneut aus. Mehr Personen ergeben stabilere Zahlen und dauern länger. Die Details stehen in [Modellformat](formato-modelo.md).

Die Machbarkeitsanalyse des Projekts schätzt etwa 2,8 US$ mit Claude Sonnet 5.5 für ein mittelgroßes Repository und etwa 5,6 US$ mit Claude Opus 5.5. Das sind Schätzungen, keine Messungen, und ein größeres Repository kostet mehr.

## Was du bekommst

Am Ende fasst Claude Code die Antwort zusammen und nennt dir die Pfade der Dateien. Fang mit `informe.html` an, das sich in jedem Browser öffnen lässt:

```text
statfish/2026-12-03-agendar/
├── informe.html          der Bericht, zum Lesen
├── informe.md            derselbe, in Markdown
├── salida/perfiles.csv   ein Profil pro Zeile
├── salida/usuarios.csv   eine Person pro Zeile
└── manifiesto.json       der Fingerabdruck jeder Datei
```

Weiter mit [Den Bericht lesen](leer-informe.md).
