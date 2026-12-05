# Tower Fusion

Petit jeu de **tower defense 2D** en HTML, CSS et JavaScript, sans aucune bibliothèque externe.
L'idée principale : **glisser une tour sur une tour identique de même niveau les fusionne** en une tour plus forte (jusqu'au niveau 3).

## Jouer

Ouvre simplement `index.html` dans un navigateur récent (Chrome, Firefox, Edge, Safari).
Rien à installer. Le jeu marche à la souris et au doigt, sur ordinateur comme sur téléphone.
Sur un téléphone tenu droit, la carte pivote automatiquement pour occuper tout l'écran.
Au doigt, la tour que tu glisses flotte un peu au-dessus de ton doigt pour que tu voies où tu la poses.

Pour y jouer sur téléphone, le plus simple est de publier le dépôt avec **GitHub Pages**
(voir plus bas), puis d'ouvrir l'adresse donnée par GitHub.

## Règles

- Des ennemis suivent le chemin de la grotte jusqu'au château. Chaque ennemi qui arrive au château te coûte des vies.
- **Construire** : glisse une tour de la boutique (en bas) sur une case d'herbe libre.
  Tu peux aussi toucher une tour de la boutique, puis toucher une case.
- **Fusionner** : glisse une tour sur une autre tour **du même type et du même niveau**.
  Elles deviennent une seule tour du niveau suivant (niveau 3 maximum). Les tours fusionnables s'entourent d'or pendant le glisser.
  Lâcher une tour neuve de la boutique sur une tour de niveau 1 identique la fusionne directement.
- **Déplacer** : glisse une tour sur une case libre.
- **Vendre** : touche une tour, puis « Vendre » (tu récupères 60 % de l'or dépensé).
- Lance chaque vague avec le bouton jaune. 10 vagues, un **boss** à la dernière.
- Boutons en haut : vitesse ×1 / ×2 et pause.

### Tours

| Tour | Prix | Rôle |
|---|---|---|
| Rapide | 50 | Tirs très rapides sur une cible. Faible contre l'armure. |
| Explosive | 70 | Obus qui touchent tous les ennemis dans une zone. |
| Ralentissante | 60 | Ralentit les ennemis touchés (en zone au niveau 3). |

### Ennemis

| Ennemi | Particularité |
|---|---|
| Normal | Équilibré. |
| Rapide | Peu de vie, très rapide. |
| Résistant | Lent, beaucoup de vie et une armure qui réduit chaque coup. |
| Boss | Énorme, blindé, résiste au ralentissement. Coûte 15 vies s'il passe. |

### Score

Points par ennemi vaincu, plus un bonus par vague terminée, plus un bonus par vie restante en cas de victoire.
Le **meilleur score** est enregistré dans le navigateur (`localStorage`) : il reste d'une partie à l'autre sur le même appareil et le même navigateur.

## Modifier le jeu

Tous les réglages sont **au début de `game.js`**, dans l'objet `CONFIG` :

- `startGold`, `startLives`, `sellRefund` : or et vies de départ, part remboursée à la vente ;
- `towers` : prix, dégâts, cadence (secondes entre deux tirs), portée (en cases), zone et ralentissement, pour chacun des 3 niveaux ;
- `enemies` : vie, vitesse, armure, or et points gagnés, vies perdues s'il passe ;
- `hpGrowthPerWave` : hausse de la vie des ennemis à chaque vague ;
- `waves` : la composition des 10 vagues ;
- `path` : les cases par lesquelles passe le chemin.

## Fichiers

- `index.html` : la page et l'interface ;
- `style.css` : la mise en forme (adaptée au téléphone) ;
- `game.js` : les réglages, la logique et tous les dessins (faits en code, sur un `<canvas>`) ;
- `README.md` : ce fichier.

Le jeu n'utilise ni clé, ni mot de passe, ni service en ligne.

## Publier sur GitHub Pages (facultatif)

1. Sur GitHub, ouvre le dépôt `tower-fusion`, puis **Settings → Pages**.
2. Dans « Build and deployment », choisis **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.
3. Après une minute, l'adresse du jeu s'affiche en haut de cette page.
