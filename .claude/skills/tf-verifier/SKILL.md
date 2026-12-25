---
name: tf-verifier
description: Tower Fusion — vérifier une modification et la livrer (test Playwright, captures, bot d'équilibrage, numéro ?v= du cache, README, commit). À charger avant de tester, de prendre des captures ou de committer.
---

# Vérifier et livrer

Pas de tests automatisés ni de npm : Chromium et Playwright sont préinstallés. Utiliser les scripts du dépôt au lieu d'en réécrire.

1. `node tools/check.js` — charge le jeu en bureau (1100×760) et mobile portrait (390×800), capte `pageerror` et les erreurs console, lance une partie et joue 20 s. Sortie : 3 lignes. Code de sortie 1 en cas d'erreur.
2. `node tools/check.js --shots DOSSIER` — idem + captures `menu-*.png` / `jeu-*.png` (mettre DOSSIER dans le scratchpad, pas dans le dépôt). Ne regarder que les captures utiles.
3. `node tools/sheet.js ennemis|boss|tours|TYPE,… [--etats] [--zoom N] -o FICHIER` — planche de modèles (une seule image légère, au lieu de scripts jetables).
4. `node tools/bot.js` — équilibrage : un bot achète, place, fusionne (et forme des hybrides) sur chaque monde, en bureau puis en mobile ; une ligne par monde (`mode`, vague atteinte, vies). Lent (~1 min) : seulement si la difficulté, l'économie ou les tours changent.
5. Pour un test sur mesure, `window.TowerFusion` expose `state`, `update(dt)`, `startWave()`, `applyDrop()`, `startRun(i)`, `castSpell()`, `SAVE()` ; `update(1/60)` en boucle fait avancer le jeu. Fermer les écrans : `document.querySelectorAll('.screen').forEach(s => s.hidden = true)`.

## Livrer
- Après toute modification de `.js` ou `.css` : `tools/bump-version.sh` (empreinte du contenu, fichier par fichier ; **indispensable** : `sw.js` garde `nom?v=empreinte` pour toujours, un oubli laisserait l'ancien fichier aux joueurs ; `check.js` le vérifie).
- Mettre `README.md` à jour si le contenu ou les commandes changent.
- Committer sur la branche de travail ; **pas de pull request sans demande explicite**.
- Sorties terminal courtes : `git status --short`, `git diff --stat`, `| tail -n 20`.
