'use strict';

/* =====================================================================
   LOGIQUE DU JEU : monde, chemin, vagues, ennemis, tours, sorts
   (le dessin est dans render.js, l'interface dans ui.js)
   ===================================================================== */
const dist2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;
const rand = (a, b) => a + Math.random() * (b - a);

// ---- Monde courant et chemin ----
let WORLD = CONFIG.worlds[0], WORLD_IDX = 0;
let PATH_PTS = [], PATH_SEGS = [], PATH_LEN = 0, PATH_NODES = [];
let PATH_TILES = new Set(), BLOCKS = new Set(), BLOCKS_ALL = [];   // BLOCKS_ALL : obstacles d'origine (BLOCKS perd ceux qu'on casse)
// Seconde entrée (monde avec `path2`) : voie 1 = branche + fin du chemin principal. null si le monde n'en a pas.
let LANE2 = null, BRANCH_PTS = [];
let FLY2 = null;
let FLY = { ax: 0, ay: 0, bx: 0, by: 0, len: 1 };

function setWorld(i) {
  WORLD_IDX = i;
  WORLD = CONFIG.worlds[i];
  // Chemin décalé par les cases ajoutées autour de la carte ; départ et arrivée collés aux bords
  PATH_NODES = WORLD.path.map(([x, y]) => [x + PADX, y + PADY]);
  PATH_NODES[0][0] = -1; PATH_NODES[PATH_NODES.length - 1][0] = COLS;
  PATH_PTS = PATH_NODES.map(([x, y]) => ({ x: x + 0.5, y: y + 0.5 }));
  PATH_SEGS = []; PATH_LEN = 0;
  for (let k = 0; k < PATH_PTS.length - 1; k++) {
    const a = PATH_PTS[k], b = PATH_PTS[k + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    PATH_SEGS.push({ a, b, len, start: PATH_LEN });
    PATH_LEN += len;
  }
  PATH_TILES = new Set(); LANE2 = null; BRANCH_PTS = []; FLY2 = null;
  const addTiles = (nodes) => {
    for (let k = 0; k < nodes.length - 1; k++) {
      let [x, y] = nodes[k];
      const [x2, y2] = nodes[k + 1];
      const dx = Math.sign(x2 - x), dy = Math.sign(y2 - y);
      while (true) {
        if (inGrid(x, y)) PATH_TILES.add(x + ',' + y);
        if (x === x2 && y === y2) break;
        x += dx; y += dy;
      }
    }
  };
  addTiles(PATH_NODES);
  if (WORLD.path2) {
    const br = WORLD.path2.map(([x, y]) => [x + PADX, y + PADY]); br[0][0] = -1;
    const last = br[br.length - 1], j = PATH_NODES.findIndex(([x, y]) => x === last[0] && y === last[1]);
    const nodes = br.concat(PATH_NODES.slice(j + 1));
    const pts = nodes.map(([x, y]) => ({ x: x + 0.5, y: y + 0.5 }));
    const segs = []; let len = 0;
    for (let k = 0; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1], l = Math.hypot(b.x - a.x, b.y - a.y); segs.push({ a, b, len: l, start: len }); len += l; }
    LANE2 = { pts, segs, len };
    BRANCH_PTS = br.map(([x, y]) => ({ x: x + 0.5, y: y + 0.5 }));
    addTiles(nodes);
    const fa = pts[0], fb = pts[pts.length - 1];
    FLY2 = { ax: fa.x, ay: fa.y, bx: fb.x, by: fb.y, len: Math.hypot(fb.x - fa.x, fb.y - fa.y) };
  }
  BLOCKS = new Set(WORLD.blocks.map(([x, y]) => (x + PADX) + ',' + (y + PADY)));
  BLOCKS_ALL = [...BLOCKS];
  const a = PATH_PTS[0], b = PATH_PTS[PATH_PTS.length - 1];
  FLY = { ax: a.x, ay: a.y, bx: b.x, by: b.y, len: Math.hypot(b.x - a.x, b.y - a.y) };
}
const laneLen = (e) => e.lane && LANE2 ? LANE2.len : PATH_LEN;
function pathPos(d, lane) {
  const L = lane && LANE2 ? LANE2 : { segs: PATH_SEGS, len: PATH_LEN };
  d = clamp(d, 0, L.len);
  for (const s of L.segs) {
    if (d <= s.start + s.len) {
      const t = (d - s.start) / s.len;
      return { x: s.a.x + (s.b.x - s.a.x) * t, y: s.a.y + (s.b.y - s.a.y) * t, dx: (s.b.x - s.a.x) / s.len, dy: (s.b.y - s.a.y) / s.len };
    }
  }
  const s = L.segs[L.segs.length - 1];
  return { x: s.b.x, y: s.b.y, dx: 1, dy: 0 };
}
const inGrid = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
const isPath = (x, y) => PATH_TILES.has(x + ',' + y);
const isBlocked = (x, y) => BLOCKS.has(x + ',' + y);

// Casser un obstacle (arbre, rocher…) libère la case pour une tour ; le prix augmente à chaque obstacle cassé.
const breakCost = () => 35 + 15 * ((S && S.broken) || 0);
function breakBlock(x, y) {
  if (!S || S.demo || S.tuto || !isBlocked(x, y)) return { ok: false };
  const c = breakCost();
  if (S.gold < c) return { ok: false, reason: 'Casser l\'obstacle coûte ' + c + ' or' };
  S.gold -= c; S.broken = (S.broken || 0) + 1;
  BLOCKS.delete(x + ',' + y);
  burst(x + 0.5, y + 0.5, '#8a6a3a', 22, 3, 0.7); burst(x + 0.5, y + 0.5, '#ffe27a', 10, 2, 0.5);
  S.shake = Math.max(S.shake || 0, 0.15);
  buildBackground();
  return { ok: true, cost: c };
}

/* =====================================================================
   ÉTAT DE LA PARTIE
   ===================================================================== */
let S = null;
let drag = null;

function newGame(worldIdx, demo, opts) {
  opts = opts || {};
  applyLayout(computeLayout());
  setWorld(worldIdx);
  const rules = opts.daily ? opts.daily.rule : {};
  const tier = opts.daily || demo ? 0 : (opts.tier || 0), T = demo ? CONFIG.neutralTier : CONFIG.tiers[tier];
  const lives = Math.max(1, Math.round((CONFIG.startLives + upBonus('lives')) * (rules.livesMul || 1) * T.lives));
  S = {
    mode: demo ? 'menu' : 'build', demo: !!demo,
    gold: Math.round((CONFIG.startGold + upBonus('gold') + (WORLD.bonusGold || 0)) * (rules.goldMul || 1)),
    daily: opts.daily || null, rules, tier, T,
    lives, maxLives: lives, score: 0, wave: 0, wavesDone: 0,
    risk: false, time: 0, waveTime: 0, spawnQueue: [], autoTimer: 0,
    seed: opts.seed || Math.floor(Math.random() * 1e9), cards: [], mods: {}, cardOffer: null, rerolled: false,
    hero: null, heroId: (typeof SAVE !== 'undefined' && SAVE.hero) || 'knight', buffUntil: 0, towers: [], grid: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
    ghosts: [], zones: [], enemies: [], projectiles: [], particles: [], texts: [], bolts: [], beams: [], meteors: [], rings: [], delayed: [],
    nextId: 1, speed: 1, paused: false, auto: false,
    selected: null, armed: null, casting: null, cursor: null,
    cd: { meteor: 0, freeze: 0, goldrain: 0, heal: 0 },
    goldRainUntil: 0, dmgMul: 1 + upBonus('power'), rangeMul: 1 + upBonus('vision'),
    shake: 0, flash: 0, flashColor: '#fff', gemsRun: 0, killsRun: 0, mergesRun: 0, demoTimer: 0,
  };
  S.cardRng = rng(S.seed + 17);
  const coach = document.getElementById('coach'); if (coach) coach.hidden = true;
  drag = null;
  if (demo) placeDemoTowers();
  else { SAVE.stats.games++; saveSoon(); }
  updateHud(); hideInfo(); refreshShop(); refreshSpells();
}

function placeDemoTowers() {
  const types = ['rapide', 'explosive', 'ralentissante', 'foudre', 'sniper', 'poison'];
  const r = rng(WORLD_IDX + 11);
  const spots = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (isPath(x, y) || isBlocked(x, y)) continue;
    let near = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) if (isPath(x + dx, y + dy)) near = true;
    if (near) spots.push([x, y]);
  }
  for (let i = 0; i < 6 && spots.length; i++) {
    const [x, y] = spots.splice(Math.floor(r() * spots.length), 1)[0];
    const type = types[i % types.length];
    const t = { id: S.nextId++, type, level: 1 + Math.floor(r() * 4), x, y, cd: r(), angle: -Math.PI / 2, spent: 0, flash: 0, mergeFx: 0, stun: 0, mode: 'first' };
    refreshTowerStats(t);
    S.towers.push(t); S.grid[y][x] = t;
  }
}

// Stats de base d'un type de tour à un niveau (les hybrides n'ont qu'une puissance)
function baseStats(type, level) { const d = towerDef(type); return d.stats ? (level >= 5 && d.stats5 ? d.stats5 : level <= 3 && d.stats3 ? d.stats3 : d.stats) : d.levels[level - 1]; }

const mod = (key) => (S.mods && S.mods[key]) || 0;
function refreshTowerStats(t) {
  const base = baseStats(t.type, t.level);
  // une tour hybride profite des bonus de ses deux tours d'origine
  const keys = t.hybrid ? [CONFIG.hybrids[t.type].a, CONFIG.hybrids[t.type].b, 'hybrid'] : [t.type];
  const mul = (suffix) => keys.reduce((a, key) => a * (1 + mod(key + '.' + suffix)), 1);
  const st = Object.assign({}, base);
  st.range = base.range * S.rangeMul * (1 + mod('range')) * mul('range');
  const tn = ((CONFIG.tune[t.type] || [])[t.level - 1]) || 1;       // réglage fin par tour et par niveau (CONFIG.tune)
  const hb = (t.hybrid ? CONFIG.hybridBoost : 1) * tn;       // les hybrides frappent plus fort (+15 %)
  if (base.damage) st.damage = base.damage * hb * S.dmgMul * (1 + mod('dmg')) * mul('dmg');
  if (base.dps) st.dps = base.dps * hb * S.dmgMul * (1 + mod('dmg')) * mul('dps');
  st.rate = base.rate / ((1 + mod('rate')) * mul('rate'));
  if (base.splash) st.splash = base.splash * mul('splash');
  if (base.aura) st.aura = base.aura * mul('aura');
  if (base.slowTime) st.slowTime = base.slowTime * mul('time');
  if (base.chain) st.chain = base.chain + keys.reduce((a, key) => a + mod(key + '.chain'), 0);
  t.st = st;
}

/* =====================================================================
   VAGUES
   ===================================================================== */
const totalWaves = () => WORLD.waves;

// Une vague peut être proposée en version risquée (plus dure, meilleure récompense)
function riskAvailable(n) {
  const r = CONFIG.risk;
  return !!S && !S.demo && n >= r.offset && n % r.every === r.offset % r.every && !isBossWave(WORLD, n) && n < totalWaves();
}
function startWave(risky) {
  if (!S || S.mode !== 'build' || S.wave >= totalWaves()) return;
  S.wave++;
  S.risk = !!risky && riskAvailable(S.wave);
  S.mode = 'wave';
  S.waveTime = 0;
  S.spawnQueue = [];
  const groups = genWave(WORLD, S.wave);
  let t = 0;
  for (const g of groups) {
    t += g.delay || 0;
    const isBoss = CONFIG.enemies[g.type].boss;
    let count = isBoss ? g.count : Math.ceil(g.count * S.T.count);
    if (S.risk && !isBoss) count = Math.ceil(count * CONFIG.risk.count);
    for (let i = 0; i < count; i++) { S.spawnQueue.push({ time: t, type: g.type }); t += g.interval; }
  }
  S.spawnQueue.sort((a, b) => a.time - b.time);
  const boss = groups.some((g) => CONFIG.enemies[g.type].boss);
  if (!S.demo) SFX.mood(boss ? 'boss' : S.risk ? 'risque' : 'battle');
  if (boss) { toast('Attention : un boss approche !', 'warn'); SFX.play('boss'); S.shake = 0.5; }
  else if (S.risk) { toast('Vague RISQUÉE ' + S.wave + ' !', 'warn'); SFX.play('boss'); }
  else { toast('Vague ' + S.wave); SFX.play('wave'); }
  updateHud();
}

function spawnEnemy(type, opts) {
  opts = opts || {};
  const def = CONFIG.enemies[type];
  let scale;
  if (def.boss) scale = WORLD.waves === Infinity ? Math.max(1.4, (1 + (S.wave / 10 - 1) * 1.2) * (1 + Math.max(0, S.wave - 10) * 0.06) * 1.4) : 1.5;   // boss : plus costauds (×1.5 mondes, ×1.4+ infini)
  else {
    if (WORLD.waves === Infinity) scale = 1.3 + 1.1 * (S.wave - 1);   // infini : croissance LINÉAIRE (+1,1 par vague), pas exponentielle
    else {
      scale = (1 + WORLD.hpGrowth * (S.wave - 1)) * 1.3 * Math.pow(1.07, Math.max(0, S.wave - 3));   // ×1.3 dès le début + croissance composée : les vagues durcissent vraiment
      if (S.wave > 15) scale += Math.pow(1.06, S.wave - 15) - 1;
    }
    if (S.risk) scale *= CONFIG.risk.hp;
    if (WORLD.waves === Infinity && S.wave <= 5) scale *= 0.55 + 0.09 * (S.wave - 1);   // infini : début plus doux (×0,55 → ×0,91 sur les 5 premières vagues)
  }
  if (S.rules.hpMul) scale *= S.rules.hpMul;
  scale *= 0.95;   // toutes les vagues : −5 % de PV (boss compris)
  if (S.T && !S.demo) scale *= (def.boss ? S.T.bossHp : S.T.hp);
  if (S.demo) scale = 0.3;
  const hp = Math.round(def.hp * scale);
  const e = {
    id: S.nextId++, type, def, hp, maxHp: hp, shield: def.shield ? Math.round(hp * def.shield) : 0, maxShield: 0,
    dist: opts.dist || 0, lane: opts.lane !== undefined ? opts.lane : (LANE2 ? (S.laneTick = (S.laneTick || 0) + 1) % 2 : 0), prog: 0, x: 0, y: 0, dx: 1, dy: 0, flying: !!def.flying,
    slowAmt: 0, slowUntil: 0, frozenUntil: 0, poisonDps: 0, poisonUntil: 0, hitFlash: 0, dead: false,
    wobble: Math.random() * 6, abCd: def.boss ? 6 : 0, rage: false,
  };
  if (WORLD.waves === Infinity && !def.boss && !S.demo && S.wave > 10 && !e.shield) e.shield = Math.round(hp * Math.min(1.2, (S.wave - 10) * 0.04));   // infini : bouclier croissant
  e.maxShield = e.shield; e.born = S.time;
  if (!def.boss && !S.demo && !(S.tuto)) { const w = CONFIG.waveScale, n = Math.max(0, S.wave - 1); const inf = WORLD.waves === Infinity; e.waveSpeed = 1 + Math.min(inf ? w.speedMax * 2.2 : w.speedMax, w.speed * n); e.waveArmor = Math.min(inf ? w.armorMax * 5 : w.armorMax, w.armor * n * (inf && n > 20 ? 1.5 : 1)); }   // les ennemis se durcissent de vague en vague
  placeEnemy(e);
  S.enemies.push(e);
  return e;
}

// Pouvoirs de zone des créatures de soutien : le Soigneur rend des PV aux ennemis proches,
// le Capitaine les accélère (hasteUntil, lu dans la boucle de déplacement)
function enemyAura(e, dt) {
  const A = e.def.heals, H = e.def.haste;
  if (A) {
    e.healCd = (e.healCd === undefined ? A.every : e.healCd) - dt;
    if (e.healCd <= 0) {
      e.healCd = A.every; let n = 0;
      for (const o of S.enemies) if (!o.dead && o.hp < o.maxHp && o !== e && Math.hypot(o.x - e.x, o.y - e.y) <= A.r) { o.hp = Math.min(o.maxHp, o.hp + o.maxHp * A.pct); n++; }
      if (n) S.rings.push({ x: e.x, y: e.y, r: A.r, life: 0.5, max: 0.5, color: '#5fe0a0' });
    }
  }
  if (H) for (const o of S.enemies) if (!o.dead && o !== e && Math.hypot(o.x - e.x, o.y - e.y) <= H.r) o.hasteUntil = S.time + 0.3;
}

function placeEnemy(e) {
  if (e.flying) {
    const F = e.lane && FLY2 ? FLY2 : FLY;
    const f = e.dist / F.len;
    e.prog = f;
    const dx = (F.bx - F.ax) / F.len, dy = (F.by - F.ay) / F.len;
    e.x = F.ax + dx * e.dist - dy * Math.sin(e.dist * 2 + e.wobble) * 0.12;
    e.y = F.ay + dy * e.dist + dx * Math.sin(e.dist * 2 + e.wobble) * 0.12;
    e.dx = dx; e.dy = dy;
  } else {
    const p = pathPos(e.dist, e.lane);
    e.prog = e.dist / laneLen(e);
    e.x = p.x; e.y = p.y; e.dx = p.dx; e.dy = p.dy;
  }
}

// Dégâts par seconde estimés d'une tour sur UNE cible (tirs directs + dégâts continus ; hors zones, ralentissements et critiques)
function towerDps(t) { return t.st ? statDps(t.st) : 0; }
function statDps(st) {
  let d = 0;
  if (st.damage > 0 && st.rate > 0) d += st.damage / st.rate * (st.hits || 1);
  if (st.dps > 0) d += st.dps * (st.rate > 0 && st.damage > 0 ? Math.min(1, (st.dotTime || 1) / st.rate) : 1);
  return d;
}
// Total de toute la défense (tours + gardien) et détail par type : { total, by: { nom: { n, dps } } }
function totalDps() {
  const by = {}; let total = 0;
  for (const t of [...S.towers, S.hero]) {
    if (!t || !t.st) continue;
    const d = towerDps(t); if (d <= 0) continue;
    const name = t.isHero ? 'Gardien' : towerDef(t.type).name;
    (by[name] = by[name] || { n: 0, dps: 0 }); by[name].n++; by[name].dps += d; total += d;
  }
  return { total, by };
}

// Or rapporté par un ennemi tué (partagé avec « Passer la vague »)
const killGold = (def) => Math.round(def.gold * (1 + upBonus('loot')) * (1 + mod('loot')) * (S.goldRainUntil > S.time ? 2 : 1) * S.T.gold * (WORLD.waves === Infinity ? 1.1 : 1));

/* ---- Passer une vague gagnée d'avance ----
   Le jeu ne propose « Passer » que s'il peut PROUVER la victoire avec une grande marge, en ne comptant que les dégâts
   directs des tours (moitié des tirs, armure retranchée) sur le temps où les ennemis traversent leur portée.
   Refus (prudence) : boss, soigneurs, accélérateurs, enragés, cartes à deux chemins, tutoriel, menu animé. */
const SKIP_SAFETY = 1, SKIP_MISS = 0.5;   // calibré : sur 200 parties aléatoires, aucune défense avec ratio ≥ 0,25 n'a perdu une vie (pire cas observé : 0,21)
function coverLen(cx, cy, r, pts) {       // longueur (en cases) de la ligne qui passe à moins de r du point
  let L = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], len = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(len / 0.05));
    for (let k = 0; k < n; k++) { const f = (k + 0.5) / n; if (Math.hypot(a.x + (b.x - a.x) * f - cx, a.y + (b.y - a.y) * f - cy) <= r) L += len / n; }
  }
  return L;
}
function skipEnemies(n) {                 // ennemis de la vague n (PV réels, après tous les réglages) ou null si la vague est trop spéciale
  const out = [], saved = { wave: S.wave, id: S.nextId, len: S.enemies.length };
  const probe = (type) => {
    const e = spawnEnemy(type); S.enemies.pop(); const d = e.def;
    return { hp: (e.maxHp + e.maxShield) * (1 + (d.regen || 0) * 8), v: d.speed * (S.rules.speedMul || 1) * S.T.speed * (e.waveSpeed || 1),
      armor: d.armor * S.T.armorMul + S.T.armorAdd + (e.waveArmor || 0), flying: !!d.flying };
  };
  let t = 0, last = 0, healers = 0, healRate = 0, haste = 1;
  const add = (type, count, interval) => {              // null si la créature est trop spéciale (boss, division en cascade)
    const d = CONFIG.enemies[type];
    if (d.boss) return false;
    const p = probe(type);
    if (d.enrage) p.v *= 1 + d.enrage;                    // Furie : jusqu'à ×1,9 en vitesse
    if (d.haste) haste = Math.max(haste, d.haste.mul);   // Capitaine : tous les ennemis vont plus vite
    if (d.heals) { healers += count; healRate = Math.max(healRate, d.heals.pct / d.heals.every); }
    out.push(Object.assign(p, { n: count, interval }));
    return true;
  };
  try {
    S.wave = n;
    for (const g of genWave(WORLD, n)) {
      const def = CONFIG.enemies[g.type], count = Math.ceil(g.count * S.T.count);
      if (!add(g.type, count, g.interval)) return null;
      t += g.delay || 0; last = Math.max(last, t + (count - 1) * g.interval); t += count * g.interval;
      if (def.splits) {
        if (CONFIG.enemies[def.splits].splits || !add(def.splits, count * 2, 0)) return null;
      }
    }
  } finally { S.wave = saved.wave; S.nextId = saved.id; S.enemies.length = saved.len; }
  // pire cas des soins : jusqu'à 4 soigneurs agissent sur chaque ennemi pendant 8 s ; accélération du Capitaine pour tous
  const healMul = 1 + Math.min(4, healers) * healRate * 8;
  for (const e of out) { e.hp *= healMul; e.v *= haste; }
  out.span = last;
  return out;
}
function waveRatio(n) {   // marge de sécurité (dégâts disponibles ÷ PV à abattre), 0 si la vague est trop spéciale
  let ratio = Infinity;
  if (!S || S.demo || S.tuto || S.mode !== 'build' || LANE2 || BRANCH_PTS.length || n > totalWaves() || isBossWave(WORLD, n)) return 0;
  const towers = [...S.towers, S.hero].filter((t) => t && t.st && t.st.damage > 0 && t.st.rate > 0 && !(t.stun > S.time));
  if (!towers.length) return 0;
  const ens = skipEnemies(n);
  if (!ens || !ens.length) return 0;
  for (const flying of [false, true]) {
    const grp = ens.filter((e) => e.flying === flying);
    if (!grp.length) continue;
    const pts = flying ? [{ x: FLY.ax, y: FLY.ay }, { x: FLY.bx, y: FLY.by }] : PATH_PTS;
    const armor = Math.max(...grp.map((e) => e.armor)), vmax = Math.max(...grp.map((e) => e.v)) * 1.25;
    const gap = Math.max(...grp.map((e) => e.interval * e.v)), H = grp.reduce((a, e) => a + e.n * e.hp, 0);
    const T = [];
    for (const t of towers) {
      const cov = coverLen(t.x + 0.5, t.y + 0.5, t.st.range, pts);
      if (cov > 0) T.push({ cov, dps: Math.max(t.st.damage * 0.25, t.st.damage - armor) / t.st.rate * SKIP_MISS });
    }
    const cap = T.reduce((a, x) => a + x.dps * (x.cov / vmax + (gap <= x.cov * 0.5 ? 0.4 * ens.span : 0)), 0);
    ratio = Math.min(ratio, cap / H);
    for (const e of grp) ratio = Math.min(ratio, T.reduce((a, x) => a + x.dps * x.cov / e.v, 0) / e.hp);   // même seul, l'ennemi le plus solide meurt avant la fin
  }
  return ratio;
}
const waveCertain = (n) => waveRatio(n) >= SKIP_SAFETY;
function canSkipWave() {                  // avec mémoire : recalculé seulement si la défense ou la vague change
  if (!S || S.mode !== 'build') return false;
  const sig = (t) => t.type + t.level + t.x + t.y + (t.st ? (t.st.damage || 0).toFixed(1) + (t.st.range || 0).toFixed(2) + (t.st.rate || 0).toFixed(3) : '');
  const key = (S.wave + 1) + '|' + S.towers.map(sig).join() + '|' + (S.hero ? sig(S.hero) : '') + '|' + S.lives;
  if (S.skipKey !== key) { S.skipKey = key; S.skipVal = waveCertain(S.wave + 1); }
  return S.skipVal;
}
function skipWave() {
  if (!canSkipWave()) return false;
  S.wave++; S.risk = false; S.mode = 'wave';
  for (const g of genWave(WORLD, S.wave)) {
    const def = CONFIG.enemies[g.type], count = Math.ceil(g.count * S.T.count);
    const kills = [[def, count]]; if (def.splits) kills.push([CONFIG.enemies[def.splits], count * 2]);
    for (const [d, n] of kills) { S.gold += killGold(d) * n; S.score += d.score * n; S.killsRun += n; if (S.hero) for (let i = 0; i < n; i++) heroXp(Math.ceil(d.cost)); }
  }
  endWave();
  return true;
}

function endWave() {
  if (!S.demo) { SFX.mood('build'); SFX.play('clear'); }
  const bonus = CONFIG.waveBonusGold + CONFIG.waveBonusGoldPerWave * S.wave;
  S.gold += bonus;
  S.score += CONFIG.scorePerWave * S.wave;
  S.wavesDone++;
  let riskText = '';
  if (S.risk && !S.demo) {
    const r = CONFIG.risk, rg = r.gold + r.goldPerWave * S.wave;
    S.gold += rg; S.score += CONFIG.scorePerWave * S.wave * r.score;
    addGems(r.gems); S.gemsRun += r.gems;
    riskText = ' · risque réussi : +' + rg + ' or, +' + r.gems + ' gemmes';
  }
  S.risk = false;
  if (!S.demo && S.wave % 5 === 0) { addGems(3); S.gemsRun += 3; addText(PATH_PTS[PATH_PTS.length - 1].x - 1, PATH_PTS[PATH_PTS.length - 1].y, '+3', '#7ff3ff'); SFX.play('gem'); }
  const fresh = checkAchievements();
  fresh.forEach((a, i) => setTimeout(() => toast('Succès : ' + a.name + ' (+' + a.gems + ' gemmes)', 'gem'), 900 + i * 1900));
  if (S.wave >= totalWaves()) { endGame(true); return; }
  S.mode = 'build';
  S.autoTimer = 2.2;
  if (mod('regen') && S.lives < S.maxLives) S.lives = Math.min(S.maxLives, S.lives + mod('regen'));
  toast('Vague ' + S.wave + ' terminée ! +' + bonus + ' or' + riskText, riskText ? 'gem' : '');
  if (S.wave % CONFIG.cardEvery === 0 && !S.demo) {
    // Offre de cartes en attente : ouverte par la boucle de ui.js dès que possible (jamais perdue si on met en pause)
    S.cardAt = performance.now() + 1100;
  }
  updateHud(); refreshShop();
}

function stopRun() { drag = null; S.armed = null; S.casting = null; hideInfo(); }

// Fin d'un défi du jour : n'influence ni les étoiles ni les records des mondes
function endDaily(win) {
  const st = dailyState();
  let stars = 0, gemsBonus = 0;
  if (win) {
    S.score += S.lives * CONFIG.scorePerLifeAtVictory;
    const ratio = S.lives / S.maxLives;
    stars = ratio >= 0.9 ? 3 : ratio >= 0.5 ? 2 : 1;
    SAVE.stats.wins++;
    if (!st.won) { gemsBonus = DAILY_REWARD.base + DAILY_REWARD.perStar * stars; st.won = true; addGems(gemsBonus); }
  }
  const isRecord = S.score > st.best;
  if (isRecord) st.best = S.score;
  saveNow();
  const fresh = checkAchievements();
  fresh.forEach((a, i) => setTimeout(() => toast('Succès : ' + a.name + ' (+' + a.gems + ' gemmes)', 'gem'), 1500 + i * 1900));
  SFX.play(win ? 'win' : 'lose');
  updateHud(); refreshShop();
  showEnd({ win, stars, newStars: 0, gemsBonus, gemsRun: S.gemsRun, score: S.score, isRecord, endless: false, daily: true, wavesDone: S.wavesDone, best: st.best, killsRun: S.killsRun });
}
function endGame(win) {
  stopRun();
  S.mode = win ? 'victory' : 'defeat';
  const endless = WORLD.waves === Infinity;
  if (S.daily) { endDaily(win); return; }
  const rec = worldRec(WORLD.id);
  let stars = 0, newStars = 0, gemsBonus = 0;
  if (win) {
    const ratio = S.lives / S.maxLives;
    stars = ratio >= 0.9 ? 3 : ratio >= 0.5 ? 2 : 1;
    S.score += S.lives * CONFIG.scorePerLifeAtVictory;
    const prevTier = tierCleared(WORLD.id);
    if (S.tier === 0) {
      newStars = Math.max(0, stars - rec.stars);
      gemsBonus = newStars ? newStars * WORLD.gemsStar : 3;
      rec.stars = Math.max(rec.stars, stars);
    } else {                                    // Difficile / Cauchemar : grosse prime la première fois
      gemsBonus = Math.round((prevTier <= S.tier ? WORLD.gemsStar * 3 : 3) * S.T.gems);
    }
    if (!endless) rec.tier = Math.max(prevTier, S.tier + 1);
    SAVE.stats.wins++;
    addGems(gemsBonus);
  }
  // Record : plus de vagues en mode infini, meilleur score sinon
  const result = endless ? S.wavesDone : S.score, bk = S.tier ? 'best' + S.tier : 'best';
  const isRecord = result > (rec[bk] || 0);
  if (isRecord) rec[bk] = result;
  saveNow();
  const fresh = checkAchievements();
  fresh.forEach((a, i) => setTimeout(() => toast('Succès : ' + a.name + ' (+' + a.gems + ' gemmes)', 'gem'), 1500 + i * 1900));
  SFX.play(win ? 'win' : 'lose');
  updateHud(); refreshShop();
  showEnd({ win, stars, newStars, gemsBonus, gemsRun: S.gemsRun, score: S.score, isRecord, endless, wavesDone: S.wavesDone, best: rec[bk] || 0, killsRun: S.killsRun });
}

/* =====================================================================
   MISE À JOUR
   ===================================================================== */
function update(dt) {
  S.time += dt;
  S.shake = Math.max(0, S.shake - dt * 1.6);
  for (const gh of S.ghosts) gh.life -= dt;
  S.ghosts = S.ghosts.filter((gh) => gh.life > 0);
  S.flash = Math.max(0, S.flash - dt * 1.8);
  for (const k in S.cd) S.cd[k] = Math.max(0, S.cd[k] - dt);

  if (S.demo) {
    S.demoTimer -= dt;
    if (S.demoTimer <= 0) {
      S.demoTimer = rand(0.7, 1.6);
      spawnEnemy(['normal', 'rapide', 'resistant', 'volant', 'bouclier', 'diviseur'][Math.floor(Math.random() * 6)]);
    }
  } else if (S.mode === 'wave') {
    S.waveTime += dt;
    while (S.spawnQueue.length && S.spawnQueue[0].time <= S.waveTime) spawnEnemy(S.spawnQueue.shift().type);
  } else if (S.mode === 'build' && S.auto && S.wave < totalWaves() && S.wave > 0) {
    S.autoTimer -= dt;
    if (S.autoTimer <= 0) startWave();
  }

  // Ennemis
  for (const e of S.enemies) {
    if (e.dead) continue;
    const frozen = e.frozenUntil > S.time;
    let sp = frozen ? 0 : e.def.speed * (S.rules.speedMul || 1) * S.T.speed * (e.waveSpeed || 1);
    if (!frozen && e.slowUntil > S.time) sp *= 1 - Math.min(e.slowAmt, CONFIG.control.slowCap) * (1 - e.def.slowResist);   // ralentissement plafonné
    if (e.rage) sp *= 1.7;
    if (e.hasteUntil > S.time) sp *= 1.3;                                                   // aura du Capitaine
    if (e.def.enrage) sp *= 1 + e.def.enrage * (1 - e.hp / e.maxHp);                        // Furie : plus rapide à mesure qu'elle est touchée
    e.dist += sp * dt;
    if (e.def.heals || e.def.haste) enemyAura(e, dt);
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    if (e.def.regen && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * e.def.regen * dt);
    if (e.poisonUntil > S.time) { hurt(e, e.poisonDps * dt, { dot: true }); if (e.dead) continue; if (Math.random() < dt * 6) S.particles.push({ x: e.x + rand(-0.15, 0.15), y: e.y, vx: 0, vy: -0.4, life: 0.5, max: 0.5, color: '#8be85e', size: 0.04 }); }
    if (e.def.boss && !S.demo && !frozen) bossAbility(e, dt);
    placeEnemy(e);
    const len = e.flying ? (e.lane && FLY2 ? FLY2 : FLY).len : laneLen(e);
    if (e.dist >= len) {
      e.dead = true;
      if (!S.demo) {
        S.lives = Math.max(0, S.lives - e.def.livesCost);
        S.castleHitAt = S.time;                      // le château tremble (drawCastle)
        const c = PATH_PTS[PATH_PTS.length - 1];
        addText(c.x - 0.6, c.y - 0.3, '-' + e.def.livesCost + ' ♥', '#ff5a6a');
        S.shake = Math.max(S.shake, 0.35); S.flash = 0.5; S.flashColor = '#ff2a3a';
        SFX.play('hurt');
        updateHud();
      }
    }
  }

  // Tours
  updateAuras();
  for (const t of S.towers) {
    const st = t.st;
    t.cd -= dt * (S.buffUntil > S.time ? 1.7 : 1) * (1 + (t.aura || 0));
    t.flash = Math.max(0, t.flash - dt);
    t.mergeFx = Math.max(0, t.mergeFx - dt);
    if (drag && drag.tower === t && drag.moved) continue;
    if ((st.aura || st.income) && !st.damage) { if (t.stun <= S.time) towerSupport(t, st, dt); continue; }
    const target = pickTarget(t, st);
    if (!target) continue;
    const cx = t.x + 0.5, cy = t.y + 0.5;
    const want = Math.atan2(target.y - cy, target.x - cx);
    const diff = ((want - t.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    t.angle += clamp(diff, -12 * dt, 12 * dt);
    t.angle = Math.atan2(Math.sin(t.angle), Math.cos(t.angle));
    if (t.stun > S.time) continue;
    if (t.cd <= 0) { t.cd = st.rate; t.flash = (FIRE2[t.type] || t.hybrid) ? 0.22 : 0.1; fire(t, target, st); }
  }

  if (S.hero) updateHero(S.hero, dt);

  // Projectiles
  for (const p of S.projectiles) {
    if (p.target && !p.target.dead) { p.tx = p.target.x; p.ty = p.target.y; }
    const d = Math.hypot(p.tx - p.x, p.ty - p.y);
    const step = p.speed * dt;
    p.trail.push(p.x, p.y); if (p.trail.length > 12) p.trail.splice(0, 2);
    if (d <= step) { p.x = p.tx; p.y = p.ty; hit(p); p.done = true; }
    else { p.x += ((p.tx - p.x) / d) * step; p.y += ((p.ty - p.y) / d) * step; }
    p.age += dt;
  }

  // Météores
  for (const m of S.meteors) {
    m.t += dt;
    if (!m.hit && m.t >= m.dur) {
      m.hit = true;
      for (const e of S.enemies) if (!e.dead && dist2(m.x, m.y, e.x, e.y) <= m.r * m.r) hurt(e, 450, { pierce: true });
      burst(m.x, m.y, '#ffb347', 30, 5, 0.7); fxExplosion(m.x, m.y, m.r, '#ff5a1a'); fxExplosion(m.x, m.y, m.r * 0.6, '#ffb03a'); fxMarque(m.x, m.y, m.r, 'fissure', 6);
      S.rings.push({ x: m.x, y: m.y, r: m.r, life: 0.5, max: 0.5, color: '#ffcf7a' });
      S.shake = Math.max(S.shake, 0.6); SFX.play('impactMeteore', m.x, m.y);
    }
  }

  // Effets
  for (const q of S.particles) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.93; q.vy *= 0.93; if (q.grav) q.vy += q.grav * dt; }
  for (const q of S.texts) { q.life -= dt; q.rise += 0.55 * dt; }
  for (const q of S.bolts) q.life -= dt;
  for (const q of S.beams) q.life -= dt;
  for (const q of S.rings) q.life -= dt;

  updateZones(dt);
  S.enemies = S.enemies.filter((e) => !e.dead);
  S.projectiles = S.projectiles.filter((p) => !p.done);
  S.particles = S.particles.filter((q) => q.life > 0);
  S.texts = S.texts.filter((q) => q.life > 0);
  S.bolts = S.bolts.filter((q) => q.life > 0);
  S.beams = S.beams.filter((q) => q.life > 0);
  S.rings = S.rings.filter((q) => q.life > 0);
  for (const q of S.delayed) { q.t -= dt; if (q.t <= 0) q.fn(); }   // effets retardés (écho du Mortier niveau 5)
  S.delayed = S.delayed.filter((q) => q.t > 0);
  S.meteors = S.meteors.filter((m) => m.t < m.dur + 0.05);

  if (S.demo) return;
  if ((S.mode === 'wave' || S.mode === 'build') && S.lives <= 0) { endGame(false); return; }
  if (S.mode === 'wave' && S.spawnQueue.length === 0 && S.enemies.length === 0) endWave();
}

function bossAbility(e, dt) {
  const ab = e.def.ability;
  if (ab === 'rage') {
    if (!e.rage && e.hp < e.maxHp * 0.5) { e.rage = true; toast('Le Yéti entre en rage !', 'warn'); S.shake = 0.5; SFX.play('boss'); }
    return;
  }
  e.abCd -= dt;
  if (e.abCd > 0) return;
  if (ab === 'summon') {
    e.abCd = 7;
    for (let i = 0; i < 3; i++) spawnEnemy('essaim', { dist: Math.max(0, e.dist - 0.35 - i * 0.25), lane: e.lane });
    S.rings.push({ x: e.x, y: e.y, r: 1.2, life: 0.5, max: 0.5, color: '#c9a0ff' });
  } else if (ab === 'carapace') {
    e.abCd = 9;
    e.maxShield = Math.round(e.maxHp * 0.05); e.shield = e.maxShield;
    S.rings.push({ x: e.x, y: e.y, r: 1.2, life: 0.5, max: 0.5, color: '#ffe27a' });
  } else if (ab === 'flame') {
    e.abCd = 8;
    const cand = S.towers.filter((t) => t.stun <= S.time);
    if (cand.length) {
      const t = cand[Math.floor(Math.random() * cand.length)];
      t.stun = S.time + 3.5;
      S.bolts.push({ pts: [e.x, e.y, t.x + 0.5, t.y + 0.5], life: 0.4, max: 0.4, color: '#ff7a2a', w: 5, smooth: true });
      burst(t.x + 0.5, t.y + 0.5, '#ff7a2a', 14, 2.5, 0.6);
      addText(t.x + 0.5, t.y + 0.2, 'Brûlée !', '#ff9a4a');
    }
  } else if (ab === 'blink') {
    e.abCd = 8;
    S.rings.push({ x: e.x, y: e.y, r: 1, life: 0.5, max: 0.5, color: '#b58cff' });
    e.dist = Math.max(e.dist, Math.min(laneLen(e) - 0.5, e.dist + 1.6));   // ne recule jamais
    placeEnemy(e);
    S.rings.push({ x: e.x, y: e.y, r: 1, life: 0.5, max: 0.5, color: '#b58cff' });
    burst(e.x, e.y, '#b58cff', 16, 2.5, 0.6);
  }
}

function pickTarget(t, st) {
  const cx = t.x + 0.5, cy = t.y + 0.5, r2 = st.range * st.range;
  let target = null, best = -Infinity;
  for (const e of S.enemies) {
    if (e.dead) continue;
    const d2 = dist2(cx, cy, e.x, e.y);
    if (d2 > r2) continue;
    const score = t.mode === 'strong' ? e.hp + e.shield : t.mode === 'close' ? -d2 : e.prog;
    if (score > best) { best = score; target = e; }
  }
  return target;
}

/* ---- Tirs ---- */
const PROJ_SPEED = { rapide: 14, explosive: 6.5, ralentissante: 9, poison: 8 };

function fire(t, target, st) {
  const cx = t.x + 0.5 + Math.cos(t.angle) * 0.3, cy = t.y + 0.5 + Math.sin(t.angle) * 0.3;
  const type = t.type;
  if (t.hybrid) return fireHybrid(t, target, st, cx, cy);
  if (FIRE2[type]) return FIRE2[type](t, target, st, cx, cy);
  if (type === 'foudre') return fireLightning(t, target, st, cx, cy, st.stunTime ? (e) => freezeEnemy(e, st.stunTime) : undefined);   // niveau 5 : paralyse chaque ennemi touché
  if (type === 'sniper') return fireSniper(t, target, st, cx, cy);
  S.projectiles.push({ kind: type, level: t.level, x: cx, y: cy, tx: target.x, ty: target.y, target, speed: PROJ_SPEED[type], st, age: 0, trail: [] });
  SFX.play(type === 'rapide' ? 'rapide' : type === 'explosive' ? 'mortier' : type === 'poison' ? 'poison' : 'ice', cx, cy);
  if (type === 'explosive') burst(cx, cy, '#999', 4, 1, 0.4);
  if (st.salvo && (t.shots = (t.shots || 0) + 1) % st.salvo === 0) gatlingSalvo(t, target, st, cx, cy);
}

// Gatling niveau 5 : toutes les 8 tirs, rafale sur les 3 ennemis les plus proches de la tour
function gatlingSalvo(t, target, st, cx, cy) {
  const r2 = st.range * st.range, tx = t.x + 0.5, ty = t.y + 0.5;
  const near = S.enemies.filter((e) => !e.dead && e !== target && dist2(tx, ty, e.x, e.y) <= r2).sort((a, b) => dist2(tx, ty, a.x, a.y) - dist2(tx, ty, b.x, b.y)).slice(0, 3);
  for (const e of near) { S.beams.push({ x1: cx, y1: cy, x2: e.x, y2: e.y, life: 0.12, max: 0.12, color: '#bfe3ff' }); hurt(e, st.damage * 1.5); burst(e.x, e.y, '#bfe3ff', 3, 1.5, 0.2); }
  if (near.length) addText(tx, ty - 0.6, 'RAFALE', '#8fd0ff');
}

function fireLightning(t, target, st, cx, cy, onHit, color) {
  const hitSet = [target];
  let cur = target, dmg = st.damage;
  const pts = [cx, cy, target.x, target.y];
  hurt(target, dmg);
  if (onHit) onHit(target);
  for (let i = 1; i < st.chain; i++) {
    let next = null, bd = st.chainRange * st.chainRange;
    for (const e of S.enemies) {
      if (e.dead || hitSet.includes(e)) continue;
      const d = dist2(cur.x, cur.y, e.x, e.y);
      if (d < bd) { bd = d; next = e; }
    }
    if (!next) break;
    dmg *= 0.85;
    pts.push(next.x, next.y);
    hurt(next, dmg);
    if (onHit) onHit(next);
    hitSet.push(next); cur = next;
  }
  color = color || '#d9c2ff';
  S.bolts.push({ pts, life: 0.22, max: 0.22, color, w: 3 + t.level * 0.6 });
  for (const e of hitSet) burst(e.x, e.y, color, 4, 1.6, 0.25);
  SFX.play('zap', cx, cy);
}

// Poison : garde le plus fort des deux
function poison(e, dps, time) {
  if (e.dead) return;
  e.poisonDps = Math.max(e.poisonUntil > S.time ? e.poisonDps : 0, dps);
  e.poisonUntil = Math.max(e.poisonUntil, S.time + time);
}
// Gel / étourdissement : pas de prolongation tant qu'il dure, puis l'ennemi résiste un moment (CONFIG.control.freezeCd) :
// impossible de le garder gelé en permanence.
function freezeEnemy(e, secs) {
  if (e.frozenUntil > S.time || S.time < (e.freezeImmune || 0)) return;
  const d = secs * (e.def.boss ? 0.4 : 1);
  e.frozenUntil = S.time + d; e.freezeImmune = e.frozenUntil + CONFIG.control.freezeCd;
}

// Tours hybrides : chaque recette a son propre tir
function fireHybrid(t, target, st, cx, cy) {
  const shoot = CONFIG.hybrids[t.type].shoot;
  if (FIRE2H[shoot]) return FIRE2H[shoot](t, target, st, cx, cy);
  if (shoot === 'storm') {
    fireLightning(t, target, st, cx, cy, (e) => { freezeEnemy(e, st.freeze); burst(e.x, e.y, '#bff7ff', 5, 1.6, 0.4); }, '#9fe6ff');
    if (st.thunder && (t.shots = (t.shots || 0) + 1) % st.thunder === 0) {      // niveau 5 : coup de tonnerre sur tous les ennemis à portée
      const r2 = st.range * st.range, ox = t.x + 0.5, oy = t.y + 0.5;
      for (const e of S.enemies) if (!e.dead && dist2(ox, oy, e.x, e.y) <= r2) { S.bolts.push({ pts: [ox, oy, e.x, e.y], life: 0.2, max: 0.2, color: '#d9f4ff', w: 3 }); hurt(e, st.damage * 0.6); freezeEnemy(e, 0.8); }
      S.rings.push({ x: ox, y: oy, r: st.range, life: 0.5, max: 0.5, color: '#bff7ff' }); S.shake = Math.max(S.shake, 0.2); addText(ox, oy - 0.6, 'TONNERRE', '#9fe6ff');
    }
  } else if (shoot === 'tesla') {
    fireLightning(t, target, st, cx, cy, (e) => { poison(e, st.dps, st.dotTime); if (st.spread) e.spread = st.spread; }, '#c8ff7a');
  } else if (shoot === 'plague') {
    S.projectiles.push({ kind: 'plague', level: 4, x: cx, y: cy, tx: target.x, ty: target.y, target, speed: 6.5, st, age: 0, trail: [] });
    SFX.play('mortier', cx, cy);
  } else if (shoot === 'rail') {
    const dx = Math.cos(t.angle), dy = Math.sin(t.angle), ox = t.x + 0.5, oy = t.y + 0.5;
    const crit = Math.random() < st.crit, dmg = st.damage * (crit ? 2.5 : 1);
    const spread = st.extraRays ? [0, -0.2, 0.2] : [0];      // niveau 5 : trois rayons en éventail
    for (const off of spread) {
      const a = t.angle + off, ddx = Math.cos(a), ddy = Math.sin(a), k = off ? 0.6 : 1;
      for (const e of S.enemies) {
        if (e.dead) continue;
        const rx = e.x - ox, ry = e.y - oy;
        const along = rx * ddx + ry * ddy, perp = Math.abs(-rx * ddy + ry * ddx);
        if (along > 0 && along <= st.range + 0.4 && perp <= st.width + e.def.radius) {
          hurt(e, dmg * k, { pierce: true }); burst(e.x, e.y, '#ffb48a', 5, 2, 0.3);
        }
      }
      S.beams.push({ x1: cx, y1: cy, x2: ox + ddx * st.range, y2: oy + ddy * st.range, life: 0.28, max: 0.28, color: '#ff8a5a' });
    }
    if (crit) addText(target.x, target.y - 0.3, 'CRITIQUE', '#ff7a4a');
    S.shake = Math.max(S.shake, 0.1);
    SFX.play('snipe', cx, cy);
  }
}

function fireSniper(t, target, st, cx, cy) {
  const crit = Math.random() < st.crit;
  const dmg = st.damage * (crit ? 2.5 : 1);
  S.beams.push({ x1: cx, y1: cy, x2: target.x, y2: target.y, life: 0.16, max: 0.16, color: crit ? '#ff5a3a' : '#ffe9a0' });
  hurt(target, dmg, { pierce: true });
  if (st.pierceLine) {                          // niveau 5 : le tir traverse tous les ennemis alignés
    const dx = target.x - cx, dy = target.y - cy, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    S.beams.push({ x1: target.x, y1: target.y, x2: cx + ux * st.range, y2: cy + uy * st.range, life: 0.16, max: 0.16, color: '#fff0b0' });
    for (const e of S.enemies) {
      if (e.dead || e === target) continue;
      const px = e.x - cx, py = e.y - cy, along = px * ux + py * uy, side = Math.abs(px * uy - py * ux);
      if (along > 0 && along <= st.range && side < 0.4) { hurt(e, dmg * st.pierceLine, { pierce: true }); burst(e.x, e.y, '#fff0b0', 4, 1.6, 0.25); }
    }
  }
  if (crit) addText(target.x, target.y - 0.3, 'CRITIQUE', '#ff7a4a');
  burst(target.x, target.y, '#ffe9a0', 6, 2, 0.3);
  burst(cx, cy, '#fff2c0', 4, 1.2, 0.2);
  SFX.play('snipe', cx, cy);
  if (crit) S.shake = Math.max(S.shake, 0.12);
}

function hit(p) {
  const st = p.st;
  if (p.kind === 'rapide') {
    if (p.target && !p.target.dead) hurt(p.target, st.damage);
    burst(p.x, p.y, '#bfe3ff', 3, 1.5, 0.2);
  } else if (p.kind === 'explosive') {
    const r2 = st.splash * st.splash;
    for (const e of S.enemies) if (!e.dead && dist2(p.x, p.y, e.x, e.y) <= r2) hurt(e, st.damage);
    burst(p.x, p.y, '#ffb347', 8, 3.5, 0.45); fxExplosion(p.x, p.y, st.splash); SFX.play('boom', p.x, p.y);
    S.rings.push({ x: p.x, y: p.y, r: st.splash, life: 0.3, max: 0.3, color: '#ffcf7a' });
    S.shake = Math.max(S.shake, 0.05 + p.level * 0.03);
    if (st.aftershock) {                        // niveau 5 : seconde déflagration au même endroit
      const px = p.x, py = p.y;
      S.delayed.push({ t: 0.6, fn: () => {
        for (const e of S.enemies) if (!e.dead && dist2(px, py, e.x, e.y) <= r2) hurt(e, st.damage * st.aftershock);
        fxExplosion(px, py, st.splash); S.rings.push({ x: px, y: py, r: st.splash, life: 0.35, max: 0.35, color: '#ff9a3a' }); SFX.play('boom', px, py);
      } });
    }
  } else if (p.kind === 'ralentissante') {
    const targets = [];
    if (st.slowSplash) {
      const r2 = st.slowSplash * st.slowSplash;
      for (const e of S.enemies) if (!e.dead && dist2(p.x, p.y, e.x, e.y) <= r2) targets.push(e);
      S.rings.push({ x: p.x, y: p.y, r: st.slowSplash, life: 0.35, max: 0.35, color: '#9ff5ee' });
    } else if (p.target && !p.target.dead) targets.push(p.target);
    for (const e of targets) {
      hurt(e, st.damage);
      // Un ralentissement plus faible ne remplace ni ne raccourcit un plus fort
      if (e.slowUntil <= S.time || st.slow >= e.slowAmt) { e.slowAmt = st.slow; e.slowUntil = S.time + st.slowTime; }
      if (st.freezeChance && Math.random() < st.freezeChance) freezeEnemy(e, 1);
    }
    burst(p.x, p.y, '#aef7f0', 5, 2, 0.3); fxGivre(p.x, p.y, st.slowSplash || 0.4);
  } else if (p.kind === 'plague') {
    const r2 = st.splash * st.splash;
    for (const e of S.enemies) if (!e.dead && dist2(p.x, p.y, e.x, e.y) <= r2) { hurt(e, st.damage); poison(e, st.dps, st.dotTime); }
    if (st.cloud) {                             // niveau 5 : le nuage toxique se reforme
      const px = p.x, py = p.y;
      S.delayed.push({ t: 0.9, fn: () => {
        for (const e of S.enemies) if (!e.dead && dist2(px, py, e.x, e.y) <= r2) { hurt(e, st.damage * st.cloud); poison(e, st.dps, st.dotTime); }
        fxToxique(px, py, st.splash); S.rings.push({ x: px, y: py, r: st.splash, life: 0.5, max: 0.5, color: '#b6ff7a' });
      } });
    }
    burst(p.x, p.y, '#9be05a', 10, 2.6, 0.6); fxToxique(p.x, p.y, st.splash);
    S.rings.push({ x: p.x, y: p.y, r: st.splash, life: 0.5, max: 0.5, color: '#9be05a' });
    S.shake = Math.max(S.shake, 0.12);
  } else if (p.kind === 'poison') {
    const targets = [];
    if (st.splash) {
      const r2 = st.splash * st.splash;
      for (const e of S.enemies) if (!e.dead && dist2(p.x, p.y, e.x, e.y) <= r2) targets.push(e);
      S.rings.push({ x: p.x, y: p.y, r: st.splash, life: 0.4, max: 0.4, color: '#8be85e' });
    } else if (p.target && !p.target.dead) targets.push(p.target);
    for (const e of targets) {
      hurt(e, st.damage);
      if (!e.dead) { e.poisonDps = Math.max(e.poisonUntil > S.time ? e.poisonDps : 0, st.dps); e.poisonUntil = S.time + st.dotTime; if (st.spread) e.spread = st.spread; }
    }
    burst(p.x, p.y, '#8be85e', 5, 1.8, 0.4); fxToxique(p.x, p.y, st.splash || 0.35);
  }
}

// o.dot : poison (ignore l'armure et les boucliers) — o.pierce : ignore presque toute l'armure
function hurt(e, amount, o) {
  if (e.dead) return;
  o = o || {};
  let d = amount;
  if (!o.dot) {
    const ea = e.def.armor * S.T.armorMul + S.T.armorAdd + (e.waveArmor || 0), armor = o.pierce ? ea * 0.25 : ea;       // armure du palier de difficulté comprise
    d = Math.max(amount * 0.25, amount - armor);
    if (e.shield > 0) { const a = Math.min(e.shield, d); e.shield -= a; d -= a; e.shieldHit = S.time; }
    e.hitFlash = 0.08;
  }
  e.hp -= d;
  if (e.hp <= 0) kill(e);
}

function kill(e) {
  e.dead = true;
  const boss = !!e.def.boss;
  if (e.type === 'normal') S.ghosts.push({ x: e.x, y: e.y, r: e.def.radius * TILE, color: enemyColor(e.type), life: 0.5, max: 0.5 });
  else { const ge = Object.assign({}, e, { hitFlash: 0.08, lumKey: e }); const L = boss ? 0.8 : 0.4; S.ghosts.push({ x: e.x, y: e.y, e: ge, life: L, max: L }); }
  burst(e.x, e.y, enemyColor(e.type), boss ? 40 : 4, boss ? 5 : 2.5, boss ? 0.9 : 0.5); fxMort(e, enemyColor(e.type), boss);
  if (boss) { S.shake = 1; S.flash = 0.6; S.flashColor = '#fff'; S.rings.push({ x: e.x, y: e.y, r: 2.5, life: 0.8, max: 0.8, color: '#ffe27a' }); }
  SFX.play(boss ? 'mortBoss' : MORTS[e.type] || 'pop', e.x, e.y);
  if (e.spread && e.poisonUntil > S.time) {       // niveau 5 : le poison se propage à la mort
    for (const o of S.enemies) if (!o.dead && o !== e && dist2(e.x, e.y, o.x, o.y) <= e.spread * e.spread) { poison(o, e.poisonDps, 4); o.spread = e.spread * 0.8; }
    S.rings.push({ x: e.x, y: e.y, r: e.spread, life: 0.4, max: 0.4, color: '#8be85e' });
  }
  if (e.def.splits) {
    for (let i = 0; i < 2; i++) spawnEnemy(e.def.splits, { dist: Math.max(0, e.dist - 0.2 + i * 0.4), lane: e.lane });
  }
  if (S.demo) return;
  const gold = killGold(e.def);
  S.gold += gold; S.score += e.def.score; S.killsRun++;
  if (S.hero) heroXp(e.def.boss ? 25 : Math.ceil(e.def.cost));
  SAVE.stats.kills++;
  addText(e.x, e.y, '+' + gold, '#ffcb3d');
  if (boss) {
    SAVE.stats.bosses++;
    const n = 6 + WORLD_IDX * 2;
    SAVE.gems += n; S.gemsRun += n; saveSoon();
    addText(e.x, e.y - 0.5, '+' + n + ' gemmes', '#7ff3ff');
    SFX.play('gem');
  } else if (Math.random() < e.def.gem * (1 + upBonus('gems'))) {
    SAVE.gems++; S.gemsRun++; saveSoon();
    addText(e.x + 0.2, e.y - 0.35, '+1', '#7ff3ff');
    S.particles.push({ x: e.x, y: e.y, vx: 0, vy: -1.2, life: 0.8, max: 0.8, color: '#7ff3ff', size: 0.07, grav: 2.5 });
    SFX.play('gem');
  }
  updateHud(); refreshShop();
}

function burst(x, y, color, n, spd, life) {
  if (S.particles.length > (FX.reduced ? 220 : 600 - 460 * LUM.charge)) return;      // LUM.charge : 0 à l'aise, 1 si l'appareil peine
  n = Math.ceil(n * (FX.reduced ? 0.5 : 1 - 0.5 * LUM.charge));
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = spd * (0.4 + Math.random() * 0.6);
    S.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: life * (0.6 + Math.random() * 0.4), max: life, color, size: 0.035 + Math.random() * 0.05 });
  }
}
function addText(x, y, text, color) { S.texts.push({ x, y, text, color, rise: 0.3, life: 1.1, max: 1.1 }); }

/* =====================================================================
   CONSTRUCTION, FUSION, VENTE
   ===================================================================== */
const towerAllowed = (type) => towerUnlocked(type) && !(S && S.rules && S.rules.ban === type) && !(S && S.deck && !S.deck.includes(type));
function canPlay() { return S && !S.demo && (S.mode === 'build' || S.mode === 'wave') && !S.paused; }

function evaluateDrop(src, x, y) {
  if (!inGrid(x, y)) return { ok: false };
  if (isPath(x, y)) return { ok: false, reason: 'Impossible de construire sur le chemin' };
  if (isBlocked(x, y)) return { ok: false, reason: 'Un obstacle bloque cette case' };
  const there = S.grid[y][x];
  if (src.kind === 'hero') {
    if (there && there === S.hero) return { ok: false, same: true };
    if (there) return { ok: false, reason: 'Case occupée' };
    return { ok: true, action: S.hero ? 'hero-move' : 'hero-place' };
  }
  if (there && there.isHero) return { ok: false, reason: 'Le gardien occupe cette case' };
  if (src.kind === 'shop') {
    const def = CONFIG.towers[src.type];
    if (src.type === 'mine' && !S.demo && (S.minesBought || 0) >= CONFIG.mineMaxBuys) return { ok: false, reason: 'Limite atteinte : ' + CONFIG.mineMaxBuys + ' Mines d\'or par partie' };
    if (S.gold < def.cost) return { ok: false, reason: 'Pas assez d\'or' };
    if (!there) return { ok: true, action: 'place' };
    if (there.type === src.type && !there.hybrid && there.level === 1) return { ok: true, action: 'merge', target: there };
    return { ok: false, reason: there.type === src.type ? 'Fusion : il faut deux tours de même niveau' : 'Fusion : il faut deux tours identiques' };
  }
  const t = src.tower;
  if (there === t) return { ok: false, same: true };
  if (!there) return { ok: true, action: 'move' };
  if (there.type !== t.type) {
    const rid = findRecipe(t.type, there.type);
    if (rid && t.level === there.level && t.level >= 3 && t.level <= 5) return { ok: true, action: 'hybrid', target: there, recipe: rid };
    return { ok: false, reason: rid ? 'Hybride : il faut deux tours de même niveau (3, 4 ou 5 étoiles)' : 'Fusion : il faut deux tours identiques' };
  }
  if (there.level !== t.level) return { ok: false, reason: 'Fusion : il faut deux tours de même niveau' };
  if ((there.hybrid && !CONFIG.hybrids[there.type].stats5) || there.level >= CONFIG.maxLevel) return { ok: false, reason: 'Niveau maximum déjà atteint' };
  return { ok: true, action: 'merge', target: there };
}

function applyDrop(src, x, y) {
  const r = evaluateDrop(src, x, y);
  if (!r.ok) { if (r.reason) { toast(r.reason, 'warn'); SFX.play('error'); } return false; }
  if (src.kind === 'hero') {
    if (r.action === 'hero-place') { placeHero(x, y); }
    else {
      const h = S.hero;
      S.grid[h.y][h.x] = null; h.x = x; h.y = y; S.grid[y][x] = h;
      burst(x + 0.5, y + 0.5, '#ffe9a0', 8, 1.6, 0.35);
      SFX.play('place');
    }
    updateHud(); refreshShop(); refreshSpells();
    return true;
  }
  if (src.kind === 'shop') {
    const def = CONFIG.towers[src.type];
    S.gold -= def.cost;
    if (src.type === 'mine') S.minesBought = (S.minesBought || 0) + 1;   // achats de Mines d'or (vendre ne les rend pas)
    if (r.action === 'place') {
      const t = { id: S.nextId++, type: src.type, level: 1, x, y, cd: 0, angle: -Math.PI / 2, spent: def.cost, flash: 0, mergeFx: 0.35, stun: 0, mode: 'first' };
      refreshTowerStats(t);
      S.towers.push(t); S.grid[y][x] = t;
      fxGerbe(x + 0.5, y + 0.6, 9, 'fume', ['#e8dcc4', '#d0bf9e'], { v: 1.8, life: 0.55, size: 0.2, d: 0.25 }); burst(x + 0.5, y + 0.5, '#d9e3f5', 6, 1.6, 0.35);
      S.rings.push({ x: x + 0.5, y: y + 0.5, r: 0.7, life: 0.3, max: 0.3, color: '#ffffff' });
      SFX.play('place');
    } else mergeInto(r.target, def.cost);
  } else {
    const t = src.tower;
    if (r.action === 'move') {
      S.grid[t.y][t.x] = null;
      t.x = x; t.y = y; S.grid[y][x] = t;
      burst(x + 0.5, y + 0.5, '#d9e3f5', 6, 1.4, 0.3);
      SFX.play('place');
    } else {
      S.grid[t.y][t.x] = null;
      S.towers = S.towers.filter((o) => o !== t);
      if (S.selected === t) hideInfo();
      if (r.action === 'hybrid') hybridMerge(r.target, t, r.recipe);
      else mergeInto(r.target, t.spent);
    }
  }
  updateHud(); refreshShop();
  return true;
}

function mergeInto(target, addedValue) {
  target.level++;
  target.spent += addedValue;
  target.mergeFx = 0.7;
  target.cd = Math.min(target.cd, 0.2);
  refreshTowerStats(target);
  const cx = target.x + 0.5, cy = target.y + 0.5, lv = target.level;
  fxFusion(cx, cy, towerDef(target.type).color, lv);
  burst(cx, cy, '#ffe27a', 10 + lv * 4, 3 + lv * 0.4, 0.7);
  burst(cx, cy, towerDef(target.type).color, 12 + lv * 3, 2.4, 0.6);
  S.rings.push({ x: cx, y: cy, r: 1.1 + lv * 0.15, life: 0.55, max: 0.55, color: '#ffe27a' });
  if (lv >= 4) {
    S.rings.push({ x: cx, y: cy, r: 2, life: 0.9, max: 0.9, color: '#ff9bf5' });
    S.shake = Math.max(S.shake, 0.4); S.flash = 0.35; S.flashColor = '#ffe9a0';
    if (lv === 4) SAVE.stats.lvl4++;
  }
  if (lv === CONFIG.maxLevel) {                       // ascension : niveau 5
    const st5 = SAVE.stats;
    st5.lvl4 = Math.max(st5.lvl4, 1); st5.lvl5 = (st5.lvl5 || 0) + 1;
    st5.ascTypes = st5.ascTypes || {}; st5.ascTypes[target.type] = 1;                    // types déjà passés au niveau 5
    st5.max5 = Math.max(st5.max5 || 0, S.towers.filter((o) => o.level >= 5).length);     // niveau 5 en même temps
    if (!S.demo && S.wave <= 8) st5.l5early = (st5.l5early || 0) + 1;
    if (S.tier === 2) st5.l5night = (st5.l5night || 0) + 1;
    S.rings.push({ x: cx, y: cy, r: 3, life: 1.3, max: 1.3, color: '#ffe27a' });
    burst(cx, cy, '#ffffff', 40, 4.5, 1); S.shake = Math.max(S.shake, 0.7);
  }
  SAVE.stats.merges++; S.mergesRun++; saveSoon();
  SFX.play(lv >= 4 ? 'merge4' : 'merge');
  const tn = towerDef(target.type).name;
  toast(target.hybrid ? 'Hybride ' + tn + ' : ' + (lv - 2) + (lv === 3 ? ' étoile' : ' étoiles') + (lv === CONFIG.maxLevel ? ' (max)' : '') : lv === CONFIG.maxLevel ? 'ASCENSION ! ' + tn + ' 5 étoiles' : lv === 4 ? 'FUSION ULTIME ! ' + tn + ' niveau 4' : 'Fusion ! ' + tn + ' niveau ' + lv, 'merge');
  if (S.selected === target) showInfo(target);
  const fresh = checkAchievements();
  fresh.forEach((a, i) => setTimeout(() => toast('Succès : ' + a.name + ' (+' + a.gems + ' gemmes)', 'gem'), 1200 + i * 1900));
}

// Fusion hybride : la tour visée devient la tour spéciale, l'autre disparaît
function hybridMerge(target, src, id) {
  const def = CONFIG.hybrids[id];
  const lvl = target.level;                       // l'hybride garde le niveau des deux tours (3, 4 ou 5 étoiles)
  target.type = id; target.hybrid = true; target.level = lvl;
  target.spent += src.spent; target.mergeFx = 1; target.cd = 0.2; target.mode = 'first';
  refreshTowerStats(target);
  const cx = target.x + 0.5, cy = target.y + 0.5;
  fxFusion(cx, cy, def.color, 5); burst(cx, cy, '#ffffff', 24, 4, 0.8); burst(cx, cy, def.color, 24, 3, 0.9);
  S.rings.push({ x: cx, y: cy, r: 1.4, life: 0.6, max: 0.6, color: def.color });
  S.rings.push({ x: cx, y: cy, r: 2.4, life: 1.0, max: 1.0, color: '#ff9bf5' });
  S.shake = Math.max(S.shake, 0.5); S.flash = 0.4; S.flashColor = def.color;
  SAVE.stats.merges++; S.mergesRun++;
  const sv = SAVE.stats;
  if (lvl === 3) sv.hyb3 = (sv.hyb3 || 0) + 1;
  if (lvl >= 4) sv.lvl4 = Math.max(sv.lvl4, 1);
  if (lvl >= 5) {
    sv.hyb5 = (sv.hyb5 || 0) + 1; sv.lvl5 = (sv.lvl5 || 0) + 1;
    sv.ascTypes = sv.ascTypes || {}; sv.ascTypes[id] = 1;
    sv.max5 = Math.max(sv.max5 || 0, S.towers.filter((o) => o.level >= 5).length);
    if (!S.demo && S.wave <= 8) sv.l5early = (sv.l5early || 0) + 1;
    if (S.tier === 2) sv.l5night = (sv.l5night || 0) + 1;
  }
  SFX.play('hybrid');
  toast('FUSION HYBRIDE ! ' + def.name + ' ' + (lvl - 2) + (lvl === 3 ? ' étoile' : ' étoiles'), 'merge');
  if (!SAVE.recipes[id]) {
    SAVE.recipes[id] = true; addGems(CONFIG.recipeGems);
    setTimeout(() => toast('Nouvelle recette : ' + def.name + ' (+' + CONFIG.recipeGems + ' gemmes)', 'gem'), 1500);
  }
  saveSoon();
  if (S.selected === target) showInfo(target);
  const fresh = checkAchievements();
  fresh.forEach((a, i) => setTimeout(() => toast('Succès : ' + a.name + ' (+' + a.gems + ' gemmes)', 'gem'), 3200 + i * 1900));
  updateHud();
}

/* =====================================================================
   CARTES BONUS
   ===================================================================== */
const cardById = (id) => CONFIG.cards.find((c) => c.id === id);
const cardCount = (id) => S.cards.filter((c) => c === id).length;
const tagCount = (tag) => S.cards.filter((id) => cardById(id).tag === tag).length;

// Combos actifs : palier le plus haut atteint pour chaque famille
function activeSynergies(cards) {
  const counts = {};
  for (const id of cards) { const t = cardById(id).tag; counts[t] = (counts[t] || 0) + 1; }
  const out = [];
  for (const tag of Object.keys(CONFIG.synergies)) {
    const tiers = CONFIG.synergies[tag].filter((t) => (counts[tag] || 0) >= t.n);
    if (tiers.length) out.push({ tag, count: counts[tag], tier: tiers[tiers.length - 1] });
  }
  return out;
}
function recomputeMods() {
  const m = {};
  const add = (src) => { for (const k in src) m[k] = (m[k] || 0) + src[k]; };
  for (const id of S.cards) { const c = cardById(id); if (c.mods) add(c.mods); }
  for (const s of activeSynergies(S.cards)) add(s.tier.mods);
  const hp = S.hero && heroDef(S.hero.id).passive.mods;
  if (hp) for (const k in hp) m[k] = (m[k] || 0) + hp[k];
  S.mods = m;
  for (const t of S.towers) refreshTowerStats(t);
  if (S.hero) refreshHeroStats(S.hero);
}

// Propose 3 cartes différentes ; les familles déjà possédées sont favorisées (pour réussir des combos)
function offerCards() {
  const rnd = S.cardRng, pool = CONFIG.cards.filter((c) => cardCount(c.id) < CONFIG.rarities[c.rarity].max);
  // Les cartes d'une tour (clé « tour.effet ») dépendent du deck : très rares si la tour n'y est pas, favorisées si elle est en jeu
  const owns = (type) => S.towers.some((o) => o.type === type || (o.hybrid && (CONFIG.hybrids[o.type].a === type || CONFIG.hybrids[o.type].b === type)));
  const hybridOk = () => S.towers.some((o) => o.hybrid) || Object.values(CONFIG.hybrids).some((h) => towerAllowed(h.a) && towerAllowed(h.b));
  const weight = (c) => {
    let w = CONFIG.rarities[c.rarity].weight;
    if (tagCount(c.tag) > 0) w *= 1.8;
    if (c.tag === 'heros' && !S.hero) w *= 0.25;
    const keys = Object.keys(c.mods || {}).map((k) => k.split('.')[0]);
    const towers = keys.filter((k) => CONFIG.towers[k]);
    if (towers.length) w *= towers.some(towerAllowed) ? (towers.some(owns) ? 3.2 : 2) : 0;       // tour hors deck : jamais proposée
    if (keys.includes('hybrid')) w *= S.towers.some((o) => o.hybrid) ? 3 : hybridOk() ? 0.8 : 0;
    return w;
  };
  for (let i = pool.length - 1; i >= 0; i--) if (weight(pool[i]) <= 0) pool.splice(i, 1);    // poids nul : jamais proposée
  const picks = [];
  while (picks.length < 3 && pool.length) {
    const total = pool.reduce((a, c) => a + weight(c), 0);
    let x = rnd() * total, idx = 0;
    for (; idx < pool.length - 1; idx++) { x -= weight(pool[idx]); if (x <= 0) break; }
    picks.push(pool.splice(idx, 1)[0].id);
  }
  return picks;
}
function pickCard(id) {
  const c = cardById(id), before = activeSynergies(S.cards).map((s) => s.tag + s.tier.n);
  S.cards.push(id);
  if (c.instant && c.instant.gold) S.gold += c.instant.gold;
  if (c.instant && c.instant.lives) S.lives += c.instant.lives;
  recomputeMods();
  const fresh = activeSynergies(S.cards).filter((s) => !before.includes(s.tag + s.tier.n));
  SFX.play(c.rarity === 'epique' ? 'merge4' : 'achat');
  toast('Bonus : ' + c.name, 'merge');
  fresh.forEach((s, i) => setTimeout(() => toast('COMBO ' + CONFIG.tags[s.tag].name + ' ! ' + s.tier.desc, 'gem'), 1400 + i * 1900));
  updateHud(); refreshShop();
}

/* =====================================================================
   HÉROS : le gardien
   ===================================================================== */
const heroStats = (h) => heroDef(h.id).levels[h.level - 1];
function refreshHeroStats(h) {
  const b = heroStats(h);
  const hm = (1 + mod('hero')) * ((CONFIG.heroTune || {})[h.id] || 1);   // réglage fin par gardien (CONFIG.heroTune)
  const HB = CONFIG.heroBoost;   // bonus global de tous les gardiens
  h.st = { range: b.range * HB.range * S.rangeMul * (1 + mod('range')), damage: b.damage * HB.damage * S.dmgMul * hm, rate: b.rate * HB.rate, abDamage: b.abDamage * HB.damage * S.dmgMul * hm, abRadius: b.abRadius * HB.radius, abCd: b.abCd * HB.cd * (1 - Math.min(0.6, mod('heroCd'))), abEff: b.abEff };
}
function placeHero(x, y) {
  const h = { isHero: true, id: S.heroId, x, y, xp: 0, level: 1, cd: 0, abCd: 0, angle: -Math.PI / 2, flash: 0, lvFx: 0, st: null };
  S.hero = h; S.grid[y][x] = h;
  recomputeMods();
  burst(x + 0.5, y + 0.5, '#ffe9a0', 18, 3, 0.6);
  S.rings.push({ x: x + 0.5, y: y + 0.5, r: 1.2, life: 0.5, max: 0.5, color: '#ffd24a' });
  SFX.play('merge');
  toast(heroDef(h.id).name + ' est en place ! Glisse-le pour le déplacer.');
}
function heroXp(n) {
  const h = S.hero;
  if (!h || h.level >= CONFIG.hero.maxLevel) return;
  h.xp += n * (1 + mod('heroXp'));
  while (h.level < CONFIG.hero.maxLevel && h.xp >= CONFIG.hero.xpToLevel[h.level - 1]) {
    h.level++; h.lvFx = 1; SFX.play('levelup');
    refreshHeroStats(h);
    const cx = h.x + 0.5, cy = h.y + 0.5;
    burst(cx, cy, '#ffe27a', 24, 3.2, 0.8);
    S.rings.push({ x: cx, y: cy, r: 1.6, life: 0.7, max: 0.7, color: '#ffe27a' });
    addText(cx, cy - 0.3, 'NIVEAU ' + h.level, '#ffe27a');
    SFX.play('merge');
    toast(heroDef(h.id).name + ' passe niveau ' + h.level + ' !', 'merge');
    if (h.level === CONFIG.hero.maxLevel) { SAVE.stats.hero5++; SAVE.stats.hero5Types[h.id] = true; saveSoon(); const f = checkAchievements(); f.forEach((a, i) => setTimeout(() => toast('Succès : ' + a.name + ' (+' + a.gems + ' gemmes)', 'gem'), 1600 + i * 1900)); }
    if (S.selected === h) showInfo(h);
  }
}
function updateHero(h, dt) {
  h.cd -= dt; h.abCd = Math.max(0, h.abCd - dt); h.flash = Math.max(0, h.flash - dt); h.lvFx = Math.max(0, h.lvFx - dt);
  if (drag && drag.kind === 'hero' && drag.moved) return;
  const cx = h.x + 0.5, cy = h.y + 0.5, st = h.st;
  let target = null, best = Infinity;
  for (const e of S.enemies) {
    if (e.dead) continue;
    const d2 = dist2(cx, cy, e.x, e.y);
    if (d2 <= st.range * st.range && d2 < best) { best = d2; target = e; }
  }
  if (!target) return;
  const want = Math.atan2(target.y - cy, target.x - cx);
  const diff = ((want - h.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  h.angle += clamp(diff, -14 * dt, 14 * dt);
  if (h.cd <= 0) {
    h.cd = st.rate; h.flash = 0.18;
    const d = heroDef(h.id), a = d.atk;
    const hit = (e, k) => { hurt(e, st.damage * k); heroStatus(e, a.st, st.damage, 1); burst(e.x, e.y, a.color, 4, 1.6, 0.25); };
    hit(target, 1);
    S.beams.push({ x1: cx + Math.cos(want) * 0.3, y1: cy + Math.sin(want) * 0.3, x2: target.x, y2: target.y, life: 0.12, max: 0.12, color: a.color });
    if (a.kind === 'splash') {
      for (const e of S.enemies) if (!e.dead && e !== target && dist2(e.x, e.y, target.x, target.y) < 0.8) hit(e, 0.6);
      S.rings.push({ x: target.x, y: target.y, r: 0.8, life: 0.25, max: 0.25, color: a.color });
    } else if (a.kind === 'chain') {
      let from = target, n = 0;
      for (let k = 0; k < 2; k++) {
        let nx = null, bd = 2.2;
        for (const e of S.enemies) { if (e.dead || e === from || e === target) continue; const q = dist2(e.x, e.y, from.x, from.y); if (q < bd) { bd = q; nx = e; } }
        if (!nx) break;
        hit(nx, 0.6);
        S.beams.push({ x1: from.x, y1: from.y, x2: nx.x, y2: nx.y, life: 0.14, max: 0.14, color: a.color });
        from = nx; n++;
      }
    }
    SFX.play(SON_HEROS[h.id] || 'epee', cx, cy);
  }
}
function castHero() {
  const h = S.hero;
  if (!canPlay() || !h || h.abCd > 0) return false;
  const st = h.st, d = heroDef(h.id), ab = d.ab, cx = h.x + 0.5, cy = h.y + 0.5, col = ab.color;
  let targets;
  if (ab.kind === 'storm') {
    const pool = S.enemies.filter((e) => !e.dead);
    for (let i = pool.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [pool[i], pool[k]] = [pool[k], pool[i]]; }
    targets = pool.slice(0, Math.round(3 + st.abEff * 2));
    for (const e of targets) S.beams.push({ x1: e.x, y1: e.y - 3, x2: e.x, y2: e.y, life: 0.3, max: 0.3, color: col });
  } else {
    targets = S.enemies.filter((e) => !e.dead && dist2(cx, cy, e.x, e.y) <= st.abRadius * st.abRadius);
  }
  for (const e of targets) {
    hurt(e, st.abDamage, { pierce: true });
    heroStatus(e, ab.st, st.abDamage, st.abEff);
    burst(e.x, e.y, col, 6, 2, 0.4);
  }
  if (ab.extra === 'heal') { const n = Math.max(1, Math.round(st.abEff)); S.lives += n; addText(cx, cy - 0.5, '+' + n + ' ♥', '#7affb0'); }
  if (ab.extra === 'gold') { const g = Math.round(st.abDamage * 0.4 * (1 + mod('loot'))); S.gold += g; addText(cx, cy - 0.5, '+' + g, '#ffcb3d'); }
  if (ab.extra === 'buff') { S.buffUntil = S.time + 4 + st.abEff * 2; addText(cx, cy - 0.5, 'SURCHARGE', '#ffb347'); S.flash = 0.25; S.flashColor = '#ffd890'; }
  if (!S.demo) { SAVE.stats.casts++; const f = checkAchievements(); f.forEach((x, i) => setTimeout(() => toast('Succès : ' + x.name + ' (+' + x.gems + ' gemmes)', 'gem'), 600 + i * 1900)); }
  h.abCd = st.abCd; h.flash = 0.4;
  if (ab.kind !== 'storm') {
    S.rings.push({ x: cx, y: cy, r: st.abRadius, life: 0.6, max: 0.6, color: col });
    S.rings.push({ x: cx, y: cy, r: st.abRadius * 0.6, life: 0.45, max: 0.45, color: '#ffffff' });
  }
  burst(cx, cy, col, 30, 4, 0.7);
  S.shake = Math.max(S.shake, 0.3); SFX.play('pouvoir');
  updateHud(); refreshSpells();
  return true;
}

const sellValue = (t) => Math.floor(t.spent * (CONFIG.sellRefund + upBonus('sell')));

function sellTower(t) {
  const value = sellValue(t);
  S.gold += value;
  S.grid[t.y][t.x] = null;
  S.towers = S.towers.filter((o) => o !== t);
  addText(t.x + 0.5, t.y + 0.5, '+' + value, '#ffcb3d');
  burst(t.x + 0.5, t.y + 0.5, '#9aa6bf', 10, 2, 0.4);
  SFX.play('vente');
  hideInfo(); updateHud(); refreshShop();
}

/* =====================================================================
   SORTS
   ===================================================================== */
function castSpell(id, x, y) {
  const sp = CONFIG.spells[id];
  if (!canPlay() || SAVE.spells[id] <= 0 || S.cd[id] > 0) return false;
  if (id === 'meteor') {
    if (x === undefined) return false;
    S.meteors.push({ x, y, t: 0, dur: 0.75, r: 1.5 });
  } else if (id === 'freeze') {
    for (const e of S.enemies) e.frozenUntil = S.time + 4;
    S.flash = 0.5; S.flashColor = '#a8f3ff';
    for (const e of S.enemies) fxGivre(e.x, e.y, 0.6);
  } else if (id === 'goldrain') {
    S.goldRainUntil = S.time + 12;
    for (let i = 0; i < 40; i++) S.particles.push({ x: rand(0, COLS), y: rand(-1, 0), vx: 0, vy: rand(2, 4), life: 1.6, max: 1.6, color: '#ffcb3d', size: 0.07 });
  } else if (id === 'heal') {
    S.lives += 4; S.flash = 0.4; S.flashColor = '#7affb0';
    const c = PATH_PTS[PATH_PTS.length - 1];
    addText(c.x - 0.6, c.y - 0.3, '+4 ♥', '#7affb0');
    burst(c.x, c.y, '#7affb0', 20, 2.5, 0.8);
  }
  SAVE.spells[id]--; S.cd[id] = sp.cd; saveSoon();
  SFX.play({ meteor: 'meteore', freeze: 'gel', goldrain: 'pluieor', heal: 'soin' }[id] || 'spell');
  updateHud(); refreshSpells();
  return true;
}
