'use strict';

/* =====================================================================
   MODÈLES 2D (cartoon 2.5D) : chaque personnage est assemblé en code à partir
   de pièces (socle, dôme, canons, yeux…) animées par quelques paramètres :
   temps (repos), tir (flash), fusion (mergeFx), distance parcourue (marche).
   Les pièces sont dessinées de l'arrière vers l'avant, avec le même contour.
   ===================================================================== */

/* =====================================================================
   TOUR = socle propre au type (socles.js) + « tête » (tetes.js pour les tours de
   base, tetes2.js pour les hybrides) + étoiles de niveau.
   ===================================================================== */

function drawModelTower(c, type, level, x, y, s, angle, time, flash, stunned, mergeFx, seed) {
  const u = s / 64, ph = (seed || 0) * 1.7;
  const fk = clamp(flash / 0.1, 0, 1);                       // 1 juste après un tir
  const pop = mergeFx > 0 ? Math.sin(clamp(mergeFx, 0, 1) * Math.PI) : 0;
  const hyb = !CONFIG.towers[type];
  const trim = level >= 4 ? rainbow(time) : SOC_TRIM[level - 1];
  const col = towerDef(type).color;

  c.save();
  c.translate(x, y);
  const rest = c.getTransform();
  c.scale(1 + pop * 0.22, 1 + pop * 0.16);
  if (level >= 4 && !EXTRA_STARS && !FX.reduced) glow(c, 0, 0, 44 * u, hyb ? col : '#fff0c0', 0.3 + 0.06 * Math.sin(time * 2));
  softShadow(c, 4 * u, 16 * u, 36 * u, 19 * u, 0.42);
  drawSocle(c, type, level, u, time, fk);
  softShadow(c, 1.5 * u, 2 * u, 17 * u, 8 * u, 0.4);          // ombre de contact de la tête sur le plateau
  const head = TOWER_HEADS[type];
  const bo = BOITE_TOUR[type] || [46, 62, 30];
  if (head) relief(c, bo[0] * u, bo[1] * u, bo[2] * u, (k) => head(k, { u, level, angle, time, fk, ph, col, trim }), {
    d: 1.9 * u, tint: '#ff7a2a', tintA: stunned ? 0.3 : 0,
    key: seed === undefined ? undefined : 't' + seed, t: rest, sig: type + level + (stunned ? 's' : '') + (fk > 0 ? Math.ceil(fk * 4) : 0) + '|' + Math.round(angle * 14), age: 0.06,
  });
  // Étoiles : tours de base 1 à 5 (dorées puis arc-en-ciel) ; hybrides 1 à 3 (niveau 3/4/5), toujours arc-en-ciel
  drawStars(c, u, level + EXTRA_STARS - (hyb ? 2 : 0), 27, hyb ? 4.8 : 4.1, hyb || level >= 4, time);
  if (stunned) for (let i = 0; i < 3; i++) {                 // étoiles qui tournent au-dessus de la tour
    const a = time * 5 + i * 2.09; star(c, Math.cos(a) * 15 * u, -38 * u + Math.sin(a) * 5 * u, 4.4 * u); inked(c, '#ffe45a', 1.2 * u);
  }
  c.restore();
}

// Yeux cartoon : blanc ombré, iris coloré, pupille, reflets ; suivent la direction « angle »
function toonEyes(c, u, x, y, gap, r, angle, ph, time, mood) {
  const blink = ((time * 0.45 + ph) % 1) < 0.05 ? 0.15 : 1, dx = Math.cos(angle) * r * 0.32, dy = Math.sin(angle) * r * 0.3;
  for (const sd of [-1, 1]) {
    const ex = x + sd * gap;
    c.beginPath(); c.ellipse(ex, y, r, r * 1.15 * blink, 0, 0, 6.283); inked(c, '#ffffff', 1.4 * u);
    if (blink > 0.5) {
      c.save(); c.beginPath(); c.ellipse(ex, y, r * 0.96, r * 1.1, 0, 0, 6.283); c.clip();
      c.fillStyle = 'rgba(70,60,140,0.3)'; c.fillRect(ex - r, y - r * 1.2, r * 2, r * 0.62);                 // ombre de la paupière
      c.fillStyle = '#2b1c78'; circle(c, ex + dx, y + dy, r * 0.66); c.fill();
      c.fillStyle = '#6f8dff'; c.beginPath(); c.arc(ex + dx, y + dy + r * 0.1, r * 0.48, 0.15, Math.PI - 0.15); c.fill();
      c.fillStyle = '#120a30'; circle(c, ex + dx, y + dy, r * 0.34); c.fill();
      c.fillStyle = '#ffffff'; circle(c, ex + dx - r * 0.26, y + dy - r * 0.3, r * 0.22); c.fill(); circle(c, ex + dx + r * 0.24, y + dy + r * 0.3, r * 0.1); c.fill();
      c.restore();
    }
    if (mood === 'angry') {               // sourcils froncés
      c.beginPath(); c.moveTo(ex - sd * r * 1.25, y - r * 1.15); c.lineTo(ex + sd * r * 1.15, y - r * 1.75); c.lineTo(ex + sd * r * 1.05, y - r * 1.2); c.lineTo(ex - sd * r * 1.05, y - r * 0.62); c.closePath();
      c.fillStyle = INK; c.fill(); c.lineWidth = 0.8 * u; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    }
  }
}
// Couronne d'or à trois pointes, bandeau et joyaux (niveau 4)
function crown(c, u, y, w) {
  const W = w * 1.3, H = 7.4 * u, g = c.createLinearGradient(-W, 0, W, 0);
  g.addColorStop(0, '#d98a1e'); g.addColorStop(0.3, '#fff3ae'); g.addColorStop(0.55, '#ffc53a'); g.addColorStop(1, '#b86a14');
  c.beginPath(); c.moveTo(-W, y); c.lineTo(-W * 1.18, y - H * 0.78); c.lineTo(-W * 0.52, y - H * 0.42); c.lineTo(0, y - H * 1.1); c.lineTo(W * 0.52, y - H * 0.42); c.lineTo(W * 1.18, y - H * 0.78); c.lineTo(W, y); c.quadraticCurveTo(0, y + 2 * u, -W, y); c.closePath(); inked(c, g, 1.3 * u);
  c.strokeStyle = '#a85c10'; c.lineWidth = 0.7 * u; c.beginPath(); c.moveTo(-W * 1.02, y - 1.8 * u); c.quadraticCurveTo(0, y + 0.2 * u, W * 1.02, y - 1.8 * u); c.stroke();
  for (const [gx, gy, col, r] of [[-W * 1.18, y - H * 0.82, '#5ad8ff', 1.1], [0, y - H * 1.14, '#ff4a6a', 1.35], [W * 1.18, y - H * 0.82, '#7dff8a', 1.1]]) { circle(c, gx, gy, r * u); inked(c, col, 0.9 * u); }
}

// Têtes des tours, remplies par tetes.js (tours de base) et tetes2.js (hybrides)
const TOWER_HEADS = {};

/* ---------- Ennemi Gelée : « Blob » sauteur ---------- */
// p : { dist, wobble, dx, dy, hit (0..1), r, color, time, frozen }
function drawSlime(c, p) {
  const { r, time, color: col } = p;
  const h = p.dist * 11 + p.wobble;                            // un saut tous les ~0,57 case
  const hop = p.frozen ? 0 : Math.abs(Math.sin(h));
  const sy = (0.86 + 0.24 * hop) * (1 - 0.22 * p.hit);
  const sx = (1.14 - 0.18 * hop) * (1 + 0.22 * p.hit);
  const lift = hop * r * 0.32;

  softShadow(c, 0, r * 0.82, r * (1.15 - 0.3 * hop), r * (0.46 - 0.1 * hop), 0.36 - 0.12 * hop);
  c.save();
  c.translate(0, -lift);
  c.rotate(p.dx * 0.1 * (p.frozen ? 0 : Math.cos(h)));
  const N = 16, pts = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, w = FX.reduced ? 0 : Math.sin(time * 6 + i * 1.9 + p.wobble) * 0.035;
    const flat = Math.sin(a) > 0.4 ? 0.9 : 1;                  // ventre aplati
    pts.push([Math.cos(a) * r * sx * (1 + w), Math.sin(a) * r * sy * flat * (1 + w) + r * 0.08]);
  }
  const path = () => {
    c.beginPath();
    for (let i = 0; i < N; i++) {
      const a = pts[i], b = pts[(i + 1) % N], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (i === 0) c.moveTo(m[0], m[1]);
      const nx = pts[(i + 1) % N], nn = pts[(i + 2) % N];
      c.quadraticCurveTo(nx[0], nx[1], (nx[0] + nn[0]) / 2, (nx[1] + nn[1]) / 2);
    }
    c.closePath();
  };
  // corps translucide : relief, cœur plus sombre, lumière rebondie, bulles
  const lw = Math.max(2, r * 0.11), q = { time, ph: p.wobble, dx: p.dx, dy: p.dy, hit: p.hit, frozen: p.frozen, lw: Math.max(1.4, r * 0.08) };
  bzBody(c, path, col, 0, 0, r, lw, { hi: 0.6 });
  if (!bzLite()) {
    c.save(); path(); c.clip();
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.ellipse(0, r * 0.62, r * 0.75, r * 0.3, 0, 0, 6.283); c.fill();
    for (let i = 0; i < 3; i++) {
      const t = ((p.frozen ? p.wobble : time) * 0.35 + i * 0.33 + p.wobble) % 1;
      c.strokeStyle = 'rgba(255,255,255,' + (0.7 - t * 0.6) + ')'; c.lineWidth = r * 0.04;
      circle(c, (i - 1) * r * 0.42, r * (0.55 - t * 0.9), r * (0.05 + i * 0.02)); c.stroke();
    }
    c.restore();
  }
  bzGloss(c, -r * 0.45, -r * 0.5, r * 0.24, r * 0.12, -0.7, 0.85);
  if (p.hit > 0) { path(); c.fillStyle = 'rgba(255,255,255,' + 0.6 * p.hit + ')'; c.fill(); }
  // visage
  const ex = p.dx * r * 0.1, ey = p.dy * r * 0.06 - r * 0.08;
  bzEye(c, q, -r * 0.3 + ex, ey, r * 0.24, { lidCol: col, iris: '#3a1f6a' });
  bzEye(c, q, r * 0.3 + ex, ey, r * 0.24, { lidCol: col, iris: '#3a1f6a' });
  bzBlush(c, -r * 0.6 + ex, r * 0.2, r * 0.18); bzBlush(c, r * 0.6 + ex, r * 0.2, r * 0.18);
  bzMouth(c, q, ex, r * 0.22, r * 0.17, 'smile');
  c.restore();
}

// Mort d'une Gelée : écrasement en flaque + gouttelettes (g : { r, color, t 0..1, drops })
function drawSlimeDeath(c, g) {
  const t = g.t, k = ease.outCubic(t * 1.6), a = clamp(1 - t * 1.1, 0, 1);
  c.save(); c.globalAlpha = a;
  c.fillStyle = shade(g.color, -0.1); c.strokeStyle = INK; c.lineWidth = 2;
  c.beginPath(); c.ellipse(0, g.r * 0.5, g.r * (1.1 + 0.6 * k), g.r * (0.55 - 0.3 * k), 0, 0, 6.283); c.fill(); c.stroke();
  if (t < 0.35) { c.globalAlpha = a * (1 - t / 0.35); c.fillStyle = volume(c, 0, 0, g.r, g.color); c.beginPath(); c.ellipse(0, g.r * 0.1 + k * g.r * 0.5, g.r * (1.2 + k), g.r * (1 - k * 0.9), 0, 0, 6.283); c.fill(); c.stroke(); }
  c.globalAlpha = a; c.fillStyle = g.color;
  for (let i = 0; i < g.drops; i++) {
    const ang = (i / g.drops) * Math.PI * 2 + 0.4, d = g.r * (0.6 + 1.5 * k), up = Math.sin(t * Math.PI) * g.r * 0.9;
    circle(c, Math.cos(ang) * d, Math.sin(ang) * d * 0.55 - up, g.r * (0.2 - 0.12 * t)); c.fill(); c.lineWidth = 1.4; c.stroke();
  }
  c.restore();
}

/* ---------- Mascottes du menu : la tour et la gelée se font face ---------- */
function drawMenuMascots(cv, time) {   // la garnison devant le logo : Gatling, héros choisi, Gelée qui encaisse
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = 460, h = 150;
  if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
  const c = cv.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
  const cyc = time % 1.6, fl = cyc < 0.1 ? 0.1 - cyc : 0;
  drawModelTower(c, 'rapide', 4, 66, 84, 104, -0.12, time, fl, false, 0, 4);
  const hit = cyc > 0.1 && cyc < 0.2 ? 1 - (cyc - 0.1) / 0.1 : 0;
  c.save(); c.translate(396, 104 - Math.abs(Math.sin(time * 3.2)) * 7);
  drawSlime(c, { r: 30, time, color: enemyColor('normal'), dist: time * 0.55, wobble: 1, dx: -1, dy: 0, hit, frozen: false });
  c.restore();
}
