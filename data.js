'use strict';

/* =====================================================================
   DONNÉES DU JEU — tours, ennemis, mondes, sorts, améliorations, succès.
   Distances en cases. Cadence = secondes entre deux tirs.
   ===================================================================== */
// La carte de base fait 10×8 cases ; sur un écran plus large (ou plus haut) la grille s'agrandit
// avec des cases d'herbe constructibles autour, et le chemin est prolongé jusqu'au bord (voir applyLayout).
const TILE = 64, BASE_COLS = 10, BASE_ROWS = 8;
let COLS = BASE_COLS, ROWS = BASE_ROWS, W = COLS * TILE, H = ROWS * TILE, PADX = 0, PADY = 0;

const CONFIG = {
  // Réglage fin de la puissance par niveau (×dégâts et ×poison/zone) : issu du banc d'essai dps/coût, cible
  // ~0,3 / 0,4 / 0,55 / 0,9 / 2,0 dps par pièce d'or investie aux niveaux 1 à 5 (hybrides : 0,5 / 0,85 / 2,0 aux niveaux 3 à 5).
  tune: {
    rapide: [2.13, 1.6, 1.38, 1, 1],
    explosive: [1, 1, 1, 1, 0.83],
    foudre: [1.67, 1.43, 1.56, 1.26, 0.85],
    sniper: [0.78, 0.85, 0.75, 0.84, 1],
    poison: [1.51, 1.46, 1.58, 1.95, 3.2],
    seisme: [1.52, 1.26, 1, 0.81, 0.87],
    laser: [1, 1, 1, 1.24, 1],
    eventail: [1.4, 1, 1, 1, 1],
    gravite: [1.98, 1.32, 1, 1, 1.34],
    filet: [2.2, 1.7, 1.47, 1.91, 0.6],
    grele: [1.55, 1.28, 1, 1, 1],
    goudron: [1.62, 1, 1, 1, 0.8],
    tempete: [1, 1, 1.54, 1.33, 1.49],
    peste: [1, 1, 1.75, 2.06, 1.95],
    tesla: [1, 1, 1.68, 2.03, 2.2],
    napalm: [1, 1, 1, 1, 0.85],
    cataclysme: [1, 1, 1, 0.62, 0.86],
    singularite: [1, 1, 1.52, 1, 1.32],
    arcplasma: [1, 1, 1.74, 1.65, 1.36],
    cryolaser: [1, 1, 1, 1.3, 1.74],
    serpent: [1, 1, 1.48, 1.21, 1.38],
    zero: [1, 1, 1.49, 1.42, 1.57],
    veuve: [1, 1, 2.08, 1.45, 0.87],
    cumulo: [1, 1, 2.2, 1.53, 1.34],
    blizzard: [1, 1, 2.15, 1.54, 1.51],
  },
  // Puissance des gardiens (×dégâts et ×capacité) : le gratuit est un peu en dessous, les payants et ceux au rôle utilitaire sont relevés
  heroTune: { knight: 0.9, archer: 1.02, mage: 1.05, engineer: 1.07, pyro: 1.06, hydro: 1.11, cryo: 1.36, storm: 1.24, druid: 1.33, golem: 0.99, ninja: 0.94, paladin: 1.07, pirate: 1.02, wind: 1.13 },
  // Contrôle : un gel dure au plus sa durée puis l'ennemi résiste freezeCd s ; ralentissement maximal (avant résistance)
  control: { freezeCd: 3, slowCap: 0.65 },
  hybridBoost: 1.15,   // bonus de dégâts de toutes les tours hybrides
  mineMaxBuys: 16,   // Mine d'or : nombre d'achats par partie (16 = juste de quoi fusionner UN niveau 5 : 2^4)
  startGold: 90,
  startLives: 20,
  sellRefund: 0.5,
  maxLevel: 5,        // tours de base : 5 étoiles (hybrides : 4, voir HYBRID_LEVEL)
  hybridLevel: 4,
  waveBonusGold: 8,
  waveBonusGoldPerWave: 2,
  scorePerWave: 100,
  scorePerLifeAtVictory: 50,
  // Niveaux de difficulté d'un monde : Difficile s'ouvre en finissant le mode Normal, Cauchemar en finissant Difficile.
  // hp : vie des ennemis (boss compris) · count : nombre d'ennemis · speed : vitesse · lives : vies · gold : or par ennemi · gems : gemmes gagnées
  // Difficulté de base (mode Normal) : 2,45 × plus dur qu'à l'origine (3,5 × − 30 %). Pour régler le jeu, changer ces valeurs :
  // Difficile et Cauchemar suivent automatiquement (ils sont des multiples de cette base).
  // Durcissement par vague (en plus des PV du monde) : +vitesse et +armure à chaque vague, plafonnés
  waveScale: { speed: 0.012, speedMax: 0.3, armor: 0.25, armorMax: 7 },
  difficulty: { hp: 2.57, bossHp: 3.09, count: 2.16, speed: 1.25, armorMul: 1.35, armorAdd: 2.1, gold: 0.85 },
  tiers: [
    // Chaque palier est un MULTIPLE de la difficulté de base (CONFIG.difficulty, appliquée après la définition de CONFIG) :
    // hp / bossHp = PV ; count = nombre d'ennemis par vague ; speed = vitesse ; armorMul = × armure ; armorAdd = armure en plus (× hp du palier) ;
    // gold = or gagné ; lives = vies ; gems = gemmes de fin de partie (pas multiplié par la base)
    { id: 0, name: 'Normal',    color: '#6fe08a', hp: 1,    bossHp: 1,    count: 1,    speed: 1,    armorMul: 1, armorAdd: 1,    lives: 1,   gold: 1,   gems: 1 },
    { id: 1, name: 'Difficile', color: '#ff9a3a', hp: 1.2,  bossHp: 1.2,  count: 1.1,  speed: 1.04, armorMul: 1, armorAdd: 1.2, lives: 0.9,  gold: 1.15, gems: 1.6 },
    { id: 2, name: 'Cauchemar', color: '#ff4a6a', hp: 1.5,  bossHp: 1.5,  count: 1.5,  speed: 1.08, armorMul: 1, armorAdd: 1.5, lives: 0.75, gold: 1.3,  gems: 3 },
  ],

  towers: {
    rapide: {
      name: 'Gatling', cost: 50, color: '#3fa7ff', unlock: 0,
      description: 'Tire très vite sur une cible.',
      levels: [
        { damage: 5,  rate: 0.30, range: 2.4 },
        { damage: 11, rate: 0.25, range: 2.7 },
        { damage: 24, rate: 0.20, range: 3.0 },
        { damage: 52, rate: 0.14, range: 3.3 },
        { damage: 120, rate: 0.10, range: 3.7, salvo: 8 },
      ],
    },
    explosive: {
      name: 'Mortier', cost: 70, color: '#ff7a2f', unlock: 0,
      description: 'Obus qui touchent tous les ennemis proches.',
      levels: [
        { damage: 28,  rate: 1.4,  range: 2.6, splash: 0.9 },
        { damage: 70,  rate: 1.25, range: 2.9, splash: 1.1 },
        { damage: 160, rate: 1.1,  range: 3.2, splash: 1.35 },
        { damage: 360, rate: 0.95, range: 3.5, splash: 1.65 },
        { damage: 820, rate: 0.85, range: 3.8, splash: 2.0, aftershock: 0.5 },
      ],
    },
    ralentissante: {
      name: 'Glace', cost: 60, color: '#6fe3d8', unlock: 0,
      description: 'Ralentit les ennemis touchés.',
      levels: [
        { damage: 3,  rate: 0.9, range: 2.3, slow: 0.35, slowTime: 1.5 },
        { damage: 8,  rate: 0.8, range: 2.6, slow: 0.50, slowTime: 2.0 },
        { damage: 18, rate: 0.7, range: 2.9, slow: 0.65, slowTime: 2.5, slowSplash: 0.9 },
        { damage: 40, rate: 0.6, range: 3.2, slow: 0.78, slowTime: 3.0, slowSplash: 1.3 },
        { damage: 95, rate: 0.5, range: 3.6, slow: 0.88, slowTime: 3.5, slowSplash: 1.8, freezeChance: 0.18 },
      ],
    },
    foudre: {
      name: 'Foudre', cost: 90, color: '#b58cff', unlock: 30,
      description: 'Éclair qui saute d\'un ennemi à l\'autre.',
      levels: [
        { damage: 16,  rate: 0.9, range: 2.5, chain: 3, chainRange: 1.4 },
        { damage: 36,  rate: 0.8, range: 2.8, chain: 4, chainRange: 1.5 },
        { damage: 80,  rate: 0.7, range: 3.1, chain: 5, chainRange: 1.6 },
        { damage: 170, rate: 0.6, range: 3.4, chain: 8, chainRange: 1.8 },
        { damage: 400, rate: 0.5, range: 3.8, chain: 12, chainRange: 2.1, stunTime: 0.5 },
      ],
    },
    sniper: {
      name: 'Sniper', cost: 100, color: '#ffd24a', unlock: 50,
      description: 'Portée immense, perce l\'armure, coups critiques.',
      levels: [
        { damage: 70,  rate: 2.2, range: 4.6, crit: 0.10 },
        { damage: 160, rate: 2.0, range: 5.2, crit: 0.15 },
        { damage: 360, rate: 1.8, range: 5.9, crit: 0.22 },
        { damage: 820, rate: 1.5, range: 7.0, crit: 0.32 },
        { damage: 1900, rate: 1.3, range: 8.0, crit: 0.45, pierceLine: 0.6 },
      ],
    },
    poison: {
      name: 'Venin', cost: 80, color: '#7fe05a', unlock: 30,
      description: 'Poison qui ronge la vie, même à travers l\'armure.',
      levels: [
        { damage: 4, dps: 7,  rate: 1.0, range: 2.4, dotTime: 3.0 },
        { damage: 8, dps: 16, rate: 0.9, range: 2.6, dotTime: 3.5, splash: 0.7 },
        { damage: 14, dps: 34, rate: 0.8, range: 2.9, dotTime: 4.0, splash: 0.95 },
        { damage: 28, dps: 72, rate: 0.7, range: 3.2, dotTime: 5.0, splash: 1.3 },
        { damage: 60, dps: 170, rate: 0.6, range: 3.5, dotTime: 6.0, splash: 1.7, spread: 1.6 },
      ],
    },
  },

  // Tours hybrides : deux tours DIFFÉRENTES de niveau 3 (a + b) se fusionnent en une tour spéciale.
  // Niveau 4 (stats) ; deux hybrides identiques fusionnent en niveau 5 (stats5). Puissance équivalente à un niveau 4+. shoot : comportement de tir géré dans game.js.
  hybrids: {
    tempete: {
      name: 'Tempête', a: 'ralentissante', b: 'foudre', color: '#7fd0ff', shoot: 'storm',
      description: 'Éclairs en chaîne qui figent chaque ennemi touché.',
      stats: { damage: 120, rate: 0.7, range: 3.5, chain: 6, chainRange: 1.7, freeze: 1.0 },
      stats5: { damage: 280, rate: 0.55, range: 4.0, chain: 9, chainRange: 2.0, freeze: 1.5, thunder: 5 },   // niveau 5 : tous les 5 tirs, la foudre frappe tous les ennemis à portée
    },
    peste: {
      name: 'Peste', a: 'explosive', b: 'poison', color: '#9be05a', shoot: 'plague',
      description: 'Obus qui explosent en nuage toxique : zone + poison puissant.',
      stats: { damage: 190, rate: 1.1, range: 3.5, splash: 1.5, dps: 60, dotTime: 5 },
      stats5: { damage: 440, rate: 0.9, range: 3.9, splash: 1.9, dps: 140, dotTime: 6, cloud: 0.6 },   // niveau 5 : le nuage toxique se reforme
    },
    rail: {
      name: 'Rail', a: 'rapide', b: 'sniper', color: '#ff8a5a', shoot: 'rail',
      description: 'Rayon perforant qui traverse tous les ennemis alignés.',
      stats: { damage: 480, rate: 1.3, range: 6.2, width: 0.32, crit: 0.2 },
      stats5: { damage: 1100, rate: 1.1, range: 7.0, width: 0.4, crit: 0.3, extraRays: 2 },   // niveau 5 : trois rayons en éventail
    },
    tesla: {
      name: 'Tesla toxique', a: 'foudre', b: 'poison', color: '#c8ff7a', shoot: 'tesla',
      description: 'Chaîne de 7 éclairs qui empoisonnent chaque cible.',
      stats: { damage: 85, rate: 0.6, range: 3.5, chain: 7, chainRange: 1.8, dps: 45, dotTime: 4 },
      stats5: { damage: 200, rate: 0.5, range: 4.0, chain: 11, chainRange: 2.1, dps: 110, dotTime: 6, spread: 1.6 },   // niveau 5 : le poison se propage à la mort
    },
  },

  // cost = « poids » dans le budget d'une vague
  enemies: {
    normal:    { name: 'Gelée',        hp: 45,  speed: 1.3, armor: 0, gold: 4,  score: 10, livesCost: 1, radius: 0.27, slowResist: 0,   gem: 0.02, cost: 1 },
    rapide:    { name: 'Éclaireur',    hp: 30,  speed: 2.3, armor: 0, gold: 4,  score: 15, livesCost: 1, radius: 0.22, slowResist: 0,   gem: 0.02, cost: 1.2 },
    resistant: { name: 'Golem',        hp: 140, speed: 0.85, armor: 5, gold: 9, score: 25, livesCost: 2, radius: 0.32, slowResist: 0.2, gem: 0.05, cost: 3 },
    volant:    { name: 'Chauve-souris', hp: 55, speed: 1.6, armor: 0, gold: 6,  score: 20, livesCost: 1, radius: 0.24, slowResist: 0,   gem: 0.04, cost: 2, flying: true },
    regen:     { name: 'Troll',        hp: 120, speed: 1.0, armor: 2, gold: 8,  score: 30, livesCost: 2, radius: 0.31, slowResist: 0.1, gem: 0.05, cost: 3, regen: 0.04 },
    bouclier:  { name: 'Garde',        hp: 70,  speed: 1.1, armor: 1, gold: 9,  score: 35, livesCost: 2, radius: 0.3,  slowResist: 0.1, gem: 0.06, cost: 4, shield: 0.9 },
    diviseur:  { name: 'Mitose',       hp: 90,  speed: 1.1, armor: 0, gold: 7,  score: 30, livesCost: 2, radius: 0.31, slowResist: 0,   gem: 0.05, cost: 4, splits: 'essaim' },
    essaim:    { name: 'Moucheron',    hp: 16,  speed: 2.0, armor: 0, gold: 1,  score: 3,  livesCost: 1, radius: 0.15, slowResist: 0,   gem: 0.004, cost: 0.5 },

    // ---- Créatures propres aux mondes d'origine (dessins : bestiary3.js) ----
    lapin:      { name: 'Lapin enragé',      hp: 34,  speed: 2.5,  armor: 0, gold: 4,  score: 16, livesCost: 1, radius: 0.23, slowResist: 0,   gem: 0.02, cost: 1.3 },
    abeille:    { name: 'Abeille guerrière', hp: 58,  speed: 1.7,  armor: 0, gold: 6,  score: 21, livesCost: 1, radius: 0.22, slowResist: 0,   gem: 0.04, cost: 2, flying: true },
    scorpion:   { name: 'Scorpion des dunes', hp: 160, speed: 0.95, armor: 6, gold: 10, score: 28, livesCost: 2, radius: 0.31, slowResist: 0.2, gem: 0.05, cost: 3.2 },
    momie:      { name: 'Momie ensevelie',   hp: 135, speed: 0.95, armor: 2, gold: 9,  score: 31, livesCost: 2, radius: 0.31, slowResist: 0.1, gem: 0.05, cost: 3.2, regen: 0.04 },
    loup:       { name: 'Loup des neiges',   hp: 60,  speed: 2.4,  armor: 1, gold: 8,  score: 24, livesCost: 1, radius: 0.26, slowResist: 0.15, gem: 0.04, cost: 2.2 },
    bonhomme:   { name: 'Bonhomme de neige', hp: 100, speed: 1.1,  armor: 1, gold: 8,  score: 32, livesCost: 2, radius: 0.31, slowResist: 0.5, gem: 0.05, cost: 4, splits: 'essaim' },
    salamandre: { name: 'Salamandre de feu', hp: 75,  speed: 2.2,  armor: 1, gold: 8,  score: 28, livesCost: 1, radius: 0.27, slowResist: 0.3, gem: 0.04, cost: 2.4 },
    magmoid:    { name: 'Golem de magma',    hp: 300, speed: 0.8,  armor: 9, gold: 13, score: 48, livesCost: 3, radius: 0.35, slowResist: 0.4, gem: 0.07, cost: 5.5 },
    spectre:    { name: 'Spectre',           hp: 90,  speed: 1.7,  armor: 0, gold: 9,  score: 32, livesCost: 1, radius: 0.27, slowResist: 0.1, gem: 0.05, cost: 2.6, flying: true },
    serpent:    { name: 'Serpent liane',     hp: 85,  speed: 1.9,  armor: 1, gold: 8,  score: 30, livesCost: 1, radius: 0.27, slowResist: 0.1, gem: 0.04, cost: 2.4 },
    tortue:     { name: 'Tortue cuirassée',  hp: 270, speed: 0.75, armor: 11, gold: 14, score: 50, livesCost: 3, radius: 0.34, slowResist: 0.3, gem: 0.07, cost: 5.4 },
    ballon:     { name: 'Ballon fou',        hp: 55,  speed: 1.6,  armor: 0, gold: 7,  score: 24, livesCost: 1, radius: 0.27, slowResist: 0,   gem: 0.04, cost: 1.9, flying: true },
    feufollet:  { name: 'Feu follet',        hp: 75,  speed: 1.8,  armor: 0, gold: 9,  score: 30, livesCost: 1, radius: 0.26, slowResist: 0.2, gem: 0.05, cost: 2.4, flying: true },
    vautour:    { name: 'Vautour charognard', hp: 115, speed: 1.6, armor: 1, gold: 11, score: 38, livesCost: 1, radius: 0.3,  slowResist: 0.1, gem: 0.06, cost: 3.2, flying: true },
    sanglier:   { name: 'Sanglier fonceur',  hp: 150, speed: 1.5,  armor: 3, gold: 9,  score: 32, livesCost: 2, radius: 0.31, slowResist: 0.1, gem: 0.05, cost: 3 },
    cactus:     { name: 'Cactus marcheur',   hp: 190, speed: 0.9,  armor: 5, gold: 11, score: 38, livesCost: 2, radius: 0.31, slowResist: 0.1, gem: 0.06, cost: 4 },
    pingouin:   { name: 'Pingouin glisseur', hp: 72,  speed: 2.1,  armor: 0, gold: 7,  score: 24, livesCost: 1, radius: 0.27, slowResist: 0.3, gem: 0.04, cost: 2.2 },
    diablotin:  { name: 'Diablotin ardent',  hp: 82,  speed: 1.9,  armor: 0, gold: 9,  score: 31, livesCost: 1, radius: 0.27, slowResist: 0.3, gem: 0.05, cost: 2.6, flying: true },
    cristal:    { name: 'Golem de cristal',  hp: 210, speed: 0.9,  armor: 7, gold: 12, score: 44, livesCost: 2, radius: 0.32, slowResist: 0.3, gem: 0.07, cost: 4.6 },
    orbe:       { name: 'Œil du Vide',       hp: 120, speed: 1.2,  armor: 2, gold: 11, score: 40, livesCost: 2, radius: 0.29, slowResist: 0.2, gem: 0.06, cost: 4.5, shield: 1.0 },

    // ---- Créatures universelles (dessins : bestiary5.js) : pouvoirs gérés dans update() de game.js ----
    guerisseur: { name: 'Soigneur',    hp: 110, speed: 1.1, armor: 1, gold: 10, score: 36, livesCost: 1, radius: 0.28, slowResist: 0.1, gem: 0.06, cost: 4.2, heals: { r: 1.6, pct: 0.1, every: 2 } },
    capitaine:  { name: 'Capitaine',   hp: 170, speed: 1.2, armor: 3, gold: 12, score: 42, livesCost: 2, radius: 0.30, slowResist: 0.2, gem: 0.07, cost: 4.8, haste: { r: 1.8, mul: 1.3 } },
    furie:      { name: 'Furie',       hp: 150, speed: 1.3, armor: 2, gold: 10, score: 38, livesCost: 2, radius: 0.29, slowResist: 0.1, gem: 0.06, cost: 3.6, enrage: 0.9 },
    mastodonte: { name: 'Mastodonte',  hp: 520, speed: 0.7, armor: 8, gold: 18, score: 60, livesCost: 3, radius: 0.38, slowResist: 0.4, gem: 0.09, cost: 7.5 },

    // ---- Créatures universelles 2 (dessins : bestiary6.js) : utilisent `flying` et `shield` ----
    farfadet:   { name: 'Farfadet',    hp: 60,  speed: 2.3, armor: 0, gold: 8,  score: 28, livesCost: 1, radius: 0.26, slowResist: 0.45, gem: 0.05, cost: 2.4 },
    mage:       { name: 'Apprenti mage', hp: 70, speed: 1.2, armor: 0, gold: 11, score: 38, livesCost: 1, radius: 0.28, slowResist: 0.1, gem: 0.06, cost: 4.4, shield: 1.2 },
    chouette:   { name: 'Chouette sage', hp: 100, speed: 1.7, armor: 1, gold: 11, score: 36, livesCost: 1, radius: 0.28, slowResist: 0.2, gem: 0.06, cost: 4.0, flying: true },
    champignon: { name: 'Champignon',  hp: 280, speed: 0.8, armor: 4, gold: 13, score: 40, livesCost: 2, radius: 0.34, slowResist: 0.3, gem: 0.07, cost: 5.2 },

    // ---- Créatures universelles 3 (dessins : bestiary7.js) ----
    ninja:      { name: 'Ninja',       hp: 55,  speed: 2.6, armor: 0, gold: 9,  score: 30, livesCost: 1, radius: 0.25, slowResist: 0.5, gem: 0.05, cost: 2.8 },
    automate:   { name: 'Automate',    hp: 240, speed: 1.0, armor: 6, gold: 13, score: 42, livesCost: 2, radius: 0.31, slowResist: 0.3, gem: 0.07, cost: 5.0 },
    dragonnet:  { name: 'Dragonnet',   hp: 130, speed: 1.4, armor: 1, gold: 12, score: 40, livesCost: 1, radius: 0.29, slowResist: 0.2, gem: 0.07, cost: 4.6, flying: true },
    gelee:      { name: 'Gelée royale', hp: 330, speed: 0.9, armor: 0, gold: 14, score: 46, livesCost: 2, radius: 0.35, slowResist: 0.2, gem: 0.07, cost: 5.6 },

    // Boss (un par monde) — ability : pouvoir spécial
    roi:    { name: 'Roi Gelée',       boss: true, hp: 9000,  speed: 0.5,  armor: 12, gold: 150, score: 1000, livesCost: 15, radius: 0.5,  slowResist: 0.5, ability: 'summon' },
    scarab: { name: 'Scarabée royal',  boss: true, hp: 15000, speed: 0.55, armor: 16, gold: 220, score: 1500, livesCost: 15, radius: 0.5,  slowResist: 0.5, ability: 'carapace' },
    yeti:   { name: 'Yéti ancestral',  boss: true, hp: 22000, speed: 0.5,  armor: 18, gold: 300, score: 2000, livesCost: 18, radius: 0.54, slowResist: 0.7, ability: 'rage' },
    dragon: { name: 'Dragon de lave',  boss: true, hp: 32000, speed: 0.55, armor: 22, gold: 420, score: 3000, livesCost: 20, radius: 0.58, slowResist: 0.6, ability: 'flame' },
    // ---- Créatures des mondes 3 (dessins : bestiary4.js) ----
    harpie:     { name: 'Harpie',            hp: 100, speed: 1.9,  armor: 1,  gold: 10, score: 36, livesCost: 1, radius: 0.28, slowResist: 0.1, gem: 0.05, cost: 3, flying: true },
    nuage:      { name: 'Nuage d\'orage',    hp: 230, speed: 0.9,  armor: 2,  gold: 12, score: 44, livesCost: 2, radius: 0.34, slowResist: 0.2, gem: 0.07, cost: 4.6, flying: true, regen: 0.03 },
    gargouille: { name: 'Gargouille',        hp: 340, speed: 0.75, armor: 11, gold: 15, score: 55, livesCost: 3, radius: 0.35, slowResist: 0.3, gem: 0.08, cost: 6.2 },
    sylphe:     { name: 'Sylphe',            hp: 70,  speed: 2.4,  armor: 0,  gold: 8,  score: 28, livesCost: 1, radius: 0.25, slowResist: 0.05, gem: 0.04, cost: 2.4, flying: true },
    squelette:  { name: 'Squelette',         hp: 130, speed: 1.3,  armor: 3,  gold: 10, score: 36, livesCost: 1, radius: 0.28, slowResist: 0.1, gem: 0.05, cost: 3.2 },
    zombie:     { name: 'Zombie',            hp: 300, speed: 0.7,  armor: 4,  gold: 13, score: 46, livesCost: 2, radius: 0.33, slowResist: 0.15, gem: 0.07, cost: 5.4, regen: 0.04 },
    vampire:    { name: 'Vampire',           hp: 160, speed: 1.6,  armor: 4,  gold: 12, score: 44, livesCost: 2, radius: 0.3,  slowResist: 0.25, gem: 0.07, cost: 4.4 },
    citrouille: { name: 'Citrouille hantée', hp: 210, speed: 1.0,  armor: 5,  gold: 12, score: 44, livesCost: 2, radius: 0.33, slowResist: 0.15, gem: 0.07, cost: 4.6 },
    mineur:     { name: 'Mineur des cavernes', hp: 120, speed: 1.9, armor: 3, gold: 10, score: 34, livesCost: 1, radius: 0.27, slowResist: 0.1, gem: 0.05, cost: 3 },
    ver:        { name: 'Ver de roche',      hp: 380, speed: 0.75, armor: 9,  gold: 15, score: 55, livesCost: 3, radius: 0.36, slowResist: 0.3, gem: 0.08, cost: 6.6 },
    prisme:     { name: 'Prisme',            hp: 110, speed: 1.7,  armor: 2,  gold: 10, score: 36, livesCost: 1, radius: 0.28, slowResist: 0.2, gem: 0.05, cost: 3.2, flying: true },
    araignee:   { name: 'Araignée de cristal', hp: 240, speed: 1.2, armor: 6, gold: 12, score: 44, livesCost: 2, radius: 0.32, slowResist: 0.2, gem: 0.07, cost: 5 },
    griffon:   { name: 'Griffon royal',     boss: true, hp: 60000, speed: 0.58, armor: 30, gold: 720, score: 5600, livesCost: 25, radius: 0.58, slowResist: 0.65, ability: 'summon' },
    faucheuse: { name: 'La Faucheuse',      boss: true, hp: 67000, speed: 0.55, armor: 32, gold: 780, score: 6000, livesCost: 26, radius: 0.58, slowResist: 0.65, ability: 'blink' },
    colosse:   { name: 'Colosse de cristal', boss: true, hp: 75000, speed: 0.5,  armor: 36, gold: 840, score: 6600, livesCost: 28, radius: 0.6, slowResist: 0.7, ability: 'carapace' },
    voidlord: { name: 'Seigneur du Vide', boss: true, hp: 30000, speed: 0.55, armor: 20, gold: 400, score: 3000, livesCost: 20, radius: 0.55, slowResist: 0.6, ability: 'blink' },
    // ---- Créatures des nouveaux mondes (dessins : bestiary2.js) ----
    singe:    { name: 'Singe voltigeur',   hp: 70,  speed: 1.9,  armor: 1, gold: 7,  score: 28, livesCost: 1, radius: 0.25, slowResist: 0.1, gem: 0.04, cost: 2.2 },
    perroquet:{ name: 'Perroquet pirate',  hp: 80,  speed: 1.5,  armor: 0, gold: 8,  score: 30, livesCost: 1, radius: 0.26, slowResist: 0,   gem: 0.05, cost: 2.6, flying: true },
    crabe:    { name: 'Crabe cuirassé',    hp: 190, speed: 0.9,  armor: 8, gold: 11, score: 38, livesCost: 2, radius: 0.31, slowResist: 0.25, gem: 0.06, cost: 4 },
    mouette:  { name: 'Mouette pillarde',  hp: 60,  speed: 2.1,  armor: 0, gold: 7,  score: 26, livesCost: 1, radius: 0.24, slowResist: 0,   gem: 0.04, cost: 2, flying: true },
    clown:    { name: 'Clown farceur',     hp: 120, speed: 1.2,  armor: 1, gold: 10, score: 36, livesCost: 2, radius: 0.3,  slowResist: 0,   gem: 0.05, cost: 4, splits: 'essaim' },
    jongleur: { name: 'Jongleur bouclier', hp: 100, speed: 1.3,  armor: 2, gold: 11, score: 40, livesCost: 2, radius: 0.29, slowResist: 0.1, gem: 0.06, cost: 4.5, shield: 1.1 },
    grenouille:{ name: 'Rainette bondissante', hp: 85, speed: 2.0, armor: 0, gold: 8, score: 30, livesCost: 1, radius: 0.24, slowResist: 0, gem: 0.04, cost: 2.4 },
    crapaud:  { name: 'Crapaud des marais', hp: 220, speed: 0.9, armor: 3, gold: 12, score: 42, livesCost: 2, radius: 0.33, slowResist: 0.15, gem: 0.07, cost: 4.8, regen: 0.05 },
    hyene:    { name: 'Hyène rieuse',      hp: 95,  speed: 2.2,  armor: 1, gold: 9,  score: 34, livesCost: 1, radius: 0.26, slowResist: 0,   gem: 0.05, cost: 2.8 },
    rhino:    { name: 'Rhinocéros',        hp: 330, speed: 0.8,  armor: 10, gold: 15, score: 55, livesCost: 3, radius: 0.36, slowResist: 0.3, gem: 0.08, cost: 6 },
    gorille:  { name: 'Roi Gorille',       boss: true, hp: 36000, speed: 0.5,  armor: 22, gold: 480, score: 3500, livesCost: 20, radius: 0.56, slowResist: 0.6, ability: 'rage' },
    kraken:   { name: 'Kraken des sables', boss: true, hp: 40000, speed: 0.5,  armor: 24, gold: 520, score: 3800, livesCost: 20, radius: 0.58, slowResist: 0.6, ability: 'summon' },
    loyal:    { name: 'Monsieur Loyal',    boss: true, hp: 44000, speed: 0.55, armor: 24, gold: 560, score: 4200, livesCost: 22, radius: 0.54, slowResist: 0.6, ability: 'blink' },
    hydre:    { name: 'Hydre des marais',  boss: true, hp: 48000, speed: 0.5,  armor: 26, gold: 600, score: 4600, livesCost: 22, radius: 0.58, slowResist: 0.6, ability: 'carapace' },
    lion:     { name: 'Lion d\'or',        boss: true, hp: 54000, speed: 0.55, armor: 28, gold: 680, score: 5200, livesCost: 24, radius: 0.58, slowResist: 0.65, ability: 'flame' },
  },

  worlds: [
    {
      id: 'prairie', name: 'Prairie', theme: 'grass', waves: 10, hpGrowth: 0.32, diff: 0.8, boss: 'roi', seed: 1, gemsStar: 6,
      blurb: 'Le royaume est calme… pour l\'instant.',
      path: [[-1, 1], [2, 1], [2, 5], [5, 5], [5, 2], [8, 2], [8, 6], [10, 6]],
      blocks: [[0, 6], [1, 3], [4, 0], [4, 7], [7, 4], [9, 0], [6, 7]],
      roster: [['normal', 1], ['lapin', 2], ['sanglier', 4], ['essaim', 6], ['abeille', 7], ['farfadet', 1], ['champignon', 5], ['chouette', 4], ['guerisseur', 5], ['furie', 4]],
    },
    {
      id: 'desert', name: 'Désert', bonusGold: 40, theme: 'sand', waves: 12, hpGrowth: 0.38, diff: 0.88, boss: 'scarab', seed: 2, gemsStar: 9,
      blurb: 'Sable brûlant, ruines et créatures du soleil.',
      path: [[-1, 6], [1, 6], [1, 1], [4, 1], [4, 5], [7, 5], [7, 2], [10, 2]],
      blocks: [[3, 3], [6, 0], [9, 5], [0, 3], [3, 7], [8, 0], [6, 3]],
      roster: [['normal', 1], ['rapide', 1], ['scorpion', 2], ['cactus', 4], ['momie', 6], ['diviseur', 8], ['capitaine', 5], ['mastodonte', 8], ['mage', 7], ['furie', 4]],
    },
    {
      id: 'glacier', name: 'Glacier', bonusGold: 80, theme: 'ice', waves: 12, hpGrowth: 0.47, diff: 0.96, boss: 'yeti', seed: 3, gemsStar: 12,
      blurb: 'Un long chemin gelé, gardé par des boucliers vivants.',
      path: [[-1, 3], [1, 3], [1, 6], [3, 6], [3, 1], [6, 1], [6, 6], [8, 6], [8, 3], [10, 3]],
      blocks: [[4, 4], [0, 0], [9, 0], [7, 2], [2, 2], [5, 7], [9, 7]],
      roster: [['normal', 1], ['pingouin', 1], ['loup', 3], ['bonhomme', 5], ['bouclier', 7], ['regen', 9], ['mastodonte', 8], ['guerisseur', 5], ['chouette', 4], ['gelee', 6]],
    },
    {
      id: 'volcan', name: 'Volcan', bonusGold: 120, theme: 'lava', waves: 15, hpGrowth: 0.4, diff: 1.04, boss: 'dragon', seed: 4, gemsStar: 16,
      blurb: 'La lave gronde. Le dragon dort mal.',
      path: [[-1, 4], [2, 4], [2, 1], [5, 1], [5, 6], [8, 6], [8, 1], [10, 1]],
      blocks: [[0, 0], [3, 3], [7, 3], [4, 5], [9, 3], [0, 7], [6, 0]],
      roster: [['normal', 1], ['salamandre', 1], ['diablotin', 3], ['magmoid', 4], ['bouclier', 6], ['diviseur', 8], ['dragonnet', 4], ['furie', 4], ['capitaine', 5], ['mage', 7], ['mastodonte', 8]],
    },
    {
      id: 'jungle', name: 'Jungle', bonusGold: 140, theme: 'jungle', waves: 15, hpGrowth: 0.45, diff: 1.12, boss: 'gorille', seed: 6, gemsStar: 18,
      blurb: 'Lianes, ruines moussues et singes farceurs.',
      path: [[-1, 5], [2, 5], [2, 1], [4, 1], [4, 6], [7, 6], [7, 3], [10, 3]],
      blocks: [[0, 2], [3, 3], [5, 3], [6, 0], [9, 5], [8, 1], [1, 7]],
      roster: [['normal', 1], ['singe', 1], ['serpent', 2], ['perroquet', 3], ['regen', 5], ['bouclier', 7], ['diviseur', 8], ['champignon', 5], ['chouette', 4], ['ninja', 2], ['furie', 4], ['guerisseur', 5]],
    },
    {
      id: 'plage', name: 'Plage', bonusGold: 160, theme: 'beach', waves: 15, hpGrowth: 0.55, diff: 1.2, boss: 'kraken', seed: 7, gemsStar: 20,
      blurb: 'Sable chaud, vagues, crabes et mouettes voleuses.',
      path: [[-1, 1], [3, 1], [3, 5], [1, 5], [1, 7], [6, 7], [6, 3], [8, 3], [8, 5], [10, 5]],
      blocks: [[5, 1], [0, 3], [4, 4], [9, 1], [7, 6], [2, 3], [9, 7]],
      roster: [['normal', 1], ['mouette', 1], ['crabe', 3], ['tortue', 5], ['diviseur', 7], ['bouclier', 8], ['gelee', 6], ['capitaine', 5], ['guerisseur', 5], ['furie', 4]],
    },
    {
      id: 'cirque', name: 'Cirque', bonusGold: 180, theme: 'circus', waves: 18, hpGrowth: 0.55, diff: 1.28, boss: 'loyal', seed: 8, gemsStar: 22,
      blurb: 'Le spectacle commence : clowns, jongleurs et tours de magie.',
      path: [[-1, 3], [1, 3], [1, 0], [3, 0], [3, 6], [5, 6], [5, 2], [8, 2], [8, 5], [10, 5]],
      blocks: [[0, 6], [2, 4], [4, 4], [6, 4], [7, 0], [9, 3], [6, 7]],
      roster: [['normal', 1], ['clown', 1], ['jongleur', 3], ['ballon', 3], ['essaim', 5], ['bouclier', 6], ['farfadet', 1], ['automate', 6], ['ninja', 2], ['gelee', 6], ['mage', 7], ['capitaine', 5]],
    },
    {
      id: 'marais', name: 'Marécage', bonusGold: 200, theme: 'swamp', waves: 18, hpGrowth: 0.52, diff: 1.36, boss: 'hydre', seed: 9, gemsStar: 24,
      blurb: 'Brume, eaux croupies et créatures qui se régénèrent.',
      path: [[-1, 6], [2, 6], [2, 2], [5, 2], [5, 5], [7, 5], [7, 1], [10, 1]],
      blocks: [[0, 3], [3, 4], [4, 0], [6, 7], [9, 4], [8, 3], [3, 7]],
      roster: [['normal', 1], ['grenouille', 1], ['crapaud', 3], ['feufollet', 4], ['diviseur', 7], ['resistant', 9], ['champignon', 5], ['farfadet', 1], ['gelee', 6], ['guerisseur', 5], ['mage', 7]],
    },
    {
      id: 'savane', name: 'Savane', bonusGold: 220, theme: 'savanna', waves: 20, hpGrowth: 0.51, diff: 1.44, boss: 'lion', seed: 10, gemsStar: 26,
      blurb: 'Herbes dorées, baobabs et prédateurs à crinière.',
      path: [[-1, 6], [1, 6], [1, 2], [3, 2], [3, 5], [6, 5], [6, 1], [8, 1], [8, 4], [10, 4]],
      blocks: [[4, 1], [2, 0], [5, 3], [7, 3], [9, 2], [0, 4], [4, 7], [9, 7]],
      roster: [['normal', 1], ['hyene', 1], ['rhino', 3], ['vautour', 4], ['bouclier', 5], ['regen', 6], ['diviseur', 9], ['mastodonte', 8], ['chouette', 4], ['capitaine', 5], ['furie', 4]],
    },
    {
      id: 'ciel', name: 'Cité des Nuages', bonusGold: 240, theme: 'sky', waves: 22, hpGrowth: 0.5, diff: 1.52, boss: 'griffon', seed: 9, gemsStar: 24,
      blurb: 'Îles flottantes, colonnes dorées et rapaces du vent.',
      path: [[-1, 6], [2, 6], [2, 2], [5, 2], [5, 5], [7, 5], [7, 1], [10, 1]],
      path2: [[-1, 7], [7, 7], [7, 5]],   // 2e entrée : rejoint le chemin principal en (7,5)
      blocks: [[0, 3], [3, 4], [4, 0], [6, 3], [8, 3], [9, 6], [1, 1]],
      roster: [['normal', 1], ['sylphe', 1], ['harpie', 2], ['nuage', 3], ['gargouille', 4], ['vautour', 5], ['bouclier', 6], ['essaim', 7], ['ballon', 8], ['dragonnet', 4], ['chouette', 4], ['mage', 7], ['guerisseur', 5], ['capitaine', 5], ['automate', 6]],
    },
    {
      id: 'crypte', name: 'Cimetière', bonusGold: 260, theme: 'crypt', waves: 24, hpGrowth: 0.5, diff: 1.6, boss: 'faucheuse', seed: 10, gemsStar: 26,
      blurb: 'Tombes, brume et âmes en peine : ils ne reposent pas.',
      path: [[-1, 1], [1, 1], [1, 5], [3, 5], [3, 2], [6, 2], [6, 6], [8, 6], [8, 3], [10, 3]],
      path2: [[-1, 7], [6, 7], [6, 6]],
      blocks: [[0, 3], [2, 3], [4, 4], [5, 0], [7, 4], [9, 1], [9, 5]],
      roster: [['normal', 1], ['squelette', 1], ['zombie', 2], ['spectre', 3], ['vampire', 4], ['citrouille', 5], ['feufollet', 6], ['resistant', 7], ['diviseur', 8], ['mage', 7], ['guerisseur', 5], ['furie', 4], ['champignon', 5], ['chouette', 4], ['mastodonte', 8]],
    },
    {
      id: 'cristal', name: 'Cavernes de Cristal', bonusGold: 280, theme: 'crystal', waves: 26, hpGrowth: 0.5, diff: 1.68, boss: 'colosse', seed: 11, gemsStar: 28,
      blurb: 'Gemmes lumineuses, échos et gardiens de pierre vive.',
      path: [[-1, 4], [2, 4], [2, 1], [4, 1], [4, 6], [6, 6], [6, 2], [8, 2], [8, 5], [10, 5]],
      path2: [[-1, 0], [2, 0], [2, 1]],
      blocks: [[0, 1], [1, 6], [3, 3], [5, 4], [7, 0], [7, 7], [9, 3]],
      roster: [['normal', 1], ['mineur', 1], ['prisme', 2], ['araignee', 3], ['cristal', 4], ['ver', 5], ['orbe', 6], ['bouclier', 7], ['essaim', 8], ['diviseur', 9], ['automate', 6], ['gelee', 6], ['mage', 7], ['mastodonte', 8], ['capitaine', 5], ['guerisseur', 5]],
    },
    {
      id: 'vide', name: 'Le Vide', bonusGold: 180, theme: 'void', waves: Infinity, hpGrowth: 0.34, diff: 1.5, boss: 'voidlord', seed: 5, gemsStar: 0,
      blurb: 'Mode infini : tiens le plus longtemps possible.',
      path: [[-1, 2], [2, 2], [2, 6], [4, 6], [4, 1], [6, 1], [6, 6], [8, 6], [8, 3], [10, 3]],
      blocks: [[0, 5], [3, 3], [5, 4], [7, 2], [9, 6], [1, 0]],
      roster: [['normal', 1], ['rapide', 1], ['cristal', 2], ['spectre', 3], ['orbe', 4], ['regen', 5], ['diviseur', 6], ['essaim', 6], ['guerisseur', 5], ['capitaine', 5], ['furie', 4], ['mastodonte', 8], ['farfadet', 1], ['mage', 7], ['chouette', 4], ['champignon', 5], ['ninja', 2], ['automate', 6], ['dragonnet', 4], ['gelee', 6]],
    },
  ],

  spells: {
    meteor:   { name: 'Météore',     desc: 'Frappe une zone : 450 dégâts.',               cost: 8,  cd: 25, target: true },
    freeze:   { name: 'Gel total',   desc: 'Fige tous les ennemis, boss compris, pendant 4 s.',          cost: 8,  cd: 40 },
    goldrain: { name: 'Pluie d\'or', desc: 'Or des ennemis ×2 pendant 12 s.',             cost: 10, cd: 45 },
    heal:     { name: 'Réparation',  desc: 'Rend 4 vies au château.',                     cost: 14, cd: 60 },
  },

  upgrades: {
    gold:   { name: 'Trésor de départ', desc: '+15 or au départ',        per: 15,   max: 5, costs: [8, 14, 22, 34, 50] },
    lives:  { name: 'Remparts',         desc: '+1 vie au départ',         per: 1,    max: 5, costs: [10, 16, 24, 36, 52] },
    power:  { name: 'Puissance',        desc: '+4 % de dégâts',          per: 0.04, max: 5, costs: [12, 20, 30, 44, 64] },
    vision: { name: 'Longue-vue',       desc: '+2,5 % de portée',        per: 0.025, max: 5, costs: [10, 18, 28, 40, 58] },
    loot:   { name: 'Pillage',          desc: '+5 % d\'or par ennemi',   per: 0.05, max: 5, costs: [10, 18, 28, 40, 58] },
    sell:   { name: 'Négoce',           desc: '+3 % de revente',         per: 0.03, max: 5, costs: [6, 10, 16, 24, 34] },
    gems:   { name: 'Chasseur de gemmes', desc: '+10 % de gemmes trouvées', per: 0.10, max: 5, costs: [12, 20, 32, 46, 66] },
  },

  // ---- Cartes bonus : toutes les 3 vagues, on en choisit 1 parmi 3 (valables pour la partie en cours) ----
  // mods : 'dmg' 'range' 'rate' 'loot' 'hero' 'heroCd' 'heroXp' 'regen' valent pour tout le monde ;
  //        'type.dmg' 'type.range' 'type.rate' 'type.splash' 'type.time' 'type.dps' 'type.chain' visent une tour.
  // tag : famille de la carte (deux cartes d'une même famille déclenchent un combo, voir synergies).
  // instant : effet immédiat ('gold', 'lives'). max : nombre de fois que la carte peut être prise.
  rarities: {
    commune: { name: 'Commune', weight: 60, color: '#b9c2d6', max: 3 },
    rare:    { name: 'Rare',    weight: 30, color: '#5aa9ff', max: 2 },
    epique:  { name: 'Épique',  weight: 10, color: '#d68cff', max: 1 },
  },
  tags: {
    arme:   { name: 'Arsenal',  ico: 'epees' }, vue:    { name: 'Longue vue', ico: 'longuevue' }, or:     { name: 'Fortune', ico: 'or' },
    feu:    { name: 'Brasier',  ico: 'flamme' }, froid:  { name: 'Hiver',     ico: 'flocon' }, poison: { name: 'Fléau',   ico: 'crane' },
    foudre: { name: 'Orage',    ico: 'eclair' }, heros:  { name: 'Légende',   ico: 'couronne' }, soin:   { name: 'Refuge',  ico: 'coeur' },
  },
  cards: [
    { id: 'aff',   rarity: 'commune', tag: 'arme',   name: 'Affûtage',          desc: '+8 % de dégâts',                         mods: { dmg: 0.08 } },
    { id: 'gach',  rarity: 'commune', tag: 'arme',   name: 'Gâchette facile',   desc: '+8 % de cadence de tir',                 mods: { rate: 0.08 } },
    { id: 'vue',   rarity: 'commune', tag: 'vue',    name: 'Jumelles',          desc: '+6 % de portée',                         mods: { range: 0.06 } },
    { id: 'bourse',rarity: 'commune', tag: 'or',     name: 'Bourse pleine',     desc: '+70 or tout de suite',                   instant: { gold: 70 } },
    { id: 'pill',  rarity: 'commune', tag: 'or',     name: 'Pillards',          desc: '+12 % d\'or par ennemi',                mods: { loot: 0.12 } },
    { id: 'rep',   rarity: 'commune', tag: 'soin',   name: 'Réparations',       desc: '+3 vies tout de suite',                  instant: { lives: 3 } },
    { id: 'obus',  rarity: 'commune', tag: 'feu',    name: 'Obus renforcés',    desc: 'Mortiers : +15 % de dégâts',             mods: { 'explosive.dmg': 0.15 } },
    { id: 'glace', rarity: 'commune', tag: 'froid',  name: 'Cristaux polis',    desc: 'Glace : ralentissement +20 % plus long', mods: { 'ralentissante.time': 0.2 } },
    { id: 'fiole', rarity: 'commune', tag: 'poison', name: 'Grande fiole',      desc: 'Venin : +20 % de poison',                mods: { 'poison.dps': 0.2 } },
    { id: 'fil',   rarity: 'commune', tag: 'foudre', name: 'Câbles de cuivre',  desc: 'Foudre : +15 % de dégâts',               mods: { 'foudre.dmg': 0.15 } },
    { id: 'med',   rarity: 'commune', tag: 'heros',  name: 'Médaille',          desc: 'Gardien : +15 % de dégâts',              mods: { hero: 0.15 } },
    { id: 'pyro',  rarity: 'rare',    tag: 'feu',    name: 'Pyromane',          desc: 'Mortiers : +30 % de dégâts, +12 % de zone', mods: { 'explosive.dmg': 0.3, 'explosive.splash': 0.12 } },
    { id: 'givre', rarity: 'rare',    tag: 'froid',  name: 'Givre profond',     desc: 'Glace : ralentissement +45 % plus long', mods: { 'ralentissante.time': 0.45 } },
    { id: 'alamb', rarity: 'rare',    tag: 'poison', name: 'Alambic',           desc: 'Venin : +40 % de poison',                mods: { 'poison.dps': 0.4 } },
    { id: 'para',  rarity: 'rare',    tag: 'foudre', name: 'Paratonnerre',      desc: 'Foudre : +2 rebonds',                    mods: { 'foudre.chain': 2 } },
    { id: 'entr',  rarity: 'rare',    tag: 'heros',  name: 'Entraînement',      desc: 'Gardien : +35 % de dégâts, capacité −15 % de recharge', mods: { hero: 0.35, heroCd: 0.15 } },
    { id: 'oeil',  rarity: 'rare',    tag: 'vue',    name: 'Visée parfaite',    desc: 'Sniper : +35 % de dégâts, +10 % de portée', mods: { 'sniper.dmg': 0.35, 'sniper.range': 0.1 } },
    { id: 'baril', rarity: 'rare',    tag: 'arme',   name: 'Barillet rotatif',  desc: 'Gatling : +40 % de cadence',             mods: { 'rapide.rate': 0.4 } },
    { id: 'fren',  rarity: 'epique',  tag: 'arme',   name: 'Frénésie',          desc: '+18 % de cadence et +10 % de dégâts',    mods: { rate: 0.18, dmg: 0.1 } },
    { id: 'midas', rarity: 'epique',  tag: 'or',     name: 'Roi Midas',         desc: '+30 % d\'or par ennemi et +120 or',     mods: { loot: 0.3 }, instant: { gold: 120 } },
    { id: 'leg',   rarity: 'epique',  tag: 'heros',  name: 'Légende vivante',   desc: 'Gardien : +80 % de dégâts, expérience ×2', mods: { hero: 0.8, heroXp: 1 } },
    { id: 'arsenal',rarity: 'epique', tag: 'arme',   name: 'Arsenal complet',   desc: '+15 % de dégâts et +10 % de portée',     mods: { dmg: 0.15, range: 0.1 } },
    { id: 'sanct', rarity: 'epique',  tag: 'soin',   name: 'Sanctuaire',        desc: '+1 vie à la fin de chaque vague',        mods: { regen: 1 } },
    { id: 'elem',  rarity: 'epique',  tag: 'foudre', name: 'Maître des éléments', desc: 'Foudre : +3 rebonds. Glace : +60 % de durée', mods: { 'foudre.chain': 3, 'ralentissante.time': 0.6 } },
    // Cartes liées à une tour : elles ne sont proposées que si cette tour est dans le deck (voir offerCards)
    { id: 'lunette', rarity: 'commune', tag: 'arme', name: 'Lunette réglée',   desc: 'Sniper : +20 % de dégâts',               mods: { 'sniper.dmg': 0.2 } },
    { id: 'munit', rarity: 'commune', tag: 'arme',   name: 'Munitions lourdes', desc: 'Gatling : +15 % de dégâts, +6 % de portée', mods: { 'rapide.dmg': 0.15, 'rapide.range': 0.06 } },
    { id: 'braise', rarity: 'commune', tag: 'arme',  name: 'Braises vives',     desc: 'Lance-flammes : +20 % de dégâts',        mods: { 'flamme.dmg': 0.2, 'flamme.dps': 0.2 } },
    { id: 'brasier', rarity: 'rare',   tag: 'arme',  name: 'Brasier ardent',    desc: 'Lance-flammes : +40 % de dégâts, +10 % de portée', mods: { 'flamme.dmg': 0.4, 'flamme.dps': 0.4, 'flamme.range': 0.1 } },
    { id: 'secousse', rarity: 'commune', tag: 'arme', name: 'Secousse',         desc: 'Séisme : +20 % de dégâts, +8 % de portée', mods: { 'seisme.dmg': 0.2, 'seisme.range': 0.08 } },
    { id: 'faille', rarity: 'rare',    tag: 'arme',  name: 'Grande faille',     desc: 'Séisme : +45 % de dégâts, +15 % de cadence', mods: { 'seisme.dmg': 0.45, 'seisme.rate': 0.15 } },
    { id: 'lentille', rarity: 'commune', tag: 'arme', name: 'Lentille polie',   desc: 'Laser : +25 % de dégâts',                mods: { 'laser.dmg': 0.25 } },
    { id: 'prisme', rarity: 'rare',    tag: 'arme',  name: 'Prisme parfait',    desc: 'Laser : +30 % de dégâts, +20 % de cadence', mods: { 'laser.dmg': 0.3, 'laser.rate': 0.2 } },
    { id: 'lames', rarity: 'commune',  tag: 'arme',  name: 'Lames affûtées',    desc: 'Éventail : +20 % de dégâts',             mods: { 'eventail.dmg': 0.2 } },
    { id: 'acier', rarity: 'rare',     tag: 'arme',  name: 'Tempête d\'acier',  desc: 'Éventail : +35 % de dégâts, +10 % de portée', mods: { 'eventail.dmg': 0.35, 'eventail.range': 0.1 } },
    { id: 'noyau', rarity: 'commune',  tag: 'arme',  name: 'Noyau dense',       desc: 'Gravité : +25 % de dégâts',              mods: { 'gravite.dmg': 0.25 } },
    { id: 'trounoir', rarity: 'rare',  tag: 'arme',  name: 'Trou noir',         desc: 'Gravité : +30 % de dégâts, +15 % de portée', mods: { 'gravite.dmg': 0.3, 'gravite.range': 0.15 } },
    { id: 'veine', rarity: 'commune',  tag: 'or',    name: 'Veine riche',       desc: 'Mine d\'or : +25 % d\'or produit',       mods: { 'mine.income': 0.25 } },
    { id: 'filon', rarity: 'rare',     tag: 'or',    name: 'Filon d\'or',       desc: 'Mine d\'or : +60 % d\'or produit',       mods: { 'mine.income': 0.6 } },
    { id: 'gravure', rarity: 'commune', tag: 'vue',  name: 'Gravures sacrées',  desc: 'Totem : +20 % d\'effet, +10 % de portée', mods: { 'totem.aura': 0.2, 'totem.range': 0.1 } },
    { id: 'esprit', rarity: 'rare',    tag: 'vue',   name: 'Esprit ancien',     desc: 'Totem : +45 % d\'effet, +15 % de portée', mods: { 'totem.aura': 0.45, 'totem.range': 0.15 } },
    { id: 'mailles', rarity: 'commune', tag: 'arme', name: 'Mailles serrées',   desc: 'Filet : +25 % de dégâts',                mods: { 'filet.dmg': 0.25 } },
    { id: 'royal', rarity: 'rare',     tag: 'arme',  name: 'Filet royal',       desc: 'Filet : +40 % de dégâts, +20 % de cadence', mods: { 'filet.dmg': 0.4, 'filet.rate': 0.2 } },
    { id: 'gresil', rarity: 'commune', tag: 'arme',  name: 'Grêlons durcis',    desc: 'Grêle : +20 % de dégâts',                mods: { 'grele.dmg': 0.2 } },
    { id: 'orage', rarity: 'rare',     tag: 'arme',  name: 'Orage de glace',    desc: 'Grêle : +30 % de dégâts, +20 % de cadence', mods: { 'grele.dmg': 0.3, 'grele.rate': 0.2 } },
    { id: 'pression', rarity: 'commune', tag: 'arme', name: 'Pression souterraine', desc: 'Geyser : +20 % de dégâts',         mods: { 'geyser.dmg': 0.2, 'geyser.dps': 0.2 } },
    { id: 'eruption', rarity: 'rare',  tag: 'arme',  name: 'Éruption',          desc: 'Geyser : +40 % de dégâts, +10 % de portée', mods: { 'geyser.dmg': 0.4, 'geyser.dps': 0.4, 'geyser.range': 0.1 } },
    { id: 'goudr', rarity: 'commune',  tag: 'arme',  name: 'Goudron épais',     desc: 'Goudron : +25 % de dégâts',              mods: { 'goudron.dmg': 0.25, 'goudron.dps': 0.25 } },
    { id: 'maree', rarity: 'rare',     tag: 'arme',  name: 'Marée noire',       desc: 'Goudron : +45 % de dégâts, +12 % de portée', mods: { 'goudron.dmg': 0.45, 'goudron.dps': 0.45, 'goudron.range': 0.12 } },
    // Cartes des hybrides : proposées seulement si une fusion hybride est possible avec le deck
    { id: 'alchimie', rarity: 'commune', tag: 'arme', name: 'Alchimie',         desc: 'Hybrides : +15 % de dégâts',             mods: { 'hybrid.dmg': 0.15 } },
    { id: 'pierre', rarity: 'rare',    tag: 'arme',  name: 'Pierre philosophale', desc: 'Hybrides : +35 % de dégâts, +10 % de portée', mods: { 'hybrid.dmg': 0.35, 'hybrid.range': 0.1 } },
    { id: 'fusionp', rarity: 'epique', tag: 'arme',  name: 'Fusion parfaite',   desc: 'Hybrides : +60 % de dégâts, +20 % de cadence', mods: { 'hybrid.dmg': 0.6, 'hybrid.rate': 0.2 } },
  ],
  // Combos : n cartes de la même famille activent un bonus de plus
  synergies: {
    arme:   [{ n: 2, desc: '+10 % de dégâts', mods: { dmg: 0.1 } }, { n: 3, desc: '+20 % de dégâts et +10 % de cadence', mods: { dmg: 0.2, rate: 0.1 } }],
    vue:    [{ n: 2, desc: '+8 % de portée', mods: { range: 0.08 } }],
    or:     [{ n: 2, desc: '+15 % d\'or', mods: { loot: 0.15 } }, { n: 3, desc: '+35 % d\'or', mods: { loot: 0.35 } }],
    feu:    [{ n: 2, desc: 'Mortiers : +25 % de dégâts', mods: { 'explosive.dmg': 0.25 } }],
    froid:  [{ n: 2, desc: 'Glace : +30 % de durée, +10 % de portée', mods: { 'ralentissante.time': 0.3, 'ralentissante.range': 0.1 } }],
    poison: [{ n: 2, desc: 'Venin : +30 % de poison, +10 % de zone', mods: { 'poison.dps': 0.3, 'poison.splash': 0.1 } }],
    foudre: [{ n: 2, desc: 'Foudre : +1 rebond, +20 % de dégâts', mods: { 'foudre.chain': 1, 'foudre.dmg': 0.2 } }, { n: 3, desc: 'Foudre : +2 rebonds', mods: { 'foudre.chain': 2 } }],
    heros:  [{ n: 2, desc: 'Gardien : +25 % de dégâts, −15 % de recharge', mods: { hero: 0.25, heroCd: 0.15 } }, { n: 3, desc: 'Gardien : expérience ×2', mods: { heroXp: 1 } }],
    soin:   [{ n: 2, desc: '+1 vie à la fin de chaque vague', mods: { regen: 1 } }],
  },
  cardEvery: 3,
  // Vague risquée : proposée avant certaines vagues (n % every === offset), jamais sur un boss ni la dernière vague
  risk: { every: 3, offset: 2, count: 1.5, hp: 1.35, gold: 40, goldPerWave: 12, gems: 2, score: 2 },          // une carte à choisir toutes les N vagues
  rerollCost: 2,         // gemmes pour relancer les 3 propositions (une fois par choix)

  // Héros : un gardien déplaçable qui gagne de l'expérience pendant la partie (niveau 1 à 5)
  hero: {
    name: 'Gardien', color: '#ffd24a', maxLevel: 5, xpToLevel: [10, 30, 60, 110],
    ability: { name: 'Onde de choc', desc: 'Frappe tous les ennemis autour du gardien.' },
    levels: [
      { range: 2.0, damage: 16, rate: 0.70, abDamage: 110, abRadius: 2.0, abCd: 16, abFreeze: 0 },
      { range: 2.2, damage: 26, rate: 0.65, abDamage: 190, abRadius: 2.2, abCd: 15, abFreeze: 0 },
      { range: 2.4, damage: 40, rate: 0.60, abDamage: 300, abRadius: 2.4, abCd: 14, abFreeze: 1.0 },
      { range: 2.6, damage: 62, rate: 0.55, abDamage: 460, abRadius: 2.7, abCd: 12, abFreeze: 1.5 },
      { range: 2.9, damage: 95, rate: 0.50, abDamage: 700, abRadius: 3.0, abCd: 10, abFreeze: 2.2 },
    ],
  },

  // Bonus global des gardiens (tous les héros) : dégâts et capacité ×1,35, portée et rayon ×1,1, tirs 10 % plus rapides, capacité 10 % plus souvent
  heroBoost: { damage: 1.35, range: 1.1, radius: 1.1, rate: 0.9, cd: 0.9 },

  // Coffre mystère : probabilités lues par save.js (openChest) ET affichées dans le Bazar. Le reste des tirages donne des sorts.
  chest: { cost: 25, small: { p: 0.34, min: 10, max: 25 }, jackpot: { p: 0.16, min: 40, max: 70 }, spellN: 2, healN: 1 },
  recipeGems: 6,        // gemmes la première fois qu'on découvre une recette
};
// Applique la difficulté de base à chaque palier (multiplication) ; le palier neutre sert au menu animé et au tutoriel
CONFIG.neutralTier = { id: 0, name: 'Normal', color: '#6fe08a', hp: 1, bossHp: 1, count: 1, speed: 1, armorMul: 1, armorAdd: 0, lives: 1, gold: 1, gems: 1 };
CONFIG.tiers.forEach((T) => { for (const k of Object.keys(CONFIG.difficulty)) T[k] *= CONFIG.difficulty[k]; });

/* ---- Succès : prog(save) renvoie la valeur actuelle ---- */
// héros possédés (hors mode test)
const heroCount = (s) => CONFIG.heroes.filter((d) => !d.cost || (s.heroes && s.heroes[d.id]) || (d.world && ((s.worlds[d.world] || {}).tier || (s.worlds[d.world] || {}).stars > 0))).length;
/* =====================================================================
   FIL D'ACTUALITÉ (menu → « Actus ») : le plus récent en premier.
   Pour annoncer une mise à jour : ajouter une entrée EN TÊTE de la liste.
   id unique ; tag : 'Nouveau' | 'Équilibrage' | 'Interface' | 'Audio'
   ===================================================================== */
const NEWS = [
  { id: '2026-12-25b', date: '25 déc. 2026', tag: 'Performances', title: 'Le jeu s\'ouvre bien plus vite',
    items: ['Un écran d\'ouverture s\'affiche tout de suite, au lieu d\'une page vide.',
      'Dès la deuxième visite, le jeu est gardé dans le navigateur : il s\'ouvre presque sans attendre, et même sans connexion.',
      'Après une mise à jour, seuls les fichiers modifiés sont téléchargés.'] },
  { id: '2026-12-25a', date: '25 déc. 2026', tag: 'Performances', title: 'Combats encore plus fluides sur téléphone',
    items: ['L\'éclairage des tours et des ennemis demande beaucoup moins de calcul, avec le même rendu.',
      'Si le téléphone peine, le jeu s\'adapte plus vite et retient le bon réglage pour la partie suivante.',
      'Dans les gros combats sur un appareil lent, un peu moins d\'étincelles pour garder des déplacements fluides.'] },
  { id: '2026-12-24g', date: '24 déc. 2026', tag: 'Performances', title: 'Combats plus fluides sur ordinateur',
    items: ['Les grosses défenses demandent deux fois moins d\'ordres de dessin à chaque image, avec le même rendu.',
      'Si l\'appareil peine, les modèles sont repeints un peu moins souvent pour garder des déplacements fluides.'] },
  { id: '2026-12-24f', date: '24 déc. 2026', tag: 'Performances', title: 'Jeu plus fluide et plus léger',
    items: ['Combats nettement plus fluides sur téléphone, avec le même rendu.',
      'Le jeu s\'ouvre plus vite.',
      'Moins de batterie : la carte n\'est presque plus redessinée derrière la boutique, la pause ou les autres écrans.',
      'Si l\'appareil peine, la finesse du dessin baisse d\'abord ; les effets réduits ne viennent qu\'en dernier recours.'] },
  { id: '2026-12-24e', date: '24 déc. 2026', tag: 'Audio', title: 'Musique et bruitages entièrement refaits',
    items: ['15 nouveaux morceaux : chaque monde a sa composition et son orchestre (gigue à la Prairie, oud et duduk au Désert, valse au Glacier, steel-drum à la Plage, orgue au Cimetière…).',
      'De vrais timbres d\'instruments à la place des sons électroniques.',
      'Les boss ont leur propre musique, avec chœur, cuivres et timbales. La musique change au rythme des vagues.',
      '75 bruitages : chaque famille de tours, chaque héros, chaque sort et chaque famille d\'ennemis a le sien.',
      'Fusions, gemmes et récompenses sonnent toujours juste avec la musique.',
      'Ambiance sonore discrète dans chaque monde : oiseaux, vent, vagues, grenouilles…'] },
  { id: '2026-12-24d', date: '24 déc. 2026', tag: 'Interface', title: 'Toute l\'interface et les menus refaits',
    items: ['Nouveau logo et menu d\'accueil : une enseigne de bois suspendue, avec le défi, le cadeau du jour et les actualités.',
      'Cadres de bois sculpté à coins dorés, rubans de titre, tentures et parchemins sur tous les écrans.',
      'Plus de 40 icônes dessinées remplacent les symboles et les emojis.',
      'Le Grimoire est un vrai livre ouvert, le Bazar a son comptoir et un coffre qui s\'ouvre, les trophées sont des médailles.',
      'En jeu : barres en bois, compteurs en laiton, fiche de tour plus lisible. Sur téléphone, le bouton « Passer la vague » ne cache plus la fiche.',
      'Le titre et le bouton Retour restent visibles quand on fait défiler une page.',
      'Corrigé : le choix « vague risquée » annonçait trop peu d\'ennemis.'] },
  { id: '2026-12-24c', date: '24 déc. 2026', tag: 'Graphismes', title: 'Les 13 mondes et leurs châteaux redessinés',
    items: ['Sols refaits : herbe dense, dunes, glace, basalte et rivières de lave, mer de nuages, nébuleuse… et des centaines de petits détails.',
      'Chemins en vraie matière : terre battue, pavés, dalles moussues, ponton à cordes, tapis étoilé bordé d\'ampoules, marbre et or, pierres à runes.',
      '52 grands décors : igloo, barque, grande roue, idole de pierre, dragon fossile, géode, île flottante…',
      '13 châteaux plus grands et animés : palais du sultan, phare, chapiteau, cathédrale hantée, citadelle de cristal… Ils se fissurent puis prennent feu quand il te reste peu de vies.',
      'Le choix des mondes s\'ouvre instantanément.'] },
  { id: '2026-12-24b', date: '24 déc. 2026', tag: 'Graphismes', title: 'Les 14 héros redessinés',
    items: ['Chaque héros a sa propre silhouette, son costume et son arme : cape et écu du Chevalier, grand chapeau du Mage, chevelure de feu du Pyromane, ramures du Druide, nuage du Sage du vent…',
      'L\'équipement grandit avec le niveau : casques, capes et ornements d\'or, puis ailes, compagnons ou auras au niveau 5.',
      'Les héros se tournent vers leur cible et donnent de vrais coups d\'épée, de masse ou de marteau.',
      'Portraits plus nets dans la galerie des héros et la préparation de partie.'] },
  { id: '2026-12-24a', date: '24 déc. 2026', tag: 'Graphismes', title: 'Tout le jeu redessiné : tours, ennemis, boss et effets',
    items: ['Tours : chacune a son propre bâtiment (brique, glace, basalte, rondins, marbre…) et une nouvelle machine-personnage qui gagne des pièces à chaque niveau. Les 45 tours et hybrides sont redessinés.',
      'Ascension (niveau 5) : grandes ailes de lumière, halo rayonnant et cercle de runes.',
      'Ennemis : 8 boss et 28 créatures refaits (dragon, hydre, kraken, yéti, lion, gorille…), et une nouvelle lumière pour tous.',
      'Effets : vraies explosions avec flammes, fumée et débris, éclairs ramifiés, rayons, projectiles, météore, lave, goudron, ronces, bloc de glace, traces au sol et morts plus spectaculaires.',
      'Barres de vie plus lisibles, avec la trace des dégâts récents.',
      'Sur un appareil lent, la nouvelle lumière se coupe toute seule ; « Effets réduits » reste disponible dans le menu.'] },
  { id: '2026-12-11a', date: '11 déc. 2026', tag: 'Équilibrage', title: 'Hybrides niveau max : −25 % de dégâts',
    items: ['Les hybrides au niveau maximum (★★★) infligent 25 % de dégâts en moins (coups, poison et zones) pour garder une vraie difficulté en fin de partie.'] },
  { id: '2026-12-10a', date: '10 déc. 2026', tag: 'Correctif', title: 'Mine d\'or : plus de plantage',
    items: ['Poser une mine d\'or ne provoque plus l\'erreur « Oups, une erreur est survenue » (la mine n\'a pas de dégâts, ce que le calcul de fusion ne gérait pas).'] },
  { id: '2026-12-09v', date: '9 déc. 2026', tag: 'Équilibrage', title: 'Gravité : les ennemis avancent à nouveau',
    items: ['Gravité, Singularité et Zéro absolu ne clouent plus les ennemis sur place : l\'aspiration est plafonnée et l\'ennemi y résiste 1,5 s après chaque aspiration.'] },
  { id: '2026-12-09u', date: '9 déc. 2026', tag: 'Interface', title: 'Dégâts par seconde sur toutes les fiches',
    items: ['Les fiches de tours (Arsenal) et d\'hybrides (Grimoire) affichent maintenant une barre « Dégâts / s » (dégâts × cadence), et la fiche du gardien en jeu affiche son DPS. Les fiches montrent les stats de base, sans bonus de partie.'] },
  { id: '2026-12-09t', date: '9 déc. 2026', tag: 'Équilibrage', title: 'Taches au sol moins grandes',
    items: ['Les taches laissées au sol (Goudron, Geyser, Ronces, Poix et leurs hybrides) sont réduites : leur taille ne dépasse plus la largeur du chemin.'] },
  { id: '2026-12-09s', date: '9 déc. 2026', tag: 'Nouveau', title: 'Passer la vague : aussi dans le mode infini',
    items: ['Le bouton « Passer la vague » (touche K) fonctionne maintenant aussi avec les vagues du mode infini qui comptent des soigneurs, des capitaines ou des furies : le jeu les prend en compte avec une marge de sécurité encore plus large (soins au maximum, ennemis accélérés). Toujours jamais proposé sur un boss.'] },
  { id: '2026-12-09r', date: '9 déc. 2026', tag: 'Nouveau', title: 'Bouton « dégâts par seconde » (total)',
    items: ['Un bouton ⚔ en haut à gauche de la carte affiche les dégâts par seconde de toute ta défense (tours + gardien). Touche-le pour voir le détail par type de tour. Estimation des tirs directs sur une cible, sans zones ni effets.'] },
  { id: '2026-12-09q', date: '9 déc. 2026', tag: 'Nouveau', title: 'Passer une vague gagnée d\'avance',
    items: ['Quand le jeu est certain que ta défense écrasera la prochaine vague (marge très large, sans boss), un bouton vert « Passer la vague » (touche K) apparaît sur la carte : la vague est gagnée tout de suite, avec son or, son score et le bonus de fin de vague.',
      'Pas de gemmes d\'ennemis sur une vague passée. Jamais proposé sur un boss, sur des ennemis soigneurs ou accélérateurs, ni dans le tutoriel.'] },
  { id: '2026-12-09p', date: '9 déc. 2026', tag: 'Équilibrage', title: 'Mode infini : une montée régulière',
    items: ['La vie des ennemis du mode infini augmente maintenant de façon régulière à chaque vague (linéaire) au lieu d\'exploser exponentiellement. Les boss suivent la même logique. Les autres modes ne changent pas.'] },
  { id: '2026-12-09o', date: '9 déc. 2026', tag: 'Équilibrage', title: 'Mode infini : des ennemis plus costauds, moins d\'essaims',
    items: ['La vie de chaque ennemi grimpe plus vite vague après vague (+16 % par vague au lieu de 13 %), et les essaims de minuscules créatures disparaissent peu à peu : à partir de la vague 13, les vagues se composent de plus en plus d\'ennemis costauds.',
      'Le nombre d\'ennemis monte moins vite : la difficulté globale reste proche, mais elle vient davantage de la vie à l\'unité.'] },
  { id: '2026-12-09n', date: '9 déc. 2026', tag: 'Équilibrage', title: 'Mine d\'or : 16 achats par partie',
    items: ['Tu ne peux plus acheter que 16 Mines d\'or par partie (vendre ne les rend pas) : juste assez pour fusionner une seule Mine niveau 5. La limite d\'« un seul niveau 5 » est remplacée par celle-ci.'] },
  { id: '2026-12-09l', date: '9 déc. 2026', tag: 'Équilibrage', title: 'Niveau 5 : limite seulement pour la Mine d\'or',
    items: ['Correction : la limite d\'un seul niveau 5 par partie ne concerne que la Mine d\'or. Toutes les autres tours peuvent de nouveau atteindre le niveau 5 sans limite.'] },
  { id: '2026-12-09k', date: '9 déc. 2026', tag: 'Équilibrage', title: 'Des gardiens plus forts',
    items: ['Tous les gardiens : +35 % de dégâts (tirs et capacité), +10 % de portée et de rayon, tirs 10 % plus rapides, capacité qui revient 10 % plus vite.'] },
  { id: '2026-12-09j', date: '9 déc. 2026', tag: 'Interface', title: 'Plus de bas d\'écran qui grandit',
    items: ['Dès que les vagues contiennent 3 espèces d\'ennemis (vers la vague 7), la liste de la prochaine vague empilait les ennemis et agrandissait le bas d\'écran : la carte rétrécissait. Elle tient maintenant sur une ligne (portrait + nombre).',
      'Le bouton « Lancer la vague » garde toujours la même taille, même avec « · risque ? » ou « · BOSS ».'] },
  { id: '2026-12-09i', date: '9 déc. 2026', tag: 'Équilibrage', title: 'Vagues un peu moins lourdes',
    items: ['Les vagues montent toujours en niveau, mais avec 5 % d\'ennemis en moins et 5 % de PV en moins (boss compris), dans tous les mondes et en mode infini.'] },
  { id: '2026-12-09h', date: '9 déc. 2026', tag: 'Équilibrage', title: 'Mode infini : un début plus doux',
    items: ['Les 5 premières vagues sont plus faibles (moins d\'ennemis, moins de PV), puis la difficulté rejoint la courbe habituelle.',
      'Un peu plus d\'or : 180 au départ (au lieu de 120) et +10 % d\'or par ennemi dans Le Vide.'] },
  { id: '2026-12-09g', date: '9 déc. 2026', tag: 'Interface', title: 'Pastille « non lu » mieux dessinée',
    items: ['Le nombre d\'actualités non lues est maintenant bien centré dans sa pastille et plus lisible.'] },
  { id: '2026-12-09f', date: '9 déc. 2026', tag: 'Nouveau', title: 'On peut casser les arbres et les rochers',
    items: ['Touche deux fois un obstacle pour le casser et libérer la case pour une tour. Prix : 35 or, puis +15 or à chaque obstacle cassé (par partie).'] },
  { id: '2026-12-09e', date: '9 déc. 2026', tag: 'Équilibrage', title: 'Des ennemis plus collés',
    items: ['Les ennemis arrivent en paquets serrés (presque deux fois plus rapprochés) et les groupes d\'une vague se suivent de près : plus d\'ennemis atteignent le château si la défense est trop faible.'] },
  { id: '2026-12-09d', date: '9 déc. 2026', tag: 'Équilibrage', title: 'Mine d\'or plus lente, un seul niveau 5',
    items: ['La Mine d\'or produit de l\'or toutes les 12 secondes au lieu de 6.',
      'Mine d\'or limitée à 16 achats par partie (de quoi fusionner un seul niveau 5).'] },
  { id: '2026-12-09c', date: '9 déc. 2026', tag: 'Équilibrage', title: 'Or plus rare, tours plus chères',
    items: ['Toutes les tours coûtent 40 % plus cher : monter des niveaux 4 demande vraiment de l\'or.',
      'Or de départ 90, bonus de fin de vague 8 + 2 par vague, et encore moins d\'or par ennemi tué.'] },
  { id: '2026-12-09b', date: '9 déc. 2026', tag: 'Équilibrage', title: 'Améliorations de la boutique moins puissantes',
    items: ['Par niveau : Puissance +4 % (avant 6), Longue-vue +2,5 % (avant 4), Pillage +5 % (avant 8), Négoce +3 % (avant 5), Chasseur de gemmes +10 % (avant 15), Trésor de départ +15 or (avant 25), Remparts +1 vie (avant 2).'] },
  { id: '2026-12-09a', date: '9 déc. 2026', tag: 'Équilibrage', title: 'Des vagues plus dures et une économie plus serrée',
    items: ['Ennemis : +30 % de PV dès la première vague, puis une croissance qui s\'accélère à chaque vague ; +30 % d\'ennemis par vague ; boss plus costauds.',
      'Mode infini : la montée en puissance démarre bien plus tôt et les boucliers arrivent dès la vague 11.',
      'Économie : 110 or au départ, revente à 50 %, bonus de fin de vague réduit et moins d\'or par ennemi.'] },
  { id: '2026-12-08i', date: '8 déc. 2026', tag: 'Nouveau', title: 'Cinq nouvelles tours hybrides',
    items: ['Symphonie (Prisme + Carillon) : un rayon qui traverse tout, puis une onde sonore qui ralentit.',
      'Rôdeur (Ronces + Chasseur) : traque le plus costaud et fait pousser des épines sous ses pieds.',
      'Aurore (Prisme + Glace) : un rayon de glace qui ralentit tous les ennemis alignés.',
      'Tocsin (Carillon + Mortier) : un obus sonore qui explose en ralentissant, avec une onde autour de la tour.',
      'Mancenillier (Ronces + Venin) : un buisson vénéneux. Le Grimoire compte maintenant 24 recettes.'] },
  { id: '2026-12-08h', date: '8 déc. 2026', tag: 'Nouveau', title: 'Quatre nouvelles tours et des tours qui ont une âme',
    items: ['Prisme : un rayon qui traverse tous les ennemis alignés (deux rayons de plus au niveau 5).',
      'Carillon : une onde sonore qui touche et ralentit tout autour de lui, et étourdit au niveau 5.',
      'Ronces : un buisson épineux qui fait des dégâts continus et ralentit.',
      'Chasseur : il vise toujours l’ennemi le plus costaud et lui retire une part de ses PV.',
      'Toutes les tours respirent, rebondissent quand elles tirent et brillent de leur couleur.'] },
  { id: '2026-12-08g', date: '8 déc. 2026', tag: 'Nouveau', title: 'Quatre créatures de plus : Ninja, Automate, Dragonnet, Gelée royale',
    items: ['Le Ninja file à toute vitesse, écharpe au vent : un vrai casse-tête pour les tours lentes.',
      'L’Automate est un petit robot blindé dont le cœur s’affole quand il est abîmé.',
      'Le Dragonnet vole et éternue de petites flammes.',
      'La Gelée royale est une grosse gelée vaniteuse, couronne de travers.',
      'Chacun a ses mondes : le Ninja à la Jungle et au Cirque, l’Automate au Cirque, au Ciel et aux Cristaux, le Dragonnet au Volcan et au Ciel, la Gelée à la Plage, au Marais, au Glacier…'] },
  { id: '2026-12-08f', date: '8 déc. 2026', tag: 'Nouveau', title: 'Quatre nouvelles créatures avec une vraie personnalité',
    items: ['Le Farfadet est un farceur très rapide qui jongle avec une pièce volée.',
      'L’Apprenti mage se cache dans une bulle de protection : crève-la pour l’atteindre.',
      'La Chouette sage vole au-dessus des chemins, lunettes sur le nez.',
      'Le Champignon est un gros dormeur lent et résistant qui lâche des spores.',
      'Les Soigneur, Capitaine, Furie et Mastodonte ont aussi été redessinés, en style vinyle animé.'] },
  { id: '2026-12-08e', date: '8 déc. 2026', tag: 'Nouveau', title: 'Quatre nouveaux monstres sur toutes les cartes',
    items: ['Le Soigneur soigne les ennemis autour de lui : un anneau vert t’avertit, sors-le en priorité.',
      'Le Capitaine rend les ennemis proches 30 % plus rapides grâce à sa bannière.',
      'La Furie accélère de plus en plus à mesure que tu la blesses : finis-la vite ou ralentis-la.',
      'Le Mastodonte est une énorme brute blindée qui coûte 3 vies s’il atteint le château.',
      'Chaque créature apparaît dans les mondes qui lui correspondent (mammouth au Glacier, dragonnet au Volcan, farfadet à la Prairie…) ; Le Vide les accueille toutes.'] },
  { id: '2026-12-08d', date: '8 déc. 2026', tag: 'Interface', title: 'Le Grimoire des fusions fait peau neuve',
    items: ['Le grimoire devient un livre ouvert : l’index des 19 recettes à gauche, la page détaillée de la recette choisie à droite.',
      'Chaque page montre les ingrédients (et si tu les possèdes ou non), le résultat en ★1, ★2 et ★3 avec ses barres de dégâts, cadence et portée, et ses effets spéciaux. Les recettes non découvertes restent mystérieuses.',
      'Nouveaux filtres : « À ma portée » (tu possèdes déjà les deux tours) et par tour ingrédient. Une jauge suit ta progression.'] },
  { id: '2026-12-08c', date: '8 déc. 2026', tag: 'Interface', title: 'Arsenal du Bazar : l’étagère des tours',
    items: ['Les tours du Bazar royal sont posées sur une étagère : clique une tuile pour ouvrir sa fiche avec un grand portrait, ses 5 niveaux à prévisualiser et ses barres de dégâts, cadence et portée comparées à toutes les autres tours.',
      'Les effets spéciaux (zone, chaîne, ralentissement, poison, critique…) sont listés, et le bouton Débloquer est directement sur la fiche.'] },
  { id: '2026-12-08b', date: '8 déc. 2026', tag: 'Interface', title: 'Tes tours en main de cartes',
    items: ['La barre d’achat des tours devient une main de cartes : illustration, nom, prix en pastille d’or et touche de raccourci.',
      'Une jauge d’or se remplit derrière chaque carte à mesure que ton or monte ; elle brille dès que tu peux la jouer et affiche l’or qui manque sinon.'] },
  { id: '2026-12-08a', date: '8 déc. 2026', tag: 'Interface', title: 'Le Bazar royal fait peau neuve',
    items: ['Nouvel aspect de marchand : auvent rayé, pastilles sur les onglets qui indiquent combien d’achats tu peux t’offrir, et un conseil du marchand qui vise le prochain achat.',
      'Améliorations : jauge de niveaux et comparaison actuel → prochain. Tours : filtres Toutes / Possédées / À débloquer et progression de l’arsenal. Sorts : stock visible et pack ×3 à −13 %.',
      'Coffre mystère : la table de butin (probabilités et gains) est maintenant affichée, avec l’historique de tes derniers tirages.'] },
  { id: '2026-12-07m', date: '7 déc. 2026', tag: 'Équilibrage', title: 'Vitesse ×5, jeu en arrière-plan, Vide plus dur',
    items: ['Nouvelles vitesses de jeu ×4 et ×5 (bouton de vitesse ou touche F).',
      'La partie continue maintenant quand vous changez d’onglet ou de fenêtre : plus de pause automatique.',
      'Le mode infini « Le Vide » devient de plus en plus difficile : PV exponentiels, plus d’ennemis, armure et vitesse qui montent, boucliers après la vague 20 et boss plus coriaces.',
      'Bruits de tir des tours : volume réduit de 60 %.',
      'Plage et Marécage : chemin en planches entièrement redessiné (longerons, planches régulières, paliers de coude avec poteaux).'] },
  { id: '2026-12-07l', date: '7 déc. 2026', tag: 'Graphismes', title: 'Une âme pour chaque carte',
    items: ['Chaque monde a maintenant sa vie propre : papillons et pétales en Prairie, tourbillons de chaleur et vautours dans le Désert, aurores boréales sur le Glacier, bulles et fissures de lave au Volcan, rayons de soleil dans la Jungle, vagues et mouettes à la Plage, lucioles dans le Marécage, troupeaux en Savane, étoiles filantes dans Le Vide…',
      'Étalonnage des couleurs par monde (chaud, froid, brumeux) et détails de sol propres à chaque décor. Les animations se coupent avec « Effets réduits ».'] },
  { id: '2026-12-07k', date: '7 déc. 2026', tag: 'Interface', title: 'Nouvelle interface : plus claire, plus lisible',
    items: ['Barre du haut refaite : or, vies, vague et gemmes en pastilles lisibles, avec une barre de progression dorée de la partie.',
      'Dock du bas : cartes de tours plus nettes, sorts ronds avec leur compteur, bouton de vague mis en avant (rouge qui pulse pour un boss).',
      'Menu, écrans et panneaux repensés dans un style « verre de nuit » ; l\'ancienne version reste récupérable (commit 370d819).'] },
  { id: '2026-12-07j', date: '7 déc. 2026', tag: 'Graphismes', title: 'Les 12 nouvelles créatures retravaillées',
    items: ['Chacune a désormais du caractère : la Harpie moqueuse et sa crête, le Nuage d\'orage qui lance des éclairs, le Vampire dandy au monocle avec sa chauve-souris, la Citrouille qui cligne de l\'œil, le Mineur et sa lampe, le Prisme qui projette un arc-en-ciel…',
      'Plus de détails : accessoires, expressions, mouvements secondaires, lueurs et petites particules.'] },
  { id: '2026-12-07i', date: '7 déc. 2026', tag: 'Nouveauté', title: '12 nouvelles créatures pour les 3 nouvelles cartes',
    items: ['Cité des Nuages : Harpie, Nuage d\'orage, Gargouille, Sylphe. Cimetière : Squelette, Zombie, Vampire, Citrouille hantée. Cavernes de Cristal : Mineur, Ver de roche, Prisme, Araignée de cristal.',
      'Chacune apparaît à une vague précise de sa carte, dans le même style que les créatures précédentes.'] },
  { id: '2026-12-07h', date: '7 déc. 2026', tag: 'Nouveauté', title: 'Deux entrées d\'ennemis et des cartes plus vivantes',
    items: ['Cité des Nuages, Cimetière et Cavernes de Cristal ont maintenant deux entrées : les ennemis arrivent des deux côtés et les deux chemins se rejoignent avant le château.',
      'Décors animés : rayons de soleil, oiseaux et bannières ; lune, chauves-souris, brume et éclairs ; faisceaux de lumière, gouttes et éclats qui courent le long du chemin. Entrées dessinées pour chaque monde.',
      'Griffon royal, La Faucheuse et Colosse de cristal entièrement redessinés (plumes, âmes captives, facettes et cœur rayonnant).'] },
  { id: '2026-12-07g', date: '7 déc. 2026', tag: 'Nouveauté', title: '3 nouvelles cartes et Le Vide ouvert dès le départ',
    items: ['Cité des Nuages (22 vagues, boss Griffon royal), Cimetière (24 vagues, boss La Faucheuse) et Cavernes de Cristal (26 vagues, boss Colosse de cristal) : décors, châteaux, musiques et créatures dédiés.',
      'Le mode infini « Le Vide » est accessible dès le début, sans avoir terminé aucune carte.'] },
  { id: '2026-12-07f', date: '7 déc. 2026', tag: 'Équilibrage', title: 'Fin des blocages : gel, étourdissement et ralentissement limités',
    items: ['Tempête, Veuve noire, Cataclysme, Blizzard et le Filet pouvaient figer les ennemis en permanence. Un gel ne se prolonge plus et l\'ennemi y résiste 3 s ensuite.',
      'Ralentissement plafonné à 65 % (Poix ardente, Court-circuit, Blizzard, Cryo-laser…).',
      'Chasseur de primes : prime d\'or réduite (14 → 8 au niveau 5). Commandant : bonus de cadence réduit (+50 % → +35 %).'] },
  { id: '2026-12-07e', date: '7 déc. 2026', tag: 'Nouveau', title: 'Nouveaux designs pour les hybrides',
    items: ['15 hybrides ont un dessin sur mesure : fiole de Napalm, tonneau de Poix, Commandant à casquette, Chasseur de primes en cow-boy, trou noir de la Singularité, cobra, veuve noire, nuages d\'orage et de neige, volcan…',
      'Halo aux couleurs des deux tours d\'origine, étincelles et animations (respiration, flottement, recul au tir).'] },
  { id: '2026-12-07d', date: '7 déc. 2026', tag: 'Équilibrage', title: 'Rééquilibrage général : tours, hybrides et gardiens',
    items: ['Toutes les tours et tous les hybrides ont été mesurés (dégâts par pièce d\'or investie) puis rapprochés d\'une même courbe : fini les tours inutiles ou trop fortes.',
      'Renforcés : Poison, Rapide, Filet, Gravité, Tesla, Peste, Cumulo, Blizzard, Veuve… ; ajustés à la baisse : Napalm, Cataclysme, Poix.',
      'Gardiens : le Chevalier gratuit est un peu moins fort que les gardiens payants, et les rôles utilitaires (Glacière, Druide, Tempête…) sont relevés.'] },
  { id: '2026-12-07c', date: '7 déc. 2026', tag: 'Nouveau', title: '20 nouveaux monstres, une faune par monde',
    items: ['Chaque monde a maintenant ses créatures dédiées : lapins et abeilles en Prairie, scorpions et momies au Désert, loups et pingouins au Glacier…',
      'Nouveau style « vinyle » : contours teintés, reflets laqués et halo coloré.',
      'Le Vide accueille le Golem de cristal, le Spectre et l\'Œil du Vide.'] },
  { id: '2026-12-07b', date: '7 déc. 2026', tag: 'Équilibrage', title: 'Les ennemis se durcissent de vague en vague',
    items: ['Vitesse et armure augmentent à chaque vague (en plus des PV).', 'Difficulté de base +10 % et plus d\'ennemis par vague.', 'Le panneau d\'une tour affiche maintenant ses dégâts par seconde (DPS).'] },
  { id: '2026-12-07a', date: '7 déc. 2026', tag: 'Nouveau', title: 'Hybrides à étoiles et cartes selon ton deck',
    items: ['Les hybrides gagnent 1 à 3 étoiles (niveau 3, 4 et 5), visibles sur la carte.', 'La mine d\'or ne produit que pendant une vague.', 'Les cartes bonus s\'adaptent à ton deck : aucune carte de tour hors deck.', 'Zéro absolu rééquilibré : les ennemis avancent à nouveau.'] },
  { id: '2026-12-06b', date: '6 déc. 2026', tag: 'Interface', title: 'Préparation de partie et deck',
    items: ['Choisis la difficulté, ton héros et un deck de 6 tours avant de lancer une carte.', 'Boutique, recettes, héros et succès entièrement redessinés.'] },
  { id: '2026-12-06a', date: '6 déc. 2026', tag: 'Audio', title: 'Musique et bruitages complets',
    items: ['Une musique composée pour chaque monde et 31 bruitages.', 'Réglages de volume dans le menu (Audio) et la pause.'] },
];

const ACHIEVEMENTS = [
  { id: 'k100',  name: 'Chasseur',        desc: 'Vaincre 100 ennemis',      goal: 100,  gems: 5,  prog: (s) => s.stats.kills },
  { id: 'k1000', name: 'Exterminateur',   desc: 'Vaincre 1 000 ennemis',    goal: 1000, gems: 15, prog: (s) => s.stats.kills },
  { id: 'k5000', name: 'Fléau des monstres', desc: 'Vaincre 5 000 ennemis', goal: 5000, gems: 40, prog: (s) => s.stats.kills },
  { id: 'm10',   name: 'Alchimiste',      desc: 'Réaliser 10 fusions',      goal: 10,   gems: 5,  prog: (s) => s.stats.merges },
  { id: 'm60',   name: 'Maître fusionneur', desc: 'Réaliser 60 fusions',    goal: 60,   gems: 15, prog: (s) => s.stats.merges },
  { id: 'l4',    name: 'Tour légendaire', desc: 'Créer une tour niveau 4',  goal: 1,    gems: 10, prog: (s) => s.stats.lvl4 },
  { id: 'hard3', name: 'Dur à cuire',     desc: 'Finir 3 mondes en Difficile', goal: 3,  gems: 30, prog: (s) => CONFIG.worlds.filter((w) => ((s.worlds[w.id] || {}).tier || 0) >= 2).length },
  { id: 'night1', name: 'Cauchemar',      desc: 'Finir un monde en Cauchemar', goal: 1,  gems: 50, prog: (s) => CONFIG.worlds.filter((w) => ((s.worlds[w.id] || {}).tier || 0) >= 3).length },
  { id: 'l5x5',  name: 'Ascensionniste',  desc: 'Créer 5 tours niveau 5',   goal: 5,    gems: 30, prog: (s) => s.stats.lvl5 || 0 },
  { id: 'l5x25', name: 'Panthéon',        desc: 'Créer 25 tours niveau 5',  goal: 25,   gems: 80, prog: (s) => s.stats.lvl5 || 0 },
  { id: 'l5base', name: 'Maîtres des armes', desc: 'Amener chaque tour de base au niveau 5', goal: 6, gems: 40, prog: (s) => ['rapide', 'explosive', 'ralentissante', 'foudre', 'sniper', 'poison'].filter((k) => (s.stats.ascTypes || {})[k]).length },
  { id: 'l5hyb', name: 'Alchimiste ultime', desc: 'Amener chaque hybride à 3 étoiles (niveau max)', goal: 4, gems: 40, prog: (s) => ['tempete', 'peste', 'rail', 'tesla'].filter((k) => (s.stats.ascTypes || {})[k]).length },
  { id: 'l5team', name: 'Armée d\'élite', desc: '3 tours niveau 5 en même temps', goal: 3, gems: 35, prog: (s) => s.stats.max5 || 0 },
  { id: 'l5fast', name: 'Ascension express', desc: 'Créer une tour niveau 5 avant la vague 9', goal: 1, gems: 40, prog: (s) => s.stats.l5early || 0 },
  { id: 'l5night', name: 'Ascension cauchemardesque', desc: 'Créer une tour niveau 5 en mode Cauchemar', goal: 1, gems: 60, prog: (s) => s.stats.l5night || 0 },
  { id: 'l5',    name: 'Ascension',       desc: 'Créer une tour 5 étoiles', goal: 1,    gems: 25, prog: (s) => s.stats.lvl5 || 0 },
  { id: 'w1',    name: 'Première victoire', desc: 'Gagner un monde',        goal: 1,    gems: 10, prog: (s) => s.stats.wins },
  { id: 'w4',    name: 'Conquérant',      desc: 'Terminer les 9 mondes',    goal: 9,    gems: 60, prog: (s) => CONFIG.worlds.filter((w) => w.waves !== Infinity).filter((w) => (s.worlds[w.id] || {}).stars > 0).length },
  { id: 'b3',    name: 'Tueur de boss',   desc: 'Vaincre 3 boss',           goal: 3,    gems: 15, prog: (s) => s.stats.bosses },
  { id: 'st12',  name: 'Étoilé',          desc: 'Obtenir 24 étoiles',       goal: 24,   gems: 30, prog: (s) => totalStars(s) },
  { id: 'inf15', name: 'Survivant du Vide', desc: 'Atteindre la vague 15 dans le Vide', goal: 15, gems: 25, prog: (s) => (s.worlds.vide || {}).best || 0 },
  { id: 'rec4',   name: 'Grand alchimiste', desc: 'Découvrir les 4 recettes hybrides', goal: 4, gems: 20, prog: (s) => ['tempete', 'peste', 'rail', 'tesla'].filter((k) => s.recipes && s.recipes[k]).length },
  { id: 'hero5',  name: 'Héros légendaire', desc: 'Amener un héros au niveau 5', goal: 1, gems: 15, prog: (s) => s.stats.hero5 || 0 },
  { id: 'hrec',   name: 'Recruteur',       desc: 'Débloquer 5 héros',       goal: 5,    gems: 10, prog: (s) => heroCount(s) },
  { id: 'hall',   name: 'Collectionneur',  desc: 'Débloquer les 14 héros',  goal: 14,   gems: 50, prog: (s) => heroCount(s) },
  { id: 'h5x5',   name: 'Polyvalent',      desc: 'Amener 5 héros différents au niveau 5', goal: 5, gems: 30, prog: (s) => Object.keys(s.stats.hero5Types || {}).length },
  { id: 'h5x10',  name: 'Légende vivante', desc: 'Amener 10 héros différents au niveau 5', goal: 10, gems: 60, prog: (s) => Object.keys(s.stats.hero5Types || {}).length },
  { id: 'hcast',  name: 'Maître des capacités', desc: 'Utiliser 100 fois la capacité d\'un héros', goal: 100, gems: 15, prog: (s) => s.stats.casts || 0 },
  { id: 'rec19',  name: 'Maître des recettes', desc: 'Découvrir les 19 recettes hybrides', goal: 19, gems: 60, prog: (s) => Object.keys(CONFIG.hybrids).filter((k) => s.recipes && s.recipes[k]).length },
  { id: 'hyb3',   name: 'Fusion précoce',   desc: 'Créer une hybride à 1 étoile (tours niveau 3)', goal: 1, gems: 10, prog: (s) => s.stats.hyb3 || 0 },
  { id: 'hyb5',   name: 'Hybride ascendante', desc: 'Créer une hybride directement à 3 étoiles (tours niveau 5)', goal: 1, gems: 40, prog: (s) => s.stats.hyb5 || 0 },
  { id: 'g10',   name: 'Habitué',         desc: 'Lancer 10 parties',        goal: 10,   gems: 5,  prog: (s) => s.stats.games },
];

/* =====================================================================
   GÉNÉRATION DES VAGUES (une formule pour tous les mondes)
   ===================================================================== */
function rng(seed) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}
// Définition d'une tour (normale ou hybride)
const towerDef = (type) => CONFIG.towers[type] || CONFIG.hybrids[type];
// Recette de fusion pour deux types de tours différents (ou undefined)
function findRecipe(a, b) {
  for (const id of Object.keys(CONFIG.hybrids)) {
    const h = CONFIG.hybrids[id];
    if ((h.a === a && h.b === b) || (h.a === b && h.b === a)) return id;
  }
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* Défi du jour : la date (locale) choisit le monde, la graine des cartes et une règle spéciale.
   Tout le monde a donc la même partie toute la journée. */
const DAILY_RULES = [
  { id: 'nogat',  name: 'Sans Gatling',  desc: 'La tour Gatling est interdite.', ban: 'rapide' },
  { id: 'poor',   name: 'Fauchés',       desc: 'Tu commences avec 40 % d\'or en moins.', goldMul: 0.6 },
  { id: 'tough',  name: 'Colosses',      desc: 'Les ennemis ont 30 % de vie en plus.', hpMul: 1.3 },
  { id: 'fragile',name: 'Cœur fragile',  desc: 'Le château n\'a que la moitié des vies.', livesMul: 0.5 },
  { id: 'fast',   name: 'Course folle',  desc: 'Les ennemis avancent 20 % plus vite.', speedMul: 1.2 },
];
const DAILY_REWARD = { base: 15, perStar: 5 };
function dailyChallenge(key) {
  let h = 2166136261;
  for (const ch of key) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; h = Math.imul(h, 3266489917) >>> 0; h ^= h >>> 16; h >>>= 0;
  const worlds = CONFIG.worlds.map((w, i) => i).filter((i) => CONFIG.worlds[i].waves !== Infinity);
  return { key, world: worlds[h % worlds.length], seed: h, rule: DAILY_RULES[(h >>> 8) % DAILY_RULES.length] };
}

function isBossWave(wd, n) {
  return wd.waves === Infinity ? n % 10 === 0 : n === wd.waves;
}

// Renvoie la liste de groupes { type, count, interval, delay } de la vague n (1, 2, 3…)
function genWave(wd, n) {
  const rnd = rng(wd.seed * 977 + n * 31);
  const endlessN = wd.waves === Infinity;
  let pool = wd.roster.filter(([, from]) => from <= n).map(([t]) => t);
  if (endlessN && n > 12) { const minCost = Math.min(4, 1 + (n - 12) * 0.25), big = pool.filter((t) => CONFIG.enemies[t].cost >= minCost); if (big.length >= 3) pool = big; }   // infini : de moins en moins de petites créatures, de plus en plus de costauds (la vie à l'unité monte vague après vague)
  const fresh = wd.roster.filter(([, from]) => from === n).map(([t]) => t);
  const endless = wd.waves === Infinity;
  const budget = (4 + n * 4.2 + n * n * 0.2) * wd.diff * 1.235 *   // effectifs : ×1,3 puis −5 %
     (n <= 3 ? 0.9 : 1) * (endless ? (n <= 5 ? 0.65 + 0.07 * (n - 1) : 1 + (n - 5) * 0.08) : 1);   // infini : de plus en plus d'ennemis
  const kinds = Math.min(pool.length, n < 3 ? 1 : n < 7 ? 2 : endless && n > 25 ? 4 : 3);
  const picks = [];
  if (fresh.length && n > 1) picks.push(fresh[0]);
  while (picks.length < kinds) {
    const t = pool[Math.floor(rnd() * pool.length)];
    if (!picks.includes(t)) picks.push(t);
  }
  const groups = [];
  const shares = picks.length === 1 ? [1] : picks.length === 2 ? [0.55, 0.45] : picks.length === 3 ? [0.4, 0.32, 0.28] : [0.3, 0.27, 0.23, 0.2];
  picks.forEach((t, i) => {
    const def = CONFIG.enemies[t];
    const count = Math.max(2, Math.round((budget * shares[i]) / def.cost));
    const interval = clamp((def.cost * 0.3 + 0.28 - n * 0.01) * 0.55, 0.12, 0.85);   // ennemis plus collés : ils arrivent en paquets serrés
    groups.push({ type: t, count, interval, delay: i ? 0.6 : 0 });
  });
  if (isBossWave(wd, n)) groups.push({ type: wd.boss, count: 1, interval: 1, delay: 3 });
  return groups;
}

// Résumé lisible d'une vague : « 8 Gelée · 4 Éclaireur »
function waveSummary(wd, n, mul = 1) {   // mul : multiplicateur de nombre de la difficulté (les boss n'en dépendent pas)
  return genWave(wd, n).map((g) => (CONFIG.enemies[g.type].boss ? g.count : Math.ceil(g.count * mul)) + ' ' + CONFIG.enemies[g.type].name).join(' · ');
}
