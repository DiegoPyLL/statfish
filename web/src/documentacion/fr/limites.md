# Vie privée et limites

## Ce qui arrive à votre code

- **Claude Code le lit,** comme pour toute autre tâche de votre session, aux conditions de votre compte.
- **Le moteur tourne sur votre machine,** en Python et sans réseau. Il n’envoie aucune télémétrie.
- **Le rendu ouvre l’adresse que vous lui indiquez** avec un navigateur local. Si vous visez un serveur public, ce serveur verra les visites.
- **La vérification ne sort pas de votre machine.** Elle n’accepte que des adresses locales et bloque les envois que le scénario ne simule pas, pour ne pas envoyer de vrais formulaires.
- **Il peut consulter des sources publiques,** comme StatCounter ou l’INE, quand il manque un chiffre. Il en garde une copie dans l’exécution.

## Ce qu’il écrit et ce qu’il n’écrit pas

- Il n’écrit que dans le dossier de l’exécution, `statfish/<fecha>-<nombre>/`. Il ne touche pas au code de votre produit.
- Il ne crée ni issues, ni commits, ni pull requests sans votre confirmation. Il n’installe pas non plus Playwright et ne lance pas de serveur sans demander.
- L’exécution garde des extraits de votre code et, avec le rendu, des captures de votre produit. Gardez-le à l’esprit avant de la partager.

## Données personnelles

Les personnes simulées sont inventées, et leurs noms viennent d’une liste. Statfish n’a besoin d’aucune donnée sur vos utilisateurs, et le calibrage n’accepte que des comptages agrégés.

## Ce que Statfish ne fait pas

- **Il ne fait pas de prévisions.** Sans données, les niveaux absolus dépendent de suppositions. Il sert à classer les frictions et à comparer les correctifs.
- **Le bouche-à-oreille est un modèle simple.** Avec `[contagio]`, chaque personne peut raconter son expérience à ceux qui arrivent ensuite, et le rapport dit combien cela change. Il ne simule ni conversations ni réseaux réels, et combien on raconte et combien cela convainc sont des suppositions avec une plage.
- **Il n’exécute votre produit que si vous le permettez.** Le rendu ouvre des écrans et la vérification rejoue les parcours d’un scénario. Une erreur qui n’apparaît que dans d’autres conditions peut passer inaperçue.
- **Il ne remplace pas les conversations avec des personnes.** Il vous dit où regarder d’abord.
- **Il ne trouve pas tout.** La lecture du code est faite par un modèle de langage, qui peut laisser passer une règle. Une recherche par règles fixes lui indique où regarder, mais elle n’atteint pas tout non plus. Ce qu’il rapporte porte sa citation, pour que vous puissiez le vérifier.
