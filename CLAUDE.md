# Tower Fusion — notes pour Claude

Tower defense 2D en HTML/CSS/JS pur, sans build, npm ni serveur (`index.html` en `file://`). Jeu, commentaires, README et réponses : **français**.

## Fichiers (scripts globaux sans modules, dans cet ordre)
`errors.js` · `data.js` (`CONFIG`, `genWave`) · `save.js` · `audio.js` · `gfx.js` · `game.js` (état `S`) · `models.js` (tours) · `bestiary.js` (ennemis) · `scenery.js` · `worlds.js` · `render.js` · `ui.js` (`init`) · `index.html` · `style.css`. Tous > 12 Ko sauf errors, save, audio, gfx. `tools/` = scripts de travail.

## Lecture du code
1. Localiser : `tools/map.sh FICHIER` (carte des fonctions), `tools/map.sh -g SYMBOLE [fichier]` (définition puis usages, 30 lignes max), Grep `-n`.
2. Lire seulement la plage utile (`Read` offset/limit). Un hook refuse la lecture intégrale d'un fichier > 12 Ko, plus de 250 lignes ou 15 Ko par lecture (≈ 150 lignes dans les fichiers aux lignes longues), `cat` sur ces fichiers, et ramène Grep à 40 lignes.
3. Ne pas explorer le dépôt pour « comprendre » : ce fichier et les Skills disent où chercher. Ne pas relire après un `Edit` réussi.

## Méthode
Skill du domaine → `map.sh -g` → lire la plage → `Edit` ciblé (réécrire un fichier entier seulement si plus d'un tiers change) → `node tools/check.js` → `tools/bump-version.sh` si `.js`/`.css` modifié.

## Sorties (économie de tokens)
- Pas de narration entre les appels d'outils ni de récapitulatif étape par étape ; un bilan final court.
- Ne pas réafficher de code dans les réponses ; commandes à sortie courte (`--short`, `--stat`, `| tail`).
- Visuels : `node tools/sheet.js …` (une planche en résolution normale), zoom seulement sur ce qui pose problème.

## Skills (`.claude/skills/`)
`tf-gameplay` (données, règles, ajout tour/ennemi/monde/hybride, sauvegarde) · `tf-graphismes` (dessin, modèles, décors, portrait, FX) · `tf-interface` (écrans, CSS, HUD, boucle) · `tf-verifier` (tests, captures, bot, `?v=`, commit).

## Invariants
- Grille adaptative : `COLS`, `ROWS`, `W`, `H`, `PADX`, `PADY` variables ; jamais 10 ou 8 en dur.
- Scope global : aucun nom de fonction en double ni nom natif du navigateur (ex. `reportError`).
- Couleurs hex à 6 chiffres ; `shade()` renvoie de l'hex.
- Nouvelle clé de sauvegarde → défaut dans `defaultSave()`.
- Gardien (`isHero: true`) jamais vendu ni fusionné ; `S.demo` ne rapporte rien.
- `'use strict'`, aucune dépendance ni ressource distante, aucune clé ni service en ligne.
- `.js`/`.css` modifié → `tools/bump-version.sh` ; README à jour si contenu ou commandes changent.
- Pas de pull request sans demande explicite.
