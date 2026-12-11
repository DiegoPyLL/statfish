# Rendu des écrans

Le rendu est facultatif. Il ouvre votre produit dans les tailles d’écran qui couvrent la majorité et mesure quels boutons sont visibles, lesquels sont masqués et lesquels restent sous la ligne de flottaison. Sans lui, trouver un bouton reste une supposition avec une plage.

Pendant une exécution, c’est Claude Code qui le conduit. Voici les commandes, au cas où vous voudriez le faire vous-même.

## Installer Playwright

Statfish cherche Playwright dans le dépôt que vous analysez, dans son propre cache et à côté du plugin. S’il ne le trouve pas, il s’arrête et affiche la commande exacte pour l’installer dans le cache, sans toucher à votre projet. Sous macOS et Linux, c’est celle-ci (sous Windows, le cache se trouve dans `%LOCALAPPDATA%\statfish\render`) :

```bash
npm install --prefix ~/.cache/statfish/render playwright
npx --prefix ~/.cache/statfish/render playwright install chromium
```

Si vous avez déjà un Chromium, installez seulement `playwright-core` et indiquez le navigateur avec `--navegador`.

## Choisir les tailles

```bash
statfish pantallas statfish/2026-12-03-agendar
```

```text
5 tailles couvrent 100,0 % de la population (demandé : 90,0 % ; breakpoints : 768)
    1366x768  escritorio, classe ≥768 : 24,1 % des utilisateurs (le plus petit)
   1920x1080  escritorio, classe ≥768 : 15,3 % des utilisateurs (masse)
     360x640  movil (tactile), classe <768 : 8,2 % des utilisateurs (le plus petit)
     360x800  movil (tactile), classe <768 : 51,5 % des utilisateurs (masse)
    768x1024  tablet (tactile), classe ≥768 : 0,8 % des utilisateurs (le plus petit)
```

Il écrit `render/pantallas.json`, avec les tailles, et `render/guion.json`, avec ce qu’il faut ouvrir.

## Relire le scénario

Chaque écran a sa route, les étapes pour y arriver et les éléments qui comptent, chacun avec son sélecteur :

```json
{
  "formato": 1,
  "pantallas": [
    {
      "id": "inicio",
      "ruta": "/index.html",
      "pasos": [],
      "elementos": {
        "cta_portada": "#cta-agendar-portada",
        "cta_premium": "#cta-premium"
      }
    }
  ]
}
```

Les étapes servent aux écrans qui n’ont pas d’adresse propre, comme un menu ouvert. Elles peuvent être `click`, `llenar`, `elegir`, `esperar` et `tecla`.

## Ouvrir et mesurer

Avec votre produit lancé sur le même commit que l’exécution :

```bash
node plugins/statfish/bin/statfish-render statfish/2026-12-03-agendar --url http://127.0.0.1:8000/
statfish visual statfish/2026-12-03-agendar
```

Le premier chemin est celui du plugin : dans un clone du dépôt, ou dans le dossier où Claude Code l’a installé. Un site statique n’a pas besoin de serveur, car `--url` accepte aussi un dossier, comme `file:///ruta/al/sitio/`.

Avant de mesurer, le rendu attend que la page cesse de changer, jusqu’à 10 secondes. Si un écran échoue, il continue avec les autres, et à la fin il liste ceux qui ont échoué et sort avec le code 1.

`statfish visual` résume la mesure de chaque élément :

```text
inicio
  360x800 (movil) : 7 éléments interactifs visibles ; la page mesure 1529 px de haut
    cta_cabecera             trouve   0,0 %  (premier regard 0,0 %)  · non visible
    cta_portada              trouve  74,2 %  (premier regard 30,2 %)
    cta_premium              trouve  34,1 %  (premier regard 7,2 %)
```

- **Trouve** est la probabilité qu’une personne qui cherche cet élément tombe dessus.
- **Premier regard** est la part de l’attention qu’il capte à l’arrivée, parmi tout ce qui lui fait concurrence.

## Regarder les images

Avant d’utiliser un chiffre, ouvrez `salida/visual/<pantalla>/<ancho>x<alto>.png`. L’image montre la capture avec l’attention par-dessus et un cadre par élément. Vérifiez que chaque cadre est à sa place. S’il ne correspond pas, corrigez le sélecteur dans le scénario et recommencez.

## Mesurer un correctif visuel

Pour savoir si un changement de style aide, ajoutez au scénario la même route avec un autre `id` et le CSS du correctif dans `estilo`. Le rendu l’applique avant de mesurer, sans toucher à votre code :

```json
{
  "id": "inicio_r4",
  "ruta": "/index.html",
  "pasos": [],
  "estilo": ".boton.secundario { background: #1d2433; color: #fff; }",
  "elementos": { "cta_premium": "#cta-premium" }
}
```
