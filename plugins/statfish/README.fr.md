# Statfish (plugin de Claude Code)

[Español](README.md) · [English](README.en.md) · [Português](README.pt.md) · **Français** · [Deutsch](README.de.md) · [简体中文](README.zh.md) · [日本語](README.ja.md)

Statfish simule les utilisateurs d’un produit **à partir de son code**. Il répond à qui n’arrive pas à faire quoi, à quelle étape et pourquoi, et à ce qui change si on corrige.

Le travail se divise en deux :

- **L’agent** répartit la lecture du dépôt entre des explorateurs, rassemble ce qui a été découvert avec des preuves `archivo:línea`, construit les personnes et verbalise des a priori avec plage.
- **Le moteur** (`statfish`, Python sans dépendances) construit un réseau de personnes et une chaîne d’usage, crée des utilisateurs avec une couverture par paires et calcule les dénouements exacts, l’incertitude, la sensibilité et les hypothèses. Il dit aussi, par profil, qui atteint son objectif, qui y arrive par un autre parcours, qui finit sur un autre objectif et qui n’obtient rien. Avec `[contagio]`, il ajoute le bouche-à-oreille : chaque personne peut raconter comment cela s’est passé à ceux qui arrivent après.
- **Le rendu** (facultatif) ouvre chaque écran avec Playwright dans les tailles qui couvrent la majorité et mesure où se trouve chaque élément. Avec cela, le moteur calcule la probabilité de le trouver et une carte de chaleur.

Aucun chiffre du rapport ne s’écrit à la main, et la même graine donne les mêmes octets.

## Prérequis

- Claude Code avec la prise en charge des plugins.
- Python 3.11 ou plus récent (il utilise `tomllib`). Le moteur n’utilise pas le réseau.
- Pour le rendu, qui est facultatif : Node 18 ou plus récent et Playwright (`playwright` ou `playwright-core`). On le cherche dans le dépôt analysé et dans le cache de Statfish. Le skill demande confirmation avant de l’installer et avant de lancer un serveur.

## Utilisation

```text
/statfish:simular "Qui n’arrive pas à prendre contact, à quelle étape et pourquoi ?"
```

Le skill parcourt les étapes 0 à 7 (inventaire, exploration, découvertes, personnes, cohérence, rendu, chaîne et objectifs, résultats et calibrage) et laisse tout dans `<repo>/statfish/<fecha>-<slug>/` : découvertes, modèle, rendu, preuves, utilisateurs, traces, `informe.md`, `informe.html`, `salida/perfiles.csv`, `salida/usuarios.csv` et `manifiesto.json`.

Le rapport, les brouillons d’issue et les messages sortent dans la langue de la question : espagnol, anglais, portugais, français, allemand, chinois ou japonais. Les instructions des skills et des agents, les commandes et les clés des TOML restent en espagnol, car elles sont le contrat.

| Skill | Pour quoi |
|---|---|
| `/statfish:simular` | L’exécution complète ; Claude l’utilise aussi de lui-même quand c’est pertinent |
| `/statfish:reproducir` | Recalcule et compare octet par octet ; vérifie les preuves sur le commit actuel |
| `/statfish:calibrar` | Met à jour les a priori avec des comptages réels, sans données personnelles |
| `/statfish:patron` | Promeut un constat confirmé au catalogue partagé |

Les agents travaillent avec un contexte propre et le skill les lance en parallèle :

| Agent | Pour quoi |
|---|---|
| `statfish:explorador` | Lit un lot de l’inventaire et renvoie ce qu’il a découvert en JSON, avec preuves ; un par lot |
| `statfish:elicitador` | Verbalise des a priori avec plage ; K = 5 fois |
| `statfish:revisor` | Signale les personnes qui n’ont pas de sens, comme impossibles ou improbables ; trois juges, ce qu’au moins deux signalent est retenu |

## Le moteur

`statfish` est dans le PATH tant que le plugin est actif. Il tourne aussi sans Claude Code :

```bash
bin/statfish validar <corrida>
bin/statfish correr <corrida> [--rapido]
bin/statfish reproducir <corrida>
```

| Commande | Ce qu’elle fait |
|---|---|
| `contexto` | Détecte la stack, crée l’exécution et mesure le dépôt |
| `inventario` | Mesure le dépôt (lignes, octets, tokens) et répartit la lecture en lots |
| `descubrimientos` | Réunit les lots des explorateurs dans `descubrimientos/*.toml` |
| `revision muestra`, `revision consenso` | L’échantillon de personnes pour les relecteurs et le consensus de leurs signalements |
| `pantallas` | Choisit les tailles à rendre et écrit le scénario du rendu |
| `visual` | Vérifie le rendu et résume la probabilité de trouver chaque élément (F16) |
| `patrones` | Liste de contrôle du catalogue pour ce contexte |
| `anclas` | Registre des chiffres publics et de leur validité |
| `evidencia` | Vérifie chaque citation sur le commit |
| `validar` | Schéma, sommes, contraintes et branches |
| `elicitar combinar` | Réunit les K élicitations (mélange et divergence de Jensen-Shannon) |
| `correr` | Utilisateurs, traces, résultats, rapports, tableaux et manifeste |
| `reproducir` | Recalcule et compare octet par octet |
| `comparar` | Différences entre deux exécutions |
| `calibrar` | Mise à jour conjuguée avec des comptages |

Le rendu est à part, car il a besoin de Node et de Playwright :

```bash
bin/statfish-render <corrida> --url <racine du produit> [--repo <repo>] [--navegador <chemin de chromium>]
```

`--url` peut être un serveur local, une préversion ou le dossier d’un site statique (`file://`). Il laisse `render/<pantalla>/<ancho>x<alto>.png` et `.json`. Le moteur ne lit que ces JSON, donc `reproducir` fonctionne toujours sans réseau et sans Node. Ensuite, `statfish visual` et `statfish correr` laissent chaque champ sous forme d’image dans `salida/visual/<pantalla>/<ancho>x<alto>.png` : la capture avec l’attention par-dessus et la P(trouve) de chaque élément.

## Ce qu’il y a ici

| Dossier | Ce qu’il contient |
|---|---|
| `skills/` | Les quatre skills |
| `agents/` | Les agents `explorador`, `elicitador` et `revisor` |
| `bin/` | Les lanceurs du moteur (`statfish`), du rendu (`statfish-render`) et du vérificateur (`statfish-comprobar`) |
| `motor/statfish/` | Le moteur |
| `render/` | Les scripts Playwright qu’utilisent `statfish-render` et `statfish-comprobar` |
| `referencias/` | Méthode, formules F1 à F20, format du modèle, expressions, vérification, sources et rapport |
| `datos/anclas/` | Registre des ancres |
| `datos/patrones/` | Catalogue de découvertes qui grandit avec chaque projet |
| `datos/idiomas/` | Les traductions de ce que le moteur écrit pour les gens, une par langue |
| `plantillas/` | Ce que copie `statfish contexto` |
| `evals/` | Cas de `claude plugin eval` |

Le dépôt contient aussi `banco/` : un site fictif avec des défauts plantés pour mesurer Statfish, et une exécution complète sur ce site, qui est le cas de régression.
