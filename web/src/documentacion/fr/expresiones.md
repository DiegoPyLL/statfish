# Expressions et modèles de texte

Les conditions, probabilités et valeurs de `modelo.toml` sont des expressions : un sous-ensemble sûr de Python. Le moteur valide chacune sur `ast` avant de la compiler, si bien qu’une expression qui sort de la liste est une erreur de `validar`, pas une exécution.

## Ce qui est permis

| Élément | Exemple |
|---|---|
| Attributs de l’utilisateur | `canal`, `js_off` |
| Arguments et locales de l’état | `intento`, `q` |
| Paramètres | `p.movil_si_redes` |
| Valeur d’une distribution | `d.sistema_movil.ios` |
| P(trouve) d’un élément, avec rendu (F16) | `v.portada.cta_agendar` |
| Nombres, textes et `True`/`False` | `0.01`, `'redes'` |
| Comparaisons | `==`, `!=`, `<`, `<=`, `>`, `>=` |
| Appartenance | `in`, `not in`, avec des tuples ou des listes littérales : `sistema in ('ios', 'ipados')` |
| Logique | `and`, `or`, `not` |
| Arithmétique | `+`, `-`, `*`, `/` et le signe `-x` |
| Conditionnelle | `x if c else y` |
| Fonctions | `min(a, b, …)` et `max(a, b, …)` |

Rien d’autre n’est permis : ni appels à d’autres fonctions, ni indices, ni `**`, ni compréhensions, ni f-strings, ni lambdas, ni attributs hors de `p.`, `d.` et `v.`. Les noms qui commencent par `_` ne sont pas permis non plus. `p`, `d`, `v`, `min`, `max`, `True`, `False` et `None` ne peuvent pas être des ids de variables, d’arguments ni de locales.

**`v.<pantalla>.<elemento>`** vaut la probabilité que l’utilisateur trouve cet élément du scénario dans sa fenêtre : la taille rendue de son appareil et sa classe de breakpoint la plus proche de sa `pantalla`. `validar` vérifie que l’écran et l’élément existent dans `render/`. Elle est recalculée avec les paramètres `visual_*` de chaque tirage, donc l’incertitude l’inclut. L’écran peut être une variante du scénario, la même route avec le CSS d’un correctif (`v.inicio_r4.cta_premium`) : ainsi une hypothèse visuelle lit son propre rendu.

## Ce que chaque expression peut utiliser

| Où | Noms disponibles |
|---|---|
| Cas d’une variable (`si`, `valor`, `prob`, `dist`) | Les variables déclarées **avant**, plus `p.` et `d.` |
| `transformar` | `x`, la valeur tirée, plus ce qui précède |
| États (`si`, `prob`, `con`, `locales`) | Toutes les variables, les `args` de l’état et ses `locales` (dans l’ordre), et `v.` s’il y a un rendu |
| Profils, facteurs, contraintes, surfaces (`usuario`) | Toutes les variables |
| `[[coherencia]]` (`expr`, `dado`) | Seulement les variables de l’utilisateur : ni `p.`, ni `d.`, ni `v.` |
| Métriques | Les ids des dénouements |
| `fidelidad.declarada` | Seulement `p.`, `d.` et des nombres |
| `aplica_si` d’un motif | `rasgos`, `formularios`, `paginas`, `origin_trial`, `idioma` et `pais` |

Les variables avec `relato = true` ne peuvent pas être utilisées dans la chaîne. Avec une dimension `pantalla` dans `[personas]`, le moteur ajoute `ancho` et `alto` (des nombres, en px CSS), qui s’utilisent comme n’importe quelle variable : `ancho < 768`. `v.` ne vaut que dans la chaîne : dans le réseau, les métriques ou les profils, c’est une erreur.

**Sommes et ordre.** L’arithmétique est celle de Python, de gauche à droite : `1 - a - b` vaut `(1 - a) - b`. Si une probabilité s’écrit autrement, par exemple `1 - (a + b)`, le résultat peut changer au dernier chiffre. Pour reproduire un modèle antérieur, copiez les expressions telles quelles.

## Modèles de texte

`accion`, `arco`, `regla`, `nombre` et `superficies` sont des modèles de texte : du texte fixe avec des expressions entre accolades.

```toml
accion = "arrive à {'/' if destino == 'home' else ruta_servicio}"
nombre = "Envoi par e-mail{' (2e tentative)' if intento == 2 else ''}"
regla = "{causa}"
```

- `{{` et `}}` écrivent une accolade littérale.
- Un modèle de `regla` qui donne un texte vide revient à ne pas avoir de règle.

## Erreurs courantes

- **`utilise « x », qui n’est pas une variable définie avant` :** déplacez plus haut la variable utilisée.
- **`la somme des branches est 0.999…` :** une branche manque ou une probabilité est mal composée. Les branches complémentaires s’écrivent `1 - q` et `q`, pas avec des valeurs arrondies.
- **`probabilités sortent de [0, 1]` avec des paramètres tirés :** une expression du type `1 - a - b` peut devenir négative aux extrêmes. Utilisez `max(1 - a - b, 0)` seulement si le cas le justifie : cela change le modèle.
