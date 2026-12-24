---
name: tf-graphismes
description: Tower Fusion — dessin sur canvas (gfx.js, models.js, bestiary.js, scenery.js, worlds.js, render.js) : style cartoon, tours, hybrides, ennemis, boss, châteaux, décors des mondes, carte tournée en portrait, effets réduits, couleurs. À charger avant de modifier un visuel du jeu.
---

# Graphismes — où est quoi

Les fichiers de dessin sont gros (voir `tools/index.sh` pour les tailles ; bestiary*.js, worlds.js, mondes*.js, heroart.js) : `tools/map.sh FICHIER` puis lecture de la seule fonction visée.

- `gfx.js` : contour `INK`, ombres douces (sprite en cache `SHADOW_SPRITE`), réglages `FX` (effets réduits, secousses). `shade()` renvoie une couleur hex : on peut l'appliquer plusieurs fois.
- `lumiere.js` : `relief(c, hw, up, dn, paint, o)` éclaire un modèle (liseré, ombre, teinte d'état) et garde son image si `o.key` ; repeints par lots (`lumFlush`, `LUM.budget` par trame). `glow()` (halo en cache, couleur hex) et `flare()` (éclat). Coupé seul si l'appareil rame (`LUM.ok`).
- `socles.js` : bâtiment de chaque tour (`SOCLES` : matériau, rangées, `deco`), dessiné une fois par taille (`SOC_CACHE`).
- `tetes.js` (21 tours de base) et `tetes2.js` (24 hybrides) : `tete('type', (c, p) => …)` en unités de 1/64 de case, plateau en y = 0 ; outils `tk*` (tube, bague, gemme, flamme, arc, canon). Nouvelle tour = une entrée `SOCLES` + une `tete()`.
- `models.js` : `drawModelTower` assemble socle + tête + étoiles ; yeux `toonEyes`, `crown`, Gelée (`drawSlime`), mascottes du menu. `ascension.js` : habillage du niveau 5.
- `effets.js` : `fx*` crée les particules (appelé par la logique : `fxExplosion`, `fxGivre`, `fxToxique`, `fxPoussiere`, `fxMort`, `fxFusion`, `fxMarque`), `draw*` les dessine. Particule `k`, rayon `k` ('laser', 'shuriken', 'filet', 'grele', 'jet', 'arc', 'croc').
- `heroart.js` : 14 héros `HERO_ART.id = (c, o) => …` en unités de 1/64 de case, pieds en y = 21, toujours tournés vers la droite (`hrCadre` retourne) ; outils `hr*` (buste, tête, bras armé, cape, ailes).
- `bestiary2.js` / `bestiary8.js` : `bete('type', (c, p, col, T, st) => …)` en unités de rayon (1 = rayon), outils `bt*`.
- `bestiary.js` : tous les autres ennemis et les boss dans `ENEMY_ART`, barre de vie `drawHpBar`. Outils communs préfixés `bz` (aussi utilisés par la Gelée) : `bzBody` (volume + ombre propre + liseré + contour), `bzEye` (œil qui cligne, suit la direction, `tilt` fâché, `lid` mi-clos, `glow`), `bzMouth`, `bzGloss`, `bzFuzz` (fourrure), `bzStrands`, `bzGlow`, `bzMetal`, `bzBlush`. `bzLite()` = détails allégés si `FX.reduced` ou plus de 30 ennemis (`bzBusy`, mis à jour par `drawEnemy`). `drawEnemy` (render.js) appelle `ENEMY_ART[t](c, {r, time, ph, dx, dy, ang, f, walk, hit, frozen, col, e, u, lw, k})` ; `e.face` garde la dernière direction.
- `scenery.js` : décor animé de la Prairie.
- `worlds.js` : décors des 4 autres mondes, registre `SCENES`, entrée, un château par monde dans `CASTLE_ART` (tremble via `S.castleHitAt`, se fissure selon `S.lives / S.maxLives`).
- `render.js` : fond mis en cache dans `bgCanvas` (`buildBackground`), `THEMES`, `computeLayout()` / `applyLayout()`, états des ennemis (`drawStatus`).
- **Carte en portrait** : tournée d'un quart de tour (`ROT`). La logique reste en coordonnées de carte ; seuls dessin et toucher sont convertis. Ce qui doit rester debout (tours, ennemis, textes) se dessine entre `upright(...)` et `restore()`.
- **Perte du contexte canvas** : `recoverCanvases()` (ui.js) remet `SHADOW_SPRITE = null`, `lumReset()`, `socReset()`, `canvas.width`, `resize`, `buildBackground` et les icônes. Tout nouveau cache de canvas doit y être réinitialisé.

## Pièges connus
- Couleurs en hex à 6 chiffres : `drawRange` leur ajoute un suffixe d'opacité.
- Scope global partagé : deux fonctions de même nom = la dernière gagne (ex. ancien doublon `crown`). Vérifier avec `tools/map.sh -g NOM` avant d'en créer une.
- Performance : beaucoup d'ennemis coûtent cher ; `FX.reduced` est la soupape.

Vérifier : `node tools/sheet.js ennemis|boss|tours|TYPE,TYPE [--etats] [--zoom N] -o SCRATCH/x.png` (une planche légère ; `--etats` = touché, gelé, ralenti, poison, rage, bouclier). Écran réel : `node tools/check.js --shots DOSSIER`.
