---
name: tf-interface
description: Tower Fusion — interface HTML/CSS et ui.js (écrans, HUD, boutique, panneau d'une tour, boutons, variables CSS, saisie souris/tactile, boucle principale, affichage des erreurs). À charger avant de modifier un écran, le style ou les contrôles.
---

# Interface — où est quoi

- `index.html` : structure et écrans (`.screen`) ; `style.css` (structure) puis `refonte.css` (cartes, Bazar, Grimoire, bandeau de vague) puis `royaume.css` (thème, **a le dernier mot** : y faire les retouches de look) : chercher le sélecteur avec `grep -n` avant de lire.
- `icones.js` : `ico(nom)` (table `IC`, viewBox 32, contour d'encre), `data-ico="nom"` dans le HTML (posée à l'init), `btnText(el, nom, texte)` pour un bouton dont le texte change (jamais `textContent`, qui efface l'icône), `logoSvg()`, `coffreSvg()`, `poserMatieres()` → `--tx-bois`, `--tx-parchemin`, `--tx-velours`, `--tx-cadre`, `--ic-*`.
- Matières : bois = barres et en-têtes, velours = fond des panneaux, parchemin = ce qui se lit (texte `--encre-p`), cadre = `border-image`. Pas d'emoji ni de symbole texte comme icône. En-tête `.sheet-head` collant.
- **Langage visuel** (même style cartoon que le jeu) : variables `--ink` (contour), `--bevel` (reflet), `--lift` (ombre dure sous les boutons), `--well` (fonds creusés), `--stroke-text` (titres cerclés d'encre). Boutons : bleu par défaut, `.big` doré, `.play` / `.good` vert, `.danger` rouge, `.ghost`.
- `ui.js` (le plus gros fichier) : HUD, écrans, boutique, saisie souris/tactile, boucle principale, `init()`. Le panneau d'une tour se remplit avec `infoTitle` (étoiles de niveau), `infoChips` (pastilles de stats) et `infoIcon` (portrait). `requestWave()` ouvre le choix de vague risquée. `tickTuto()` pilote le tutoriel (`#coach`).
- **Robustesse** : `errors.js` est chargé en premier et affiche les erreurs à l'écran (`showError`). La boucle `frame()` relance `requestAnimationFrame` avant tout et attrape les erreurs, pour qu'une erreur ne fige jamais le jeu. Ne jamais nommer une fonction globale comme une fonction native du navigateur (ex. `reportError`).
- API de test : `window.TowerFusion` (fin de ui.js) expose `CONFIG`, `state`, `update(dt)`, `startWave()`, `applyDrop()`, `startRun(i)`, `castSpell()`, `SAVE()`.

Vérifier : `node tools/check.js --shots DOSSIER` puis regarder les captures bureau et mobile.

## Son
- `instruments.js` (`INSTR.son(nom, midi)`, fiches `FICHES`, percussions `PERCU`) → `partitions.js` (`PARTITIONS`, format expliqué en tête, `mix` = correction en dB par couche) → `bruitages.js` (`BRUITS(k)`, `BRUITS_NIVEAU`, `MORTS`, `SON_HEROS`, `AMBIANCES`) → `audio.js` (moteur, séquenceur, `SFX`).
- `SFX.play(nom, x, y)` : x, y en cases (facultatif) placent le son à gauche ou à droite. Ambiances de musique : calm, menu, build, battle, risque, boss (boss = morceau à part).
- Les tirs et les morts d'ennemis sont volontairement très bas (demande de l'utilisateur : −60 %) : ne pas les remonter.
- Tout son ou morceau modifié : `node tools/audio-test.js` (`--musique-seule`, `--bruitages-seuls`).
