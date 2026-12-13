# Format de `modelo.toml`

Un fichier par exécution. `statfish validar` le lit et `statfish correr` le calcule. Les expressions et les modèles de texte suivent [expresiones.md](expresiones.md). `statfish contexto` laisse dans l’exécution un modèle qui valide déjà, pour partir de là.

**L’ordre compte.** L’ordre des paramètres et des distributions fixe l’ordre des tirages de l’incertitude. Celui des variables est l’ordre d’évaluation du réseau : chaque variable ne peut utiliser que les précédentes. Celui des cas et des branches fixe ce qui s’applique et dans quel ordre les probabilités s’additionnent. Avec le même ordre et la même graine, on obtient les mêmes octets.

## Un fichier ou plusieurs parties

Le modèle peut tenir entièrement dans `modelo.toml` ou être réparti dans `modelo/*.toml` :

```text
modelo/
├── 1-cabecera.toml     [modelo], [corrida], [informe]
├── 2-red.toml          [[parametros]], [[distribuciones]], [[variables]], [personas]
├── 3-reglas.toml       [[reglas]], [[restricciones]], [[coherencia]]
├── 4-cadena.toml       [cadena], [[estados]]
└── 5-analisis.toml     [[metricas]], [[perfiles]], [[hipotesis]] et le reste
```

- Les parties se réunissent par ordre de nom, en lisant les nombres comme des nombres : `2-…` passe avant `10-…`.
- Les listes (`[[reglas]]`, `[[estados]]`) se réunissent dans cet ordre. Les tables se complètent entre elles, et une même clé dans deux parties est une erreur.
- Si `modelo/` contient une partie, `modelo.toml` n’est pas utilisé. `validar` le signale, sauf s’il s’agit du modèle inchangé.

Écrire par parties évite de perdre tout le modèle si quelque chose s’interrompt. `statfish validar <corrida> --parcial` vérifie ce qui est déjà écrit : ce qui manque reste **en attente** et ce qui est mal écrit reste une erreur. Sans rien en attente, il valide en entier.

## En-tête et tailles

```toml
[modelo]
nombre = "Volutus, landing : qui n’arrive ni à obtenir un devis ni à prendre contact"
descripcion = "…"
nota = "…"                     # apparaît dans le rapport, sous l’en-tête

[corrida]
semilla = 20261120
uniformes = 26                 # facultatif : uniformes par utilisateur (par défaut, celles qu’utilise le réseau)
poblacion = 250000             # par défaut : utilisateurs avec dénouement exact, paramètres à p50 ; modifiable
representativos = 12           # utilisateurs tirés tels quels
sorteos_parametros = 200       # tirages de l’incertitude (F9, F11)
usuarios_incertidumbre = 3000  # même population à chaque tirage
usuarios_hipotesis = 20000

[informe]
titulo = "…"
metricas_principales = ["contacto_total", "perdida_por_codigo", "con_friccion"]
```

`statfish correr --rapido` divise les tailles pour itérer. Le manifeste garde la trace que l’exécution a été rapide.

## Paramètres

```toml
[[parametros]]
id = "movil_si_redes"
texto = "Mobile, s’il arrive par les réseaux sociaux"
p50 = 0.80
p10 = 0.65
p90 = 0.90
fuente = "prior:elicitacion"          # ancla:<id> | prior:elicitacion | codigo:<regla> | definicion
anclas = ["statcounter-CL-plataforma-2026-10"]   # facultatif : ancres qui renseignent l’a priori
nota = "…"

[[parametros]]
id = "arreglo_r1"                     # interrupteur d’une hypothèse : vaut false, n’est pas tiré
texto = "Correctif de R1"
interruptor = true
```

- On exige 0 ≤ p10 ≤ p50 ≤ p90 ≤ 1.
- Dans l’incertitude, chaque paramètre est tiré avec une Bêta ajustée à ses quantiles (F1).
- Si p10 = p90, le paramètre reste fixe.

## Distributions catégorielles

```toml
[[distribuciones]]
id = "disp_base"
valores = { escritorio = 0.5005, movil = 0.4912, tablet = 0.0083 }
kappa = 200                                     # facultatif : par défaut selon la source (F2)
fuente = "ancla:statcounter-CL-plataforma-2026-10"
nota = "Tablette ajustée à 0,83 % pour que la somme fasse 1."
```

- Les probabilités somment à 1, avec une tolérance de 10⁻⁹.
- Dans l’incertitude, chaque distribution est tirée comme Dirichlet(κ·p).
- Avec `fuente = "ancla:<id>"`, `validar` compare chaque valeur à l’ancre copiée dans `anclas/` et avertit si elle s’en écarte de plus de 1 point.

## Variables (le réseau)

```toml
[[variables]]
id = "dispositivo"
valores = ["escritorio", "movil", "tablet"]     # le support, qui vient du code
uniforme = 2                                    # facultatif : indice de son uniforme (F4)
soporte = [{ cita = "CLAUDE.md:102-119", extracto = "## 5. Responsive Design" }]
relato = false                                  # true : récit seulement, ne peut pas toucher au parcours

  [[variables.casos]]                           # le premier qui correspond s’applique
  si = "relacion == 'cliente_brief'"
  dist = "disp_cliente"                         # une distribution déclarée

  [[variables.casos]]
  si = "canal == 'redes'"
  dist = { movil = "p.movil_si_redes", tablet = "0.01", escritorio = "1 - p.movil_si_redes - 0.01" }

  [[variables.casos]]
  dist = "disp_base"                            # sans si : correspond toujours
```

Chaque cas porte exactement l’un de ceux-ci :

| Clé | Ce qu’elle fait | Consomme son uniforme |
|---|---|---|
| `valor = "<expresión>"` | Valeur déterministe | Non |
| `prob = "<expresión>"` | Booléenne : `true` si u < p (la variable porte `valores = [true, false]`) | Oui |
| `dist = "<id>"` | Tire d’une distribution déclarée | Oui |
| `dist = { v = "<expr>", … }` | Tire d’une distribution en ligne, avec des probabilités sous forme d’expressions | Oui |

Deux modificateurs peuvent accompagner `dist` :

- **`inclinacion = { v = factor, … }`** multiplie chaque probabilité par son facteur, qui vaut 1 s’il manque, et normalise. Une table vide normalise aussi.
- **`transformar = "<expression avec x>"`** remplace la valeur tirée `x` par une autre. La probabilité de la valeur finale additionne celle des valeurs brutes qui y mènent.

Chaque variable aléatoire a son propre uniforme. C’est pourquoi changer un poids ne réordonne pas les autres (nombres aléatoires communs, F4). Les indices explicites sont respectés ; les autres prennent le suivant libre dans l’ordre de déclaration.

## Contraintes

```toml
[[restricciones]]
texto = "iOS et iPadOS utilisent WebKit, quel que soit le navigateur"
expr = "sistema not in ('ios', 'ipados') or motor == 'webkit'"
evidencia = [{ cita = "CLAUDE.md:124", extracto = "…" }]
```

`validar` les vérifie sur des utilisateurs tirés à p50, avec le réseau aplati et avec des paramètres tirés. `correr` les vérifie sur tous les utilisateurs avec trace.

## Personnes

`[personas]` dit quelle variable du réseau remplit chaque dimension de base. Les neuf sont obligatoires ; `extras` ajoute d’autres variables à la fiche et aux CSV.

```toml
[personas]
genero = "genero"
edad = "edad"
nivel_socioeconomico = "nse"         # les groupes du pays : au Chili, les GSE de l’AIM ou les quintiles de la CASEN
nivel_tecnologico = "nivel_tec"
ubicacion = "zona"
objetivo = "objetivo"                # ce qu’il vient obtenir : ses valeurs sont celles de [cadena.cumple]
necesidad = "necesidad"
dispositivo = "dispositivo"
pantalla = "pantalla"                # valeurs « LARGEURxHAUTEUR » en px CSS
extras = ["cliente"]

[personas.depende]                   # de quoi dépend chaque dimension (ou variable)
objetivo = ["nivel_socioeconomico", "cliente"]
necesidad = ["objetivo"]
nivel_tecnologico = ["edad", "nivel_socioeconomico"]
dispositivo = ["nivel_socioeconomico"]
pantalla = ["dispositivo", "nivel_socioeconomico"]
ubicacion = ["nivel_socioeconomico"]
```

- **Sans `[personas]`**, le modèle tourne comme avant, mais sans fiche, sans tableaux (`perfiles.csv` et `usuarios.csv`) et sans cohérence. `validar` le signale.
- **Dépendances.** `validar` vérifie que les cas de chaque dimension lisent, directement ou indirectement, chaque dépendance déclarée. Si `objetivo` ne lit pas `nse`, c’est une erreur : sans cela, une personne de NSE bas peut sortir avec l’objectif d’une personne de NSE élevé, avec la fréquence du produit des marginales. Chaque distribution conditionnelle (« objectif sachant NSE D ou E ») s’ancre ou s’élicite séparément.
- **`pantalla`.** Ses valeurs sont « LARGEURxHAUTEUR », par exemple `"360x800"`. Le moteur dérive `ancho` et `alto` comme variables numériques, donc les expressions peuvent utiliser `ancho < 768`. Ne les déclarez pas.
- **`genero`** devrait être de récit (`relato = true`). S’il touche au parcours, `validar` avertit : il ne le fait qu’avec un effet déclaré avec une source.
- **Profils.** Avec `[personas]`, chaque profil porte `texto` (voir [Profils](#perfiles)).

**Le niveau technologique** est une convention, pas une clé. Un niveau bas abaisse les probabilités de trouver et de résoudre avec un multiplicateur, qui est un `[[parametros]]` avec p10 et p90, donc il entre dans l’incertitude et dans Morris :

```toml
[estados.locales]
tec = "p.mult_tec_bajo if nivel_tec == 'bajo' else (p.mult_tec_medio if nivel_tec == 'medio' else 1)"
q = "min(1, p.encuentra_cta * tec)"  # la branche complémentaire est 1 - q
```

**La fiche** d’un profil est le mode séquentiel : dans l’ordre du réseau, la valeur la plus courante de chaque dimension parmi ceux qui ont déjà les valeurs choisies avant. C’est toujours une personne qui existe dans la population. Le mode de chaque dimension prise séparément ne convient pas, car il peut réunir des morceaux de sous-groupes différents et décrire quelqu’un que personne n’est. Les cinq combinaisons complètes les plus courantes et les marginales sont données à part, en appui.

### Cohérence : l’improbable

L’impossible va dans `[[restricciones]]`, qui le fixent à P = 0. L’improbable va dans `[[coherencia]]`, une borne sur P(expr | dado) :

```toml
[[coherencia]]
id = "C1"
texto = "Avec un NSE D ou E, presque personne ne cherche l’offre premium à $189.000"
expr = "objetivo == 'plan_premium'"
dado = "nse in ('D', 'E')"           # facultatif
maximo = 0.06                        # maximo, minimo ou les deux
fuente = "prior:elicitacion"         # facultatif : ancla:<id> | prior:elicitacion | codigo:<regla> | definicion
evidencia = [{ cita = "index.html:37", extracto = "<p class=\"precio\">$189.000 al año</p>" }]
nota = "…"
```

- `expr` et `dado` n’utilisent que des variables de l’utilisateur, sans `p.` ni `d.`.
- Elle est violée si l’échantillon dépasse la borne de plus de 3 écarts types de la borne (F18), donc un petit échantillon ne donne pas de fausses alertes.
- `validar` la vérifie avec 1 500 utilisateurs à p50 et échoue si elle est violée. `correr` la vérifie sur la grande population et la laisse dans `resultados.json` (`coherencia`) et dans le rapport.
- Dans `usuarios.csv`, la colonne `coherencia` vaut `ok` ou les ids des bornes dans l’ensemble improbable desquelles tombe l’utilisateur : l’effleurer n’est pas une erreur, mais mérite un coup d’œil.
- Les signalements des relecteurs et ce qu’on a fait de chacun restent dans `descubrimientos/coherencia.toml`. `validar` signale les signalements sans décision.

## Règles

```toml
[[reglas]]
id = "R1"
texto = "Le nom n’accepte que des lettres, des accents, l’espace et l’apostrophe droite"
friccion = true                       # peut faire perdre ou retarder l’objectif
patron = "P-NOMBRE-SOLO-LETRAS"       # facultatif : motif du catalogue
cw = ["sí", "sí", "sí", "en parte"]   # parcours cognitif : essaie, remarque, associe, voit le progrès
nota_cw = "L’avertissement dit quoi faire, mais lui demande d’écrire son nom autrement."
evidencia = [{ cita = "src/lib/contacto.js:89-91", extracto = "export const NOMBRE_VALIDO = …" }]
```

La preuve est obligatoire : sans citation, la règle n’entre pas dans le modèle. Chaque `cw` vaut « sí », « no » ou « en parte ».

Une citation d’un dépôt lié (`statfish contexto --repo-relacionado <ruta>`) porte le nom de son dossier devant : `{ cita = "backend:supabase/migrations/002.sql:14", extracto = "invitacion text not null" }`. `statfish
evidencia` la vérifie sur ce dépôt et son commit. Un extrait qui se trouve entièrement dans un commentaire est signalé : `validar` avertit de la règle de friction qui ne cite que des commentaires.

## La chaîne d’usage

```toml
[cadena]
inicio = "inicio"
profundidad_maxima = 30            # somme sur les chemins ; si elle est dépassée, on résout (I − Q)⁻¹R (F7)
atribuibles = ["abandono_por_friccion", "perdida_silenciosa", "correo_directo", "contacto_con_friccion"]
perdida = ["abandono_por_friccion", "perdida_silenciosa"]   # comptent comme « perdus »
con_friccion = { contacto = "contacto_con_friccion" }       # le dénouement change s’il y a eu friction

[cadena.desenlaces]                # id = texte ; l’ordre est celui des tableaux
contacto = "Contact sans friction"
contacto_con_friccion = "Contact après une friction"
abandono_por_friccion = "Part à cause d’une friction du code"
```

Avec `[personas]`, `[cadena.cumple]` dit quel objectif remplit chaque dénouement et par quel parcours :

```toml
[cadena.cumple]                    # dénouement = { objectif, parcours }
solicitud_basica = { objetivo = "agendar_basica", ruta = "prevista" }
whatsapp_basica = { objetivo = "agendar_basica", ruta = "otra" }
solicitud_premium = { objetivo = "plan_premium", ruta = "prevista" }
```

Chaque utilisateur est classé selon son propre `objetivo` :

| Catégorie | Quand |
|---|---|
| `logra` | Le dénouement remplit son objectif par le parcours prévu |
| `otra_ruta` | Il remplit son objectif par un autre parcours (`ruta = "otra"`) |
| `otro_objetivo` | Il remplit un objectif qui n’est pas le sien |
| `omite` | Le dénouement n’est pas dans `[cadena.cumple]` : il n’obtient rien |

`validar` vérifie que chaque dénouement existe et que chaque objectif est une valeur de la variable `objetivo`. Les quatre catégories se calculent au total, par profil, par objectif et dans chaque tirage de l’incertitude.

Un état peut avoir des arguments (`args`), avec un `por_defecto` facultatif, et des locales (`locales`), évaluées dans l’ordre. Ses branches sont directes (`[[estados.ramas]]`) ou par cas (`[[estados.casos]]`) : le premier cas qui correspond s’applique, avec ses propres `locales` et `ramas`.

```toml
[[estados]]
id = "envio_correo"
args = ["intento"]
por_defecto = { intento = 1 }
nombre = "Envoi par e-mail{' (2e tentative)' if intento == 2 else ''}"   # modèle de texte : l’état dans la trace
superficies = ["POST /api/contacto"]                                     # touchées en passant par l’état

[estados.locales]
tn = "p.token_no_listo_normal if intento == 1 else 0.002"
tf = "p.turnstile_falla_normal"

  [[estados.ramas]]
  prob = "(1 - tn) * (1 - tf)"
  va = "FIN:contacto"                 # FIN:<desenlace>, <estado> ou $<argumento>
  accion = "envoie : « ¡Gracias por escribirnos! »"

  [[estados.ramas]]
  si = "agente"                       # facultatif : la branche n’existe que si elle correspond
  prob = "tn"
  va = "tras_error"
  con = { intento = "intento", causa = "'R4'" }   # arguments de la destination (expressions)
  accion = "envoie avant que le jeton n’arrive : 403"
  arco = "403 sans jeton"             # facultatif : identité de l’arc dans la couverture (par défaut, accion)
  regla = "R4"                        # modèle de texte : peut être "{causa}"
  superficies = ["avertissement d’erreur"]   # facultatif : touchées en prenant la branche
```

Les règles de chaque état :

- Les branches d’un état somment à 1 pour chaque utilisateur. `validar` le vérifie.
- Les branches de probabilité 0 n’existent pas : elles ne sont ni tirées ni parcourues, et ne comptent pas comme arcs.
- Le dénouement d’un chemin est attribué à la **dernière règle de friction** du chemin (F8). Si le dénouement est dans `con_friccion` et qu’il y a eu friction, il change.
- Un arc est la paire (état, `arco` ou `accion`), sans les arguments. Les routes concrètes se modélisent comme des surfaces.
- Une destination `$siguiente` prend l’état d’un argument. Les arguments que la destination ne reçoit pas viennent de son `por_defecto`.

### Preuve visuelle : `v.<pantalla>.<elemento>`

Si l’exécution a un rendu (`render/<pantalla>/<ancho>x<alto>.json`), les expressions de la chaîne peuvent utiliser `v.<pantalla>.<elemento>` : la probabilité que l’utilisateur trouve cet élément dans sa fenêtre (F16).

```toml
[estados.locales]
q = "min(1, v.inicio.cta_portada * tec)"
```

- **La fenêtre** de chaque utilisateur est la taille rendue de son même appareil et de sa même classe de breakpoint, la plus proche de sa `pantalla`. Elle figure dans la colonne `ventana` de `usuarios.csv`.
- **Où on l’utilise.** Seulement dans la chaîne : états, cas et branches, avec leurs locales et leurs modèles de texte. Dans le réseau, les métriques ou les profils, c’est une erreur.
- **Ce que vérifie `validar`.** Que l’écran et l’élément sont dans le scénario. Un élément que le sélecteur ne trouve pas dans une taille donne P = 0 à cet endroit, avec un avertissement.
- **Les quatre paramètres de F16** sont obligatoires avec rendu. Ce sont des `[[parametros]]` ordinaires, avec p10 à p90, donc l’incertitude et Morris les incluent. Ils ne peuvent pas être des interrupteurs.
- **Un correctif visuel se mesure, il ne se suppose pas.** Dans `render/guion.json`, une variante est la même `ruta` avec un autre `id` et un `estilo` : le CSS du correctif, que le rendu ajoute avant de mesurer. La chaîne la lit avec l’interrupteur du correctif :

  ```toml
  locales = { q = "min(1, (v.inicio_r4.cta_premium if p.arreglo_r4 else v.inicio.cta_premium) * tec)" }
  ```

  Si avec le correctif l’utilisateur ne trouve toujours pas l’élément, cette branche n’est plus une friction du code : elle va à `FIN:abandono` et sans règle.

| Paramètre | Ce que c’est | Symbole |
|---|---|---|
| `visual_retencion` | L’attention qui reste après chaque écran de défilement | r |
| `visual_izquierda` | Le biais du regard vers la gauche | β |
| `visual_area` | Combien pèse l’aire de l’élément | γ |
| `visual_persistencia` | La probabilité de continuer à chercher après avoir regardé autre chose | ρ |

## Métriques

```toml
[[metricas]]
id = "perdida_por_codigo"
texto = "Perte attribuable au code"
expr = "abandono_por_friccion + perdida_silenciosa"   # somme de dénouements, dans cet ordre
```

## Profils

```toml
[[perfiles]]          # le premier qui correspond s’applique ; le dernier devrait être si = "True"
id = "S6"
nombre = "Client avec le lien du brief"
si = "relacion == 'cliente_brief'"
texto = "A reçu le lien du brief et vient le remplir."   # obligatoire avec [personas]
```

Le rapport les liste par id, dans l’ordre naturel : S1, S2, …, S10. Avec `[personas]`, `texto` dit en une phrase qui c’est et pourquoi il vient ; il va dans la fiche, dans le HTML et dans `perfiles.csv`.

## Couverture

```toml
[[factores]]          # toutes les paires de valeurs de ces facteurs doivent apparaître (F6)
id = "plataforma"
expr = "'android' if sistema == 'android' else 'otra'"

[[superficies]]       # en plus de celles-ci, chaque règle compte comme surface
id = "/servicios/tiendas-online"
clase = "page de service (src/paginas/Servicio.jsx)"   # classe d’équivalence
usuario = "agente"    # facultatif : touchée par l’utilisateur, sans branche propre

[cobertura]
candidatos_universo = 60000      # utilisateurs de q pour estimer l’univers des paires
candidatos_por_vuelta = 3000     # candidats par tour de l’AETG
universo_arcos = 20000           # parmi eux, combien servent à l’univers des arcs

[cobertura.aplanada.parametros]  # q : le même réseau avec le rare gonflé
js_off = 0.15

[cobertura.aplanada.distribuciones]
canal = { google = 0.2, redes = 0.8 }
servicio_base = "uniforme"
```

## Sensibilité

```toml
[sensibilidad]        # Morris (F10) ; l’ordre des paramètres fixe les tirages
parametros = ["resuelve_nombre_claro", "pega_rapido_comparando"]
metricas = ["contacto_total", "perdida_por_codigo"]
ordenar_por = "perdida_por_codigo"
trayectorias = 10
niveles = 4
usuarios = 2000       # les premiers de la population d’incertitude
```

## Hypothèses

```toml
[[hipotesis]]         # seulement des changements de paramètres ; un correctif est un interrupteur
id = "r9"
texto = "R9 : « Cuéntanos tu proyecto » de l’en-tête vers le formulaire"
cambios = { usa_cta_brief_web = 0.0 }
```

## Opinion et contagion

Facultatif. Sans `[contagio]`, chaque utilisateur parcourt le produit seul et le résultat ne change en rien. Avec la section, chacun repart avec une opinion selon ce qu’il a vécu et peut la raconter à ceux qui arrivent après :

```toml
[contagio]
texto = "Le bouche-à-oreille entre clients"
comparte = "p.cuenta_mala if opinion == 'adversa' else p.cuenta_buena"   # P(raconte son expérience)
alcance = "(20 if cliente == 'empresa' else 10) * p.alcance"             # combien de personnes il atteint, en moyenne
convence = "p.convence"                     # P(celui qui écoute le croit)
susceptible = "1"                           # facultatif : combien celui qui écoute le croit, de 0 à 1
homofilia = "p.homofilia"                   # facultatif : la part des auditeurs qui sont de son groupe
grupo = "cliente"                           # facultatif : ce qu’est « son groupe » ; par défaut, son profil
rondas = 4                                  # facultatif (5) : combien de nouvelles cohortes arrivent
agentes = 1500                              # facultatif (2 000) : personnes de la simulation qui vérifie F20
repeticiones = 30                           # facultatif (40) : répétitions de cette simulation

[contagio.opinion]                          # quelle opinion laisse chaque dénouement ; ceux qui manquent n’en laissent pas
solicitud_basica = "favorable"
abandono_por_friccion = "adversa"
```

- **Qui raconte et qui écoute.** `comparte`, `alcance` et `convence` décrivent celui qui raconte et `susceptible`, celui qui écoute. Les quatre peuvent lire `opinion`, l’opinion racontée (`favorable` ou `adversa`), et les variables de l’utilisateur. `homofilia` et `grupo` ne lisent que des variables. Tout ce qui est une probabilité va entre 0 et 1 ; `alcance`, à partir de 0.
- **Le bon et le mauvais, chacun avec son a priori.** Le moteur ne suppose pas qu’une mauvaise expérience se raconte davantage. Si le modèle le dit, que ce soit avec un a priori avec plage pour chacune.
- **`opinion_previa`.** Avec la section, le moteur ajoute cette variable : ce qu’apporte celui qui arrive, `ninguna`, `favorable` ou `adversa`. Seule la chaîne peut la lire, car elle change d’un tour à l’autre :

  ```toml
  [[estados]]
  id = "llegada"
  locales = { desiste = "p.desiste_si_adversa if opinion_previa == 'adversa' else 0.0" }
  ```

  `validar` vérifie la chaîne avec chaque opinion préalable et avertit si personne ne la lit : les opinions se racontent alors, mais ne changent ce que fait personne.
- **Les formules.** F19 est la probabilité que chaque utilisateur convainque quelqu’un. F20 porte les opinions d’une cohorte à la suivante (voir [formulas.md](formulas.md)). Le tour 0 est le modèle sans contagion.
- **Sensibilité.** `sensibilidad = ["…"]` dit quelles suppositions entrent dans son Morris. Par défaut, celles qu’utilisent les expressions de la section et qui ont une plage.

## Fidélité du générateur

En plus de la vérification automatique de chaque cas du réseau (F12), on peut déclarer des marginales :

```toml
[[fidelidad]]
texto = "iOS, sachant mobile (ancre)"
expr = "sistema == 'ios'"
dado = "dispositivo == 'movil'"
declarada = "d.sistema_movil.ios"
```

## Noms synthétiques

```toml
[nombres.listas]
mujer = ["Camila", "Javiera"]
hombre = ["Matías", "Diego"]
otro = ["Alex", "Ariel"]
apellido = ["González", "Muñoz"]
empresa = ["Reparto Rápido SpA"]

[[nombres.casos]]     # le premier qui correspond s’applique ; tirages dans l’ordre, le dernier l’emporte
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

Les noms ne sont pas ceux de personnes réelles. Si l’un se répète, il est tiré de nouveau. Avec `[personas]`, le nom doit correspondre au genre : séparez les listes par genre et choisissez la liste avec le `si` de chaque cas. Si aucun cas ne lit la variable de `genero`, `validar` avertit.

## Les autres fichiers de l’exécution

| Fichier | Qui l’écrit | Ce qu’il garde |
|---|---|---|
| `contexto.toml` | `statfish contexto` | Question, pays, public, date, langue du rapport, dépôt et son chemin relatif, commit, stack |
| `descubrimientos/inventario.json` | `statfish contexto` ou `statfish inventario` | Fichiers avec lignes, octets, tokens (F17) et type ; la classe du dépôt et les lots de lecture |
| `descubrimientos/candidatos.json` | `statfish candidatos` | Les endroits où un parcours peut échouer, par lot, et combien sont restés hors du plafond ou du parcours |
| `descubrimientos/lotes/<lote>.json` | Les agents `explorador` | Ce que chaque lot a trouvé, avec preuves, et sa réponse à chaque candidat |
| `descubrimientos/candidatos.toml` | `statfish descubrimientos` | Ce qui a été répondu pour chaque candidat et pourquoi |
| `descubrimientos/*.toml` | `statfish descubrimientos` et l’agent | `producto`, `marca`, `objetivos`, `pantallas`, `reglas`, `entorno`, `audiencia` et `datos`, réunis et avec citation ; `lotes.toml` est le journal de ce qui a été lu |
| `descubrimientos/revision/` | `statfish revision` et les agents `revisor` | `muestra.json`, les signalements `k*.json` et `consenso.json` |
| `descubrimientos/coherencia.toml` | L’agent | Ce qu’on a fait de chaque signalement : contrainte, borne, dépendance ou écarté |
| `recorrido.toml` | L’agent | Journal, carte du code, liste de contrôle des motifs, hypothèses écartées |
| `anclas/` | `statfish anclas --copiar` ou l’agent | Copies des ancres qu’utilise l’exécution |
| `elicitacion/k*.json` | L’agent `elicitador` | Les K réponses, telles quelles |
| `elicitacion/combinada.json` | `statfish elicitar combinar` | Le mélange (F3) et la divergence (F13) |
| `relatos.toml` | L’agent | Une ligne par utilisateur, avec son `huella` |
| `hallazgos.toml`, `lectura.md` | L’agent | Avec marqueurs (voir [informe.md](informe.md)) |
| `conteos.toml`, `calibracion.toml` | L’agent et `statfish calibrar` | Comptages réels et paramètres a posteriori |
| `render/pantallas.json` | `statfish pantallas` | Les tailles rendues, pourquoi chacune a été choisie, sa masse et quelle part de chaque profil est couverte |
| `render/guion.json` | `statfish pantallas` (à partir de `pantallas.toml`) et l’agent | Par écran : route, étapes (`click`, `llenar`, `elegir`, `esperar`, `tecla`), éléments `{id: selector}` et, dans une variante, `estilo` : le CSS d’un correctif |
| `render/<pantalla>/<ancho>x<alto>.{png,json}` | `statfish-render` (Playwright) | La capture de la page entière et la mesure de chaque élément : boîte, s’il est visible, si quelque chose le masque et son contraste. Un lien coupé sur deux lignes apporte `fragmentos`, une boîte par ligne |
| `comprobacion/guion.json` | L’agent | Comment vérifier chaque friction dans un navigateur (voir [comprobacion.md](comprobacion.md)) |
| `comprobacion/resultados.json` | `statfish-comprobar` (Playwright) | Si chaque friction se produit, et ce qu’a vu l’utilisateur |
| `salida/`, `informe.md`, `informe.html`, `manifiesto.json` | `statfish correr` | Ce qui a été calculé ; ne se modifie pas à la main |

Ce qu’il y a de nouveau dans `salida/`, à côté de `resultados.json` et du reste :

- `perfiles.csv` et `usuarios.csv` : UTF-8, virgule comme séparateur et point décimal (voir [informe.md](informe.md)).
- `visual/<pantalla>/<ancho>x<alto>.json` : le champ d’attention à p50 et la carte de chaleur de chaque rendu.
- `visual/<pantalla>/<ancho>x<alto>.png` : le même champ sous forme d’image, pour le regarder (voir [informe.md](informe.md)). `statfish visual` l’écrit aussi.
