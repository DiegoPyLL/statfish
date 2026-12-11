# Problèmes fréquents

## Claude Code ne trouve pas `/statfish:simular`

Le plugin se charge à l’ouverture de la session. Redémarrez Claude Code et vérifiez qu’il apparaît comme actif :

```bash
claude plugin list
```

Si vous l’avez installé avec `--scope project`, il n’existe que dans ce dépôt.

## `statfish: Python 3.9.6 < 3.11`

Le `python3` de votre système est antérieur à 3.11. Installez une version plus récente et vérifiez que `python3 --version` l’affiche dans le terminal même où vous ouvrez Claude Code.

## `command not found: statfish`

La commande `statfish` n’existe que dans Claude Code, avec le plugin actif. Dans un autre terminal, appelez le moteur par son chemin, comme l’explique [Utiliser le moteur sans Claude Code](instalar.md#usar-el-motor-sin-claude-code).

## L’exécution ne peut pas écrire ses fichiers

L’exécution vérifie qu’elle peut enregistrer avant de dépenser, puis encore avant d’écrire le modèle. Elle s’arrête si vous lui refusez le droit d’écrire dans `statfish/`. Autorisez l’écriture dans ce dossier et recommencez. Statfish n’écrit dans aucun autre.

Si vous donnez l’autorisation en lançant Claude Code, écrivez le chemin absolu de votre dépôt, précédé de `//` :

```bash
claude --allowedTools "Write(//chemin/vers/votre-depot/statfish/**)"
```

Une autorisation relative, comme `Write(statfish/**)`, se résout depuis le dossier où se trouve Claude Code à ce moment-là. S’il change de dossier, par exemple pour celui de l’exécution, la même autorisation pointe ailleurs et chaque écriture est refusée, y compris celles des sous-agents. Le skill demande de travailler depuis la racine du dépôt, mais l’autorisation absolue vaut depuis n’importe quel dossier.

## `la somme des branches est 0.5, pas 1`

```text
  ✗ état portada (p50) : la somme des branches est 0.5, pas 1
```

Dans cet état de `modelo.toml`, il manque une sortie, ou deux probabilités ne sont pas complémentaires. Écrivez l’une comme `q` et l’autre comme `1 - q`, pas comme des nombres arrondis.

## `non copiée dans anclas/`

Le modèle utilise un chiffre public que l’exécution n’a pas enregistré. Copiez-le :

```bash
statfish anclas --corrida statfish/2026-12-03-agendar --copiar
```

## `des marqueurs ne se résolvent pas`

```text
statfish : des marqueurs ne se résolvent pas :
  ✗ « robustez.top1_perdida.R1 » : « R1 » n’existe pas
```

Le texte de `lectura.md` ou de `hallazgos.toml` demande un chiffre qui n’existe plus. Cela arrive quand on change le modèle ou qu’on calibre : dans cet exemple, `R1` a cessé d’arriver en tête dans un tirage. Corrigez ou supprimez cette phrase et relancez.

## `ressemble à un chiffre écrit à la main`

C’est un avertissement, pas une erreur. Les chiffres de `lectura.md` s’écrivent sous forme de marqueurs pour se mettre à jour d’eux-mêmes. Les formats sont décrits dans [Rapport et marqueurs](../../../plugins/statfish/referencias/informe.md).

## Une citation apparaît `desplazada` ou `vencida`

Le code a changé depuis l’exécution. Une citation déplacée apporte son nouvel emplacement, et il suffit de la copier :

```text
  ✗ app.js:3 [déplacée → app.js:12] le texte s’est déplacé — modelo.toml.reglas[R1].evidencia[0]
```

Une citation périmée n’est plus dans le code. Vérifiez si la friction a été corrigée avant de la supprimer.

## `l’exécution n’a pas de manifiesto.json`

On ne peut reproduire qu’une exécution terminée. Complétez-la avec `statfish correr`, sans `--rapido`.

## `Playwright introuvable`

Le rendu a besoin de Playwright et ne l’installe pas de lui-même. Le message donne la commande exacte pour votre système. Vous pouvez aussi continuer sans rendu : l’exécution se termine quand même. Voir [Rendu des écrans](render.md#instalar-playwright).

## Une friction apparaît `no_comprobable`

Le vérificateur n’a rien pu conclure, et le motif dit pourquoi. Le plus souvent, le parcours normal n’aboutit pas parce qu’il envoie un formulaire que le scénario ne simule pas :

```text
R4: no_comprobable · le parcours normal n’aboutit pas : […]. Il envoie POST /api/solicitud et le scénario ne le simule pas
```

Ajoutez cette réponse dans `simular`. Si le motif est un sélecteur, corrigez-le dans `pasos`. Voir [Vérifier les frictions](../../../plugins/statfish/referencias/comprobacion.md).

## `la vérification dit qu’elle ne se produit pas, mais elle retire des utilisateurs`

Le navigateur a montré que la friction n’existe pas et le modèle continue de la compter. Retirez cette branche du modèle. Si vous pensez que le scénario est faux, corrigez-le et vérifiez à nouveau.

## Un élément sort à 0 % alors qu’on le voit à l’écran

Le sélecteur du scénario pointe vers un autre élément, ou quelque chose le masque dans cette taille. Ouvrez l’image dans `salida/visual/` et regardez où se trouve le cadre. Si la mesure est correcte, vous avez trouvé une friction.

## Le résultat change entre deux exécutions complètes

Le moteur donne toujours le même résultat avec le même `modelo.toml`. En revanche, si vous lancez `/statfish:simular` deux fois, Claude Code relit le code et peut construire un modèle un peu différent. Utilisez `statfish comparar` pour voir combien cela a changé, et `statfish reproducir` pour confirmer une exécution.

## Votre problème n’est pas ici

Ouvrez une [issue sur GitHub](https://github.com/DiegoPyLL/statfish/issues) avec la commande utilisée, sa sortie et la version du plugin. Retirez d’abord ce que vous ne voulez pas publier.
