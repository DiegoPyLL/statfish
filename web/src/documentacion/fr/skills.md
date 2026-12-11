# Skills et agents

Les skills sont les commandes que vous écrivez dans Claude Code. Les agents sont lancés par le skill lui-même : vous n’avez pas besoin de les appeler.

## `/statfish:simular`

```claude
/statfish:simular "Qui n’arrive pas à prendre rendez-vous, à quelle étape et pourquoi ?"
```

L’exécution complète, de la question au rapport. C’est le seul skill que Claude Code peut aussi utiliser de sa propre initiative, quand vous lui demandez de simuler des utilisateurs ou d’estimer ce que change un correctif.

## `/statfish:reproducir`

```claude
/statfish:reproducir statfish/2026-12-03-agendar
```

Recalcule une exécution, compare chaque sortie octet par octet et vérifie si les citations tiennent toujours dans votre code actuel. Sans argument, il prend l’exécution la plus récente. Voir [Reproduire et comparer](reproducir.md).

## `/statfish:calibrar`

```claude
/statfish:calibrar statfish/2026-12-03-agendar conteos.toml
```

Corrige les suppositions avec des comptages réels, sans données personnelles. Voir [Calibrer avec des données réelles](calibrar.md).

## `/statfish:patron`

```claude
/statfish:patron statfish/2026-12-03-agendar H-R1
```

Transforme un constat confirmé en une entrée du catalogue partagé, pour que la prochaine exécution le cherche dans d’autres produits. Il faut un clone du dépôt du plugin. Voir [Étendre Statfish](ampliar.md).

## Les agents

Chacun travaille avec son propre contexte, sans voir les réponses des autres.

| Agent | Combien | Ce qu’il fait | Ce qu’il peut utiliser |
|---|---|---|---|
| `statfish:explorador` | Un par lot de fichiers | Lit son lot, note ce qu’il a trouvé avec `archivo:línea` et répond à chaque candidat à friction | Lire et chercher des fichiers, et enregistrer sa réponse |
| `statfish:elicitador` | Cinq | Propose la plage de chaque supposition qui n’a pas de source publique | Enregistrer sa réponse. Il ne lit rien, il ne voit donc pas celle des autres |
| `statfish:revisor` | Trois | Signale les personnes qui n’ont pas de sens. Ce qu’au moins deux signalent est retenu | Lire l’échantillon et enregistrer sa réponse |

Chacun enregistre son propre fichier dans l’exécution, pour qu’une interruption ne fasse pas perdre son travail. Aucun ne change de chiffres ni n’écrit dans votre code. L’explorateur et le relecteur utilisent Sonnet, qui coûte moins cher.
