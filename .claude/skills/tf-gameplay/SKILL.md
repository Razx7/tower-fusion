---
name: tf-gameplay
description: Tower Fusion — règles et données du jeu (CONFIG, tours, hybrides, ennemis, boss, mondes, vagues, cartes bonus, synergies, vague risquée, défi du jour, Gardien, sauvegarde, tutoriel). À charger avant de modifier ou d'ajouter une tour, un ennemi, un monde, une recette, une carte ou une règle.
---

# Gameplay — où est quoi

Repérer d'abord avec `tools/map.sh data.js game.js` ou `tools/map.sh -g SYMBOLE`, puis lire la plage.

## Données (`data.js`)
- `TILE`, `COLS`, `ROWS` ; `CONFIG` : `towers` (4 niveaux), `hybrids`, `enemies`, boss, `worlds`, `spells`, `upgrades`, `hero`, `cards` / `synergies` / `rarities`, `risk` ; `ACHIEVEMENTS`.
- Vagues générées par formule `genWave()` (pas de listes écrites à la main) : régler `diff`, `hpGrowth`, `bonusGold` par monde.
- Défi du jour : `DAILY_RULES`, `dailyChallenge()`.

## Logique (`game.js`)
- État `S` ; `newGame()`, monde courant `setWorld()` (décale chemin et obstacles, prolonge le chemin jusqu'aux bords), `startWave()`, `endWave()`, `update()`, `fire()` / `hit()`, `bossAbility()`, fusion, vente, sorts, `endGame()`.
- **Grille adaptative** : carte de base 10×8 (`BASE_COLS`, `BASE_ROWS`) ; `COLS`, `ROWS`, `W`, `H`, `PADX`, `PADY` sont des variables (cases d'herbe ajoutées par `computeLayout()` / `applyLayout()` de render.js). Grille fixée au lancement d'une partie. Ne jamais coder 10 ou 8 en dur.
- `S.demo` = menu animé : aucun gain d'or, de score ni de gemmes.
- `S.castleHitAt` est posé quand des vies sont perdues (tremblement du château).

## Recettes d'ajout
- **Tour** : stats dans `CONFIG.towers` (4 niveaux) ; tir dans `fire()` / `hit()` ; tête dans `TOWER_HEADS` (models.js) ; vitesse de projectile dans `PROJ_SPEED`.
- **Ennemi** : stats dans `CONFIG.enemies` ; couleur dans `enemyColor()` ; dessin dans `ENEMY_ART` (bestiary.js). Boss : `boss: true` + une `ability` gérée dans `bossAbility()`.
- **Hybride** : recette dans `CONFIG.hybrids` (`a`, `b`, stats) ; tir dans `fireHybrid()` ; tête dans `TOWER_HEADS`. `findRecipe(a, b)` trouve la recette d'un couple de types.
- **Monde** : entrée dans `CONFIG.worlds` (`path` avec départ à `x = -1` et arrivée à `x = 10`, `blocks`, `roster`, `theme`) ; thème dans `THEMES` (render.js) ; scène dans `SCENES` (worlds.js : `init`, `ground`, `path`, `shadows`, `light`, `low`, `high`) ; château dans `CASTLE_ART`. Segments du chemin horizontaux ou verticaux, sans croisement.

## Systèmes
- **Gardien** : `S.hero` (placement, déplacement, XP, capacité dans `updateHero` / `castHero`). C'est une tour avec `isHero: true` : l'exclure de la vente et de la fusion.
- **Cartes bonus** : chaque carte a `mods` (clés globales `dmg`, `range`, `rate`, `loot`, `hero`, `heroCd`, `heroXp`, `regen`, ou `type.dmg|range|rate|splash|time|dps|chain`) ou `instant`. `recomputeMods()` additionne cartes et paliers de `synergies` dans `S.mods`, lus par `refreshTowerStats` / `refreshHeroStats` / `kill`. Tirage avec `S.cardRng` (graine de la partie).
- **Vague risquée** : `riskAvailable(n)`, `CONFIG.risk` ; `requestWave()` (ui.js) ouvre le choix, `startWave(true)` applique les effets, `endWave` verse la récompense.
- **Défi du jour** : `newGame(i, false, { daily, seed })` ; règles dans `S.rules` (`ban`, `goldMul`, `hpMul`, `livesMul`, `speedMul`). `endDaily()` remplace `endGame` : pas d'étoiles ni de record de monde.
- **Tutoriel** : `S.tuto` (étapes 0 à 4) piloté par `tickTuto()` dans la boucle de ui.js ; bandeau `#coach` ; la case visée est dessinée dans `render()`.

## Sauvegarde (`save.js`)
`SAVE` dans `localStorage`, clé `towerFusion.save.v2` ; succès, cadeau quotidien, `dailyState`, coffre. Toute nouvelle clé doit avoir une valeur par défaut dans `defaultSave()` (fusion superficielle : les anciennes sauvegardes restent valides).

Après modification : `node tools/check.js` puis, si l'équilibrage change, `node tools/bot.js` (skill `tf-verifier`).
