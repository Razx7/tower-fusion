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

/* =====================================================================
   TOURS DE BASE (style cartoon, même socle que la Gatling)
   Chaque tour = socle cylindrique commun + une « tête » propre au type.
   ===================================================================== */
const BASE_TOP = ['#a9b9d6', '#b4cbe8', '#e0cfa6', '#d3c2ff'];
const BASE_TRIM = ['#a3693c', '#eef3fb', '#ffcb3d', null];

function drawModelTower(c, type, level, x, y, s, angle, time, flash, stunned, mergeFx, seed) {
  const u = s / 64, ph = (seed || 0) * 1.7;
  const fk = clamp(flash / 0.1, 0, 1);
  const pop = mergeFx > 0 ? Math.sin(clamp(mergeFx, 0, 1) * Math.PI) : 0;
  const R = 25 * u, H = 9 * u, ry = R * 0.6;
  const hyb = !CONFIG.towers[type];                           // tour hybride : socle violet prismatique
  const trim = level >= 4 ? rainbow(time) : BASE_TRIM[level - 1];
  const top = hyb ? '#8a7ad6' : BASE_TOP[level - 1], wall = shade(top, -0.32);
  const col = towerDef(type).color;

  c.save();
  c.translate(x, y);
  c.scale(1 + pop * 0.22, 1 + pop * 0.16);
  if (level >= 4 && !FX.reduced) {
    const g = c.createRadialGradient(0, 0, R * 0.6, 0, 0, R * 1.6);
    g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; circle(c, 0, 0, R * 1.6); c.fill();
  }
  softShadow(c, 4 * u, H + 4 * u, R * 1.3, ry * 1.15, 0.34);
  // Socle
  c.beginPath(); c.moveTo(-R, 0); c.lineTo(-R, H); c.ellipse(0, H, R, ry, 0, Math.PI, 0, true); c.lineTo(R, 0); c.ellipse(0, 0, R, ry, 0, 0, Math.PI, true); c.closePath();
  const wg = c.createLinearGradient(-R, 0, R, 0); wg.addColorStop(0, shade(wall, 0.18)); wg.addColorStop(0.6, wall); wg.addColorStop(1, shade(wall, -0.25));
  inked(c, wg, 2.2 * u);
  c.beginPath(); c.ellipse(0, 0, R, ry, 0, 0, Math.PI * 2);
  const tg = c.createRadialGradient(-R * 0.35, -ry * 0.4, 2 * u, 0, 0, R * 1.1); tg.addColorStop(0, shade(top, 0.35)); tg.addColorStop(1, shade(top, -0.12));
  inked(c, tg, 2.2 * u);
  c.beginPath(); c.ellipse(0, 0, R * 0.8, ry * 0.8, 0, 0, Math.PI * 2); c.lineWidth = 3.2 * u; c.strokeStyle = trim; c.stroke();
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + 0.4;
    c.fillStyle = shade(top, 0.5); circle(c, Math.cos(a) * R * 0.8, Math.sin(a) * ry * 0.8, 1.5 * u); c.fill();
  }
  // Tête
  const p = { u, level, angle, time, fk, ph, col, trim };
  const head = TOWER_HEADS[type];
  if (head) head(c, p);
  if (hyb) {                                                   // gemme d'hybride à la place des étoiles
    const gy = H + ry + 3 * u, gs = 6 * u;
    c.beginPath(); c.moveTo(0, gy - gs); c.lineTo(gs * 0.9, gy); c.lineTo(0, gy + gs); c.lineTo(-gs * 0.9, gy); c.closePath();
    inked(c, rainbow(time), 1.5 * u);
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.moveTo(0, gy - gs * 0.7); c.lineTo(gs * 0.35, gy - gs * 0.1); c.lineTo(-gs * 0.3, gy - gs * 0.1); c.closePath(); c.fill();
  } else for (let i = 0; i < level; i++) {                    // étoiles de niveau
    c.fillStyle = level >= 4 ? rainbow(time, i * 40) : '#ffcb3d'; c.strokeStyle = INK; c.lineWidth = 1.3 * u;
    star(c, (i - (level - 1) / 2) * 9 * u, H + ry + 3.5 * u, 4.6 * u); c.fill(); c.stroke();
  }
  if (stunned) {
    c.fillStyle = 'rgba(255,100,30,0.35)'; c.beginPath(); c.ellipse(0, 0, R, ry + H / 2, 0, 0, 6.283); c.fill();
    c.font = 'bold ' + Math.round(s * 0.3) + 'px ' + FONT; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3;
    c.strokeText('✖', 0, -12 * u); c.fillText('✖', 0, -12 * u);
  }
  c.restore();
}

// Yeux cartoon : blanc + pupille qui regarde dans la direction « angle »
function toonEyes(c, u, x, y, gap, r, angle, ph, time, mood) {
  const blink = ((time * 0.45 + ph) % 1) < 0.05 ? 0.15 : 1;
  for (const sd of [-1, 1]) {
    const ex = x + sd * gap;
    c.beginPath(); c.ellipse(ex, y, r, r * 1.15 * blink, 0, 0, 6.283); inked(c, '#fff', 1.4 * u);
    if (blink > 0.5) {
      c.fillStyle = '#1d1840'; circle(c, ex + Math.cos(angle) * r * 0.35, y + Math.sin(angle) * r * 0.3, r * 0.55); c.fill();
      c.fillStyle = '#fff'; circle(c, ex + Math.cos(angle) * r * 0.35 - r * 0.2, y + Math.sin(angle) * r * 0.3 - r * 0.22, r * 0.18); c.fill();
    }
    if (mood === 'angry') {               // sourcils froncés
      c.strokeStyle = INK; c.lineWidth = 2 * u; c.lineCap = 'round';
      c.beginPath(); c.moveTo(ex - sd * r * 1.1, y - r * 1.55); c.lineTo(ex + sd * r * 0.9, y - r * 1.05); c.stroke();
    }
  }
}
// Pointes dorées (couronne) pour le niveau 4
function crown(c, u, y, w) {
  for (let i = -1; i <= 1; i++) {
    c.beginPath(); c.moveTo(i * w - 4 * u, y); c.lineTo(i * w, y - (i ? 9 : 12) * u); c.lineTo(i * w + 4 * u, y); c.closePath(); inked(c, '#ffcb3d', 1.6 * u);
  }
}
function orbitSparkles(c, u, time, r, y) {
  if (FX.reduced) return;
  for (let i = 0; i < 3; i++) {
    const a = time * 2.2 + i * 2.09;
    c.fillStyle = rainbow(time, i * 60); star(c, Math.cos(a) * r, y + Math.sin(a) * r * 0.38, 3 * u); c.fill();
  }
}

const TOWER_HEADS = {
  /* ---- Mortier : marmite bougonne avec un gros canon court ---- */
  explosive(c, p) {
    const { u, level, angle, time, fk, ph, col, trim } = p;
    const bob = Math.sin(time * 2 + ph) * 0.6 * u, by = -9 * u + bob + fk * 2 * u;
    const behind = Math.sin(angle) < -0.25;
    const barrel = () => {
      c.save(); c.translate(0, by - 2 * u); c.rotate(angle);
      const kick = -fk * 4 * u, L = (17 + level * 2) * u, th = (11 + level) * u;
      c.beginPath(); c.moveTo(kick + 4 * u, -th * 0.42); c.lineTo(kick + L, -th / 2); c.lineTo(kick + L, th / 2); c.lineTo(kick + 4 * u, th * 0.42); c.closePath();
      const g = c.createLinearGradient(0, -th / 2, 0, th / 2); g.addColorStop(0, '#7a6a64'); g.addColorStop(0.5, '#4a3c38'); g.addColorStop(1, '#2a2020');
      inked(c, g, 1.7 * u);
      roundRect(c, kick + L - 2 * u, -th / 2 - 2 * u, 5 * u, th + 4 * u, 2 * u); inked(c, level >= 3 ? trim : '#8a7a70', 1.6 * u);
      for (let i = 0; i < Math.min(level, 3); i++) { c.fillStyle = col; c.fillRect(kick + (8 + i * 4) * u, -th * 0.44, 2 * u, th * 0.88); }
      if (fk > 0) {                         // bouffée de fumée et éclair
        c.fillStyle = 'rgba(255,170,60,' + fk + ')'; circle(c, kick + L + 7 * u, 0, (6 + 5 * fk) * u); c.fill();
        c.fillStyle = 'rgba(240,235,225,' + 0.8 * fk + ')'; circle(c, kick + L + 13 * u, -3 * u, 5 * u * fk + 2 * u); c.fill();
      }
      c.restore();
    };
    if (behind) barrel();
    // Corps : marmite ronde
    const bw = 17 * u, bh = 14 * u;
    c.beginPath(); c.ellipse(0, by, bw, bh, 0, 0, 6.283); inked(c, volume(c, 0, by, bw, col), 2.2 * u);
    c.strokeStyle = shade(col, -0.35); c.lineWidth = 2.4 * u; c.beginPath(); c.ellipse(0, by + 3 * u, bw * 0.98, bh * 0.55, 0, 0.15, Math.PI - 0.15); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-bw * 0.45, by - bh * 0.5, bw * 0.25, bh * 0.13, -0.5, 0, 6.283); c.fill();
    // Mèche qui crépite
    const fx = 6 * u, fy = by - bh + 1 * u;
    c.strokeStyle = INK; c.lineWidth = 2.4 * u; c.beginPath(); c.moveTo(fx - 2 * u, fy + 2 * u); c.quadraticCurveTo(fx + 3 * u, fy - 5 * u, fx + 6 * u, fy - 6 * u); c.stroke();
    c.strokeStyle = '#c9a26a'; c.lineWidth = 1 * u; c.stroke();
    const sp = 2.6 + Math.sin(time * 20 + ph) * 0.8;
    c.fillStyle = '#ffd84a'; star(c, fx + 6 * u, fy - 7 * u, sp * u); c.fill();
    if (level >= 2) { c.fillStyle = trim || '#fff'; roundRect(c, -bw * 0.9, by - 2 * u, 4 * u, 6 * u, 1.5 * u); c.fill(); roundRect(c, bw * 0.9 - 4 * u, by - 2 * u, 4 * u, 6 * u, 1.5 * u); c.fill(); }
    if (level >= 3) { c.beginPath(); c.ellipse(0, by - bh * 0.72, bw * 0.75, 4 * u, 0, 0, 6.283); inked(c, '#6a5a54', 1.6 * u); }
    if (level >= 4) crown(c, u, by - bh * 0.85, 7 * u);
    toonEyes(c, u, 0, by - 1 * u, 5.5 * u, 3.6 * u, angle, ph, time, 'angry');
    c.strokeStyle = INK; c.lineWidth = 1.8 * u; c.beginPath(); c.arc(0, by + 8 * u, 3.2 * u, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    if (level >= 4) orbitSparkles(c, u, time, 22 * u, by - 8 * u);
    if (!behind) barrel();
  },

  /* ---- Glace : cristal flottant tout content ---- */
  ralentissante(c, p) {
    const { u, level, time, fk, ph, col, trim, angle } = p;
    const bob = Math.sin(time * 2.2 + ph) * 2.2 * u, cy = -17 * u + bob;
    // brume froide au sol
    if (!FX.reduced) { c.fillStyle = 'rgba(200,255,250,' + (0.22 + 0.08 * Math.sin(time * 3 + ph)) + ')'; c.beginPath(); c.ellipse(0, -1 * u, 17 * u, 7 * u, 0, 0, 6.283); c.fill(); }
    softShadow(c, 0, 0, 11 * u, 5 * u, 0.25 - bob / u * 0.02);
    // éclats en orbite (un par niveau)
    const shards = [];
    for (let i = 0; i < level; i++) { const a = time * 1.5 + ph + i * 6.283 / level; shards.push({ x: Math.cos(a) * 20 * u, y: cy + 4 * u + Math.sin(a) * 7 * u, d: Math.sin(a), a }); }
    const shard = (s) => { c.save(); c.translate(s.x, s.y); c.rotate(s.a); c.beginPath(); c.moveTo(0, -4.5 * u); c.lineTo(3 * u, 0); c.lineTo(0, 4.5 * u); c.lineTo(-3 * u, 0); c.closePath(); inked(c, '#e8fffd', 1.3 * u); c.restore(); };
    shards.filter((s) => s.d < 0).forEach(shard);
    // cristal (hexagone allongé)
    const w = 13 * u, h = 19 * u, k = 1 + fk * 0.12;
    c.save(); c.translate(0, cy); c.scale(k, k);
    if (level >= 2) for (const sd of [-1, 1]) {
      c.beginPath(); c.moveTo(sd * w * 0.7, 2 * u); c.lineTo(sd * (w + 4 * u), -5 * u); c.lineTo(sd * (w + 1 * u), 8 * u); c.closePath(); inked(c, shade(col, 0.25), 1.5 * u);
    }
    c.beginPath(); c.moveTo(0, -h); c.lineTo(w, -h * 0.35); c.lineTo(w * 0.8, h * 0.7); c.lineTo(0, h); c.lineTo(-w * 0.8, h * 0.7); c.lineTo(-w, -h * 0.35); c.closePath();
    const g = c.createLinearGradient(-w, -h, w, h); g.addColorStop(0, '#f2fffe'); g.addColorStop(0.45, fk > 0 ? '#ffffff' : col); g.addColorStop(1, shade(col, -0.35));
    inked(c, g, 2.2 * u);
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.moveTo(0, -h); c.lineTo(-w, -h * 0.35); c.lineTo(-w * 0.45, -h * 0.2); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.2 * u; c.beginPath(); c.moveTo(0, -h); c.lineTo(0, h); c.stroke();
    if (level >= 3) { c.beginPath(); c.ellipse(0, -h * 0.92, w * 0.55, 2.6 * u, 0, 0, 6.283); c.lineWidth = 2.4 * u; c.strokeStyle = trim; c.stroke(); }
    if (level >= 4) crown(c, u, -h * 0.95, 6 * u);
    // visage
    toonEyes(c, u, 0, 1 * u, 5 * u, 3.2 * u, angle, ph, time);
    c.fillStyle = 'rgba(255,130,170,0.45)'; circle(c, -8 * u, 6 * u, 2.2 * u); c.fill(); circle(c, 8 * u, 6 * u, 2.2 * u); c.fill();
    c.strokeStyle = INK; c.lineWidth = 1.6 * u; c.beginPath(); c.arc(0, 6.5 * u, 2.6 * u, 0.2, Math.PI - 0.2); c.stroke();
    c.restore();
    if (fk > 0) { c.strokeStyle = 'rgba(220,255,252,' + fk + ')'; c.lineWidth = 2 * u; circle(c, 0, cy, (22 - 6 * fk) * u); c.stroke(); }
    shards.filter((s) => s.d >= 0).forEach(shard);
    if (level >= 4) orbitSparkles(c, u, time, 24 * u, cy - 6 * u);
  },

  /* ---- Foudre : bobine Tesla surmontée d'une boule électrique ---- */
  foudre(c, p) {
    const { u, level, time, fk, ph, col, trim, angle } = p;
    // mât
    roundRect(c, -3.5 * u, -22 * u, 7 * u, 23 * u, 3 * u); inked(c, '#6a5a9a', 1.7 * u);
    // anneaux de la bobine (un de plus par niveau)
    const rings = 1 + level;
    for (let i = 0; i < rings; i++) {
      const yy = -3 * u - i * 4.2 * u, w = (15 - i * 1.6) * u;
      c.beginPath(); c.ellipse(0, yy, w, w * 0.36, 0, 0, 6.283);
      const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#5a4a8a'); g.addColorStop(0.45, '#d9c9ff'); g.addColorStop(1, '#3d3070');
      inked(c, g, 1.6 * u);
    }
    if (level >= 3) { c.beginPath(); c.ellipse(0, -3 * u, 15 * u, 5.4 * u, 0, 0.1, Math.PI - 0.1); c.lineWidth = 2.2 * u; c.strokeStyle = trim; c.stroke(); }
    // boule (le personnage)
    const oy = -3 * u - rings * 4.2 * u - 8 * u + Math.sin(time * 3 + ph) * 1.2 * u, r = 11 * u;
    const glow = fk > 0 ? 1 : 0.55 + Math.sin(time * 7 + ph) * 0.2;
    if (!FX.reduced) { const gg = c.createRadialGradient(0, oy, r * 0.5, 0, oy, r * 2.2); gg.addColorStop(0, 'rgba(200,170,255,' + 0.5 * glow + ')'); gg.addColorStop(1, 'rgba(200,170,255,0)'); c.fillStyle = gg; circle(c, 0, oy, r * 2.2); c.fill(); }
    circle(c, 0, oy, r); inked(c, volume(c, 0, oy, r, col, 0.7), 2.2 * u);
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-r * 0.4, oy - r * 0.5, r * 0.3, r * 0.16, -0.7, 0, 6.283); c.fill();
    if (level >= 4) crown(c, u, oy - r * 0.8, 6 * u);
    toonEyes(c, u, 0, oy + 1 * u, 4.4 * u, 2.9 * u, angle, ph, time);
    c.strokeStyle = INK; c.lineWidth = 1.5 * u; c.beginPath(); c.arc(0, oy + 5.5 * u, 2.2 * u, 0.3, Math.PI - 0.3); c.stroke();
    // arcs électriques
    c.strokeStyle = 'rgba(240,230,255,0.95)'; c.lineWidth = 1.6 * u; c.lineCap = 'round';
    const n = fk > 0 ? 5 : 2 + (level >= 3 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const a = time * 7 + i * 2.1 + Math.floor(time * 6 + i + ph) * 1.7;
      c.beginPath(); c.moveTo(Math.cos(a) * r, oy + Math.sin(a) * r);
      c.lineTo(Math.cos(a + 0.3) * r * 1.5, oy + Math.sin(a + 0.3) * r * 1.4); c.lineTo(Math.cos(a - 0.1) * r * 1.9, oy + Math.sin(a - 0.1) * r * 1.8); c.stroke();
    }
    if (level >= 4) orbitSparkles(c, u, time, 22 * u, oy);
  },

  /* ---- Sniper : casque à lunette et long fusil ---- */
  sniper(c, p) {
    const { u, level, angle, time, fk, ph, col, trim } = p;
    const lift = 8 * u + Math.sin(time * 2 + ph) * 0.6 * u;
    roundRect(c, -5 * u, -lift, 10 * u, lift + u, 3 * u); inked(c, '#5a5f70', 1.8 * u);
    const behind = Math.sin(angle) < -0.25;
    const rifle = () => {
      c.save(); c.translate(0, -lift); c.rotate(angle);
      const kick = -fk * 6 * u, L = (30 + level * 4) * u, th = 4.2 * u;
      roundRect(c, kick + 4 * u, -th / 2, L, th, th * 0.4);
      const g = c.createLinearGradient(0, -th / 2, 0, th / 2); g.addColorStop(0, '#8a90a2'); g.addColorStop(1, '#30364a'); inked(c, g, 1.6 * u);
      roundRect(c, kick + L - 1 * u, -th * 0.9, 6 * u, th * 1.8, 1.5 * u); inked(c, level >= 3 ? trim : '#4a5064', 1.5 * u);   // frein de bouche
      roundRect(c, kick + 9 * u, -th / 2 - 5.5 * u, 13 * u, 5 * u, 2 * u); inked(c, '#3a3f52', 1.5 * u);               // lunette
      c.fillStyle = '#ff5a5a'; circle(c, kick + 22 * u, -th / 2 - 3 * u, 1.8 * u); c.fill();
      if (level >= 2 && !FX.reduced) { c.strokeStyle = 'rgba(255,70,70,0.35)'; c.lineWidth = 1 * u; c.beginPath(); c.moveTo(kick + L + 5 * u, 0); c.lineTo(kick + L + 40 * u, 0); c.stroke(); }
      if (fk > 0) { c.translate(kick + L + 8 * u, 0); c.fillStyle = '#fff2c0'; star(c, 0, 0, (5 + 5 * fk) * u); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2 * u; c.stroke(); }
      c.restore();
    };
    if (behind) rifle();
    const dr = 13.5 * u;
    c.save(); c.translate(0, -lift);
    if (level >= 4) crown(c, u, -dr * 0.7, 6 * u);
    circle(c, 0, 0, dr); inked(c, volume(c, 0, 0, dr, col), 2.2 * u);
    // visière
    c.beginPath(); c.ellipse(0, -2 * u, dr * 0.95, 4.5 * u, 0, Math.PI, 0); inked(c, shade(col, -0.3), 1.6 * u);
    if (level >= 2) { c.strokeStyle = trim; c.lineWidth = 2 * u; c.beginPath(); c.arc(0, 0, dr * 0.78, 0.4, Math.PI - 0.4); c.stroke(); }
    // œil-lunette (un seul gros œil rouge)
    const ex = Math.cos(angle) * 3 * u, ey = 3 * u + Math.sin(angle) * 2 * u;
    circle(c, ex, ey, 6 * u); inked(c, '#2b2440', 1.6 * u);
    circle(c, ex, ey, 4.2 * u); c.fillStyle = fk > 0 ? '#fff0a0' : '#ff4a5a'; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 0.9 * u; c.beginPath(); c.moveTo(ex - 3 * u, ey); c.lineTo(ex + 3 * u, ey); c.moveTo(ex, ey - 3 * u); c.lineTo(ex, ey + 3 * u); c.stroke();
    c.fillStyle = '#fff'; circle(c, ex - 1.6 * u, ey - 1.6 * u, 1.1 * u); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-dr * 0.45, -dr * 0.55, dr * 0.25, dr * 0.12, -0.7, 0, 6.283); c.fill();
    if (level >= 4) orbitSparkles(c, u, time, dr * 1.5, -dr * 0.3);
    c.restore();
    if (!behind) rifle();
  },

  /* ---- Venin : fiole qui bouillonne, avec un petit croc ---- */
  poison(c, p) {
    const { u, level, time, fk, ph, col, trim, angle } = p;
    const bob = Math.sin(time * 2.4 + ph) * 0.8 * u, cy = -13 * u + bob;
    if (!FX.reduced) { c.fillStyle = 'rgba(127,224,90,' + (0.18 + 0.06 * Math.sin(time * 3 + ph)) + ')'; c.beginPath(); c.ellipse(0, 0, 19 * u, 8 * u, 0, 0, 6.283); c.fill(); }
    const r = 14 * u;
    // goulot + bouchon
    roundRect(c, -5 * u, cy - r - 9 * u, 10 * u, 11 * u, 2 * u); inked(c, 'rgba(225,245,235,0.9)', 1.7 * u);
    roundRect(c, -6.5 * u, cy - r - 13 * u, 13 * u, 6 * u, 2.4 * u); inked(c, level >= 3 ? trim : '#9a6a44', 1.6 * u);
    if (level >= 4) crown(c, u, cy - r - 12 * u, 5.5 * u);
    // panse en verre
    circle(c, 0, cy, r); inked(c, 'rgba(225,245,235,0.92)', 2.2 * u);
    // liquide qui clapote
    c.save(); circle(c, 0, cy, r - 1.2 * u); c.clip();
    const lvl = cy - r * (0.05 + level * 0.06), wave = Math.sin(time * 3 + ph) * 1.6 * u;
    c.beginPath(); c.moveTo(-r, lvl + wave); c.quadraticCurveTo(0, lvl - wave * 1.5, r, lvl - wave); c.lineTo(r, cy + r); c.lineTo(-r, cy + r); c.closePath();
    const lg = c.createLinearGradient(0, lvl, 0, cy + r); lg.addColorStop(0, shade(col, 0.35)); lg.addColorStop(1, shade(col, -0.35)); c.fillStyle = lg; c.fill();
    for (let i = 0; i < level + 1; i++) {   // bulles
      const t = (time * 0.7 + i * 0.37 + ph) % 1;
      c.fillStyle = 'rgba(235,255,220,' + (0.9 - t * 0.6) + ')'; circle(c, Math.sin(i * 2.3 + time) * r * 0.5, cy + r * 0.7 - t * r * 1.1, (1.2 + (i % 2)) * u); c.fill();
    }
    c.restore();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-r * 0.45, cy - r * 0.45, r * 0.22, r * 0.12, -0.7, 0, 6.283); c.fill();
    if (level >= 2) { c.strokeStyle = trim; c.lineWidth = 2 * u; c.beginPath(); c.arc(0, cy, r * 0.72, 2.3, 2.9); c.stroke(); }
    // visage malicieux
    toonEyes(c, u, 0, cy + 3 * u, 4.8 * u, 3 * u, angle, ph, time, 'angry');
    c.strokeStyle = INK; c.lineWidth = 1.6 * u; c.beginPath(); c.arc(0, cy + 7 * u, 3 * u, 0.2, Math.PI - 0.2); c.stroke();
    c.beginPath(); c.moveTo(1 * u, cy + 9.6 * u); c.lineTo(2.2 * u, cy + 12 * u); c.lineTo(3 * u, cy + 9.4 * u); c.closePath(); inked(c, '#fff', 1 * u);
    // bulles qui s'échappent du goulot
    for (let i = 0; i < 2 + (fk > 0 ? 2 : 0); i++) {
      const t = (time * 0.9 + i * 0.45 + ph) % 1;
      c.fillStyle = 'rgba(190,255,150,' + (1 - t) + ')'; circle(c, Math.sin(i * 2 + time * 2) * 4 * u, cy - r - 14 * u - t * 14 * u, (1.6 + t * 1.4) * u); c.fill();
    }
    if (level >= 4) orbitSparkles(c, u, time, 22 * u, cy - 4 * u);
  },
  /* ================= HYBRIDES ================= */
  /* ---- Tempête (Glace + Foudre) : nuage grognon qui crache des éclairs givrés ---- */
  tempete(c, p) {
    const { u, time, fk, ph, col, angle } = p;
    // tourbillon au sol
    if (!FX.reduced) for (let i = 0; i < 3; i++) {
      const a = time * 3 + ph + i * 2.09;
      c.strokeStyle = 'rgba(200,240,255,0.75)'; c.lineWidth = 2 * u; c.lineCap = 'round';
      c.beginPath(); c.ellipse(0, -1 * u, (12 + i * 4) * u, (4.5 + i * 1.5) * u, 0, a, a + 1.6); c.stroke();
    }
    const cy = -24 * u + Math.sin(time * 2 + ph) * 2 * u, k = 1 + fk * 0.1;
    // éclair qui pend sous le nuage
    c.save(); c.translate(0, cy + 8 * u);
    c.beginPath(); c.moveTo(-3 * u, 0); c.lineTo(3 * u, 0); c.lineTo(0, 7 * u); c.lineTo(4 * u, 7 * u); c.lineTo(-3 * u, (17 + fk * 4) * u); c.lineTo(-1 * u, 9 * u); c.lineTo(-5 * u, 9 * u); c.closePath();
    inked(c, fk > 0 ? '#ffffff' : '#ffe24a', 1.5 * u);
    c.restore();
    // nuage
    c.save(); c.translate(0, cy); c.scale(k, k);
    const puffs = [[-10, 2, 8], [10, 2, 8], [-4, -5, 9], [6, -6, 8], [0, 3, 10]];
    c.beginPath(); for (const [x, y, r] of puffs) { c.moveTo((x + r) * u, y * u); c.arc(x * u, y * u, r * u, 0, 6.283); }
    c.lineWidth = 4.4 * u; c.strokeStyle = INK; c.stroke();
    c.fillStyle = volume(c, 0, -2 * u, 16 * u, fk > 0 ? '#ffffff' : col, 0.6, -0.2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-6 * u, -8 * u, 4 * u, 2 * u, -0.4, 0, 6.283); c.fill();
    toonEyes(c, u, 0, 0, 5 * u, 3 * u, angle, ph, time, 'angry');
    c.strokeStyle = INK; c.lineWidth = 1.6 * u; c.beginPath(); c.arc(0, 8 * u, 2.6 * u, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    c.restore();
    // flocons en orbite
    for (let i = 0; i < 4; i++) {
      const a = -time * 1.6 + i * 1.571 + ph, x = Math.cos(a) * 25 * u, y = cy + 7 * u + Math.sin(a) * 9 * u;
      c.save(); c.translate(x, y); c.rotate(a);
      c.strokeStyle = INK; c.lineWidth = 2.6 * u; c.lineCap = 'round';
      c.beginPath(); for (let j = 0; j < 3; j++) { const b = j * 1.047; c.moveTo(Math.cos(b) * 3.5 * u, Math.sin(b) * 3.5 * u); c.lineTo(-Math.cos(b) * 3.5 * u, -Math.sin(b) * 3.5 * u); } c.stroke();
      c.strokeStyle = '#e8fbff'; c.lineWidth = 1.2 * u; c.stroke();
      c.restore();
    }
  },

  /* ---- Peste (Mortier + Venin) : chaudron de sorcière avec un canon ---- */
  peste(c, p) {
    const { u, angle, time, fk, ph, col } = p;
    const by = -10 * u + fk * 2 * u;
    const behind = Math.sin(angle) < -0.25;
    const tube = () => {
      c.save(); c.translate(0, by - 4 * u); c.rotate(angle);
      const kick = -fk * 4 * u, L = 24 * u, th = 12 * u;
      c.beginPath(); c.moveTo(kick + 6 * u, -th * 0.4); c.lineTo(kick + L, -th / 2); c.lineTo(kick + L, th / 2); c.lineTo(kick + 6 * u, th * 0.4); c.closePath();
      const g = c.createLinearGradient(0, -th / 2, 0, th / 2); g.addColorStop(0, '#6a8a54'); g.addColorStop(0.5, '#3a5230'); g.addColorStop(1, '#1e2a18'); inked(c, g, 1.7 * u);
      roundRect(c, kick + L - 2 * u, -th / 2 - 2 * u, 5 * u, th + 4 * u, 2 * u); inked(c, rainbow(time), 1.6 * u);
      for (let i = 0; i < 3; i++) { c.fillStyle = col; c.fillRect(kick + (9 + i * 4) * u, -th * 0.42, 2 * u, th * 0.84); }
      c.fillStyle = 'rgba(160,255,90,' + (fk > 0 ? 0.9 : 0.5 + 0.2 * Math.sin(time * 5)) + ')'; circle(c, kick + L + 3 * u, 0, (fk > 0 ? 8 : 3.5) * u); c.fill();
      c.restore();
    };
    if (behind) tube();
    // chaudron en fonte sur trois pieds
    for (const sd of [-1, 0, 1]) { roundRect(c, sd * 10 * u - 2.5 * u, by + 9 * u, 5 * u, 6 * u, 2 * u); inked(c, '#2b2a33', 1.4 * u); }
    const bw = 18 * u, bh = 13 * u;
    c.beginPath(); c.ellipse(0, by, bw, bh, 0, 0, 6.283); inked(c, volume(c, 0, by, bw, '#4a4858', 0.4, -0.3), 2.2 * u);
    c.beginPath(); c.ellipse(0, by - bh * 0.62, bw * 0.95, 4.6 * u, 0, 0, 6.283); inked(c, '#3a3846', 2 * u);
    // potion qui bouillonne
    c.beginPath(); c.ellipse(0, by - bh * 0.62, bw * 0.8, 3.2 * u, 0, 0, 6.283); c.fillStyle = col; c.fill();
    for (let i = 0; i < 4; i++) {
      const t = (time * 1.1 + i * 0.25 + ph) % 1, x = Math.sin(i * 2.4 + time) * bw * 0.55;
      c.fillStyle = 'rgba(200,255,150,' + (1 - t) + ')'; circle(c, x, by - bh * 0.62 - t * 18 * u, (1.6 + t * 2) * u); c.fill();
    }
    // tête de mort et yeux sur la panse
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-bw * 0.5, by - bh * 0.1, bw * 0.18, bh * 0.25, -0.4, 0, 6.283); c.fill();
    toonEyes(c, u, 0, by + 1 * u, 6 * u, 3.6 * u, angle, ph, time, 'angry');
    c.strokeStyle = INK; c.lineWidth = 1.8 * u; c.beginPath(); c.moveTo(-4 * u, by + 7 * u); c.lineTo(-2 * u, by + 8.5 * u); c.lineTo(0, by + 7 * u); c.lineTo(2 * u, by + 8.5 * u); c.lineTo(4 * u, by + 7 * u); c.stroke();
    if (!behind) tube();
  },

  /* ---- Rail (Gatling + Sniper) : robot à visière et long canon à rails ---- */
  rail(c, p) {
    const { u, angle, time, fk, ph, col } = p;
    const lift = 9 * u + Math.sin(time * 2 + ph) * 0.6 * u;
    roundRect(c, -6 * u, -lift, 12 * u, lift + u, 3 * u); inked(c, '#59637d', 1.8 * u);
    const behind = Math.sin(angle) < -0.25;
    const gun = () => {
      c.save(); c.translate(0, -lift); c.rotate(angle);
      const kick = -fk * 7 * u, L = 40 * u;
      for (const sd of [-1, 1]) {
        roundRect(c, kick + 4 * u, sd * 4.2 * u - 2 * u, L, 4 * u, 1.6 * u);
        const g = c.createLinearGradient(0, -2 * u, 0, 2 * u); g.addColorStop(0, '#a0a8bc'); g.addColorStop(1, '#3a4052'); inked(c, g, 1.5 * u);
      }
      for (let i = 0; i < 4; i++) {                             // bobines qui chargent
        const gl = 0.5 + 0.5 * Math.sin(time * 6 - i * 0.9 + ph);
        roundRect(c, kick + (10 + i * 7) * u, -7 * u, 3.4 * u, 14 * u, 1.4 * u);
        inked(c, 'rgba(255,' + Math.round(120 + gl * 100) + ',' + Math.round(60 + gl * 60) + ',1)', 1.3 * u);
      }
      const ch = fk > 0 ? 1 : 0.4 + 0.25 * Math.sin(time * 8);
      if (!FX.reduced) { const g2 = c.createRadialGradient(kick + L + 5 * u, 0, 0, kick + L + 5 * u, 0, 10 * u); g2.addColorStop(0, 'rgba(255,230,180,' + ch + ')'); g2.addColorStop(1, 'rgba(255,140,80,0)'); c.fillStyle = g2; circle(c, kick + L + 5 * u, 0, 10 * u); c.fill(); }
      c.restore();
    };
    if (behind) gun();
    const dr = 14 * u;
    c.save(); c.translate(0, -lift);
    // casque anguleux
    c.beginPath(); c.moveTo(-dr, dr * 0.5); c.lineTo(-dr * 1.05, -dr * 0.35); c.lineTo(-dr * 0.5, -dr * 0.95); c.lineTo(dr * 0.5, -dr * 0.95); c.lineTo(dr * 1.05, -dr * 0.35); c.lineTo(dr, dr * 0.5); c.quadraticCurveTo(0, dr * 0.95, -dr, dr * 0.5); c.closePath();
    inked(c, volume(c, 0, 0, dr, col), 2.2 * u);
    c.strokeStyle = rainbow(time); c.lineWidth = 2 * u; c.beginPath(); c.moveTo(-dr * 0.5, -dr * 0.95); c.lineTo(dr * 0.5, -dr * 0.95); c.stroke();
    // visière lumineuse qui balaie
    roundRect(c, -dr * 0.8, -dr * 0.25, dr * 1.6, dr * 0.5, dr * 0.22); inked(c, '#2b2440', 1.6 * u);
    const sx = Math.cos(angle) * dr * 0.45;
    c.fillStyle = fk > 0 ? '#fff6c0' : '#ffb04a'; roundRect(c, sx - dr * 0.28, -dr * 0.12, dr * 0.56, dr * 0.24, dr * 0.1); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-dr * 0.5, -dr * 0.6, dr * 0.25, dr * 0.1, -0.3, 0, 6.283); c.fill();
    // antennes
    for (const sd of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = 2.2 * u; c.beginPath(); c.moveTo(sd * dr * 0.6, -dr * 0.9); c.lineTo(sd * dr * 0.85, -dr * 1.4); c.stroke(); circle(c, sd * dr * 0.85, -dr * 1.45, 2.2 * u); inked(c, '#ff5a6a', 1.2 * u); }
    c.restore();
    if (!behind) gun();
  },

  /* ---- Tesla toxique (Foudre + Venin) : bobine coiffée d'un globe de poison ---- */
  tesla(c, p) {
    const { u, time, fk, ph, col, angle } = p;
    roundRect(c, -3.5 * u, -24 * u, 7 * u, 25 * u, 3 * u); inked(c, '#4a6a3a', 1.7 * u);
    for (let i = 0; i < 4; i++) {
      const yy = -3 * u - i * 4.2 * u, w = (15 - i * 1.6) * u;
      c.beginPath(); c.ellipse(0, yy, w, w * 0.36, 0, 0, 6.283);
      const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#3f5a2a'); g.addColorStop(0.45, '#d9ff9a'); g.addColorStop(1, '#2f4a1a'); inked(c, g, 1.6 * u);
    }
    const oy = -3 * u - 4 * 4.2 * u - 9 * u + Math.sin(time * 3 + ph) * 1.2 * u, r = 12 * u;
    const glow = fk > 0 ? 1 : 0.55 + Math.sin(time * 7 + ph) * 0.2;
    if (!FX.reduced) { const gg = c.createRadialGradient(0, oy, r * 0.5, 0, oy, r * 2.3); gg.addColorStop(0, 'rgba(190,255,100,' + 0.5 * glow + ')'); gg.addColorStop(1, 'rgba(190,255,100,0)'); c.fillStyle = gg; circle(c, 0, oy, r * 2.3); c.fill(); }
    // globe de verre rempli de poison
    circle(c, 0, oy, r); inked(c, 'rgba(225,245,235,0.92)', 2.2 * u);
    c.save(); circle(c, 0, oy, r - 1.2 * u); c.clip();
    const lvl = oy - r * 0.15 + Math.sin(time * 3 + ph) * 1.4 * u;
    c.beginPath(); c.moveTo(-r, lvl); c.quadraticCurveTo(0, lvl - Math.sin(time * 3 + ph) * 2.4 * u, r, lvl); c.lineTo(r, oy + r); c.lineTo(-r, oy + r); c.closePath();
    c.fillStyle = volume(c, 0, oy + r * 0.3, r, col, 0.4, -0.3); c.fill();
    for (let i = 0; i < 3; i++) { const t = (time * 0.8 + i * 0.33 + ph) % 1; c.fillStyle = 'rgba(240,255,220,' + (0.9 - t * 0.6) + ')'; circle(c, Math.sin(i * 2.2 + time) * r * 0.5, oy + r * 0.7 - t * r * 0.9, 1.4 * u); c.fill(); }
    c.restore();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-r * 0.45, oy - r * 0.5, r * 0.25, r * 0.12, -0.7, 0, 6.283); c.fill();
    toonEyes(c, u, 0, oy + 1 * u, 4.6 * u, 3 * u, angle, ph, time, 'angry');
    c.strokeStyle = INK; c.lineWidth = 1.5 * u; c.beginPath(); c.arc(0, oy + 6 * u, 2.4 * u, 0.3, Math.PI - 0.3); c.stroke();
    // arcs électriques verts
    c.strokeStyle = 'rgba(225,255,150,0.95)'; c.lineWidth = 1.7 * u; c.lineCap = 'round';
    for (let i = 0; i < (fk > 0 ? 6 : 3); i++) {
      const a = time * 8 + i * 1.6 + Math.floor(time * 6 + i + ph) * 1.9;
      c.beginPath(); c.moveTo(Math.cos(a) * r, oy + Math.sin(a) * r); c.lineTo(Math.cos(a + 0.3) * r * 1.5, oy + Math.sin(a + 0.3) * r * 1.4); c.lineTo(Math.cos(a - 0.1) * r * 1.95, oy + Math.sin(a - 0.1) * r * 1.8); c.stroke();
    }
  },
};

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
