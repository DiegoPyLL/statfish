# Ce que c’est et ce à quoi il répond

Statfish est un plugin de Claude Code qui simule les utilisateurs de votre produit à partir de son code. Il répond à une question précise : **qui n’arrive pas à faire quoi, à quelle étape et pourquoi, et ce qui change si vous corrigez.**

Il n’a besoin d’aucune donnée sur vos utilisateurs. Il lit le dépôt, construit une population de personnes cohérentes avec votre produit et leur fait suivre ses parcours. Chaque friction du rapport cite le `archivo:línea` qui la provoque.

## Qui fait quoi

| Partie | Ce qu’elle fait | Ce qu’elle ne fait pas |
|---|---|---|
| Claude Code | Lit le code, rassemble les preuves, propose des plages de probabilité et rédige la lecture | Ne tire pas les personnes au sort et ne décide pas de ce qu’elles font |
| Le moteur `statfish` | Tire la population au sort avec une graine, calcule les dénouements et écrit le rapport | N’utilise ni modèle de langage ni réseau |
| Le rendu, facultatif | Ouvre votre produit dans plusieurs tailles d’écran et mesure ce qui est visible | Ne navigue pas et n’envoie pas de formulaires de lui-même |

Ce partage rend le résultat reproductible : avec les mêmes entrées et la même graine, on obtient les mêmes octets.

## Ce que vous pouvez affirmer avec un rapport

- **Oui :** quelles frictions existent, dans quel ordre elles pèsent, qui les subit et combien le modèle change si vous changez le code.
- **Avec prudence :** les niveaux, comme «  47 sur 100 y arrivent ». Ils viennent de suppositions avec une plage, donc ils vont toujours avec leur intervalle.
- **Non :** des prévisions de ventes ou de trafic. Les chiffres décrivent le modèle, pas le marché.

Le détail se trouve dans [Vie privée et limites](limites.md) et dans [La méthode](../../../plugins/statfish/referencias/metodo.md).
