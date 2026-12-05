'use strict';

/* =====================================================================
   RÉGLAGES DU JEU — modifiez librement ces valeurs.
   Les distances (portée, vitesse, rayon) sont en cases.
   Les cadences sont en secondes entre deux tirs (plus petit = plus rapide).
   ===================================================================== */
const CONFIG = {
  startGold: 150,          // or au départ
  startLives: 20,          // vies au départ
  sellRefund: 0.6,         // part de l'or récupérée à la vente (0.6 = 60 %)
  maxLevel: 3,             // niveau maximum d'une tour (fusions)
  waveBonusGold: 15,       // or gagné à la fin d'une vague…
  waveBonusGoldPerWave: 5, // …plus ce montant × numéro de vague
  scorePerWave: 100,       // points par vague terminée
  scorePerLifeAtVictory: 50, // points par vie restante en cas de victoire
  hpGrowthPerWave: 0.33,   // +33 % de points de vie par vague (sauf boss)

  towers: {
    rapide: {
      name: 'Rapide', cost: 50, color: '#3fa7ff',
      description: 'Tire très vite sur une seule cible.',
      levels: [
        { damage: 5,  rate: 0.30, range: 2.4 },
        { damage: 11, rate: 0.25, range: 2.7 },
        { damage: 24, rate: 0.20, range: 3.0 },
      ],
    },
    explosive: {
      name: 'Explosive', cost: 70, color: '#ff7a2f',
      description: 'Obus qui touchent tous les ennemis proches.',
      levels: [
        { damage: 28,  rate: 1.4,  range: 2.6, splash: 0.9 },
        { damage: 70,  rate: 1.25, range: 2.9, splash: 1.1 },
        { damage: 160, rate: 1.1,  range: 3.2, splash: 1.35 },
      ],
    },
    ralentissante: {
      name: 'Ralentissante', cost: 60, color: '#6fe3d8',
      description: 'Ralentit les ennemis touchés.',
      levels: [
        { damage: 3,  rate: 0.9, range: 2.3, slow: 0.35, slowTime: 1.5 },
        { damage: 8,  rate: 0.8, range: 2.6, slow: 0.50, slowTime: 2.0 },
        { damage: 18, rate: 0.7, range: 2.9, slow: 0.65, slowTime: 2.5, slowSplash: 0.9 },
      ],
    },
  },

  // armor : dégâts retirés à chaque coup (un coup fait toujours au moins 25 % de ses dégâts)
  // slowResist : 0 = ralenti normalement, 1 = insensible au ralentissement
  enemies: {
    normal:    { name: 'Normal',    hp: 45,   speed: 1.3,  armor: 0, gold: 4,   score: 10,   livesCost: 1,  radius: 0.27, slowResist: 0 },
    rapide:    { name: 'Rapide',    hp: 30,   speed: 2.3,  armor: 0, gold: 4,   score: 15,   livesCost: 1,  radius: 0.22, slowResist: 0 },
    resistant: { name: 'Résistant', hp: 140,  speed: 0.85, armor: 5, gold: 9,   score: 25,   livesCost: 2,  radius: 0.32, slowResist: 0.2 },
    boss:      { name: 'Boss',      hp: 9000, speed: 0.5,  armor: 12, gold: 150, score: 1000, livesCost: 15, radius: 0.48, slowResist: 0.5, noScale: true },
  },

  // Chaque vague = liste de groupes joués l'un après l'autre.
  // count : nombre d'ennemis, interval : secondes entre deux, delay : pause avant le groupe
  waves: [
    [{ type: 'normal', count: 8, interval: 1.0 }],
    [{ type: 'normal', count: 10, interval: 0.9 }, { type: 'rapide', count: 4, interval: 0.8, delay: 2 }],
    [{ type: 'normal', count: 8, interval: 0.8 }, { type: 'rapide', count: 8, interval: 0.6, delay: 2 }],
    [{ type: 'resistant', count: 4, interval: 1.6 }, { type: 'normal', count: 10, interval: 0.7, delay: 2 }],
    [{ type: 'rapide', count: 14, interval: 0.45 }, { type: 'resistant', count: 4, interval: 1.4, delay: 2 }],
    [{ type: 'normal', count: 15, interval: 0.6 }, { type: 'resistant', count: 6, interval: 1.2, delay: 1 }],
    [{ type: 'rapide', count: 18, interval: 0.4 }, { type: 'normal', count: 12, interval: 0.5, delay: 2 }],
    [{ type: 'resistant', count: 10, interval: 1.0 }, { type: 'rapide', count: 12, interval: 0.4, delay: 2 }],
    [{ type: 'normal', count: 20, interval: 0.4 }, { type: 'resistant', count: 10, interval: 0.9, delay: 1 }, { type: 'rapide', count: 15, interval: 0.35, delay: 1 }],
    [{ type: 'resistant', count: 8, interval: 1.0 }, { type: 'rapide', count: 12, interval: 0.4, delay: 1 }, { type: 'boss', count: 1, interval: 1, delay: 3 }],
  ],

  // Carte : 10 × 8 cases. Le chemin passe par ces cases (colonne, ligne), dans l'ordre.
  cols: 10,
  rows: 8,
  path: [[-1, 1], [2, 1], [2, 5], [5, 5], [5, 2], [8, 2], [8, 6], [10, 6]],
};

/* =====================================================================
   CONSTANTES & OUTILS
   ===================================================================== */
const TILE = 64;
const COLS = CONFIG.cols, ROWS = CONFIG.rows;
const W = COLS * TILE, H = ROWS * TILE;
const BEST_KEY = 'towerFusion.bestScore';
const TOWER_TYPES = Object.keys(CONFIG.towers);

const $ = (id) => document.getElementById(id);

// En portrait (téléphone tenu droit), la carte est affichée tournée d'un quart de tour.
// La logique reste en coordonnées « carte » ; seuls l'affichage et le toucher sont convertis.
let ROT = false;
let VW = W, VH = H;                 // taille logique de la vue
const localAngle = (a) => (ROT ? a + Math.PI / 2 : a);
const toLocalDir = (dx, dy) => (ROT ? [-dy, dx] : [dx, dy]);
// Repère « debout » à l'écran centré sur (x, y) de la carte
function upright(c, x, y) { c.save(); c.translate(x, y); if (ROT) c.rotate(-Math.PI / 2); }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;

function loadBest() {
  try { return parseInt(localStorage.getItem(BEST_KEY), 10) || 0; } catch (e) { return 0; }
}
function saveBest(v) {
  try { localStorage.setItem(BEST_KEY, String(v)); } catch (e) { /* stockage indisponible */ }
}

// Générateur pseudo-aléatoire déterministe (décor identique à chaque partie)
function rng(seed) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function polygon(c, x, y, r, n, rot) {
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2;
    c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.closePath();
}

/* =====================================================================
   CHEMIN
   ===================================================================== */
const PATH_PTS = CONFIG.path.map(([x, y]) => ({ x: x + 0.5, y: y + 0.5 }));
const PATH_SEGS = [];
let PATH_LEN = 0;
for (let i = 0; i < PATH_PTS.length - 1; i++) {
  const a = PATH_PTS[i], b = PATH_PTS[i + 1];
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  PATH_SEGS.push({ a, b, len, start: PATH_LEN });
  PATH_LEN += len;
}
const PATH_TILES = new Set();
for (let i = 0; i < CONFIG.path.length - 1; i++) {
  let [x, y] = CONFIG.path[i];
  const [x2, y2] = CONFIG.path[i + 1];
  const dx = Math.sign(x2 - x), dy = Math.sign(y2 - y);
  while (true) {
    if (x >= 0 && y >= 0 && x < COLS && y < ROWS) PATH_TILES.add(x + ',' + y);
    if (x === x2 && y === y2) break;
    x += dx; y += dy;
  }
}
function pathPos(d) {
  d = clamp(d, 0, PATH_LEN);
  for (const s of PATH_SEGS) {
    if (d <= s.start + s.len) {
      const t = (d - s.start) / s.len;
      return { x: s.a.x + (s.b.x - s.a.x) * t, y: s.a.y + (s.b.y - s.a.y) * t, dx: (s.b.x - s.a.x) / s.len, dy: (s.b.y - s.a.y) / s.len };
    }
  }
  const s = PATH_SEGS[PATH_SEGS.length - 1];
  return { x: s.b.x, y: s.b.y, dx: 1, dy: 0 };
}
const isPath = (x, y) => PATH_TILES.has(x + ',' + y);
const inGrid = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;

/* =====================================================================
   ÉTAT DE LA PARTIE
   ===================================================================== */
let S = null;          // état courant
let bestScore = loadBest();

function newGame() {
  S = {
    mode: 'build',     // 'menu' | 'build' | 'wave' | 'victory' | 'defeat'
    gold: CONFIG.startGold,
    lives: CONFIG.startLives,
    score: 0,
    wave: 0,
    time: 0,
    waveTime: 0,
    spawnQueue: [],
    towers: [],
    grid: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
    enemies: [],
    projectiles: [],
    particles: [],
    texts: [],
    nextId: 1,
    speed: 1,
    paused: false,
    selected: null,    // tour sélectionnée (panneau d'infos)
    armed: null,       // type de tour choisi par simple toucher dans la boutique
  };
  drag = null;
  updateHud();
  hideInfo();
  refreshShop();
}

function towerStats(t) { return CONFIG.towers[t.type].levels[t.level - 1]; }

/* =====================================================================
   VAGUES
   ===================================================================== */
function startWave() {
  if (!S || S.mode !== 'build' || S.wave >= CONFIG.waves.length) return;
  S.wave++;
  S.mode = 'wave';
  S.waveTime = 0;
  S.spawnQueue = [];
  const groups = CONFIG.waves[S.wave - 1];
  let t = 0;
  for (const g of groups) {
    t += g.delay || 0;
    for (let i = 0; i < g.count; i++) {
      S.spawnQueue.push({ time: t, type: g.type });
      t += g.interval;
    }
  }
  S.spawnQueue.sort((a, b) => a.time - b.time);
  if (groups.some((g) => g.type === 'boss')) toast('Attention : le boss arrive !');
  else toast('Vague ' + S.wave + ' !');
  updateHud();
}

function spawnEnemy(type) {
  const def = CONFIG.enemies[type];
  const scale = def.noScale ? 1 : 1 + CONFIG.hpGrowthPerWave * (S.wave - 1);
  const hp = Math.round(def.hp * scale);
  const p = pathPos(0);
  S.enemies.push({
    id: S.nextId++, type, def, hp, maxHp: hp, dist: 0, x: p.x, y: p.y, dx: p.dx, dy: p.dy,
    slowAmt: 0, slowUntil: 0, hitFlash: 0, dead: false, wobble: Math.random() * 6,
  });
}

function endWave() {
  const bonus = CONFIG.waveBonusGold + CONFIG.waveBonusGoldPerWave * S.wave;
  S.gold += bonus;
  S.score += CONFIG.scorePerWave * S.wave;
  if (S.wave >= CONFIG.waves.length) {
    endGame(true);
    return;
  }
  S.mode = 'build';
  toast('Vague ' + S.wave + ' terminée ! +' + bonus + ' or');
  updateHud();
  refreshShop();
}

function endGame(win) {
  if (win) S.score += S.lives * CONFIG.scorePerLifeAtVictory;
  S.mode = win ? 'victory' : 'defeat';
  drag = null;
  S.armed = null;
  hideInfo();
  const isRecord = S.score > bestScore;
  if (isRecord) { bestScore = S.score; saveBest(bestScore); }
  updateHud();
  refreshShop();
  const title = $('end-title');
  title.textContent = win ? 'Victoire !' : 'Défaite…';
  title.className = win ? 'win' : 'lose';
  $('end-text').textContent = win
    ? 'Le château a tenu les 10 vagues avec ' + S.lives + ' vie' + (S.lives > 1 ? 's' : '') + ' restante' + (S.lives > 1 ? 's' : '') + '.'
    : 'Les ennemis ont percé tes défenses à la vague ' + S.wave + '.';
  $('end-score').textContent = S.score;
  $('best-end').textContent = bestScore;
  $('new-record').hidden = !isRecord;
  setTimeout(() => { $('screen-end').hidden = false; }, 600);
}

/* =====================================================================
   MISE À JOUR (logique)
   ===================================================================== */
function update(dt) {
  S.time += dt;

  if (S.mode === 'wave') {
    S.waveTime += dt;
    while (S.spawnQueue.length && S.spawnQueue[0].time <= S.waveTime) {
      spawnEnemy(S.spawnQueue.shift().type);
    }
  }

  // Ennemis
  for (const e of S.enemies) {
    if (e.dead) continue;
    let sp = e.def.speed;
    if (e.slowUntil > S.time) sp *= 1 - e.slowAmt * (1 - e.def.slowResist);
    e.dist += sp * dt;
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    const p = pathPos(e.dist);
    e.x = p.x; e.y = p.y; e.dx = p.dx; e.dy = p.dy;
    if (e.dist >= PATH_LEN) {
      e.dead = true;
      e.escaped = true;
      if (S.mode === 'wave' || S.mode === 'build') {
        S.lives = Math.max(0, S.lives - e.def.livesCost);
        const ep = pathPos(PATH_LEN - 0.8);
        addText(ep.x, ep.y, '-' + e.def.livesCost + ' ♥', '#ff5a6a');
        updateHud();
      }
    }
  }

  // Tours
  for (const t of S.towers) {
    const st = towerStats(t);
    t.cd -= dt;
    t.flash = Math.max(0, t.flash - dt);
    t.mergeFx = Math.max(0, t.mergeFx - dt);
    if (drag && drag.tower === t) continue;
    const cx = t.x + 0.5, cy = t.y + 0.5;
    let target = null, best = -1;
    const r2 = st.range * st.range;
    for (const e of S.enemies) {
      if (e.dead) continue;
      if (dist2(cx, cy, e.x, e.y) <= r2 && e.dist > best) { best = e.dist; target = e; }
    }
    if (!target) continue;
    const want = Math.atan2(target.y - cy, target.x - cx);
    let diff = ((want - t.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    t.angle += clamp(diff, -12 * dt, 12 * dt);
    t.angle = Math.atan2(Math.sin(t.angle), Math.cos(t.angle));
    if (t.cd <= 0) {
      t.cd = st.rate;
      t.flash = 0.08;
      fire(t, target, st);
    }
  }

  // Projectiles
  for (const p of S.projectiles) {
    if (p.target && !p.target.dead) { p.tx = p.target.x; p.ty = p.target.y; }
    const d = Math.hypot(p.tx - p.x, p.ty - p.y);
    const step = p.speed * dt;
    if (d <= step) { p.x = p.tx; p.y = p.ty; hit(p); p.done = true; }
    else { p.x += ((p.tx - p.x) / d) * step; p.y += ((p.ty - p.y) / d) * step; }
    p.age += dt;
  }

  // Effets
  for (const q of S.particles) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.92; q.vy *= 0.92; }
  for (const q of S.texts) { q.life -= dt; q.rise += 0.6 * dt; }

  S.enemies = S.enemies.filter((e) => !e.dead);
  S.projectiles = S.projectiles.filter((p) => !p.done);
  S.particles = S.particles.filter((q) => q.life > 0);
  S.texts = S.texts.filter((q) => q.life > 0);

  if ((S.mode === 'wave' || S.mode === 'build') && S.lives <= 0) { endGame(false); return; }
  if (S.mode === 'wave' && S.spawnQueue.length === 0 && S.enemies.length === 0) endWave();
}

function fire(t, target, st) {
  const cx = t.x + 0.5 + Math.cos(t.angle) * 0.3, cy = t.y + 0.5 + Math.sin(t.angle) * 0.3;
  const speeds = { rapide: 14, explosive: 6.5, ralentissante: 9 };
  S.projectiles.push({
    kind: t.type, level: t.level, x: cx, y: cy, tx: target.x, ty: target.y, target,
    speed: speeds[t.type], st, age: 0,
  });
}

function hit(p) {
  const st = p.st;
  if (p.kind === 'rapide') {
    if (p.target && !p.target.dead) damage(p.target, st.damage);
    burst(p.x, p.y, '#bfe3ff', 3, 1.5, 0.2);
  } else if (p.kind === 'explosive') {
    const r2 = st.splash * st.splash;
    for (const e of S.enemies) if (!e.dead && dist2(p.x, p.y, e.x, e.y) <= r2) damage(e, st.damage);
    burst(p.x, p.y, '#ffb347', 14, 3.5, 0.45);
    burst(p.x, p.y, '#ff5a2a', 8, 2.2, 0.35);
    S.particles.push({ ring: true, x: p.x, y: p.y, r: st.splash, life: 0.3, max: 0.3, color: '#ffcf7a', vx: 0, vy: 0 });
  } else {
    const targets = [];
    if (st.slowSplash) {
      const r2 = st.slowSplash * st.slowSplash;
      for (const e of S.enemies) if (!e.dead && dist2(p.x, p.y, e.x, e.y) <= r2) targets.push(e);
      S.particles.push({ ring: true, x: p.x, y: p.y, r: st.slowSplash, life: 0.35, max: 0.35, color: '#9ff5ee', vx: 0, vy: 0 });
    } else if (p.target && !p.target.dead) targets.push(p.target);
    for (const e of targets) {
      damage(e, st.damage);
      if (e.slowUntil <= S.time || st.slow >= e.slowAmt) e.slowAmt = st.slow;
      e.slowUntil = S.time + st.slowTime;
    }
    burst(p.x, p.y, '#aef7f0', 6, 2, 0.3);
  }
}

function damage(e, amount) {
  if (e.dead) return;
  const dealt = Math.max(amount * 0.25, amount - e.def.armor);
  e.hp -= dealt;
  e.hitFlash = 0.08;
  if (e.hp <= 0) {
    e.dead = true;
    S.gold += e.def.gold;
    S.score += e.def.score;
    addText(e.x, e.y, '+' + e.def.gold, '#ffcb3d');
    burst(e.x, e.y, enemyColor(e.type), e.type === 'boss' ? 40 : 10, e.type === 'boss' ? 4 : 2.5, 0.5);
    updateHud();
    refreshShop();
  }
}

function burst(x, y, color, n, spd, life) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = spd * (0.4 + Math.random() * 0.6);
    S.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: life * (0.6 + Math.random() * 0.4), max: life, color, size: 0.04 + Math.random() * 0.05 });
  }
}
function addText(x, y, text, color) { S.texts.push({ x, y, text, color, rise: 0.3, life: 1, max: 1 }); }

/* =====================================================================
   CONSTRUCTION, FUSION, VENTE
   ===================================================================== */
function canPlay() { return S && (S.mode === 'build' || S.mode === 'wave') && !S.paused; }

// Que se passe-t-il si on lâche à la case (x, y) ?
function evaluateDrop(src, x, y) {
  if (!inGrid(x, y)) return { ok: false };
  if (isPath(x, y)) return { ok: false, reason: 'Impossible de construire sur le chemin' };
  const there = S.grid[y][x];
  if (src.kind === 'shop') {
    const def = CONFIG.towers[src.type];
    if (S.gold < def.cost) return { ok: false, reason: 'Pas assez d\'or' };
    if (!there) return { ok: true, action: 'place' };
    if (there.type === src.type && there.level === 1) return { ok: true, action: 'merge', target: there };
    return { ok: false, reason: there.type === src.type ? 'Fusion : il faut deux tours de même niveau' : 'Fusion : il faut deux tours identiques' };
  }
  const t = src.tower;
  if (there === t) return { ok: false, same: true };
  if (!there) return { ok: true, action: 'move' };
  if (there.type !== t.type) return { ok: false, reason: 'Fusion : il faut deux tours identiques' };
  if (there.level !== t.level) return { ok: false, reason: 'Fusion : il faut deux tours de même niveau' };
  if (there.level >= CONFIG.maxLevel) return { ok: false, reason: 'Niveau maximum déjà atteint' };
  return { ok: true, action: 'merge', target: there };
}

function applyDrop(src, x, y) {
  const r = evaluateDrop(src, x, y);
  if (!r.ok) { if (r.reason) toast(r.reason); return false; }
  if (src.kind === 'shop') {
    const def = CONFIG.towers[src.type];
    S.gold -= def.cost;
    if (r.action === 'place') {
      const t = { id: S.nextId++, type: src.type, level: 1, x, y, cd: 0, angle: -Math.PI / 2, spent: def.cost, flash: 0, mergeFx: 0 };
      S.towers.push(t);
      S.grid[y][x] = t;
      burst(x + 0.5, y + 0.5, '#d9e3f5', 8, 1.6, 0.35);
    } else {
      mergeInto(r.target, def.cost);
    }
  } else {
    const t = src.tower;
    if (r.action === 'move') {
      S.grid[t.y][t.x] = null;
      t.x = x; t.y = y;
      S.grid[y][x] = t;
      burst(x + 0.5, y + 0.5, '#d9e3f5', 6, 1.4, 0.3);
    } else {
      S.grid[t.y][t.x] = null;
      S.towers = S.towers.filter((o) => o !== t);
      if (S.selected === t) hideInfo();
      mergeInto(r.target, t.spent);
    }
  }
  updateHud();
  refreshShop();
  return true;
}

function mergeInto(target, addedValue) {
  target.level++;
  target.spent += addedValue;
  target.mergeFx = 0.6;
  target.cd = Math.min(target.cd, 0.2);
  const cx = target.x + 0.5, cy = target.y + 0.5;
  burst(cx, cy, '#ffe27a', 22, 3, 0.6);
  burst(cx, cy, CONFIG.towers[target.type].color, 12, 2.2, 0.5);
  S.particles.push({ ring: true, x: cx, y: cy, r: 1.1, life: 0.5, max: 0.5, color: '#ffe27a', vx: 0, vy: 0 });
  toast('Fusion ! ' + CONFIG.towers[target.type].name + ' niveau ' + target.level);
  if (S.selected === target) showInfo(target);
}

function sellTower(t) {
  const value = Math.floor(t.spent * CONFIG.sellRefund);
  S.gold += value;
  S.grid[t.y][t.x] = null;
  S.towers = S.towers.filter((o) => o !== t);
  addText(t.x + 0.5, t.y + 0.5, '+' + value, '#ffcb3d');
  burst(t.x + 0.5, t.y + 0.5, '#9aa6bf', 10, 2, 0.4);
  hideInfo();
  updateHud();
  refreshShop();
}

/* =====================================================================
   DESSIN
   ===================================================================== */
const canvas = $('game');
const ctx = canvas.getContext('2d');
let bgCanvas = null;

function enemyColor(type) {
  return { normal: '#e8505b', rapide: '#ffd23f', resistant: '#8d99ae', boss: '#9b5de5' }[type];
}

function buildBackground() {
  const k = 2;
  bgCanvas = document.createElement('canvas');
  bgCanvas.width = W * k; bgCanvas.height = H * k;
  const c = bgCanvas.getContext('2d');
  c.scale(k, k);
  const rand = rng(7);

  // Herbe en damier doux
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    c.fillStyle = (x + y) % 2 ? '#5f9e4c' : '#67a853';
    c.fillRect(x * TILE, y * TILE, TILE, TILE);
  }
  // Touffes d'herbe et fleurs
  for (let i = 0; i < 140; i++) {
    const x = rand() * W, y = rand() * H;
    const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
    if (isPath(tx, ty)) continue;
    const r = rand();
    if (r < 0.7) {
      c.strokeStyle = 'rgba(40,90,35,0.55)'; c.lineWidth = 1.5;
      // brins d'herbe dessinés « vers le haut » de l'écran
      const pt = (sx, sy) => (ROT ? [x + sy, y - sx] : [x + sx, y + sy]);
      c.beginPath();
      c.moveTo(...pt(-3, 0)); c.lineTo(...pt(-4, -6));
      c.moveTo(...pt(0, 0)); c.lineTo(...pt(0, -8));
      c.moveTo(...pt(3, 0)); c.lineTo(...pt(5, -5));
      c.stroke();
    } else if (r < 0.88) {
      c.fillStyle = ['#fff6d5', '#ffd6e8', '#fce38a'][Math.floor(rand() * 3)];
      for (let j = 0; j < 5; j++) {
        const a = (j / 5) * Math.PI * 2;
        c.beginPath(); c.arc(x + Math.cos(a) * 2.5, y + Math.sin(a) * 2.5, 2, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = '#e8a33d'; c.beginPath(); c.arc(x, y, 1.6, 0, Math.PI * 2); c.fill();
    } else {
      c.fillStyle = '#8a9099';
      c.beginPath(); c.ellipse(x, y, 5, 3.5, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#a9b0ba';
      c.beginPath(); c.ellipse(x - 1, y - 1, 3, 2, 0, 0, Math.PI * 2); c.fill();
    }
  }
  // Chemin (bordure foncée puis terre)
  const pts = PATH_PTS.map((p) => [p.x * TILE, p.y * TILE]);
  const stroke = (w, col) => {
    c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'butt';
    c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke();
  };
  stroke(TILE * 0.92, '#7a5a32');
  stroke(TILE * 0.78, '#c9a46a');
  stroke(TILE * 0.5, '#d5b37b');
  // Cailloux sur le chemin
  for (let i = 0; i < 70; i++) {
    const d = rand() * PATH_LEN, p = pathPos(d), off = (rand() - 0.5) * 0.6;
    c.fillStyle = 'rgba(120,90,50,0.45)';
    c.beginPath(); c.arc((p.x - p.dy * off) * TILE, (p.y + p.dx * off) * TILE, 1.5 + rand() * 1.5, 0, Math.PI * 2); c.fill();
  }
  // Grotte d'entrée
  const s = PATH_PTS[1];
  c.fillStyle = '#3d3a45';
  c.beginPath(); c.arc(4, s.y * TILE, TILE * 0.5, -Math.PI / 2, Math.PI / 2); c.fill();
  c.fillStyle = '#1a1820';
  c.beginPath(); c.arc(0, s.y * TILE, TILE * 0.34, -Math.PI / 2, Math.PI / 2); c.fill();
}

// Château de sortie, dessiné debout à l'écran
function drawCastle(c) {
  const e = PATH_PTS[PATH_PTS.length - 1];
  upright(c, W - TILE * 0.5, e.y * TILE);
  const cx = 0, cy = 0;
  c.fillStyle = '#b8bfcc';
  c.fillRect(cx - 22, cy - 26, 44, 46);
  c.fillStyle = '#9aa2b1';
  for (let i = 0; i < 4; i++) c.fillRect(cx - 22 + i * 12, cy - 34, 8, 9);
  c.fillStyle = '#5a3d24';
  roundRect(c, cx - 9, cy - 2, 18, 22, 8); c.fill();
  c.fillStyle = '#ff5a6a';
  c.fillRect(cx - 1, cy - 52, 2, 20);
  c.beginPath(); c.moveTo(cx + 1, cy - 52); c.lineTo(cx + 16, cy - 46); c.lineTo(cx + 1, cy - 40); c.fill();
  c.restore();
}

// Dessine une tour au centre (x, y), s = taille d'une case en pixels
function drawTower(c, type, level, x, y, s, angle, time, flash) {
  const col = CONFIG.towers[type].color;
  const grow = 1 + (level - 1) * 0.08;
  // Socle
  const b = s * 0.78;
  c.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(c, x - b / 2 + s * 0.03, y - b / 2 + s * 0.06, b, b, s * 0.16); c.fill();
  c.fillStyle = '#6c7383';
  roundRect(c, x - b / 2, y - b / 2, b, b, s * 0.16); c.fill();
  c.lineWidth = s * 0.05;
  c.strokeStyle = level === 3 ? '#ffcb3d' : level === 2 ? '#d7dde8' : '#4b5161';
  c.stroke();
  c.fillStyle = '#7c8495';
  roundRect(c, x - b / 2 + s * 0.06, y - b / 2 + s * 0.06, b - s * 0.12, b - s * 0.12, s * 0.12); c.fill();

  c.save();
  c.translate(x, y);
  if (type === 'rapide') {
    c.rotate(angle);
    c.fillStyle = '#2b3445';
    const n = level, gap = s * 0.11;
    for (let i = 0; i < n; i++) {
      const oy = (i - (n - 1) / 2) * gap;
      c.fillRect(0, oy - s * 0.035, s * 0.42 * grow, s * 0.07);
    }
    if (flash > 0) {
      c.fillStyle = '#fff3b0';
      c.beginPath(); c.arc(s * 0.46 * grow, 0, s * 0.08, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = col;
    c.beginPath(); c.arc(0, 0, s * 0.22 * grow, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath(); c.arc(-s * 0.06, -s * 0.06, s * 0.08, 0, Math.PI * 2); c.fill();
  } else if (type === 'explosive') {
    c.rotate(angle);
    c.fillStyle = '#3a2a22';
    c.fillRect(0, -s * 0.09 * grow, s * 0.36 * grow, s * 0.18 * grow);
    c.fillStyle = col;
    for (let i = 0; i < level; i++) c.fillRect(s * (0.12 + i * 0.08), -s * 0.1 * grow, s * 0.04, s * 0.2 * grow);
    c.fillStyle = col;
    polygon(c, 0, 0, s * 0.25 * grow, 8, Math.PI / 8); c.fill();
    c.fillStyle = '#c9531a';
    polygon(c, 0, 0, s * 0.15 * grow, 8, Math.PI / 8); c.fill();
    c.fillStyle = '#2b1d16';
    c.beginPath(); c.arc(0, 0, s * 0.07, 0, Math.PI * 2); c.fill();
  } else {
    const pulse = 1 + Math.sin(time * 3) * 0.05;
    c.fillStyle = 'rgba(111,227,216,0.25)';
    c.beginPath(); c.arc(0, 0, s * 0.3 * grow * pulse, 0, Math.PI * 2); c.fill();
    // Éclats en orbite selon le niveau
    for (let i = 0; i < level; i++) {
      const a = time * 1.5 + (i / level) * Math.PI * 2;
      c.fillStyle = '#c8fff9';
      polygon(c, Math.cos(a) * s * 0.27, Math.sin(a) * s * 0.27, s * 0.05, 4, a);
      c.fill();
    }
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, -s * 0.26 * grow); c.lineTo(s * 0.15 * grow, 0); c.lineTo(0, s * 0.26 * grow); c.lineTo(-s * 0.15 * grow, 0);
    c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)';
    c.beginPath();
    c.moveTo(0, -s * 0.26 * grow); c.lineTo(s * 0.05, -s * 0.02); c.lineTo(-s * 0.08 * grow, 0);
    c.closePath(); c.fill();
  }
  c.restore();

  // Étoiles de niveau
  for (let i = 0; i < level; i++) {
    const px = x + (i - (level - 1) / 2) * s * 0.16, py = y + b / 2 - s * 0.02;
    c.fillStyle = '#ffcb3d';
    c.strokeStyle = '#7a5a10'; c.lineWidth = s * 0.015;
    star(c, px, py, s * 0.07); c.fill(); c.stroke();
  }
}
function star(c, x, y, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.closePath();
}

function drawEnemy(c, e, time) {
  const r = e.def.radius * TILE;
  const col = enemyColor(e.type);
  const bob = Math.sin(time * 8 + e.wobble) * 1.5;
  const [ldx, ldy] = toLocalDir(e.dx, e.dy);
  e = Object.assign({}, e, { dx: ldx, dy: ldy });
  upright(c, e.x * TILE, e.y * TILE);
  // Ombre
  c.fillStyle = 'rgba(0,0,0,0.25)';
  c.beginPath(); c.ellipse(0, r * 0.8, r * 0.9, r * 0.35, 0, 0, Math.PI * 2); c.fill();
  c.save();
  c.translate(0, bob);
  const ang = Math.atan2(e.dy, e.dx);
  if (e.type === 'normal') {
    c.fillStyle = col;
    c.beginPath(); c.ellipse(0, 0, r, r * 0.9, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.3)';
    c.beginPath(); c.ellipse(-r * 0.3, -r * 0.35, r * 0.3, r * 0.2, -0.5, 0, Math.PI * 2); c.fill();
    eyes(c, ang, r, 0.3, '#fff');
  } else if (e.type === 'rapide') {
    // traînées de vitesse
    c.strokeStyle = 'rgba(255,240,180,0.6)'; c.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      c.beginPath();
      c.moveTo(-e.dx * r * 1.2 - e.dy * i * r * 0.5, -e.dy * r * 1.2 + e.dx * i * r * 0.5);
      c.lineTo(-e.dx * r * 2.2 - e.dy * i * r * 0.5, -e.dy * r * 2.2 + e.dx * i * r * 0.5);
      c.stroke();
    }
    c.rotate(ang);
    c.fillStyle = col;
    c.beginPath(); c.moveTo(r * 1.3, 0); c.lineTo(-r, -r); c.lineTo(-r * 0.5, 0); c.lineTo(-r, r); c.closePath(); c.fill();
    c.fillStyle = '#2b2b2b';
    c.beginPath(); c.arc(r * 0.35, 0, r * 0.2, 0, Math.PI * 2); c.fill();
  } else if (e.type === 'resistant') {
    c.fillStyle = '#5c6677';
    polygon(c, 0, 0, r * 1.05, 6, 0); c.fill();
    c.fillStyle = col;
    polygon(c, 0, 0, r * 0.85, 6, 0); c.fill();
    c.fillStyle = '#5c6677';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      c.beginPath(); c.arc(Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65, r * 0.08, 0, Math.PI * 2); c.fill();
    }
    eyes(c, ang, r * 0.8, 0.25, '#ffdf6b');
  } else {
    // Boss : grosse créature à couronne
    c.fillStyle = '#6a3aa8';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + time;
      c.beginPath();
      c.moveTo(Math.cos(a - 0.15) * r * 0.9, Math.sin(a - 0.15) * r * 0.9);
      c.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25);
      c.lineTo(Math.cos(a + 0.15) * r * 0.9, Math.sin(a + 0.15) * r * 0.9);
      c.fill();
    }
    c.fillStyle = col;
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.2)';
    c.beginPath(); c.ellipse(-r * 0.3, -r * 0.4, r * 0.35, r * 0.2, -0.5, 0, Math.PI * 2); c.fill();
    eyes(c, ang, r, 0.22, '#ffef9f', true);
    // couronne
    c.fillStyle = '#ffcb3d';
    c.beginPath();
    c.moveTo(-r * 0.5, -r * 0.75); c.lineTo(-r * 0.5, -r * 1.15); c.lineTo(-r * 0.25, -r * 0.95);
    c.lineTo(0, -r * 1.25); c.lineTo(r * 0.25, -r * 0.95); c.lineTo(r * 0.5, -r * 1.15); c.lineTo(r * 0.5, -r * 0.75);
    c.closePath(); c.fill();
  }
  // Effet ralenti
  if (e.slowUntil > S.time) {
    c.strokeStyle = 'rgba(160,245,240,0.85)'; c.lineWidth = 2;
    c.beginPath(); c.arc(0, 0, r * 1.15, 0, Math.PI * 2); c.stroke();
  }
  if (e.hitFlash > 0) {
    c.fillStyle = 'rgba(255,255,255,0.45)';
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  // Barre de vie
  if (e.hp < e.maxHp) {
    const bw = Math.max(26, r * 2), bh = e.type === 'boss' ? 6 : 4;
    const bx = -bw / 2, by = -r - 12 + bob;
    c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    const f = clamp(e.hp / e.maxHp, 0, 1);
    c.fillStyle = f > 0.5 ? '#5fd17a' : f > 0.25 ? '#ffcb3d' : '#ff5a5a';
    c.fillRect(bx, by, bw * f, bh);
  }
  c.restore();
}
function eyes(c, ang, r, size, color, angry) {
  const lx = Math.cos(ang) * r * 0.3, ly = Math.sin(ang) * r * 0.3;
  for (const side of [-1, 1]) {
    const ex = lx + Math.cos(ang + Math.PI / 2) * side * r * 0.32, ey = ly + Math.sin(ang + Math.PI / 2) * side * r * 0.32 - r * 0.1;
    c.fillStyle = color;
    c.beginPath(); c.arc(ex, ey, r * size, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1b1b24';
    c.beginPath(); c.arc(ex + Math.cos(ang) * r * size * 0.4, ey + Math.sin(ang) * r * size * 0.4, r * size * 0.5, 0, Math.PI * 2); c.fill();
    if (angry) {
      c.strokeStyle = '#2a1640'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(ex - r * 0.2, ey - r * 0.25 - side * r * 0.06); c.lineTo(ex + r * 0.2, ey - r * 0.25 + side * r * 0.06); c.stroke();
    }
  }
}

function drawRange(cx, cy, range, color) {
  ctx.fillStyle = color + '22';
  ctx.strokeStyle = color + 'aa';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.arc(cx * TILE, cy * TILE, range * TILE, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.setLineDash([]);
}

function render() {
  const time = performance.now() / 1000;
  ctx.drawImage(bgCanvas, 0, 0, W, H);
  drawCastle(ctx);
  if (!S) return;

  // Aide visuelle pendant un glisser : cases libres et tours fusionnables
  const dragSrc = drag && drag.moved ? drag : (S.armed ? { kind: 'shop', type: S.armed } : null);
  if (dragSrc) {
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const r = evaluateDrop(dragSrc, x, y);
      if (r.ok && r.action === 'merge') {
        const pulse = 0.5 + Math.sin(time * 6) * 0.25;
        ctx.strokeStyle = 'rgba(255,215,80,' + pulse + ')'; ctx.lineWidth = 4;
        roundRect(ctx, x * TILE + 3, y * TILE + 3, TILE - 6, TILE - 6, 12); ctx.stroke();
      } else if (r.ok) {
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
        ctx.fillRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
      }
    }
  }

  // Portée de la tour sélectionnée
  if (S.selected) {
    const t = S.selected;
    drawRange(t.x + 0.5, t.y + 0.5, towerStats(t).range, '#ffffff');
  }

  // Tours
  for (const t of S.towers) {
    ctx.globalAlpha = drag && drag.moved && drag.tower === t ? 0.35 : 1;
    if (t.mergeFx > 0) {
      ctx.fillStyle = 'rgba(255,226,122,' + (t.mergeFx / 0.6) * 0.6 + ')';
      ctx.beginPath(); ctx.arc((t.x + 0.5) * TILE, (t.y + 0.5) * TILE, TILE * (0.7 - t.mergeFx * 0.3), 0, Math.PI * 2); ctx.fill();
    }
    upright(ctx, (t.x + 0.5) * TILE, (t.y + 0.5) * TILE);
    drawTower(ctx, t.type, t.level, 0, 0, TILE, localAngle(t.angle), time, t.flash);
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // Ennemis (les plus avancés devant)
  const sorted = S.enemies.slice().sort((a, b) => a.y - b.y);
  for (const e of sorted) drawEnemy(ctx, e, time);

  // Projectiles
  for (const p of S.projectiles) {
    const x = p.x * TILE, y = p.y * TILE;
    if (p.kind === 'rapide') {
      ctx.fillStyle = '#e8f6ff';
      ctx.beginPath(); ctx.arc(x, y, 3 + p.level * 0.5, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'explosive') {
      const lift = Math.sin(Math.min(1, p.age * 2) * Math.PI) * 10;
      upright(ctx, x, y);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath(); ctx.ellipse(0, 4, 5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2b2b2b';
      ctx.beginPath(); ctx.arc(0, -lift, 5 + p.level, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.arc(2, -lift - 4, 2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = '#aef7f0';
      polygon(ctx, x, y, 5 + p.level, 4, p.age * 10); ctx.fill();
    }
  }

  // Particules
  for (const q of S.particles) {
    const a = clamp(q.life / q.max, 0, 1);
    if (q.ring) {
      ctx.strokeStyle = q.color; ctx.globalAlpha = a; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(q.x * TILE, q.y * TILE, q.r * TILE * (1.1 - a * 0.5), 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.fillStyle = q.color; ctx.globalAlpha = a;
      ctx.beginPath(); ctx.arc(q.x * TILE, q.y * TILE, q.size * TILE, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Textes flottants
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const q of S.texts) {
    ctx.globalAlpha = clamp(q.life / q.max * 1.5, 0, 1);
    upright(ctx, q.x * TILE, q.y * TILE);
    const ty = -q.rise * TILE;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillText(q.text, 1, ty + 1);
    ctx.fillStyle = q.color;
    ctx.fillText(q.text, 0, ty);
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // Tour en cours de glisser (fantôme)
  if (drag && drag.moved && drag.inside) {
    const type = drag.kind === 'shop' ? drag.type : drag.tower.type;
    const level = drag.kind === 'shop' ? 1 : drag.tower.level;
    const { tx, ty } = drag;
    const r = evaluateDrop(drag, tx, ty);
    if (inGrid(tx, ty)) {
      ctx.fillStyle = r.ok ? (r.action === 'merge' ? 'rgba(255,215,80,0.35)' : 'rgba(95,209,160,0.35)') : 'rgba(255,90,106,0.35)';
      ctx.fillRect(tx * TILE, ty * TILE, TILE, TILE);
      const st = CONFIG.towers[type].levels[Math.min(level + (r.action === 'merge' ? 1 : 0), CONFIG.maxLevel) - 1];
      if (r.ok) drawRange(tx + 0.5, ty + 0.5, st.range, r.action === 'merge' ? '#ffd750' : '#ffffff');
    }
    ctx.globalAlpha = 0.85;
    upright(ctx, drag.gx * TILE, drag.gy * TILE);
    drawTower(ctx, type, level, 0, 0, TILE, -Math.PI / 2, time, 0);
    ctx.restore();
    ctx.globalAlpha = 1;
    if (r.ok && r.action === 'merge') {
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillStyle = '#ffe27a'; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 3;
      const label = 'Fusion → niv. ' + (r.target.level + 1);
      ctx.textAlign = 'center';
      upright(ctx, (tx + 0.5) * TILE, (ty + 0.5) * TILE);
      ctx.strokeText(label, 0, -TILE / 2 - 6);
      ctx.fillText(label, 0, -TILE / 2 - 6);
      ctx.restore();
    }
  }

  if (S.paused && (S.mode === 'build' || S.mode === 'wave')) {
    ctx.fillStyle = 'rgba(10,14,22,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 36px system-ui, sans-serif'; ctx.textAlign = 'center';
    upright(ctx, W / 2, H / 2);
    ctx.fillText('Pause', 0, 12);
    ctx.restore();
  }
}

/* =====================================================================
   INTERFACE (HUD, boutique, panneau d'infos, messages)
   ===================================================================== */
let toastTimer = 0;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
}

function updateHud() {
  if (!S) return;
  $('gold').textContent = S.gold;
  $('lives').textContent = S.lives;
  $('wave').textContent = S.wave + '/' + CONFIG.waves.length;
  $('score').textContent = S.score;
  const btn = $('btn-wave');
  if (S.mode === 'build') {
    btn.disabled = false;
    btn.textContent = S.wave + 1 === CONFIG.waves.length ? 'Vague finale (boss)' : 'Lancer la vague ' + (S.wave + 1);
  } else {
    btn.disabled = true;
    btn.textContent = S.mode === 'wave' ? 'Vague ' + S.wave + ' en cours…' : S.mode === 'menu' ? 'Lancer la vague 1' : 'Partie terminée';
  }
  $('btn-speed').textContent = '×' + S.speed;
  $('btn-pause').textContent = S.paused ? '▶' : '❚❚';
  $('btn-pause').setAttribute('aria-label', S.paused ? 'Reprendre' : 'Pause');
}

const cards = {};
function buildShop() {
  const wrap = $('shop-cards');
  for (const type of TOWER_TYPES) {
    const def = CONFIG.towers[type];
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.type = type;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', 'Tour ' + def.name + ', ' + def.cost + ' or');
    card.title = def.description;
    const cv = document.createElement('canvas');
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.width = 44 * dpr; cv.height = 44 * dpr;
    const c = cv.getContext('2d');
    c.scale(dpr, dpr);
    drawTower(c, type, 1, 22, 22, 46, -Math.PI / 4, 0, 0);
    card.appendChild(cv);
    const txt = document.createElement('div');
    txt.className = 'card-text';
    txt.innerHTML = '<span class="card-name"></span><span class="card-cost"></span>';
    txt.firstChild.textContent = def.name;
    txt.lastChild.textContent = def.cost + ' or';
    card.appendChild(txt);
    card.addEventListener('pointerdown', (e) => onShopDown(e, type));
    wrap.appendChild(card);
    cards[type] = card;
  }
}
function refreshShop() {
  if (!S) return;
  for (const type of TOWER_TYPES) {
    const card = cards[type];
    card.classList.toggle('poor', S.gold < CONFIG.towers[type].cost);
    card.classList.toggle('armed', S.armed === type);
  }
}

function showInfo(t) {
  S.selected = t;
  const def = CONFIG.towers[t.type], st = towerStats(t);
  $('info-title').textContent = def.name + ' — niveau ' + t.level;
  let stats = 'Dégâts ' + st.damage + ' · ' + (1 / st.rate).toFixed(1) + ' tirs/s · Portée ' + st.range;
  if (st.splash) stats += ' · Zone ' + st.splash;
  if (st.slow) stats += ' · Ralentit ' + Math.round(st.slow * 100) + ' %';
  $('info-stats').textContent = stats;
  $('info-hint').textContent = t.level < CONFIG.maxLevel
    ? 'Glisse-la sur une autre tour ' + def.name + ' niv. ' + t.level + ' pour fusionner.'
    : 'Niveau maximum atteint.';
  $('btn-sell').textContent = 'Vendre +' + Math.floor(t.spent * CONFIG.sellRefund);
  $('tower-info').hidden = false;
}
function hideInfo() {
  if (S) S.selected = null;
  $('tower-info').hidden = true;
}

/* =====================================================================
   SOURIS & TACTILE (glisser-déposer)
   ===================================================================== */
let drag = null;
const DRAG_THRESHOLD = 6;          // pixels avant de considérer un glisser
const TOUCH_LIFT = 0.85;           // au doigt, la tour flotte au-dessus du doigt (en cases)

// Convertit une position à l'écran en position sur la carte (en cases).
// lift : décalage vers le haut de l'écran (en cases), pour voir la tour sous le doigt.
function toLogical(clientX, clientY, lift = 0) {
  const r = canvas.getBoundingClientRect();
  const vx = ((clientX - r.left) / r.width) * VW;
  const vy = ((clientY - r.top) / r.height) * VH - lift * TILE;
  const mx = ROT ? vy : vx, my = ROT ? H - vx : vy;
  return {
    x: mx / TILE,
    y: my / TILE,
    inside: clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom,
  };
}

function onShopDown(e, type) {
  if (!canPlay()) return;
  e.preventDefault();
  hideInfo();
  drag = { kind: 'shop', type, startX: e.clientX, startY: e.clientY, moved: false, touch: e.pointerType !== 'mouse', pointerId: e.pointerId };
}

function onCanvasDown(e) {
  if (!canPlay()) return;
  e.preventDefault();
  const p = toLogical(e.clientX, e.clientY);
  const tx = Math.floor(p.x), ty = Math.floor(p.y);
  if (!inGrid(tx, ty)) return;
  const t = S.grid[ty][tx];
  if (S.armed) {
    // Mode « toucher pour construire »
    if (applyDrop({ kind: 'shop', type: S.armed }, tx, ty)) {
      if (S.gold < CONFIG.towers[S.armed].cost) S.armed = null;
    } else if (t) {
      S.armed = null;
      showInfo(t);
    }
    refreshShop();
    return;
  }
  if (t) {
    drag = { kind: 'tower', tower: t, startX: e.clientX, startY: e.clientY, moved: false, touch: e.pointerType !== 'mouse', pointerId: e.pointerId };
  } else {
    hideInfo();
  }
}

function onPointerMove(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > DRAG_THRESHOLD) {
    drag.moved = true;
    S.armed = null;
    hideInfo();
    refreshShop();
  }
  if (drag.moved) {
    e.preventDefault();
    const p = toLogical(e.clientX, e.clientY, drag.touch ? TOUCH_LIFT : 0);
    drag.gx = p.x;
    drag.gy = p.y;
    drag.tx = Math.floor(drag.gx);
    drag.ty = Math.floor(drag.gy);
    drag.inside = p.inside;
  }
}

function onPointerUp(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  const d = drag;
  drag = null;
  if (!canPlay()) return;
  if (!d.moved) {
    if (d.kind === 'shop') {
      // Simple toucher : on « arme » la tour, puis on touche une case
      S.armed = S.armed === d.type ? null : d.type;
      if (S.armed) toast(S.gold >= CONFIG.towers[d.type].cost ? 'Touche une case pour construire' : 'Pas assez d\'or');
      if (S.armed && S.gold < CONFIG.towers[d.type].cost) S.armed = null;
      refreshShop();
    } else {
      showInfo(d.tower);
    }
    return;
  }
  if (d.inside) applyDrop(d, d.tx, d.ty);
}

function onPointerCancel(e) {
  if (drag && e.pointerId === drag.pointerId) drag = null;
}

/* =====================================================================
   TAILLE DE L'ÉCRAN
   ===================================================================== */
function resize() {
  const stage = $('stage');
  const sw = stage.clientWidth - 8, sh = stage.clientHeight - 8;
  const fitFlat = Math.min(sw / W, sh / H), fitRot = Math.min(sw / H, sh / W);
  const rot = fitRot > fitFlat * 1.05;
  if (rot !== ROT || !bgCanvas) {
    ROT = rot;
    VW = ROT ? H : W; VH = ROT ? W : H;
    drag = null;
    buildBackground();
  }
  const scale = Math.max(0.1, Math.min(sw / VW, sh / VH));
  const cssW = Math.floor(VW * scale), cssH = Math.floor(VH * scale);
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.style.width = cssW + 'px';
  canvas.style.height = cssH + 'px';
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  const k = canvas.width / VW;
  if (ROT) ctx.setTransform(0, k, -k, 0, H * k, 0);   // quart de tour : (x, y) carte → (H - y, x) écran
  else ctx.setTransform(k, 0, 0, k, 0, 0);
}

/* =====================================================================
   BOUCLE PRINCIPALE
   ===================================================================== */
let last = performance.now();
const STEP = 1 / 60;
let acc = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (S && (S.mode === 'build' || S.mode === 'wave' || S.mode === 'victory' || S.mode === 'defeat') && !S.paused) {
    acc += dt * S.speed;
    while (acc >= STEP) { update(STEP); acc -= STEP; }
  }
  render();
  requestAnimationFrame(frame);
}

/* =====================================================================
   DÉMARRAGE
   ===================================================================== */
function showStart() {
  $('best-start').textContent = bestScore;
  $('screen-start').hidden = false;
}

function init() {
  buildShop();
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 200));
  if (window.ResizeObserver) new ResizeObserver(resize).observe($('stage'));

  canvas.addEventListener('pointerdown', onCanvasDown);
  window.addEventListener('pointermove', onPointerMove, { passive: false });
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerCancel);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  $('btn-play').addEventListener('click', () => { $('screen-start').hidden = true; newGame(); });
  $('btn-replay').addEventListener('click', () => { $('screen-end').hidden = true; newGame(); });
  $('btn-wave').addEventListener('click', () => { startWave(); });
  $('btn-speed').addEventListener('click', () => { if (!S) return; S.speed = S.speed === 1 ? 2 : 1; updateHud(); });
  $('btn-pause').addEventListener('click', () => { if (!S || (S.mode !== 'build' && S.mode !== 'wave')) return; S.paused = !S.paused; drag = null; updateHud(); });
  $('btn-sell').addEventListener('click', () => { if (S && S.selected && canPlay()) sellTower(S.selected); });
  $('btn-close-info').addEventListener('click', hideInfo);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (S) { S.armed = null; refreshShop(); } hideInfo(); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && S && S.mode === 'wave') { S.paused = true; updateHud(); }
  });

  // État de fond pour le menu (carte visible derrière l'écran d'accueil)
  newGame();
  S.mode = 'menu';
  updateHud();
  showStart();
  requestAnimationFrame(frame);
}

// Accès pour le débogage dans la console du navigateur
window.TowerFusion = { CONFIG, get state() { return S; }, update, startWave, applyDrop };

init();
