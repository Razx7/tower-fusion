---
name: tf-graphismes
description: Tower Fusion — dessin sur canvas (gfx.js, models.js, bestiary.js, scenery.js, worlds.js, render.js) : style cartoon, tours, hybrides, ennemis, boss, châteaux, décors des mondes, carte tournée en portrait, effets réduits, couleurs. À charger avant de modifier un visuel du jeu.
---

# Graphismes — où est quoi

Les fichiers de dessin sont gros (voir `tools/index.sh` pour les tailles ; bestiary*.js, worlds.js, mondes*.js, heroart.js) : `tools/map.sh FICHIER` puis lecture de la seule fonction visée.

- `gfx.js` : contour `INK`, ombres douces (sprite en cache `SHADOW_SPRITE`), réglages `FX` (effets réduits, secousses). `shade()` renvoie une couleur hex : on peut l'appliquer plusieurs fois.
- `models.js` : toutes les tours. Gatling (`drawGatling`) + `drawModelTower` et `TOWER_HEADS` pour les autres et les 4 hybrides, qui partagent le socle (violet prismatique et gemme pour un hybride). Aussi la Gelée (`drawSlime`) et les mascottes du menu. `drawTower` (render.js) ne fait qu'aiguiller vers `drawGatling` / `drawModelTower`.
- `bestiary.js` : tous les autres ennemis et les boss dans `ENEMY_ART`, barre de vie `drawHpBar`. Outils communs préfixés `bz` (aussi utilisés par la Gelée) : `bzBody` (volume + ombre propre + liseré + contour), `bzEye` (œil qui cligne, suit la direction, `tilt` fâché, `lid` mi-clos, `glow`), `bzMouth`, `bzGloss`, `bzFuzz` (fourrure), `bzStrands`, `bzGlow`, `bzMetal`, `bzBlush`. `bzLite()` = détails allégés si `FX.reduced` ou plus de 30 ennemis (`bzBusy`, mis à jour par `drawEnemy`). `drawEnemy` (render.js) appelle `ENEMY_ART[t](c, {r, time, ph, dx, dy, ang, f, walk, hit, frozen, col, e, u, lw, k})` ; `e.face` garde la dernière direction.
- `scenery.js` : décor animé de la Prairie.
- `worlds.js` : décors des 4 autres mondes, registre `SCENES`, entrée, un château par monde dans `CASTLE_ART` (tremble via `S.castleHitAt`, se fissure selon `S.lives / S.maxLives`).
- `render.js` : fond mis en cache dans `bgCanvas` (`buildBackground`), `THEMES`, `computeLayout()` / `applyLayout()`, effets. Seul le Gardien (`drawHero`) reste dans l'ancien style.
- **Carte en portrait** : tournée d'un quart de tour (`ROT`). La logique reste en coordonnées de carte ; seuls dessin et toucher sont convertis. Ce qui doit rester debout (tours, ennemis, textes) se dessine entre `upright(...)` et `restore()`.
- **Perte du contexte canvas** : `recoverCanvases()` (ui.js) remet `SHADOW_SPRITE = null`, `canvas.width`, `resize`, `buildBackground` et les icônes. Tout nouveau cache de canvas doit y être réinitialisé.

## Pièges connus
- Couleurs en hex à 6 chiffres : `drawRange` leur ajoute un suffixe d'opacité.
- Scope global partagé : deux fonctions de même nom = la dernière gagne (ex. ancien doublon `crown`). Vérifier avec `tools/map.sh -g NOM` avant d'en créer une.
- Performance : beaucoup d'ennemis coûtent cher ; `FX.reduced` est la soupape.

Vérifier : `node tools/sheet.js ennemis|boss|tours|TYPE,TYPE [--etats] [--zoom N] -o SCRATCH/x.png` (une planche légère ; `--etats` = touché, gelé, ralenti, poison, rage, bouclier). Écran réel : `node tools/check.js --shots DOSSIER`.
