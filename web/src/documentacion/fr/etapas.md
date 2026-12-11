# Étapes et dossier de l’exécution

## Les étapes

Chaque étape laisse des fichiers dans l’exécution et se termine par une commande du moteur. Une interruption ne perd pas ce qui est déjà écrit.

| Étape | Qui | Ce qui se passe | Ce qu’elle laisse |
|---|---|---|---|
| 0. Contexte et inventaire | Moteur | Détecte les technologies, mesure chaque fichier et répartit la lecture. Vérifie qu’il peut enregistrer et cherche les candidats à friction | `contexto.toml`, `descubrimientos/inventario.json`, `descubrimientos/candidatos.json` |
| 1. Exploration | Un explorateur par lot | Cherche les objectifs, les écrans, les règles, l’environnement et le public, et répond à chaque candidat | `descubrimientos/lotes/` |
| 2. Découvertes | Moteur et Claude Code | Réunit les lots, vérifie chaque citation et passe en revue le catalogue de motifs | `descubrimientos/*.toml`, `recorrido.toml` |
| 3. Personnes et modèle | Claude Code et cinq élicitateurs | Déclare les personnes et leurs probabilités, avec des sources publiques ou des plages | `modelo/`, `anclas/`, `elicitacion/` |
| 3b. Cohérence | Trois relecteurs | Signalent les combinaisons sans sens, et chaque signalement devient une règle | `descubrimientos/revision/` |
| 4. Rendu, facultatif | Playwright | Mesure où se trouve chaque bouton dans chaque taille d’écran | `render/`, `salida/visual/` |
| 5. Chaîne et objectifs | Claude Code | Décrit le chemin de chaque objectif, étape par étape | `modelo/` |
| 5b. Vérification, facultative | Playwright | Exécute chaque friction dans un navigateur et dit si elle se produit | `comprobacion/` |
| 5c. Contagion, facultative | Claude Code | Décrit combien chaque personne raconte son expérience et ce qui change chez qui l’écoute | `modelo/` |
| 6. Résultats | Moteur | Tire la population au sort, calcule et écrit le rapport | `informe.html`, `informe.md`, `salida/` |
| 7. Calibrage, facultatif | Vous et le moteur | Corrige les suppositions avec des comptages réels | `calibracion.toml` |

## Comment la lecture est répartie

L’inventaire estime les tokens de chaque fichier et classe le dépôt. Le nombre d’explorateurs en dépend.

| Classe | Tokens estimés | Comment il est lu |
|---|---|---|
| Petit | Moins de 60 000 | Claude Code le lit en entier, sans explorateurs |
| Moyen | De 60 000 à 600 000 | Un explorateur par lot, en parallèle. Jusqu’à huit lots, et ce qui ne rentre pas reste dans l’index |
| Grand | 600 000 ou plus | Seulement les lots prioritaires : routes, formulaires, styles et schéma. Du reste, il reste l’index |

Pour voir la classe de votre dépôt sans lancer d’exécution :

```bash
statfish inventario .
```

```text
fichiers : 6 (6 lisibles) · lignes : 229 · octets : 9 948 · tokens estimés : 2 846
classe : petit · mode : direct
par type (tokens) : modèle 1 628; style 615; code 481; contenu 122
```

## Le dossier de l’exécution

Tout se trouve dans `statfish/<fecha>-<nombre>/`, dans votre dépôt :

```text
statfish/2026-12-03-agendar/
├── contexto.toml         la question, le commit et les technologies
├── descubrimientos/      ce qui a été lu du code, avec citations
├── recorrido.toml        le journal et les motifs passés en revue
├── modelo/               personnes, règles, chaîne et hypothèses, en parties
├── anclas/               copie des chiffres publics utilisés
├── elicitacion/          les plages proposées par chaque élicitateur
├── render/               captures et mesures, s’il y a eu un rendu
├── comprobacion/         quelles frictions se produisent dans un navigateur, si on a vérifié
├── lectura.md            le texte du rapport, avec des marqueurs
├── hallazgos.toml        chaque constat, avec son état
├── informe.html          le rapport, à lire
├── informe.md            le même, en Markdown
├── salida/               résultats, tableaux, images et brouillons
└── manifiesto.json       l’empreinte de chaque entrée et de chaque sortie
```

`informe.*`, `salida/` et `manifiesto.json` sont écrits par le moteur : ne les modifiez pas. Pour changer un résultat, changez le modèle ou `lectura.md` et relancez. Un petit modèle peut tenir dans un seul fichier, `modelo.toml`.

Vous pouvez versionner le dossier ou l’ignorer. Si vous le versionnez, une autre personne peut reproduire l’exécution et comparer la suivante. Avant, vérifiez que les captures ne montrent rien que vous ne voulez pas publier.
