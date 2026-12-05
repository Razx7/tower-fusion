# Tower Fusion — notes pour Claude

Tower defense 2D en HTML/CSS/JS pur : pas de bibliothèque, de build, de npm ni de serveur (`index.html` s'ouvre en `file://`). Jeu, commentaires, README et réponses : **français**.

## Fichiers (scripts globaux, sans modules, chargés dans cet ordre)
`errors.js` (affiche les erreurs) · `data.js` 24 Ko (`CONFIG`, `genWave`) · `save.js` (`SAVE`, localStorage) · `audio.js` (`SFX`) · `gfx.js` (`INK`, `FX`, `shade`) · `game.js` 42 Ko (état `S`, logique) · `models.js` 41 Ko (tours) · `bestiary.js` 60 Ko (ennemis, boss) · `scenery.js` · `worlds.js` 48 Ko (décors, châteaux) · `render.js` 29 Ko (canvas) · `ui.js` 46 Ko (HUD, écrans, boucle, `init`). `index.html` = écrans ; `style.css` 36 Ko. `tools/` = scripts de travail ; `.claude/archive/` = ancienne version de ce fichier.

## Lecture du code (règles strictes)
1. **Jamais de lecture intégrale d'un fichier > 12 Ko.** Un hook bloque `Read` sans `limit` (ou > 250 lignes) et `cat/less` sur ces fichiers. Lire en entier seulement un petit fichier, ou si toute la logique d'un fichier doit changer (alors par tranches ≤ 250 lignes, en le disant).
2. Localiser d'abord : `tools/map.sh FICHIER` (fonctions et objets avec n° de ligne, ~15 lignes de sortie), `tools/map.sh -g SYMBOLE` (définitions et usages), Grep avec `-n`.
3. Puis `Read` avec `offset`/`limit` sur la seule plage utile (la fonction + ~10 lignes). Ne pas relire après un `Edit` réussi ; ne pas relire une plage déjà lue.
4. Ne pas explorer « pour comprendre le projet » : ce fichier et les Skills suffisent à savoir où chercher.
5. Sorties terminal courtes (`--short`, `--stat`, `| head`, `| tail`), pas de longs dumps ; ne pas recopier de gros blocs de code dans les réponses ; pas de captures pleine page si une seule zone compte.

## Méthode pour modifier une fonctionnalité
1. Charger la Skill du domaine (ci-dessous) — elle dit quels symboles toucher.
2. `tools/map.sh -g SYMBOLE` → fichiers et lignes. 3. Lire ces plages seulement. 4. `Edit` ciblé.
5. `node tools/check.js` (3 lignes de sortie), `tools/bump-version.sh` si `.js`/`.css` modifié. Bot ou captures seulement si utile (Skill `tf-verifier`).

## Skills du projet (`.claude/skills/`, chargées à la demande)
- `tf-gameplay` : CONFIG, tours, hybrides, ennemis, boss, mondes, vagues, cartes, vague risquée, défi du jour, Gardien, sauvegarde, tutoriel, recettes d'ajout.
- `tf-graphismes` : dessin canvas, modèles, bestiaire, décors, châteaux, portrait (`ROT`/`upright`), FX.
- `tf-interface` : écrans, CSS, HUD, panneau de tour, saisie, boucle robuste.
- `tf-verifier` : tests Playwright, captures, bot d'équilibrage, `?v=`, README, commit.

## Invariants (ne jamais casser)
- Grille adaptative : `COLS`, `ROWS`, `W`, `H`, `PADX`, `PADY` sont variables ; ne jamais coder 10 ou 8 en dur (base `BASE_COLS`×`BASE_ROWS`).
- Scope global partagé : aucun nom de fonction en double, aucun nom natif du navigateur (ex. `reportError`).
- Couleurs en hex à 6 chiffres ; `shade()` renvoie de l'hex.
- Nouvelle clé de sauvegarde → valeur par défaut dans `defaultSave()`.
- Le Gardien est une tour `isHero: true` : jamais vendu ni fusionné. `S.demo` (menu animé) ne rapporte rien.
- `'use strict'`, aucune dépendance, police ou image distante ; aucune clé, aucun service en ligne.
- Après modification de `.js`/`.css` : `tools/bump-version.sh` (même `?v=` partout). README à jour si le contenu ou les commandes changent.
- Pas de pull request sans demande explicite.
