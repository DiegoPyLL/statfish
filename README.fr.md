<h1><img src="web/public/og-fr.png" alt="Statfish"></h1>

[Español](README.md) · [English](README.en.md) · [Português](README.pt.md) · **Français** · [Deutsch](README.de.md) · [简体中文](README.zh.md) · [日本語](README.ja.md)

L’alternative à un seul agent à MiroFish. Un agent parcourt le code d’un produit avec des preuves `archivo:línea`, et un moteur déterministe en tire deux pièces : P(profil), un réseau bayésien, et P(parcours | profil), une chaîne de Markov d’usage. Il crée ensuite des utilisateurs et leur fait parcourir le produit.

Il répond à « qui n’arrive pas à faire quoi, à quelle étape et pourquoi, et qu’est-ce qui change si je change le code ? » avec des chiffres reproductibles, présentés comme un a priori avec intervalle et jamais comme une prévision.

## Installation

Une fois par personne :

```bash
claude plugin marketplace add DiegoPyLL/statfish
claude plugin install statfish@statfish
```

Il faut Python 3.11 ou plus récent.

## Utilisation

Dans n’importe quel dépôt :

```text
/statfish:simular "Qui n’arrive pas à prendre contact, à quelle étape et pourquoi ?"
```

Pour recalculer une exécution sans Claude Code ni aucun LLM :

```bash
plugins/statfish/bin/statfish reproducir <repo>/statfish/<corrida>
```

Le rapport sort dans la langue de la question : espagnol, anglais, portugais, français, allemand, chinois ou japonais. Le site et sa documentation sont dans ces mêmes sept langues.

Le plugin, ses skills et ses commandes sont décrits dans [plugins/statfish/README.fr.md](plugins/statfish/README.fr.md).

## Structure

Un monorepo avec deux pièces qui ne partagent pas de code : le plugin, en Python et sans dépendances, et son site, en React et Vite. La documentation du site publie les références de `plugins/statfish/referencias/`. Le marketplace reste à la racine, car `claude plugin marketplace add DiegoPyLL/statfish` le cherche là.

| Chemin | Ce que c’est |
|---|---|
| `.claude-plugin/marketplace.json` | Ce dépôt est le marketplace |
| `plugins/statfish/` | Le plugin : skills, agent, moteur, références, données, modèles et evals. C’est la seule chose qui s’installe |
| `tests/` | Les tests du plugin, `python3 -m unittest` (ils ne voyagent pas avec le plugin) |
| `banco/` | Un site avec des défauts plantés pour mesurer Statfish, et le cas de régression. Voir [banco/README.md](banco/README.md), en espagnol |
| `web/` | La page d’accueil et la documentation : React 19 et Vite, prérendues en HTML statique. Ses règles sont dans [web/CLAUDE.md](web/CLAUDE.md), en espagnol |
| `docs/` | Partagé, en espagnol : [faisabilité](docs/viabilidad.md), [plan de l’outil](docs/plan-herramienta.md) et le [guide de marque](docs/marca/identidad.html), avec la photo originale d’Óscar |

## Développement

### Plugin

```bash
claude --plugin-dir ./plugins/statfish            # essayer le plugin sans l’installer
claude plugin validate ./ --strict                # marketplace
claude plugin validate ./plugins/statfish --strict
cd tests && python3 -m unittest                   # environ 10 s ; avec Playwright dans le cache de Statfish, ajoute le navigateur
STATFISH_LENTO=1 python3 -m unittest              # vérifie aussi les deux sites du banc dans Chromium (2 min)
plugins/statfish/bin/statfish reproducir banco/corrida
claude plugin eval ./plugins/statfish --scaffold --allow-tools Bash --runs 1 --no-publish
```

`banco/corrida` est le cas de régression : si ses octets changent, une formule a changé. Pour mesurer si un changement améliore ce que trouve Statfish, voir [banco/README.md](banco/README.md).

### Web

```bash
git submodule update --init   # les skills de design du site (impeccable, emil), une fois par clone
cd web
pnpm install
pnpm dev                      # serveur de développement
pnpm test                     # tests, avec 100 % de couverture
pnpm build                    # HTML prérendu dans web/dist/
```

Le site se publie depuis `web/dist/` : chez l’hébergeur, le répertoire racine du projet est `web`. Pour travailler son design avec les skills, ouvrez Claude Code dans `web/` (ou utilisez `/cd web`), là où ils se chargent.

## Licence

Le code et la documentation sont sous licence [MIT](LICENSE). Elle ne couvre pas ce qui appartient à des tiers, qui garde sa propre licence :

| Quoi | Licence |
|---|---|
| Photos d’Óscar (`web/public/oscar-*`, `favicon.svg`, `og-*.png`, `docs/marca/oscar-pexels-15431850.jpg`) | [Licence Pexels](https://www.pexels.com/license/), photo de Daniel Franco |
| Photo de l’oscar du pied de page (`web/public/astronotus-pie-*`) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), de Jón Helgi Jónsson sur Wikimedia Commons |
