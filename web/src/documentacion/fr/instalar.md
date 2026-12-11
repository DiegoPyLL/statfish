# Installer, mettre à jour et désinstaller

## Prérequis

| Quoi | Pour quoi |
|---|---|
| Claude Code, avec la prise en charge des plugins | Lire le code et conduire l’exécution |
| Python 3.11 ou plus récent | Le moteur. Il n’installe aucune dépendance |
| Node 18 ou plus récent, avec Playwright | Seulement pour le [rendu des écrans](render.md), qui est facultatif |

Vérifiez votre version de Python avant de commencer :

```bash
python3 --version
```

## Installer

Dans le terminal, une fois par personne :

```bash
claude plugin marketplace add DiegoPyLL/statfish
claude plugin install statfish@statfish
```

Depuis Claude Code 2.1.275, une seule commande suffit, et elle ajoute le marketplace s’il manque :

```bash
claude plugin install statfish --marketplace DiegoPyLL/statfish
```

Ouvrez ensuite une nouvelle session de Claude Code dans le dépôt que vous voulez analyser. Si une session était déjà ouverte, redémarrez-la pour qu’elle charge le plugin.

Par défaut, il est installé pour vous, dans tous vos projets. Avec `--scope project`, il n’est actif que dans le dépôt courant.

## Vérifier l’installation

```bash
claude plugin details statfish
```

La commande doit afficher quatre skills (`calibrar`, `patron`, `reproducir` et `simular`) et trois agents (`elicitador`, `explorador` et `revisor`).

## Mettre à jour

```bash
claude plugin marketplace update statfish
claude plugin update statfish@statfish
```

Redémarrez Claude Code pour appliquer la nouvelle version. Vos exécutions ne changent pas : chacune garde dans son manifeste la version du moteur avec laquelle elle a été calculée.

## Désinstaller

```bash
claude plugin uninstall statfish@statfish
claude plugin marketplace remove statfish
```

Les dossiers `statfish/` de vos dépôts restent en place. Ils sont à vous et vous pouvez les supprimer quand vous voulez.

## Utiliser le moteur sans Claude Code

Le moteur est un programme Python autonome. Il sert à recalculer une exécution sur une autre machine ou en intégration continue. Clonez le dépôt et appelez-le par son chemin :

```bash
git clone https://github.com/DiegoPyLL/statfish
python3 statfish/plugins/statfish/bin/statfish --help
```

Dans Claude Code, avec le plugin actif, il suffit d’écrire `statfish`. Sous Windows, utilisez `python` au lieu de `python3`.
