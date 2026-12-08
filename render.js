'use strict';

/* =====================================================================
   DESSIN (canvas) : décors, tours, ennemis, effets
   La carte est dessinée en « cases » ; en portrait elle est tournée d'un quart de tour.
   ===================================================================== */
const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let ROT = false;
let VW = W, VH = H;
let bgCanvas = null;
let AMB = [];            // particules d'ambiance (feuilles, neige, braises…)
const localAngle = (a) => (ROT ? a + Math.PI / 2 : a);
const toLocalDir = (dx, dy) => (ROT ? [-dy, dx] : [dx, dy]);
function upright(c, x, y) { c.save(); c.translate(x, y); if (ROT) c.rotate(-Math.PI / 2); }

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
function star(c, x, y, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.closePath();
}
function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
function radial(c, x, y, r, inner, outer, ox = 0, oy = 0) {
  const g = c.createRadialGradient(x + ox, y + oy, r * 0.05, x, y, r);
  g.addColorStop(0, inner); g.addColorStop(1, outer);
  return g;
}
function shade(hex, amt) { // éclaircit (amt>0) ou assombrit (amt<0) une couleur #rrggbb
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => clamp(Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt)), 0, 255);
  return '#' + ((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1);   // hex : on peut ré-appliquer shade()
}

/* =====================================================================
   THÈMES DES MONDES
   ===================================================================== */
const THEMES = {
  grass: { stage: '#5fae4a', a: '#6fae58', b: '#66a550', edge: '#6d4f2b', p1: '#c9a46a', p2: '#d9b983', amb: 'leaf', castle: ['#b8bfcc', '#9aa2b1', '#ff5a6a'], cave: '#2c2a33' },
  sand:  { stage: '#d9b873', a: '#e8cb8a', b: '#e0c280', edge: '#7a4a22', p1: '#b9823f', p2: '#cb9a58', amb: 'sand', castle: ['#e2c58a', '#c9a766', '#2fb6c9'], cave: '#40290f' },
  ice:   { stage: '#cfe6f3', a: '#e6f4fb', b: '#d8edf8', edge: '#2b5e8c', p1: '#7fb9e6', p2: '#a6d6f3', amb: 'snow', castle: ['#cfe6f5', '#a9cde6', '#4aa8ff'], cave: '#1c3550' },
  lava:  { stage: '#2a1f24', a: '#41353b', b: '#3a2f34', edge: '#120809', p1: '#6e5d64', p2: '#80707a', amb: 'ember', castle: ['#59484f', '#3d3036', '#ff6a2a'], cave: '#1a0c0c' },
  jungle:  { stage: '#2f6b3a', a: '#3f8a45', b: '#397f40', edge: '#2a3d1c', p1: '#8a6a3c', p2: '#a07f4a', amb: 'leaf', castle: ['#8f9a7a', '#6d7a5c', '#ffb02e'], cave: '#14281a' },
  beach:   { stage: '#f2dca0', a: '#f6e5b4', b: '#f0dba5', edge: '#1f6f8f', p1: '#d9b36a', p2: '#e6c685', amb: 'sand', castle: ['#fff1d0', '#f0c9a0', '#ff6f61'], cave: '#3a2a18' },
  circus:  { stage: '#5a2a6e', a: '#7a3d8e', b: '#70358a', edge: '#2a1236', p1: '#e8c15a', p2: '#f2d37a', amb: 'confetti', castle: ['#ff5a6a', '#f2f2f2', '#ffd23f'], cave: '#1d0f2a' },
  swamp:   { stage: '#2f3d2a', a: '#47583a', b: '#3f4f34', edge: '#141c10', p1: '#5f5236', p2: '#74663f', amb: 'firefly', castle: ['#6b5a3c', '#4a3d28', '#b6e05a'], cave: '#0e140a' },
  savanna: { stage: '#c9a54a', a: '#d8b660', b: '#d1ae58', edge: '#6a4a1c', p1: '#a8793a', p2: '#bd8f4c', amb: 'sand', castle: ['#d9a35a', '#b27a3a', '#ffcb3d'], cave: '#3a2410' },
  sky:     { stage: '#9fd4f5', a: '#b5e0fa', b: '#a9daf6', edge: '#3a78b8', p1: '#f2e3b8', p2: '#fff6dc', amb: 'leaf', castle: ['#fff6e0', '#e8dcc0', '#ffcb3d'], cave: '#3a6a9a' },
  crypt:   { stage: '#2a2640', a: '#3a3552', b: '#34304c', edge: '#0e0b1c', p1: '#6a6180', p2: '#7d7396', amb: 'firefly', castle: ['#8c8aa0', '#6a6880', '#8affc0'], cave: '#120e20' },
  crystal: { stage: '#1c3058', a: '#2c4a7a', b: '#264270', edge: '#0a1230', p1: '#4a5a9a', p2: '#66789e', amb: 'spark', castle: ['#8fc8f0', '#6a9ad0', '#c070ff'], cave: '#0a1228' },
  void:  { stage: '#1d1538', a: '#2a2049', b: '#2f2454', edge: '#9a6bff', p1: '#43357f', p2: '#53449a', amb: 'spark', castle: ['#6f5bb5', '#4b3c8a', '#ff7be8'], cave: '#0d0818' },
};
const theme = () => THEMES[WORLD.theme];

function enemyColor(type) {
  return {
    guerisseur: '#5fe0a0', capitaine: '#c8233a', furie: '#e8402e', mastodonte: '#8a8794', farfadet: '#3fa84a', mage: '#4a4ac8', chouette: '#a07a4a', champignon: '#d8382e', ninja: '#2a2848', automate: '#6a88c8', dragonnet: '#4ac878', gelee: '#ff7ab8',
    normal: '#e8505b', rapide: '#ffd23f', resistant: '#8d99ae', volant: '#8a5ec9', regen: '#5fb85a', bouclier: '#6aa4d9', diviseur: '#c46bd6', essaim: '#d9b04a',
    singe: '#a0663a', perroquet: '#e8402e', crabe: '#e8643a', mouette: '#f4f4f4', clown: '#ff5a8a', jongleur: '#3fa7ff', grenouille: '#5fc04a', crapaud: '#8a9a4a', hyene: '#b89a5a', rhino: '#8d8d99',
    gorille: '#4a4a52', kraken: '#e0709a', loyal: '#c8233a', hydre: '#4aa86a', lion: '#e8a93a',
    lapin: '#d8d0c8', abeille: '#ffd02a', scorpion: '#d8a050', momie: '#e8dcb8', loup: '#9fb4c8', bonhomme: '#f4f8ff', salamandre: '#e0502a', magmoid: '#3a2a30', spectre: '#a98aff', orbe: '#b04ad0', serpent: '#4aa83a', tortue: '#5a8a6a', ballon: '#ff4a6a', feufollet: '#4ae0a0', vautour: '#6a5a4a', sanglier: '#8a5a3a', cactus: '#4aa84a', pingouin: '#2a3a5a', diablotin: '#e0402a', cristal: '#9a5ae0',
    roi: '#9b5de5', scarab: '#e0a92c', yeti: '#cfe6f5', dragon: '#e0452a', voidlord: '#7a4bd8', griffon: '#e8b24a', harpie: '#8a3ac8', nuage: '#8a96b0', gargouille: '#8f97a6', sylphe: '#bff0ff', squelette: '#efe8d0', zombie: '#7ab86a', vampire: '#e8c4b8', citrouille: '#f08a1e', mineur: '#e8c9a0', ver: '#7a86a8', prisme: '#bff0ff', araignee: '#6a4ad8', faucheuse: '#2a2440', colosse: '#6fb6f0',
  }[type] || '#fff';
}

/* =====================================================================
   FOND DE CARTE (dessiné une seule fois)
   ===================================================================== */
function buildBackground() {
  const k = 2, th = theme(), id = WORLD.theme;
  document.getElementById('stage').style.background = th.stage;
  
  if (bgCanvas) { bgCanvas.width = 0; bgCanvas.height = 0; }   // libère tout de suite la mémoire de l'ancien fond
  bgCanvas = document.createElement('canvas');
  bgCanvas.width = W * k; bgCanvas.height = H * k;
  // Le navigateur peut effacer un canvas (mémoire graphique saturée, onglet en arrière-plan) : on le redessine
  const mine = bgCanvas;
  mine.addEventListener('contextrestored', () => { if (bgCanvas === mine) buildBackground(); });
  const c = bgCanvas.getContext('2d');
  c.scale(k, k);
  const r = rng(WORLD.seed * 13 + 5);

  // Décor du monde (worlds.js) : sol, chemin, ombres des obstacles, entrée, éclairage
  const SC = SCENES[id];
  SC.init(r);
  SC.ground(c, r);
  EXTRA_PATH = BRANCH_PTS.length ? BRANCH_PTS.map((p) => [p.x * TILE, p.y * TILE]) : null;   // 2e entrée : tracée avec le chemin
  SC.path(c, PATH_PTS.map((p) => [p.x * TILE, p.y * TILE]), r);
  EXTRA_PATH = null;
  SC.shadows(c);
  drawEntrance(c, th, id);
  if (BRANCH_PTS.length) drawEntrance(c, th, id, BRANCH_PTS[0]);
  SC.light(c);

  // Particules d'ambiance
  AMB = [];
  for (let i = 0; i < 34; i++) AMB.push({ x: Math.random() * COLS, y: Math.random() * ROWS, s: 0.5 + Math.random(), ph: Math.random() * 6 });
}



/* =====================================================================
   TOURS
   ===================================================================== */
// Dessine une tour centrée en (x, y) ; s = taille d'une case en pixels.
// Toutes les tours (de base et hybrides) sont des modèles cartoon (models.js).
function drawTower(c, type, level, x, y, s, angle, time, flash, stunned, mergeFx, seed) {
  if (level >= 5) return drawAscended(c, type, x, y, s, angle, time, flash, stunned, mergeFx || 0, seed);
  if (type === 'rapide') return drawGatling(c, level, x, y, s, angle, time, flash, stunned, mergeFx || 0, seed);
  return drawModelTower(c, type, level, x, y, s, angle, time, flash, stunned, mergeFx || 0, seed);
}

/* =====================================================================
   HÉROS : le gardien (dessiné debout, centré en x, y ; s = taille d'une case)
   ===================================================================== */
function drawHero(c, x, y, s, level, angle, time, flash, lvFx, id) { drawHeroFigure(c, x, y, s, level, angle, time, flash, lvFx, id); }

/* =====================================================================
   ENNEMIS
   ===================================================================== */
function drawEnemy(c, e, time, dying) {
  bzBusy = S.enemies.length > 30;
  const r = e.def.radius * TILE;
  const col = enemyColor(e.type);
  const [dx, dy] = toLocalDir(e.dx, e.dy), ang = Math.atan2(dy, dx);
  if (Math.abs(dx) > 0.3) e.face = dx > 0 ? 1 : -1;            // garde le dernier sens gauche/droite
  const lift = e.flying ? TILE * 0.38 : 0;
  const hit = clamp(e.hitFlash / 0.08, 0, 1), frozen = e.frozenUntil > S.time;
  upright(c, e.x * TILE, e.y * TILE);
  const t = e.type;
  if (t !== 'normal') softShadow(c, 0, r * 0.85, r * (e.flying ? 0.75 : 1.05), r * 0.36, e.flying ? 0.2 : 0.32);
  c.save();
  c.translate(0, -lift);
  // apparition (rebond) et mort (gonfle puis s'évanouit en tournant)
  const age = S.time - (e.born || 0);
  if (!dying && age < 0.4 && e.born !== undefined) { const q = age / 0.4, b = 1 + 2.7 * Math.pow(q - 1, 3) + 1.7 * Math.pow(q - 1, 2); c.globalAlpha = Math.min(1, q * 2.5); c.translate(0, r * 0.5 * (1 - q)); c.scale(Math.max(0.05, b), Math.max(0.05, b)); }
  if (dying) { const k = dying; c.globalAlpha = 1 - k * k; const sc = k < 0.25 ? 1 + k * 1.2 : Math.max(0.05, 1.3 - (k - 0.25) * 1.7); c.rotate(k * (e.id % 2 ? 0.9 : -0.9)); c.translate(0, -r * 0.7 * k); c.scale(sc, sc); }
  if (hit > 0 && t !== 'normal') c.scale(1 + 0.12 * hit, 1 - 0.12 * hit);   // petit écrasement quand il est touché
  if (t === 'normal') {
    drawSlime(c, { r, time, color: col, dist: e.dist, wobble: e.wobble, dx, dy, hit, frozen });
  } else if (ENEMY_ART[t]) {
    ENEMY_ART[t](c, {
      r, time, ph: e.wobble, dx, dy, ang, f: e.face || 1, walk: e.dist, hit, frozen, col, e,
      u: r / 20, lw: Math.max(1.5, r * 0.09), k: (cl) => (hit > 0 ? shade(cl, 0.55 * hit) : cl),
    });
  }
  // Effets de statut
  if (e.slowUntil > S.time && !frozen) {
    c.strokeStyle = 'rgba(160,245,240,0.9)'; c.lineWidth = 2; c.setLineDash([4, 3]);
    c.beginPath(); c.ellipse(0, r * 0.75, r * 1.1, r * 0.4, 0, 0, 6.283); c.stroke(); c.setLineDash([]);
    if (!FX.reduced) for (let i = 0; i < 2; i++) { const a = time * 2 + i * 3.14 + e.wobble; c.fillStyle = '#e8fffd'; polygon(c, Math.cos(a) * r * 1.05, r * 0.75 + Math.sin(a) * r * 0.38, r * 0.12, 4, a); c.fill(); }
  }
  if (frozen) {
    const a = clamp((e.frozenUntil - S.time) / 0.5, 0.5, 1);
    c.save(); c.globalAlpha = a;
    c.beginPath(); c.moveTo(-r * 1.1, r * 0.95); c.lineTo(-r * 1.2, -r * 0.6); c.lineTo(-r * 0.5, -r * 1.25); c.lineTo(r * 0.6, -r * 1.2); c.lineTo(r * 1.2, -r * 0.5); c.lineTo(r * 1.1, r * 0.95); c.closePath();
    c.fillStyle = 'rgba(170,235,255,0.5)'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-r * 0.8, -r * 0.8); c.lineTo(-r * 0.3, -r * 0.2); c.moveTo(r * 0.5, -r * 0.9); c.lineTo(r * 0.8, -r * 0.4); c.stroke();
    c.restore();
  }
  if (e.poisonUntil > S.time && !FX.reduced) {
    for (let i = 0; i < 3; i++) { const ph = (time * 1.2 + i * 0.33 + e.wobble) % 1; c.fillStyle = 'rgba(140,235,90,' + (0.9 - ph * 0.9) + ')'; circle(c, (i - 1) * r * 0.5, -r * (0.6 + ph * 0.8), r * (0.09 + ph * 0.06)); c.fill(); }
  }
  c.restore();
  // Barre de vie
  if (!dying && (e.hp < e.maxHp || e.shield > 0)) drawHpBar(c, e, r, -r - (e.def.boss ? 26 : 16) - lift);
  c.restore();
}

/* =====================================================================
   SCÈNE
   ===================================================================== */
function drawRange(cx, cy, range, color) {
  ctx.fillStyle = color + '22';
  ctx.strokeStyle = color + 'bb';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.arc(cx * TILE, cy * TILE, range * TILE, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.setLineDash([]);
}

let lastRender = performance.now() / 1000;
function render() {
  const time = performance.now() / 1000;
  const rdt = Math.min(0.1, time - lastRender); lastRender = time;
  ctx.save();
  if (S && S.shake > 0 && FX.shake) { const m = S.shake * 5; ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m); }
  ctx.drawImage(bgCanvas, -8, -8, W + 16, H + 16);
  if (WORLD.theme === 'void') drawVoidPortal(time);
  drawCastle(ctx, time);
  SCENES[WORLD.theme].low(time);
  if (!S) { ctx.restore(); return; }

  // Aides visuelles pendant un glisser
  const dragSrc = drag && drag.moved ? drag : (S.armed ? (S.armed === 'hero' ? { kind: 'hero' } : { kind: 'shop', type: S.armed }) : null);
  if (dragSrc) {
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const r = evaluateDrop(dragSrc, x, y);
      if (r.ok && r.action === 'merge') {
        const pulse = 0.55 + Math.sin(time * 7) * 0.3;
        ctx.strokeStyle = 'rgba(255,215,80,' + pulse + ')'; ctx.lineWidth = 4;
        roundRect(ctx, x * TILE + 3, y * TILE + 3, TILE - 6, TILE - 6, 12); ctx.stroke();
      } else if (r.ok && r.action === 'hybrid') {
        const pulse = 0.55 + Math.sin(time * 7) * 0.3;
        ctx.strokeStyle = 'rgba(214,140,255,' + pulse + ')'; ctx.lineWidth = 4;
        roundRect(ctx, x * TILE + 3, y * TILE + 3, TILE - 6, TILE - 6, 12); ctx.stroke();
      } else if (r.ok) {
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        roundRect(ctx, x * TILE + 4, y * TILE + 4, TILE - 8, TILE - 8, 10); ctx.fill();
      }
    }
  }
  // Tutoriel : case à viser, ou les deux tours à fusionner
  if (S.tuto && S.tuto.step >= 0 && S.tuto.step <= 2) {
    const pulse = 0.6 + Math.sin(time * 6) * 0.35;
    const marks = S.tuto.step === 2 ? S.towers.filter((t) => t.type === 'rapide' && !t.isHero) : (S.tuto.target ? [S.tuto.target] : []);
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,225,90,' + pulse + ')';
    for (const m of marks) { roundRect(ctx, m.x * TILE + 2, m.y * TILE + 2, TILE - 4, TILE - 4, 12); ctx.stroke(); }
    if (S.tuto.step < 2 && S.tuto.target) { ctx.fillStyle = 'rgba(255,225,90,' + pulse * 0.25 + ')'; roundRect(ctx, S.tuto.target.x * TILE + 4, S.tuto.target.y * TILE + 4, TILE - 8, TILE - 8, 10); ctx.fill(); }
  }
  if (S.selected) drawRange(S.selected.x + 0.5, S.selected.y + 0.5, S.selected.st.range, '#ffffff');

  // Tours
  for (const t of S.towers) {
    ctx.globalAlpha = drag && drag.moved && drag.tower === t ? 0.35 : 1;
    if (t.mergeFx > 0) {
      ctx.fillStyle = 'rgba(255,226,122,' + (t.mergeFx / 0.7) * 0.6 + ')';
      circle(ctx, (t.x + 0.5) * TILE, (t.y + 0.5) * TILE, TILE * (0.9 - t.mergeFx * 0.4)); ctx.fill();
    }
    upright(ctx, (t.x + 0.5) * TILE, (t.y + 0.5) * TILE);
    {   // animation : respiration, recul au tir, rebond à la pose/fusion, tremblement si étourdie
      const la = localAngle(t.angle), rk = clamp(t.flash / 0.1, 0, 1);
      const pop = t.mergeFx > 0 ? 1 + 0.16 * Math.min(1, t.mergeFx) * Math.sin(t.mergeFx * 16) : 1;
      const br = 1 + Math.sin(time * 2 + t.id) * 0.012;
      ctx.translate(-Math.cos(la) * TILE * 0.05 * rk, -Math.sin(la) * TILE * 0.05 * rk + TILE * 0.2);
      if (t.stun > S.time) ctx.rotate(Math.sin(time * 40) * 0.05);
      ctx.scale(pop * br * (1 + 0.05 * rk), pop * (2 - br) * (1 - 0.05 * rk));
      ctx.translate(0, -TILE * 0.2);
    }
    drawTower(ctx, t.type, t.level, 0, 0, TILE, localAngle(t.angle), time, t.flash, t.stun > S.time, t.mergeFx, t.id);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  if (S.hero) {
    const h = S.hero, moving = drag && drag.moved && drag.kind === 'hero';
    ctx.globalAlpha = moving ? 0.35 : 1;
    upright(ctx, (h.x + 0.5) * TILE, (h.y + 0.5) * TILE);
    drawHero(ctx, 0, 0, TILE, h.level, localAngle(h.angle), time, h.flash, h.lvFx);
    ctx.restore();
    ctx.globalAlpha = 1;
    // barre d'expérience
    const need = h.level < CONFIG.hero.maxLevel ? CONFIG.hero.xpToLevel[h.level - 1] : 1;
    const prev = h.level > 1 ? CONFIG.hero.xpToLevel[h.level - 2] : 0;
    const f = h.level >= CONFIG.hero.maxLevel ? 1 : clamp((h.xp - prev) / (need - prev), 0, 1);
    upright(ctx, (h.x + 0.5) * TILE, (h.y + 0.5) * TILE);
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(-18, TILE * 0.5 - 7, 36, 5);
    ctx.fillStyle = h.abCd > 0 ? '#ffd24a' : '#7ff3ff'; ctx.fillRect(-17, TILE * 0.5 - 6, 34 * f, 3);
    ctx.restore();
  }

  drawZones(ctx, time);
  // Morts en cours (gelées qui éclatent)
  for (const g of S.ghosts) {
    if (g.e) { drawEnemy(ctx, g.e, time, 1 - g.life / g.max); continue; }
    upright(ctx, g.x * TILE, g.y * TILE);
    drawSlimeDeath(ctx, { r: g.r, color: g.color, t: 1 - g.life / g.max, drops: FX.reduced ? 4 : 8 });
    ctx.restore();
  }
  // Ennemis (du haut vers le bas de l'écran)
  const sorted = S.enemies.slice().sort((a, b) => (ROT ? a.x - b.x : a.y - b.y));
  for (const e of sorted) drawEnemy(ctx, e, time);

  // Éclairs et rayons
  for (const b of S.bolts) {
    const a = clamp(b.life / b.max, 0, 1);
    ctx.globalAlpha = a; ctx.strokeStyle = b.color; ctx.lineWidth = b.w; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.shadowColor = b.color; ctx.shadowBlur = 12;
    ctx.beginPath();
    for (let i = 0; i < b.pts.length - 2; i += 2) {
      const x1 = b.pts[i] * TILE, y1 = b.pts[i + 1] * TILE, x2 = b.pts[i + 2] * TILE, y2 = b.pts[i + 3] * TILE;
      ctx.moveTo(x1, y1);
      if (b.smooth) ctx.lineTo(x2, y2);
      else {
        const n = 5, jx = (y2 - y1) / Math.hypot(x2 - x1, y2 - y1) || 0, jy = -(x2 - x1) / Math.hypot(x2 - x1, y2 - y1) || 0;
        for (let k = 1; k < n; k++) { const f = k / n, j = (Math.random() - 0.5) * 16; ctx.lineTo(x1 + (x2 - x1) * f + jx * j, y1 + (y2 - y1) * f + jy * j); }
        ctx.lineTo(x2, y2);
      }
    }
    ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1, b.w * 0.35); ctx.stroke();
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;
  for (const b of S.beams) {
    const a = clamp(b.life / b.max, 0, 1);
    ctx.globalAlpha = a; ctx.strokeStyle = b.color; ctx.lineWidth = 3 + a * 3; ctx.lineCap = 'round';
    ctx.shadowColor = b.color; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.moveTo(b.x1 * TILE, b.y1 * TILE); ctx.lineTo(b.x2 * TILE, b.y2 * TILE); ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  ctx.globalAlpha = 1; ctx.shadowBlur = 0;

  // Projectiles
  for (const p of S.projectiles) drawProjectile(p, time);

  // Météores
  for (const m of S.meteors) {
    const f = clamp(m.t / m.dur, 0, 1);
    if (!m.hit) {
      ctx.strokeStyle = 'rgba(255,90,40,' + (0.4 + 0.4 * Math.sin(time * 20)) + ')'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
      circle(ctx, m.x * TILE, m.y * TILE, m.r * TILE * (1.1 - f * 0.1)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,90,40,' + f * 0.2 + ')'; ctx.fill();
      upright(ctx, m.x * TILE, m.y * TILE);
      const u = (1 - f), px = -u * TILE * 2.5, py = -u * TILE * 6;
      for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,' + (140 + i * 18) + ',40,' + (0.5 - i * 0.07) + ')'; circle(ctx, px + i * 6 * u, py - i * 14 * u, 16 - i * 2); ctx.fill(); }
      ctx.fillStyle = radial(ctx, px, py, 20, '#fff4c0', '#ff4a1a'); circle(ctx, px, py, 20); ctx.fill();
      ctx.restore();
    }
  }

  // Anneaux
  for (const q of S.rings) {
    const a = clamp(q.life / q.max, 0, 1);
    ctx.strokeStyle = q.color; ctx.globalAlpha = a; ctx.lineWidth = 3 + a * 2;
    circle(ctx, q.x * TILE, q.y * TILE, q.r * TILE * (1.15 - a * 0.55)); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Particules
  for (const q of S.particles) {
    const a = clamp(q.life / q.max, 0, 1);
    ctx.fillStyle = q.color; ctx.globalAlpha = a;
    circle(ctx, q.x * TILE, q.y * TILE, q.size * TILE * (0.5 + a * 0.5)); ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (SCENES[WORLD.theme].ambient) drawAmbient(time, rdt);
  SCENES[WORLD.theme].high(time, rdt);

  // Textes flottants
  ctx.font = 'bold 17px ' + FONT; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  for (const q of S.texts) {
    ctx.globalAlpha = clamp((q.life / q.max) * 1.6, 0, 1);
    upright(ctx, q.x * TILE, q.y * TILE);
    const ty = -q.rise * TILE;
    ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineWidth = 4; ctx.strokeText(q.text, 0, ty);
    ctx.fillStyle = q.color; ctx.fillText(q.text, 0, ty);
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // Gardien en cours de glisser
  if (drag && drag.moved && drag.inside && drag.kind === 'hero') {
    const { tx, ty } = drag, r = evaluateDrop(drag, tx, ty);
    if (inGrid(tx, ty)) {
      ctx.fillStyle = r.ok ? 'rgba(255,210,74,0.35)' : 'rgba(255,90,106,0.35)';
      ctx.fillRect(tx * TILE, ty * TILE, TILE, TILE);
      if (r.ok) drawRange(tx + 0.5, ty + 0.5, (S.hero ? S.hero.st.range : heroDef(S.heroId).levels[0].range * S.rangeMul), '#ffd24a');
    }
    ctx.globalAlpha = 0.9;
    upright(ctx, drag.gx * TILE, drag.gy * TILE);
    drawHero(ctx, 0, 0, TILE, S.hero ? S.hero.level : 1, -Math.PI / 2, time, 0, 0);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // Tour en cours de glisser
  if (drag && drag.moved && drag.inside && drag.kind !== 'hero') {
    const type = drag.kind === 'shop' ? drag.type : drag.tower.type;
    const level = drag.kind === 'shop' ? 1 : drag.tower.level;
    const { tx, ty } = drag;
    const r = evaluateDrop(drag, tx, ty);
    if (inGrid(tx, ty)) {
      ctx.fillStyle = r.ok ? (r.action === 'merge' ? 'rgba(255,215,80,0.35)' : r.action === 'hybrid' ? 'rgba(214,140,255,0.38)' : 'rgba(95,209,160,0.35)') : 'rgba(255,90,106,0.35)';
      ctx.fillRect(tx * TILE, ty * TILE, TILE, TILE);
      const lv = Math.min(level + (r.action === 'merge' ? 1 : 0), CONFIG.maxLevel);
      const st = r.action === 'hybrid' ? baseStats(r.recipe, 4) : baseStats(type, lv);
      if (r.ok) drawRange(tx + 0.5, ty + 0.5, st.range * S.rangeMul, r.action === 'merge' ? '#ffd750' : r.action === 'hybrid' ? '#d68cff' : '#ffffff');
    }
    ctx.globalAlpha = 0.88;
    upright(ctx, drag.gx * TILE, drag.gy * TILE);
    drawTower(ctx, type, level, 0, 0, TILE, -Math.PI / 2, time, 0, false);
    ctx.restore();
    ctx.globalAlpha = 1;
    if (r.ok && (r.action === 'merge' || r.action === 'hybrid')) {
      ctx.font = 'bold 16px ' + FONT; ctx.textAlign = 'center';
      upright(ctx, (tx + 0.5) * TILE, (ty + 0.5) * TILE);
      const label = r.action === 'hybrid' ? 'Hybride → ' + (SAVE.recipes[r.recipe] ? CONFIG.hybrids[r.recipe].name : '???') : 'Fusion → niv. ' + (r.target.level + 1);
      ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 4; ctx.strokeText(label, 0, -TILE / 2 - 6);
      ctx.fillStyle = '#ffe27a'; ctx.fillText(label, 0, -TILE / 2 - 6);
      ctx.restore();
    }
  }

  // Viseur de sort
  if (S.casting && S.cursor) {
    const r = 1.5;
    ctx.strokeStyle = 'rgba(255,120,60,0.95)'; ctx.fillStyle = 'rgba(255,100,40,0.18)'; ctx.lineWidth = 3;
    circle(ctx, S.cursor.x * TILE, S.cursor.y * TILE, r * TILE); ctx.fill(); ctx.stroke();
  }

  // Flash d'écran
  if (S.flash > 0) { ctx.fillStyle = S.flashColor; ctx.globalAlpha = clamp(S.flash, 0, 1) * 0.35; ctx.fillRect(-10, -10, W + 20, H + 20); ctx.globalAlpha = 1; }

  // Pluie d'or active
  if (S.goldRainUntil > S.time) { ctx.fillStyle = 'rgba(255,200,60,' + (0.08 + Math.sin(time * 6) * 0.04) + ')'; ctx.fillRect(0, 0, W, H); }

  if (S.paused && (S.mode === 'build' || S.mode === 'wave')) { ctx.fillStyle = 'rgba(10,14,22,0.5)'; ctx.fillRect(-10, -10, W + 20, H + 20); }
  ctx.restore();
}

function drawProjectile(p, time) {
  const x = p.x * TILE, y = p.y * TILE;
  // traînée
  if (p.trail.length > 2 && p.kind !== 'explosive' && p.kind !== 'plague') {
    const col = p.kind === 'rapide' ? '255,255,255' : p.kind === 'poison' ? '140,240,100' : '160,250,240';
    ctx.lineCap = 'round';
    for (let i = 2; i < p.trail.length; i += 2) {
      ctx.strokeStyle = 'rgba(' + col + ',' + (i / p.trail.length) * 0.6 + ')'; ctx.lineWidth = 1 + (i / p.trail.length) * 3;
      ctx.beginPath(); ctx.moveTo(p.trail[i - 2] * TILE, p.trail[i - 1] * TILE); ctx.lineTo(p.trail[i] * TILE, p.trail[i + 1] * TILE); ctx.stroke();
    }
  }
  if (p.kind === 'rapide') {
    ctx.fillStyle = '#fffbe0'; circle(ctx, x, y, 3 + p.level * 0.6); ctx.fill();
    ctx.fillStyle = 'rgba(120,200,255,0.5)'; circle(ctx, x, y, 5 + p.level); ctx.fill();
  } else if (p.kind === 'explosive') {
    const lift = Math.sin(Math.min(1, p.age * 2) * Math.PI) * 12;
    upright(ctx, x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, 4, 5, 2.5, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = radial(ctx, 0, -lift, 8, '#777', '#1d1d1d', -2, -2); circle(ctx, 0, -lift, 5 + p.level); ctx.fill();
    ctx.fillStyle = '#ffb347'; circle(ctx, 2, -lift - 4, 2); ctx.fill();
    ctx.restore();
  } else if (p.kind === 'ralentissante') {
    ctx.fillStyle = 'rgba(160,250,240,0.35)'; circle(ctx, x, y, 9 + p.level); ctx.fill();
    ctx.fillStyle = '#e8fffd'; polygon(ctx, x, y, 5 + p.level, 4, p.age * 10); ctx.fill();
  } else if (p.kind === 'plague') {
    const lift = Math.sin(Math.min(1, p.age * 2) * Math.PI) * 12;
    upright(ctx, x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, 4, 6, 3, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = 'rgba(150,255,90,0.35)'; circle(ctx, 0, -lift, 12); ctx.fill();
    ctx.fillStyle = radial(ctx, 0, -lift, 8, '#e0ffb0', '#3f8a1f', -2, -2); circle(ctx, 0, -lift, 7); ctx.fill();
    ctx.restore();
  } else if (p.kind === 'poison') {
    ctx.fillStyle = 'rgba(120,230,80,0.35)'; circle(ctx, x, y, 8 + p.level); ctx.fill();
    ctx.fillStyle = '#b6ff8a'; circle(ctx, x, y, 4 + p.level * 0.5); ctx.fill();
  }
}

// Ambiance : feuilles, sable, neige, braises, étincelles
function drawAmbient(time, dt) {
  const kind = theme().amb;
  const lim = FX.reduced ? 8 : AMB.length;
  for (let ai = 0; ai < lim; ai++) {
    const a = AMB[ai];
    let vx = 0.3, vy = 0.2;
    if (kind === 'snow') { vx = Math.sin(time + a.ph) * 0.15; vy = 0.35 * a.s; }
    else if (kind === 'ember') { vx = Math.sin(time * 2 + a.ph) * 0.1; vy = -0.5 * a.s; }
    else if (kind === 'sand') { vx = 0.9 * a.s; vy = 0.05; }
    else if (kind === 'spark') { vx = Math.sin(time + a.ph) * 0.2; vy = -0.2 * a.s; }
    else if (kind === 'confetti') { vx = Math.sin(time * 1.5 + a.ph) * 0.3; vy = 0.4 * a.s; }
    else if (kind === 'firefly') { vx = Math.sin(time * 0.8 + a.ph) * 0.25; vy = Math.cos(time * 0.9 + a.ph * 2) * 0.2; }
    else { vx = 0.35 * a.s; vy = 0.15 + Math.sin(time + a.ph) * 0.1; }
    a.x += vx * dt; a.y += vy * dt;
    if (a.x > COLS + 0.5) a.x = -0.5; if (a.x < -0.5) a.x = COLS + 0.5;
    if (a.y > ROWS + 0.5) a.y = -0.5; if (a.y < -0.5) a.y = ROWS + 0.5;
    const x = a.x * TILE, y = a.y * TILE;
    if (kind === 'snow') { ctx.fillStyle = 'rgba(255,255,255,0.85)'; circle(ctx, x, y, 1.5 + a.s); ctx.fill(); }
    else if (kind === 'ember') { ctx.fillStyle = 'rgba(255,' + (120 + a.s * 60) + ',40,' + (0.5 + Math.sin(time * 6 + a.ph) * 0.3) + ')'; circle(ctx, x, y, 1.5 + a.s); ctx.fill(); }
    else if (kind === 'sand') { ctx.fillStyle = 'rgba(255,240,200,0.35)'; ctx.fillRect(x, y, 6 + a.s * 6, 1.2); }
    else if (kind === 'confetti') { ctx.save(); ctx.translate(x, y); ctx.rotate(time * 3 + a.ph); ctx.fillStyle = ['#ff5a6a', '#ffd23f', '#4aa8ff', '#6fe08a'][ai % 4]; ctx.fillRect(-2.5, -1.2, 5, 2.4); ctx.restore(); }
    else if (kind === 'firefly') { const g = 0.4 + Math.sin(time * 3 + a.ph * 5) * 0.4; ctx.fillStyle = 'rgba(210,255,110,' + g + ')'; circle(ctx, x, y, 2 + a.s); ctx.fill(); ctx.fillStyle = 'rgba(210,255,110,' + g * 0.25 + ')'; circle(ctx, x, y, 6); ctx.fill(); }
    else if (kind === 'spark') { ctx.fillStyle = 'rgba(220,180,255,' + (0.4 + Math.sin(time * 4 + a.ph) * 0.4) + ')'; polygon(ctx, x, y, 2 + a.s, 4, time); ctx.fill(); }
    else { ctx.fillStyle = a.s > 1.2 ? '#ffd6e8' : a.s > 0.8 ? '#fff6d5' : 'rgba(150,210,90,0.9)'; ctx.strokeStyle = 'rgba(42,29,63,0.55)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(x, y, 3.4 * a.s, 1.9 * Math.abs(Math.cos(time * 2 + a.ph)) + 0.6, time + a.ph, 0, 6.283); ctx.fill(); ctx.stroke(); }
  }
}

/* =====================================================================
   TAILLE / ROTATION DE L'ÉCRAN
   ===================================================================== */
// Le plateau de base est tourné en portrait si cela l'agrandit
function calcRot() {
  const stage = document.getElementById('stage');
  const sw = stage.clientWidth, sh = stage.clientHeight;
  if (sw < 10 || sh < 10) return ROT;
  const bw = BASE_COLS * TILE, bh = BASE_ROWS * TILE;
  return Math.min(sw / bh, sh / bw) > Math.min(sw / bw, sh / bh) * 1.05;
}
// Nombre de cases pour que la carte remplisse tout l'écran (cases d'herbe en plus autour)
function computeLayout() {
  const stage = document.getElementById('stage');
  const sw = stage.clientWidth, sh = stage.clientHeight;
  if (sw < 10 || sh < 10) return { cols: BASE_COLS, rows: BASE_ROWS };
  const ratio = calcRot() ? sh / sw : sw / sh;                 // colonnes / lignes souhaitées
  let cols = BASE_COLS, rows = BASE_ROWS;
  if (ratio > BASE_COLS / BASE_ROWS) cols = clamp(Math.round(BASE_ROWS * ratio), BASE_COLS, BASE_COLS + 20);
  else rows = clamp(Math.round(BASE_COLS / ratio), BASE_ROWS, BASE_ROWS + 14);
  return { cols, rows };
}
function applyLayout(L) {
  COLS = L.cols; ROWS = L.rows; W = COLS * TILE; H = ROWS * TILE;
  PADX = Math.floor((COLS - BASE_COLS) / 2); PADY = Math.floor((ROWS - BASE_ROWS) / 2);
}

function resize() {
  const stage = document.getElementById('stage');
  const sw = stage.clientWidth, sh = stage.clientHeight;
  if (sw < 10 || sh < 10) return;
  const rot = calcRot();
  let relayout = false;
  if (!S || S.demo) {                                          // en partie, la grille ne change plus
    const L = computeLayout();
    if (L.cols !== COLS || L.rows !== ROWS) { applyLayout(L); if (S) newGame(WORLD_IDX, true); relayout = true; }
  }
  if (rot !== ROT || relayout || !bgCanvas || VW !== (rot ? H : W) || VH !== (rot ? W : H)) {
    ROT = rot;
    VW = ROT ? H : W; VH = ROT ? W : H;      // les deux dimensions : la grille peut changer de hauteur seule
    drag = null;
    buildBackground();
  }
  // La carte remplit tout l'espace : un léger étirement (≤ 10 %) évite les bandes vides
  const fx = sw / VW, fy = sh / VH;
  const uni = Math.min(fx, fy), sx = Math.max(fx, fy) / uni <= 1.1 ? fx : uni, sy = Math.max(fx, fy) / uni <= 1.1 ? fy : uni;
  const cssW = Math.floor(VW * sx), cssH = Math.floor(VH * sy);
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.style.width = cssW + 'px';
  canvas.style.height = cssH + 'px';
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  const kx = canvas.width / VW, ky = canvas.height / VH;
  if (ROT) ctx.setTransform(0, ky, -kx, 0, H * kx, 0);
  else ctx.setTransform(kx, 0, 0, ky, 0, 0);
}
