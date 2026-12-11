# Calibrer avec des données réelles

Si vous avez des comptages de votre produit, Statfish les utilise pour corriger ses suppositions. Plus il y a de données, plus elles pèsent face à la plage initiale.

## Quelles données conviennent

**Seulement des comptages agrégés :** combien de fois quelque chose s’est produit et combien de fois non. Jamais d’e-mails, d’adresses IP, de noms ni d’enregistrements de personnes.

Commencez par la supposition en tête de « Quelle supposition vaut la peine d’être mesurée » dans le rapport. C’est celle qui fait le plus bouger le résultat.

## Écrire les comptages

Créez `conteos.toml`. Chaque entrée pointe vers un paramètre ou une distribution de `modelo.toml` :

```toml
[[conteos]]
parametro = "usa_whatsapp"
exitos = 38          # ceux qui ont écrit par WhatsApp
fracasos = 162       # les autres
fuente = "clics sur WhatsApp, novembre 2026"

[[conteos]]
distribucion = "canal"
n = { google = 120, redes = 50, directo = 20 }
fuente = "analytique du site, novembre 2026"
```

Le comptage doit mesurer la même chose que le paramètre. Si `usa_whatsapp` parle de ceux qui n’ont pas trouvé le bouton, compter toutes les visites le fausse. Dans le doute, laissez cette donnée de côté.

## Les appliquer

```bash
statfish calibrar statfish/2026-12-03-agendar --conteos conteos.toml
statfish correr statfish/2026-12-03-agendar
```

La première commande montre de combien chaque supposition a bougé et quel effet elle a :

```text
| Paramètre | A priori p50 [p10–p90] | n | A posteriori p50 [p10–p90] |
|---|---|---|---|
| usa_whatsapp | 25,00 % [12,00 %–40,00 %] | 200 | 19,41 % [16,02 %–22,92 %] |

Effet sur les métriques (p50, même population) :
  solicitudes : 50,47 % → 50,47 % (0,00 pp)
  whatsapp : 12,85 % → 11,59 % (−1,26 pp)
  perdida : 21,61 % → 22,73 % (1,11 pp)
```

Avec 200 cas, la plage de `usa_whatsapp` s’est resserrée de 28 points à 7. La deuxième commande écrit le rapport calibré. Si elle s’arrête sur un [marqueur qui ne se résout pas](problemas.md#hay-marcadores-que-no-se-resuelven), cette phrase du rapport ne s’applique plus et il faut la corriger.

Avec `/statfish:calibrar`, Claude Code vous aide à associer chaque comptage à son paramètre et prévient quand l’un d’eux ne correspond pas.

## Revenir en arrière

Supprimez `calibracion.toml` de l’exécution et relancez-la. Les suppositions d’origine sont toujours dans `modelo.toml`.
