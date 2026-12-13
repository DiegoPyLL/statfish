# Bericht, Auswertung, Befunde und Issues

`statfish correr` schreibt `informe.md` in zwei Teilen: die festen Tabellen, die die Engine berechnet, und die `lectura.md` des Agenten mit aufgelösten Markern. **Keine Zahl wird von Hand geschrieben.** Ändert sich das Modell, wird der Lauf wiederholt und der Text neu erzeugt; er wird nicht bearbeitet.

Es schreibt auch `informe.html`, mit denselben Ergebnissen und derselben Auswertung, und mit `[personas]` zwei Tabellen: `salida/perfiles.csv` und `salida/usuarios.csv`. Alles geht ins Manifest, daher vergleicht `reproducir` es ebenfalls Byte für Byte.

## Marker

`{{ruta|filtro}}` nimmt einen Wert aus `salida/resultados.json` oder aus `contexto.toml` mit dem Präfix `contexto.` und formatiert ihn in der Sprache des Laufs:

| Marker | Ergebnis |
|---|---|
| `{{metricas.perdida_por_codigo\|pct}}` | `1,3 %` |
| `{{metricas.perdida_por_codigo\|pct:2}}` | `1,27 %` |
| `{{metricas.contacto_total\|pp:1}}` | `23,6` (Punkte, „von 100“) |
| `{{reglas.R9.perdida\|mil}}` | `3,59` („von 1.000“) |
| `{{robustez.n}}` | `200` |
| `{{morris.0.parametro\|texto}}` | `resuelve_nombre_claro` |
| `{{contexto.repo.commit_corto\|texto}}` | `76b713a` |
| `{{objetivos.categorias.logra.valor\|pct}}` | `58,8 %` |
| `{{perfiles.P3.objetivos.logra.valor\|pct:0}}` | `41 %` |
| `{{coherencia.0.muestra\|pct}}` | `3,2 %` |
| `{{ ( hipotesis.todos.perdida_por_codigo - hipotesis.base.perdida_por_codigo ) / hipotesis.base.perdida_por_codigo \|pct:0}}` | `−67 %` |

Das sind die Filter:

| Filter | Was er macht |
|---|---|
| `pct[:d]` | ×100 mit `d` Dezimalstellen (standardmäßig 1) und „%“ |
| `pp[:d]` | ×100, ohne „%“ (standardmäßig 2) |
| `mil[:d]` | ×1.000 (standardmäßig 2) |
| `dec[:d]` | Die Zahl, mit `d` Dezimalstellen (standardmäßig 2) |
| `num[:c]` | `c` signifikante Stellen (standardmäßig 3) |
| `entero` | Ganzzahl mit Tausendertrennzeichen |
| `texto` | Der Text unverändert |

Ohne Filter erscheint eine Ganzzahl mit `entero` und eine Dezimalzahl mit `num`. Gibt es den Pfad nicht, bleibt der Marker unaufgelöst und `correr` scheitert, mit der Liste der fehlerhaften Marker.

Ein Ausdruck in einem Marker hat Leerzeichen um jeden Operator und jede Klammer: `+`, `-`, `*`, `/`, `(` und `)`. Ids mit Zeichen, wie `R1+R2`, funktionieren in einem Pfad für sich, ohne Leerzeichen.

## Was in `resultados.json` steht

| Pfad | Was es ist |
|---|---|
| `metricas.<id>` | Jede Metrik bei p50, über die große Population |
| `desenlaces.<id>` | Wahrscheinlichkeit jedes Ausgangs (pro Besuch) |
| `intervalos.<métrica>.p5\|p50\|p95` | Intervall der Ziehungen (F9); auch `intervalos.masa_<perfil>` |
| `perfiles.<id>.masa`, `.masa_p5`, `.masa_p95`, `.n` | P(Profil) und sein Intervall |
| `perfiles.<id>.metricas.<m>`, `.desenlaces.<d>` | Innerhalb des Profils |
| `perfiles.<id>.reglas.<regla>.perdida\|friccion` | Pro Nutzer des Profils |
| `reglas.<id>.perdida`, `.friccion`, `.total`, `.por_desenlace.<d>` | Pro Besuch |
| `robustez.n`, `.top1_perdida.<regla>`, `.top3_perdida.<regla>`, `.top3_friccion.<regla>` | F11 |
| `morris.<i>.parametro`, `.rango`, `.<métrica>.mu_estrella\|sigma` | F10, sortiert nach `ordenar_por` |
| `hipotesis.base\|<id>.<métrica>`, `.texto` | Jedes Szenario |
| `cobertura.pares\|arcos\|superficies.…` | Abgedeckt, Universum und fehlend |
| `fidelidad.declaradas`, `.automatica` | F12 |
| `parametros.<id>.p50\|p10\|p90\|fuente\|texto` | Die verwendeten Annahmen |
| `usuarios.total\|representativos\|cobertura` | Wie viele Nutzer es mit Spur gibt |
| `tamanos.<etapa>` | Die Größen, mit denen gerechnet wurde |

Mit `[personas]` und `[cadena.cumple]` gibt es außerdem:

| Pfad | Was es ist |
|---|---|
| `personas.dimensiones.<dimensión>`, `.extras`, `.depende` | Welche Variable jede Dimension ausfüllt und wovon jede abhängt |
| `objetivos.categorias.<cat>.valor\|p5\|p95` | `logra`, `otra_ruta`, `otro_objetivo` oder `omite`, über die große Population und mit dem Intervall der Ziehungen |
| `objetivos.por_objetivo.<objetivo>.masa\|<cat>` | Wie viele dieses Ziel mitbringen und wie sie enden |
| `objetivos.textos.<cat>`, `objetivos.cumple.<desenlace>.objetivo\|ruta` | Die Texte der Kategorien und die Tabelle `[cadena.cumple]` |
| `intervalos.objetivo_<cat>`, `intervalos.objetivo_<cat>_<perfil>` | `.p5\|p50\|p95` jeder Kategorie, insgesamt und pro Profil |
| `perfiles.<id>.texto`, `.objetivos.<cat>.valor\|p5\|p95` | Wer es ist und wie es ihm mit seinem Ziel ergeht |
| `perfiles.<id>.ficha.ficha.combinacion.<dimensión>`, `.ficha.ficha.masa` | Die Karte (sequenzieller Modus) und der Anteil des Profils mit genau dieser Kombination |
| `perfiles.<id>.ficha.comunes.<i>.combinacion\|masa`, `.ficha.marginales.<dimensión>.valor\|masa` | Die fünf häufigsten Kombinationen und der Modus jeder Dimension |
| `coherencia.<i>.id\|texto\|maximo\|minimo\|muestra\|n\|dentro` | Jede Schranke (F18) über die große Population; `dentro` ist `true`, wenn sie eingehalten wird |
| `hipotesis.<id>.objetivos.<cat>` | Die vier Kategorien in jedem Szenario |

Mit Rendering (`render/<pantalla>/<ancho>x<alto>.json`):

| Pfad | Was es ist |
|---|---|
| `visual.parametros.visual_retencion\|visual_izquierda\|visual_area\|visual_persistencia` | r, β, γ und ρ bei p50 |
| `visual.ventanas.<i>.id\|ancho\|alto\|clase\|dispositivo` | Die gerenderten Größen |
| `visual.pantallas.<pantalla>.<ventana>.<elemento>.encuentra\|cuota\|estado` | F16 bei p50: P(findet), der erste Blick und der Status („nicht vorhanden“, „nicht sichtbar“, „verdeckt“ oder leer) |
| `visual.perfiles.<id>` | Das Fenster der Karte jedes Profils |
| `visual.breakpoints` | Die Breiten, die die Klassen trennen |

Mit `[contagio]`:

| Pfad | Was es ist |
|---|---|
| `contagio.metricas.<métrica>.sin\|con\|diferencia` | Die Metrik ohne Ansteckung (Runde 0) und in der letzten Runde, über die große Population |
| `contagio.metricas.<métrica>.con_p5_p95.0\|1`, `.diferencia_p5_p95.0\|1` | p5 und p95 der Ziehungen der Parameter |
| `contagio.objetivos.sin\|con.<cat>` | Die vier Kategorien, ohne und mit Ansteckung |
| `contagio.por_ronda.<t>.previa.ninguna\|favorable\|adversa` | Mit welcher Meinung die Kohorte t ankommt; `.metricas.<m>` und `.opinion.<o>`, mit welcher sie geht |
| `contagio.afecta.p\|favorable\|adversa` | F19 pro Besuch: P(erreicht jemanden) und wie viele es von jeder Meinung überzeugt; `.perfiles.<id>.…`, pro Profil |
| `contagio.reglas.<regla>.adversa` | Wie viele jeder Reibungspunkt pro Besuch gegen das Produkt einnimmt (F8 auf die Meinung angewendet) |
| `contagio.robustez.top1\|top3.<regla>` | F11 über diese Reihenfolge |
| `contagio.hipotesis.<id>.con\|sin.<métrica>` | Jede Korrektur, mit Ansteckung |
| `contagio.morris.<i>.parametro`, `.<métrica>.mu_estrella` | Morris der Annahmen zur Ansteckung |
| `contagio.comprobacion.max_z\|dentro` | Der Vergleich von F20 mit der Agentensimulation |

Ein Fenster steht unverändert im Pfad: `{{visual.pantallas.inicio.360x800.cta_portada.encuentra|pct:0}}`.

## `lectura.md`

Steht im Bericht, unter dem Kopf:

- **Das Wichtigste zuerst:** das Niveau mit seinem Intervall, die Reibungspunkte, die den Verlust erklären, der stille Verlust, falls es ihn gibt, und die robuste Reihenfolge.
- **Danach, was sich ändert, wenn man es behebt** (Hypothesen), und welche Annahme sich zu messen lohnt (Morris).
- **Trenne, was der Code erklärt, von dem, was von den Priors zur Absicht abhängt.** Ohne Daten ist das Gesamtniveau keine Vorhersage.
- **Die Zahlen als Marker.** `validar` warnt, wenn es von Hand geschriebene Prozente oder Dezimalzahlen findet.
- **Mit Personen** sag, welcher Anteil sein Ziel erreicht, welches Profil am schlechtesten abschneidet und warum. Mit Rendering zitiere die P(findet) des Elements, das den Unterschied zwischen Größen erklärt.

In `informe.html` werden `lectura.md` und die Befunde mit einem kleinen Markdown umgewandelt: Überschriften, Absätze, Listen, Zitate, Tabellen, **fett**, *kursiv*, `código` und Links. Ein Link kann nur zu `http(s)://`, zu einem Anker `#…` oder zu einem relativen Pfad führen; jedes andere Schema wird zu `#`.

## `hallazgos.toml`

```toml
[[hallazgos]]
id = "H-R9"
regla = "R9"
patron = "P-MISMO-TEXTO-DOS-DESTINOS"
titulo = "„Cuéntanos tu proyecto“ führt an einer Stelle zum Brief und an einer anderen zum Formular"
clase = "falla"                  # falla | confuso | funcion_que_falta | no_es_falla
estado = "nuevo"                 # nuevo | confirmado | issue #77 | resuelto | descartado
perfiles = ["S2"]
commit = "76b713a"
evidencia = [{ cita = "src/data/paginas-de-servicio.js:66", extracto = "proyecto: '/brief-web'," }]
resumen = "Der größte Verlust in {{robustez.top1_perdida.R9|pct}} der Ziehungen."
cuerpo = '''
## Was passiert
…mit Markern…
'''
```

- `resumen` steht in der Tabelle der Befunde im Bericht.
- Hat der Befund ein `cuerpo`, schreibt `correr` die Datei `salida/issues/<id>.md` mit aufgelöstem Titel und Text. Das Issue wird mit dieser Datei angelegt, zum Beispiel mit `gh issue create --body-file`, **nur mit Bestätigung der Person, die das Werkzeug ausführt**.
- **Jeder Entwurf hat Labels**, und das Issue wird immer mit ihnen angelegt, ein `--label` pro Label. `correr` trägt sie in `salida/issues/issues.json` ein, mit Titel und Datei jedes Entwurfs. Das erste ist immer `statfish`, ob der Befund UX, Daten oder etwas anderes betrifft: Es sagt, woher er kommt. Danach kommen die, die sagen, was er ist: die aus `etiquetas = [...]`, wenn der Befund welche hat, sonst die seiner Klasse: `falla` → `bug`, `confuso` → `ux`, `funcion_que_falta` → `enhancement`. Ein Entwurf, der nicht sagt, was er ist, ist ein Fehler von `validar`.
- `clase` ist optional und sagt, was der Befund ist: ein Fehler, etwas Verwirrendes, eine fehlende Funktion oder etwas, das kein Fehler ist. Letzteres bleibt im Bericht, erzeugt aber keinen Entwurf.
- Mit [Prüfung](comprobacion.md) endet der Entwurf mit der Klasse, „So lässt es sich nachstellen“, was passieren sollte, was passiert und „Fertig, wenn“. Die Engine schreibt sie aus dem Skript: Wiederhole sie nicht in `cuerpo`.
- Beim Reproduzieren auf einem neuen Commit wird ein Befund mit abgelaufenem Beleg als „möglicherweise behoben, prüfen“ markiert.

## Die Tabellen

Sie werden nur mit `[personas]` geschrieben. Sie sind UTF-8, mit Komma als Trennzeichen, Dezimalpunkt und Zeilenende `\n`. Wahrscheinlichkeiten stehen als Anteil, von 0 bis 1, mit 6 signifikanten Stellen. Die Spalten der Dimensionen tragen den Namen der Dimension (`nivel_socioeconomico`), nicht den der Variable (`nse`): So liefern zwei Produkte Tabellen mit demselben Schema.

**`salida/perfiles.csv`**, ein Profil pro Zeile:

| Spalten | Was sie sind |
|---|---|
| `id`, `nombre`, `texto` | Das Profil |
| `masa`, `masa_p5`, `masa_p95`, `n` | P(Profil), sein Intervall und wie viele Nutzer der großen Population hineinfallen |
| `ficha_masa`, `combinaciones_distintas` | Der Anteil des Profils mit genau der Kombination der Karte und wie viele verschiedene Kombinationen es gibt |
| `<dimensión>`, `<dimensión>_masa` | Der Wert der Karte in jeder Dimension und der Anteil des Profils, der ihn hat |
| `metrica_<id>` | Jede Metrik innerhalb des Profils |
| `objetivo_<cat>`, `objetivo_<cat>_p5`, `objetivo_<cat>_p95` | Die vier Kategorien, mit ihrem Intervall |
| `regla_principal`, `regla_principal_perdida`, `regla_principal_friccion` | Die Regel, die im Profil am meisten wiegt |

**`salida/usuarios.csv`**, ein Nutzer mit Spur pro Zeile:

| Spalten | Was sie sind |
|---|---|
| `id`, `tipo`, `peso`, `perfil`, `nombre` | `tipo` ist `representativo` oder `cobertura`; `peso` ist p/q und nur Abdeckungsnutzer haben es, die absichtlich selten sind |
| `<dimensión>`, Extras, `ancho`, `alto` | Seine Attribute |
| `ventana` | Nur mit Rendering: die Größe, mit der seine `v.` gemessen werden |
| `afecta`, `convence_favor`, `convence_contra` | Nur mit `[contagio]`: F19 und wie viele er von jeder Meinung überzeugt |
| `objetivo_<cat>`, `metrica_<id>` | Was für diesen Nutzer zu erwarten ist: exakte Wahrscheinlichkeiten |
| `desenlace`, `categoria` | Was in seiner gezogenen Spur passiert ist |
| `coherencia` | `ok` oder die Ids der Schranken, in deren unwahrscheinliche Menge er fällt (getrennt durch `;`) |

## `informe.html`

Eine einzige Datei, ohne externe Ressourcen: CSS und ein minimales JS stecken darin. Sie wird aus dem Ordner des Laufs geöffnet, weil die Screenshots über relative Pfade verlinkt sind (`render/<pantalla>/<ventana>.png`); fehlt einer, erscheint die Heatmap trotzdem auf einfarbigem Hintergrund.

Ihre Abschnitte, in dieser Reihenfolge: Kennzahlen, Auswertung, Ziele (auf 100 % gestapelte Balken pro Profil, mit Intervall), Profile mit ihrer Karte, „Wohin der Blick geht“ (die Tabelle von P(findet) und, pro Bildschirm und Fenster, der Screenshot mit der Heatmap von F16, ein fokussierbarer Rahmen für jedes Element des Skripts und der Link zu seinem Bild), Befunde, Meinung und Ansteckung (wenn es `[contagio]` gibt), Regeln, Hypothesen, Sensitivität, Kohärenz, synthetische Nutzer (die der Abdeckung sind als absichtlich selten markiert), was aus dem Code gelesen wurde sowie Abdeckung und Belege. Jedes Diagramm hat seine gleichwertige Tabelle und einen Tooltip, der sich mit Zeiger oder Tastatur öffnet.

Mit `[personas]` beginnt „Kohärenz der Personen“ (in `informe.md` und in `informe.html`) mit der Angabe, ob es eine Kohärenzprüfung gab (Etappe 3b): wie viele Prüfer, wie viele Markierungen Konsens fanden und was mit jeder entschieden wurde. Fehlt `descubrimientos/revision/consenso.json`, steht dort, dass der Lauf „ohne Kohärenzprüfung“ geblieben ist.

## Die Bilder von F16

Mit Rendering hinterlassen `statfish correr` und `statfish visual` ein Bild pro Bildschirm und Größe in `salida/visual/<pantalla>/<ancho>x<alto>.png`, um das Feld anzusehen und zu beurteilen, ob die Messung Sinn ergibt:

- **Oben** der Bildschirm, das Fenster, die vier Parameter bei p50 und die Legende. Eine Variante zeigt ihr CSS.
- **In der Mitte** der Screenshot der ganzen Seite. Darüber liegt der erste Blick jedes interaktiven Elements, in Zellen von 16 px mit Deckkraft ∝ √(Zelle / Maximum), im selben Orange wie in `informe.html`. Eine gepunktete Linie markiert jeden gescrollten Bildschirm, mit dem verbleibenden Anteil der Aufmerksamkeit (r^k). Jedes Element des Skripts hat einen Rahmen, einen pro Zeile, wenn der Link umbricht, und ein Etikett mit P(findet) und, in Klammern, dem ersten Blick.
- **Unten** die Elemente des Skripts, die nicht konkurrieren (nicht vorhanden, nicht sichtbar oder verdeckt), und ein Hinweis, wenn der Screenshot fehlt oder nicht gelesen werden konnte. Ohne Screenshot ist die Seite eine Skizze mit der Box jedes Elements.

Die PNGs schreibt die Engine, ohne Abhängigkeiten. Die komprimierten Bytes hängen von der Version von zlib ab, die Pixel nicht. Deshalb speichert das Manifest für jedes Bild den sha256 seiner unkomprimierten Pixel, und `reproducir` vergleicht diesen.

## `relatos.toml`

```toml
[[relatos]]
id = "U13"
huella = "1f0c…"                 # die aus salida/usuarios.json
texto = "Inhaber eines Cafés und Kunde von Volutus. Surft mit abgeschaltetem JavaScript…"
```

Die Erzählung wird mit den bereits festgelegten Attributen geschrieben. Ändert sich der Nutzer, weil sich das Modell geändert hat, markiert der Bericht sie als veraltet.
