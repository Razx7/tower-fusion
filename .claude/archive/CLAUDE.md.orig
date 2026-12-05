# Tower Fusion — notes pour Claude

Jeu de tower defense 2D en HTML/CSS/JavaScript pur, sans bibliothèque ni outil de build. Langue du jeu, des commentaires et du README : **français**.

## Lancer et tester

- Ouvrir `index.html` dans un navigateur (ça marche en `file://`). Pas de `npm`, pas de serveur.
- Pas de tests automatisés. Vérifier avec Playwright (Chromium est préinstallé) : charger la page, capter `pageerror`, prendre des captures (bureau 1100×760 et portrait mobile 390×800).
- Pour simuler une partie sans afficher : `window.TowerFusion` expose `state`, `update(dt)`, `startWave()`, `applyDrop()`, `startRun(i)`, `castSpell()`, `SAVE()`. Appeler `update(1/60)` en boucle fait avancer le jeu.
- Équilibrage : un bot simple qui achète, place et fusionne des tours, lancé sur les 5 mondes, donne une idée de la difficulté.

## Architecture

Scripts classiques chargés dans cet ordre (ils partagent le scope global, pas de modules) ; `errors.js` est chargé en premier : il affiche les erreurs à l'écran (`showError`). La boucle `frame()` de `ui.js` relance `requestAnimationFrame` avant tout et attrape les erreurs, pour qu'une erreur ne fige jamais le jeu. Ne pas nommer une fonction globale comme une fonction native du navigateur (ex. `reportError`).

1. `data.js` — constantes (`TILE`, `COLS`, `ROWS`), `CONFIG` (tours, `hybrids`, ennemis, boss, mondes, sorts, améliorations, `hero`, `cards`/`synergies`/`rarities`, `risk`), `ACHIEVEMENTS`, générateur de vagues `genWave()`, défi du jour (`DAILY_RULES`, `dailyChallenge()`).
2. `save.js` — `SAVE` dans `localStorage` (clé `towerFusion.save.v2`), succès, cadeau quotidien, état du défi du jour (`dailyState`), coffre. Toute nouvelle clé de sauvegarde doit avoir une valeur par défaut dans `defaultSave()` (fusion superficielle : les anciennes sauvegardes restent valides).
3. `audio.js` — `SFX` : sons et musique générés avec Web Audio.
4. `game.js` — logique : état `S`, monde courant (`setWorld`), vagues, ennemis, tirs, boss, fusion, vente, sorts, fin de partie.
4b. `models.js`, `bestiary.js`, `scenery.js`, `worlds.js` — modèles des tours et des ennemis, décors des mondes et châteaux.
5. `render.js` — tout le dessin sur `<canvas>` (fond mis en cache dans `bgCanvas`, tours, ennemis, effets).
6. `ui.js` — HUD, écrans, boutique, saisie souris/tactile, boucle principale, `init()`.

`index.html` contient la structure et les écrans ; `style.css` le style.

## Points d'attention

- **Grille adaptative** : la carte de base fait 10×8 cases (`BASE_COLS`, `BASE_ROWS`) ; `COLS`, `ROWS`, `W`, `H`, `PADX`, `PADY` sont des variables. `computeLayout()` / `applyLayout()` (render.js) ajoutent des cases d'herbe autour pour remplir l'écran ; `setWorld` décale chemin et obstacles et prolonge le chemin jusqu'aux bords. La grille est fixée au lancement d'une partie (pas de changement en cours de partie). Ne pas coder en dur 10 ou 8.
- **Graphismes** : `gfx.js` (contour `INK`, ombres douces, réglages `FX` effets réduits / secousses), `models.js` (toutes les tours : Gatling + `drawModelTower` et `TOWER_HEADS` pour les autres et les 4 hybrides, qui partagent le socle — violet prismatique et gemme pour un hybride —, Gelée, mascottes du menu), `bestiary.js` (tous les autres ennemis et les boss : `ENEMY_ART`, barre de vie `drawHpBar`), `scenery.js` (décor animé de la Prairie), `worlds.js` (décors des 4 autres mondes, registre `SCENES`, entrée, un château par monde dans `CASTLE_ART` qui tremble via `S.castleHitAt` et se fissure selon `S.lives / S.maxLives`). Seul le Gardien (`drawHero`, `render.js`) reste dans l'ancien style. `shade()` renvoie une couleur hex : on peut l'appliquer plusieurs fois.
- **Interface** (`style.css`) : même langage cartoon que le jeu. Variables `--ink` (contour), `--bevel` (reflet), `--lift` (ombre dure sous les boutons), `--well` (fonds creusés), `--stroke-text` (titres cerclés d'encre). Boutons : bleu par défaut, `.big` doré, `.play`/`.good` vert, `.danger` rouge, `.ghost`. Le panneau d'une tour se remplit avec `infoTitle` (étoiles de niveau), `infoChips` (pastilles de stats) et `infoIcon` (portrait) dans `ui.js`.
- **Carte en portrait** : la carte est tournée d'un quart de tour (`ROT`). La logique reste en coordonnées de carte ; seuls le dessin et le toucher sont convertis. Tout ce qui doit rester « debout » à l'écran (tours, ennemis, textes) se dessine entre `upright(...)` et `restore()`.
- **Ajouter un monde** : une entrée dans `CONFIG.worlds` (`path` avec une case de départ à `x = -1` et une d'arrivée à `x = 10`, `blocks`, `roster`, `theme`), un thème dans `THEMES` (`render.js`) et une scène dans `SCENES` (`worlds.js` : `init`, `ground`, `path`, `shadows`, `light`, `low`, `high`) et un château dans `CASTLE_ART`. Les segments du chemin sont horizontaux ou verticaux, sans croisement.
- **Ajouter une tour** : stats dans `CONFIG.towers` (4 niveaux), tir dans `fire()` / `hit()` (`game.js`), dessin : une « tête » dans `TOWER_HEADS` (`models.js`), vitesse de projectile dans `PROJ_SPEED`.
- **Ajouter un ennemi** : stats dans `CONFIG.enemies`, couleur dans `enemyColor()`, dessin : une fonction dans `ENEMY_ART` (`bestiary.js`). Un boss a `boss: true` et une `ability` gérée dans `bossAbility()`.
- **Hybrides** : recettes dans `CONFIG.hybrids` (`a`, `b`, stats), tir dans `fireHybrid()`, dessin : une tête dans `TOWER_HEADS` (`models.js`). `findRecipe()` trouve la recette d'un couple de types.
- **Gardien** : `S.hero` (placement, déplacement, XP, capacité dans `updateHero` / `castHero`). C'est une tour avec `isHero: true` : ne pas le traiter comme une tour normale (vente, fusion).
- **Cartes bonus** : chaque carte a `mods` (clés globales `dmg`, `range`, `rate`, `loot`, `hero`, `heroCd`, `heroXp`, `regen`, ou `type.dmg|range|rate|splash|time|dps|chain`) ou `instant`. `recomputeMods()` additionne cartes et paliers de `synergies` dans `S.mods`, lus par `refreshTowerStats` / `refreshHeroStats` / `kill`. Le tirage utilise `S.cardRng` (graine de la partie).
- **Vague risquée** : `riskAvailable(n)` et `CONFIG.risk` ; `requestWave()` (ui.js) ouvre le choix, `startWave(true)` applique les effets, `endWave` verse la récompense.
- **Défi du jour** : `newGame(i, false, { daily, seed })` ; règles dans `S.rules` (`ban`, `goldMul`, `hpMul`, `livesMul`, `speedMul`). `endDaily()` remplace `endGame` : pas d'étoiles ni de record de monde.
- **Tutoriel** : `S.tuto` (étapes 0 à 4) piloté par `tickTuto()` dans la boucle de `ui.js` ; le bandeau est `#coach`, la case visée est dessinée dans `render()`.
- Les vagues sont générées par formule (`genWave`), pas écrites à la main : régler `diff`, `hpGrowth` et `bonusGold` par monde plutôt que les listes.
- `S.demo` est le mode « menu animé » : aucun gain d'or, de score ni de gemmes.
- Garder des couleurs en hexadécimal à 6 chiffres : `drawRange` leur ajoute un suffixe d'opacité.

## Conventions

- JavaScript en `'use strict'`, sans dépendance externe, sans polices ni images distantes.
- Aucune clé, aucun mot de passe, aucun service en ligne.
- Mettre le `README.md` à jour quand le contenu ou les commandes changent.
- Après chaque modification de `.js` ou `.css`, mettre à jour le numéro `?v=` de toutes les balises `<script>`/`<link>` d'`index.html` (même valeur partout, ex. date `AAAAMMJJhhmm`) : sinon les navigateurs gardent l'ancienne version en cache.
- Ne pas créer de pull request sans demande explicite.
