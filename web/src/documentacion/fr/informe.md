# Rapport, lecture, constats et issues

`statfish correr` écrit `informe.md` en deux parties : les tableaux fixes, que calcule le moteur, et la `lectura.md` de l’agent avec ses marqueurs résolus. **Aucun chiffre ne s’écrit à la main.** Si le modèle change, on relance et le texte se régénère ; on ne le modifie pas.

Il écrit aussi `informe.html`, avec les mêmes résultats et la même lecture, et, avec `[personas]`, deux tableaux : `salida/perfiles.csv` et `salida/usuarios.csv`. Tout entre dans le manifeste, donc `reproducir` le compare aussi octet par octet.

## Marqueurs

`{{ruta|filtro}}` prend une valeur de `salida/resultados.json`, ou de `contexto.toml` avec le préfixe `contexto.`, et la met en forme dans la langue de l’exécution :

| Marqueur | Résultat |
|---|---|
| `{{metricas.perdida_por_codigo\|pct}}` | `1,3 %` |
| `{{metricas.perdida_por_codigo\|pct:2}}` | `1,27 %` |
| `{{metricas.contacto_total\|pp:1}}` | `23,6` (points, « sur 100 ») |
| `{{reglas.R9.perdida\|mil}}` | `3,59` (« sur 1 000 ») |
| `{{robustez.n}}` | `200` |
| `{{morris.0.parametro\|texto}}` | `resuelve_nombre_claro` |
| `{{contexto.repo.commit_corto\|texto}}` | `76b713a` |
| `{{objetivos.categorias.logra.valor\|pct}}` | `58,8 %` |
| `{{perfiles.P3.objetivos.logra.valor\|pct:0}}` | `41 %` |
| `{{coherencia.0.muestra\|pct}}` | `3,2 %` |
| `{{ ( hipotesis.todos.perdida_por_codigo - hipotesis.base.perdida_por_codigo ) / hipotesis.base.perdida_por_codigo \|pct:0}}` | `−67 %` |

Voici les filtres :

| Filtre | Ce qu’il fait |
|---|---|
| `pct[:d]` | ×100 avec `d` décimales (1 par défaut) et « % » |
| `pp[:d]` | ×100, sans « % » (2 par défaut) |
| `mil[:d]` | ×1 000 (2 par défaut) |
| `dec[:d]` | Le nombre, avec `d` décimales (2 par défaut) |
| `num[:c]` | `c` chiffres significatifs (3 par défaut) |
| `entero` | Entier avec séparateur de milliers |
| `texto` | Le texte tel quel |

Sans filtre, un entier sort avec `entero` et un décimal avec `num`. Si la route n’existe pas, le marqueur reste non résolu et `correr` échoue, avec la liste des marqueurs fautifs.

Une expression dans un marqueur porte des espaces autour de chaque opérateur et de chaque parenthèse : `+`, `-`, `*`, `/`, `(` et `)`. Les ids avec des signes, comme `R1+R2`, fonctionnent dans une route seule, sans espaces.

## Ce qu’il y a dans `resultados.json`

| Route | Ce que c’est |
|---|---|
| `metricas.<id>` | Chaque métrique à p50, sur la grande population |
| `desenlaces.<id>` | Probabilité de chaque dénouement (par arrivée) |
| `intervalos.<métrica>.p5\|p50\|p95` | Intervalle des tirages (F9) ; aussi `intervalos.masa_<perfil>` |
| `perfiles.<id>.masa`, `.masa_p5`, `.masa_p95`, `.n` | P(profil) et son intervalle |
| `perfiles.<id>.metricas.<m>`, `.desenlaces.<d>` | Au sein du profil |
| `perfiles.<id>.reglas.<regla>.perdida\|friccion` | Par utilisateur du profil |
| `reglas.<id>.perdida`, `.friccion`, `.total`, `.por_desenlace.<d>` | Par arrivée |
| `robustez.n`, `.top1_perdida.<regla>`, `.top3_perdida.<regla>`, `.top3_friccion.<regla>` | F11 |
| `morris.<i>.parametro`, `.rango`, `.<métrica>.mu_estrella\|sigma` | F10, trié par `ordenar_por` |
| `hipotesis.base\|<id>.<métrica>`, `.texto` | Chaque scénario d’hypothèse |
| `cobertura.pares\|arcos\|superficies.…` | Couverts, univers et manquants |
| `fidelidad.declaradas`, `.automatica` | F12 |
| `parametros.<id>.p50\|p10\|p90\|fuente\|texto` | Les suppositions utilisées |
| `usuarios.total\|representativos\|cobertura` | Combien d’utilisateurs ont une trace |
| `tamanos.<etapa>` | Les tailles avec lesquelles on a exécuté |

Avec `[personas]` et `[cadena.cumple]`, il y a en plus :

| Route | Ce que c’est |
|---|---|
| `personas.dimensiones.<dimensión>`, `.extras`, `.depende` | Quelle variable remplit chaque dimension et de quoi dépend chacune |
| `objetivos.categorias.<cat>.valor\|p5\|p95` | `logra`, `otra_ruta`, `otro_objetivo` ou `omite`, sur la grande population et avec l’intervalle des tirages |
| `objetivos.por_objetivo.<objetivo>.masa\|<cat>` | Combien arrivent avec cet objectif et comment ils finissent |
| `objetivos.textos.<cat>`, `objetivos.cumple.<desenlace>.objetivo\|ruta` | Les textes des catégories et le tableau `[cadena.cumple]` |
| `intervalos.objetivo_<cat>`, `intervalos.objetivo_<cat>_<perfil>` | `.p5\|p50\|p95` de chaque catégorie, au total et par profil |
| `perfiles.<id>.texto`, `.objetivos.<cat>.valor\|p5\|p95` | Qui c’est et comment il s’en sort avec son objectif |
| `perfiles.<id>.ficha.ficha.combinacion.<dimensión>`, `.ficha.ficha.masa` | La fiche (mode séquentiel) et la part du profil avec cette combinaison exacte |
| `perfiles.<id>.ficha.comunes.<i>.combinacion\|masa`, `.ficha.marginales.<dimensión>.valor\|masa` | Les cinq combinaisons les plus courantes et le mode de chaque dimension |
| `coherencia.<i>.id\|texto\|maximo\|minimo\|muestra\|n\|dentro` | Chaque borne (F18) sur la grande population ; `dentro` vaut `true` si elle est respectée |
| `hipotesis.<id>.objetivos.<cat>` | Les quatre catégories dans chaque scénario d’hypothèse |

Avec le rendu (`render/<pantalla>/<ancho>x<alto>.json`) :

| Route | Ce que c’est |
|---|---|
| `visual.parametros.visual_retencion\|visual_izquierda\|visual_area\|visual_persistencia` | r, β, γ et ρ à p50 |
| `visual.ventanas.<i>.id\|ancho\|alto\|clase\|dispositivo` | Les tailles rendues |
| `visual.pantallas.<pantalla>.<ventana>.<elemento>.encuentra\|cuota\|estado` | F16 à p50 : P(trouve), le premier regard et l’état (« absent », « non visible », « masqué » ou vide) |
| `visual.perfiles.<id>` | La fenêtre de la fiche de chaque profil |
| `visual.breakpoints` | Les largeurs de coupure qui séparent les classes |

Avec `[contagio]` :

| Route | Ce que c’est |
|---|---|
| `contagio.metricas.<métrica>.sin\|con\|diferencia` | La métrique sans contagion (tour 0) et au dernier tour, sur la grande population |
| `contagio.metricas.<métrica>.con_p5_p95.0\|1`, `.diferencia_p5_p95.0\|1` | p5 et p95 des tirages des paramètres |
| `contagio.objetivos.sin\|con.<cat>` | Les quatre catégories, sans et avec contagion |
| `contagio.por_ronda.<t>.previa.ninguna\|favorable\|adversa` | Avec quelle opinion arrive la cohorte t ; `.metricas.<m>` et `.opinion.<o>`, avec laquelle elle repart |
| `contagio.afecta.p\|favorable\|adversa` | F19 par arrivée : P(touche quelqu’un) et combien elle en convainc de chaque opinion ; `.perfiles.<id>.…`, par profil |
| `contagio.reglas.<regla>.adversa` | Combien chaque friction en retourne contre le produit, par arrivée (F8 appliqué à l’opinion) |
| `contagio.robustez.top1\|top3.<regla>` | F11 sur cet ordre |
| `contagio.hipotesis.<id>.con\|sin.<métrica>` | Chaque correctif, avec contagion |
| `contagio.morris.<i>.parametro`, `.<métrica>.mu_estrella` | Morris des suppositions de la contagion |
| `contagio.comprobacion.max_z\|dentro` | La comparaison de F20 avec la simulation d’agents |

Une fenêtre va telle quelle dans la route : `{{visual.pantallas.inicio.360x800.cta_portada.encuentra|pct:0}}`.

## `lectura.md`

Elle va dans le rapport, sous l’en-tête :

- **L’essentiel d’abord :** le niveau avec son intervalle, les frictions qui expliquent la perte, la perte silencieuse s’il y en a une et l’ordre robuste.
- **Ensuite ce qui change si on corrige** (hypothèses) et quelle supposition vaut la peine d’être mesurée (Morris).
- **Séparez ce que le code explique de ce qui dépend des a priori d’intention.** Sans données, le niveau total n’est pas une prédiction.
- **Les chiffres, sous forme de marqueurs.** `validar` avertit s’il trouve des pourcentages ou des décimales écrits à la main.
- **Avec des personnes**, dites quelle part atteint son objectif, quel profil s’en sort le moins bien et pourquoi. Avec le rendu, citez la P(trouve) de l’élément qui explique la différence entre tailles.

Dans `informe.html`, `lectura.md` et les constats sont convertis avec un petit Markdown : titres, paragraphes, listes, citations, tableaux, **gras**, *italique*, `código` et liens. Un lien ne peut aller que vers `http(s)://`, vers une ancre `#…` ou vers une route relative ; tout autre schéma devient `#`.

## `hallazgos.toml`

```toml
[[hallazgos]]
id = "H-R9"
regla = "R9"
patron = "P-MISMO-TEXTO-DOS-DESTINOS"
titulo = "« Cuéntanos tu proyecto » mène au brief à un endroit et au formulaire à un autre"
clase = "falla"                  # falla | confuso | funcion_que_falta | no_es_falla
estado = "nuevo"                 # nuevo | confirmado | issue #77 | resuelto | descartado
perfiles = ["S2"]
commit = "76b713a"
evidencia = [{ cita = "src/data/paginas-de-servicio.js:66", extracto = "proyecto: '/brief-web'," }]
resumen = "La plus grande perte dans {{robustez.top1_perdida.R9|pct}} des tirages."
cuerpo = '''
## Ce qui se passe
…avec des marqueurs…
'''
```

- `resumen` va dans le tableau des constats du rapport.
- Si le constat a un `cuerpo`, `correr` écrit `salida/issues/<id>.md` avec le titre et le corps résolus. L’issue se crée avec ce fichier, par exemple `gh issue create --body-file`, **seulement avec la confirmation de la personne qui lance l’outil**.
- **Chaque brouillon sort avec ses étiquettes** (labels), et l’issue se crée toujours avec elles, un `--label` par étiquette. `correr` les note dans `salida/issues/issues.json`, avec le titre et le fichier de chaque brouillon. La première est toujours `statfish`, que le constat concerne l’UX, les données ou autre chose : elle dit d’où il vient. Viennent ensuite celles qui disent ce que c’est : celles de `etiquetas = [...]` si le constat en a, sinon celles de sa classe : `falla` → `bug`, `confuso` → `ux`, `funcion_que_falta` → `enhancement`. Un brouillon qui ne dit pas ce que c’est est une erreur de `validar`.
- `clase` est facultative et dit ce qu’est le constat : une défaillance, quelque chose de confus, une fonction manquante ou quelque chose qui n’est pas une défaillance. Le dernier cas reste dans le rapport, mais ne laisse pas de brouillon.
- Avec une [vérification](comprobacion.md), le brouillon se termine par la classe, « Comment le reproduire », ce qui devrait se passer, ce qui se passe et « Terminé quand ». Le moteur les écrit à partir du scénario : ne les répétez pas dans `cuerpo`.
- En reproduisant sur un nouveau commit, un constat dont la preuve a expiré est marqué « correctif possible, à vérifier ».

## Les tableaux

Ils ne s’écrivent qu’avec `[personas]`. Ils sont en UTF-8, avec la virgule comme séparateur, le point décimal et la fin de ligne `\n`. Les probabilités s’écrivent en proportion, de 0 à 1, avec 6 chiffres significatifs. Les colonnes des dimensions portent le nom de la dimension (`nivel_socioeconomico`), pas celui de la variable (`nse`) : ainsi deux produits donnent des tableaux de même schéma.

**`salida/perfiles.csv`**, un profil par ligne :

| Colonnes | Ce que c’est |
|---|---|
| `id`, `nombre`, `texto` | Le profil |
| `masa`, `masa_p5`, `masa_p95`, `n` | P(profil), son intervalle et combien d’utilisateurs de la grande population y tombent |
| `ficha_masa`, `combinaciones_distintas` | La part du profil avec la combinaison exacte de la fiche, et combien de combinaisons différentes il y a |
| `<dimensión>`, `<dimensión>_masa` | La valeur de la fiche dans chaque dimension et la part du profil qui l’a |
| `metrica_<id>` | Chaque métrique au sein du profil |
| `objetivo_<cat>`, `objetivo_<cat>_p5`, `objetivo_<cat>_p95` | Les quatre catégories, avec leur intervalle |
| `regla_principal`, `regla_principal_perdida`, `regla_principal_friccion` | La règle qui pèse le plus dans le profil |

**`salida/usuarios.csv`**, un utilisateur avec trace par ligne :

| Colonnes | Ce que c’est |
|---|---|
| `id`, `tipo`, `peso`, `perfil`, `nombre` | `tipo` vaut `representativo` ou `cobertura` ; `peso` vaut p/q et seuls les utilisateurs de couverture l’ont, ils sont volontairement rares |
| `<dimensión>`, extras, `ancho`, `alto` | Ses attributs |
| `ventana` | Seulement avec rendu : la taille avec laquelle on mesure ses `v.` |
| `afecta`, `convence_favor`, `convence_contra` | Seulement avec `[contagio]` : F19 et combien il en convainc de chaque opinion |
| `objetivo_<cat>`, `metrica_<id>` | Ce qu’on attend pour cet utilisateur : probabilités exactes |
| `desenlace`, `categoria` | Ce qui s’est passé dans sa trace tirée |
| `coherencia` | `ok`, ou les ids des bornes dans l’ensemble improbable desquelles il tombe (séparés par `;`) |

## `informe.html`

Un seul fichier, sans ressources externes : le CSS et un JS minimal sont dedans. Il s’ouvre depuis le dossier de l’exécution, car les captures sont liées par route relative (`render/<pantalla>/<ventana>.png`) ; s’il en manque une, la carte de chaleur s’affiche quand même sur un fond uni.

Ses sections, dans l’ordre : chiffres clés, lecture, objectifs (barres empilées à 100 % par profil, avec leur intervalle), profils avec leur fiche, « Où l’on regarde » (le tableau de P(trouve) et, par écran et fenêtre, la capture avec la carte de chaleur de F16, un cadre focalisable pour chaque élément du scénario et le lien vers son image), constats, opinion et contagion (s’il y a `[contagio]`), règles, hypothèses, sensibilité, cohérence, utilisateurs synthétiques (ceux de couverture sont signalés comme volontairement rares), ce qui a été lu dans le code, et couverture et preuves. Chaque graphique a son tableau équivalent et une infobulle qui s’ouvre au pointeur ou au clavier.

Avec `[personas]`, « Cohérence des personnes » (dans `informe.md` et dans `informe.html`) commence par dire s’il y a eu une relecture de cohérence (étape 3b) : combien de juges, combien de signalements ont fait consensus et ce qui a été décidé pour chacun. S’il manque `descubrimientos/revision/consenso.json`, elle dit que l’exécution est restée « sans relecture de cohérence ».

## Les images de F16

Avec le rendu, `statfish correr` et `statfish visual` laissent une image par écran et par taille dans `salida/visual/<pantalla>/<ancho>x<alto>.png`, pour regarder le champ et juger si la mesure a un sens :

- **En haut**, l’écran, la fenêtre, les quatre paramètres à p50 et la légende. Une variante montre son CSS.
- **Au milieu**, la capture de la page entière. Par-dessus, le premier regard de chaque élément interactif, en cellules de 16 px avec une opacité ∝ √(cellule / maximum), le même orange que dans `informe.html`. Une ligne pointillée marque chaque écran de défilement, avec la part de l’attention qui reste (r^k). Chaque élément du scénario a un cadre, un par ligne si le lien se coupe, et une étiquette avec P(trouve) et, entre parenthèses, le premier regard.
- **En bas**, les éléments du scénario qui ne sont pas en concurrence (absents, non visibles ou masqués par quelque chose) et un avertissement si la capture manque ou n’a pas pu être lue. Sans capture, la page est un schéma avec la boîte de chaque élément.

C’est le moteur qui écrit les PNG, sans dépendances. Les octets compressés dépendent de la version de zlib ; les pixels, non. C’est pourquoi le manifeste garde pour chaque image le sha256 de ses pixels non compressés, et `reproducir` compare cela.

## `relatos.toml`

```toml
[[relatos]]
id = "U13"
huella = "1f0c…"                 # celle de salida/usuarios.json
texto = "Patron d’un café et client de Volutus. Navigue avec JavaScript désactivé…"
```

Le récit s’écrit avec les attributs déjà fixés. Si l’utilisateur change parce que le modèle a changé, le rapport le signale comme obsolète.
