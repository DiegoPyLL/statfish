# Lire le rapport

Les exemples de cette section viennent de Taller Brisa, un site de test. Les chiffres sont illustratifs et ne viennent pas d’un cas réel.

## Par où commencer

1. **Lecture.** Répond à votre question en prose, l’essentiel d’abord.
2. **Objectifs.** Combien de personnes obtiennent ce qu’elles étaient venues faire, au total et par profil.
3. **Constats et règles.** Quelle friction du code pèse le plus, avec sa citation.
4. **Ce qui change si on corrige.** L’effet de chaque correctif sur la même population.
5. **Quelle supposition vaut la peine d’être mesurée.** La donnée qui ferait le plus bouger le résultat si vous l’aviez.

Le reste du rapport montre d’où tout vient : les profils, les écrans, la cohérence, la couverture et les preuves. La cohérence indique si trois relecteurs ont lu les personnes et combien de signalements ils ont laissés. Si elle indique « sans relecture de cohérence », personne n’a vérifié que les combinaisons de personnes ont un sens.

## Les quatre façons de finir

Chaque personne est classée selon son propre objectif, et non selon qu’elle a cliqué sur quelque chose.

| Catégorie | Ce que cela signifie | Dans l’exemple, sur 100 |
|---|---|---|
| Atteint son objectif | Est arrivée par le parcours prévu par le produit | 47,2 (de 29,8 à 67,8) |
| L’atteint par un autre parcours | Est arrivée par un autre chemin, comme WhatsApp au lieu du formulaire | 12,8 (de 4,8 à 21,7) |
| Finit sur un autre objectif | A demandé autre chose que ce qu’elle cherchait | 3,2 (de 0,7 à 6,2) |
| N’obtient rien | Est partie, à cause du code ou par choix | 36,7 (de 24,8 à 51,1) |

## Ce que dit un intervalle

Chaque chiffre porte la plage dans laquelle il tombe quand on tire au sort toutes les suppositions à la fois. Dans le rapport, elle va du 5e au 95e centile : dans 9 tirages sur 10, le résultat est resté à l’intérieur.

- **Un intervalle large** indique que le chiffre dépend de suppositions que le code ne peut pas confirmer. Ne l’utilisez pas comme niveau.
- **Deux intervalles qui se chevauchent** ne prouvent pas une différence. Pour savoir quelle friction pèse le plus, regardez la robustesse de l’ordre.

## Frictions et perte

Une friction est une règle de votre code qui peut faire partir quelqu’un ou le retarder. Le rapport indique combien de personnes sont perdues à cause de chacune, sur 1 000 qui arrivent. La perte d’un chemin est attribuée à la dernière friction qu’il a rencontrée.

**La robustesse de l’ordre** indique dans quelle part des tirages chaque friction arrive en tête. Dans l’exemple, deux se disputent la première place avec 52 % et 46 % : mieux vaut les traiter comme une égalité. Si l’une arrive en tête dans 95 % des cas, l’ordre est solide.

## Ce qui change si on corrige

Chaque hypothèse change une seule chose du modèle et la mesure sur la même population, si bien que la différence ne tient qu’au correctif.

Regardez deux colonnes : de combien baisse la perte et de combien monte la réussite. Elles ne coïncident pas toujours. Certaines personnes ne butent plus sur une friction et partent quand même, pour des raisons qui ne sont pas dans le code.

## Quelle supposition vaut la peine d’être mesurée

La sensibilité (méthode de Morris) parcourt chaque supposition d’un bout à l’autre de sa plage. La colonne `μ*` indique de combien de points elle fait bouger le résultat. La première de la liste est la donnée réelle qu’il vaut le plus la peine d’obtenir, et [calibrer](calibrar.md) l’intègre.

## Opinion et contagion

Cette section n’apparaît que si l’exécution déclare `[contagio]`. Elle compare chaque métrique sans bouche-à-oreille et après plusieurs tours, avec son intervalle. Si l’intervalle de la différence passe par zéro, le modèle ne sait pas si le bouche-à-oreille aide ou nuit.

Le tableau « Ce qui se raconte en mal » classe les frictions selon le nombre de personnes qu’elles retournent contre le produit, et indique à quelle fréquence chacune arrive en tête dans les tirages. À la fin, une ligne compare la formule à une simulation des personnes une par une. Si l’écart dépasse 3 erreurs types, n’utilisez pas ces chiffres.

## Les profils

Un profil regroupe des personnes qui vivent le produit de manière semblable. Sa fiche montre la combinaison la plus représentative de genre, d’âge, de niveau socio-économique, de niveau technologique, de lieu, d’objectif, de besoin, d’appareil et d’écran. C’est toujours une personne qui existe dans la population simulée, pas une moyenne.

La masse d’un profil est la part de la population qu’il représente. Un profil malchanceux et de faible masse peut compter moins qu’un profil moyen de forte masse.

## Les tableaux et les brouillons

- `salida/perfiles.csv` contient un profil par ligne et `salida/usuarios.csv`, une personne par ligne. Ils s’ouvrent dans n’importe quel tableur.
- Dans `usuarios.csv`, les lignes de type `cobertura` sont des personnes volontairement rares, pour tester des combinaisons peu courantes. Ne les moyennez pas avec les autres sans utiliser leur colonne `peso`.
- `salida/issues/` contient un brouillon par constat, prêt à devenir une issue. À côté, `issues.json` donne les étiquettes avec lesquelles chaque issue est créée. Rien n’est publié sans votre confirmation.

Chaque colonne et chaque marqueur sont décrits dans [Rapport et marqueurs](../../../plugins/statfish/referencias/informe.md).
