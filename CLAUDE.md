# Tower Fusion — notes pour Claude

Jeu de tower defense 2D en HTML/CSS/JavaScript pur, sans bibliothèque ni outil de build. Langue du jeu, des commentaires et du README : **français**.

## Lancer et tester

- Ouvrir `index.html` dans un navigateur (ça marche en `file://`). Pas de `npm`, pas de serveur.
- Pas de tests automatisés. Vérifier avec Playwright (Chromium est préinstallé) : charger la page, capter `pageerror`, prendre des captures (bureau 1100×760 et portrait mobile 390×800).
- Pour simuler une partie sans afficher : `window.TowerFusion` expose `state`, `update(dt)`, `startWave()`, `applyDrop()`, `startRun(i)`, `castSpell()`, `SAVE()`. Appeler `update(1/60)` en boucle fait avancer le jeu.
- Équilibrage : un bot simple qui achète, place et fusionne des tours, lancé sur les 5 mondes, donne une idée de la difficulté.

## Architecture

Scripts classiques chargés dans cet ordre (ils partagent le scope global, pas de modules) :

1. `data.js` — constantes (`TILE`, `COLS`, `ROWS`), `CONFIG` (tours, ennemis, boss, mondes, sorts, améliorations), `ACHIEVEMENTS`, générateur de vagues `genWave()`.
2. `save.js` — `SAVE` dans `localStorage` (clé `towerFusion.save.v2`), succès, cadeau quotidien, coffre.
3. `audio.js` — `SFX` : sons et musique générés avec Web Audio.
4. `game.js` — logique : état `S`, monde courant (`setWorld`), vagues, ennemis, tirs, boss, fusion, vente, sorts, fin de partie.
5. `render.js` — tout le dessin sur `<canvas>` (fond mis en cache dans `bgCanvas`, tours, ennemis, effets).
6. `ui.js` — HUD, écrans, boutique, saisie souris/tactile, boucle principale, `init()`.

`index.html` contient la structure et les écrans ; `style.css` le style.

## Points d'attention

- **Carte en portrait** : la carte est tournée d'un quart de tour (`ROT`). La logique reste en coordonnées de carte ; seuls le dessin et le toucher sont convertis. Tout ce qui doit rester « debout » à l'écran (tours, ennemis, textes) se dessine entre `upright(...)` et `restore()`.
- **Ajouter un monde** : une entrée dans `CONFIG.worlds` (`path` avec une case de départ à `x = -1` et une d'arrivée à `x = 10`, `blocks`, `roster`, `theme`), un thème dans `THEMES` (`render.js`) et un décor dans `drawProp`. Les segments du chemin sont horizontaux ou verticaux, sans croisement.
- **Ajouter une tour** : stats dans `CONFIG.towers` (4 niveaux), tir dans `fire()` / `hit()` (`game.js`), dessin dans `drawTower()` (`render.js`), vitesse de projectile dans `PROJ_SPEED`.
- **Ajouter un ennemi** : stats dans `CONFIG.enemies`, couleur dans `enemyColor()`, dessin dans `drawEnemy()`. Un boss a `boss: true` et une `ability` gérée dans `bossAbility()`.
- Les vagues sont générées par formule (`genWave`), pas écrites à la main : régler `diff`, `hpGrowth` et `bonusGold` par monde plutôt que les listes.
- `S.demo` est le mode « menu animé » : aucun gain d'or, de score ni de gemmes.
- Garder des couleurs en hexadécimal à 6 chiffres : `drawRange` leur ajoute un suffixe d'opacité.

## Conventions

- JavaScript en `'use strict'`, sans dépendance externe, sans polices ni images distantes.
- Aucune clé, aucun mot de passe, aucun service en ligne.
- Mettre le `README.md` à jour quand le contenu ou les commandes changent.
- Ne pas créer de pull request sans demande explicite.
