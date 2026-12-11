# Statfish erweitern und Lizenz

## Der Musterkatalog

Ein Muster ist ein Reibungspunkt, der schon in einem Produkt aufgetreten ist und nach dem es sich in anderen zu suchen lohnt. Jeder Lauf prüft die, die auf deine Technologien zutreffen:

```bash
statfish patrones statfish/2026-12-03-agendar --buscar
```

Der Katalog bewahrt auch verworfene Hypothesen auf, damit sie nicht ohne neue Belege wieder vorgeschlagen werden.

| Muster | Wonach es sucht |
|---|---|
| `P-ANTIBOT-SILENCIO-SIN-JS` | Ein Bot-Filter, der „gesendet“ antwortet, ohne etwas zu senden |
| `P-ESTADO-PERDIDO-ENTRE-PAGINAS` | Ein Button, der zu einem Formular auf einer anderen Seite führt und das bereits Gewählte verliert |
| `P-MISMO-TEXTO-DOS-DESTINOS` | Derselbe Button-Text, der an verschiedene Orte führt |
| `P-NOMBRE-SOLO-LETRAS` | Ein Namensfeld, das Bindestrich, Punkt oder Apostroph ablehnt |
| `P-RESPUESTA-SIN-JS-SIN-ENLACE` | Eine Antwort ohne JavaScript, bei der das Eingegebene verloren geht |
| `P-TURNSTILE-SIN-ESPERA` | Ein Absenden, das nicht auf die Turnstile-Prüfung wartet |
| `P-WEBMCP-SIN-ORIGIN-TRIAL` | WebMCP-Annotationen ohne das Token, das sie aktiviert |

Um eines hinzuzufügen, bestätige den Befund in deinem Lauf und nutze `/statfish:patron` mit einem Klon des Repositorys. Der Skill schreibt die Datei, prüft sie und zeigt dir die Änderung. Commit und Pull Request entstehen nur, wenn du bestätigst.

## Die Anker

Ein Anker ist eine öffentliche Zahl mit ihrer Quelle, ihrem Zeitraum und ihrem Ablaufdatum. Um die zu sehen, die das Plugin mitbringt:

```bash
statfish anclas --pais CL
```

Heute deckt das Register Chile ab. In einem anderen Land funktioniert Statfish genauso: Claude Code fragt die Quelle ab und legt sie im Lauf ab, oder es nutzt einen Bereich, wenn es keine gibt. Das Format steht in [Quellen](../../../plugins/statfish/referencias/fuentes.md).

## Das Plugin entwickeln

Klone das Repository und lade das Plugin, ohne es zu installieren. Die Änderungen gelten ab der nächsten Sitzung:

```bash
git clone https://github.com/DiegoPyLL/statfish
claude --plugin-dir ./statfish/plugins/statfish
```

| Ordner in `plugins/statfish/` | Was er enthält |
|---|---|
| `skills/` und `agents/` | Die Anweisungen jedes Skills und jedes Agenten |
| `motor/statfish/` | Die Engine, in Python ohne Abhängigkeiten |
| `render/` | Die Playwright-Skripte: das Rendering und der Prüfer |
| `datos/` | Die Anker und der Musterkatalog |
| `referencias/` | Die Methode und die Formate. Die Referenz dieser Seite stammt von dort |

Um zu wissen, ob eine Änderung verbessert, was Statfish findet, enthält der Ordner `banco/` des Repositorys eine Website mit eingebauten Fehlern, den Lösungsschlüssel und ein Bewertungsskript.

Fehler und Ideen gehören in die [Issues des Repositorys](https://github.com/DiegoPyLL/statfish/issues).

## Lizenz

Statfish steht unter der [MIT-Lizenz](https://github.com/DiegoPyLL/statfish/blob/plugin-statfish/LICENSE). Du kannst es nutzen, ändern und weitergeben, auch in kommerziellen Produkten, solange du den Urheberrechtshinweis beibehältst. Fotos, Schriften und Skills Dritter behalten ihre eigene.
