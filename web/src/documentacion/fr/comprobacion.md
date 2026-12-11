# Vérifier que la friction se produit

`statfish evidencia` confirme que le code cité est dans le fichier. `statfish-comprobar` va un cran plus loin : il ouvre le produit dans un navigateur, fait ce que ferait un utilisateur et regarde si la friction se produit. Il n’utilise pas de LLM : il suit un scénario fixe.

Pour chaque règle, il exécute deux parcours, trois fois chacun, toujours dans une nouvelle session :

- **le parcours normal**, qui devrait aboutir ;
- **le même parcours avec la condition** qui le casserait : un nom avec apostrophe, un script bloqué, une erreur 500.

| Parcours normal | Avec la condition | Résultat | Ce qu’on peut dire |
|---|---|---|---|
| Aboutit toujours | N’aboutit jamais | `comprobada` | La friction se produit |
| Aboutit toujours | Aboutit toujours | `no_ocurre` | L’hypothèse était fausse |
| N’aboutit jamais | — | `no_comprobable` | Rien : le scénario ne convient pas ou il manque une simulation |
| N’importe quel mélange | N’importe quel mélange | `inestable` | Cela arrive parfois. Ce n’est pas un fait |

Il confirme que le mécanisme existe, **pas à quelle fréquence**. La probabilité de chaque règle vient toujours d’une ancre ou d’un a priori.

## Le scénario

`comprobacion/guion.json` contient une entrée par règle :

```json
{
 "formato": 1,
 "reglas": {
  "R1": {
   "ruta": "/contacto.html",
   "simular": [{ "metodo": "POST", "url": "/api/solicitud", "estado": 201, "cuerpo": { "ok": true } }],
   "pasos": [
    { "accion": "llenar", "selector": "#nombre", "valor": "Ana Soto" },
    { "accion": "click", "selector": "#enviar" }
   ],
   "exito": { "ver": "#recibida" },
   "condicion": { "tipo": "entrada", "valores": { "#nombre": "Ana O'Ryan" } }
  },
  "R10": { "no_comprobable": "c’est le contraste d’un bouton : c’est le rendu qui le mesure" }
 }
}
```

| Clé | Ce que c’est |
|---|---|
| `ruta` | Où commence le parcours, depuis la racine du produit |
| `pasos` | Ce que fait l’utilisateur : `click`, `llenar`, `elegir` (dans une liste), `tecla` et `esperar`. Si l’élément n’est pas visible ou est désactivé, l’étape échoue, comme pour une personne |
| `exito` | Ce que voit l’utilisateur s’il a abouti (voir plus bas) |
| `condicion` | Ce qui change dans le second parcours |
| `simular` | Les réponses des envois et des services tiers : `url`, `metodo`, `estado`, `cuerpo` et `tipo_contenido` |
| `ventana`, `tactil` | La taille, `"1366x768"` si rien n’est indiqué, et si l’écran est tactile |
| `plazo_ms`, `plazo_paso_ms` | Combien de temps il attend le résultat (4000) et chaque étape (3000) |
| `no_comprobable` | Le motif, si la règle ne peut pas être vérifiée avec un parcours. Remplace tout le reste |

`exito` et `salida` s’écrivent de la même façon : `ver` (un sélecteur visible), `texto` (seul, ou à l’intérieur de `ver`), `ruta` (la page où il a fini) et `abre` (une adresse qu’on a tenté d’ouvrir, comme `https://wa.me/*`). S’il y en a plusieurs, toutes sont exigées.

Dans une `url`, `/api/*` est une route du produit et `https://otro.example/*` est une adresse complète.

## Les conditions

| `tipo` | Ce qu’elle fait | Clés |
|---|---|---|
| `entrada` | Change ce que l’utilisateur saisit | `valores` : `{ selector: texto }` |
| `sin_js` | Désactive JavaScript | — |
| `bloqueado` | Coupe le chargement d’une ressource, comme un bloqueur | `url` |
| `respuesta` | Change la réponse d’une requête | `url`, `estado`, `cuerpo` |
| `lenta` | Retarde la réponse d’une requête | `url`, `ms` |
| `api_ausente` | Retire une API du navigateur | `api`, comme `localStorage` ou `navigator.clipboard` |
| `ventana` | Utilise une autre taille d’écran | `ventana`, `tactil` |
| `camino` | Arrive au même résultat par un autre chemin | `ruta`, `pasos` |

**`salida`.** Avec une erreur 500, l’envoi ne peut pas bien se terminer, que le cas soit bien ou mal géré. Ce qui distingue un produit qui le gère, c’est ce qu’il affiche. C’est pourquoi la condition peut porter `salida` : l’avertissement ou l’autre voie que l’utilisateur devrait voir. S’il apparaît, ce parcours compte comme ayant abouti.

```json
"condicion": { "tipo": "respuesta", "url": "/api/solicitud", "estado": 500,
               "salida": { "ver": "#aviso", "texto": "WhatsApp" } }
```

Avec un `estado` d’erreur, `salida` est obligatoire. Et ce doit être quelque chose qui n’apparaît qu’avec la condition : si c’est déjà visible dans le parcours normal, la règle reste `no_comprobable`.

## Rien ne sort de la machine

- Il n’accepte que `localhost`, `file://` ou un dossier qu’il sert lui-même sur `127.0.0.1` (`--sitio`). Toute autre adresse est refusée avant d’ouvrir le navigateur.
- Il bloque **tout envoi** (`POST`, `PUT`, …) que le scénario ne simule pas, y compris vers `localhost` : un serveur local peut envoyer des e-mails ou écrire dans une vraie base. La règle reste `no_comprobable` et le motif dit ce qu’il manque à simuler.
- Il bloque les requêtes vers d’autres sites, et Chromium tourne sans résoudre d’autres noms. Une redirection ne sort pas non plus.
- Les `GET` vers votre serveur local passent. Si l’un d’eux a des effets, simulez-le.

## Ce que le moteur en fait

`comprobacion/resultados.json` garde, par règle, l’état, combien de fois chaque parcours a abouti et ce que l’utilisateur a vu en cas d’échec. Il ne contient ni heures ni durées. Avec lui :

- **`validar` refuse** une règle `no_ocurre` qui fait encore perdre des utilisateurs. Il signale aussi les frictions non vérifiées, les instables et un scénario modifié après la vérification.
- **Le rapport** ajoute la colonne « Se produit ? » au tableau des règles.
- **Chaque brouillon d’issue** se termine par « Comment le reproduire » et « Terminé quand », écrits à partir du scénario.

Le dossier est facultatif. Sans lui, le rapport et les brouillons restent comme d’habitude.
