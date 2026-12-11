# Reproduire et comparer

## Reproduire une exécution

```bash
statfish reproducir statfish/2026-12-03-agendar
```

Recalcule tout dans un dossier temporaire, avec la même graine, et compare chaque sortie avec celle qui est enregistrée. N’utilise ni le réseau ni un modèle de langage. Se termine par l’une de ces réponses :

| Réponse | Ce que cela signifie |
|---|---|
| `reproductible : les mêmes octets` | Les sorties sont identiques |
| `reproductible : les mêmes octets (dans les images, les mêmes pixels)` | La même chose, avec rendu. Pour un PNG, on compare les pixels, car sa compression dépend du système |
| `NON reproductible : des sorties diffèrent` | Quelque chose a changé. La liste au-dessus indique quel fichier |

Si ce n’est pas reproductible, regardez d’abord si la sortie nomme des entrées qui ont changé. Si vous avez modifié `modelo.toml`, les anciennes sorties ne correspondent plus et `statfish correr` suffit. Si aucune entrée n’a changé, comparez les versions du moteur affichées sur la première ligne.

La commande sort avec le code 1 quand il y a des différences, elle sert donc en intégration continue.

## Vérifier les preuves après avoir changé le code

La même commande recherche chaque citation dans votre commit actuel :

| État | Ce que cela signifie | Que faire |
|---|---|---|
| `vigente` | L’extrait est toujours à cette ligne | Rien |
| `desplazada` | L’extrait a bougé | Utiliser la nouvelle citation proposée |
| `vencida` | L’extrait n’est plus là | Vérifier : quelqu’un a peut-être corrigé la friction |

Les citations d’un dépôt lié sont recherchées dans ce dépôt. Une citation valide dont l’extrait n’est qu’un commentaire est signalée à part : le code ne la contredit pas, mais ne la prouve pas non plus.

Si la preuve d’un constat expire, le moteur le signale. Avec `/statfish:reproducir`, Claude Code lit aussi le code actuel et vous dit si la friction est toujours là. Le constat passe à `resuelto` seulement si vous le confirmez.

## Comparer deux exécutions

Sert à voir ce qui a changé après un correctif, ou entre deux versions de votre produit :

```bash
statfish comparar statfish/2026-12-03-agendar statfish/2026-12-03-agendar-semilla-7
```

```text
| Métrique | 2026-12-03-agendar | 2026-12-03-agendar-semilla-7 | Différence (pp) |
|---|---|---|---|
| perdida | 21,48 % | 21,61 % | 0,13 |
| solicitudes | 50,46 % | 50,33 % | −0,14 |
| whatsapp | 12,82 % | 12,88 % | 0,06 |

JSD des dénouements : 0,0000 · des profils : 0,0000 (seuil 0,05)
Trois frictions principales : R4, R3, R1 → R4, R3, R1
```

Les colonnes portent le nom de chaque dossier. Dans cet exemple, le modèle est le même et seule la graine change : les différences sont du bruit de tirage. Un vrai changement les dépasse nettement, ou modifie l’ordre des frictions.

## Changer la graine

```bash
statfish correr statfish/2026-12-03-agendar --semilla 7
```

Écrase les sorties de cette exécution. Pour garder les deux, copiez d’abord le dossier.
