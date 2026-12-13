# Format von `modelo.toml`

Eine Datei pro Lauf. `statfish validar` liest sie und `statfish correr` rechnet sie. Ausdrücke und Vorlagen folgen [expresiones.md](expresiones.md). `statfish contexto` legt im Lauf eine Vorlage ab, die bereits gültig ist, um von dort auszugehen.

**Die Reihenfolge zählt.** Die Reihenfolge der Parameter und der Verteilungen legt die Reihenfolge der Ziehungen der Unsicherheit fest. Die der Variablen ist die Auswertungsreihenfolge des Netzes: Jede Variable kann nur die vorherigen nutzen. Die der Fälle und Zweige legt fest, was gilt und in welcher Reihenfolge die Wahrscheinlichkeiten addiert werden. Mit derselben Reihenfolge und demselben Seed entstehen dieselben Bytes.

## Eine Datei oder mehrere Teile

Das Modell kann ganz in `modelo.toml` stehen oder auf `modelo/*.toml` verteilt sein:

```text
modelo/
├── 1-cabecera.toml     [modelo], [corrida], [informe]
├── 2-red.toml          [[parametros]], [[distribuciones]], [[variables]], [personas]
├── 3-reglas.toml       [[reglas]], [[restricciones]], [[coherencia]]
├── 4-cadena.toml       [cadena], [[estados]]
└── 5-analisis.toml     [[metricas]], [[perfiles]], [[hipotesis]] und der Rest
```

- Die Teile werden in Namensreihenfolge zusammengeführt, Zahlen als Zahlen gelesen: `2-…` kommt vor `10-…`.
- Listen (`[[reglas]]`, `[[estados]]`) werden in dieser Reihenfolge zusammengefügt. Tabellen ergänzen einander, und derselbe Schlüssel in zwei Teilen ist ein Fehler.
- Hat `modelo/` einen Teil, wird `modelo.toml` nicht genutzt. `validar` warnt davor, außer es ist die unveränderte Vorlage.

In Teilen zu schreiben verhindert, das ganze Modell zu verlieren, wenn etwas abbricht. `statfish validar <corrida> --parcial` prüft, was schon da ist: Was fehlt, bleibt **ausstehend**, und was falsch geschrieben ist, bleibt ein Fehler. Steht nichts mehr aus, prüft es vollständig.

## Kopf und Größen

```toml
[modelo]
nombre = "Volutus, Landingpage: wer kein Angebot anfordern und keinen Kontakt aufnehmen kann"
descripcion = "…"
nota = "…"                     # erscheint im Bericht, unter dem Kopf

[corrida]
semilla = 20261120
uniformes = 26                 # optional: Gleichverteilte pro Nutzer (standardmäßig die, die das Netz nutzt)
poblacion = 250000             # Standard: Nutzer mit exaktem Ausgang, Parameter bei p50; anpassbar
representativos = 12           # unverändert gezogene Nutzer
sorteos_parametros = 200       # Ziehungen der Unsicherheit (F9, F11)
usuarios_incertidumbre = 3000  # dieselbe Population in jeder Ziehung
usuarios_hipotesis = 20000

[informe]
titulo = "…"
metricas_principales = ["contacto_total", "perdida_por_codigo", "con_friccion"]
```

`statfish correr --rapido` teilt die Größen, um zu iterieren. Das Manifest hält fest, dass der Lauf ein schneller war.

## Parameter

```toml
[[parametros]]
id = "movil_si_redes"
texto = "Handy, wenn über soziale Netzwerke gekommen"
p50 = 0.80
p10 = 0.65
p90 = 0.90
fuente = "prior:elicitacion"          # ancla:<id> | prior:elicitacion | codigo:<regla> | definicion
anclas = ["statcounter-CL-plataforma-2026-10"]   # optional: Anker, die den Prior informieren
nota = "…"

[[parametros]]
id = "arreglo_r1"                     # Schalter einer Hypothese: ist false, wird nicht gezogen
texto = "Korrektur von R1"
interruptor = true
```

- Verlangt wird 0 ≤ p10 ≤ p50 ≤ p90 ≤ 1.
- In der Unsicherheit wird jeder Parameter mit einer an seine Quantile angepassten Beta gezogen (F1).
- Ist p10 = p90, bleibt der Parameter fest.

## Kategoriale Verteilungen

```toml
[[distribuciones]]
id = "disp_base"
valores = { escritorio = 0.5005, movil = 0.4912, tablet = 0.0083 }
kappa = 200                                     # optional: standardmäßig je nach Quelle (F2)
fuente = "ancla:statcounter-CL-plataforma-2026-10"
nota = "Tablet auf 0,83 % angepasst, damit die Summe 1 ergibt."
```

- Die Wahrscheinlichkeiten ergeben 1, mit einer Toleranz von 10⁻⁹.
- In der Unsicherheit wird jede Verteilung als Dirichlet(κ·p) gezogen.
- Mit `fuente = "ancla:<id>"` vergleicht `validar` jeden Wert mit dem in `anclas/` kopierten Anker und warnt, wenn er um mehr als 1 Punkt abweicht.

## Variablen (das Netz)

```toml
[[variables]]
id = "dispositivo"
valores = ["escritorio", "movil", "tablet"]     # der Träger, der aus dem Code kommt
uniforme = 2                                    # optional: Index seiner Gleichverteilten (F4)
soporte = [{ cita = "CLAUDE.md:102-119", extracto = "## 5. Responsive Design" }]
relato = false                                  # true: nur Erzählung, darf den Ablauf nicht berühren

  [[variables.casos]]                           # es gilt der erste, der passt
  si = "relacion == 'cliente_brief'"
  dist = "disp_cliente"                         # eine deklarierte Verteilung

  [[variables.casos]]
  si = "canal == 'redes'"
  dist = { movil = "p.movil_si_redes", tablet = "0.01", escritorio = "1 - p.movil_si_redes - 0.01" }

  [[variables.casos]]
  dist = "disp_base"                            # ohne si: passt immer
```

Jeder Fall trägt genau einen davon:

| Schlüssel | Was er macht | Verbraucht seine Gleichverteilte |
|---|---|---|
| `valor = "<expresión>"` | Deterministischer Wert | Nein |
| `prob = "<expresión>"` | Boolesch: `true`, wenn u < p (die Variable trägt `valores = [true, false]`) | Ja |
| `dist = "<id>"` | Zieht aus einer deklarierten Verteilung | Ja |
| `dist = { v = "<expr>", … }` | Zieht aus einer Inline-Verteilung, mit Wahrscheinlichkeiten als Ausdrücken | Ja |

Mit `dist` können zwei Modifikatoren stehen:

- **`inclinacion = { v = factor, … }`** multipliziert jede Wahrscheinlichkeit mit ihrem Faktor, der 1 ist, wenn er fehlt, und normalisiert. Eine leere Tabelle normalisiert ebenfalls.
- **`transformar = "<Ausdruck mit x>"`** ersetzt den gezogenen Wert `x` durch einen anderen. Die Wahrscheinlichkeit des Endwerts summiert die der Rohwerte, die zu ihm führen.

Jede Zufallsvariable hat ihre eigene Gleichverteilte. Deshalb ordnet eine Gewichtsänderung die anderen nicht neu (gemeinsame Zufallszahlen, F4). Explizite Indizes werden respektiert; die übrigen nehmen den nächsten freien in Deklarationsreihenfolge.

## Einschränkungen

```toml
[[restricciones]]
texto = "iOS und iPadOS nutzen WebKit, egal welcher Browser"
expr = "sistema not in ('ios', 'ipados') or motor == 'webkit'"
evidencia = [{ cita = "CLAUDE.md:124", extracto = "…" }]
```

`validar` prüft sie an Nutzern, die mit p50, mit dem abgeflachten Netz und mit gezogenen Parametern gezogen wurden. `correr` prüft sie an allen Nutzern mit Spur.

## Personen

`[personas]` sagt, welche Variable des Netzes jede Basisdimension ausfüllt. Alle neun sind Pflicht; `extras` fügt der Karte und den CSV weitere Variablen hinzu.

```toml
[personas]
genero = "genero"
edad = "edad"
nivel_socioeconomico = "nse"         # die Gruppen des Landes: in Chile die GSE der AIM oder die Quintile der CASEN
nivel_tecnologico = "nivel_tec"
ubicacion = "zona"
objetivo = "objetivo"                # was die Person erreichen will: die Werte sind die von [cadena.cumple]
necesidad = "necesidad"
dispositivo = "dispositivo"
pantalla = "pantalla"                # Werte „BREITExHÖHE“ in CSS-px
extras = ["cliente"]

[personas.depende]                   # wovon jede Dimension (oder Variable) abhängt
objetivo = ["nivel_socioeconomico", "cliente"]
necesidad = ["objetivo"]
nivel_tecnologico = ["edad", "nivel_socioeconomico"]
dispositivo = ["nivel_socioeconomico"]
pantalla = ["dispositivo", "nivel_socioeconomico"]
ubicacion = ["nivel_socioeconomico"]
```

- **Ohne `[personas]`** läuft das Modell wie zuvor, aber ohne Karte, ohne Tabellen (`perfiles.csv` und `usuarios.csv`) und ohne Kohärenz. `validar` warnt davor.
- **Abhängigkeiten.** `validar` prüft, dass die Fälle jeder Dimension jede deklarierte Abhängigkeit direkt oder indirekt lesen. Liest `objetivo` nicht `nse`, ist es ein Fehler: Ohne das kann eine Person mit niedrigem SES mit dem Ziel einer Person mit hohem SES herauskommen, mit der Häufigkeit des Produkts der Randverteilungen. Jede bedingte Verteilung („Ziel gegeben SES D oder E“) wird getrennt verankert oder erfragt.
- **`pantalla`.** Ihre Werte sind „BREITExHÖHE“, zum Beispiel `"360x800"`. Die Engine leitet `ancho` und `alto` als numerische Variablen ab, sodass Ausdrücke `ancho < 768` nutzen können. Deklariere sie nicht.
- **`genero`** sollte reine Erzählung sein (`relato = true`). Berührt sie den Ablauf, warnt `validar`: Das darf sie nur mit einem deklarierten Effekt mit Quelle.
- **Profile.** Mit `[personas]` trägt jedes Profil `texto` (siehe [Profile](#perfiles)).

**Das technische Niveau** ist eine Konvention, kein Schlüssel. Ein niedriges Niveau senkt die Wahrscheinlichkeiten, etwas zu finden und zu lösen, mit einem Multiplikator, der ein `[[parametros]]` mit p10 und p90 ist und daher in die Unsicherheit und in Morris eingeht:

```toml
[estados.locales]
tec = "p.mult_tec_bajo if nivel_tec == 'bajo' else (p.mult_tec_medio if nivel_tec == 'medio' else 1)"
q = "min(1, p.encuentra_cta * tec)"  # der komplementäre Zweig ist 1 - q
```

**Die Karte** eines Profils ist der sequenzielle Modus: in der Reihenfolge des Netzes der häufigste Wert jeder Dimension unter denen, die schon die zuvor gewählten Werte haben. Sie ist immer eine Person, die in der Population existiert. Der Modus jeder Dimension für sich taugt nicht, weil er Stücke verschiedener Untergruppen zusammenfügen und jemanden beschreiben kann, den es nicht gibt. Die fünf häufigsten vollständigen Kombinationen und die Randverteilungen stehen getrennt, als Stütze.

### Kohärenz: das Unwahrscheinliche

Das Unmögliche kommt in `[[restricciones]]`, die es auf P = 0 setzen. Das Unwahrscheinliche kommt in `[[coherencia]]`, eine Schranke für P(expr | dado):

```toml
[[coherencia]]
id = "C1"
texto = "Mit SES D oder E sucht fast niemand den Premium-Tarif zu $189.000"
expr = "objetivo == 'plan_premium'"
dado = "nse in ('D', 'E')"           # optional
maximo = 0.06                        # maximo, minimo oder beide
fuente = "prior:elicitacion"         # optional: ancla:<id> | prior:elicitacion | codigo:<regla> | definicion
evidencia = [{ cita = "index.html:37", extracto = "<p class=\"precio\">$189.000 al año</p>" }]
nota = "…"
```

- `expr` und `dado` nutzen nur Variablen des Nutzers, ohne `p.` oder `d.`.
- Sie ist verletzt, wenn die Stichprobe die Schranke um mehr als 3 Standardabweichungen der Schranke überschreitet (F18), sodass eine kleine Stichprobe keine Fehlalarme gibt.
- `validar` prüft sie mit 1.500 Nutzern bei p50 und scheitert, wenn sie verletzt ist. `correr` prüft sie über die große Population und legt sie in `resultados.json` (`coherencia`) und im Bericht ab.
- In `usuarios.csv` ist die Spalte `coherencia` entweder `ok` oder die Ids der Schranken, in deren unwahrscheinliche Menge der Nutzer fällt: Sie zu streifen ist kein Fehler, verdient aber einen Blick.
- Die Markierungen der Prüfer und was mit jeder geschah, stehen in `descubrimientos/coherencia.toml`. `validar` warnt vor Markierungen ohne Entscheidung.

## Regeln

```toml
[[reglas]]
id = "R1"
texto = "Der Name nimmt nur Buchstaben, diakritische Zeichen, Leerzeichen und den geraden Apostroph an"
friccion = true                       # kann das Ziel verlieren lassen oder verzögern
patron = "P-NOMBRE-SOLO-LETRAS"       # optional: Muster aus dem Katalog
cw = ["sí", "sí", "sí", "en parte"]   # Cognitive Walkthrough: versucht, bemerkt, verknüpft, sieht den Fortschritt
nota_cw = "Der Hinweis sagt, was zu tun ist, verlangt aber, den Namen anders zu schreiben."
evidencia = [{ cita = "src/lib/contacto.js:89-91", extracto = "export const NOMBRE_VALIDO = …" }]
```

Der Beleg ist Pflicht: Ohne Fundstelle kommt die Regel nicht ins Modell. Jedes `cw` ist „sí“, „no“ oder „en parte“.

Eine Fundstelle in einem verwandten Repository (`statfish contexto --repo-relacionado <ruta>`) trägt den Namen seines Ordners vorne: `{ cita = "backend:supabase/migrations/002.sql:14", extracto = "invitacion text not null" }`. `statfish
evidencia` prüft sie gegen dieses Repository und seinen Commit. Ein Auszug, der ganz in einem Kommentar steht, wird markiert: `validar` warnt vor der Reibungsregel, die nur Kommentare zitiert.

## Die Nutzungskette

```toml
[cadena]
inicio = "inicio"
profundidad_maxima = 30            # Summe über Pfade; wird sie überschritten, wird (I − Q)⁻¹R gelöst (F7)
atribuibles = ["abandono_por_friccion", "perdida_silenciosa", "correo_directo", "contacto_con_friccion"]
perdida = ["abandono_por_friccion", "perdida_silenciosa"]   # zählen als „gehen verloren“
con_friccion = { contacto = "contacto_con_friccion" }       # der Ausgang ändert sich, wenn es Reibung gab

[cadena.desenlaces]                # id = Text; die Reihenfolge ist die der Tabellen
contacto = "Kontakt ohne Reibung"
contacto_con_friccion = "Kontakt nach einem Reibungspunkt"
abandono_por_friccion = "Geht wegen eines Reibungspunkts im Code"
```

Mit `[personas]` sagt `[cadena.cumple]`, welches Ziel jeder Ausgang erfüllt und auf welchem Weg:

```toml
[cadena.cumple]                    # Ausgang = { Ziel, Weg }
solicitud_basica = { objetivo = "agendar_basica", ruta = "prevista" }
whatsapp_basica = { objetivo = "agendar_basica", ruta = "otra" }
solicitud_premium = { objetivo = "plan_premium", ruta = "prevista" }
```

Jeder Nutzer wird nach seinem eigenen `objetivo` eingeordnet:

| Kategorie | Wann |
|---|---|
| `logra` | Der Ausgang erfüllt sein Ziel auf dem vorgesehenen Weg |
| `otra_ruta` | Er erfüllt sein Ziel auf einem anderen Weg (`ruta = "otra"`) |
| `otro_objetivo` | Er erfüllt ein Ziel, das nicht seines ist |
| `omite` | Der Ausgang steht nicht in `[cadena.cumple]`: Er erreicht nichts |

`validar` prüft, dass jeder Ausgang existiert und jedes Ziel ein Wert der Variable `objetivo` ist. Die vier Kategorien werden insgesamt, pro Profil, pro Ziel und in jeder Ziehung der Unsicherheit berechnet.

Ein Zustand kann Argumente (`args`) haben, mit optionalem `por_defecto`, und lokale Werte (`locales`), die der Reihe nach ausgewertet werden. Seine Zweige stehen direkt (`[[estados.ramas]]`) oder in Fällen (`[[estados.casos]]`): Es gilt der erste Fall, der passt, mit eigenen `locales` und `ramas`.

```toml
[[estados]]
id = "envio_correo"
args = ["intento"]
por_defecto = { intento = 1 }
nombre = "Versand per E-Mail{' (2. Versuch)' if intento == 2 else ''}"   # Vorlage: der Zustand in der Spur
superficies = ["POST /api/contacto"]                                     # werden berührt, wenn der Zustand durchlaufen wird

[estados.locales]
tn = "p.token_no_listo_normal if intento == 1 else 0.002"
tf = "p.turnstile_falla_normal"

  [[estados.ramas]]
  prob = "(1 - tn) * (1 - tf)"
  va = "FIN:contacto"                 # FIN:<desenlace>, <estado> oder $<argumento>
  accion = "sendet ab: „¡Gracias por escribirnos!“"

  [[estados.ramas]]
  si = "agente"                       # optional: der Zweig existiert nur, wenn er passt
  prob = "tn"
  va = "tras_error"
  con = { intento = "intento", causa = "'R4'" }   # Argumente des Ziels (Ausdrücke)
  accion = "sendet ab, bevor das Token da ist: 403"
  arco = "403 ohne Token"             # optional: Identität des Bogens in der Abdeckung (standardmäßig accion)
  regla = "R4"                        # Vorlage: kann "{causa}" sein
  superficies = ["Fehlerhinweis"]     # optional: werden berührt, wenn der Zweig genommen wird
```

Die Regeln jedes Zustands:

- Die Zweige eines Zustands ergeben für jeden Nutzer 1. `validar` prüft das.
- Zweige mit Wahrscheinlichkeit 0 gibt es nicht: Sie werden nicht gezogen, nicht durchlaufen und zählen nicht als Bögen.
- Der Ausgang eines Pfads wird der **letzten Reibungsregel** des Pfads zugerechnet (F8). Steht der Ausgang in `con_friccion` und gab es Reibung, ändert er sich.
- Ein Bogen ist das Paar (Zustand, `arco` oder `accion`), ohne die Argumente. Konkrete Routen werden als Oberflächen modelliert.
- Ein Ziel `$siguiente` nimmt den Zustand aus einem Argument. Die Argumente, die das Ziel nicht erhält, kommen aus seinem `por_defecto`.

### Visueller Beleg: `v.<pantalla>.<elemento>`

Hat der Lauf ein Rendering (`render/<pantalla>/<ancho>x<alto>.json`), können die Ausdrücke der Kette `v.<pantalla>.<elemento>` nutzen: die Wahrscheinlichkeit, dass der Nutzer dieses Element in seinem Fenster findet (F16).

```toml
[estados.locales]
q = "min(1, v.inicio.cta_portada * tec)"
```

- **Das Fenster** jedes Nutzers ist die gerenderte Größe desselben Geräts und derselben Breakpoint-Klasse, die seinem `pantalla` am nächsten kommt. Es steht in der Spalte `ventana` von `usuarios.csv`.
- **Wo es genutzt wird.** Nur in der Kette: Zustände, Fälle und Zweige, mit ihren lokalen Werten und Vorlagen. Im Netz, in den Metriken oder in den Profilen ist es ein Fehler.
- **Was `validar` prüft.** Dass Bildschirm und Element im Skript stehen. Ein Element, das der Selektor in einer Größe nicht findet, ergibt dort P = 0, mit einer Warnung.
- **Die vier Parameter von F16** sind mit Rendering Pflicht. Es sind gewöhnliche `[[parametros]]` mit p10 bis p90, sodass Unsicherheit und Morris sie einschließen. Sie können keine Schalter sein.
- **Eine visuelle Korrektur wird gemessen, nicht angenommen.** In `render/guion.json` ist eine Variante dieselbe `ruta` mit einer anderen `id` und einem `estilo`: dem CSS der Korrektur, das das Rendering vor dem Messen einfügt. Die Kette liest sie mit dem Schalter der Korrektur:

  ```toml
  locales = { q = "min(1, (v.inicio_r4.cta_premium if p.arreglo_r4 else v.inicio.cta_premium) * tec)" }
  ```

  Findet der Nutzer das Element mit der Korrektur trotzdem nicht, ist dieser Zweig kein Reibungspunkt des Codes mehr: Er geht zu `FIN:abandono`, ohne Regel.

| Parameter | Was er ist | Symbol |
|---|---|---|
| `visual_retencion` | Die Aufmerksamkeit, die nach jedem gescrollten Bildschirm bleibt | r |
| `visual_izquierda` | Die Neigung des Blicks nach links | β |
| `visual_area` | Wie stark die Fläche des Elements wiegt | γ |
| `visual_persistencia` | Die Wahrscheinlichkeit, weiterzusuchen, nachdem man etwas anderes angesehen hat | ρ |

## Metriken

```toml
[[metricas]]
id = "perdida_por_codigo"
texto = "Dem Code zurechenbarer Verlust"
expr = "abandono_por_friccion + perdida_silenciosa"   # Summe von Ausgängen, in dieser Reihenfolge
```

## Profile

```toml
[[perfiles]]          # es gilt das erste, das passt; das letzte sollte si = "True" sein
id = "S6"
nombre = "Kunde mit dem Link zum Brief"
si = "relacion == 'cliente_brief'"
texto = "Hat den Link zum Brief bekommen und kommt, um ihn auszufüllen."   # Pflicht mit [personas]
```

Der Bericht listet sie nach Id, in natürlicher Reihenfolge: S1, S2, …, S10. Mit `[personas]` sagt `texto` in einem Satz, wer es ist und weshalb er kommt; es steht in der Karte, im HTML und in `perfiles.csv`.

## Abdeckung

```toml
[[factores]]          # alle Wertepaare dieser Faktoren müssen vorkommen (F6)
id = "plataforma"
expr = "'android' if sistema == 'android' else 'otra'"

[[superficies]]       # zusätzlich zählt jede Regel als Oberfläche
id = "/servicios/tiendas-online"
clase = "Leistungsseite (src/paginas/Servicio.jsx)"   # Äquivalenzklasse
usuario = "agente"    # optional: wird vom Nutzer berührt, ohne eigenen Zweig

[cobertura]
candidatos_universo = 60000      # Nutzer von q, um das Universum der Paare zu schätzen
candidatos_por_vuelta = 3000     # Kandidaten pro Runde des AETG
universo_arcos = 20000           # davon, wie viele für das Universum der Bögen genutzt werden

[cobertura.aplanada.parametros]  # q: dasselbe Netz mit aufgeblähtem Seltenen
js_off = 0.15

[cobertura.aplanada.distribuciones]
canal = { google = 0.2, redes = 0.8 }
servicio_base = "uniforme"
```

## Sensitivität

```toml
[sensibilidad]        # Morris (F10); die Reihenfolge der Parameter legt die Ziehungen fest
parametros = ["resuelve_nombre_claro", "pega_rapido_comparando"]
metricas = ["contacto_total", "perdida_por_codigo"]
ordenar_por = "perdida_por_codigo"
trayectorias = 10
niveles = 4
usuarios = 2000       # die ersten der Population der Unsicherheit
```

## Hypothesen

```toml
[[hipotesis]]         # nur Parameteränderungen; eine Korrektur ist ein Schalter
id = "r9"
texto = "R9: „Cuéntanos tu proyecto“ vom Kopf zum Formular"
cambios = { usa_cta_brief_web = 0.0 }
```

## Meinung und Ansteckung

Optional. Ohne `[contagio]` durchläuft jeder Nutzer das Produkt allein, und am Ergebnis ändert sich nichts. Mit dem Abschnitt geht jeder mit einer Meinung, je nachdem, wie es ihm ergangen ist, und kann sie denen erzählen, die danach kommen:

```toml
[contagio]
texto = "Mundpropaganda unter Kunden"
comparte = "p.cuenta_mala if opinion == 'adversa' else p.cuenta_buena"   # P(erzählt seine Erfahrung)
alcance = "(20 if cliente == 'empresa' else 10) * p.alcance"             # wie viele Personen es im Mittel erreicht
convence = "p.convence"                     # P(wer zuhört, glaubt es)
susceptible = "1"                           # optional: wie sehr die zuhörende Person es glaubt, von 0 bis 1
homofilia = "p.homofilia"                   # optional: der Anteil der Zuhörenden aus derselben Gruppe
grupo = "cliente"                           # optional: was „seine Gruppe“ ist; standardmäßig sein Profil
rondas = 4                                  # optional (5): wie viele neue Kohorten kommen
agentes = 1500                              # optional (2.000): Personen der Simulation, die F20 prüft
repeticiones = 30                           # optional (40): Wiederholungen dieser Simulation

[contagio.opinion]                          # mit welcher Meinung jeder Ausgang endet; die fehlenden haben keine
solicitud_basica = "favorable"
abandono_por_friccion = "adversa"
```

- **Wer erzählt und wer zuhört.** `comparte`, `alcance` und `convence` beschreiben die erzählende Person, `susceptible` die zuhörende. Alle vier können `opinion` lesen, die erzählte Meinung (`favorable` oder `adversa`), sowie die Variablen des Nutzers. `homofilia` und `grupo` lesen nur Variablen. Alles, was eine Wahrscheinlichkeit ist, liegt zwischen 0 und 1; `alcance` ab 0.
- **Das Gute und das Schlechte, jeweils mit eigenem Prior.** Die Engine nimmt nicht an, dass eine schlechte Erfahrung öfter erzählt wird. Wenn das Modell es sagt, dann mit einem Prior mit Bereich für jede.
- **`opinion_previa`.** Mit dem Abschnitt fügt die Engine diese Variable hinzu: was die ankommende Person mitbringt, `ninguna`, `favorable` oder `adversa`. Nur die Kette kann sie lesen, weil sie sich von Runde zu Runde ändert:

  ```toml
  [[estados]]
  id = "llegada"
  locales = { desiste = "p.desiste_si_adversa if opinion_previa == 'adversa' else 0.0" }
  ```

  `validar` prüft die Kette mit jeder vorherigen Meinung und warnt, wenn niemand sie liest: Dann werden die Meinungen erzählt, ändern aber nichts an dem, was jemand tut.
- **Die Formeln.** F19 ist die Wahrscheinlichkeit, dass jeder Nutzer jemanden überzeugt. F20 trägt die Meinungen von einer Kohorte zur nächsten (siehe [formulas.md](formulas.md)). Runde 0 ist das Modell ohne Ansteckung.
- **Sensitivität.** `sensibilidad = ["…"]` sagt, welche Annahmen in ihr Morris eingehen. Standardmäßig die, die die Ausdrücke des Abschnitts nutzen und einen Bereich haben.

## Treue des Generators

Zusätzlich zur automatischen Prüfung jedes Falls des Netzes (F12) lassen sich Randverteilungen deklarieren:

```toml
[[fidelidad]]
texto = "iOS, gegeben Handy (Anker)"
expr = "sistema == 'ios'"
dado = "dispositivo == 'movil'"
declarada = "d.sistema_movil.ios"
```

## Synthetische Namen

```toml
[nombres.listas]
mujer = ["Camila", "Javiera"]
hombre = ["Matías", "Diego"]
otro = ["Alex", "Ariel"]
apellido = ["González", "Muñoz"]
empresa = ["Reparto Rápido SpA"]

[[nombres.casos]]     # es gilt der erste, der passt; Ziehungen der Reihe nach, die letzte gewinnt
si = "cliente == 'empresa'"
sorteos = ["e:empresa"]
plantilla = "{e}"

[[nombres.casos]]
si = "genero == 'mujer'"
sorteos = ["n:mujer", "a:apellido"]
plantilla = "{n} {a}"

[[nombres.casos]]
sorteos = ["n:otro", "a:apellido"]
plantilla = "{n} {a}"
```

Die Namen gehören keinen echten Personen. Wiederholt sich einer, wird neu gezogen. Mit `[personas]` muss der Name zum Geschlecht passen: Trenne die Listen nach Geschlecht und wähle die Liste mit dem `si` jedes Falls. Liest kein Fall die Variable von `genero`, warnt `validar`.

## Die anderen Dateien des Laufs

| Datei | Wer sie schreibt | Was sie enthält |
|---|---|---|
| `contexto.toml` | `statfish contexto` | Frage, Land, Zielgruppe, Datum, Sprache des Berichts, Repository und sein relativer Pfad, Commit, Stack |
| `descubrimientos/inventario.json` | `statfish contexto` oder `statfish inventario` | Dateien mit Zeilen, Bytes, Tokens (F17) und Typ; die Klasse des Repositorys und die Lese-Batches |
| `descubrimientos/candidatos.json` | `statfish candidatos` | Die Stellen, an denen ein Ablauf scheitern kann, pro Batch, und wie viele wegen der Obergrenze oder des Ablaufs draußen blieben |
| `descubrimientos/lotes/<lote>.json` | Die Agenten `explorador` | Was jeder Batch gefunden hat, mit Belegen, und seine Antwort auf jeden Kandidaten |
| `descubrimientos/candidatos.toml` | `statfish descubrimientos` | Was für jeden Kandidaten geantwortet wurde und warum |
| `descubrimientos/*.toml` | `statfish descubrimientos` und der Agent | `producto`, `marca`, `objetivos`, `pantallas`, `reglas`, `entorno`, `audiencia` und `datos`, zusammengeführt und mit Fundstelle; `lotes.toml` ist das Logbuch des Gelesenen |
| `descubrimientos/revision/` | `statfish revision` und die Agenten `revisor` | `muestra.json`, die Markierungen `k*.json` und `consenso.json` |
| `descubrimientos/coherencia.toml` | Der Agent | Was mit jeder Markierung geschah: Einschränkung, Schranke, Abhängigkeit oder verworfen |
| `recorrido.toml` | Der Agent | Logbuch, Karte des Codes, Checkliste der Muster, verworfene Hypothesen |
| `anclas/` | `statfish anclas --copiar` oder der Agent | Kopien der Anker, die der Lauf nutzt |
| `elicitacion/k*.json` | Der Agent `elicitador` | Die K Antworten, unverändert |
| `elicitacion/combinada.json` | `statfish elicitar combinar` | Die Mischung (F3) und die Divergenz (F13) |
| `relatos.toml` | Der Agent | Eine Zeile pro Nutzer, mit seiner `huella` |
| `hallazgos.toml`, `lectura.md` | Der Agent | Mit Markern (siehe [informe.md](informe.md)) |
| `conteos.toml`, `calibracion.toml` | Der Agent und `statfish calibrar` | Echte Zählungen und Posterior-Parameter |
| `render/pantallas.json` | `statfish pantallas` | Die gerenderten Größen, warum jede gewählt wurde, ihre Masse und welcher Anteil jedes Profils abgedeckt ist |
| `render/guion.json` | `statfish pantallas` (aus `pantallas.toml`) und der Agent | Pro Bildschirm: Route, Schritte (`click`, `llenar`, `elegir`, `esperar`, `tecla`), Elemente `{id: selector}` und, in einer Variante, `estilo`: das CSS einer Korrektur |
| `render/<pantalla>/<ancho>x<alto>.{png,json}` | `statfish-render` (Playwright) | Der Screenshot der ganzen Seite und die Messung jedes Elements: Box, ob es sichtbar ist, ob etwas es verdeckt, und sein Kontrast. Ein auf zwei Zeilen umbrochener Link bringt `fragmentos` mit, eine Box pro Zeile |
| `comprobacion/guion.json` | Der Agent | Wie jeder Reibungspunkt in einem Browser geprüft wird (siehe [comprobacion.md](comprobacion.md)) |
| `comprobacion/resultados.json` | `statfish-comprobar` (Playwright) | Ob jeder Reibungspunkt auftritt und was der Nutzer gesehen hat |
| `salida/`, `informe.md`, `informe.html`, `manifiesto.json` | `statfish correr` | Das Berechnete; wird nicht von Hand bearbeitet |

Neu in `salida/`, neben `resultados.json` und dem Übrigen:

- `perfiles.csv` und `usuarios.csv`: UTF-8, Komma als Trennzeichen und Dezimalpunkt (siehe [informe.md](informe.md)).
- `visual/<pantalla>/<ancho>x<alto>.json`: das Aufmerksamkeitsfeld bei p50 und die Heatmap jedes Renderings.
- `visual/<pantalla>/<ancho>x<alto>.png`: dasselbe Feld als Bild, zum Ansehen (siehe [informe.md](informe.md)). `statfish visual` schreibt es ebenfalls.
