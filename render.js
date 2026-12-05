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
let SPOTS = [];          // points lumineux animés (lave, cristaux)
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
  return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')';
}

/* =====================================================================
   THÈMES DES MONDES
   ===================================================================== */
const THEMES = {
  grass: { stage: '#5fae4a', a: '#6fae58', b: '#66a550', edge: '#6d4f2b', p1: '#c9a46a', p2: '#d9b983', amb: 'leaf', castle: ['#b8bfcc', '#9aa2b1', '#ff5a6a'], cave: '#2c2a33' },
  sand:  { stage: '#d9b873', a: '#e8cb8a', b: '#e0c280', edge: '#7a4a22', p1: '#b9823f', p2: '#cb9a58', amb: 'sand', castle: ['#e2c58a', '#c9a766', '#2fb6c9'], cave: '#40290f' },
  ice:   { stage: '#cfe6f3', a: '#e6f4fb', b: '#d8edf8', edge: '#2b5e8c', p1: '#7fb9e6', p2: '#a6d6f3', amb: 'snow', castle: ['#cfe6f5', '#a9cde6', '#4aa8ff'], cave: '#1c3550' },
  lava:  { stage: '#2a1f24', a: '#41353b', b: '#3a2f34', edge: '#120809', p1: '#6e5d64', p2: '#80707a', amb: 'ember', castle: ['#59484f', '#3d3036', '#ff6a2a'], cave: '#1a0c0c' },
  void:  { stage: '#1d1538', a: '#2a2049', b: '#2f2454', edge: '#9a6bff', p1: '#43357f', p2: '#53449a', amb: 'spark', castle: ['#6f5bb5', '#4b3c8a', '#ff7be8'], cave: '#0d0818' },
};
const theme = () => THEMES[WORLD.theme];

function enemyColor(type) {
  return {
    normal: '#e8505b', rapide: '#ffd23f', resistant: '#8d99ae', volant: '#8a5ec9', regen: '#5fb85a', bouclier: '#6aa4d9', diviseur: '#c46bd6', essaim: '#d9b04a',
    roi: '#9b5de5', scarab: '#e0a92c', yeti: '#cfe6f5', dragon: '#e0452a', voidlord: '#7a4bd8',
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
  SPOTS = [];

  // Sol : damier doux avec léger dégradé par case (la Prairie a son propre décor, voir scenery.js)
  if (id === 'grass') { prairieInit(r); prairieGround(c, r); }
  else for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const g = c.createLinearGradient(x * TILE, y * TILE, (x + 1) * TILE, (y + 1) * TILE);
    const base = (x + y) % 2 ? th.a : th.b;
    g.addColorStop(0, shade(base, 0.05)); g.addColorStop(1, shade(base, -0.05));
    c.fillStyle = g;
    c.fillRect(x * TILE, y * TILE, TILE, TILE);
  }
  // Petits détails de sol
  for (let i = 0; i < (id === 'grass' ? 0 : 170); i++) {
    const x = r() * W, y = r() * H;
    if (isPath(Math.floor(x / TILE), Math.floor(y / TILE))) continue;
    const q = r();
    upright(c, x, y);
    if (id === 'grass') {
      if (q < 0.65) { c.strokeStyle = 'rgba(40,90,35,0.55)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-3, 0); c.lineTo(-4, -6); c.moveTo(0, 0); c.lineTo(0, -8); c.moveTo(3, 0); c.lineTo(5, -5); c.stroke(); }
      else if (q < 0.9) { c.fillStyle = ['#fff6d5', '#ffd6e8', '#fce38a', '#d6e8ff'][Math.floor(r() * 4)]; for (let j = 0; j < 5; j++) { const a = (j / 5) * 6.283; circle(c, Math.cos(a) * 2.5, Math.sin(a) * 2.5, 2); c.fill(); } c.fillStyle = '#e8a33d'; circle(c, 0, 0, 1.6); c.fill(); }
      else { c.fillStyle = '#8a9099'; c.beginPath(); c.ellipse(0, 0, 5, 3.5, 0, 0, 6.283); c.fill(); c.fillStyle = '#a9b0ba'; c.beginPath(); c.ellipse(-1, -1, 3, 2, 0, 0, 6.283); c.fill(); }
    } else if (id === 'sand') {
      if (q < 0.6) { c.strokeStyle = 'rgba(150,100,40,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 7, 0.3, 2.4); c.stroke(); }
      else if (q < 0.85) { c.fillStyle = 'rgba(120,80,30,0.35)'; circle(c, 0, 0, 1.8); c.fill(); }
      else { c.strokeStyle = '#6c8f3a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -7); c.moveTo(0, -3); c.lineTo(3, -6); c.moveTo(0, -4); c.lineTo(-3, -7); c.stroke(); }
    } else if (id === 'ice') {
      if (q < 0.55) { c.strokeStyle = 'rgba(120,180,220,0.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, 0); c.lineTo(0, -3); c.lineTo(5, 2); c.lineTo(9, -2); c.stroke(); }
      else { c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(0, 0, 6, 3, 0, 0, 6.283); c.fill(); }
    } else if (id === 'lava') {
      if (q < 0.5) { c.strokeStyle = 'rgba(255,100,30,0.55)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-1, -3); c.lineTo(2, 2); c.lineTo(8, -1); c.stroke(); }
      else { c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(0, 0, 5, 3, 0, 0, 6.283); c.fill(); }
    } else {
      c.fillStyle = 'rgba(190,150,255,' + (0.25 + r() * 0.5) + ')'; polygon(c, 0, 0, 1.5 + r() * 1.5, 4, r()); c.fill();
    }
    c.restore();
  }

  // Chemin : bordure, matière, motif
  const pts = PATH_PTS.map((p) => [p.x * TILE, p.y * TILE]);
  const stroke = (w, col) => {
    c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'butt';
    c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke();
  };
  if (id === 'grass') prairiePath(c, pts, r);
  else {
  if (id === 'lava') { stroke(TILE * 1.12, 'rgba(255,90,20,0.35)'); stroke(TILE * 1.02, 'rgba(255,120,30,0.55)'); }
  if (id === 'void') { stroke(TILE * 1.12, 'rgba(150,100,255,0.28)'); }
  stroke(TILE * 0.94, th.edge);
  stroke(TILE * 0.82, th.p1);
  stroke(TILE * 0.54, th.p2);
  for (let i = 0; i < 90; i++) {
    const d = r() * PATH_LEN, p = pathPos(d), off = (r() - 0.5) * 0.62;
    const px = (p.x - p.dy * off) * TILE, py = (p.y + p.dx * off) * TILE;
    c.fillStyle = id === 'ice' ? 'rgba(255,255,255,0.55)' : id === 'void' ? 'rgba(200,170,255,0.4)' : 'rgba(0,0,0,0.18)';
    c.beginPath(); c.arc(px, py, 1.3 + r() * 2.2, 0, 6.283); c.fill();
  }
  }

  // Obstacles (cases non constructibles)
  if (id === 'grass') prairieShadows(c);
  else for (const key of BLOCKS) {
    const [bx, by] = key.split(',').map(Number);
    upright(c, (bx + 0.5) * TILE, (by + 0.5) * TILE);
    drawProp(c, id, r);
    c.restore();
    if (id === 'lava' || id === 'void') SPOTS.push({ x: bx + 0.5, y: by + 0.5, ph: r() * 6, kind: id });
  }

  // Grotte d'entrée
  const s = PATH_PTS[0], dirV = PATH_PTS[1].y !== s.y;
  upright(c, 0, s.y * TILE);
  c.fillStyle = shade(th.cave, 0.25);
  c.beginPath(); c.arc(4, 0, TILE * 0.56, -Math.PI / 2, Math.PI / 2); c.fill();
  c.fillStyle = th.cave; c.beginPath(); c.arc(2, 0, TILE * 0.46, -Math.PI / 2, Math.PI / 2); c.fill();
  const cg = c.createRadialGradient(-6, 0, 2, -6, 0, TILE * 0.4);
  cg.addColorStop(0, '#000'); cg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = cg; c.beginPath(); c.arc(-4, 0, TILE * 0.4, -Math.PI / 2, Math.PI / 2); c.fill();
  c.restore();
  void dirV;

  // Vignette douce
  if (id === 'grass') prairieLight(c);
  else {
  const vg = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, id === 'ice' ? 'rgba(20,50,90,0.28)' : 'rgba(0,0,0,0.38)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
  }


  // Particules d'ambiance
  AMB = [];
  for (let i = 0; i < 34; i++) AMB.push({ x: Math.random() * COLS, y: Math.random() * ROWS, s: 0.5 + Math.random(), ph: Math.random() * 6 });
}

// Obstacle dessiné « debout », centré sur la case
function drawProp(c, id, r) {
  const sh = () => { c.fillStyle = 'rgba(0,0,0,0.28)'; c.beginPath(); c.ellipse(0, 18, 22, 8, 0, 0, 6.283); c.fill(); };
  sh();
  if (id === 'grass') {
    c.fillStyle = '#5a3d24'; c.fillRect(-4, 4, 8, 16);
    for (const [ox, oy, rr, col] of [[0, -6, 22, '#2f7a3a'], [-12, 2, 15, '#3a8c44'], [12, 2, 15, '#3a8c44'], [-3, -12, 14, '#47a352']]) {
      c.fillStyle = radial(c, ox, oy, rr, shade(col, 0.2), col, -3, -4); circle(c, ox, oy, rr); c.fill();
    }
  } else if (id === 'sand') {
    if (r() < 0.5) { // cactus
      c.fillStyle = '#4f8f3c'; roundRect(c, -6, -18, 12, 38, 6); c.fill();
      roundRect(c, -18, -6, 8, 18, 4); c.fill(); roundRect(c, -18, 4, 14, 7, 3); c.fill();
      roundRect(c, 10, -12, 8, 18, 4); c.fill(); roundRect(c, 4, -2, 14, 7, 3); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(-3, -16, 2, 30);
    } else { // rocher
      c.fillStyle = radial(c, 0, 0, 24, '#c9a87a', '#8a6a40', -6, -6); c.beginPath(); c.moveTo(-22, 16); c.lineTo(-14, -12); c.lineTo(2, -20); c.lineTo(18, -8); c.lineTo(24, 16); c.closePath(); c.fill();
    }
  } else if (id === 'ice') {
    for (const [ox, h, w] of [[-10, 26, 9], [4, 36, 11], [16, 20, 8]]) {
      const g = c.createLinearGradient(ox - w, 0, ox + w, 0); g.addColorStop(0, '#bfe6ff'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, '#79b9e8');
      c.fillStyle = g; c.beginPath(); c.moveTo(ox - w, 16); c.lineTo(ox, 16 - h); c.lineTo(ox + w, 16); c.closePath(); c.fill();
    }
  } else if (id === 'lava') {
    c.fillStyle = radial(c, 0, 0, 24, '#6b5a60', '#1f1518', -6, -8);
    c.beginPath(); c.moveTo(-22, 16); c.lineTo(-12, -14); c.lineTo(6, -22); c.lineTo(20, -6); c.lineTo(24, 16); c.closePath(); c.fill();
    c.strokeStyle = '#ff6a1a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-6, -14); c.lineTo(-2, -4); c.lineTo(-8, 6); c.moveTo(8, -10); c.lineTo(10, 4); c.stroke();
  } else {
    for (const [ox, h, w, col] of [[-10, 24, 8, '#b58cff'], [3, 38, 11, '#d9a8ff'], [15, 22, 8, '#8a6cff']]) {
      c.fillStyle = col; c.beginPath(); c.moveTo(ox - w, 16); c.lineTo(ox - w * 0.4, 16 - h * 0.8); c.lineTo(ox, 16 - h); c.lineTo(ox + w * 0.5, 16 - h * 0.7); c.lineTo(ox + w, 16); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(ox - w * 0.4, 16 - h * 0.8); c.lineTo(ox, 16 - h); c.lineTo(ox, 10); c.closePath(); c.fill();
    }
  }
}

/* =====================================================================
   CHÂTEAU
   ===================================================================== */
function drawCastle(c, time) {
  const e = PATH_PTS[PATH_PTS.length - 1], th = theme(), [c1, c2, flag] = th.castle;
  upright(c, W - TILE * 0.5, e.y * TILE);
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(2, 24, 32, 9, 0, 0, 6.283); c.fill();
  // Corps
  const g = c.createLinearGradient(-24, 0, 24, 0); g.addColorStop(0, shade(c1, 0.15)); g.addColorStop(1, shade(c1, -0.2));
  c.fillStyle = g; c.fillRect(-24, -24, 48, 46);
  c.fillStyle = c2;
  for (let i = 0; i < 4; i++) c.fillRect(-24 + i * 13, -33, 9, 10);
  // Tours latérales
  for (const sx of [-24, 24]) {
    c.fillStyle = shade(c1, -0.1); c.fillRect(sx - 6, -34, 12, 56);
    c.fillStyle = c2; for (let i = 0; i < 2; i++) c.fillRect(sx - 6 + i * 8, -40, 5, 7);
  }
  // Porte
  c.fillStyle = '#4a2f1b'; roundRect(c, -9, -2, 18, 24, 8); c.fill();
  c.fillStyle = '#e8b04a'; circle(c, 4, 12, 1.5); c.fill();
  // Fenêtres
  c.fillStyle = id2(WORLD.theme) ? '#ffd78a' : '#2b3040'; roundRect(c, -4, -16, 8, 9, 4); c.fill();
  // Drapeau
  c.fillStyle = '#6b4a2b'; c.fillRect(-1, -58, 2, 26);
  const w = Math.sin(time * 4) * 2;
  c.fillStyle = flag; c.beginPath(); c.moveTo(1, -58); c.quadraticCurveTo(10, -58 + w, 18, -52); c.quadraticCurveTo(10, -48 - w, 1, -46); c.fill();
  c.restore();
}
const id2 = (t) => t === 'lava' || t === 'void' || t === 'ice';

/* =====================================================================
   TOURS
   ===================================================================== */
const LEVEL_TRIM = ['#5b6275', '#dfe6f3', '#ffcb3d'];

// Dessine une tour centrée en (x, y) ; s = taille d'une case en pixels
function drawTower(c, type, level, x, y, s, angle, time, flash, stunned, mergeFx, seed) {
  if (type === 'rapide') return drawGatling(c, level, x, y, s, angle, time, flash, stunned, mergeFx || 0, seed);
  if (TOWER_HEADS[type]) return drawModelTower(c, type, level, x, y, s, angle, time, flash, stunned, mergeFx || 0, seed);
  const col = towerDef(type).color;
  const hyb = !CONFIG.towers[type];
  const grow = 1 + (level - 1) * 0.07;
  const b = s * 0.8;
  // Aura niveau max
  if (level >= CONFIG.maxLevel) {
    const hue = (time * 90) % 360;
    c.save();
    c.fillStyle = 'hsla(' + hue + ',100%,70%,0.22)';
    circle(c, x, y, s * (0.62 + Math.sin(time * 4) * 0.03)); c.fill();
    c.restore();
  }
  // Socle
  c.fillStyle = 'rgba(0,0,0,0.3)';
  roundRect(c, x - b / 2 + s * 0.03, y - b / 2 + s * 0.07, b, b, s * 0.17); c.fill();
  const trim = level >= 4 ? 'hsl(' + ((time * 90) % 360) + ',95%,65%)' : LEVEL_TRIM[level - 1];
  const bg = c.createLinearGradient(x - b / 2, y - b / 2, x + b / 2, y + b / 2);
  bg.addColorStop(0, '#8b93a6'); bg.addColorStop(1, '#575f72');
  c.fillStyle = bg; roundRect(c, x - b / 2, y - b / 2, b, b, s * 0.17); c.fill();
  c.lineWidth = s * 0.055; c.strokeStyle = trim; c.stroke();
  const ig = c.createLinearGradient(x, y - b / 2, x, y + b / 2);
  ig.addColorStop(0, '#9ba3b6'); ig.addColorStop(1, '#6b7388');
  c.fillStyle = ig; roundRect(c, x - b / 2 + s * 0.07, y - b / 2 + s * 0.07, b - s * 0.14, b - s * 0.14, s * 0.12); c.fill();
  // rivets
  c.fillStyle = 'rgba(255,255,255,0.35)';
  for (const [rx, ry] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { circle(c, x + rx * b * 0.4, y + ry * b * 0.4, s * 0.025); c.fill(); }

  c.save();
  c.translate(x, y);
  if (type === 'rapide') {
    c.rotate(angle);
    const n = level, gap = s * 0.1;
    const spin = time * 20;
    for (let i = 0; i < n; i++) {
      const oy = (i - (n - 1) / 2) * gap;
      const bl = s * (0.44 + (Math.sin(spin + i) > 0 ? 0 : 0.03)) * grow;
      const g = c.createLinearGradient(0, oy - s * 0.04, 0, oy + s * 0.04);
      g.addColorStop(0, '#586179'); g.addColorStop(0.5, '#2b3345'); g.addColorStop(1, '#161b27');
      c.fillStyle = g; c.fillRect(0, oy - s * 0.04, bl, s * 0.08);
      c.fillStyle = '#10141d'; c.fillRect(bl - s * 0.04, oy - s * 0.05, s * 0.05, s * 0.1);
    }
    if (flash > 0) {
      c.fillStyle = '#fff3b0'; polygon(c, s * 0.5 * grow, 0, s * 0.12, 6, time * 9); c.fill();
      c.fillStyle = 'rgba(255,200,80,0.5)'; circle(c, s * 0.5 * grow, 0, s * 0.18); c.fill();
    }
    c.fillStyle = radial(c, 0, 0, s * 0.25 * grow, shade(col, 0.5), shade(col, -0.2), -s * 0.05, -s * 0.06);
    circle(c, 0, 0, s * 0.23 * grow); c.fill();
    c.strokeStyle = shade(col, -0.45); c.lineWidth = s * 0.02; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(-s * 0.07, -s * 0.08, s * 0.07, s * 0.04, -0.6, 0, 6.283); c.fill();
  } else if (type === 'explosive') {
    c.rotate(angle);
    const recoil = flash > 0 ? -s * 0.04 : 0;
    const L = s * 0.46 * grow, Wd = s * 0.16 * grow;
    const g = c.createLinearGradient(0, -Wd, 0, Wd); g.addColorStop(0, '#6a5448'); g.addColorStop(0.5, '#3a2a22'); g.addColorStop(1, '#1d1410');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(recoil, -Wd * 0.85); c.lineTo(L + recoil, -Wd * 1.1); c.lineTo(L + recoil, Wd * 1.1); c.lineTo(recoil, Wd * 0.85); c.closePath(); c.fill();
    c.fillStyle = col;
    for (let i = 0; i < level; i++) c.fillRect(s * (0.1 + i * 0.075) + recoil, -Wd * 1.0, s * 0.035, Wd * 2);
    c.fillStyle = '#17110d'; c.fillRect(L - s * 0.03 + recoil, -Wd * 1.15, s * 0.06, Wd * 2.3);
    if (flash > 0) { c.fillStyle = 'rgba(255,170,60,0.85)'; circle(c, L + s * 0.08, 0, s * 0.13); c.fill(); c.fillStyle = '#fff'; circle(c, L + s * 0.06, 0, s * 0.06); c.fill(); }
    c.fillStyle = radial(c, 0, 0, s * 0.26 * grow, shade(col, 0.35), shade(col, -0.35), -s * 0.05, -s * 0.05);
    polygon(c, 0, 0, s * 0.26 * grow, 8, Math.PI / 8); c.fill();
    c.strokeStyle = '#3a1d0c'; c.lineWidth = s * 0.02; c.stroke();
    c.fillStyle = '#2b1d16'; circle(c, 0, 0, s * 0.08); c.fill();
    c.fillStyle = '#ffb347'; circle(c, 0, 0, s * 0.035); c.fill();
  } else if (type === 'ralentissante') {
    const pulse = 1 + Math.sin(time * 3) * 0.06;
    c.fillStyle = 'rgba(111,227,216,0.22)'; circle(c, 0, 0, s * 0.34 * grow * pulse); c.fill();
    for (let i = 0; i < level; i++) {
      const a = time * 1.6 + (i / level) * Math.PI * 2;
      c.fillStyle = '#d8fffb'; polygon(c, Math.cos(a) * s * 0.3, Math.sin(a) * s * 0.3, s * 0.05, 4, a); c.fill();
    }
    const cg = c.createLinearGradient(-s * 0.15, -s * 0.28, s * 0.15, s * 0.28); cg.addColorStop(0, '#f0ffff'); cg.addColorStop(0.5, col); cg.addColorStop(1, shade(col, -0.45));
    c.fillStyle = cg;
    c.beginPath(); c.moveTo(0, -s * 0.3 * grow); c.lineTo(s * 0.17 * grow, -s * 0.05); c.lineTo(s * 0.11 * grow, s * 0.24 * grow); c.lineTo(-s * 0.11 * grow, s * 0.24 * grow); c.lineTo(-s * 0.17 * grow, -s * 0.05); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = s * 0.02; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.moveTo(0, -s * 0.3 * grow); c.lineTo(s * 0.04, -s * 0.05); c.lineTo(-s * 0.1, -s * 0.03); c.closePath(); c.fill();
    if (flash > 0) { c.fillStyle = 'rgba(200,255,250,0.8)'; circle(c, 0, -s * 0.1, s * 0.2); c.fill(); }
  } else if (type === 'foudre') {
    for (let i = 0; i < level; i++) {
      const w = s * (0.26 - i * 0.03) * grow, yy = s * (0.16 - i * 0.085) * grow;
      const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#6a5a9a'); g.addColorStop(0.5, '#cbb8ff'); g.addColorStop(1, '#4a3d78');
      c.fillStyle = g; c.beginPath(); c.ellipse(0, yy, w, w * 0.4, 0, 0, 6.283); c.fill();
    }
    const ty = -s * (0.12 + level * 0.06) * grow;
    c.strokeStyle = '#8f7ac8'; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(0, s * 0.1); c.lineTo(0, ty); c.stroke();
    const glow = flash > 0 ? 1 : 0.5 + Math.sin(time * 8) * 0.2;
    c.fillStyle = 'rgba(200,170,255,' + 0.35 * glow + ')'; circle(c, 0, ty, s * 0.22); c.fill();
    c.fillStyle = radial(c, 0, ty, s * 0.12, '#ffffff', col); circle(c, 0, ty, s * 0.11); c.fill();
    c.strokeStyle = 'rgba(230,215,255,0.85)'; c.lineWidth = s * 0.02;
    for (let i = 0; i < 3; i++) {
      const a = time * 7 + i * 2.1 + Math.floor(time * 6 + i) * 1.7;
      c.beginPath(); c.moveTo(0, ty); c.lineTo(Math.cos(a) * s * 0.18, ty + Math.sin(a) * s * 0.18); c.lineTo(Math.cos(a + 0.4) * s * 0.28, ty + Math.sin(a + 0.4) * s * 0.26); c.stroke();
    }
  } else if (type === 'sniper') {
    c.rotate(angle);
    const recoil = flash > 0 ? -s * 0.05 : 0;
    const L = s * (0.55 + level * 0.035);
    const g = c.createLinearGradient(0, -s * 0.04, 0, s * 0.04); g.addColorStop(0, '#6b7385'); g.addColorStop(1, '#1c212d');
    c.fillStyle = g; c.fillRect(recoil, -s * 0.04, L, s * 0.08);
    c.fillStyle = '#10141d'; c.fillRect(L - s * 0.1 + recoil, -s * 0.06, s * 0.1, s * 0.12);
    // lunette
    c.fillStyle = '#2b3345'; c.fillRect(s * 0.1 + recoil, -s * 0.13, s * 0.22, s * 0.07);
    c.fillStyle = '#ff5a5a'; circle(c, s * 0.32 + recoil, -s * 0.095, s * 0.035); c.fill();
    if (flash > 0) { c.fillStyle = '#fff2c0'; polygon(c, L + s * 0.08, 0, s * 0.12, 5, 0); c.fill(); }
    c.fillStyle = radial(c, 0, 0, s * 0.22, shade(col, 0.5), shade(col, -0.35), -s * 0.05, -s * 0.05);
    circle(c, 0, 0, s * 0.2 * grow); c.fill();
    c.strokeStyle = shade(col, -0.55); c.lineWidth = s * 0.02; c.stroke();
    c.fillStyle = '#1b1b24'; circle(c, 0, 0, s * 0.06); c.fill();
  } else if (type === 'poison') {
    const bw = s * 0.25 * grow;
    c.fillStyle = 'rgba(127,224,90,0.22)'; circle(c, 0, 0, s * 0.36 * (1 + Math.sin(time * 3) * 0.05)); c.fill();
    // fiole
    c.fillStyle = 'rgba(210,240,230,0.55)';
    c.beginPath(); c.arc(0, s * 0.04, bw, 0, Math.PI * 2); c.fill();
    c.fillRect(-s * 0.06, -s * 0.3 * grow, s * 0.12, s * 0.22 * grow);
    const lg = c.createLinearGradient(0, -bw, 0, bw); lg.addColorStop(0, '#b7ff8f'); lg.addColorStop(1, '#3c9a28');
    c.fillStyle = lg; c.beginPath(); c.arc(0, s * 0.04, bw * 0.82, 0.1, Math.PI - 0.1); c.lineTo(-bw * 0.8, s * 0.0); c.lineTo(bw * 0.8, s * 0.0); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = s * 0.025; c.beginPath(); c.arc(0, s * 0.04, bw, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#8a5a3a'; c.fillRect(-s * 0.08, -s * 0.34 * grow, s * 0.16, s * 0.06);
    for (let i = 0; i < level + 1; i++) {
      const ph = (time * 0.8 + i * 0.37) % 1;
      c.fillStyle = 'rgba(230,255,210,' + (1 - ph) + ')';
      circle(c, Math.sin(i * 2.3 + time) * bw * 0.4, s * 0.12 - ph * s * 0.45, s * 0.03 + (i % 2) * s * 0.01); c.fill();
    }
    if (flash > 0) { c.fillStyle = 'rgba(160,255,120,0.7)'; circle(c, 0, -s * 0.34, s * 0.12); c.fill(); }
  } else if (type === 'tempete') {
    // Vortex de glace et d'éclairs
    c.fillStyle = 'rgba(127,208,255,0.22)'; circle(c, 0, 0, s * 0.36); c.fill();
    for (let i = 0; i < 3; i++) {
      const a = time * 2.2 + (i / 3) * 6.283;
      c.strokeStyle = i % 2 ? 'rgba(220,240,255,0.9)' : 'rgba(150,210,255,0.9)'; c.lineWidth = s * 0.05; c.lineCap = 'round';
      c.beginPath(); c.arc(0, 0, s * (0.2 + i * 0.05), a, a + 1.9); c.stroke();
    }
    for (let i = 0; i < 4; i++) { const a = -time * 1.4 + i * 1.571; c.fillStyle = '#e8fbff'; polygon(c, Math.cos(a) * s * 0.33, Math.sin(a) * s * 0.33, s * 0.05, 4, a); c.fill(); }
    c.fillStyle = radial(c, 0, 0, s * 0.16, '#ffffff', '#6ab8ff'); circle(c, 0, 0, s * 0.15 * (flash > 0 ? 1.3 : 1)); c.fill();
    c.strokeStyle = 'rgba(210,190,255,0.95)'; c.lineWidth = s * 0.025;
    for (let i = 0; i < 3; i++) { const a = time * 9 + i * 2.1 + Math.floor(time * 7 + i) * 1.3; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * s * 0.2, Math.sin(a) * s * 0.2); c.lineTo(Math.cos(a + 0.5) * s * 0.34, Math.sin(a + 0.5) * s * 0.3); c.stroke(); }
  } else if (type === 'peste') {
    // Mortier toxique
    c.rotate(angle);
    const recoil = flash > 0 ? -s * 0.05 : 0, L = s * 0.5, Wd = s * 0.19;
    const g = c.createLinearGradient(0, -Wd, 0, Wd); g.addColorStop(0, '#6a8a44'); g.addColorStop(0.5, '#34502a'); g.addColorStop(1, '#16240f');
    c.fillStyle = g; c.beginPath(); c.moveTo(recoil, -Wd * 0.85); c.lineTo(L + recoil, -Wd * 1.15); c.lineTo(L + recoil, Wd * 1.15); c.lineTo(recoil, Wd * 0.85); c.closePath(); c.fill();
    c.fillStyle = '#b6ff6a'; for (let i = 0; i < 3; i++) c.fillRect(s * (0.1 + i * 0.1) + recoil, -Wd, s * 0.035, Wd * 2);
    c.fillStyle = 'rgba(150,255,90,0.55)'; circle(c, L + s * 0.03 + recoil, 0, s * (flash > 0 ? 0.16 : 0.09)); c.fill();
    c.fillStyle = radial(c, 0, 0, s * 0.27, '#d6ff9a', '#2f6a1a', -s * 0.06, -s * 0.06); polygon(c, 0, 0, s * 0.27, 8, Math.PI / 8); c.fill();
    c.strokeStyle = '#13300a'; c.lineWidth = s * 0.025; c.stroke();
    for (let i = 0; i < 4; i++) { const ph = (time * 0.9 + i * 0.27) % 1; c.fillStyle = 'rgba(230,255,190,' + (1 - ph) + ')'; circle(c, Math.sin(i * 2.1 + time) * s * 0.1, -ph * s * 0.28, s * 0.03); c.fill(); }
  } else if (type === 'rail') {
    // Canon à rails
    c.rotate(angle);
    const recoil = flash > 0 ? -s * 0.06 : 0, L = s * 0.66;
    for (const sd of [-1, 1]) {
      const g = c.createLinearGradient(0, sd * s * 0.1 - s * 0.03, 0, sd * s * 0.1 + s * 0.03); g.addColorStop(0, '#7a8296'); g.addColorStop(1, '#262c3a');
      c.fillStyle = g; c.fillRect(recoil, sd * s * 0.1 - s * 0.035, L, s * 0.07);
    }
    for (let i = 0; i < 4; i++) {
      const gl = 0.5 + 0.5 * Math.sin(time * 6 - i), x = s * (0.12 + i * 0.13) + recoil;
      c.fillStyle = 'rgba(255,' + Math.round(110 + gl * 80) + ',60,' + (0.6 + gl * 0.4) + ')'; c.fillRect(x, -s * 0.15, s * 0.045, s * 0.3);
    }
    c.fillStyle = 'rgba(255,170,100,' + (flash > 0 ? 0.9 : 0.3 + 0.2 * Math.sin(time * 8)) + ')'; circle(c, L + recoil, 0, s * (flash > 0 ? 0.16 : 0.07)); c.fill();
    c.fillStyle = radial(c, 0, 0, s * 0.22, '#ffd0a8', '#a8401a', -s * 0.05, -s * 0.05); circle(c, 0, 0, s * 0.21); c.fill();
    c.strokeStyle = '#3a1608'; c.lineWidth = s * 0.02; c.stroke();
    c.fillStyle = '#1b1b24'; circle(c, 0, 0, s * 0.06); c.fill();
  } else if (type === 'tesla') {
    // Bobine toxique
    for (let i = 0; i < 4; i++) {
      const w = s * (0.27 - i * 0.04), yy = s * (0.18 - i * 0.1);
      const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#4a6a2a'); g.addColorStop(0.5, '#d6ff8a'); g.addColorStop(1, '#2f4a1a');
      c.fillStyle = g; c.beginPath(); c.ellipse(0, yy, w, w * 0.4, 0, 0, 6.283); c.fill();
    }
    const ty = -s * 0.28;
    c.strokeStyle = '#7f9a4a'; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(0, s * 0.1); c.lineTo(0, ty); c.stroke();
    const glow = flash > 0 ? 1 : 0.55 + Math.sin(time * 8) * 0.2;
    c.fillStyle = 'rgba(190,255,90,' + 0.35 * glow + ')'; circle(c, 0, ty, s * 0.25); c.fill();
    c.fillStyle = radial(c, 0, ty, s * 0.13, '#ffffff', '#9be05a'); circle(c, 0, ty, s * 0.12); c.fill();
    c.strokeStyle = 'rgba(225,255,150,0.9)'; c.lineWidth = s * 0.022;
    for (let i = 0; i < 4; i++) { const a = time * 8 + i * 1.6 + Math.floor(time * 6 + i) * 1.9; c.beginPath(); c.moveTo(0, ty); c.lineTo(Math.cos(a) * s * 0.2, ty + Math.sin(a) * s * 0.2); c.lineTo(Math.cos(a + 0.4) * s * 0.32, ty + Math.sin(a + 0.4) * s * 0.28); c.stroke(); }
    for (let i = 0; i < 3; i++) { const ph = (time * 0.7 + i * 0.33) % 1; c.fillStyle = 'rgba(200,255,140,' + (1 - ph) + ')'; circle(c, Math.sin(i * 2.4 + time) * s * 0.18, s * 0.2 - ph * s * 0.4, s * 0.025); c.fill(); }
  }
  c.restore();

  if (stunned) {
    c.fillStyle = 'rgba(255,100,30,0.35)'; roundRect(c, x - b / 2, y - b / 2, b, b, s * 0.17); c.fill();
    c.font = 'bold ' + Math.round(s * 0.3) + 'px ' + FONT; c.textAlign = 'center'; c.fillStyle = '#fff';
    c.fillText('✖', x, y + s * 0.1);
  }
  if (hyb) {
    c.fillStyle = 'hsl(' + ((time * 120) % 360) + ',100%,68%)'; c.strokeStyle = '#3a1450'; c.lineWidth = s * 0.02;
    const py = y + b / 2 - s * 0.01;
    c.beginPath(); c.moveTo(x, py - s * 0.1); c.lineTo(x + s * 0.09, py); c.lineTo(x, py + s * 0.1); c.lineTo(x - s * 0.09, py); c.closePath(); c.fill(); c.stroke();
    return;
  }
  // Étoiles de niveau
  for (let i = 0; i < level; i++) {
    const px = x + (i - (level - 1) / 2) * s * 0.15, py = y + b / 2 - s * 0.01;
    c.fillStyle = level >= 4 ? 'hsl(' + ((time * 120 + i * 40) % 360) + ',100%,65%)' : '#ffcb3d';
    c.strokeStyle = '#5a4008'; c.lineWidth = s * 0.015;
    star(c, px, py, s * 0.075); c.fill(); c.stroke();
  }
}

/* =====================================================================
   HÉROS : le gardien (dessiné debout, centré en x, y ; s = taille d'une case)
   ===================================================================== */
function drawHero(c, x, y, s, level, angle, time, flash, lvFx) {
  const col = CONFIG.hero.color, bob = Math.sin(time * 3) * s * 0.012;
  // aura au sol
  c.fillStyle = 'rgba(255,210,74,' + (0.16 + level * 0.04 + Math.sin(time * 3) * 0.04) + ')';
  c.beginPath(); c.ellipse(x, y + s * 0.2, s * (0.4 + level * 0.025), s * 0.17, 0, 0, 6.283); c.fill();
  if (lvFx > 0) { c.strokeStyle = 'rgba(255,240,150,' + lvFx + ')'; c.lineWidth = 3; circle(c, x, y, s * (0.9 - lvFx * 0.35)); c.stroke(); }
  c.save();
  c.translate(x, y + bob);
  // cape
  c.fillStyle = '#b0243a'; c.beginPath(); c.moveTo(-s * 0.2, -s * 0.05); c.lineTo(s * 0.2, -s * 0.05); c.lineTo(s * 0.28 + Math.sin(time * 4) * s * 0.02, s * 0.34); c.lineTo(-s * 0.28, s * 0.34); c.closePath(); c.fill();
  c.fillStyle = '#7d1628'; c.fillRect(-s * 0.2, -s * 0.05, s * 0.4, s * 0.05);
  // épée (vers la cible)
  c.save(); c.rotate(angle);
  const sw = flash > 0 ? 1 : 0;
  c.strokeStyle = sw ? 'rgba(255,245,180,0.95)' : '#dfe6f3'; c.lineWidth = s * 0.06; c.lineCap = 'round';
  if (sw) { c.shadowColor = '#ffe27a'; c.shadowBlur = 10; }
  c.beginPath(); c.moveTo(s * 0.12, 0); c.lineTo(s * (0.46 + level * 0.02), 0); c.stroke();
  c.shadowBlur = 0;
  c.strokeStyle = '#8a5a1a'; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(s * 0.12, -s * 0.07); c.lineTo(s * 0.12, s * 0.07); c.stroke();
  c.restore();
  // armure
  c.fillStyle = radial(c, 0, 0, s * 0.3, '#f2f5fb', '#6a7388', -s * 0.07, -s * 0.09);
  c.beginPath(); c.ellipse(0, s * 0.06, s * 0.2, s * 0.24, 0, 0, 6.283); c.fill();
  c.strokeStyle = '#3d4658'; c.lineWidth = s * 0.02; c.stroke();
  c.fillStyle = col; circle(c, 0, s * 0.08, s * 0.05); c.fill();
  // bouclier
  c.fillStyle = radial(c, -s * 0.22, s * 0.08, s * 0.16, shade(col, 0.4), shade(col, -0.35), -s * 0.03, -s * 0.03);
  c.beginPath(); c.moveTo(-s * 0.34, -s * 0.04); c.lineTo(-s * 0.1, -s * 0.04); c.lineTo(-s * 0.1, s * 0.12); c.quadraticCurveTo(-s * 0.22, s * 0.3, -s * 0.34, s * 0.12); c.closePath(); c.fill();
  c.strokeStyle = '#5a3d08'; c.lineWidth = s * 0.02; c.stroke();
  // casque + plumet
  c.fillStyle = radial(c, 0, -s * 0.2, s * 0.17, '#f7f9fd', '#7a8399', -s * 0.04, -s * 0.05);
  circle(c, 0, -s * 0.2, s * 0.15); c.fill(); c.strokeStyle = '#3d4658'; c.stroke();
  c.fillStyle = '#1b1f2b'; c.fillRect(-s * 0.1, -s * 0.22, s * 0.2, s * 0.04);
  c.fillStyle = '#e0334a'; c.beginPath(); c.moveTo(0, -s * 0.34); c.quadraticCurveTo(s * 0.18, -s * 0.46 + Math.sin(time * 5) * s * 0.02, s * 0.14, -s * 0.24); c.quadraticCurveTo(s * 0.04, -s * 0.3, 0, -s * 0.34); c.fill();
  c.restore();
  // étoiles de niveau
  for (let i = 0; i < level; i++) {
    c.fillStyle = '#ffcb3d'; c.strokeStyle = '#5a4008'; c.lineWidth = s * 0.015;
    star(c, x + (i - (level - 1) / 2) * s * 0.13, y + s * 0.42, s * 0.06); c.fill(); c.stroke();
  }
}

/* =====================================================================
   ENNEMIS
   ===================================================================== */
function eyes(c, ang, r, size, color, angry) {
  const lx = Math.cos(ang) * r * 0.3, ly = Math.sin(ang) * r * 0.3;
  for (const side of [-1, 1]) {
    const ex = lx + Math.cos(ang + Math.PI / 2) * side * r * 0.32, ey = ly + Math.sin(ang + Math.PI / 2) * side * r * 0.32 - r * 0.1;
    c.fillStyle = color; circle(c, ex, ey, r * size); c.fill();
    c.fillStyle = '#1b1b24'; circle(c, ex + Math.cos(ang) * r * size * 0.4, ey + Math.sin(ang) * r * size * 0.4, r * size * 0.52); c.fill();
    if (angry) {
      c.strokeStyle = '#2a1640'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(ex - r * 0.2, ey - r * 0.25 - side * r * 0.06); c.lineTo(ex + r * 0.2, ey - r * 0.25 + side * r * 0.06); c.stroke();
    }
  }
}
function body(c, r, col, ox = 0, oy = 0, sx = 1, sy = 1) {
  c.fillStyle = radial(c, 0, 0, r * 1.1, shade(col, 0.45), shade(col, -0.25), -r * 0.35, -r * 0.4);
  c.beginPath(); c.ellipse(ox, oy, r * sx, r * sy, 0, 0, 6.283); c.fill();
  c.strokeStyle = shade(col, -0.5); c.lineWidth = 1.5; c.stroke();
}

function drawEnemy(c, e, time) {
  const r = e.def.radius * TILE;
  const col = enemyColor(e.type);
  const slime = e.type === 'normal';
  const bob = slime ? 0 : Math.sin(time * 8 + e.wobble) * 1.6;
  const [ldx, ldy] = toLocalDir(e.dx, e.dy);
  const dx = ldx, dy = ldy, ang = Math.atan2(dy, dx);
  const lift = e.flying ? TILE * 0.38 : 0;
  upright(c, e.x * TILE, e.y * TILE);
  // Ombre au sol
  if (!slime) {
  c.fillStyle = 'rgba(0,0,0,' + (e.flying ? 0.18 : 0.28) + ')';
  c.beginPath(); c.ellipse(0, r * 0.8, r * (e.flying ? 0.7 : 0.95), r * 0.35, 0, 0, 6.283); c.fill();
  }
  c.save();
  c.translate(0, bob - lift);
  const t = e.type;
  if (t === 'normal') {
    drawSlime(c, { r, time, color: col, dist: e.dist, wobble: e.wobble, dx, dy, hit: clamp(e.hitFlash / 0.08, 0, 1), frozen: e.frozenUntil > S.time });
  } else if (t === 'rapide') {
    c.strokeStyle = 'rgba(255,240,180,0.6)'; c.lineWidth = 2;
    for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-dx * r * 1.2 - dy * i * r * 0.5, -dy * r * 1.2 + dx * i * r * 0.5); c.lineTo(-dx * r * 2.4 - dy * i * r * 0.5, -dy * r * 2.4 + dx * i * r * 0.5); c.stroke(); }
    c.rotate(ang);
    c.fillStyle = radial(c, 0, 0, r * 1.4, shade(col, 0.4), shade(col, -0.2));
    c.beginPath(); c.moveTo(r * 1.4, 0); c.lineTo(-r * 0.2, -r * 0.7); c.lineTo(-r, -r * 1.05); c.lineTo(-r * 0.55, 0); c.lineTo(-r, r * 1.05); c.lineTo(-r * 0.2, r * 0.7); c.closePath(); c.fill();
    c.strokeStyle = shade(col, -0.5); c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#2b2b2b'; circle(c, r * 0.45, 0, r * 0.2); c.fill();
    c.fillStyle = '#fff'; circle(c, r * 0.5, -r * 0.05, r * 0.07); c.fill();
  } else if (t === 'resistant') {
    c.fillStyle = '#4a5365'; polygon(c, 0, 0, r * 1.12, 6, 0.3); c.fill();
    c.fillStyle = radial(c, 0, 0, r, shade(col, 0.4), shade(col, -0.3), -r * 0.3, -r * 0.3); polygon(c, 0, 0, r * 0.92, 6, 0.3); c.fill();
    c.fillStyle = '#4a5365';
    for (let i = 0; i < 6; i++) { const a = 0.3 + (i / 6) * 6.283; circle(c, Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, r * 0.09); c.fill(); }
    c.strokeStyle = '#3d4658'; c.lineWidth = 2; polygon(c, 0, 0, r * 0.5, 6, 0.3); c.stroke();
    eyes(c, ang, r * 0.8, 0.25, '#ffdf6b');
  } else if (t === 'volant') {
    const flap = Math.sin(time * 16 + e.wobble);
    c.fillStyle = '#5a3a8a';
    for (const side of [-1, 1]) {
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(side * r * 1.2, -r * (0.9 + flap * 0.6), side * r * 2.0, -r * (0.2 + flap * 0.4)); c.quadraticCurveTo(side * r * 1.4, r * 0.4, side * r * 1.0, r * 0.5); c.quadraticCurveTo(side * r * 0.8, r * 0.1, 0, r * 0.4); c.fill();
    }
    body(c, r * 0.8, col);
    c.fillStyle = col; c.beginPath(); c.moveTo(-r * 0.5, -r * 0.6); c.lineTo(-r * 0.3, -r * 1.2); c.lineTo(-r * 0.05, -r * 0.7); c.moveTo(r * 0.5, -r * 0.6); c.lineTo(r * 0.3, -r * 1.2); c.lineTo(r * 0.05, -r * 0.7); c.fill();
    c.fillStyle = '#ff4a4a'; circle(c, -r * 0.28, -r * 0.1, r * 0.14); c.fill(); circle(c, r * 0.28, -r * 0.1, r * 0.14); c.fill();
  } else if (t === 'regen') {
    body(c, r, col, 0, 0, 1.05, 0.95);
    c.fillStyle = '#e8f0c8'; c.beginPath(); c.moveTo(-r * 0.5, r * 0.25); c.lineTo(-r * 0.45, r * 0.7); c.lineTo(-r * 0.3, r * 0.3); c.moveTo(r * 0.5, r * 0.25); c.lineTo(r * 0.45, r * 0.7); c.lineTo(r * 0.3, r * 0.3); c.fill();
    eyes(c, ang, r, 0.26, '#fff6a0', true);
    const pl = 0.6 + Math.sin(time * 5 + e.wobble) * 0.3;
    c.fillStyle = 'rgba(180,255,170,' + pl + ')'; c.fillRect(-r * 0.12, -r * 1.45, r * 0.24, r * 0.7); c.fillRect(-r * 0.35, -r * 1.22, r * 0.7, r * 0.24);
  } else if (t === 'bouclier') {
    body(c, r * 0.85, '#8d99ae');
    c.fillStyle = col; c.beginPath(); c.arc(0, -r * 0.2, r * 0.7, Math.PI, 0); c.lineTo(r * 0.7, 0); c.lineTo(-r * 0.7, 0); c.fill();
    eyes(c, ang, r * 0.8, 0.22, '#fff');
    if (e.shield > 0) {
      const f = e.shield / (e.maxShield || 1), hit = S.time - (e.shieldHit || -9) < 0.15;
      c.strokeStyle = 'rgba(120,220,255,' + (0.45 + f * 0.45) + ')'; c.lineWidth = 2.5 + f * 2;
      c.fillStyle = 'rgba(120,200,255,' + (hit ? 0.35 : 0.15) + ')';
      circle(c, 0, 0, r * 1.3); c.fill(); c.stroke();
    }
  } else if (t === 'diviseur') {
    const sp = 0.25 + Math.sin(time * 5 + e.wobble) * 0.08;
    body(c, r * 0.75, col, -r * sp, 0); body(c, r * 0.75, col, r * sp, 0);
    body(c, r * 0.8, col);
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -r * 0.7); c.lineTo(0, r * 0.7); c.stroke();
    eyes(c, ang, r, 0.24, '#fff');
  } else if (t === 'essaim') {
    const fl = Math.sin(time * 40 + e.wobble);
    c.fillStyle = 'rgba(255,255,255,0.7)';
    c.beginPath(); c.ellipse(-r * 0.6, -r * (0.8 + fl * 0.3), r * 0.8, r * 0.45, -0.6, 0, 6.283); c.fill();
    c.beginPath(); c.ellipse(r * 0.6, -r * (0.8 + fl * 0.3), r * 0.8, r * 0.45, 0.6, 0, 6.283); c.fill();
    body(c, r, col);
    c.fillStyle = '#1b1b24'; circle(c, r * 0.3, -r * 0.1, r * 0.25); c.fill();
  } else if (t === 'roi') {
    c.fillStyle = '#6a3aa8';
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + time; c.beginPath(); c.moveTo(Math.cos(a - 0.15) * r * 0.9, Math.sin(a - 0.15) * r * 0.9); c.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); c.lineTo(Math.cos(a + 0.15) * r * 0.9, Math.sin(a + 0.15) * r * 0.9); c.fill(); }
    const sq = 1 + Math.sin(time * 4) * 0.05;
    body(c, r, col, 0, 0, sq, 2 - sq);
    eyes(c, ang, r, 0.22, '#ffef9f', true);
    crown(c, r);
  } else if (t === 'scarab') {
    c.rotate(ang);
    c.strokeStyle = '#4a3410'; c.lineWidth = 3;
    for (let i = -1; i <= 1; i++) for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(i * r * 0.5, sd * r * 0.5); c.lineTo(i * r * 0.5 + Math.sin(time * 8 + i) * r * 0.2, sd * r * 1.25); c.stroke(); }
    c.fillStyle = radial(c, 0, 0, r * 1.2, '#ffe27a', '#a8741a', -r * 0.3, -r * 0.3);
    c.beginPath(); c.ellipse(0, 0, r * 1.15, r * 0.9, 0, 0, 6.283); c.fill(); c.strokeStyle = '#5a3d08'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = '#5a3d08'; c.lineWidth = 2; c.beginPath(); c.moveTo(-r * 1.1, 0); c.lineTo(r * 0.5, 0); c.stroke();
    c.fillStyle = '#2fb6c9'; circle(c, -r * 0.1, -r * 0.4, r * 0.18); c.fill(); circle(c, -r * 0.1, r * 0.4, r * 0.18); c.fill();
    c.fillStyle = '#3a2a10'; c.beginPath(); c.arc(r * 0.85, 0, r * 0.45, 0, 6.283); c.fill();
    c.fillStyle = '#3a2a10'; c.beginPath(); c.moveTo(r * 1.2, -r * 0.1); c.lineTo(r * 1.7, -r * 0.5); c.lineTo(r * 1.35, 0); c.lineTo(r * 1.7, r * 0.5); c.lineTo(r * 1.2, r * 0.1); c.fill();
    c.fillStyle = '#ff5a3a'; circle(c, r * 0.95, -r * 0.2, r * 0.1); c.fill(); circle(c, r * 0.95, r * 0.2, r * 0.1); c.fill();
  } else if (t === 'yeti') {
    const rg = e.rage;
    const fur = rg ? '#ffc0b0' : col;
    for (const sd of [-1, 1]) { c.fillStyle = shade(fur, -0.1); c.beginPath(); c.ellipse(sd * r * 1.05, r * 0.1 + Math.sin(time * 6 + sd) * r * 0.1, r * 0.4, r * 0.55, sd * 0.3, 0, 6.283); c.fill(); }
    body(c, r, fur);
    c.fillStyle = rg ? 'rgba(255,60,40,0.35)' : 'rgba(120,180,230,0.25)'; circle(c, 0, r * 0.2, r * 0.7); c.fill();
    eyes(c, ang, r, 0.2, rg ? '#ff7a6a' : '#ffffff', true);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-r * 0.4, r * 0.35); c.lineTo(-r * 0.3, r * 0.7); c.lineTo(-r * 0.15, r * 0.35); c.moveTo(r * 0.4, r * 0.35); c.lineTo(r * 0.3, r * 0.7); c.lineTo(r * 0.15, r * 0.35); c.fill();
    if (rg) { c.strokeStyle = 'rgba(255,90,60,0.7)'; c.lineWidth = 3; circle(c, 0, 0, r * (1.2 + Math.sin(time * 12) * 0.05)); c.stroke(); }
  } else if (t === 'dragon') {
    const flap = Math.sin(time * 6);
    c.fillStyle = '#7a1f12';
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.5, 0); c.lineTo(sd * r * 1.9, -r * (0.8 + flap * 0.4)); c.lineTo(sd * r * 1.5, r * 0.1); c.lineTo(sd * r * 1.8, r * 0.7); c.lineTo(sd * r * 0.6, r * 0.5); c.closePath(); c.fill(); }
    c.fillStyle = 'rgba(255,120,30,0.28)'; circle(c, 0, 0, r * (1.45 + Math.sin(time * 9) * 0.06)); c.fill();
    body(c, r, col);
    c.fillStyle = '#ffb347'; c.beginPath(); c.ellipse(0, r * 0.35, r * 0.55, r * 0.4, 0, 0, 6.283); c.fill();
    c.fillStyle = '#3a1208'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.35, -r * 0.7); c.lineTo(sd * r * 0.7, -r * 1.4); c.lineTo(sd * r * 0.7, -r * 0.6); c.fill(); }
    eyes(c, ang, r, 0.2, '#ffe27a', true);
    circle(c, -r * 0.15, r * 0.4, r * 0.05); c.fill(); circle(c, r * 0.15, r * 0.4, r * 0.05); c.fill();
  } else if (t === 'voidlord') {
    c.fillStyle = 'rgba(120,70,220,0.25)'; circle(c, 0, 0, r * (1.5 + Math.sin(time * 5) * 0.08)); c.fill();
    for (let i = 0; i < 6; i++) { const a = time * 1.5 + (i / 6) * 6.283; c.fillStyle = '#c9a8ff'; polygon(c, Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3, r * 0.15, 4, a); c.fill(); }
    c.fillStyle = radial(c, 0, 0, r * 1.1, '#6b4bb8', '#0d0818', -r * 0.3, -r * 0.3); circle(c, 0, 0, r); c.fill();
    c.strokeStyle = '#b58cff'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#ff7be8'; c.beginPath(); c.ellipse(0, -r * 0.05, r * 0.55, r * 0.28, 0, 0, 6.283); c.fill();
    c.fillStyle = '#10051c'; circle(c, Math.cos(ang) * r * 0.15, -r * 0.05 + Math.sin(ang) * r * 0.1, r * 0.17); c.fill();
  }
  // Effets de statut
  if (e.slowUntil > S.time) {
    c.strokeStyle = 'rgba(160,245,240,0.9)'; c.lineWidth = 2; c.setLineDash([4, 3]);
    circle(c, 0, 0, r * 1.25); c.stroke(); c.setLineDash([]);
  }
  if (e.frozenUntil > S.time) {
    const a = clamp((e.frozenUntil - S.time) / 0.5, 0.5, 1);
    c.fillStyle = 'rgba(170,235,255,' + 0.55 * a + ')'; c.strokeStyle = 'rgba(230,252,255,' + a + ')'; c.lineWidth = 2.5;
    roundRect(c, -r * 1.2, -r * 1.2, r * 2.4, r * 2.4, r * 0.35); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-r * 0.7, -r * 0.9); c.lineTo(-r * 0.1, -r * 0.2); c.lineTo(-r * 0.5, r * 0.5); c.moveTo(r * 0.6, -r * 0.7); c.lineTo(r * 0.2, 0); c.stroke();
  }
  if (e.poisonUntil > S.time) { c.fillStyle = 'rgba(120,230,80,0.28)'; circle(c, 0, 0, r * 1.15); c.fill(); }
  if (e.hitFlash > 0 && !slime) { c.fillStyle = 'rgba(255,255,255,0.5)'; circle(c, 0, 0, r * 1.02); c.fill(); }
  c.restore();
  // Barre de vie
  if (e.hp < e.maxHp || e.shield > 0) {
    const bw = Math.max(26, r * 2.2), bh = e.def.boss ? 7 : 4;
    const bx = -bw / 2, by = -r - 14 - lift + bob;
    c.fillStyle = 'rgba(0,0,0,0.65)'; c.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    const f = clamp(e.hp / e.maxHp, 0, 1);
    c.fillStyle = f > 0.5 ? '#5fd17a' : f > 0.25 ? '#ffcb3d' : '#ff5a5a';
    c.fillRect(bx, by, bw * f, bh);
    if (e.shield > 0) { c.fillStyle = '#7fd8ff'; c.fillRect(bx, by - 2, bw * clamp(e.shield / (e.maxShield || 1), 0, 1), 2); }
  }
  c.restore();
}
function crown(c, r) {
  c.fillStyle = '#ffcb3d'; c.strokeStyle = '#8a5a08'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(-r * 0.5, -r * 0.75); c.lineTo(-r * 0.5, -r * 1.15); c.lineTo(-r * 0.25, -r * 0.95); c.lineTo(0, -r * 1.25); c.lineTo(r * 0.25, -r * 0.95); c.lineTo(r * 0.5, -r * 1.15); c.lineTo(r * 0.5, -r * 0.75); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#ff4a6a'; circle(c, 0, -r * 0.95, r * 0.08); c.fill();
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
  drawSpots(time);
  drawCastle(ctx, time);
  if (WORLD.theme === 'grass') drawPrairieLow(time);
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

  // Morts en cours (gelées qui éclatent)
  for (const g of S.ghosts) {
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

  drawAmbient(time, rdt);
  if (WORLD.theme === 'grass') drawPrairieHigh(time, rdt);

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
      if (r.ok) drawRange(tx + 0.5, ty + 0.5, (S.hero ? S.hero.st.range : CONFIG.hero.levels[0].range * S.rangeMul), '#ffd24a');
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

// Points lumineux animés (lave, cristaux)
function drawSpots(time) {
  for (const s of SPOTS) {
    const a = 0.5 + Math.sin(time * 2 + s.ph) * 0.3;
    const col = s.kind === 'lava' ? '255,110,30' : '190,130,255';
    const g = ctx.createRadialGradient(s.x * TILE, s.y * TILE, 4, s.x * TILE, s.y * TILE, TILE * 0.8);
    g.addColorStop(0, 'rgba(' + col + ',' + a * 0.5 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
    ctx.fillStyle = g; ctx.fillRect((s.x - 0.8) * TILE, (s.y - 0.8) * TILE, TILE * 1.6, TILE * 1.6);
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
    else { vx = 0.35 * a.s; vy = 0.15 + Math.sin(time + a.ph) * 0.1; }
    a.x += vx * dt; a.y += vy * dt;
    if (a.x > COLS + 0.5) a.x = -0.5; if (a.x < -0.5) a.x = COLS + 0.5;
    if (a.y > ROWS + 0.5) a.y = -0.5; if (a.y < -0.5) a.y = ROWS + 0.5;
    const x = a.x * TILE, y = a.y * TILE;
    if (kind === 'snow') { ctx.fillStyle = 'rgba(255,255,255,0.85)'; circle(ctx, x, y, 1.5 + a.s); ctx.fill(); }
    else if (kind === 'ember') { ctx.fillStyle = 'rgba(255,' + (120 + a.s * 60) + ',40,' + (0.5 + Math.sin(time * 6 + a.ph) * 0.3) + ')'; circle(ctx, x, y, 1.5 + a.s); ctx.fill(); }
    else if (kind === 'sand') { ctx.fillStyle = 'rgba(255,240,200,0.35)'; ctx.fillRect(x, y, 6 + a.s * 6, 1.2); }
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
