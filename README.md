# Tower Fusion

Jeu de **tower defense 2D** en HTML, CSS et JavaScript, sans aucune bibliothèque externe.
L'idée principale : **glisser une tour sur une tour identique de même niveau les fusionne** en une tour plus forte (jusqu'au niveau 4).

## Jouer

Ouvre `index.html` dans un navigateur récent. Rien à installer. Souris et tactile, ordinateur comme téléphone
(en portrait, la carte pivote pour occuper tout l'écran). Le jeu se sauvegarde tout seul dans le navigateur.

## Ce qu'il y a dedans

- **5 mondes** : Prairie, Désert, Glacier, Volcan, et **Le Vide** (mode infini). Chaque monde a son décor, son chemin, ses obstacles, son ambiance (feuilles, sable, neige, braises, étincelles), sa musique et son **boss**.
- **6 tours** : Gatling, Mortier, Glace au départ ; **Foudre** (éclair en chaîne), **Sniper** (portée immense, critiques) et **Venin** (poison) à débloquer avec des gemmes. Chacune évolue jusqu'au niveau 4 par fusion. Chaque tour peut viser la première cible, la plus solide ou la plus proche.
- **8 ennemis + 5 boss** : Gelée, Éclaireur, Golem, Chauve-souris (vole en ligne droite), Troll (se régénère), Garde (bouclier), Mitose (se divise), Moucheron, puis un boss par monde avec un pouvoir (invoque, carapace, rage, enflamme tes tours, téléportation).
- **Gemmes** : elles tombent des ennemis, des boss, des étoiles gagnées et du cadeau quotidien.
- **Boutique** : 7 améliorations permanentes (or, vies, dégâts, portée, pillage, revente, gemmes), nouvelles tours, sorts, et un **coffre mystère**.
- **4 sorts** : Météore, Gel total, Pluie d'or, Réparation.
- **Étoiles** (3 par monde selon les vies restantes), **12 succès**, cadeau quotidien avec série.
- Bruitages et petite musique générés en code (bouton ♪ pour couper).

## Commandes

- **Construire** : glisse une tour de la boutique sur une case libre (ou touche la tour, puis la case).
- **Fusionner** : glisse une tour sur une autre tour du même type et du même niveau. Les cases dorées montrent les fusions possibles.
- **Déplacer / vendre / changer de cible** : touche une tour.
- Clavier : `Espace` lance la vague, `1`–`6` choisissent une tour, `F` change la vitesse (×1, ×2, ×3), `P` pause, `Échap` annule.
- Bouton **Auto** : enchaîne les vagues tout seul.

## Modifier le jeu

- `data.js` : tours, ennemis, mondes (chemin, obstacles, vagues), sorts, améliorations, succès, et la formule qui génère les vagues.
- `game.js` : logique (vagues, tirs, boss, fusion, sorts, fin de partie).
- `render.js` : tous les dessins (décors, tours, ennemis, effets) sur un `<canvas>`.
- `ui.js` : interface, écrans, saisie souris et tactile.
- `save.js` : sauvegarde (`localStorage`), succès, cadeau quotidien, coffre.
- `audio.js` : sons et musique (Web Audio).
- `index.html`, `style.css` : la page et le style.

Le jeu n'utilise ni clé, ni mot de passe, ni service en ligne.

## Publier sur GitHub Pages (facultatif)

1. Sur GitHub, ouvre le dépôt `tower-fusion`, puis **Settings → Pages**.
2. Choisis **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.
3. Après une minute, l'adresse du jeu s'affiche en haut de cette page.
