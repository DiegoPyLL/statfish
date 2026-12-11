# Ausdrücke und Textvorlagen

Die Bedingungen, Wahrscheinlichkeiten und Werte in `modelo.toml` sind Ausdrücke: eine sichere Teilmenge von Python. Die Engine prüft jeden über `ast`, bevor sie ihn kompiliert. Ein Ausdruck, der die Liste verlässt, ist daher ein Fehler von `validar` und wird nicht ausgeführt.

## Was erlaubt ist

| Element | Beispiel |
|---|---|
| Attribute des Nutzers | `canal`, `js_off` |
| Argumente und lokale Werte des Zustands | `intento`, `q` |
| Parameter | `p.movil_si_redes` |
| Wert einer Verteilung | `d.sistema_movil.ios` |
| P(findet) eines Elements, mit Rendering (F16) | `v.portada.cta_agendar` |
| Zahlen, Texte und `True`/`False` | `0.01`, `'redes'` |
| Vergleiche | `==`, `!=`, `<`, `<=`, `>`, `>=` |
| Zugehörigkeit | `in`, `not in`, mit literalen Tupeln oder Listen: `sistema in ('ios', 'ipados')` |
| Logik | `and`, `or`, `not` |
| Arithmetik | `+`, `-`, `*`, `/` und das Vorzeichen `-x` |
| Bedingung | `x if c else y` |
| Funktionen | `min(a, b, …)` und `max(a, b, …)` |

Sonst ist nichts erlaubt: keine Aufrufe anderer Funktionen, keine Indizes, kein `**`, keine Comprehensions, keine f-Strings, keine Lambdas, keine Attribute außerhalb von `p.`, `d.` und `v.`. Auch Namen, die mit `_` beginnen, sind nicht erlaubt. `p`, `d`, `v`, `min`, `max`, `True`, `False` und `None` können keine Ids von Variablen, Argumenten oder lokalen Werten sein.

**`v.<pantalla>.<elemento>`** ist die Wahrscheinlichkeit, dass der Nutzer dieses Element des Skripts in seinem Fenster findet: der gerenderten Größe seines Geräts und seiner Breakpoint-Klasse, die seinem `pantalla` am nächsten kommt. `validar` prüft, dass Bildschirm und Element in `render/` existieren. Sie wird mit den Parametern `visual_*` jeder Ziehung neu berechnet, sodass die Unsicherheit sie einschließt. Der Bildschirm kann eine Variante des Skripts sein, dieselbe Route mit dem CSS einer Korrektur (`v.inicio_r4.cta_premium`): So liest eine visuelle Hypothese ihr eigenes Rendering.

## Was jeder Ausdruck nutzen darf

| Wo | Verfügbare Namen |
|---|---|
| Fälle einer Variable (`si`, `valor`, `prob`, `dist`) | Die **vorher** deklarierten Variablen sowie `p.` und `d.` |
| `transformar` | `x`, der gezogene Wert, plus das Obige |
| Zustände (`si`, `prob`, `con`, `locales`) | Alle Variablen, die `args` des Zustands und seine `locales` (der Reihe nach) und `v.`, wenn es Rendering gibt |
| Profile, Faktoren, Einschränkungen, Oberflächen (`usuario`) | Alle Variablen |
| `[[coherencia]]` (`expr`, `dado`) | Nur die Variablen des Nutzers: ohne `p.`, `d.` oder `v.` |
| Metriken | Die Ids der Ausgänge |
| `fidelidad.declarada` | Nur `p.`, `d.` und Zahlen |
| `aplica_si` eines Musters | `rasgos`, `formularios`, `paginas`, `origin_trial`, `idioma` und `pais` |

Variablen mit `relato = true` können nicht in der Kette genutzt werden. Mit einer Dimension `pantalla` in `[personas]` fügt die Engine `ancho` und `alto` hinzu (Zahlen, in CSS-px), die wie jede Variable genutzt werden: `ancho < 768`. `v.` gilt nur in der Kette: im Netz, in den Metriken oder in den Profilen ist es ein Fehler.

**Summen und Reihenfolge.** Die Arithmetik ist die von Python, von links nach rechts: `1 - a - b` ist `(1 - a) - b`. Wird eine Wahrscheinlichkeit anders geschrieben, zum Beispiel `1 - (a + b)`, kann sich das Ergebnis in der letzten Stelle ändern. Um ein früheres Modell zu reproduzieren, kopiere die Ausdrücke unverändert.

## Textvorlagen

`accion`, `arco`, `regla`, `nombre` und `superficies` sind Vorlagen: fester Text mit Ausdrücken in geschweiften Klammern.

```toml
accion = "kommt zu {'/' if destino == 'home' else ruta_servicio}"
nombre = "Versand per E-Mail{' (2. Versuch)' if intento == 2 else ''}"
regla = "{causa}"
```

- `{{` und `}}` schreiben eine literale Klammer.
- Eine Vorlage für `regla`, die leeren Text ergibt, ist dasselbe wie keine Regel.

## Häufige Fehler

- **`nutzt „x“, das ist keine zuvor definierte Variable`:** Verschiebe die verwendete Variable weiter nach oben.
- **`Die Zweige ergeben zusammen 0.999…`:** Ein Zweig fehlt oder eine Wahrscheinlichkeit ist falsch zusammengesetzt. Komplementäre Zweige schreibt man als `1 - q` und `q`, nicht mit gerundeten Werten.
- **`Wahrscheinlichkeiten außerhalb von [0, 1]` mit gezogenen Parametern:** Ein Ausdruck der Form `1 - a - b` kann an den Rändern negativ werden. Nutze `max(1 - a - b, 0)` nur, wenn der Fall es rechtfertigt: Es ändert das Modell.
