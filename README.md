# Tower Fusion

Jeu de **tower defense 2D** en HTML, CSS et JavaScript, sans aucune bibliothèque externe.
L'idée principale : **glisser une tour sur une tour identique de même niveau les fusionne** en une tour plus forte (jusqu'au niveau 4).

## Jouer

**Lien du jeu : https://razx7.github.io/tower-fusion/**

Ouvre `index.html` dans un navigateur récent. Rien à installer. Souris et tactile, ordinateur comme téléphone
(en portrait, la carte pivote pour occuper tout l'écran). Le jeu se sauvegarde tout seul dans le navigateur.

## Ce qu'il y a dedans

- **13 mondes** : Prairie, Désert, Glacier, Volcan, **Jungle, Plage, Cirque, Marécage, Savane**, **Cité des Nuages, Cimetière, Cavernes de Cristal** (boss `bestiary4.js` : 12 créatures dédiées ; `bosses3.js` : Griffon royal / La Faucheuse / Colosse de cristal ; ces trois cartes ont **deux entrées** d'ennemis : champ `path2` d'un monde = branche qui rejoint le chemin principal, voie 1 des ennemis `e.lane`) et **Le Vide** (mode infini, accessible dès le départ sans avoir fini aucune carte). Chaque monde a son décor animé, son chemin, ses obstacles, son ambiance (feuilles, sable, neige, braises, confettis, lucioles, poussière…), sa musique, son boss et son château.
- **6 tours** : Gatling, Mortier, Glace au départ ; **Foudre** (éclair en chaîne), **Sniper** (portée immense, critiques) et **Venin** (poison) à débloquer avec des gemmes. Chacune évolue jusqu'au niveau 4 par fusion. Chaque tour peut viser la première cible, la plus solide ou la plus proche.
- **11 tours supplémentaires** (à débloquer avec des gemmes, 5 niveaux et Ascension chacune) : **Lance-flammes** (cône de feu), **Totem** (les tours proches tirent plus vite), **Séisme** (frappe et ralentit autour de lui), **Laser** (rayon qui monte en puissance sur la même cible), **Éventail** (shurikens sur plusieurs ennemis), **Gravité** (ramène les ennemis en arrière), **Mine d'or** (or produit uniquement pendant une vague) (produit de l'or), **Filet** (immobilise), **Grêle** (pluie de coups au hasard), **Geyser** (flaque de lave) et **Goudron** (mare qui ralentit). Soit 17 tours au total ; code dans `towers2.js`.
- **4 tours de plus** (`towers3.js`, à débloquer aux gemmes, 5 niveaux) : **Prisme** (rayon qui traverse les ennemis alignés), **Carillon** (onde sonore qui ralentit autour de lui), **Ronces** (buisson épineux au sol), **Chasseur** (vise le plus costaud, retire un % de PV). `soulWrap()` donne à toutes les tours une âme : respiration, rebond au tir, halo et lucioles de leur couleur.
- **5 hybrides de plus** (`hybrids4.js`) : **Symphonie** (Prisme + Carillon), **Rôdeur** (Ronces + Chasseur), **Aurore** (Prisme + Glace), **Tocsin** (Carillon + Mortier), **Mancenillier** (Ronces + Venin), chacune avec son tir et sa tête animée.
- **18 ennemis + 10 boss** : Gelée, Éclaireur, Golem, Chauve-souris (vole en ligne droite), Troll (se régénère), Garde (bouclier), Mitose (se divise), Moucheron, puis un boss par monde avec un pouvoir (invoque, carapace, rage, enflamme tes tours, téléportation). Les 5 nouveaux mondes ont chacun 2 créatures et 1 boss : Singe voltigeur, Perroquet pirate, Roi Gorille ; Crabe cuirassé, Mouette pillarde, Kraken des sables ; Clown farceur, Jongleur bouclier, Monsieur Loyal ; Rainette bondissante, Crapaud des marais, Hydre ; Hyène rieuse, Rhinocéros, Lion d'or.
- **Gemmes** : elles tombent des ennemis, des boss, des étoiles gagnées et du cadeau quotidien.
- **Animations** : les tours respirent, reculent à chaque tir, rebondissent à la pose et à la fusion, tremblent quand elles sont étourdies. Les héros respirent, se fendent à chaque attaque, sautent quand ils lancent leur capacité ou passent un niveau. Les ennemis apparaissent en rebondissant et meurent en gonflant, tournant puis s'évanouissant.
- **Préparation de partie** : cliquer sur un monde ouvre toujours un écran pour choisir la **difficulté** (Normal, Difficile, Cauchemar selon ce qui est débloqué), le **héros** et un **deck de 6 tours maximum** parmi celles possédées ; seules ces tours apparaissent dans la barre d'achat (le tutoriel et le défi du jour gardent toutes les tours). Le deck est mémorisé dans la sauvegarde (`deck`).
- **Grimoire des fusions** (livre ouvert) : index des 24 recettes à gauche (équation en miniatures, « À tenter ! » quand tu possèdes déjà les deux tours), page de la recette à droite : portrait, ingrédients avec leur statut (possédée / à débloquer au Bazar), sélecteur ★1 à ★3 (niveaux 3+3, 4+4, 5+5) avec barres dégâts / cadence / portée et effets spéciaux, page mystère tant que la recette n'est pas découverte. Filtres Toutes / Découvertes / Mystères / À ma portée et filtre par ingrédient ; jauge de progression (+6 gemmes à chaque première fusion).
- **4 créatures universelles** (`bestiary5.js`, placées dans les mondes qui leur correspondent, Le Vide les a toutes) : le **Soigneur** rend 10 % de PV aux ennemis proches toutes les 2 s (anneau vert), le **Capitaine** accélère de 30 % les ennemis autour de lui, la **Furie** accélère jusqu'à ×1,9 à mesure qu'elle perd des PV, le **Mastodonte** est un gros bloc lent (520 PV, armure 8, coûte 3 vies). Réglages : `CONFIG.enemies` (`heals`, `haste`, `enrage`) dans `data.js`, pouvoirs dans `enemyAura()` / la boucle de déplacement de `game.js`. Style vinyle et personnalité animée : moine serein à orbe de soin, capitaine moustachu qui hurle ses ordres, Furie qui fume et tremble avec la rage, Mastodonte somnolent avec un oiseau sur le dos.
- **4 créatures universelles de plus** (`bestiary6.js`) : **Farfadet** (très rapide, jongle avec une pièce), **Apprenti mage** (bulle de protection = bouclier, nerveux quand elle fond), **Chouette sage** (vole, lunettes) et **Champignon** (lent, résistant, spores). Placées dans les mondes qui leur correspondent (Le Vide les a toutes) ; réglages dans `CONFIG.enemies` (`data.js`).
- **4 créatures universelles de plus** (`bestiary7.js`) : **Ninja** (très rapide, écharpe), **Automate** (blindé, cœur qui s'affole), **Dragonnet** (vole, éternue des flammes), **Gelée royale** (couronne, bonbon prisonnier). Placées dans les mondes qui leur correspondent (Le Vide les a toutes) ; réglages dans `CONFIG.enemies`.
- **Main de cartes** : en partie, les tours à poser sont de vraies cartes verticales (illustration, nom, prix en pastille d'or, touche de raccourci). Une jauge d'or monte derrière l'illustration au fil de ton or, la carte brille dès qu'elle est payable et indique l'or manquant sinon ; glisser-déposer inchangé. La barre du bas est compacte : cartes à gauche, **composition de la vague** au centre (un portrait par type d'ennemi avec son effectif réel selon la difficulté, total, alertes ✈ Volants / 🛡 Blindés, boss en rouge ; pendant la vague, effectifs restants par type en direct et jauge globale ; survol = PV, armure, vitesse), sorts et bouton de vague à droite.
- **Bazar royal** (boutique, 4 onglets, cartes illustrées) : 7 améliorations permanentes avec aperçu du niveau suivant, tours (caractéristiques niveau 1 → 4), sorts à l'unité ou en pack ×3, et un **coffre mystère**. En jeu, la barre d'achat colore chaque tour et indique l'or qui manque.
- **Bazar royal** (boutique refaite : auvent de marchand, pastille d'achats possibles sur chaque onglet, « conseil du marchand » qui vise le prochain achat) : 7 améliorations permanentes (jauge de niveaux, actuel → prochain), arsenal de tours avec filtre (toutes / possédées / à débloquer) et progression, sorts à l'unité ou en pack ×3 (−13 %) avec stock, et **coffre mystère** dont la table de butin est affichée (réglable dans `CONFIG.chest`, `data.js`) avec l'historique des derniers tirages. En jeu, la barre d'achat colore chaque tour et indique l'or qui manque.
- **4 sorts** : Météore, Gel total, Pluie d'or, Réparation.
- **Fusion hybride** : deux tours **différentes de même niveau (3, 4 ou 5 étoiles)** glissées l'une sur l'autre donnent une tour spéciale. **Étoiles d'hybride** : tours niveau 3 → hybride **1 étoile**, niveau 4 → **2 étoiles**, niveau 5 → **3 étoiles** (maximum). Deux hybrides identiques montent ensuite d'une étoile. **24 recettes** : les 4 d'origine (Glace + Foudre = **Tempête**, Mortier + Venin = **Peste**, Gatling + Sniper = **Rail**, Venin + Foudre = **Tesla**) et 15 nouvelles : Lance-flammes + Venin = **Napalm**, Lance-flammes + Goudron = **Poix ardente**, Totem + Gatling = **Commandant**, Mine d'or + Sniper = **Chasseur de primes**, Séisme + Mortier = **Cataclysme**, Séisme + Gravité = **Singularité**, Laser + Foudre = **Arc plasma**, Laser + Glace = **Cryo-laser**, Éventail + Venin = **Serpent**, Gravité + Glace = **Zéro absolu**, Filet + Venin = **Veuve noire**, Grêle + Foudre = **Cumulonimbus**, Grêle + Glace = **Blizzard**, Geyser + Mortier = **Volcan**, Goudron + Foudre = **Court-circuit**. Le **Grimoire des fusions** (menu, filtres Toutes / Découvertes / Mystères) garde les recettes découvertes ; chaque première découverte donne des gemmes.
- **Héros** : choisis ton personnage avant de jouer (bouton « Héros » du menu). 14 héros : Chevalier (gratuit), Archère, Mage, Ingénieur, Pyromane (feu), Marin (eau), Glacière (glace), Tempête (foudre), Druide (nature), Golem (terre), Ombre, Lumière, Pirate et Sage du vent. Chacun a sa propre attaque, une capacité active (touche `H`), un passif pour les tours et 5 niveaux d'expérience. Débloque-les avec des gemmes ou en terminant certains mondes. Le héros est gratuit, déplaçable en le glissant, et un seul par partie.
- **Cartes bonus** : toutes les 3 vagues, choisis 1 carte parmi 3 (communes, rares, épiques). **51 cartes adaptées au deck** : les cartes d'une tour (Sniper, Lance-flammes, Laser, Mine d'or, Totem…) ne sont proposées que si cette tour est dans ton deck (jamais sinon) et sont favorisées quand elle est posée ; des cartes d'**hybrides** apparaissent quand une fusion est possible. Deux ou trois cartes d'une même famille déclenchent un **combo**. Une relance par choix (2 gemmes). Les bonus durent jusqu'à la fin de la partie.
- **Choix de chemin** : avant certaines vagues (2, 5, 8…), tu peux lancer une version **risquée** (+50 % d'ennemis, +35 % de vie) pour plus d'or, des gemmes et un score doublé.
- **Défi du jour** : chaque jour, un monde, une graine de cartes et une règle spéciale (sans Gatling, ennemis plus rapides…) identiques pour tout le monde. Première victoire du jour = gemmes ; sans effet sur les étoiles des mondes.
- **Tutoriel jouable** : à la première partie, 4 étapes guident la pose de deux tours et la première fusion. On peut le refaire depuis **Aide**.
- **Ascension (5 étoiles)** : deux tours de base niveau 4 identiques fusionnent en niveau 5 (≈ ×2,3 de dégâts, portée accrue, nouveau design ; chaque tour a un effet propre : Gatling = rafale sur 3 ennemis tous les 8 tirs, Mortier = seconde déflagration, Glace = 18 % de gel, Foudre = chaque ennemi touché est paralysé 0,5 s, Sniper = le tir traverse les ennemis alignés, Venin = le poison se propage à la mort). Les hybrides passent aussi au niveau 5 en fusionnant deux hybrides identiques : Tempête = tonnerre sur tous les ennemis à portée tous les 5 tirs, Peste = le nuage toxique se reforme, Rail = trois rayons en éventail, Tesla toxique = le poison se propage à la mort. Sept succès liés au niveau 5 : Ascension, Ascensionniste (5), Panthéon (25), Maîtres des armes (6 tours de base), Alchimiste ultime (4 hybrides), Armée d'élite (3 en même temps), Ascension express (avant la vague 9) et Ascension cauchemardesque.
- **Vagues et économie durcies** : PV des ennemis ×1,3 dès la vague 1 puis +7 % composés par vague (dès la 4), effectifs ×1,3, boss ×1,5 ; mode infini : croissance exponentielle dès la vague 6, boucliers dès la 11. Économie : 90 or au départ, revente 50 %, bonus de fin de vague 8 + 2 par vague, tours ×1,4 plus chères, Mine d'or toutes les 12 s, gardiens +35 % de dégâts (mode infini : début plus doux, ennemis plus costauds et moins d'essaims, vie en croissance linéaire, −5 % d'ennemis et de PV, 180 or de départ, +10 % d'or par ennemi), **Mine d'or limitée à 16 achats par partie** (de quoi fusionner un seul niveau 5 ; les autres tours : pas de limite), ennemis arrivant en paquets serrés. **Passer la vague** (bouton vert ou touche K, mode infini compris) quand la défense est certaine de la gagner. **Taches au sol (goudron, lave, ronces) limitées à la largeur du chemin** ; **Dégâts / s sur les fiches de tours et d'hybrides** ; **bouton ⚔ dégâts par seconde** : total de la défense, détail par tour au toucher. **Obstacles cassables** : toucher deux fois un arbre ou un rocher le casse (35 or, +15 par obstacle) et libère la case.
- **Difficultés** : la difficulté de base (**Normal**) est **2,7 × plus dure** qu’à l’origine : ennemis ×2,57 PV (boss ×3,09), ×2,16 en nombre (+10 % de difficulté et de monstres), vitesse ×1,25, armure ×1,35 + 2,1, or ×1,1 (le tutoriel et le menu animé gardent la difficulté d'origine). Chaque monde (hors Vide) se rejoue ensuite en **Difficile** puis **Cauchemar**, qui sont toujours des **multiples du Normal** : Difficile = ×1,2 PV, ×1,1 en nombre, vitesse ×1,04, 90 % des vies, or ×1,15, gemmes ×1,6 ; Cauchemar = ×1,5 PV (boss compris), ×1,5 en nombre, vitesse ×1,08, 75 % des vies, or ×1,3, gemmes ×3 (revus à la baisse : l'ancien Cauchemar était injouable). Difficile s'ouvre en finissant le mode Normal du monde, Cauchemar en finissant Difficile ; grosse prime de gemmes à la première victoire. **Durcissement par vague** : en plus des PV du monde, chaque ennemi (hors boss, tutoriel et menu) gagne +1,2 % de vitesse (max +30 %) et +0,25 d'armure (max +7) par vague (`CONFIG.waveScale`). **Réglage** : `CONFIG.difficulty` (base) et `CONFIG.tiers` (multiples) dans `data.js`. Succès « Dur à cuire » et « Cauchemar ».
- **Étoiles** (3 par monde selon les vies restantes), **32 succès** (liste plus bas), cadeau quotidien avec série.
- **Son** (tout est calculé en code Web Audio, aucun fichier audio) :
  - **Instruments modélisés** (`instruments.js`) : cordes pincées (harpe, luth, oud, ukulélé…), lames et cloches (marimba, célesta, steel-drum…), vents et cuivres, violon, chœur, orgue, accordéon, et une trentaine de percussions du monde.
  - **15 compositions** (`partitions.js`) : une par monde, une pour le menu, une pour les boss. Chacune a ses deux thèmes, ses accords, sa mesure (gigue en 6/8, valse en 3/4…) et son orchestre ; plusieurs (Volcan, Glacier, Jungle, boss…) partent du même motif montant do-mi-sol. La musique suit la partie : préparation, combat, vague risquée, boss ; les changements tombent sur la mesure.
  - **75 bruitages** (`bruitages.js`) : un tir par famille de tour, une attaque par héros, une fin par famille d'ennemi, un son par sort, interface en bois et papier. Fusions, gemmes et récompenses jouent les notes de l'accord entendu dans la musique. Les tirs viennent de leur côté de l'écran.
  - **Ambiance de chaque monde** : oiseaux, vent, vagues, bulles de lave, grenouilles… très discrète, réglée avec les effets.
  - **Réglages audio** (menu *Audio* ou pause) : volume général, musique, effets, interrupteurs séparés ; sauvegardés (`SAVE.audio`). Le bouton haut-parleur du HUD coupe/rétablit tout.
  - `node tools/audio-test.js` rend chaque son et chaque musique hors ligne et vérifie crête, sonie (LUFS), saturation et coupures.

## Succès (32, 975 gemmes en tout)

Affichés dans la **Salle des trophées** : médailles à anneau de progression, filtres Tous / En cours / Accomplis. Les héros sont présentés dans la **Galerie des héros** (cartes avec capacité, passif et ruban d'état).

Chaque succès débloqué rapporte des gemmes, à dépenser dans la boutique.

**Combats**

| Succès | Condition | Gemmes |
|---|---|---|
| Chasseur | Vaincre 100 ennemis | 5 |
| Exterminateur | Vaincre 1 000 ennemis | 15 |
| Fléau des monstres | Vaincre 5 000 ennemis | 40 |
| Tueur de boss | Vaincre 3 boss | 15 |
| Habitué | Lancer 10 parties | 5 |

**Fusions et tours**

| Succès | Condition | Gemmes |
|---|---|---|
| Alchimiste | Réaliser 10 fusions | 5 |
| Maître fusionneur | Réaliser 60 fusions | 15 |
| Tour légendaire | Créer une tour niveau 4 | 10 |
| Ascension | Créer une tour 5 étoiles | 25 |
| Ascensionniste | Créer 5 tours niveau 5 | 30 |
| Panthéon | Créer 25 tours niveau 5 | 80 |
| Maîtres des armes | Amener chaque tour de base au niveau 5 | 40 |
| Alchimiste ultime | Amener chaque hybride à 3 étoiles (niveau max) | 40 |
| Armée d'élite | 3 tours niveau 5 en même temps | 35 |
| Ascension express | Créer une tour niveau 5 avant la vague 9 | 40 |
| Ascension cauchemardesque | Créer une tour niveau 5 en mode Cauchemar | 60 |
| Grand alchimiste | Découvrir les 4 premières recettes hybrides | 20 |
| Maître des recettes | Découvrir les 24 recettes hybrides | 60 |
| Fusion précoce | Créer une hybride à 1 étoile (tours niveau 3) | 10 |
| Hybride ascendante | Créer une hybride directement à 3 étoiles (tours niveau 5) | 40 |
| Héros légendaire | Amener un héros au niveau 5 | 15 |
| Recruteur | Débloquer 5 héros | 10 |
| Collectionneur | Débloquer les 14 héros | 50 |
| Polyvalent | Amener 5 héros différents au niveau 5 | 30 |
| Légende vivante | Amener 10 héros différents au niveau 5 | 60 |
| Maître des capacités | Utiliser 100 fois la capacité d'un héros | 15 |

**Mondes et difficulté**

| Succès | Condition | Gemmes |
|---|---|---|
| Première victoire | Gagner un monde | 10 |
| Conquérant | Terminer les 9 mondes | 60 |
| Étoilé | Obtenir 24 étoiles | 30 |
| Survivant du Vide | Atteindre la vague 15 dans le Vide | 25 |
| Dur à cuire | Finir 3 mondes en Difficile | 30 |
| Cauchemar | Finir un monde en Cauchemar | 50 |

## Commandes

- **Construire** : glisse une tour de la boutique sur une case libre (ou touche la tour, puis la case).
- **Fusionner** : glisse une tour sur une autre tour du même type et du même niveau. Les cases dorées montrent les fusions possibles.
- **Déplacer / vendre / changer de cible** : touche une tour. Le panneau affiche ses **DPS** (dégâts par seconde estimés sur une cible : tirs, nombre de cibles et poison/zone compris), sans calcul à faire.
- **Hybride** : glisse une tour de niveau 3 sur une autre tour de niveau 3 d'un type différent (case violette).
- Clavier : `Espace` lance la vague, `1`–`9` et `0` choisissent une tour, `H` la capacité du héros, `F` change la vitesse (×1 à ×5), `P` pause, `Échap` annule. La partie continue quand l’onglet est en arrière-plan (plus de pause automatique).
- Bouton **Auto** : enchaîne les vagues tout seul.
- Le plateau s'adapte à l'écran (cases d'herbe en plus sur les écrans larges) ; bouton **⛶** pour le plein écran.
- **Effets réduits** et **Secousses** (menu / pause) pour les téléphones lents.
- **Fluidité automatique** : si le jeu passe sous ~33 images par seconde, il allège par paliers (finesse du dessin, éclairage, puis effets réduits).

## Modifier le jeu

- `data.js` : tours, ennemis, mondes (chemin, obstacles, vagues), sorts, améliorations, succès, et la formule qui génère les vagues.
- `game.js` : logique (vagues, tirs, boss, fusion, sorts, fin de partie).
- `hybrids4.js` : 5 hybrides de plus ; `towers3.js` : 4 tours de plus (données, tirs) ; `towers2.js` : les 11 tours supplémentaires (données, tirs, zones) ; `hybrids2.js` : les 15 nouvelles hybrides et les niveaux 3 des hybrides.
- `heroes.js` : les 14 héros (données, effets) ; `heroart.js` : leurs dessins (équipement selon le niveau 1 à 5).
- `render.js` : dessin de la partie sur un `<canvas>` (carte, effets, projectiles, héros).
- `gfx.js` : outils du style cartoon ; `lumiere.js` : éclairage commun et images en cache ; `socles.js` : le bâtiment de chaque tour ; `tetes.js` / `tetes2.js` : les personnages des 21 tours de base et des 24 hybrides ; `models.js` : assemblage d'une tour, Gelée, mascottes ; `effets.js` : projectiles, explosions, éclairs, zones, particules.
- `bestiary.js` à `bestiary8.js`, `bosses3.js` : ennemis et boss.
- `ascension.js` : design du niveau 5 (Ascension) : runes, ailes, halo rayonnant et cortège propre à chaque tour.
- **Contrôle des ennemis** (`CONFIG.control`) : un gel/étourdissement ne se prolonge pas pendant qu'il dure et l'ennemi y résiste ensuite `freezeCd` (3 s) ; le ralentissement est plafonné à `slowCap` (65 %, avant résistance). Les boss restent à 40 % de durée de gel.
- **Équilibrage** : `CONFIG.tune` (×dégâts/poison par tour et par niveau, issu d'un banc d'essai dps/coût visant ~0,3 / 0,4 / 0,55 / 0,9 / 2,0 dps par pièce d'or aux niveaux 1 à 5 ; hybrides ~0,5 / 0,85 / 2,0 aux niveaux 3 à 5), `CONFIG.heroTune` (×dégâts et capacité par gardien) et `CONFIG.hybridBoost` (+15 % hybrides), tous dans `data.js`. Les tours de soutien (Totem, Mine d'or, Prime, Commandant) ne sont pas réglées sur le dps.
- **Actualités** : bouton « Actualités » du menu (pastille rouge avec le nombre d'entrées non lues). Les mises à jour sont des entrées de `NEWS` en tête de `data.js` (id, date, tag, titre, liste) ; il suffit d'en ajouter une pour l'annoncer. La dernière entrée lue est mémorisée dans la sauvegarde (`newsSeen`).
- **Faune par monde** (chaque monde a ses créatures dédiées, plus quelques ennemis communs) : Prairie = Lapin enragé, Sanglier fonceur, Abeille guerrière · Désert = Scorpion, Cactus, Momie · Glacier = Pingouin, Loup des neiges, Bonhomme de neige · Volcan = Salamandre, Diablotin, Golem de magma · Jungle = Singe, Serpent, Perroquet · Plage = Mouette, Crabe, Tortue · Cirque = Clown, Jongleur, Ballon fou · Marécage = Rainette, Crapaud, Feu follet · Savane = Hyène, Rhinocéros, Vautour · Le Vide = Golem de cristal, Spectre, Œil du Vide. Réglage : `roster` de chaque monde dans `data.js`.
- `decors.js` : sols, chemins et entrées des 13 mondes ; `obstacles.js` : les 52 grands décors ; `chateaux.js` : un château par monde ; `mondes.js` et `ambiance.js` : animations (neige, braises, lucioles…) ; `bestiary2.js` : créatures des 5 nouveaux mondes ; `bestiary3.js` : créatures dessinées en style « vinyle » (contour teinté, cel-shading, reflet laqué), 2 à 3 par monde.
- `ui.js` : interface, écrans, saisie souris et tactile.
- `save.js` : sauvegarde (`localStorage`), succès, cadeau quotidien, coffre.
- `instruments.js`, `partitions.js`, `bruitages.js`, `audio.js` : instruments, morceaux, bruitages et moteur sonore (Web Audio).
- `errors.js` : affiche à l'écran les erreurs éventuelles (avec un bouton « Recharger ») au lieu de laisser le jeu figé.
- `index.html`, `style.css`, `refonte.css`, `royaume.css` : la page et le style (`royaume.css`, chargée en dernier, porte le thème).
- `icones.js` : icônes SVG de l'interface, logo, coffre et matières (bois, parchemin, velours, cadre) peintes au démarrage.

Le jeu n'utilise ni clé, ni mot de passe, ni service en ligne.

### Outils de travail (`tools/`, nécessitent Node et Playwright)

- `node tools/check.js [--shots DOSSIER]` : charge le jeu (bureau et mobile), joue 20 s, signale les erreurs, captures en option.
- `index.html?test` : mode test, tous les mondes sont débloqués (sauvegarde intacte).
- `node tools/bot.js` : un bot joue chaque monde pour juger la difficulté.
- `node tools/sheet.js ennemis|boss|tours|TYPE,TYPE [--etats] [--zoom N] [-o fichier.png]` : planche des modèles pour vérifier un dessin (sans `-o`, image dans le dossier temporaire du système ; type inconnu = erreur).
- `tools/map.sh [fichier.js]` : liste les fonctions et objets avec leur numéro de ligne ; `tools/map.sh -g MOT [fichier.js]` : où un symbole est défini puis utilisé (30 lignes max).
- `tools/bump-version.sh` : met à jour l'empreinte `?v=` des fichiers modifiés dans `index.html` (à faire après chaque modification de `.js`/`.css`, sinon les joueurs gardent l'ancien fichier).
- `sw.js` : garde le jeu dans le navigateur (site publié seulement, rien en `file://`) : visites suivantes rapides, jeu hors ligne.

Le dossier `.claude/` contient la configuration pour Claude Code : des « Skills » par domaine (gameplay, graphismes, interface, vérification) chargées seulement quand elles servent, un garde-fou qui empêche de charger un gros fichier en entier ou une recherche trop longue, et des réglages qui masquent pour ce projet les Skills, plugins et connecteurs sans rapport avec le jeu.

## Publier sur GitHub Pages (facultatif)

1. Sur GitHub, ouvre le dépôt `tower-fusion`, puis **Settings → Pages**.
2. Choisis **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.
3. Après une minute, l'adresse du jeu s'affiche en haut de cette page.

## Interface (thème « Royaume »)
Trois feuilles, dans cet ordre : `style.css` (structure de chaque écran), `refonte.css` (main de cartes, Bazar, Grimoire, bandeau de vague), `royaume.css` (thème : boutons, cadres, rubans, HUD, menu, matières ; c'est elle qui a le dernier mot). Les textures ne sont pas des fichiers : `poserMatieres()` (`icones.js`) les peint en une dizaine de millisecondes et les donne au CSS (`--tx-bois`, `--tx-parchemin`, `--tx-velours`, `--tx-cadre`). Pour mettre une icône : `data-ico="nom"` dans `index.html`, `ico('nom')` ou `btnText(bouton, 'nom', texte)` en JavaScript.

## Ambiance des mondes
`ambiance.js` enveloppe les scènes existantes (`SCENES`) : détails de sol (fond en cache), étalonnage des couleurs et animations de vie (papillons, aurores, lucioles, étoiles filantes…) propres à chaque monde. Les animations sont coupées avec « Effets réduits ». Pour ajuster un monde, modifier `AMBI_GROUND` / `AMBI_GRADE` / `AMBI_HIGH`.
