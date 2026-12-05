'use strict';

/* =====================================================================
   MODÈLES 2D (cartoon 2.5D) : chaque personnage est assemblé en code à partir
   de pièces (socle, dôme, canons, yeux…) animées par quelques paramètres :
   temps (repos), tir (flash), fusion (mergeFx), distance parcourue (marche).
   Les pièces sont dessinées de l'arrière vers l'avant, avec le même contour.
   ===================================================================== */

/* ---------- Tour Gatling : « Robo-canon » ---------- */
const GAT = {
  top:  ['#a9b9d6', '#b4cbe8', '#e0cfa6', '#d3c2ff'],
  trim: ['#a3693c', '#eef3fb', '#ffcb3d', null],
  barrels: [1, 2, 3, 5],
};

function drawGatling(c, level, x, y, s, angle, time, flash, stunned, mergeFx, seed) {
  const u = s / 64, col = towerDef('rapide').color, ph = (seed || 0) * 1.7;
  const fk = clamp(flash / 0.1, 0, 1);                       // 1 juste après un tir
  const pop = mergeFx > 0 ? Math.sin(clamp(mergeFx, 0, 1) * Math.PI) : 0;
  const R = 25 * u, H = 9 * u, ry = R * 0.6;
  const trim = level >= 4 ? rainbow(time) : GAT.trim[level - 1];
  const top = GAT.top[level - 1], wall = shade(top, -0.32);

  c.save();
  c.translate(x, y);
  c.scale(1 + pop * 0.22, 1 + pop * 0.16);
  if (level >= 4 && !FX.reduced) {                            // aura arc-en-ciel
    const g = c.createRadialGradient(0, 0, R * 0.6, 0, 0, R * 1.6);
    g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; circle(c, 0, 0, R * 1.6); c.fill();
  }
  softShadow(c, 4 * u, H + 4 * u, R * 1.3, ry * 1.15, 0.34);

  // Socle : cylindre (paroi + dessus)
  c.beginPath(); c.moveTo(-R, 0); c.lineTo(-R, H); c.ellipse(0, H, R, ry, 0, Math.PI, 0, true); c.lineTo(R, 0); c.ellipse(0, 0, R, ry, 0, 0, Math.PI, true); c.closePath();
  const wg = c.createLinearGradient(-R, 0, R, 0); wg.addColorStop(0, shade(wall, 0.18)); wg.addColorStop(0.6, wall); wg.addColorStop(1, shade(wall, -0.25));
  inked(c, wg, 2.2 * u);
  c.beginPath(); c.ellipse(0, 0, R, ry, 0, 0, Math.PI * 2);
  const tg = c.createRadialGradient(-R * 0.35, -ry * 0.4, 2 * u, 0, 0, R * 1.1); tg.addColorStop(0, shade(top, 0.35)); tg.addColorStop(1, shade(top, -0.12));
  inked(c, tg, 2.2 * u);
  c.beginPath(); c.ellipse(0, 0, R * 0.8, ry * 0.8, 0, 0, Math.PI * 2); c.lineWidth = 3.2 * u; c.strokeStyle = trim; c.stroke();
  for (let i = 0; i < 6; i++) {                                // rivets sur l'anneau
    const a = i * Math.PI / 3 + 0.4;
    c.fillStyle = shade(top, 0.5); circle(c, Math.cos(a) * R * 0.8, Math.sin(a) * ry * 0.8, 1.5 * u); c.fill();
  }

  // Tourelle
  const lift = 8 * u + Math.sin(time * 2.4 + ph) * 0.9 * u;
  roundRect(c, -6 * u, -lift, 12 * u, lift + u, 3 * u);
  inked(c, '#59637d', 1.8 * u);

  const behind = Math.sin(angle) < -0.25;
  const drawBarrels = () => {
    c.save(); c.translate(0, -lift); c.rotate(angle);
    const n = GAT.barrels[level - 1], L = (23 + level * 3.2) * u, th = (level < 4 ? 5.8 : 4.4) * u;
    const ring = level >= 3 ? 5.6 * u : 0, kick = -fk * 5 * u;
    const spin = time * 2.6 + fk * 0.9 + ph;
    const list = [];
    for (let i = 0; i < n; i++) {
      const a = spin + i * Math.PI * 2 / n;
      list.push({ off: n === 1 ? 0 : n === 2 ? (i ? 1 : -1) * 3.6 * u : Math.sin(a) * ring, depth: n >= 3 ? Math.cos(a) : 0 });
    }
    list.sort((p, q) => p.depth - q.depth);
    for (const b of list) {
      const bc = shade('#6a7694', b.depth * 0.18);
      const g = c.createLinearGradient(0, b.off - th / 2, 0, b.off + th / 2); g.addColorStop(0, shade(bc, 0.4)); g.addColorStop(0.5, bc); g.addColorStop(1, shade(bc, -0.4));
      roundRect(c, kick + 3 * u, b.off - th / 2, L, th, th * 0.4); inked(c, g, 1.6 * u);
      c.fillStyle = '#2b2440'; c.fillRect(kick + 3 * u + L - 3.4 * u, b.off - th / 2 + 0.6 * u, 3 * u, th - 1.2 * u);
    }
    if (level >= 2) {                                          // manchon
      const hh = (level === 2 ? 7.2 * u : 2 * ring) + th + 2 * u;
      roundRect(c, kick + L * 0.5, -hh / 2, 5.5 * u, hh, 2.2 * u); inked(c, level >= 3 ? trim : '#aab6d0', 1.6 * u);
    }
    if (fk > 0) {                                              // flamme de bouche
      c.translate(kick + L + 4 * u, 0); c.rotate(time * 9);
      const rr = (8 + 6 * fk) * u;
      c.beginPath();
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? rr * 0.45 : rr; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
      c.closePath(); inked(c, '#ffd84a', 1.6 * u);
      circle(c, 0, 0, rr * 0.4); c.fillStyle = '#fffbe0'; c.fill();
    }
    c.restore();
  };
  if (behind) drawBarrels();

  // Dôme : pièces latérales, pointes dorées (niv. 4), dôme, œil
  const dr = 14.5 * u;
  c.save(); c.translate(0, -lift);
  if (level >= 4) {
    for (let i = -1; i <= 1; i++) {
      c.beginPath(); c.moveTo(i * dr * 0.62 - 4.5 * u, -dr * 0.55); c.lineTo(i * dr * 0.62, -dr * (i ? 1.45 : 1.75)); c.lineTo(i * dr * 0.62 + 4.5 * u, -dr * 0.55); c.closePath(); inked(c, '#ffcb3d', 1.7 * u);
    }
  }
  if (level >= 2) for (const sd of [-1, 1]) { roundRect(c, sd * dr * 0.98 - 3.6 * u, -3 * u, 7.2 * u, 11 * u, 2.6 * u); inked(c, '#7a86a8', 1.7 * u); c.fillStyle = trim || '#fff'; c.fillRect(sd * dr * 0.98 - 3.6 * u + 0.8 * u, 1 * u, 5.6 * u, 2 * u); }
  if (level >= 3) {                                            // antenne
    const sw = Math.sin(time * 3 + ph) * 2 * u;
    c.strokeStyle = INK; c.lineWidth = 2.6 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(dr * 0.5, -dr * 0.7); c.lineTo(dr * 0.8 + sw, -dr * 1.6); c.stroke();
    c.strokeStyle = '#9aa6c4'; c.lineWidth = 1 * u; c.stroke();
    circle(c, dr * 0.8 + sw, -dr * 1.65, 2.7 * u); inked(c, '#ff5a6a', 1.5 * u);
  }
  c.save(); c.scale(1 + 0.05 * fk, 1 - 0.07 * fk);
  circle(c, 0, 0, dr); inked(c, volume(c, 0, 0, dr, col), 2.2 * u);
  c.strokeStyle = shade(col, -0.3); c.lineWidth = 1.4 * u; c.beginPath(); c.arc(0, 0, dr * 0.82, 0.3, 1.5); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.ellipse(-dr * 0.4, -dr * 0.5, dr * 0.3, dr * 0.16, -0.7, 0, 6.283); c.fill();
  // œil qui suit la cible
  const blink = ((time * 0.5 + ph) % 1) < 0.05 ? 0.15 : 1 - 0.45 * fk;
  c.beginPath(); c.ellipse(0, 2.5 * u, 6.8 * u, 5.6 * u * blink, 0, 0, 6.283); inked(c, '#fff', 1.5 * u);
  c.fillStyle = '#1d1840'; circle(c, Math.cos(angle) * 2.4 * u, 2.5 * u + Math.sin(angle) * 1.8 * u * blink, 3 * u); c.fill();
  c.fillStyle = '#fff'; circle(c, Math.cos(angle) * 2.4 * u - 1 * u, 2.5 * u + Math.sin(angle) * 1.8 * u * blink - 1 * u, 1 * u); c.fill();
  if (fk > 0) { c.strokeStyle = INK; c.lineWidth = 1.8 * u; c.beginPath(); c.moveTo(-6 * u, -3 * u); c.lineTo(5 * u, -0.5 * u); c.stroke(); }
  c.restore();
  if (level >= 4 && !FX.reduced) for (let i = 0; i < 3; i++) {   // étincelles en orbite
    const a = time * 2.2 + i * 2.09;
    c.fillStyle = rainbow(time, i * 60); star(c, Math.cos(a) * dr * 1.45, Math.sin(a) * dr * 0.55 - dr * 0.3, 3 * u); c.fill();
  }
  c.restore();
  if (!behind) drawBarrels();

  // Étoiles de niveau
  for (let i = 0; i < level; i++) {
    c.fillStyle = level >= 4 ? rainbow(time, i * 40) : '#ffcb3d'; c.strokeStyle = INK; c.lineWidth = 1.3 * u;
    star(c, (i - (level - 1) / 2) * 9 * u, H + ry + 3.5 * u, 4.6 * u); c.fill(); c.stroke();
  }
  if (stunned) {
    c.fillStyle = 'rgba(255,100,30,0.35)'; c.beginPath(); c.ellipse(0, 0, R, ry + H / 2, 0, 0, 6.283); c.fill();
    c.font = 'bold ' + Math.round(s * 0.3) + 'px ' + FONT; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3;
    c.strokeText('✖', 0, -lift); c.fillText('✖', 0, -lift);
  }
  c.restore();
}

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
  path(); inked(c, volume(c, 0, 0, r, col, 0.5, -0.3), Math.max(2, r * 0.11));
  // reflets et ventre
  c.save(); path(); c.clip();
  c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.ellipse(0, r * 0.5, r * 0.8, r * 0.38, 0, 0, 6.283); c.fill();
  c.restore();
  c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(-r * 0.42, -r * 0.5, r * 0.22, r * 0.12, -0.7, 0, 6.283); c.fill();
  circle(c, -r * 0.12, -r * 0.7, r * 0.05); c.fill();
  if (p.hit > 0) { path(); c.fillStyle = 'rgba(255,255,255,' + 0.7 * p.hit + ')'; c.fill(); }
  // visage
  const ex = p.dx * r * 0.1, ey = p.dy * r * 0.06 - r * 0.08, blink = ((time * 0.6 + p.wobble) % 3) < 0.12 ? 0.12 : 1;
  for (const sd of [-1, 1]) {
    c.beginPath(); c.ellipse(sd * r * 0.3 + ex, ey, r * 0.2, r * 0.25 * blink, 0, 0, 6.283); inked(c, '#fff', Math.max(1.4, r * 0.07));
    c.fillStyle = '#231a3c'; c.beginPath(); c.ellipse(sd * r * 0.3 + ex + p.dx * r * 0.07, ey + p.dy * r * 0.06 + r * 0.03, r * 0.1, r * 0.14 * blink, 0, 0, 6.283); c.fill();
    c.fillStyle = '#fff'; circle(c, sd * r * 0.3 + ex + p.dx * r * 0.07 - r * 0.03, ey + p.dy * r * 0.06 - r * 0.04, r * 0.035); c.fill();
  }
  c.strokeStyle = INK; c.lineWidth = Math.max(1.6, r * 0.08); c.lineCap = 'round';
  c.beginPath();
  if (p.hit > 0.3) c.ellipse(ex, r * 0.3, r * 0.08, r * 0.1, 0, 0, 6.283); else c.arc(ex, r * 0.18, r * 0.2, 0.25, Math.PI - 0.25);
  c.stroke();
  c.fillStyle = 'rgba(255,120,150,0.4)'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * r * 0.58 + ex, r * 0.16, r * 0.1, r * 0.06, 0, 0, 6.283); c.fill(); }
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
function drawMenuMascots(cv, time) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = 320, h = 130;
  if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
  const c = cv.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
  const cyc = time % 1.6, fl = cyc < 0.1 ? 0.1 - cyc : 0;
  drawGatling(c, 3, 78, 66, 104, -0.12, time, fl, false, 0, 3);
  const hit = cyc > 0.1 && cyc < 0.2 ? 1 - (cyc - 0.1) / 0.1 : 0;
  c.save(); c.translate(236, 70);
  drawSlime(c, { r: 30, time, color: enemyColor('normal'), dist: time * 0.55, wobble: 1, dx: -1, dy: 0, hit, frozen: false });
  c.restore();
  if (fl > 0) { c.strokeStyle = '#ffe27a'; c.lineWidth = 3; c.lineCap = 'round'; const x = 130 + (0.1 - fl) * 900; c.beginPath(); c.moveTo(x, 62); c.lineTo(x + 18, 62); c.stroke(); }
}
