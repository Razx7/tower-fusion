'use strict';

/* =====================================================================
   TÊTES DES TOURS DE BASE (21) : un vrai personnage-machine par tour, qui
   gagne des pièces à chaque niveau. Dessinées en unités de 1/64 de case
   (l'échelle est posée par tete()) ; le plateau du socle est en y = 0.
   p : { level, angle, time, fk (1 juste après un tir), ph, col, trim }
   ===================================================================== */
const tkHaut = (p) => Math.sin(p.angle) < -0.25;       // la tour vise vers le haut : le canon passe derrière le corps
const tkOr = '#f7b733', tkFer = '#7d8bab', tkNuit = '#2e2748';

// Déclare une tête : échelle, respiration, recul au tir, halo de couleur et poussières de lumière
function tete(id, fn, o) {
  o = o || {};
  const w = (c, p) => {
    const q = Object.assign({}, p, { u: 1 }), { time, fk, ph, col, level } = p;
    c.save(); c.scale(p.u, p.u);
    if (!FX.reduced) glow(c, 0, -14, 32, col, 0.2 + level * 0.03 + fk * 0.35);
    const br = Math.sin(time * 2.1 + ph), fl = o.vole ? Math.sin(time * 2.5 + ph) * 1.5 : 0;
    c.save(); c.translate(0, 4 + fl); c.scale(1 + br * 0.012 + fk * 0.05, 1 - br * 0.014 - fk * 0.07); c.translate(0, -4);
    fn(c, q);
    c.restore();
    if (!FX.reduced) for (let i = 0; i < 1 + Math.min(level, 4); i++) {
      const t = (time * 0.32 + i * 0.21 + ph * 0.13) % 1;
      glow(c, Math.sin(ph * 3 + i * 2.4 + t * 2.4) * 20, -4 - t * 38, 3 + (i % 2) * 1.5, col, Math.sin(t * Math.PI) * 0.9);
    }
    c.restore();
  };
  w._soul = true; TOWER_HEADS[id] = w;
}

/* ---------- Boîte à outils ---------- */
const tkEl = (c, x, y, rx, ry, rot) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 6.283); };
function tkPath(c, pts) { c.beginPath(); pts.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath(); }
function tkLin(c, x0, y0, x1, y1, ...st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(st.length > 1 ? i / (st.length - 1) : 0, s)); return g; }
// Dégradé métal en travers d'un tube horizontal d'épaisseur w
function tkAcier(c, w, col) { const g = c.createLinearGradient(0, -w / 2, 0, w / 2); g.addColorStop(0, shade(col, -0.05)); g.addColorStop(0.2, shade(col, 0.75)); g.addColorStop(0.42, col); g.addColorStop(0.8, shade(col, -0.5)); g.addColorStop(1, shade(col, -0.25)); return g; }
// Tronçon de canon de x0 à x1 (épaisseurs w0 → w1)
function tkTube(c, x0, x1, w0, w1, col, lw) { c.beginPath(); c.moveTo(x0, -w0 / 2); c.lineTo(x1, -w1 / 2); c.quadraticCurveTo(x1 + w1 * 0.16, 0, x1, w1 / 2); c.lineTo(x0, w0 / 2); c.quadraticCurveTo(x0 - w0 * 0.12, 0, x0, -w0 / 2); c.closePath(); inked(c, tkAcier(c, Math.max(w0, w1), col), lw || 1.6); }
function tkBague(c, x, w, h, col) { roundRect(c, x - w / 2, -h / 2, w, h, w * 0.35); inked(c, tkAcier(c, h, col), 1.3); }
function tkGueule(c, x, w, feu) { tkEl(c, x, 0, w * 0.2, w * 0.4); inked(c, '#150c26', 1.1); if (feu) glow(c, x, 0, w * 0.9, feu, 0.8); }
function tkBoule(c, x, y, r, col, lw) {
  bzBody(c, () => circle(c, x, y, r), col, x, y, r, lw || 1.9, { hi: 0.55, lo: -0.4 });
  c.fillStyle = 'rgba(255,255,255,0.8)'; tkEl(c, x - r * 0.42, y - r * 0.52, r * 0.26, r * 0.13, -0.7); c.fill();
}
function tkRivet(c, x, y, r) { circle(c, x, y, r || 1.1); inked(c, '#e6ecf8', 0.8); }
// Gemme taillée
function tkGemme(c, x, y, r, col, rot) {
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  tkPath(c, [[0, -r * 1.3], [r * 0.85, -r * 0.35], [r * 0.6, r * 0.9], [-r * 0.6, r * 0.9], [-r * 0.85, -r * 0.35]]); inked(c, shade(col, -0.12), 1.2);
  c.fillStyle = shade(col, 0.55); tkPath(c, [[0, -r * 1.15], [-r * 0.72, -r * 0.32], [-r * 0.12, -r * 0.1]]); c.fill();
  c.fillStyle = shade(col, 0.25); tkPath(c, [[0, -r * 1.15], [-r * 0.12, -r * 0.1], [r * 0.72, -r * 0.32]]); c.fill();
  c.fillStyle = shade(col, -0.35); tkPath(c, [[r * 0.72, -r * 0.32], [-r * 0.12, -r * 0.1], [r * 0.5, r * 0.78]]); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.9)'; circle(c, -r * 0.35, -r * 0.45, r * 0.15); c.fill(); c.restore();
}
function tkRoue(c, x, y, r, n, col, rot) {         // engrenage
  c.beginPath(); for (let i = 0; i < n * 4; i++) { const a = rot + i * Math.PI / (n * 2), q = i % 4 < 2 ? r : r * 0.78; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); }
  c.closePath(); inked(c, volume(c, x, y, r, col), 1.3); circle(c, x, y, r * 0.4); inked(c, shade(col, -0.45), 1);
}
// Éclair de bouche en (x, 0)
function tkFeu(c, x, s, fk, col, time) { if (fk <= 0) return; glow(c, x + s * 0.4, 0, s * 2.6, col, fk); flare(c, x + s * 0.3, 0, s * 1.5 * (0.6 + 0.6 * fk), shade(col, 0.45), time * 31, 5); }
function tkArc(c, x1, y1, x2, y2, col, seed, amp, w) {   // petit arc électrique
  const n = 6, pts = []; for (let i = 0; i <= n; i++) { const t = i / n, k = i && i < n ? amp : 0; pts.push([x1 + (x2 - x1) * t + Math.sin(seed * 9.1 + i * 4.7) * k, y1 + (y2 - y1) * t + Math.cos(seed * 7.3 + i * 5.9) * k]); }
  c.beginPath(); pts.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = col; c.lineWidth = (w || 1.4) * 2.4; c.globalAlpha *= 0.5; c.stroke(); c.globalAlpha *= 2; c.strokeStyle = '#ffffff'; c.lineWidth = w || 1.4; c.stroke();
}
function tkFlamme(c, x, y, s, time, ph, a, b, d) {        // flamme en trois couches (s = hauteur)
  [[1, a], [0.68, b], [0.38, d]].forEach(([k, col], i) => {
    const h = s * k * (1 + Math.sin(time * 13 + ph + i) * 0.12), w = s * 0.42 * k, sw = Math.sin(time * 8 + ph + i * 0.6) * s * 0.12;
    c.beginPath(); c.moveTo(x - w, y - w * 0.3); c.bezierCurveTo(x - w * 1.1, y - h * 0.5, x - w * 0.1 + sw * 0.4, y - h * 0.55, x + sw, y - h); c.bezierCurveTo(x + w * 0.5 + sw * 0.4, y - h * 0.6, x + w * 1.1, y - h * 0.45, x + w, y - w * 0.3); c.quadraticCurveTo(x, y + w * 0.7, x - w, y - w * 0.3); c.closePath();
    if (i) { c.fillStyle = col; c.fill(); } else inked(c, col, 1.1);
  });
}
const tkVise = (c, x, y, angle, fn) => { c.save(); c.translate(x, y); c.rotate(angle); if (Math.cos(angle) < 0) c.scale(1, -1); fn(); c.restore(); };

/* ---------- Gatling : robot cyclope blindé, barillet rotatif ---------- */
tete('rapide', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, y = -13, n = [2, 3, 4, 6][level - 1], L = 20 + level * 3, ring = 2.6 + level * 0.65;
  const canon = () => tkVise(c, 0, y + 1, angle, () => {
    const k = -fk * 4, spin = time * 3 + fk * 2 + ph, tubes = [];
    tkTube(c, k + 4, k + 14, 13, 12, '#46557c');
    for (let i = 0; i < n; i++) { const a = spin + i * 6.283 / n; tubes.push([Math.sin(a) * ring, Math.cos(a)]); }
    tubes.sort((a, b) => a[1] - b[1]);
    for (const [off, z] of tubes) { c.save(); c.translate(0, off); tkTube(c, k + 12, k + 12 + L * 0.8, 4.2, 3.8, shade('#8b99bd', z * 0.25), 1.2); tkEl(c, k + 12 + L * 0.8, 0, 0.8, 1.2); c.fillStyle = '#150c26'; c.fill(); c.restore(); }
    tkBague(c, k + 14, 4, ring * 2 + 6.5, '#5a6990'); tkBague(c, k + 7 + L * 0.8, 3.6, ring * 2 + 6, level >= 2 ? trim : '#aab6d0');
    if (level >= 3) tkBague(c, k + 13 + L * 0.38, 2.6, ring * 2 + 6, tkOr);
    tkFeu(c, k + 15 + L * 0.8, 7, fk, '#ffb52e', time);
  });
  // colonne et chargeur
  roundRect(c, -7, -6, 14, 9, 3); inked(c, tkLin(c, -7, 0, 7, 0, '#9fb0d2', '#4a5678', '#2f3856'), 1.6);
  if (tkHaut(p)) canon();
  const sd = Math.cos(angle) >= 0 ? -1 : 1;
  roundRect(c, sd * 16 - 5.5, y - 5, 11, 14, 2.5); inked(c, tkLin(c, 0, y - 5, 0, y + 9, '#ffd766', '#d98a1e'), 1.6);        // caisse de munitions
  c.fillStyle = INK; c.fillRect(sd * 16 - 5.5, y - 0.5, 11, 1.3);
  for (let i = 0; i < 3; i++) { roundRect(c, sd * 16 - 4 + i * 3, y + 2, 2, 5, 0.9); c.fillStyle = '#7a4a12'; c.fill(); }
  if (level >= 3) { const s = Math.sin(time * 3 + ph) * 1.6; c.strokeStyle = INK; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-sd * 7, y - 10); c.quadraticCurveTo(-sd * 9, y - 18, -sd * 11 + s, y - 24); c.stroke(); c.strokeStyle = '#c4d0e8'; c.lineWidth = 1; c.stroke(); glow(c, -sd * 11 + s, y - 25, 8, '#ff4a5a', 0.6 + 0.4 * Math.sin(time * 6)); tkBoule(c, -sd * 11 + s, y - 25, 2.6, '#ff4a5a', 1.2); }
  // casque : dôme, plaques, visière
  tkBoule(c, 0, y, 14, col, 2);
  c.save(); circle(c, 0, y, 13); c.clip();
  c.fillStyle = shade(col, -0.35); c.fillRect(-14, y + 6.5, 28, 9); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-14, y + 6.5, 28, 1);
  if (level >= 2) { c.fillStyle = trim || '#fff'; c.fillRect(-2, y - 15, 4, 10); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-2, y - 15, 1.3, 10); }
  c.restore();
  for (const s of [-1, 1]) tkRivet(c, s * 9.5, y + 8.6, 1.1);
  if (level >= 4) for (const s of [-1, 1]) { tkPath(c, [[s * 11, y - 7], [s * 19, y - 19], [s * 13.4, y - 2]]); inked(c, tkLin(c, 0, y - 19, 0, y - 2, '#fff0a8', tkOr, '#b8741a'), 1.5); }
  roundRect(c, -10.5, y - 5.5, 21, 11, 5.5); inked(c, '#1a1236', 1.8);
  const ex = Math.cos(angle) * 4.2, ey = y + Math.sin(angle) * 1.8, bl = ((time * 0.5 + ph) % 1) < 0.05 ? 0.15 : 1;
  glow(c, ex, ey, 11, '#4fd8ff', 0.75 + fk * 0.25); tkEl(c, ex, ey, 4.6, 4.2 * bl); c.fillStyle = tkLin(c, 0, ey - 4, 0, ey + 4, '#eaffff', '#35c8ff', '#1470d8'); c.fill();
  c.fillStyle = '#0b1a4a'; tkEl(c, ex, ey, 1.9, 2.4 * bl); c.fill(); c.fillStyle = '#fff'; circle(c, ex - 1.5, ey - 1.5 * bl, 1.1); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.28)'; tkPath(c, [[-8.5, y - 4.3], [-3, y - 4.3], [-6.4, y + 4], [-9.5, y + 2]]); c.fill();
  if (level >= 4) crown(c, 1, y - 13.5, 4.6);
  if (!tkHaut(p)) canon();
});

/* ---------- Mortier : gros mortier de fonte sur affût, gueule de braise ---------- */
tete('explosive', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, y = -11 + fk * 2, W = 17 + level * 1.3, L = 20 + level * 1.6;
  const canon = () => tkVise(c, 0, y - 1, angle, () => {
    const k = -fk * 5;
    tkTube(c, k + 2, k + L, W * 0.85, W, '#5a4a52', 1.9);
    tkBague(c, k + 9, 3.6, W * 0.98, col); if (level >= 2) tkBague(c, k + 14.5, 2.6, W, trim);
    tkBague(c, k + L, 5.4, W + 5, level >= 3 ? tkOr : '#8d7f86'); tkGueule(c, k + L + 2.6, W * 0.92, '#ff6a1a');
    if (level >= 4) for (const s of [-1, 1]) tkRivet(c, k + L, s * (W / 2 + 0.4), 1.2);
    tkFeu(c, k + L + 5, 11, fk, '#ff8a2a', time);
    if (fk > 0) for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(236,226,220,' + fk * 0.75 + ')'; circle(c, k + L + 9 + i * 4, Math.sin(i * 2.4) * 5, 3 + (1 - fk) * 5); c.fill(); }
  });
  if (tkHaut(p)) canon();
  // pile de boulets
  const bx = Math.cos(angle) >= 0 ? -1 : 1;
  for (const [dx, dy] of [[17, 1], [22, 4], [19, -4.4]].slice(0, Math.min(3, level))) { tkBoule(c, bx * dx, dy - 1, 4.1, '#454058', 1.4); }
  // corps : cuve ventrue
  bzBody(c, () => { c.beginPath(); c.moveTo(-13, y - 10); c.bezierCurveTo(-21, y - 2, -19, y + 13, 0, y + 14); c.bezierCurveTo(19, y + 13, 21, y - 2, 13, y - 10); c.quadraticCurveTo(0, y - 14, -13, y - 10); c.closePath(); }, col, 0, y, 18, 2, { lo: -0.45 });
  c.save(); c.beginPath(); c.rect(-20, y + 5.5, 40, 4); c.clip(); c.beginPath(); c.moveTo(-18, y + 5.5); c.quadraticCurveTo(0, y + 10, 18, y + 5.5); c.quadraticCurveTo(0, y + 14, -18, y + 9); c.closePath(); inked(c, '#5a4a52', 1.2); c.restore();
  tkEl(c, 0, y - 10.5, 13.5, 4.2); inked(c, tkLin(c, -13, 0, 13, 0, '#b8a8b0', '#6a5a62', '#3a2e38'), 1.8);
  tkEl(c, 0, y - 10.8, 9.6, 2.6); inked(c, '#2a0e14', 1.1); glow(c, 0, y - 11, 12, '#ff6a1a', 0.7 + 0.25 * Math.sin(time * 7 + ph));
  tkFlamme(c, 0, y - 10, 9 + level * 1.4 + fk * 5, time, ph, '#ff6a1a', '#ffc23a', '#fff6c0');
  for (const s of [-1, 1]) { tkRivet(c, s * 14.6, y - 3, 1.2); tkRivet(c, s * 13.8, y + 7.4, 1.1); }
  c.fillStyle = 'rgba(255,255,255,0.65)'; tkEl(c, -10.5, y - 4, 2, 4.4, 0.45); c.fill();
  toonEyes(c, 1, 0, y - 1.4, 5.8, 4, angle, ph, time, 'angry');
  // moustache-grille
  roundRect(c, -5, y + 5, 10, 4.4, 2); inked(c, '#2a1626', 1.3); c.strokeStyle = '#ff9a3a'; c.lineWidth = 1; c.beginPath(); for (let i = -1; i <= 1; i++) { c.moveTo(i * 2.6, y + 6); c.lineTo(i * 2.6, y + 8.6); } c.stroke();
  if (level >= 4) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 13, y - 9); c.quadraticCurveTo(s * 22, y - 12, s * 20, y - 21); c.quadraticCurveTo(s * 15, y - 17, s * 9.6, y - 12); c.closePath(); inked(c, tkLin(c, 0, y - 21, 0, y - 9, '#fff3c4', tkOr), 1.5); }
  if (!tkHaut(p)) canon();
});

/* ---------- Glace : esprit de cristal, grappe d'aiguilles et anneau de givre ---------- */
function tkAiguille(c, x, y, w, h, rot, col) {
  c.save(); c.translate(x, y); c.rotate(rot);
  tkPath(c, [[-w, 0], [-w * 0.9, -h * 0.68], [0, -h], [w * 0.9, -h * 0.62], [w, 0], [0, w * 0.55]]); inked(c, tkLin(c, -w, 0, w, 0, shade(col, 0.55), col, shade(col, -0.35)), 1.6);
  c.fillStyle = 'rgba(255,255,255,0.6)'; tkPath(c, [[-w * 0.72, -1], [-w * 0.66, -h * 0.64], [-w * 0.05, -h * 0.9], [-w * 0.2, 0]]); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, -h); c.lineTo(w * 0.22, -h * 0.5); c.lineTo(w * 0.1, w * 0.3); c.stroke();
  c.restore();
}
tete('ralentissante', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, b = shade(col, 0.05), fl = Math.sin(time * 2 + ph) * 1.2;
  const anneau = (dev) => { for (let i = 0; i < 6 + level; i++) { const a = time * 1.3 + i * 6.283 / (6 + level); if ((Math.sin(a) > 0) !== dev) continue; const x = Math.cos(a) * 23, y = -12 + Math.sin(a) * 7; glow(c, x, y, 5, '#bff4ff', 0.6); polygon(c, x, y, 2.3, 4, a); inked(c, '#f2ffff', 0.8); } };
  anneau(false);
  const spikes = [[-9, 2, 4.6, 19, -0.5], [9, 2, 4.4, 17, 0.52], [-14, 3, 3.4, 12, -0.95], [14, 3, 3.4, 13, 0.92], [0, -2, 5, 38, 0]];
  for (let i = level >= 3 ? 4 : 3; i >= 0; i--) { if (i < 2 || level >= 2) { const s = spikes[i]; tkAiguille(c, s[0], s[1], s[2] + level * 0.2, s[3] + level * 1.6, s[4], i === 4 ? '#8ab8ff' : b); } }
  // cristal principal à facettes
  c.save(); c.translate(0, fl * 0.5);
  const T = -36 - level, pts = [[0, T], [11.5, -25], [12.5, -8], [0, 4], [-12.5, -8], [-11.5, -25]];
  tkPath(c, pts); inked(c, b, 2.2);
  const F = (q, col2) => { tkPath(c, q); c.fillStyle = col2; c.fill(); };
  F([pts[0], pts[5], [-5, -20]], shade(b, 0.72)); F([pts[0], [-5, -20], [5.5, -20]], shade(b, 0.5)); F([pts[0], [5.5, -20], pts[1]], shade(b, 0.16));
  F([pts[5], pts[4], [-6, -6], [-5, -20]], shade(b, 0.38)); F([[-5, -20], [-6, -6], [6, -6], [5.5, -20]], shade(b, 0.22)); F([pts[1], pts[2], [6, -6], [5.5, -20]], shade(b, -0.22));
  F([pts[4], pts[3], [-6, -6]], shade(b, 0.05)); F([[-6, -6], pts[3], [6, -6]], shade(b, -0.14)); F([pts[2], pts[3], [6, -6]], shade(b, -0.4));
  tkPath(c, pts); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(0, T + 1.5); c.lineTo(-5, -20); c.lineTo(-6, -6); c.lineTo(-11.4, -8.4); c.moveTo(-5, -20); c.lineTo(-10.8, -24.6); c.stroke();
  glow(c, 0, -14, 15 + fk * 12, '#a8f6ff', 0.4 + fk * 0.6);
  toonEyes(c, 1, 0, -14, 4.6, 3.6, angle, ph, time);
  c.strokeStyle = INK; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.arc(0, -9, 2.4, 0.3, 2.84); c.stroke();
  c.fillStyle = 'rgba(255,130,180,0.5)'; tkEl(c, -8.6, -9.6, 1.9, 1.1); c.fill(); tkEl(c, 8.6, -9.6, 1.9, 1.1); c.fill();
  if (level >= 2) { c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-12.4, -3.4 - 4); c.lineTo(0, 1.5); c.lineTo(12.4, -7.4); c.stroke(); c.lineWidth = 2; c.strokeStyle = trim; c.stroke(); }
  if (level >= 4) crown(c, 1, T + 7, 4.4);
  c.restore();
  const sc = time * 1.7 % 1; flare(c, -6, -26, 5 * Math.sin(sc * Math.PI), '#dffcff', 0.4, 4);
  anneau(true);
});

/* ---------- Foudre : bobine de cuivre, tores et cœur de plasma ---------- */
tete('foudre', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, top = -29 - level * 1.4, r = 9.2 + level * 0.5, k = Math.floor(time * 14);
  for (const s of [-1, 1]) {                       // isolateurs latéraux
    c.strokeStyle = INK; c.lineWidth = 4.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 12, 1); c.quadraticCurveTo(s * 20, -8, s * 17, -19 - level); c.stroke(); c.strokeStyle = '#d8844a'; c.lineWidth = 2.4; c.stroke();
    tkBoule(c, s * 17, -20 - level, 3.2, level >= 3 ? tkOr : '#b9c4dc', 1.3);
    if (!FX.reduced && ((k + (s > 0 ? 3 : 0)) % 4 < 2 || fk > 0)) tkArc(c, s * 17, -20 - level, s * r * 0.8, top + 2, '#b06aff', k + s, 2.2, 1.1);
  }
  const n = 4 + level;                              // bobinage
  bzBody(c, () => tkPath(c, [[-11, 2], [-6, top + 6], [6, top + 6], [11, 2]]), '#4c3a86', 0, -10, 14, 1.9);
  for (let i = 0; i < n; i++) { const t = i / (n - 1), y = 0.5 - t * (-top - 10), w = 14 - t * 6; tkEl(c, 0, y, w, w * 0.32); inked(c, tkLin(c, -w, 0, w, 0, '#8a4420', '#ffc48a', '#e08a4a', '#7a3a1c'), 1.5); }
  if (level >= 2) { tkEl(c, 0, -11, 14.5, 4.6); c.lineWidth = 3.8; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2; c.strokeStyle = trim; c.stroke(); }
  // sphère de plasma
  glow(c, 0, top, r * (2.6 + fk), col, 0.75 + fk * 0.25);
  circle(c, 0, top, r); const g = c.createRadialGradient(-3, top - 3, 1, 0, top, r); g.addColorStop(0, '#f6ecff'); g.addColorStop(0.45, shade(col, 0.1)); g.addColorStop(1, '#3a1a86'); inked(c, g, 2);
  c.save(); circle(c, 0, top, r - 1); c.clip(); for (let i = 0; i < 3; i++) { const a = k * 1.7 + i * 2.1; tkArc(c, 0, top, Math.cos(a) * r, top + Math.sin(a) * r, '#d8a0ff', k + i * 5, 2, 0.8); } c.restore();
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, top, r * 0.76, 3.5, 4.7); c.stroke();
  toonEyes(c, 1, 0, top + 1, r * 0.42, r * 0.33, angle, ph, time, 'angry');
  c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-2.4, top + 6); c.lineTo(-0.8, top + 5); c.lineTo(0.8, top + 6.2); c.lineTo(2.4, top + 5.2); c.stroke();
  if (level >= 4) crown(c, 1, top - r + 1.6, 4.4);
  if (fk > 0) tkVise(c, 0, top, angle, () => tkFeu(c, r, 8, fk, '#c08aff', time));
});

/* ---------- Sniper : faucon mécanique, long fusil à lunette ---------- */
tete('sniper', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, y = -13, L = 34 + level * 2;
  const fusil = () => tkVise(c, 0, y + 6.5, angle, () => {
    const k = -fk * 6;
    tkPath(c, [[k - 6, -3], [k + 9, -3.6], [k + 9, 4], [k - 2, 6.5], [k - 8, 5]]); inked(c, tkLin(c, 0, -4, 0, 6, '#c98a4a', '#6e3f1e'), 1.5);       // crosse
    tkTube(c, k + 7, k + L, 5.4, 4, '#77829f', 1.5);
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(k + 10, -1.4); c.lineTo(k + L - 5, -1.1); c.stroke();
    tkBague(c, k + 13, 3, 7.6, trim); if (level >= 2) tkBague(c, k + 20, 2, 6.4, '#5a6582');
    roundRect(c, k + L - 3, -4, 8, 8, 1.6); inked(c, tkAcier(c, 8, level >= 3 ? tkOr : '#59637d'), 1.4); c.fillStyle = INK; for (const q of [0, 3]) c.fillRect(k + L - 1 + q, -2.6, 1.3, 5.2);   // frein de bouche
    if (level >= 2) { roundRect(c, k + 4, -10.5, 13, 5, 2); inked(c, tkAcier(c, 5, '#3c3560'), 1.4); c.fillStyle = INK; c.fillRect(k + 7, -6, 1.6, 3); c.fillRect(k + 13, -6, 1.6, 3); glow(c, k + 17.5, -8, 6, '#ff3a4a', 0.9); tkEl(c, k + 17.4, -8, 1.1, 2.2); inked(c, '#ff5a6a', 0.8); }
    if (level >= 3 && !FX.reduced) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = tkLin(c, k + L + 5, 0, k + L + 40, 0, 'rgba(255,60,70,0.75)', 'rgba(255,60,70,0)'); c.fillRect(k + L + 5, -0.7, 36, 1.4); c.restore(); }
    tkFeu(c, k + L + 6, 9, fk, '#ffd24a', time);
  });
  // trépied
  c.lineCap = 'round'; for (const x of [-12, 12, 0]) { c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -7); c.lineTo(x, x ? 3 : 6); c.stroke(); c.strokeStyle = '#8a7048'; c.lineWidth = 2.6; c.stroke(); }
  if (tkHaut(p)) fusil();
  // corps capuchon + plumes dorées
  if (level >= 3) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { c.save(); c.translate(s * 10, y + 2); c.rotate(s * (0.9 + i * 0.36 + Math.sin(time * 2 + ph) * 0.05)); tkEl(c, 0, -10, 2.8, 8.5); inked(c, i % 2 ? '#fff0b8' : tkOr, 1.3); c.restore(); }
  bzBody(c, () => { c.beginPath(); c.moveTo(0, y - 17); c.bezierCurveTo(13, y - 15, 16, y + 2, 13, y + 12); c.quadraticCurveTo(0, y + 17, -13, y + 12); c.bezierCurveTo(-16, y + 2, -13, y - 15, 0, y - 17); c.closePath(); }, col, 0, y, 16, 2, { lo: -0.42 });
  bzBody(c, () => { c.beginPath(); c.moveTo(0, y - 11); c.bezierCurveTo(10, y - 10, 11, y + 2, 7, y + 8); c.quadraticCurveTo(0, y + 11, -7, y + 8); c.bezierCurveTo(-11, y + 2, -10, y - 10, 0, y - 11); c.closePath(); }, '#4a3426', 0, y, 11, 1.4);
  toonEyes(c, 1, 0, y - 2, 4.3, 3.8, angle, ph, time, 'angry');
  c.beginPath(); c.moveTo(-2.4, y + 2); c.quadraticCurveTo(0, y + 0.6, 2.4, y + 2); c.quadraticCurveTo(1, y + 6.5, 0, y + 7); c.quadraticCurveTo(-1, y + 6.5, -2.4, y + 2); c.closePath(); inked(c, '#ffb52e', 1.2);
  roundRect(c, -13, y + 9, 26, 4.4, 2); inked(c, '#8a2f3a', 1.4); tkGemme(c, 0, y + 11, 2.6, trim || '#ff5a6a');
  if (level >= 4) crown(c, 1, y - 15, 4.4);
  if (!tkHaut(p)) fusil();
});

/* ---------- Poison : alambic d'alchimiste, liquide bouillonnant ---------- */
tete('poison', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, y = -13, r = 14.5;
  // tuyauterie de laiton et petite fiole
  c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(3, y - 19); c.bezierCurveTo(16, y - 27, 23, y - 14, 20, y + 3); c.stroke(); c.strokeStyle = '#d99a3e'; c.lineWidth = 2.8; c.stroke(); c.strokeStyle = 'rgba(255,240,190,0.8)'; c.lineWidth = 0.8; c.stroke();
  if (level >= 2) { roundRect(c, 15.5, y + 3, 9, 12, 3); inked(c, 'rgba(220,255,210,0.85)', 1.5); roundRect(c, 17, y + 8 + Math.sin(time * 2) * 0.7, 6, 6, 2); c.fillStyle = '#b85aff'; c.fill(); }
  // ballon de verre
  glow(c, 0, y + 2, 26 + fk * 8, '#8cff4a', 0.5 + fk * 0.4);
  roundRect(c, -5, y - 21, 10, 11, 2); inked(c, tkLin(c, -5, 0, 5, 0, '#f4fff0', '#bfe8c0', '#7ab08a'), 1.6);
  circle(c, 0, y, r); inked(c, tkLin(c, -r, y - r, r, y + r, '#f4fff4', '#c8f0d0', '#7ec098'), 2);
  c.save(); circle(c, 0, y, r - 1.3); c.clip();
  const w = (x) => y - 4 + Math.sin(x * 0.35 + time * 3 + ph) * 1.3; c.beginPath(); c.moveTo(-r, y + r); for (let x = -r; x <= r; x += 2) c.lineTo(x, w(x)); c.lineTo(r, y + r); c.closePath(); c.fillStyle = tkLin(c, 0, y - 5, 0, y + r, shade(col, 0.4), col, shade(col, -0.5)); c.fill();
  c.strokeStyle = '#e8ffc0'; c.lineWidth = 1.2; c.beginPath(); for (let x = -r; x <= r; x += 2) c[x > -r ? 'lineTo' : 'moveTo'](x, w(x)); c.stroke();
  for (let i = 0; i < 6; i++) { const t = (time * (0.45 + (i % 3) * 0.14) + i * 0.29 + ph) % 1, x = Math.sin(i * 2.7) * 9 + Math.sin(time * 3 + i) * 1; circle(c, x, y + 12 - t * 16, 1.1 + (i % 3) * 0.7); c.fillStyle = 'rgba(240,255,200,' + (0.85 - t * 0.5) + ')'; c.fill(); }
  c.fillStyle = 'rgba(10,40,20,0.25)'; tkEl(c, 5, y + 6, 12, 9); c.fill();
  c.restore();
  c.fillStyle = 'rgba(255,255,255,0.9)'; tkEl(c, -7.6, y - 7.4, 2.2, 5, 0.65); c.fill(); circle(c, -10.4, y - 0.6, 1.1); c.fill();
  // monture : griffes et collier
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5, y + 16); c.quadraticCurveTo(s * 15, y + 14, s * 15.6, y + 3); c.lineTo(s * 12.6, y + 5); c.quadraticCurveTo(s * 11, y + 11.5, s * 4, y + 12.6); c.closePath(); inked(c, tkLin(c, 0, y + 3, 0, y + 16, '#ffdc8a', '#b8741e'), 1.4); }
  roundRect(c, -6.6, y - 13.4, 13.2, 3.8, 1.6); inked(c, tkLin(c, -6, 0, 6, 0, '#ffe6a0', '#d99a3e', '#8a5418'), 1.4);
  roundRect(c, -4.4, y - 25, 8.8, 5.4, 1.8); inked(c, level >= 3 ? tkOr : '#b5814c', 1.5);
  toonEyes(c, 1, 0, y + 1.6, 5, 3.8, angle, ph, time);
  c.beginPath(); c.moveTo(-4, y + 7.4); c.quadraticCurveTo(0, y + 11.6, 4, y + 7.4); c.closePath(); inked(c, '#1c3a18', 1.2); fang(c, -1.8, y + 7.9, 1.7, 2.3, 0.7); fang(c, 1.8, y + 7.9, 1.7, 2.3, 0.7);
  if (level >= 3) { tkBoule(c, -15, y - 10, 3.4, '#b85aff', 1.2); c.strokeStyle = trim; c.lineWidth = 1.4; tkEl(c, 0, y, r + 4, 5, -0.35); c.stroke(); }
  if (level >= 4) crown(c, 1, y - 24.4, 4.4);
  tkVise(c, 0, y + 3, angle, () => { if (fk > 0) { glow(c, 18, 0, 14, '#a6ff5a', fk); for (let i = 0; i < 4; i++) { circle(c, 16 + i * 4 + (1 - fk) * 6, Math.sin(i * 2) * 4, 2.6 * fk + 0.6); inked(c, '#b6ff6a', 0.8); } } });
});

/* ---------- Lance-flammes : tête de dragon-chaudière ---------- */
tete('flamme', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, y = -13, fl = Math.cos(angle) >= 0 ? 1 : -1;
  for (const s of [-1, 1]) { roundRect(c, s * 13 - 4.5, y - 7, 9, 20, 4); inked(c, tkLin(c, s * 13 - 4, 0, s * 13 + 4, 0, '#ff8a6a', '#c8322a', '#6a1420'), 1.7); roundRect(c, s * 13 - 4.5, y - 1, 9, 3, 1); inked(c, level >= 2 ? trim : '#d8d0c8', 1); roundRect(c, s * 13 - 2, y - 10, 4, 4, 1); inked(c, '#8a8094', 1.1); }
  const gueule = () => tkVise(c, 0, y + 2, angle, () => {
    const k = -fk * 3, L = 19 + level;
    if (fk > 0 || !FX.reduced) { const q = fk > 0 ? 24 + level * 5 : 6 + Math.sin(time * 15 + ph) * 1.6; c.save(); c.globalCompositeOperation = 'lighter'; for (const [w, l, cc] of [[1, 1, 'rgba(255,80,20,0.75)'], [0.65, 0.75, 'rgba(255,170,40,0.85)'], [0.32, 0.5, 'rgba(255,250,200,0.95)']]) { c.beginPath(); c.moveTo(L, -3 * w); c.quadraticCurveTo(L + q * l * 0.6, -q * 0.32 * w, L + q * l, Math.sin(time * 20) * 1.5); c.quadraticCurveTo(L + q * l * 0.6, q * 0.32 * w, L, 3 * w); c.closePath(); c.fillStyle = cc; c.fill(); } c.restore(); glow(c, L + 3, 0, 9 + fk * 14, '#ff8a2a', 0.8); }
    bzBody(c, () => { c.beginPath(); c.moveTo(k + 3, -8); c.quadraticCurveTo(k + 12, -8, k + L, -5); c.quadraticCurveTo(k + L + 3, -2, k + L, 0); c.lineTo(k + 5, 1.5); c.closePath(); }, shade(col, 0.05), k + 10, -4, 11, 1.7);           // mufle
    bzBody(c, () => { c.beginPath(); c.moveTo(k + 4, 2.5); c.lineTo(k + L - 1, 2 + fk * 3); c.quadraticCurveTo(k + L, 6 + fk * 3, k + 6, 8); c.closePath(); }, shade(col, -0.18), k + 10, 5, 9, 1.6);                              // mâchoire
    for (let i = 0; i < 3; i++) { fang(c, k + L - 2.4 - i * 4, -0.6, 2.3, 3, 0.8); }
    tkEl(c, k + L - 3, -4, 1.2, 0.8); c.fillStyle = INK; c.fill();
    if (level >= 3) tkBague(c, k + 8, 2.4, 16, tkOr);
  });
  if (tkHaut(p)) gueule();
  // crête et cornes
  for (let i = -1; i <= 1; i++) tkFlamme(c, i * 5.5, y - 9, 9 + level * 1.4 + (i ? 0 : 5) + fk * 5, time, ph + i, '#ff5a1a', '#ffb62e', '#fff2b0');
  bzBody(c, () => { c.beginPath(); c.moveTo(-12, y + 9); c.bezierCurveTo(-16, y - 6, -9, y - 14, 0, y - 14); c.bezierCurveTo(9, y - 14, 16, y - 6, 12, y + 9); c.quadraticCurveTo(0, y + 15, -12, y + 9); c.closePath(); }, col, 0, y, 15, 2, { lo: -0.45 });
  c.fillStyle = shade(col, -0.3); for (const [x, q] of [[-7, 8], [0, 10], [7, 8], [-3.5, 4.8], [3.5, 4.8]]) { c.beginPath(); c.arc(x, y + q, 2.6, 0, Math.PI); c.fill(); }
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 8, y - 11); c.bezierCurveTo(s * 13, y - 19, s * 20, y - 15, s * (19 + level), y - 23 - level); c.bezierCurveTo(s * 24, y - 12, s * 16, y - 6, s * 12, y - 6); c.closePath(); inked(c, tkLin(c, 0, y - 24, 0, y - 6, '#fff6dc', level >= 4 ? tkOr : '#e8c89a', '#8a5a3a'), 1.6); }
  toonEyes(c, 1, fl * 0.6, y - 4, 5.2, 3.7, angle, ph, time, 'angry');
  if (level >= 4) crown(c, 1, y - 13, 3.6);
  if (!tkHaut(p)) gueule();
});

/* ---------- Totem : trois masques sculptés, ailes et yeux de braise ---------- */
tete('totem', (c, p) => {
  const { level, time, ph, trim, angle } = p, n = Math.min(3, 1 + Math.ceil(level / 2)), H = 13.5, pulse = 0.6 + 0.4 * Math.sin(time * 3 + ph);
  const cs = [['#b9723c', '#e8443a', '#ffd23f'], ['#c78a4c', '#3fa7ff', '#ffffff'], ['#a8622f', '#4fc45a', '#ffd23f']];
  const topY = 4 - n * H;
  for (let k = 0; k < 2 + level; k++) { const a = -1.57 + (k - (1 + level) / 2) * 0.38; c.save(); c.translate(0, topY + 2); c.rotate(a + 1.57 + Math.sin(time * 2 + k) * 0.03); c.beginPath(); c.moveTo(-1.6, 0); c.bezierCurveTo(-5, -8, -3, -15, 0, -18 - level); c.bezierCurveTo(3, -15, 5, -8, 1.6, 0); c.closePath(); const fc = ['#e8443a', '#ffd23f', '#3fa7ff', '#4fc45a', '#ff8a3a', '#b06aff'][k % 6]; inked(c, tkLin(c, 0, -18, 0, 0, shade(fc, 0.35), fc, shade(fc, -0.3)), 1.3); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, -2); c.lineTo(0, -15); c.stroke(); c.restore(); }
  for (let i = 0; i < n; i++) {
    const y = 4 - i * H, [w, a, b] = cs[i], hw = 12.5 - i * 0.8, my = y - H / 2;
    if (i === n - 1 && level >= 2) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * hw, my - 4); c.quadraticCurveTo(s * 25, my - 13, s * 28, my - 5 + Math.sin(time * 2.6 + ph) * 2); c.lineTo(s * 22, my - 2); c.lineTo(s * 23, my + 2); c.lineTo(s * 17, my + 1.6); c.lineTo(s * hw, my + 5); c.closePath(); inked(c, tkLin(c, 0, my - 12, 0, my + 5, shade(a, 0.3), a, shade(a, -0.35)), 1.6); c.strokeStyle = b; c.lineWidth = 1.1; c.beginPath(); c.moveTo(s * (hw + 1), my); c.quadraticCurveTo(s * 20, my - 6, s * 24, my - 5); c.stroke(); }
    bzBody(c, () => { c.beginPath(); c.moveTo(-hw, y); c.quadraticCurveTo(-hw - 1.6, my, -hw, y - H); c.lineTo(hw, y - H); c.quadraticCurveTo(hw + 1.6, my, hw, y); c.quadraticCurveTo(0, y + 3, -hw, y); c.closePath(); }, w, 0, my, hw * 1.05, 1.9, { lo: -0.42 });
    c.strokeStyle = 'rgba(70,34,14,0.45)'; c.lineWidth = 0.8; c.beginPath(); for (const x of [-9, -5.5, 5.8, 9.4]) { c.moveTo(x, y - H + 2); c.quadraticCurveTo(x + 0.9, my, x - 0.3, y - 1); } c.stroke();
    c.fillStyle = a; c.fillRect(-hw + 1, y - H + 1.3, hw * 2 - 2, 2.1); c.fillStyle = b; for (let q = -3; q <= 3; q++) { tkPath(c, [[q * 3.2 - 1.2, y - H + 1.3], [q * 3.2 + 1.2, y - H + 1.3], [q * 3.2, y - H + 3.3]]); c.fill(); }
    if (i === n - 1) toonEyes(c, 1, 0, my - 0.2, 5, 3.5, angle, ph, time);
    else for (const s of [-1, 1]) { tkPath(c, [[s * 1.8, my - 1], [s * 8.4, my - 3.4], [s * 7.4, my + 1.6], [s * 2.6, my + 1.6]]); inked(c, '#2a1020', 1.1); glow(c, s * 5, my - 0.4, 6, '#ffb52e', pulse); circle(c, s * 5, my - 0.4, 1.1); c.fillStyle = '#fff2a8'; c.fill(); }
    tkPath(c, [[-1.7, my + 3], [0, my - 0.6], [1.7, my + 3]]); inked(c, shade(w, -0.25), 1);
    roundRect(c, -5.6, my + 3.2, 11.2, 3.2, 1.3); inked(c, '#3a1420', 1.1); c.fillStyle = '#fff6e0'; for (let q = -2; q <= 2; q++) c.fillRect(q * 2.1 - 0.8, my + 3.6, 1.5, q % 2 ? 1.3 : 2.4);
  }
  if (level >= 3) { tkEl(c, 0, 1.5, 16, 5); c.strokeStyle = INK; c.lineWidth = 3.8; c.stroke(); c.strokeStyle = trim; c.lineWidth = 2; c.stroke(); }
});

/* ---------- Séisme : golem de roche et masse qui s'abat ---------- */
tete('seisme', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, y = -14, R = 13.5, hz = fk > 0 ? 1 : 0, lift = (1 - hz) * (0.75 + 0.25 * Math.sin(time * 1.6 + ph));
  const roc = (x, yy, r, s, cc) => { const pts = []; for (let i = 0; i < 9; i++) { const a = i * 0.698 + s, q = r * (0.86 + 0.2 * socRnd(i * 3 + s * 10)); pts.push([x + Math.cos(a) * q, yy + Math.sin(a) * q]); } bzBody(c, () => tkPath(c, pts), cc || col, x, yy, r, 1.8, { lo: -0.45 }); };
  for (const s of [-1, 1]) roc(s * 9, 1, 6.4, 1 + s, shade(col, -0.2));                                 // pieds
  // masse
  c.save(); c.translate(13, y + 3); c.rotate(-1.05 * lift + 0.55 + 0.6 * hz);
  roundRect(c, -2, -26, 4, 30, 1.6); inked(c, tkLin(c, -2, 0, 2, 0, '#d89a5a', '#7a4a26'), 1.5);
  const M = 6.5 + level * 0.9; roundRect(c, -M - 3, -33 - level * 0.5, M * 2 + 6, 11 + level, 2.6); inked(c, tkLin(c, 0, -34, 0, -20, '#c6cbe0', '#7a80a0', '#3c4060'), 1.9);
  for (const s of [-1, 1]) { roundRect(c, s * (M + 0.6) - 2, -34.5 - level * 0.5, 4, 14 + level, 1.4); inked(c, level >= 3 ? tkOr : '#565c7c', 1.4); }
  if (level >= 2) tkGemme(c, 0, -27, 3, level >= 4 ? trim : '#ff7a3a');
  c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(-M + 1, -32, M, 1.6); c.restore();
  roc(-15, y + 4 + Math.sin(time * 2 + ph), 6.4, 2.2); roc(-19, y + 11 + Math.sin(time * 2 + ph), 5.2, 0.7, shade(col, 0.08));   // bras gauche
  roc(0, y, R, 0.3);
  c.save(); c.globalAlpha *= 0.75 + 0.25 * Math.sin(time * 3 + ph) + fk; c.strokeStyle = '#ffa23a'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-9, y - 7); c.lineTo(-5.4, y - 9); c.lineTo(-4.4, y - 12); c.moveTo(8, y + 7); c.lineTo(5.4, y + 9); c.moveTo(-10, y + 5); c.lineTo(-7, y + 7.6); c.lineTo(-7.8, y + 10); c.stroke(); c.restore(); glow(c, 0, y + 4, 14, '#ff8a2a', 0.18 + fk * 0.8);
  c.fillStyle = '#7cbc48'; c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-10, y - 8); c.quadraticCurveTo(-6, y - 16, 2, y - 14.6); c.quadraticCurveTo(9, y - 14, 10.6, y - 7.6); c.quadraticCurveTo(7, y - 10, 4.4, y - 7.8); c.quadraticCurveTo(1, y - 11, -2, y - 8.4); c.quadraticCurveTo(-6, y - 10, -10, y - 8); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = '#3f8a2e'; c.beginPath(); c.moveTo(1, y - 14); c.quadraticCurveTo(1, y - 18, 3.4, y - 20); c.stroke(); tkEl(c, 4.6, y - 21, 2.8, 1.7, -0.4); inked(c, '#a4dc5a', 1);
  toonEyes(c, 1, 0, y - 1, 5, 3.6, angle, ph, time, 'angry');
  roundRect(c, -5, y + 4.6, 10, 3.6, 1.2); inked(c, '#3a2a2a', 1.2); c.fillStyle = '#f2e8d8'; for (let i = -1; i <= 1; i++) c.fillRect(i * 3 - 1.1, y + 5.2, 2.1, 1.6);
  circle(c, 13, y + 4, 4.6); inked(c, volume(c, 13, y + 4, 5, col), 1.6);
  if (level >= 4) crown(c, 1, y - 13, 4.6);
  if (fk > 0) for (let i = 0; i < 7; i++) { const a = i * 0.9, q = 18 + (1 - fk) * 14; c.fillStyle = 'rgba(220,196,160,' + fk * 0.8 + ')'; circle(c, Math.cos(a) * q, 3 + Math.sin(a) * q * 0.45, 4 + (1 - fk) * 3); c.fill(); }
});

/* ---------- Laser : œil de haute technologie, anneaux de focalisation ---------- */
tete('laser', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, y = -17, R = 12.5, cx = Math.cos(angle), cy = Math.sin(angle);
  const bras = (dev) => { for (let i = 0; i < 1 + level; i++) { const a = time * 1.5 + i * 6.283 / (1 + level); if ((Math.sin(a) > 0) !== dev) continue; const x = Math.cos(a) * 21, z = y + 2 + Math.sin(a) * 6.5; glow(c, x, z, 7, col, 0.7); roundRect(c, x - 2, z - 4, 4, 8, 1.8); inked(c, tkLin(c, x - 2, 0, x + 2, 0, '#ffffff', '#a8b8d4', '#5a6a8c'), 1.1); c.fillStyle = shade(col, 0.4); c.fillRect(x - 0.7, z - 2, 1.4, 4); } };
  // pied magnétique
  tkPath(c, [[-8, 3], [-4, -4], [4, -4], [8, 3]]); inked(c, tkLin(c, -8, 0, 8, 0, '#ffffff', '#93a4c4', '#46547a'), 1.7); glow(c, 0, -5, 9, col, 0.8); tkEl(c, 0, -4.4, 4.6, 1.6); c.fillStyle = '#eaffff'; c.fill();
  bras(false);
  if (level >= 2) for (const s of [-1, 1]) { tkPath(c, [[s * 9, y - 8], [s * (17 + level), y - 14 - level], [s * (16 + level * 0.6), y - 5], [s * 12, y + 1]]); inked(c, tkLin(c, 0, y - 16, 0, y, '#ffffff', '#8fa2c6'), 1.5); c.strokeStyle = trim; c.lineWidth = 1.4; c.beginPath(); c.moveTo(s * 11.5, y - 6); c.lineTo(s * (15.4 + level * 0.8), y - 11 - level * 0.6); c.stroke(); }
  bzBody(c, () => circle(c, 0, y, R), '#dfe8f6', 0, y, R, 2, { hi: 0.8, lo: -0.45 });
  c.strokeStyle = 'rgba(60,80,120,0.6)'; c.lineWidth = 0.9; c.beginPath(); c.arc(0, y, R * 0.86, 2.4, 3.9); c.moveTo(-R, y + 4); c.quadraticCurveTo(0, y + 10, R, y + 4); c.stroke();
  // optique
  const ex = cx * 4, ey = y + cy * 3.2; circle(c, ex, ey, 8.4); inked(c, tkLin(c, ex - 8, ey - 8, ex + 8, ey + 8, '#5a6a92', '#2a3358', '#131a38'), 1.6);
  c.save(); c.translate(ex, ey); c.rotate(time * 1.2 + fk * 2); c.strokeStyle = shade(col, 0.2); c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, 6.8, i * 2.094, i * 2.094 + 1.2); c.stroke(); } c.restore();
  glow(c, ex, ey, 14 + fk * 10, col, 0.85); circle(c, ex, ey, 5); const g = c.createRadialGradient(ex - 1, ey - 1, 0.3, ex, ey, 5); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, shade(col, 0.3)); g.addColorStop(1, shade(col, -0.45)); c.fillStyle = g; c.fill();
  c.fillStyle = '#0a1a3c'; circle(c, ex + cx * 1.2, ey + cy, 2.1); c.fill(); c.fillStyle = '#fff'; circle(c, ex - 2, ey - 2.2, 1.4); c.fill();
  const bl = (time * 0.4 + ph) % 1; if (bl < 0.05) { c.save(); circle(c, ex, ey, 8); c.clip(); c.fillStyle = '#b8c6de'; c.fillRect(ex - 9, ey - 9, 18, 9); c.restore(); }
  if (level >= 3) { roundRect(c, -7, y - R - 3, 14, 5, 2); inked(c, tkOr, 1.4); }
  if (level >= 4) crown(c, 1, y - R - 1.6, 4.2);
  if (fk > 0) tkVise(c, ex, ey, angle, () => tkFeu(c, 6, 6, fk, col, time));
  bras(true);
});

/* ---------- Éventail : kunoichi masquée devant son grand éventail de lames ---------- */
function tkShuriken(c, x, y, r, rot, col) { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * 1.571; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.quadraticCurveTo(Math.cos(a + 0.5) * r * 0.45, Math.sin(a + 0.5) * r * 0.45, Math.cos(a + 0.785) * r * 0.36, Math.sin(a + 0.785) * r * 0.36); } c.closePath(); inked(c, tkLin(c, -r, -r, r, r, '#ffffff', col, shade(col, -0.45)), 1.2); circle(c, 0, 0, r * 0.2); c.fillStyle = INK; c.fill(); c.restore(); }
tete('eventail', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, y = -11, n = 5 + level, op = 1.15 + level * 0.09 + fk * 0.12 + Math.sin(time * 1.6 + ph) * 0.04, FR = 27 + level * 1.5;
  c.save(); c.translate(0, y + 5);                  // éventail déployé
  for (let i = 0; i < n; i++) { const a1 = -1.571 - op + i * 2 * op / n, a2 = a1 + 2 * op / n; c.beginPath(); c.moveTo(Math.cos(a1) * 8, Math.sin(a1) * 8); c.lineTo(Math.cos(a1) * FR, Math.sin(a1) * FR); c.lineTo(Math.cos((a1 + a2) / 2) * (FR + 2.4), Math.sin((a1 + a2) / 2) * (FR + 2.4)); c.lineTo(Math.cos(a2) * FR, Math.sin(a2) * FR); c.lineTo(Math.cos(a2) * 8, Math.sin(a2) * 8); c.closePath(); const cc = i % 2 ? '#7a3fb8' : '#a566e0'; inked(c, shade(cc, 0.18 - Math.abs(i - n * 0.35) * 0.09), 1.4); }
  c.lineWidth = 2.2; c.strokeStyle = trim; c.beginPath(); c.arc(0, 0, FR * 0.86, -1.571 - op, -1.571 + op); c.stroke(); c.lineWidth = 1; c.strokeStyle = '#ffe6ff'; c.beginPath(); c.arc(0, 0, FR * 0.6, -1.571 - op, -1.571 + op); c.stroke();
  for (let i = 0; i <= n; i++) { const a = -1.571 - op + i * 2 * op / n; tkPath(c, [[Math.cos(a - 0.05) * FR * 0.94, Math.sin(a - 0.05) * FR * 0.94], [Math.cos(a) * (FR + 5), Math.sin(a) * (FR + 5)], [Math.cos(a + 0.05) * FR * 0.94, Math.sin(a + 0.05) * FR * 0.94]]); inked(c, level >= 3 ? '#ffe08a' : '#eef2ff', 1.1); }
  c.restore();
  // corps, écharpe, tête
  bzBody(c, () => { c.beginPath(); c.moveTo(-10, 4); c.quadraticCurveTo(-12, y + 4, 0, y + 2); c.quadraticCurveTo(12, y + 4, 10, 4); c.quadraticCurveTo(0, 7.5, -10, 4); c.closePath(); }, '#3d2a66', 0, y + 9, 11, 1.8);
  roundRect(c, -10, 0, 20, 3.4, 1.4); inked(c, trim || '#ff5a8a', 1.2);
  const w = Math.sin(time * 5 + ph) * 2; c.beginPath(); c.moveTo(8, y + 1); c.quadraticCurveTo(17, y - 1 + w, 24, y + 4 - w); c.lineTo(21, y + 7 - w); c.quadraticCurveTo(15, y + 4 + w, 7, y + 6); c.closePath(); inked(c, '#ff4f8a', 1.4);
  tkBoule(c, 0, y - 4, 11.5, '#4c3480', 2);
  c.beginPath(); c.moveTo(-10, y - 6.4); c.quadraticCurveTo(0, y - 9.6, 10, y - 6.4); c.quadraticCurveTo(10.6, y - 1, 8.6, y + 1); c.quadraticCurveTo(0, y - 1.4, -8.6, y + 1); c.quadraticCurveTo(-10.6, y - 1, -10, y - 6.4); c.closePath(); inked(c, '#ffd9bd', 1.4);
  toonEyes(c, 1, 0, y - 4, 4.6, 3.2, angle, ph, time, 'angry');
  roundRect(c, -11.4, y - 11, 22.8, 4.2, 1.6); inked(c, tkLin(c, -11, 0, 11, 0, '#f4f7ff', '#aab8d8', '#6a7698'), 1.3); tkGemme(c, 0, y - 9, 2.4, '#ff4f8a');
  if (level >= 4) crown(c, 1, y - 12.6, 4.2);
  const N = 2 + level; for (let i = 0; i < N; i++) { const a = time * 2.4 + i * 6.283 / N, q = 21 + fk * 5; tkShuriken(c, Math.cos(a) * q, -5 + Math.sin(a) * 8, 5, time * 9 + i, '#c4cdea'); }
});

/* ---------- Gravité : trou noir domestiqué, disque d'accrétion ---------- */
tete('gravite', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, y = -17, R = 10 + level * 0.6;
  const disque = (dev) => {
    c.save(); c.translate(0, y); c.rotate(-0.28);
    for (let k = 0; k < 4; k++) { const q = R * (1.45 + k * 0.28) * (1 - fk * 0.18); c.beginPath(); c.ellipse(0, 0, q, q * 0.32, 0, dev ? 0.02 : Math.PI + 0.02, dev ? Math.PI - 0.02 : 6.263); c.lineWidth = R * 0.27; c.strokeStyle = ['#fff2ff', '#ff9af0', '#b05aff', '#5a3ad8'][k]; c.globalAlpha = [1, 0.92, 0.85, 0.65][k]; c.stroke(); }
    c.globalAlpha = 1; for (let i = 0; i < 9; i++) { const a = time * (2.4 + (i % 3) * 0.7) + i * 0.7; if ((Math.sin(a) > 0) !== dev) continue; const q = R * (1.5 + (i % 4) * 0.24); circle(c, Math.cos(a) * q, Math.sin(a) * q * 0.32, 0.8 + (i % 2) * 0.5); c.fillStyle = '#ffffff'; c.fill(); }
    c.restore();
  };
  // pinces de confinement
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 6, 4); c.quadraticCurveTo(s * 23, 1, s * 21, y - 5); c.lineTo(s * 16.5, y - 11); c.quadraticCurveTo(s * 18, -4, s * 5, -1.4); c.closePath(); inked(c, tkLin(c, 0, y - 10, 0, 4, '#8a78d8', '#4a3a92', '#241a52'), 1.7); glow(c, s * 17.4, y - 8, 7, '#d08aff', 0.8); circle(c, s * 17.4, y - 8, 1.7); inked(c, '#f4e0ff', 0.9); if (level >= 2) { c.strokeStyle = trim; c.lineWidth = 1.6; c.beginPath(); c.moveTo(s * 13, 0.6); c.quadraticCurveTo(s * 19, -3, s * 18.8, y - 1); c.stroke(); } }
  glow(c, 0, y, R * 3 + fk * 10, '#a04aff', 0.75); disque(false);
  circle(c, 0, y, R); const g = c.createRadialGradient(0, y, R * 0.2, 0, y, R); g.addColorStop(0, '#05020f'); g.addColorStop(0.72, '#120828'); g.addColorStop(0.9, '#5a24b0'); g.addColorStop(1, '#f0b8ff'); inked(c, g, 1.7);
  c.save(); circle(c, 0, y, R - 1); c.clip(); c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(190,120,255,' + (0.5 - i * 0.12) + ')'; c.beginPath(); for (let k = 0; k < 14; k++) { const a = k * 0.42 - time * 3 + i * 2.09, q = R * (1 - k / 14); c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke(); } c.restore();
  toonEyes(c, 1, 0, y - 0.6, R * 0.4, R * 0.31, angle, ph, time);
  disque(true);
  for (let i = 0; i < level + 1; i++) { const a = time * 1.1 + i * 6.283 / (level + 1), x = Math.cos(a) * 24, z = y - 4 + Math.sin(a) * 11 + Math.sin(time * 2 + i) * 2; polygon(c, x, z, 2.6 + (i % 2), 5, time + i); inked(c, volume(c, x, z, 3, '#7a6aa8'), 1.1); }
  if (level >= 4) crown(c, 1, y - R - 2, 4.2);
});

/* ---------- Mine d'or : wagonnet plein de pépites, taupe-mineur ---------- */
tete('mine', (c, p) => {
  const { level, time, fk, ph, trim, angle } = p, y = -9, hop = fk * 5 + Math.abs(Math.sin(time * 2 + ph)) * 1;
  const pep = (x, yy, r, s) => { polygon(c, x, yy, r, 6, s); inked(c, tkLin(c, x - r, yy - r, x + r, yy + r, '#fff6b8', '#ffc52e', '#c47a10'), 1.2); c.fillStyle = 'rgba(255,255,255,0.9)'; tkPath(c, [[x - r * 0.6, yy - r * 0.1], [x - r * 0.1, yy - r * 0.6], [x, yy - r * 0.1]]); c.fill(); };
  // taupe : tête, casque-lampe
  c.save(); c.translate(-1, y - 13 - hop);
  tkBoule(c, 0, 0, 11, '#8a6248', 2); bzBody(c, () => tkEl(c, 0, 4.4, 6.6, 4.6), '#f0c8a0', 0, 4, 6, 1.3); tkEl(c, 0, 1.6, 2.6, 1.9); inked(c, '#ff7a9a', 1.2); c.fillStyle = '#fff'; circle(c, -0.8, 1, 0.6); c.fill();
  c.fillStyle = '#fff'; roundRect(c, -1.8, 6, 3.6, 3, 0.7); inked(c, '#ffffff', 0.9);
  toonEyes(c, 1, 0, -2, 4.8, 3.2, angle, ph, time);
  bzBody(c, () => { c.beginPath(); c.moveTo(-11.6, -4.6); c.bezierCurveTo(-11, -17, 11, -17, 11.6, -4.6); c.quadraticCurveTo(0, -7.6, -11.6, -4.6); c.closePath(); }, level >= 3 ? '#ffb82e' : '#ffd23f', 0, -8, 11, 1.8);
  roundRect(c, -13, -6.6, 26, 3, 1.4); inked(c, '#d8921e', 1.2); glow(c, 0, -11, 13, '#fff0a0', 0.8 + 0.2 * Math.sin(time * 5)); circle(c, 0, -11, 3.3); inked(c, '#fffbe0', 1.4);
  if (level >= 4) crown(c, 1, -14.6, 4); c.restore();
  // pioche
  if (level >= 2) { c.save(); c.translate(17, y - 4); c.rotate(0.35 + Math.sin(time * 2.4 + ph) * 0.12); roundRect(c, -1.5, -20, 3, 26, 1.2); inked(c, '#a8703c', 1.3); c.beginPath(); c.moveTo(-11, -14); c.quadraticCurveTo(0, -25, 11, -14); c.quadraticCurveTo(0, -19.4, -11, -14); c.closePath(); inked(c, tkLin(c, -10, 0, 10, 0, '#ffffff', '#9aa8c8', '#56617f'), 1.5); c.restore(); }
  // tas d'or + wagonnet
  const gold = [[-11, 0, 4.2], [10, 0.5, 4.4], [-5, -2.4, 4.6], [4.6, -2, 4.4], [0, 1, 4.6], [-14, 3, 3.4], [14, 3, 3.6]]; for (let i = 0; i < 3 + level; i++) pep(gold[i][0], y - 0.5 + gold[i][1], gold[i][2], i);
  bzBody(c, () => tkPath(c, [[-17.5, y + 2], [17.5, y + 2], [13, y + 13], [-13, y + 13]]), '#6a7492', 0, y + 7, 17, 1.9, { lo: -0.45 });
  roundRect(c, -19, y, 38, 4, 1.8); inked(c, tkLin(c, -19, 0, 19, 0, '#e8eefc', level >= 2 ? trim : '#9aa6c4', '#4a5474'), 1.5); for (const x of [-12, -4, 4, 12]) tkRivet(c, x, y + 7, 1);
  for (const s of [-1, 1]) { circle(c, s * 8.5, y + 13.5, 4); inked(c, '#4a4460', 1.5); circle(c, s * 8.5, y + 13.5, 1.7); inked(c, tkOr, 0.9); }
  const sc = (time * 0.8 + ph) % 1; flare(c, -7 + Math.floor(time * 0.8 + ph) % 3 * 7, y - 4, 7 * Math.sin(sc * Math.PI), '#fff2a0', 0.3, 4);
});

/* ---------- Filet : trappeur-grenouille au tromblon à filet ---------- */
tete('filet', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, y = -11, L = 17 + level;
  const tromblon = () => tkVise(c, 0, y + 4, angle, () => {
    const k = -fk * 4; tkTube(c, k + 2, k + 12, 7, 8, '#a8703c', 1.5); tkBague(c, k + 10, 2.6, 10, trim);
    c.beginPath(); c.moveTo(k + 11, -4.6); c.quadraticCurveTo(k + L, -5.4, k + L + 5, -11); c.lineTo(k + L + 5, 11); c.quadraticCurveTo(k + L, 5.4, k + 11, 4.6); c.closePath(); inked(c, tkAcier(c, 20, level >= 3 ? tkOr : '#d99a4a'), 1.7);
    tkEl(c, k + L + 5, 0, 3.4, 11); inked(c, '#3a2230', 1.5);
    if (fk < 0.3) { c.save(); tkEl(c, k + L + 5.4, 0, 3, 10); c.clip(); c.strokeStyle = '#fff4d0'; c.lineWidth = 0.9; c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(k + L, i * 4 - 6); c.lineTo(k + L + 10, i * 4 + 6); c.moveTo(k + L, i * 4 + 6); c.lineTo(k + L + 10, i * 4 - 6); } c.stroke(); c.restore(); }
    tkFeu(c, k + L + 7, 7, fk, '#d8ff8a', time);
  });
  // sac à dos et rouleau de corde
  roundRect(c, -15, y - 5, 30, 17, 6); inked(c, tkLin(c, 0, y - 5, 0, y + 12, '#c08a50', '#6e4524'), 1.7);
  if (level >= 2) for (const s of [-1, 1]) { circle(c, s * 17, y + 5, 5.4); inked(c, '#e0bc84', 1.5); c.strokeStyle = '#9a6a34'; c.lineWidth = 1; circle(c, s * 17, y + 5, 3.4); c.stroke(); circle(c, s * 17, y + 5, 1.4); c.stroke(); }
  if (tkHaut(p)) tromblon();
  bzBody(c, () => { c.beginPath(); c.moveTo(-13, y + 6); c.bezierCurveTo(-16, y - 6, -10, y - 11, 0, y - 11); c.bezierCurveTo(10, y - 11, 16, y - 6, 13, y + 6); c.quadraticCurveTo(0, y + 16, -13, y + 6); c.closePath(); }, '#6fbf52', 0, y, 15, 2, { lo: -0.4 });
  bzBody(c, () => tkEl(c, 0, y + 6.6, 8.6, 5.4), '#e8f0b0', 0, y + 6, 8, 0.8);
  for (const s of [-1, 1]) tkBoule(c, s * 7, y - 10, 5.6, '#6fbf52', 1.7); toonEyes(c, 1, 0, y - 10, 7, 4, angle, ph, time);
  c.strokeStyle = INK; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, y + 0.4); c.quadraticCurveTo(0, y + 5, 8, y + 0.4); c.stroke();
  c.fillStyle = 'rgba(255,120,130,0.5)'; tkEl(c, -10, y - 1, 2.2, 1.3); c.fill(); tkEl(c, 10, y - 1, 2.2, 1.3); c.fill();
  // chapeau de brousse
  tkEl(c, 0, y - 15, 14.5, 3.6); inked(c, tkLin(c, -14, 0, 14, 0, '#f0d090', '#b88a48', '#7a5628'), 1.6); bzBody(c, () => { c.beginPath(); c.moveTo(-8, y - 15.6); c.quadraticCurveTo(-8, y - 26, 0, y - 24.6); c.quadraticCurveTo(8, y - 26, 8, y - 15.6); c.quadraticCurveTo(0, y - 13.6, -8, y - 15.6); c.closePath(); }, '#d8aa62', 0, y - 20, 9, 1.6); c.beginPath(); c.moveTo(-8, y - 18.4); c.quadraticCurveTo(0, y - 16, 8, y - 18.4); c.lineTo(8, y - 15.8); c.quadraticCurveTo(0, y - 13.8, -8, y - 15.8); c.closePath(); inked(c, level >= 2 ? trim : col, 1);
  if (level >= 4) crown(c, 1, y - 23, 3.8);
  if (!tkHaut(p)) tromblon();
});

/* ---------- Grêle : nuage d'orage givré, couronne de glace ---------- */
tete('grele', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, y = -20, S0 = 1 + level * 0.035;
  for (let i = 0; i < 6 + level; i++) { const t = (time * 1.1 + i * 0.29) % 1, x = -14 + ((i * 7.3) % 28), z = y + 8 + t * 20; c.globalAlpha = 1 - t * t; polygon(c, x, z, 1.8 + (i % 3) * 0.6, 6, i + time * 4); inked(c, '#f0fbff', 0.8); c.globalAlpha = 1; }
  tkEl(c, 0, 2, 12 + Math.sin(time * 3), 3.4); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.2; c.stroke();
  for (let i = 0; i < 2 + level; i++) { const a = (i - (1 + level) / 2) * 0.42; tkAiguille(c, Math.sin(a) * 13, y - 5, 2.8, 14 + (i % 2) * 4 + level, a, '#9fe4ff'); }
  const lobes = [[-13, 2, 7.6], [13, 2, 7.6], [-7.5, -5, 9], [7.5, -4.6, 8.6], [0, -7, 9], [0, 3, 10.5], [-6, 5, 7], [6.4, 5, 7]].map((q) => [q[0] * S0, y + q[1], q[2] * S0]);
  c.fillStyle = INK; for (const q of lobes) { circle(c, q[0], q[1], q[2] + 1.6); c.fill(); }
  for (const q of lobes) { c.fillStyle = volume(c, q[0], q[1], q[2], '#cfe2f8', 0.95, -0.24); circle(c, q[0], q[1], q[2]); c.fill(); }
  c.save(); c.beginPath(); for (const q of lobes) { c.moveTo(q[0] + q[2], q[1]); c.arc(q[0], q[1], q[2], 0, 6.283); } c.clip(); c.fillStyle = tkLin(c, 0, y - 4, 0, y + 12, 'rgba(90,120,190,0)', 'rgba(80,100,180,0.6)'); c.fillRect(-26, y - 4, 52, 18); c.restore();
  c.fillStyle = 'rgba(255,255,255,0.95)'; tkEl(c, -8, y - 9, 4, 2, -0.5); c.fill(); tkEl(c, 2, y - 12, 3, 1.4, -0.1); c.fill();
  toonEyes(c, 1, 0, y + 0.6, 5.4, 4, angle, ph, time, 'angry'); c.fillStyle = 'rgba(120,160,255,0.55)'; tkEl(c, -11.4, y + 5, 2.4, 1.3); c.fill(); tkEl(c, 11.4, y + 5, 2.4, 1.3); c.fill();
  c.beginPath(); if (fk > 0) tkEl(c, 0, y + 7.6, 2.6, 3.2); else { c.moveTo(-3, y + 8); c.quadraticCurveTo(0, y + 5, 3, y + 8); c.quadraticCurveTo(0, y + 7, -3, y + 8); c.closePath(); } inked(c, '#2a3a7a', 1.2);
  if (level >= 2) { tkEl(c, 0, y + 1, 24, 6.4, -0.1); c.save(); c.beginPath(); c.rect(-30, y + 2, 60, 20); c.clip(); tkEl(c, 0, y + 1, 24, 6.4, -0.1); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.strokeStyle = trim; c.lineWidth = 1.5; c.stroke(); c.restore(); }
  if (fk > 0) glow(c, 0, y, 34, '#c8f0ff', fk * 0.8);
}, { vole: true });

/* ---------- Geyser : volcan vivant, coulées de lave ---------- */
tete('geyser', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, T = -24 - level;
  glow(c, 0, T, 26 + fk * 16, '#ff6a1a', 0.75 + 0.2 * Math.sin(time * 5 + ph));
  for (let i = 0; i < 5 + level; i++) { const t = (time * (0.8 + (i % 3) * 0.16) + i * 0.23) % 1, a = (i - 2.5) * 0.4, h = 17 + fk * 12; c.globalAlpha = 1 - t; circle(c, Math.sin(a) * 20 * t, T - Math.sin(t * 2.6) * h, 2.6 - t * 1.6); inked(c, t < 0.4 ? '#fff0a0' : '#ff8a2a', 0.8); c.globalAlpha = 1; }
  tkFlamme(c, 0, T + 3, 12 + level * 1.6 + fk * 16, time, ph, '#ff5a1a', '#ffb62e', '#fff6c0');
  if (level >= 3) for (const s of [-1, 1]) { bzBody(c, () => tkPath(c, [[s * 9, 4], [s * 13, -10], [s * 17, -11], [s * 23, 4]]), '#5a404c', s * 16, -2, 9, 1.6); glow(c, s * 15, -11, 8, '#ff7a1a', 0.9); tkEl(c, s * 15, -10.6, 2.3, 1); c.fillStyle = '#ffe07a'; c.fill(); }
  bzBody(c, () => { c.beginPath(); c.moveTo(-20, 4); c.quadraticCurveTo(-13, -4, -9.5, T + 2); c.lineTo(-5, T + 4); c.lineTo(0, T + 1.6); c.lineTo(5, T + 4); c.lineTo(9.5, T + 2); c.quadraticCurveTo(13, -4, 20, 4); c.quadraticCurveTo(0, 12, -20, 4); c.closePath(); }, '#66485a', 0, -8, 20, 2, { lo: -0.5 });
  c.strokeStyle = 'rgba(30,12,30,0.6)'; c.lineWidth = 1; c.beginPath(); for (const [a, b, d, e] of [[-14, 0, -9, -8], [15, 1, 10, -6], [-4, 6, -3, 0], [9, 5, 7, 0]]) { c.moveTo(a, b); c.lineTo((a + d) / 2 + 1.4, (b + e) / 2); c.lineTo(d, e); } c.stroke();
  // coulées
  for (const [x, l, w] of [[-7, 15, 2.6], [6.6, 19, 3], [0, 6, 3.4], [-10.4, 25, 1.9], [11, 27, 1.9]].slice(0, 2 + Math.min(3, level))) { const e = Math.sin(time * 1.6 + x) * 1.2; c.beginPath(); c.moveTo(x - w * 0.7, T + 2); c.quadraticCurveTo(x * 1.12 - w, T + l * 0.6, x * 1.3 - w * 0.7, T + l + e); c.quadraticCurveTo(x * 1.3, T + l + w * 1.6 + e, x * 1.3 + w * 0.7, T + l + e); c.quadraticCurveTo(x * 1.12 + w, T + l * 0.6, x + w * 0.7, T + 2); c.closePath(); inked(c, tkLin(c, 0, T, 0, T + l, '#fff2a0', '#ff9a2a', '#f0401a'), 1.1); }
  tkEl(c, 0, T + 2, 9.4, 2.7); inked(c, tkLin(c, -9, 0, 9, 0, '#ffd24a', '#fff6c0', '#ff8a2a'), 1.5);
  toonEyes(c, 1, 0, -8.6, 5.2, 4, angle, ph, time, 'angry');
  c.beginPath(); c.moveTo(-5, -2); c.quadraticCurveTo(0, -3.4, 5, -2); c.quadraticCurveTo(3.6, 3 + fk * 2, 0, 3 + fk * 2); c.quadraticCurveTo(-3.6, 3 + fk * 2, -5, -2); c.closePath(); inked(c, '#ffb52e', 1.3); fang(c, -2.6, -2.2, 2, 2.6, 0.7); fang(c, 2.6, -2.2, 2, 2.6, 0.7);
  if (level >= 2) { c.beginPath(); c.moveTo(-18, 2.6); c.quadraticCurveTo(0, 10, 18, 2.6); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.strokeStyle = trim; c.lineWidth = 2; c.stroke(); }
});

/* ---------- Goudron : créature de poix dans son fût cerclé ---------- */
tete('goudron', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -14 - fk * 3, noir = '#38324e';
  const w = (k) => Math.sin(time * 2.4 + k + ph) * 0.9;
  bzBody(c, () => { c.beginPath(); c.moveTo(-14, -3); c.bezierCurveTo(-17, y - 2 + w(0), -11, y - 13 + w(1), 0, y - 13 + w(2)); c.bezierCurveTo(11, y - 13 + w(3), 17, y - 2 + w(4), 14, -3); c.closePath(); }, noir, 0, y, 16, 2.1, { hi: 0.7, lo: -0.4, ao: '40' });
  c.fillStyle = 'rgba(190,180,255,0.75)'; tkEl(c, -8, y - 6, 2, 5, 0.6); c.fill(); tkEl(c, -2, y - 10.4, 3, 1.1, -0.1); c.fill();
  c.fillStyle = 'rgba(150,120,255,0.4)'; tkEl(c, 9.6, y + 2, 1.6, 6, -0.25); c.fill();
  for (let i = 0; i < 2 + level; i++) { const t = (time * 0.7 + i * 0.31) % 1, x = Math.sin(i * 2.6 + 1) * 10; circle(c, x, y - 6 - (i % 2) * 5, 3 * Math.sin(t * Math.PI)); c.fillStyle = '#5a5278'; c.fill(); c.lineWidth = 1.1; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#fff'; circle(c, x - 0.8, y - 7 - (i % 2) * 5, 0.7 * Math.sin(t * Math.PI)); c.fill(); }
  // bras gluants
  c.lineCap = 'round'; for (const s of [-1, 1]) { const a = Math.sin(time * 2 + s + ph) * 3; for (const [lw, cc] of [[7, INK], [4.4, noir]]) { c.strokeStyle = cc; c.lineWidth = lw; c.beginPath(); c.moveTo(s * 12, -5); c.quadraticCurveTo(s * 21, -8 + a, s * 20, -16 + a - fk * 6); c.stroke(); } tkBoule(c, s * 20, -17 + a - fk * 6, 3.8, noir, 1.5); }
  toonEyes(c, 1, 0, y - 1, 5.2, 4.2, angle, ph, time);
  c.beginPath(); c.moveTo(-5, y + 5); c.quadraticCurveTo(0, y + 7, 5, y + 5); c.quadraticCurveTo(2.6, y + 10.6, 0, y + 10.6); c.quadraticCurveTo(-2.6, y + 10.6, -5, y + 5); c.closePath(); inked(c, '#120c20', 1.2); c.fillStyle = '#c87aff'; tkEl(c, 0, y + 9.6, 2.4, 1.2); c.fill();
  // fût
  bzBody(c, () => { c.beginPath(); c.moveTo(-17, -5); c.quadraticCurveTo(-18.4, 1, -14.6, 6.5); c.quadraticCurveTo(0, 12, 14.6, 6.5); c.quadraticCurveTo(18.4, 1, 17, -5); c.quadraticCurveTo(0, 2.4, -17, -5); c.closePath(); }, '#7d5a48', 0, 1, 18, 1.9, { lo: -0.45 });
  c.strokeStyle = 'rgba(40,18,14,0.6)'; c.lineWidth = 0.9; c.beginPath(); for (const x of [-12, -7, -2, 3, 8, 13]) { c.moveTo(x, -3 + 3.4 * (1 - Math.abs(x) / 16)); c.lineTo(x * 0.9, 7.4 + 1.6 * (1 - Math.abs(x) / 14)); } c.stroke();
  for (const [a, b] of [[-5, 17], [3, 16.6]]) { c.beginPath(); c.moveTo(-b, a); c.quadraticCurveTo(0, a + 7.2, b, a); c.strokeStyle = INK; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = level >= 2 ? trim : '#aab0c4'; c.lineWidth = 2.6; c.stroke(); }
  for (const [x, h] of [[-9, 9], [5, 12], [12, 7]]) { c.beginPath(); c.moveTo(x - 2.8, -3); c.lineTo(x - 1.6, -3 + h + w(x)); c.quadraticCurveTo(x, h + w(x), x + 1.6, -3 + h + w(x)); c.lineTo(x + 2.8, -3); c.closePath(); inked(c, noir, 1.1); c.fillStyle = 'rgba(200,190,255,0.8)'; c.fillRect(x - 1, -1, 0.9, h * 0.45); }
  if (level >= 3) tkGemme(c, 0, 5, 3, '#c87aff');
  if (level >= 4) crown(c, 1, y - 12, 4.4);
});

/* ---------- Prisme : cristal optique dans sa monture d'or ---------- */
tete('arcenciel', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -14, h = 22 + level, cs = ['#ff4d5e', '#ff9a2e', '#ffe64a', '#4fe07a', '#3fb8ff', '#a45aff'];
  if (!FX.reduced) { c.save(); c.translate(0, y); c.rotate(angle); c.globalCompositeOperation = 'lighter'; const L = 30 + fk * 16; cs.forEach((k, i) => { const a = (i - 2.5) * 0.085; c.save(); c.rotate(a); c.fillStyle = tkLin(c, 6, 0, L, 0, k + 'dd', k + '00'); c.beginPath(); c.moveTo(6, -1); c.lineTo(L, -2.4); c.lineTo(L, 2.4); c.lineTo(6, 1); c.closePath(); c.fill(); c.restore(); }); c.fillStyle = tkLin(c, -28, 0, -6, 0, 'rgba(255,255,255,0)', 'rgba(255,255,255,0.8)'); c.fillRect(-28, -1.6, 22, 3.2); c.restore(); }
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5, 4); c.quadraticCurveTo(s * 21, 3, s * 21, -8); c.quadraticCurveTo(s * 17, -3, s * 12, -3); c.closePath(); inked(c, tkLin(c, 0, -8, 0, 4, '#fff2b8', tkOr, '#a86a18'), 1.6); if (level >= 2) tkGemme(c, s * 20, -11, 2.8, s < 0 ? '#ff5a8a' : '#4ab4ff', time * s); }
  glow(c, 0, y, 26 + fk * 10, '#ffffff', 0.55);
  const A = [0, y - h * 0.78], B = [17, y + h * 0.52], D = [-17, y + h * 0.52], M = [-3, y + h * 0.3]; tkPath(c, [A, B, D]); inked(c, '#dff0ff', 2.2);
  const face = (q, g) => { tkPath(c, q); c.fillStyle = g; c.fill(); };
  face([A, D, M], tkLin(c, D[0], D[1], A[0], A[1], '#ffd0f0', '#ffffff')); const g = tkLin(c, -4, A[1], 14, B[1], ...cs.map((k) => shade(k, 0.5))); face([A, M, B], g); face([D, M, B], tkLin(c, D[0], 0, B[0], 0, '#a8c4ff', '#e4b8ff', '#8a9af0'));
  c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(A[0], A[1] + 2); c.lineTo(M[0], M[1]); c.lineTo(B[0] - 2, B[1] - 1); c.moveTo(M[0], M[1]); c.lineTo(D[0] + 2, D[1] - 1); c.stroke();
  tkPath(c, [A, B, D]); c.lineWidth = 2; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  toonEyes(c, 1, 0.4, y + 2.4, 4.7, 3.7, angle, ph, time); c.strokeStyle = INK; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.arc(0.4, y + 6.4, 2.6, 0.35, 2.8); c.stroke();
  if (level >= 3) { c.save(); c.beginPath(); c.rect(-30, y + 1, 60, 20); c.clip(); c.strokeStyle = INK; c.lineWidth = 3.6; tkEl(c, 0, y - 1, 24, 7, 0.25); c.stroke(); c.strokeStyle = trim; c.lineWidth = 1.8; tkEl(c, 0, y - 1, 24, 7, 0.25); c.stroke(); c.restore(); }
  if (level >= 4) crown(c, 1, A[1] + 5, 3.8);
  flare(c, -5, y - 6, 6 + 4 * Math.sin(time * 3 + ph), '#ffffff', time * 0.4, 4);
}, { vole: true });

/* ---------- Carillon : grande cloche d'or sous son portique ---------- */
tete('carillon', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, T = -36 - level, sw = Math.sin(time * 3 + ph) * 0.07 + fk * Math.sin(time * 40) * 0.12;
  for (const s of [-1, 1]) { roundRect(c, s * 18 - 2.6, T + 4, 5.2, 32 + level, 1.8); inked(c, tkLin(c, s * 18 - 3, 0, s * 18 + 3, 0, '#ffffff', '#e4d4b0', '#9a8458'), 1.6); roundRect(c, s * 18 - 4, 0.6, 8, 4, 1.4); inked(c, tkOr, 1.3); }
  c.beginPath(); c.moveTo(-23, T + 6); c.quadraticCurveTo(0, T - 9, 23, T + 6); c.lineTo(20, T + 9); c.quadraticCurveTo(0, T - 1, -20, T + 9); c.closePath(); inked(c, tkLin(c, 0, T - 4, 0, T + 9, '#fff6d0', level >= 3 ? tkOr : '#d8c090', '#8a6a34'), 1.8);
  if (level >= 2) for (const s of [-1, 1]) { const a = Math.sin(time * 4 + s) * 0.2; c.save(); c.translate(s * 13, T + 7); c.rotate(a); c.beginPath(); c.moveTo(-2.8, 7); c.quadraticCurveTo(-2, 1, 0, 1); c.quadraticCurveTo(2, 1, 2.8, 7); c.closePath(); inked(c, '#ffd86a', 1.1); circle(c, 0, 8, 1); c.fillStyle = INK; c.fill(); c.restore(); }
  c.save(); c.translate(0, T + 3); c.rotate(sw);
  circle(c, 0, 1.6, 2.6); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = tkOr; c.lineWidth = 1.5; c.stroke();
  c.save(); c.translate(0, 28); c.rotate(-sw * 3); roundRect(c, -1.2, -6, 2.4, 8, 1); inked(c, '#8a5a1e', 1); tkBoule(c, 0, 4, 3.6, '#c47a1e', 1.4); c.restore();
  bzBody(c, () => { c.beginPath(); c.moveTo(-15.5, 27); c.quadraticCurveTo(-10.6, 22, -10, 13); c.bezierCurveTo(-9, 3, -4, 3, 0, 3); c.bezierCurveTo(4, 3, 9, 3, 10, 13); c.quadraticCurveTo(10.6, 22, 15.5, 27); c.quadraticCurveTo(0, 32, -15.5, 27); c.closePath(); }, '#ffc53a', 0, 15, 16, 2.1, { hi: 0.7, lo: -0.5 });
  c.fillStyle = 'rgba(255,255,230,0.85)'; c.beginPath(); c.moveTo(-6.6, 8); c.quadraticCurveTo(-8.8, 14, -9.4, 21); c.lineTo(-7, 21.6); c.quadraticCurveTo(-6.4, 13, -4, 7); c.closePath(); c.fill();
  c.strokeStyle = '#a8661a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-9.6, 10); c.quadraticCurveTo(0, 13, 9.6, 10); c.moveTo(-13, 24.4); c.quadraticCurveTo(0, 28.6, 13, 24.4); c.stroke(); c.fillStyle = trim; for (let i = -2; i <= 2; i++) { star(c, i * 3.7, 8.6 - Math.abs(i) * 0.3, 1.3); c.fill(); }
  toonEyes(c, 1, 0, 15.6, 4.6, 3.5, angle, ph, time); tkEl(c, 0, 21.8, 2.2 + fk, 1.7 + fk * 2); inked(c, '#7a2a1a', 1.1); c.fillStyle = 'rgba(255,100,90,0.5)'; tkEl(c, -8, 19.6, 2, 1.2); c.fill(); tkEl(c, 8, 19.6, 2, 1.2); c.fill();
  c.restore();
  if (level >= 4) crown(c, 1, T + 1, 4.2);
  for (let i = 0; i < 2; i++) { const t = (time * 0.7 + i * 0.5) % 1; c.globalAlpha = (1 - t) * (0.55 + fk * 0.45); c.strokeStyle = '#fff0a8'; c.lineWidth = 1.8; for (const s of [0, Math.PI]) { c.beginPath(); c.arc(0, -14, 18 + t * 13, s - 0.5, s + 0.5); c.stroke(); } c.globalAlpha = 1; }
});

/* ---------- Ronces : plante carnivore, lianes et roses ---------- */
tete('ronces', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -19, fl = Math.cos(angle) >= 0 ? 1 : -1, sw = Math.sin(time * 1.8 + ph) * 2;
  c.lineCap = 'round';
  for (let i = 0; i < 2 + level; i++) {              // lianes épineuses
    const s = i % 2 ? 1 : -1, k = Math.floor(i / 2), ex = s * (20 + k * 4), ey = -7 - k * 9 + Math.sin(time * 2 + i) * 2.4; const liane = () => { c.beginPath(); c.moveTo(s * 4, 3); c.bezierCurveTo(s * 16, 6, s * (24 + k * 3), 0, ex, ey); };
    liane(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#3f8a3a'; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#8fdc5a'; c.lineWidth = 0.9; c.stroke();
    for (const q of [0.35, 0.6, 0.85]) { const x = s * 4 + (ex - s * 4) * q, z = 3 + (ey - 3) * q * q + 1; tkPath(c, [[x - 1.4, z], [x + s * 1.4, z - 4.4], [x + 1.6, z + 0.6]]); inked(c, '#fff0c8', 0.8); }
    if (k === 0 || level >= 3) { for (let a = 0; a < 5; a++) { circle(c, ex + Math.cos(a * 1.257 + time * 0.3) * 2.4, ey + Math.sin(a * 1.257 + time * 0.3) * 2.4, 2.2); inked(c, '#ff5a8a', 0.9); } circle(c, ex, ey, 1.6); c.fillStyle = '#ffd24a'; c.fill(); }
  }
  // tige et feuilles
  c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(-5 * fl, -6, 0, y + 6); c.strokeStyle = INK; c.lineWidth = 8.4; c.stroke(); c.strokeStyle = '#4ea044'; c.lineWidth = 5.4; c.stroke(); c.strokeStyle = 'rgba(200,255,140,0.7)'; c.lineWidth = 1.3; c.stroke();
  for (const s of [-1, 1]) { c.save(); c.translate(0, 1); c.rotate(s * (0.95 + Math.sin(time * 2 + ph) * 0.05)); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-8, -6, -6, -17, 0, -21); c.bezierCurveTo(6, -17, 8, -6, 0, 0); c.closePath(); inked(c, tkLin(c, -6, 0, 6, 0, '#a4e45e', '#4ea83e', '#28702e'), 1.6); c.strokeStyle = '#d8ff9a'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(0, -2); c.lineTo(0, -17); c.stroke(); c.restore(); }
  // tête-piège : pétales puis mâchoires orientées
  c.save(); c.translate(sw, y);
  for (let i = 0; i < 7 + level; i++) { const a = i * 6.283 / (7 + level) + time * 0.15; c.save(); c.rotate(a); tkEl(c, 0, -13, 4.4, 6); inked(c, tkLin(c, 0, -19, 0, -7, '#ff8ab8', '#d82a6a', '#7a1440'), 1.4); c.restore(); }
  const o = 0.3 + 0.12 * Math.sin(time * 3 + ph) + (fk > 0 ? 0.25 * Math.sin(fk * 6) : 0); tkVise(c, 0, 0, angle, () => {
    circle(c, 0, 0, 10.4); inked(c, '#4a0e2c', 1.6); glow(c, 5, 0, 9, '#ff5a8a', 0.45);
    for (const s of [1, -1]) { c.save(); c.scale(1, s); c.rotate(-o); for (let i = 0; i < 4; i++) { tkPath(c, [[2 + i * 3, 0.8], [3.4 + i * 3, 4.8 - i * 0.4], [4.8 + i * 3, 0.2]]); inked(c, '#fffbe8', 0.8); } bzBody(c, () => { c.beginPath(); c.moveTo(-9, 1); c.bezierCurveTo(-10, -12, 7, -15, 16, -0.6); c.quadraticCurveTo(4, 2.4, -9, 1); c.closePath(); }, '#58b848', 2, -5, 12, 1.8); c.fillStyle = '#e8ff8a'; for (const [x, z, r] of [[-3, -5, 1.2], [3, -7.4, 1.5], [8, -4.4, 1]]) { circle(c, x, z, r); c.fill(); } c.restore(); }
  });
  toonEyes(c, 1, Math.cos(angle) * -1.5, -6 + Math.sin(angle) * 2, 4.4, 3.4, angle, ph, time, 'angry');
  if (level >= 4) crown(c, 1, -12, 4.2);
  c.restore();
  if (level >= 2) { tkEl(c, 0, 3, 9, 3); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = trim; c.lineWidth = 1.7; c.stroke(); }
});

/* ---------- Chasseur : hibou des bois à l'arbalète ---------- */
tete('chasseur', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, y = -14, fl = Math.cos(angle) >= 0 ? 1 : -1;
  const arba = () => tkVise(c, 0, y + 7, angle, () => {
    const k = -fk * 3, L = 20 + level, b = 11 + level, ten = fk > 0 ? 0 : 5;
    tkTube(c, k - 3, k + L, 5, 4.4, '#a86e3c', 1.5); tkBague(c, k + 5, 2.4, 7, trim);
    c.beginPath(); c.moveTo(k + L - 6, -b); c.quadraticCurveTo(k + L + 3, -b * 0.4, k + L, 0); c.quadraticCurveTo(k + L + 3, b * 0.4, k + L - 6, b); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.strokeStyle = level >= 3 ? tkOr : '#c9d2e6'; c.lineWidth = 2.8; c.stroke();
    c.strokeStyle = '#fff6e0'; c.lineWidth = 1; c.beginPath(); c.moveTo(k + L - 6, -b); c.lineTo(k + L - 7 - ten, 0); c.lineTo(k + L - 6, b); c.stroke();
    if (fk <= 0) { c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(k + L - 12, 0); c.lineTo(k + L + 4, 0); c.stroke(); c.strokeStyle = '#ffe6b0'; c.lineWidth = 1.2; c.stroke(); tkPath(c, [[k + L + 9, 0], [k + L + 3, -2.8], [k + L + 3, 2.8]]); inked(c, '#eaf2ff', 1.1); if (level >= 4) glow(c, k + L + 6, 0, 8, '#ffd24a', 0.8); }
    tkFeu(c, k + L + 4, 6, fk, '#ffe08a', time);
  });
  // carquois et cape
  c.save(); c.translate(-fl * 12, y - 4); c.rotate(-fl * 0.35); for (let i = 0; i < 3; i++) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-2 + i * 2, 0); c.lineTo(-2 + i * 2, -11 - i); c.stroke(); tkPath(c, [[-4 + i * 2, -9 - i], [-2 + i * 2, -14 - i], [0 + i * 2, -9 - i]]); inked(c, ['#ff5a4a', '#ffd23f', '#4ab4ff'][i], 0.9); } roundRect(c, -4.4, -3, 8.8, 17, 3); inked(c, tkLin(c, -4, 0, 4, 0, '#c98a4a', '#7a4824'), 1.5); c.restore();
  if (tkHaut(p)) arba();
  bzBody(c, () => { c.beginPath(); c.moveTo(-12, 4); c.bezierCurveTo(-18, y + 2, -13, y - 12, 0, y - 12); c.bezierCurveTo(13, y - 12, 18, y + 2, 12, 4); c.quadraticCurveTo(0, 9, -12, 4); c.closePath(); }, '#9a6a42', 0, y + 2, 16, 2, { lo: -0.42 });
  bzBody(c, () => { c.beginPath(); c.moveTo(-8, 4); c.quadraticCurveTo(-10, y + 6, 0, y + 5); c.quadraticCurveTo(10, y + 6, 8, 4); c.quadraticCurveTo(0, 7, -8, 4); c.closePath(); }, '#f0d8a8', 0, y + 12, 9, 1); c.strokeStyle = '#a87848'; c.lineWidth = 1; for (let r = 0; r < 3; r++) for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(i * 4 + (r % 2) * 2 - 1, y + 9 + r * 3, 1.7, 0.2, 2.9); c.stroke(); }
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 12, y - 1); c.bezierCurveTo(s * 19, y + 6, s * 16, 0, s * 11, 4); c.bezierCurveTo(s * 10, y + 10, s * 10, y + 4, s * 12, y - 1); c.closePath(); inked(c, '#7a4e2e', 1.5); circle(c, s * 5.4, y - 1.4, 6.4); inked(c, '#f4e2bc', 1.5); }
  toonEyes(c, 1, 0, y - 1.4, 5.4, 4.4, angle, ph, time, 'angry'); tkPath(c, [[-2, y + 1.4], [2, y + 1.4], [0, y + 6]]); inked(c, '#ffb02e', 1.2);
  // chapeau de Robin
  c.beginPath(); c.moveTo(-15, y - 7); c.quadraticCurveTo(-8, y - 10, -6 * fl, y - 20 - level); c.quadraticCurveTo(8, y - 19, 11, y - 9); c.quadraticCurveTo(16, y - 9, 18 * (fl > 0 ? 1 : 0.9), y - 6); c.quadraticCurveTo(0, y - 11.4, -15, y - 7); c.closePath(); inked(c, tkLin(c, -12, y - 20, 12, y - 6, '#8ad05a', '#3f9a44', '#1f5a34'), 1.8);
  c.strokeStyle = trim; c.lineWidth = 2; c.beginPath(); c.moveTo(-11, y - 9.6); c.quadraticCurveTo(0, y - 13.4, 11.4, y - 9.8); c.stroke();
  c.save(); c.translate(8 * fl, y - 11); c.rotate(fl * (0.5 + Math.sin(time * 2.4 + ph) * 0.07)); c.beginPath(); c.moveTo(-1, 0); c.bezierCurveTo(-5, -7, -2, -14, 2, -17 - level); c.bezierCurveTo(5, -11, 4, -5, 1, 0); c.closePath(); inked(c, tkLin(c, 0, -17, 0, 0, '#ff8a6a', '#e0342e', '#8a1826'), 1.4); c.restore();
  if (level >= 4) crown(c, 1, y - 17, 3.6);
  if (!tkHaut(p)) arba();
});
