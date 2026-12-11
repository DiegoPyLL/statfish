# Commandes du moteur

Claude Code utilise ces commandes pendant une exécution. Vous pouvez aussi les lancer vous-même, dans Claude Code ou par le chemin du moteur, comme l’explique [Utiliser le moteur sans Claude Code](instalar.md#usar-el-motor-sin-claude-code).

Dans toutes, `<corrida>` est le dossier d’une exécution, comme `statfish/2026-12-03-agendar`. Elles sortent avec le code 0 si tout va bien et avec 1 s’il y a des erreurs. Chacune affiche son aide avec `--help`.

Les messages sortent dans la langue de l’exécution. Ceux qui n’appartiennent pas à une exécution, comme l’aide, sortent dans la langue de votre système. Pour en choisir une autre, définissez `STATFISH_IDIOMA`, par exemple `STATFISH_IDIOMA=en`.

## `contexto`

Commence une exécution : détecte les technologies, crée le dossier avec ses modèles et mesure le dépôt.

```bash
statfish contexto . --slug agendar --pregunta "Qui n’arrive pas à prendre rendez-vous ?" --pais CL
```

| Option | Ce qu’elle fait |
|---|---|
| `--pregunta` | La question de l’exécution. Elle est obligatoire |
| `--slug` | Le nom court du dossier : `statfish/<fecha>-<slug>` |
| `--corrida` | Un autre dossier, au lieu de celui que construit `--slug` |
| `--pais` | Le pays des chiffres publics. Par défaut, `CL` |
| `--publico` | À qui s’adresse le produit |
| `--idioma` | La langue du rapport, des brouillons d’issue et des messages : `es`, `en`, `pt`, `fr`, `de`, `zh` ou `ja`. Par défaut, `es` |
| `--fecha` | La date de l’exécution, `AAAA-MM-DD`. Par défaut, aujourd’hui |
| `--repo-relacionado` | Un autre dépôt que l’exécution peut lire et citer, comme celui du backend. Elle se répète, une fois par dépôt. Ses citations portent le nom de son dossier devant, comme `backend:migraciones/002.sql:14`, et son commit est noté dans `contexto.toml` |

## `inventario`

Mesure le dépôt et répartit la lecture en lots, sans créer d’exécution. Les tests sont lus en dernier : ils entrent dans un lot seulement s’il reste de la place, sinon ils restent dans l’index. Le résumé indique combien de leurs tokens sont restés dehors.

```bash
statfish inventario .
```

| Option | Ce qu’elle fait |
|---|---|
| `--corrida` | Enregistre l’inventaire dans cette exécution |
| `--presupuesto` | Les tokens qui tiennent dans un lot. Par défaut, 50 000 |
| `--max-lotes` | Le nombre maximal de lots. Par défaut, 8 |
| `--json` | Affiche le résumé en JSON, sans la liste des fichiers |

## `escritura`

Vérifie que Claude Code et le moteur peuvent enregistrer dans l’exécution, avant de dépenser des tokens. Claude Code laisse d’abord un fichier de test, `prueba-escritura.txt`, et cette commande le vérifie puis le supprime. L’exécution la répète avant d’écrire le modèle.

```bash
statfish escritura <corrida>
```

## `candidatos`

Cherche avec des règles fixes les endroits où un parcours peut échouer : erreurs interceptées, réponses 4xx et 5xx, validations, attentes et scripts tiers. Chaque explorateur doit répondre aux siens.

```bash
statfish candidatos <corrida> --flujo src/pages/Contacto.jsx
```

| Option | Ce qu’elle fait |
|---|---|
| `--flujo` | Les fichiers ou dossiers où commence le parcours. Le moteur suit leurs imports et laisse le reste de côté. En Swift, Kotlin, Java, C# et Go, où un import nomme un module et non un fichier, il suit les types et fonctions que nomme chaque fichier, jusqu’à 3 étapes. Il ajoute aussi ce qui enveloppe l’entrée, comme l’app et le routeur, jusqu’à 3 imports vers le haut. Le résumé dit quels langages il a suivis et comment |
| `--tope` | Le nombre maximal de candidats par lot. Par défaut, 80. Ceux qui ne tiennent pas sont signalés |
| `--repo` | Le chemin du dépôt, s’il a été déplacé |

## `descubrimientos`

Réunit ce que chaque explorateur a trouvé dans `descubrimientos/*.toml`. Ce qui n’a pas de preuve reste dehors. Liste aussi les lots manquants et les candidats sans réponse.

```bash
statfish descubrimientos <corrida>
```

## `patrones`

Liste les motifs du catalogue qui s’appliquent à vos technologies, avec ce qu’il faut regarder pour chacun.

```bash
statfish patrones <corrida> --buscar
```

| Option | Ce qu’elle fait |
|---|---|
| `--buscar` | Cherche les indices de chaque motif dans le code |
| `--repo` | Le chemin du dépôt, s’il a été déplacé |
| `--json` | Affiche la liste en JSON |

## `anclas`

Affiche les chiffres publics du registre et ceux qui ont expiré.

```bash
statfish anclas --pais CL --corrida <corrida> --copiar
```

| Option | Ce qu’elle fait |
|---|---|
| `--pais` | Seulement celles de ce pays |
| `--corrida` | Indique celles qu’utilise cette exécution |
| `--copiar` | Copie dans l’exécution celles qu’elle utilise et qui lui manquent |
| `--hoy` | Vérifie l’expiration à une autre date, `AAAA-MM-DD` |
| `--estricto` | Sort avec le code 1 si l’une a expiré |

## `evidencia`

Cherche chaque citation dans le code et dit si elle est toujours valide, si elle a bougé ou si elle a expiré. Celles d’un dépôt lié sont cherchées dans ce dépôt. Signale aussi les citations qui ne sont qu’un commentaire : un commentaire dit ce que quelqu’un a cru, pas ce que fait le code, et `validar` avertit de la friction qui n’a pas d’autre preuve.

```bash
statfish evidencia <corrida>
```

| Option | Ce qu’elle fait |
|---|---|
| `--repo` | Le chemin du dépôt, s’il a été déplacé |

## `validar`

Vérifie le modèle, dans `modelo.toml` ou par parties dans `modelo/` : le format, que les probabilités somment à 1, les contraintes, la cohérence et les sources.

```bash
statfish validar <corrida>
```

| Option | Ce qu’elle fait |
|---|---|
| `--parcial` | Accepte un modèle inachevé : vérifie ce qui est écrit et liste ce qui manque |

Un `✗` est une erreur qu’il faut corriger. Un `⚠` est un avertissement. Chaque candidat qu’un explorateur a traité comme une règle doit être cité par une règle du modèle ou écarté dans `recorrido.toml` avec son motif. S’il y a une [vérification](../../../plugins/statfish/referencias/comprobacion.md), une friction qui ne s’est pas produite ne peut pas retirer d’utilisateurs.

## `elicitar`

Réunit les réponses indépendantes des élicitateurs en une seule plage par supposition, et prévient quand elles ne concordent pas.

```bash
statfish elicitar combinar <corrida> --toml
```

| Option | Ce qu’elle fait |
|---|---|
| `--toml` | Affiche les blocs prêts à coller dans `modelo.toml` |

## `revision`

Prépare l’échantillon de personnes pour les relecteurs, puis réunit leurs signalements.

```bash
statfish revision <corrida> muestra
statfish revision <corrida> consenso
```

| Option | Ce qu’elle fait |
|---|---|
| `--raros` | Combien de personnes peu courantes entrent dans l’échantillon. Par défaut, 10 |
| `--minimo` | Combien de relecteurs doivent être d’accord. Par défaut, la majorité |

## `pantallas`

Choisit les tailles d’écran qui couvrent la population et prépare le scénario du rendu.

```bash
statfish pantallas <corrida>
```

| Option | Ce qu’elle fait |
|---|---|
| `--cobertura` | La part de la population qu’elles doivent couvrir. Par défaut, 0.9 |
| `--n` | Combien de personnes sont tirées au sort pour mesurer la couverture. Par défaut, 4 000 |
| `--breakpoints` | Les largeurs de coupure, comme `576,768,992`. Par défaut, celles trouvées dans le code |
| `--tactil` | Les appareils ouverts comme tactiles, comme `movil,tablet` |

## `statfish-render`

Ouvre chaque écran du scénario avec Playwright, le capture et le mesure. C’est un programme à part, en Node.

```bash
node plugins/statfish/bin/statfish-render <corrida> --url http://127.0.0.1:8000/
```

| Option | Ce qu’elle fait |
|---|---|
| `--url` | La racine de votre produit : un serveur ou un dossier `file://`. Elle est obligatoire |
| `--repo` | Le dépôt où chercher Playwright en premier |
| `--navegador` | Le chemin d’un Chromium déjà installé |
| `--pantalla` | Seulement cet écran du scénario |
| `--ventana` | Seulement cette taille, comme `360x800` |

Sort avec le code 2 s’il ne trouve pas Playwright.

## `statfish-comprobar`

Exécute chaque friction dans un navigateur, avec le parcours normal et avec la condition qui le casserait, et dit si elle se produit. C’est un programme à part, en Node. Le scénario est décrit dans [Vérifier les frictions](../../../plugins/statfish/referencias/comprobacion.md).

```bash
node plugins/statfish/bin/statfish-comprobar <corrida> --url http://127.0.0.1:8000/
```

| Option | Ce qu’elle fait |
|---|---|
| `--sitio` | Sert un dossier statique, seulement sur votre machine |
| `--url` | Un serveur local que vous avez déjà lancé. Il faut l’une des deux |
| `--regla` | Seulement cette règle. Peut se répéter |
| `--veces` | Combien de fois chaque parcours s’exécute. Par défaut, 3 |
| `--guion` | Un autre scénario, au lieu de `comprobacion/guion.json` |
| `--salida` | Un autre fichier, au lieu de `comprobacion/resultados.json` |
| `--repo` | Le dépôt où chercher Playwright en premier |
| `--navegador` | Le chemin d’un Chromium déjà installé |

N’accepte que des adresses locales et bloque les envois que le scénario ne simule pas. Sort avec le code 2 s’il ne trouve pas Playwright.

## `visual`

Résume la probabilité de trouver chaque élément et écrit les images dans `salida/visual/`.

```bash
statfish visual <corrida>
```

## `correr`

Tire la population au sort, calcule les résultats et écrit le rapport, les tableaux et le manifeste.

```bash
statfish correr <corrida>
```

| Option | Ce qu’elle fait |
|---|---|
| `--rapido` | Utilise des populations plus petites, pour itérer. Le manifeste le note |
| `--semilla` | Utilise une autre graine, sans changer le modèle |
| `--repo` | Le chemin du dépôt, s’il a été déplacé |

## `reproducir`

Recalcule une exécution et la compare octet par octet avec celle qui est enregistrée. Voir [Reproduire et comparer](reproducir.md).

```bash
statfish reproducir <corrida>
```

| Option | Ce qu’elle fait |
|---|---|
| `--repo` | Le chemin du dépôt, s’il a été déplacé |

## `comparar`

Montre les différences entre deux exécutions : métriques, profils, règles et constats.

```bash
statfish comparar <corrida-a> <corrida-b>
```

| Option | Ce qu’elle fait |
|---|---|
| `--json` | Affiche la comparaison en JSON |

## `calibrar`

Corrige les suppositions avec des comptages réels. Voir [Calibrer avec des données réelles](calibrar.md).

```bash
statfish calibrar <corrida> --conteos conteos.toml
```

| Option | Ce qu’elle fait |
|---|---|
| `--conteos` | Le fichier des comptages. Elle est obligatoire |
