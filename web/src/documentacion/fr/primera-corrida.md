# Votre première exécution

## Avant de commencer

- Ouvrez Claude Code à la racine du dépôt de votre produit.
- **Enregistrez vos changements dans un commit.** La preuve est liée à un commit, et avec des changements en suspens les citations peuvent cesser de correspondre.
- Pensez à un seul parcours. Une question ciblée donne un modèle plus petit et un rapport plus clair.

## Posez la question

```claude
/statfish:simular "Qui n’arrive pas à prendre contact, à quelle étape et pourquoi ?"
```

Une bonne question nomme ce que la personne essaie d’obtenir. D’autres qui fonctionnent :

- «  Qui ne termine pas l’inscription et à quel champ abandonne-t-il ? »
- «  Qui abandonne le paiement sur mobile ? »
- «  Qui cherche l’offre annuelle et finit sur l’offre mensuelle ? »

Vous pouvez aussi le demander avec vos mots. Claude Code utilise le skill quand vous lui demandez de simuler des utilisateurs ou de chercher les frictions d’un parcours.

Le rapport sort dans la langue de votre question : espagnol, anglais, portugais, français, allemand, chinois ou japonais. Dans une autre langue, il sort en anglais.

## Ce qu’il va vous demander

- **Le pays et le public,** si le code ne les rend pas évidents. C’est de là que viennent les chiffres publics utilisés, comme la répartition entre mobile et ordinateur.
- **L’autorisation d’écrire** dans le dossier `statfish/` de votre dépôt. C’est le seul endroit où il écrit, et sans cette autorisation l’exécution ne peut pas avancer. Si vous la donnez avec `--allowedTools`, utilisez le chemin absolu, comme l’explique [L’exécution ne peut pas écrire ses fichiers](problemas.md#la-corrida-no-puede-escribir-sus-archivos).
- **Si vous voulez le rendu,** l’adresse où tourne votre produit et votre accord pour installer Playwright s’il manque. Vous pouvez refuser : l’exécution continue, avec des suppositions au lieu de mesures.

## Combien de temps et combien ça coûte

La dépense est dans la lecture du code, pas dans le nombre de personnes. Le moteur calcule la population sur votre machine sans dépenser de tokens : par défaut, il y a 250 000 personnes, et l’exécution d’exemple prend moins d’une demi-minute.

Ce nombre peut être modifié. Demandez une autre quantité au moment de simuler, ou modifiez `poblacion` dans la section `[corrida]` du modèle de l’exécution et relancez `statfish correr`. Plus de personnes donnent des chiffres plus stables et prennent plus de temps. Le détail est dans [Format du modèle](formato-modelo.md).

L’étude de faisabilité du projet estime environ 2,8 US$ avec Claude Sonnet 5.5 pour un dépôt moyen, et environ 5,6 US$ avec Claude Opus 5.5. Ce sont des estimations, pas des mesures, et un dépôt plus grand coûte plus cher.

## Ce que vous recevez

À la fin, Claude Code résume la réponse et vous donne les chemins des fichiers. Commencez par `informe.html`, qui s’ouvre dans n’importe quel navigateur :

```text
statfish/2026-12-03-agendar/
├── informe.html          le rapport, à lire
├── informe.md            le même, en Markdown
├── salida/perfiles.csv   un profil par ligne
├── salida/usuarios.csv   une personne par ligne
└── manifiesto.json       l’empreinte de chaque fichier
```

Continuez avec [Lire le rapport](leer-informe.md).
