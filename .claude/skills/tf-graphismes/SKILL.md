---
name: tf-graphismes
description: Tower Fusion — dessin sur canvas (gfx.js, models.js, bestiary.js, decors.js, obstacles.js, chateaux.js, render.js) : style cartoon, tours, hybrides, ennemis, boss, châteaux, décors des mondes, carte tournée en portrait, effets réduits, couleurs. À charger avant de modifier un visuel du jeu.
---

# Graphismes — où est quoi

Les fichiers de dessin sont gros (voir `tools/index.sh` pour les tailles ; bestiary*.js, tetes*.js, decors.js, obstacles.js, chateaux.js, heroart.js) : `tools/map.sh FICHIER` puis lecture de la seule fonction visée.

- `gfx.js` : contour `INK`, ombres douces (sprite en cache `SHADOW_SPRITE`), réglages `FX` (effets réduits, secousses). `shade()` renvoie une couleur hex : on peut l'appliquer plusieurs fois.
- `lumiere.js` : `relief(c, hw, up, dn, paint, o)` éclaire un modèle (liseré, ombre, teinte d'état) et garde son image si `o.key` ; repeints par lots (`lumFlush`, `LUM.budget` par trame). `glow()` (halo en cache, couleur hex) et `flare()` (éclat). Coupé seul si l'appareil rame (`LUM.ok`).
- `socles.js` : bâtiment de chaque tour (`SOCLES` : matériau, rangées, `deco`), dessiné une fois par taille (`SOC_CACHE`).
- `tetes.js` (21 tours de base) et `tetes2.js` (24 hybrides) : `tete('type', (c, p) => …)` en unités de 1/64 de case, plateau en y = 0 ; outils `tk*` (tube, bague, gemme, flamme, arc, canon). Nouvelle tour = une entrée `SOCLES` + une `tete()`.
- `models.js` : `drawModelTower` assemble socle + tête + étoiles ; yeux `toonEyes`, `crown`, Gelée (`drawSlime`), mascottes du menu. `ascension.js` : habillage du niveau 5.
- `effets.js` : `fx*` crée les particules (appelé par la logique : `fxExplosion`, `fxGivre`, `fxToxique`, `fxPoussiere`, `fxMort`, `fxFusion`, `fxMarque`), `draw*` les dessine. Particule `k`, rayon `k` ('laser', 'shuriken', 'filet', 'grele', 'jet', 'arc', 'croc').
- `heroart.js` : 14 héros `HERO_ART.id = (c, o) => …` en unités de 1/64 de case, pieds en y = 21, toujours tournés vers la droite (`hrCadre` retourne) ; outils `hr*` (buste, tête, bras armé, cape, ailes).
- `bestiary2.js` / `bestiary8.js` : `bete('type', (c, p, col, T, st) => …)` en unités de rayon (1 = rayon), outils `bt*`.
- `bestiary.js` : tous les autres ennemis et les boss dans `ENEMY_ART`, barre de vie `drawHpBar`. Outils communs préfixés `bz` (aussi utilisés par la Gelée) : `bzBody` (volume + ombre propre + liseré + contour), `bzEye` (œil qui cligne, suit la direction, `tilt` fâché, `lid` mi-clos, `glow`), `bzMouth`, `bzGloss`, `bzFuzz` (fourrure), `bzStrands`, `bzGlow`, `bzMetal`, `bzBlush`. `bzLite()` = détails allégés si `FX.reduced` ou plus de 30 ennemis (`bzBusy`, mis à jour par `drawEnemy`). `drawEnemy` (render.js) appelle `ENEMY_ART[t](c, {r, time, ph, dx, dy, ang, f, walk, hit, frozen, col, e, u, lw, k})` ; `e.face` garde la dernière direction.
- `decors.js` : `DECO[thème] = { sol, chemin, bord, lumiere, vie }`, peint une fois dans le fond. Outils `dec*` : `decRoute` (route creuse ou surélevée découpée au ruban), `decPaves`, `decPlanches`, `decBord` / `decLisiere` (long de la route), `decSeme` (petits éléments `d*`), `decDist` (distance au chemin). Entrées : `drawEntrance`, `ENTREES`.
- `obstacles.js` : `OBSTACLES_MONDE[thème]` (liste des genres) et `OBSTACLE[genre] = (c, p, t, v)` ; sol en y = 18.
- `chateaux.js` : `CASTLE_ART[thème] = (c, t, k)`, sol en y = 24, largeur ±46, hauteur -100 ; pièces `ct*` ; `drawCastle`, `castleDamage` (selon `S.lives / S.maxLives`, tremble via `S.castleHitAt`).
- `mondes.js` : registre `SCENES`, `init` (particules, mares) et `high` (au-dessus du jeu) ; `ambiance.js` en ajoute. Vignettes des mondes : `makeThumb` / `queueThumb` (ui.js), une par une.
- `render.js` : fond mis en cache dans `bgCanvas` (`buildBackground`), `THEMES`, `computeLayout()` / `applyLayout()`, états des ennemis (`drawStatus`).
- **Carte en portrait** : tournée d'un quart de tour (`ROT`). La logique reste en coordonnées de carte ; seuls dessin et toucher sont convertis. Ce qui doit rester debout (tours, ennemis, textes) se dessine entre `upright(...)` et `restore()`.
- **Perte du contexte canvas** : `recoverCanvases()` (ui.js) remet `SHADOW_SPRITE = null`, `lumReset()`, `socReset()`, `canvas.width`, `resize`, `buildBackground` et les icônes. Tout nouveau cache de canvas doit y être réinitialisé.

## Pièges connus
- Couleurs en hex à 6 chiffres : `drawRange` leur ajoute un suffixe d'opacité.
- Scope global partagé : deux fonctions de même nom = la dernière gagne (ex. ancien doublon `crown`). Vérifier avec `tools/map.sh -g NOM` avant d'en créer une.
- Performance : le poste le plus cher est `relief()` (lumiere.js) : toujours donner une `key` à un modèle dessiné en jeu, sinon il est rééclairé à chaque image. Canvas limité à `RES_MAX` = 2 pixels par pixel CSS. `watchPerf` (ui.js) allège par paliers retenus 3 jours (`SAVE.fx.palier`) : `RES_MAX` 1,5 → `LUM.ok` → 1,2 → `FX.reduced` ; `LUM.charge` (0 à 1) réduit étincelles et nuages en fondu. Modèle nouveau ou redessiné : mettre à jour `BOITE_ENNEMI` / `BOITE_TOUR` (lumiere.js), sinon il peut être coupé. `pauseDessin()` : 30 images/s au menu, 2 par seconde derrière un écran. Pas d'animation CSS d'ombre (`box-shadow`) en boucle.

Vérifier : `node tools/sheet.js ennemis|boss|tours|TYPE,TYPE [--etats] [--zoom N] -o SCRATCH/x.png` (une planche légère ; `--etats` = touché, gelé, ralenti, poison, rage, bouclier). Écran réel : `node tools/check.js --shots DOSSIER`.
- `enImage(c, clé, hw, up, dn, peindre)` (socles.js) : décor vectoriel répété (anneau, étoiles, ailes, barre de vie, glace…) peint une fois puis recopié ; l'étape d'animation va dans la clé. À utiliser pour tout ornement dessiné sur chaque tour ou ennemi.
