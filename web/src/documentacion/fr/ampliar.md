# Étendre Statfish et licence

## Le catalogue de motifs

Un motif est une friction déjà apparue dans un produit et qu’il vaut la peine de chercher dans les autres. Chaque exécution passe en revue ceux qui s’appliquent à vos technologies :

```bash
statfish patrones statfish/2026-12-03-agendar --buscar
```

Le catalogue garde aussi les hypothèses écartées, pour ne pas les proposer de nouveau sans preuve nouvelle.

| Motif | Ce qu’il cherche |
|---|---|
| `P-ANTIBOT-SILENCIO-SIN-JS` | Un filtre anti-robots qui répond « envoyé » sans rien envoyer |
| `P-ESTADO-PERDIDO-ENTRE-PAGINAS` | Un bouton qui mène à un formulaire sur une autre page et perd ce qui était déjà choisi |
| `P-MISMO-TEXTO-DOS-DESTINOS` | Le même texte de bouton qui mène à des endroits différents |
| `P-NOMBRE-SOLO-LETRAS` | Un champ de nom qui refuse le trait d’union, le point ou l’apostrophe |
| `P-RESPUESTA-SIN-JS-SIN-ENLACE` | Une réponse sans JavaScript qui perd ce qui a été saisi |
| `P-TURNSTILE-SIN-ESPERA` | Un envoi qui n’attend pas la vérification de Turnstile |
| `P-WEBMCP-SIN-ORIGIN-TRIAL` | Des annotations WebMCP sans le jeton qui les active |

Pour en ajouter un, confirmez le constat dans votre exécution et utilisez `/statfish:patron` avec un clone du dépôt. Le skill écrit le fichier, le vérifie et vous montre le changement. Le commit et la pull request ne sont faits que si vous confirmez.

## Les ancres

Une ancre est un chiffre public avec sa source, sa période et sa date d’expiration. Pour voir celles que fournit le plugin :

```bash
statfish anclas --pais CL
```

Aujourd’hui, le registre couvre le Chili. Dans un autre pays, Statfish fonctionne de la même façon : Claude Code consulte la source et l’enregistre dans l’exécution, ou utilise une plage s’il n’y en a pas. Le format est décrit dans [Sources](../../../plugins/statfish/referencias/fuentes.md).

## Développer le plugin

Clonez le dépôt et chargez le plugin sans l’installer. Les changements s’appliquent à la session suivante :

```bash
git clone https://github.com/DiegoPyLL/statfish
claude --plugin-dir ./statfish/plugins/statfish
```

| Dossier de `plugins/statfish/` | Ce qu’il contient |
|---|---|
| `skills/` et `agents/` | Les instructions de chaque skill et de chaque agent |
| `motor/statfish/` | Le moteur, en Python sans dépendances |
| `render/` | Les scripts Playwright : le rendu et le vérificateur |
| `datos/` | Les ancres et le catalogue de motifs |
| `referencias/` | La méthode et les formats. La référence de cette page en vient |

Pour savoir si un changement améliore ce que Statfish trouve, le dossier `banco/` du dépôt contient un site avec des défauts plantés, son corrigé et un outil de notation.

Les bogues et les idées vont dans les [issues du dépôt](https://github.com/DiegoPyLL/statfish/issues).

## Licence

Statfish est distribué sous [licence MIT](https://github.com/DiegoPyLL/statfish/blob/plugin-statfish/LICENSE). Vous pouvez l’utiliser, le modifier et le redistribuer, y compris dans des produits commerciaux, si vous conservez l’avis de droits d’auteur. Les photos, les polices et les skills de tiers gardent la leur.
