'use strict';

/* =====================================================================
   HÉROS : dessins soignés des 5 premiers personnages (Chevalier, Archère,
   Mage, Ingénieur, Pyromane). Tout est dessiné dans un repère d'unité 1 = taille
   de la case, origine au centre du héros. Chaque niveau ajoute un équipement.
   ===================================================================== */
const HG_INK = '#2a1a2e';
const HERO_ART = {};

function hgPath(c, fn, fill, lw) {
  c.beginPath(); fn(); c.fillStyle = fill; c.fill();
  c.lineWidth = lw || 0.028; c.strokeStyle = HG_INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
}
function hgVol(c, x, y, r, col, hi) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.25);
  g.addColorStop(0, shade(col, hi === undefined ? 0.5 : hi)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.32));
  return g;
}
function hgLin(c, x1, y1, x2, y2, a, b) {
  const g = c.createLinearGradient(x1, y1, x2, y2); g.addColorStop(0, a); g.addColorStop(1, b); return g;
}
function hgLine(c, x1, y1, x2, y2, w, col) {
  c.lineCap = 'round'; c.strokeStyle = HG_INK; c.lineWidth = w + 0.05; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  c.strokeStyle = col; c.lineWidth = w; c.stroke();
}
function hgBall(c, x, y, r, col, fill) { hgPath(c, () => c.arc(x, y, r, 0, 6.283), fill || hgVol(c, x, y, r, col)); }
function hgFace(c, o, y, skin, cheek) {
  const k = Math.sin(o.time * 1.3) > 0.985 ? 0.15 : 1;   // clignement
  hgBall(c, 0, y, 0.165, skin);
  for (const sx of [-1, 1]) {
    c.fillStyle = 'rgba(255,110,120,0.35)'; c.beginPath(); c.ellipse(sx * 0.1, y + 0.05, 0.03, 0.018, 0, 0, 6.283); c.fill();
    const ex = sx * 0.062, ey = y + 0.005;
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, 0.044, 0.056 * k, 0, 0, 6.283); c.fill();
    c.lineWidth = 0.015; c.strokeStyle = HG_INK; c.stroke();
    if (k > 0.5) {
      c.fillStyle = cheek || '#2a2040'; c.beginPath(); c.ellipse(ex + o.ax * 0.014, ey + o.ay * 0.016, 0.028, 0.036, 0, 0, 6.283); c.fill();
      c.fillStyle = '#fff'; circle(c, ex + o.ax * 0.014 - 0.01, ey + o.ay * 0.016 - 0.014, 0.01); c.fill();
    }
  }
  c.strokeStyle = HG_INK; c.lineWidth = 0.014; c.lineCap = 'round'; c.beginPath();
  if (o.hot) { c.fillStyle = '#7a1a2a'; c.ellipse(0, y + 0.085, 0.028, 0.02, 0, 0, 6.283); c.fill(); c.stroke(); }
  else { c.arc(0, y + 0.07, 0.03, 0.2, 2.94); c.stroke(); }
}
function hgSparks(c, o, col, n, spread, rise) {
  for (let i = 0; i < n; i++) {
    const p = (o.time * 0.7 + i / n) % 1;
    c.globalAlpha = (1 - p) * 0.9; c.fillStyle = col;
    circle(c, Math.sin(i * 7.3 + o.time) * spread, 0.3 - p * rise, 0.012 + (1 - p) * 0.012); c.fill();
  }
  c.globalAlpha = 1;
}
function hgGlow(c, x, y, r, col, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, shade(col, 0) + '00');
  c.globalAlpha = a; c.fillStyle = g; circle(c, x, y, r); c.fill(); c.globalAlpha = 1;
}
function hgBoots(c, a, b) {
  for (const sx of [-1, 1]) hgPath(c, () => c.ellipse(sx * 0.085, 0.31, 0.065, 0.04, 0, 0, 6.283), hgVol(c, sx * 0.085, 0.31, 0.06, a));
}

/* ----- cadre commun : ombre, aura, niveau ----- */
function hgFrame(c, x, y, s, level, angle, time, flash, lvFx, d, art) {
  // Animation : respiration, élan à l'attaque, saut du lancer de capacité et du passage de niveau
  const atk = flash > 0 && flash <= 0.18 ? flash / 0.18 : (flash > 0.18 ? 1 : 0), cast = flash > 0.18 ? (flash - 0.18) / 0.22 : 0;
  const breath = Math.sin(time * 2.2) * 0.014;
  const jump = (cast > 0 ? Math.sin((1 - cast) * Math.PI) * 0.12 : 0) + (lvFx > 0 ? Math.sin((1 - lvFx) * Math.PI) * 0.18 : 0);
  const bob = Math.sin(time * 3) * 0.012 - jump;
  softShadow(c, x, y + s * 0.33, s * 0.3 * (1 - jump * 1.2), s * 0.1 * (1 - jump * 1.2), 0.55 * (1 - jump * 2));
  hgGlow(c, x, y + s * 0.05, s * (0.5 + level * 0.06), d.color, 0.16 + level * 0.04 + Math.sin(time * 3) * 0.03);
  if (lvFx > 0) { c.strokeStyle = 'rgba(255,240,150,' + lvFx + ')'; c.lineWidth = 3; circle(c, x, y, s * (0.9 - lvFx * 0.35)); c.stroke(); }
  c.save(); c.translate(x, y + bob * s); c.scale(s, s);
  c.translate(0, 0.33);
  c.rotate((Math.cos(angle) * 0.07) * atk + (lvFx > 0 ? Math.sin((1 - lvFx) * 6.283) * 0.18 : 0));
  c.scale(1 - breath * 0.6 + 0.05 * atk + 0.04 * cast, 1 + breath - 0.04 * atk + 0.05 * cast);
  c.translate(Math.cos(angle) * 0.04 * atk, -0.33 + Math.sin(angle) * 0.025 * atk);
  art(c, { level, time, angle, ax: Math.cos(angle), ay: Math.sin(angle), hot: flash > 0, flash, col: d.color, sway: Math.sin(time * 3.2) });
  c.restore();
  if (cast > 0) { c.strokeStyle = 'rgba(' + hexRgb(d.color) + ',' + cast + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y + s * 0.3, s * (0.9 - cast * 0.55), s * (0.9 - cast * 0.55) * 0.35, 0, 0, 6.283); c.stroke(); }
  if (level >= 3) { c.save(); for (let i = 0; i < level - 2; i++) { const a = time * 1.6 + i * 3.14; c.globalAlpha = 0.7; c.fillStyle = d.color; circle(c, x + Math.cos(a) * s * 0.42, y - s * 0.05 + Math.sin(a) * s * 0.17, s * 0.035); c.fill(); } c.restore(); }
  for (let i = 0; i < level; i++) {
    c.fillStyle = '#ffcb3d'; c.strokeStyle = '#5a4008'; c.lineWidth = s * 0.015;
    star(c, x + (i - (level - 1) / 2) * s * 0.13, y + s * 0.44, s * 0.06); c.fill(); c.stroke();
  }
}

/* ============================ CHEVALIER ============================ */
HERO_ART.knight = (c, o) => {
  const t = o.time, L = o.level, sw = o.sway * 0.03;
  // cape
  hgPath(c, () => { c.moveTo(-0.16, -0.04); c.quadraticCurveTo(-0.32 + sw, 0.15, -0.28 + sw * 2, 0.35); c.lineTo(0.28 + sw * 2, 0.35); c.quadraticCurveTo(0.32 + sw, 0.15, 0.16, -0.04); c.closePath(); }, hgLin(c, 0, -0.04, 0, 0.35, '#e8445a', '#8a1630'));
  if (L >= 4) { c.fillStyle = '#ffcb3d'; c.fillRect(-0.27 + sw * 2, 0.31, 0.54, 0.04); }
  hgBoots(c, '#6a4a2a');
  // corps : armure
  hgPath(c, () => { c.moveTo(-0.15, -0.03); c.quadraticCurveTo(0, -0.08, 0.15, -0.03); c.lineTo(0.18, 0.28); c.quadraticCurveTo(0, 0.33, -0.18, 0.28); c.closePath(); }, hgLin(c, -0.15, 0, 0.15, 0.3, '#f1f5ff', '#7c88a4'));
  hgPath(c, () => { c.moveTo(-0.07, -0.02); c.lineTo(0.07, -0.02); c.lineTo(0.05, 0.2); c.lineTo(0, 0.25); c.lineTo(-0.05, 0.2); c.closePath(); }, '#d8334a', 0.02);
  c.fillStyle = '#ffcb3d'; c.fillRect(-0.17, 0.17, 0.34, 0.03); hgBall(c, 0, 0.185, 0.026, '#ffcb3d');
  for (const sx of [-1, 1]) hgBall(c, sx * 0.17, 0.0, 0.065, L >= 3 ? '#ffcb3d' : '#aab4cc');   // épaulières
  // bouclier
  const shx = -0.25, shy = 0.1;
  hgPath(c, () => { c.moveTo(shx - 0.1, shy - 0.12); c.lineTo(shx + 0.1, shy - 0.12); c.lineTo(shx + 0.1, shy + 0.04); c.quadraticCurveTo(shx + 0.08, shy + 0.15, shx, shy + 0.2); c.quadraticCurveTo(shx - 0.08, shy + 0.15, shx - 0.1, shy + 0.04); c.closePath(); }, hgLin(c, shx - 0.1, shy - 0.1, shx + 0.1, shy + 0.2, '#4f8bff', '#1f3f9a'));
  c.fillStyle = '#ffcb3d'; c.fillRect(shx - 0.014, shy - 0.1, 0.028, 0.26); c.fillRect(shx - 0.08, shy - 0.03, 0.16, 0.028);
  if (L >= 3) hgBall(c, shx, shy - 0.01, 0.025, '#7affb0');
  // tête et casque
  hgFace(c, o, -0.17, '#ffd9b0');
  hgPath(c, () => { c.arc(0, -0.19, 0.18, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(0.17, -0.2); c.lineTo(-0.17, -0.2); c.closePath(); }, hgLin(c, -0.17, -0.37, 0.17, -0.19, '#f6f8ff', '#8a96b4'));
  hgPath(c, () => { c.rect(-0.18, -0.215, 0.36, 0.035); }, '#ffcb3d', 0.02);
  for (const sx of [-1, 1]) hgPath(c, () => { c.moveTo(sx * 0.17, -0.2); c.lineTo(sx * 0.19, -0.08); c.lineTo(sx * 0.13, -0.1); c.lineTo(sx * 0.14, -0.2); c.closePath(); }, '#aab4cc', 0.02);
  const pl = Math.sin(t * 5) * 0.02, ps = 0.1 + L * 0.02;
  hgPath(c, () => { c.moveTo(0, -0.37); c.quadraticCurveTo(0.12, -0.37 - ps + pl, 0.2 + pl * 2, -0.26 - ps * 0.3); c.quadraticCurveTo(0.1, -0.3, 0, -0.32); c.closePath(); }, hgLin(c, 0, -0.5, 0.2, -0.3, '#ff5a70', '#b01c3a'));
  if (L >= 4) for (const sx of [-1, 1]) hgPath(c, () => { c.moveTo(sx * 0.17, -0.25); c.quadraticCurveTo(sx * 0.34, -0.36, sx * 0.3, -0.18); c.quadraticCurveTo(sx * 0.24, -0.24, sx * 0.17, -0.2); c.closePath(); }, '#ffffff', 0.02);
  if (L >= 5) { hgPath(c, () => { c.moveTo(-0.12, -0.34); for (let i = 0; i < 5; i++) { c.lineTo(-0.12 + i * 0.06, -0.34 - (i & 1 ? 0 : 0.07)); c.lineTo(-0.09 + i * 0.06, -0.34); } c.closePath(); }, '#ffd24a', 0.02); hgGlow(c, 0, -0.4, 0.2, '#fff2a0', 0.5 + Math.sin(t * 4) * 0.2); }
  // bras + épée
  const hx = 0.16 + o.ax * 0.1, hy = 0.07 + o.ay * 0.1;
  hgLine(c, 0.14, 0.03, hx, hy, 0.05, '#c3cce0');
  c.save(); c.translate(hx, hy); c.rotate(o.angle);
  const len = 0.34 + L * 0.025;
  if (o.hot || L >= 3) { c.shadowColor = L >= 5 ? '#ffe27a' : '#9fd8ff'; c.shadowBlur = o.hot ? 14 : 6; }
  hgPath(c, () => { c.moveTo(0.04, -0.028); c.lineTo(len, -0.012); c.lineTo(len + 0.05, 0); c.lineTo(len, 0.012); c.lineTo(0.04, 0.028); c.closePath(); }, hgLin(c, 0, -0.03, 0, 0.03, '#ffffff', L >= 5 ? '#ffe27a' : '#a9b6d0'), 0.02);
  c.shadowBlur = 0;
  hgPath(c, () => c.rect(0.02, -0.07, 0.03, 0.14), '#ffcb3d', 0.02); hgPath(c, () => c.rect(-0.05, -0.014, 0.07, 0.028), '#7a4a20', 0.02);
  c.restore();
  hgBall(c, hx, hy, 0.034, '#e8eefc');
  if (L >= 5) hgSparks(c, o, '#ffe27a', 6, 0.3, 0.6);
};

/* ============================ ARCHÈRE ============================ */
HERO_ART.archer = (c, o) => {
  const t = o.time, L = o.level, sw = o.sway * 0.03;
  // carquois
  c.save(); c.translate(-0.12, 0.05); c.rotate(-0.4);
  hgPath(c, () => c.rect(-0.04, -0.2, 0.08, 0.26), hgLin(c, -0.04, 0, 0.04, 0, '#a86a30', '#5a3410'), 0.02);
  for (let i = -1; i <= 1; i++) hgPath(c, () => { c.moveTo(i * 0.025, -0.2); c.lineTo(i * 0.025 - 0.014, -0.28); c.lineTo(i * 0.025 + 0.014, -0.28); c.closePath(); }, i ? '#ff6a4a' : '#ffffff', 0.012);
  c.restore();
  // cape-capuche arrière
  hgPath(c, () => { c.moveTo(-0.15, -0.04); c.quadraticCurveTo(-0.26 + sw, 0.15, -0.22 + sw * 2, 0.3); c.lineTo(0.22 + sw * 2, 0.3); c.quadraticCurveTo(0.26 + sw, 0.15, 0.15, -0.04); c.closePath(); }, hgLin(c, 0, 0, 0, 0.3, '#4faa5a', '#1f5a2e'));
  hgBoots(c, '#6a4a2a');
  // tunique
  hgPath(c, () => { c.moveTo(-0.13, -0.03); c.quadraticCurveTo(0, -0.07, 0.13, -0.03); c.lineTo(0.16, 0.26); c.quadraticCurveTo(0, 0.3, -0.16, 0.26); c.closePath(); }, hgLin(c, -0.13, 0, 0.13, 0.28, '#8fe07a', '#3f8f4a'));
  hgPath(c, () => c.rect(-0.16, 0.14, 0.32, 0.04), '#8a5a1a', 0.018);
  hgPath(c, () => { c.moveTo(-0.11, -0.04); c.lineTo(0.14, 0.2); c.lineTo(0.1, 0.22); c.lineTo(-0.14, -0.02); c.closePath(); }, '#a86a30', 0.016);   // bandoulière
  if (L >= 3) for (const sx of [-1, 1]) hgPath(c, () => { c.ellipse(sx * 0.16, -0.01, 0.045, 0.06, sx * 0.5, 0, 6.283); }, '#ffffff', 0.016);
  // tête : cheveux + capuche
  const braid = Math.sin(t * 3 + 1) * 0.03;
  hgPath(c, () => { c.moveTo(-0.1, -0.12); c.quadraticCurveTo(-0.26 + braid, -0.02, -0.2 + braid * 2, 0.12); c.quadraticCurveTo(-0.14, 0.02, -0.1, -0.12); }, '#c9631f', 0.018);   // natte
  hgFace(c, o, -0.17, '#ffd9b0', '#2d5a2a');
  hgPath(c, () => { c.moveTo(-0.2, -0.1); c.quadraticCurveTo(-0.24, -0.42, 0, -0.42); c.quadraticCurveTo(0.24, -0.42, 0.2, -0.1); c.quadraticCurveTo(0.13, -0.2, 0.1, -0.27); c.quadraticCurveTo(0, -0.31, -0.1, -0.27); c.quadraticCurveTo(-0.13, -0.2, -0.2, -0.1); c.closePath(); }, hgLin(c, 0, -0.42, 0, -0.1, '#59b86a', '#2a6a38'));
  hgPath(c, () => { c.moveTo(0.02, -0.41); c.quadraticCurveTo(0.2, -0.46, 0.26 + sw, -0.36); c.quadraticCurveTo(0.16, -0.36, 0.02, -0.34); c.closePath(); }, '#ff6a4a', 0.014);   // plume
  if (L >= 4) { c.fillStyle = '#ffd24a'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(i * 0.05, -0.31 + Math.abs(i) * 0.012, 0.018, 0.03, i * 0.3, 0, 6.283); c.fill(); c.strokeStyle = HG_INK; c.lineWidth = 0.01; c.stroke(); } }
  // arc
  const bx = 0.04 + o.ax * 0.04, by = 0.04 + o.ay * 0.04;
  c.save(); c.translate(bx, by); c.rotate(o.angle);
  const R = 0.26 + L * 0.01, pull = o.hot ? 0.02 : -0.06;
  c.lineCap = 'round';
  c.strokeStyle = HG_INK; c.lineWidth = 0.075; c.beginPath(); c.arc(0.1, 0, R, -1.15, 1.15); c.stroke();
  c.strokeStyle = L >= 4 ? '#ffd24a' : '#a86a30'; c.lineWidth = 0.045; c.stroke();
  const ex = 0.1 + Math.cos(1.15) * R, ey = Math.sin(1.15) * R;
  c.strokeStyle = '#fff'; c.lineWidth = 0.012; c.beginPath(); c.moveTo(ex, -ey); c.lineTo(0.1 + pull, 0); c.lineTo(ex, ey); c.stroke();
  if (!o.hot) { hgLine(c, 0.1 + pull, 0, 0.1 + pull + 0.3, 0, 0.012, '#e8d8a8'); hgPath(c, () => { c.moveTo(0.1 + pull + 0.3, -0.03); c.lineTo(0.1 + pull + 0.37, 0); c.lineTo(0.1 + pull + 0.3, 0.03); c.closePath(); }, L >= 5 ? '#9fffb0' : '#cfd6e6', 0.01); }
  if (L >= 5) { c.shadowColor = '#7aff9a'; c.shadowBlur = 8; c.strokeStyle = '#b8ffc8'; c.lineWidth = 0.012; c.beginPath(); c.arc(0.1, 0, R, -1.15, 1.15); c.stroke(); c.shadowBlur = 0; }
  c.restore();
  hgBall(c, bx + o.ax * 0.1, by + o.ay * 0.1, 0.03, '#ffd9b0');
  hgLine(c, 0.1, 0.02, bx, by, 0.045, '#8fe07a');
  if (L >= 5) { hgSparks(c, o, '#9fffb0', 7, 0.3, 0.6); for (const sx of [-1, 1]) hgPath(c, () => { c.moveTo(sx * 0.1, 0.0); c.quadraticCurveTo(sx * 0.4, -0.2 + Math.sin(t * 4) * 0.02, sx * 0.34, 0.1); c.quadraticCurveTo(sx * 0.2, 0.08, sx * 0.1, 0.02); c.closePath(); }, 'rgba(190,255,200,0.55)', 0.012); }
};

/* ============================ MAGE ============================ */
HERO_ART.mage = (c, o) => {
  const t = o.time, L = o.level, sw = o.sway * 0.03;
  // cercle de runes au sol
  if (L >= 2) { c.save(); c.translate(0, 0.32); c.scale(1, 0.34); c.rotate(t * 0.8); c.strokeStyle = 'rgba(200,160,255,' + (0.5 + L * 0.08) + ')'; c.lineWidth = 0.02; circle(c, 0, 0, 0.36); c.stroke(); c.setLineDash([0.04, 0.05]); circle(c, 0, 0, 0.28); c.stroke(); c.restore(); }
  // robe
  hgPath(c, () => { c.moveTo(-0.14, -0.03); c.quadraticCurveTo(0, -0.08, 0.14, -0.03); c.lineTo(0.24 + sw, 0.32); c.quadraticCurveTo(0, 0.37, -0.24 - sw, 0.32); c.closePath(); }, hgLin(c, -0.2, -0.03, 0.2, 0.34, '#9a6aff', '#41258a'));
  c.fillStyle = '#ffd24a'; for (const [x, y, r] of [[-0.1, 0.18, 0.02], [0.08, 0.1, 0.016], [0.12, 0.26, 0.02], [-0.04, 0.28, 0.014]]) { star(c, x, y, r * 1.4); c.fill(); }
  hgPath(c, () => c.rect(-0.19, 0.12, 0.38, 0.035), '#ffd24a', 0.016);
  hgBall(c, 0, 0.135, 0.03, '#7ff3ff');
  hgBoots(c, '#3a2a60');
  if (L >= 4) hgPath(c, () => { c.moveTo(-0.14, -0.03); c.quadraticCurveTo(-0.34 + sw, 0.1, -0.3 + sw * 2, 0.32); c.lineTo(-0.24, 0.3); c.quadraticCurveTo(-0.26, 0.1, -0.14, 0.0); c.closePath(); }, 'rgba(60,30,130,0.9)', 0.016);
  // tête
  hgPath(c, () => { c.moveTo(-0.14, -0.17); c.quadraticCurveTo(-0.2, 0.0 + sw, -0.12, 0.06); c.lineTo(0.12, 0.06); c.quadraticCurveTo(0.2, 0.0 - sw, 0.14, -0.17); c.closePath(); }, '#f2eaff', 0.016);   // cheveux argentés
  hgFace(c, o, -0.17, '#ffd9b0', '#3a2a80');
  // chapeau
  hgPath(c, () => { c.ellipse(0, -0.27, 0.25, 0.06, -0.06, 0, 6.283); }, hgLin(c, -0.25, -0.3, 0.25, -0.24, '#7a4ad8', '#3a1f80'));
  const bend = Math.sin(t * 2) * 0.03;
  hgPath(c, () => { c.moveTo(-0.15, -0.29); c.quadraticCurveTo(-0.08, -0.5, 0.04 + bend, -0.6); c.quadraticCurveTo(0.1 + bend * 2, -0.62, 0.16 + bend * 2, -0.56); c.quadraticCurveTo(0.06, -0.5, 0.15, -0.29); c.closePath(); }, hgLin(c, 0, -0.6, 0, -0.28, '#8a5af0', '#4a2a9a'));
  hgPath(c, () => c.rect(-0.15, -0.325, 0.3, 0.04), '#ffd24a', 0.014);
  c.fillStyle = '#ffd24a'; star(c, 0, -0.305, 0.03); c.fill();
  if (L >= 5) { hgGlow(c, 0.13 + bend * 2, -0.57, 0.12, '#ffe27a', 0.7); c.fillStyle = '#fff6b0'; star(c, 0.13 + bend * 2, -0.57, 0.04); c.fill(); }
  // bâton + orbe
  const hx = 0.16 + o.ax * 0.06, hy = 0.08 + o.ay * 0.06;
  c.save(); c.translate(hx, hy); c.rotate(o.angle);
  hgLine(c, -0.05, 0, 0.3 + L * 0.015, 0, 0.032, '#8a5a30');
  const ox = 0.34 + L * 0.015, pr = 0.06 + (o.hot ? 0.025 : 0) + Math.sin(t * 6) * 0.004;
  for (const sy of [-1, 1]) hgPath(c, () => { c.moveTo(ox - 0.08, 0); c.quadraticCurveTo(ox - 0.06, sy * 0.1, ox + 0.03, sy * 0.07); }, 'rgba(0,0,0,0)', 0.02);
  c.shadowColor = '#d0a0ff'; c.shadowBlur = o.hot ? 18 : 9;
  hgBall(c, ox, 0, pr, '#d0a0ff', hgVol(c, ox, 0, pr, o.hot ? '#ffffff' : '#c08aff', 0.7));
  c.shadowBlur = 0; c.restore();
  hgBall(c, hx, hy, 0.034, '#ffd9b0');
  hgLine(c, 0.13, 0.03, hx, hy, 0.05, '#7a4ad8');
  if (L >= 4) { const a = t * 1.5; c.save(); c.translate(Math.cos(a) * 0.3, -0.1 + Math.sin(a) * 0.1); hgPath(c, () => c.rect(-0.05, -0.04, 0.1, 0.08), '#4a2a9a', 0.014); c.fillStyle = '#ffd24a'; c.fillRect(-0.03, -0.014, 0.06, 0.012); c.restore(); }
  if (L >= 3) hgSparks(c, o, '#e0c8ff', 5 + L, 0.28, 0.6);
};

/* ============================ INGÉNIEUR ============================ */
HERO_ART.engineer = (c, o) => {
  const t = o.time, L = o.level, sw = o.sway * 0.02;
  // sac à dos et engrenage
  hgPath(c, () => c.rect(-0.2, -0.04, 0.12, 0.22), hgLin(c, -0.2, 0, -0.08, 0, '#9a6a3a', '#5a3a1a'), 0.02);
  c.save(); c.translate(-0.2, 0.0); c.rotate(t * 1.2);
  hgPath(c, () => { for (let i = 0; i < 8; i++) { const a = i * 0.785; c.lineTo(Math.cos(a) * 0.075, Math.sin(a) * 0.075); c.lineTo(Math.cos(a + 0.39) * 0.055, Math.sin(a + 0.39) * 0.055); } c.closePath(); }, '#c8d0e0', 0.014);
  c.restore();
  hgBoots(c, '#4a3a2a');
  // salopette
  hgPath(c, () => { c.moveTo(-0.14, -0.03); c.quadraticCurveTo(0, -0.07, 0.14, -0.03); c.lineTo(0.17, 0.27); c.quadraticCurveTo(0, 0.31, -0.17, 0.27); c.closePath(); }, hgLin(c, -0.14, 0, 0.14, 0.3, '#ffa84a', '#c9601a'));
  hgPath(c, () => { c.rect(-0.07, 0.04, 0.14, 0.1); }, '#ffcf80', 0.014);
  for (const sx of [-1, 1]) hgBall(c, sx * 0.07, 0.0, 0.022, '#ffd24a');
  c.fillStyle = '#7a4a1a'; c.fillRect(-0.17, 0.2, 0.34, 0.035);
  for (let i = -1; i <= 1; i++) { c.fillStyle = '#c8d0e0'; c.fillRect(i * 0.08 - 0.012, 0.185, 0.024, 0.05); }
  // tête
  hgPath(c, () => { c.moveTo(-0.15, -0.17); c.quadraticCurveTo(-0.16, -0.02, -0.04, -0.03); c.lineTo(0.04, -0.03); c.quadraticCurveTo(0.16, -0.02, 0.15, -0.17); c.closePath(); }, '#7a3a1a', 0.016);   // cheveux
  hgFace(c, o, -0.17, '#ffd9b0', '#3a2a1a');
  // lunettes relevées + casque
  hgPath(c, () => { c.arc(0, -0.2, 0.18, Math.PI * 1.03, Math.PI * 1.97); c.closePath(); }, hgLin(c, 0, -0.38, 0, -0.2, '#ffe060', '#e0a010'));
  hgPath(c, () => c.rect(-0.2, -0.225, 0.4, 0.035), '#c9801a', 0.016);
  hgPath(c, () => c.rect(-0.03, -0.4, 0.06, 0.12), '#f2c030', 0.014);
  for (const sx of [-1, 1]) { hgBall(c, sx * 0.07, -0.265, 0.045, '#bfe8ff', hgLin(c, 0, -0.3, 0, -0.22, '#e8fbff', '#6ab8e0')); c.strokeStyle = '#5a3a1a'; c.lineWidth = 0.014; c.stroke(); }
  hgGlow(c, 0, -0.34, 0.12, '#fff4a0', o.hot ? 0.9 : 0.5);
  hgBall(c, 0, -0.34, 0.025, '#fff8c0');
  // clé à molette
  const hx = 0.16 + o.ax * 0.08, hy = 0.08 + o.ay * 0.08;
  c.save(); c.translate(hx, hy); c.rotate(o.angle);
  hgLine(c, -0.04, 0, 0.3 + L * 0.012, 0, 0.04, '#b8c2d8');
  const wx = 0.32 + L * 0.012;
  hgPath(c, () => { c.moveTo(wx - 0.02, -0.08); c.lineTo(wx + 0.1, -0.08); c.lineTo(wx + 0.1, -0.025); c.lineTo(wx + 0.04, -0.025); c.lineTo(wx + 0.04, 0.025); c.lineTo(wx + 0.1, 0.025); c.lineTo(wx + 0.1, 0.08); c.lineTo(wx - 0.02, 0.08); c.closePath(); }, hgLin(c, 0, -0.08, 0, 0.08, '#e8eefc', '#7c88a4'), 0.02);
  if (o.hot) { c.shadowColor = '#ffd24a'; c.shadowBlur = 14; c.strokeStyle = '#ffe27a'; c.lineWidth = 0.02; c.stroke(); c.shadowBlur = 0; }
  c.restore();
  hgBall(c, hx, hy, 0.034, '#ffd9b0');
  hgLine(c, 0.14, 0.03, hx, hy, 0.05, '#ffa84a');
  // drone compagnon (niveau 3+) et bras mécanique (niveau 5)
  if (L >= 3) { const a = t * 1.3, dx = Math.cos(a) * 0.32, dy = -0.18 + Math.sin(a * 2) * 0.05; c.save(); c.translate(dx, dy); hgBall(c, 0, 0, 0.05, '#9fb0d0'); hgBall(c, 0, 0, 0.022, '#7ff3ff'); hgLine(c, -0.07, -0.05, 0.07, -0.05, 0.012, '#c8d0e0'); c.restore(); }
  if (L >= 5) { hgLine(c, -0.18, 0.05, -0.3, -0.08 + Math.sin(t * 3) * 0.02, 0.035, '#9fb0d0'); hgBall(c, -0.3, -0.08 + Math.sin(t * 3) * 0.02, 0.04, '#ffd24a'); hgSparks(c, o, '#ffe27a', 5, 0.3, 0.5); }
};

/* ============================ PYROMANE ============================ */
HERO_ART.pyro = (c, o) => {
  const t = o.time, L = o.level, sw = o.sway * 0.03;
  // manteau
  hgPath(c, () => { c.moveTo(-0.15, -0.03); c.quadraticCurveTo(-0.3 + sw, 0.15, -0.25 + sw * 2, 0.34); c.lineTo(0.25 + sw * 2, 0.34); c.quadraticCurveTo(0.3 + sw, 0.15, 0.15, -0.03); c.closePath(); }, hgLin(c, 0, -0.03, 0, 0.34, '#4a2030', '#1a0c18'));
  for (let i = 0; i < 4; i++) { const fx = -0.22 + i * 0.15 + sw * 2; hgPath(c, () => { c.moveTo(fx - 0.05, 0.34); c.quadraticCurveTo(fx, 0.34 - (0.06 + Math.sin(t * 8 + i) * 0.02), fx + 0.05, 0.34); }, '#ff8a2a', 0.012); }
  hgBoots(c, '#3a1a14');
  hgPath(c, () => { c.moveTo(-0.13, -0.03); c.quadraticCurveTo(0, -0.07, 0.13, -0.03); c.lineTo(0.16, 0.27); c.quadraticCurveTo(0, 0.3, -0.16, 0.27); c.closePath(); }, hgLin(c, -0.13, 0, 0.13, 0.28, '#ff5a30', '#a01c14'));
  hgPath(c, () => c.rect(-0.16, 0.15, 0.32, 0.04), '#ffcb3d', 0.016);
  hgBall(c, 0, 0.17, 0.03, '#ffcb3d'); hgGlow(c, 0, 0.17, 0.08, '#ffb040', 0.6);
  // écharpe
  const sc = Math.sin(t * 4) * 0.03;
  hgPath(c, () => { c.moveTo(-0.12, -0.04); c.lineTo(0.12, -0.04); c.lineTo(0.14, 0.01); c.lineTo(-0.14, 0.01); c.closePath(); }, '#ffcb3d', 0.016);
  hgPath(c, () => { c.moveTo(0.08, 0); c.quadraticCurveTo(0.22, 0.04 + sc, 0.3, -0.04 + sc * 2); c.lineTo(0.28, 0.04 + sc * 2); c.quadraticCurveTo(0.2, 0.1, 0.1, 0.05); c.closePath(); }, '#ff8a2a', 0.016);
  // tête
  hgFace(c, o, -0.17, '#ffd9b0', '#4a1a10');
  c.lineWidth = 0.014;
  // cheveux de feu
  const fl = (i) => Math.sin(t * 9 + i * 1.7) * 0.025;
  for (let i = -3; i <= 3; i++) {
    const h = 0.16 + L * 0.015 + (3 - Math.abs(i)) * 0.03 + fl(i);
    hgPath(c, () => { c.moveTo(i * 0.055 - 0.05, -0.28); c.quadraticCurveTo(i * 0.06 + fl(i + 3), -0.28 - h * 0.7, i * 0.06 + 0.01, -0.28 - h); c.quadraticCurveTo(i * 0.06 + 0.06, -0.28 - h * 0.4, i * 0.055 + 0.05, -0.28); c.closePath(); }, i & 1 ? '#ffd24a' : '#ff6a2a', 0.014);
  }
  hgPath(c, () => { c.moveTo(-0.16, -0.18); c.quadraticCurveTo(0, -0.34, 0.16, -0.18); c.quadraticCurveTo(0.1, -0.24, 0, -0.26); c.quadraticCurveTo(-0.1, -0.24, -0.16, -0.18); }, '#ff6a2a', 0.014);
  hgGlow(c, 0, -0.35, 0.28, '#ff8a2a', 0.35);
  // lance-flammes / torche
  const hx = 0.16 + o.ax * 0.07, hy = 0.08 + o.ay * 0.07;
  c.save(); c.translate(hx, hy); c.rotate(o.angle);
  hgLine(c, -0.05, 0, 0.26, 0, 0.04, '#7a4a20');
  hgPath(c, () => c.rect(0.2, -0.045, 0.06, 0.09), '#c8d0e0', 0.014);
  const fx = 0.3 + L * 0.012, fs = 1 + (o.hot ? 0.6 : 0) + Math.sin(t * 14) * 0.08;
  c.shadowColor = '#ff8a2a'; c.shadowBlur = o.hot ? 18 : 10;
  hgPath(c, () => { c.moveTo(fx, -0.07 * fs); c.quadraticCurveTo(fx + 0.18 * fs, -0.04, fx + 0.26 * fs, 0); c.quadraticCurveTo(fx + 0.18 * fs, 0.04, fx, 0.07 * fs); c.quadraticCurveTo(fx + 0.04, 0, fx, -0.07 * fs); c.closePath(); }, hgLin(c, fx, 0, fx + 0.26, 0, '#ffe27a', '#ff4a1a'), 0.016);
  hgPath(c, () => { c.moveTo(fx, -0.035 * fs); c.quadraticCurveTo(fx + 0.1 * fs, -0.01, fx + 0.14 * fs, 0); c.quadraticCurveTo(fx + 0.1 * fs, 0.01, fx, 0.035 * fs); c.closePath(); }, '#fff6c0', 0.008);
  c.shadowBlur = 0; c.restore();
  hgBall(c, hx, hy, 0.034, '#ffd9b0');
  hgLine(c, 0.13, 0.03, hx, hy, 0.05, '#ff5a30');
  hgSparks(c, o, '#ffb040', 4 + L * 2, 0.3, 0.7);
  if (L >= 4) { c.save(); c.translate(0, -0.05); c.scale(1, 0.4); c.strokeStyle = 'rgba(255,150,40,' + (0.6 + Math.sin(t * 6) * 0.2) + ')'; c.lineWidth = 0.025; circle(c, 0, 0, 0.34); c.stroke(); c.restore(); }
  if (L >= 5) for (const sx of [-1, 1]) hgPath(c, () => { c.moveTo(sx * 0.1, 0.02); c.quadraticCurveTo(sx * 0.42, -0.22 + Math.sin(t * 7) * 0.03, sx * 0.34, 0.1); c.quadraticCurveTo(sx * 0.24, 0.0, sx * 0.1, 0.06); c.closePath(); }, hgLin(c, sx * 0.1, 0, sx * 0.4, -0.1, '#ffe27a', 'rgba(255,90,30,0.8)'), 0.012);
};

/* ===================== LES 9 AUTRES HÉROS ===================== */
// Tient une arme : dessine l'arme dans le repère de la main (tournée vers la cible), puis le bras et la main
function hgHold(c, o, sleeve, skin, weapon, reach) {
  const r = reach || 0.08, hx = 0.16 + o.ax * r, hy = 0.08 + o.ay * r;
  c.save(); c.translate(hx, hy); c.rotate(o.angle); weapon(c); c.restore();
  hgLine(c, 0.14, 0.03, hx, hy, 0.05, sleeve); hgBall(c, hx, hy, 0.034, skin);
  return [hx, hy];
}
function hgRobe(c, top, bot, w, sw) {
  hgPath(c, () => { c.moveTo(-0.14, -0.03); c.quadraticCurveTo(0, -0.08, 0.14, -0.03); c.lineTo(w + sw, 0.32); c.quadraticCurveTo(0, 0.37, -w - sw, 0.32); c.closePath(); }, hgLin(c, -0.2, -0.03, 0.2, 0.34, top, bot));
}
function hgWings(c, o, col, a, spread) {
  c.save(); c.globalCompositeOperation = 'destination-over';   // derrière le héros
  for (const sx of [-1, 1]) hgPath(c, () => { c.moveTo(sx * 0.1, 0.0); c.quadraticCurveTo(sx * (0.3 + spread), -0.3 + Math.sin(o.time * 4) * 0.025, sx * (0.38 + spread), -0.02); c.quadraticCurveTo(sx * 0.3, 0.08, sx * 0.24, 0.12); c.quadraticCurveTo(sx * 0.16, 0.1, sx * 0.1, 0.06); c.closePath(); }, col, 0.012);
  c.restore();
}

/* ---- Marin (eau) ---- */
HERO_ART.hydro = (c, o) => {
  const t = o.time, L = o.level, sw = o.sway * 0.03;
  if (L >= 2) { c.save(); c.translate(0, 0.33); c.scale(1, 0.32); c.strokeStyle = 'rgba(120,210,255,0.75)'; c.lineWidth = 0.024; for (let i = 0; i < 2; i++) { circle(c, 0, 0, 0.26 + ((t * 0.3 + i * 0.5) % 1) * 0.16); c.stroke(); } c.restore(); }
  hgPath(c, () => { c.moveTo(-0.15, -0.04); c.quadraticCurveTo(-0.28 + sw, 0.15, -0.24 + sw * 2, 0.3); c.lineTo(0.24 + sw * 2, 0.3); c.quadraticCurveTo(0.28 + sw, 0.15, 0.15, -0.04); c.closePath(); }, hgLin(c, 0, 0, 0, 0.3, '#ffd24a', '#c99010'));   // ciré
  hgBoots(c, '#2a3a5a');
  hgPath(c, () => { c.moveTo(-0.13, -0.03); c.quadraticCurveTo(0, -0.07, 0.13, -0.03); c.lineTo(0.16, 0.26); c.quadraticCurveTo(0, 0.3, -0.16, 0.26); c.closePath(); }, '#ffffff');
  c.save(); c.beginPath(); c.moveTo(-0.13, -0.03); c.quadraticCurveTo(0, -0.07, 0.13, -0.03); c.lineTo(0.16, 0.26); c.quadraticCurveTo(0, 0.3, -0.16, 0.26); c.closePath(); c.clip(); c.fillStyle = '#2f7ad8'; for (let y = 0; y < 0.34; y += 0.07) c.fillRect(-0.2, y - 0.02, 0.4, 0.035); c.restore();
  hgPath(c, () => { c.moveTo(-0.13, -0.03); c.quadraticCurveTo(0, -0.07, 0.13, -0.03); c.lineTo(0.16, 0.26); c.quadraticCurveTo(0, 0.3, -0.16, 0.26); c.closePath(); }, 'rgba(0,0,0,0)', 0.026);
  hgPath(c, () => { c.moveTo(-0.12, -0.04); c.lineTo(0.12, -0.04); c.lineTo(0.06, 0.04); c.lineTo(-0.06, 0.04); c.closePath(); }, '#e0334a', 0.016);   // foulard
  hgPath(c, () => { c.moveTo(-0.17, -0.1); c.quadraticCurveTo(-0.2, 0.0, -0.1, 0.0); c.lineTo(0.1, 0.0); c.quadraticCurveTo(0.2, 0.0, 0.17, -0.1); c.closePath(); }, '#7a4a20', 0.016);   // cheveux
  hgFace(c, o, -0.17, '#ffd0a0', '#2a5aa0');
  hgPath(c, () => { c.arc(0, -0.23, 0.18, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(0.18, -0.22); c.lineTo(-0.18, -0.22); c.closePath(); }, '#ffffff');
  hgPath(c, () => c.rect(-0.2, -0.235, 0.4, 0.04), '#1f5fa8', 0.018);
  hgBall(c, 0, -0.32, 0.028, '#ffd24a'); c.fillStyle = '#1f5fa8'; c.fillRect(-0.004, -0.34, 0.008, 0.04);
  hgHold(c, o, '#ffffff', '#ffd0a0', (c) => {
    hgLine(c, -0.05, 0, 0.34 + L * 0.012, 0, 0.034, '#d8b060');
    const wx = 0.34 + L * 0.012;
    c.shadowColor = '#5ac8ff'; c.shadowBlur = o.hot ? 14 : 6;
    for (const k of [-1, 0, 1]) hgLine(c, wx, k * 0.075, wx + (k ? 0.1 : 0.15), k * 0.075, 0.026, '#9fe0ff');
    hgLine(c, wx, -0.075, wx, 0.075, 0.026, '#9fe0ff'); c.shadowBlur = 0;
  });
  if (L >= 3) for (let i = 0; i < L - 1; i++) { const a = t * 1.4 + i * 1.7; hgBall(c, Math.cos(a) * 0.32, -0.08 + Math.sin(a) * 0.12, 0.028, '#7ad4ff'); }
  if (L >= 5) hgWings(c, o, 'rgba(110,205,255,0.55)', 0, 0);
};

/* ---- Glacière (glace) ---- */
HERO_ART.cryo = (c, o) => {
  const t = o.time, L = o.level, sw = o.sway * 0.03;
  hgPath(c, () => { c.moveTo(-0.15, -0.04); c.quadraticCurveTo(-0.3 + sw, 0.15, -0.26 + sw * 2, 0.34); c.lineTo(0.26 + sw * 2, 0.34); c.quadraticCurveTo(0.3 + sw, 0.15, 0.15, -0.04); c.closePath(); }, 'rgba(210,245,255,0.9)');
  hgBoots(c, '#5a8ab0');
  hgRobe(c, '#bfeaff', '#4a8fc8', 0.2, sw);
  c.fillStyle = '#ffffff'; for (const [x, y] of [[-0.05, 0.12], [0.08, 0.22], [-0.1, 0.26]]) { star(c, x, y, 0.03); c.fill(); }
  hgPath(c, () => c.rect(-0.19, 0.1, 0.38, 0.035), '#ffffff', 0.016); hgBall(c, 0, 0.118, 0.03, '#7ff3ff');
  // cheveux longs argentés
  hgPath(c, () => { c.moveTo(-0.16, -0.2); c.quadraticCurveTo(-0.24 + sw, -0.04, -0.17 + sw * 2, 0.12); c.lineTo(0.17 + sw * 2, 0.12); c.quadraticCurveTo(0.24 + sw, -0.04, 0.16, -0.2); c.closePath(); }, hgLin(c, 0, -0.2, 0, 0.12, '#ffffff', '#a8d8f0'));
  hgFace(c, o, -0.17, '#e8f6ff', '#2a5a9a');
  for (let i = -3; i <= 3; i++) hgPath(c, () => { c.moveTo(i * 0.05 - 0.03, -0.3); c.lineTo(i * 0.055, -0.34 - (4 - Math.abs(i)) * 0.035 - (L >= 5 ? 0.04 : 0)); c.lineTo(i * 0.05 + 0.03, -0.3); c.closePath(); }, hgLin(c, 0, -0.5, 0, -0.3, '#ffffff', '#8fd8ff'), 0.016);
  hgPath(c, () => c.rect(-0.17, -0.31, 0.34, 0.035), '#bfeaff', 0.016);
  hgHold(c, o, '#bfeaff', '#e8f6ff', (c) => {
    hgLine(c, -0.05, 0, 0.3 + L * 0.015, 0, 0.034, '#7a9ab8');
    const x = 0.32 + L * 0.015, s = 1 + (o.hot ? 0.35 : 0);
    c.shadowColor = '#9fe8ff'; c.shadowBlur = o.hot ? 16 : 8;
    hgPath(c, () => { c.moveTo(x + 0.2 * s, 0); c.lineTo(x, -0.075 * s); c.lineTo(x - 0.025, 0); c.lineTo(x, 0.075 * s); c.closePath(); }, hgLin(c, x, 0, x + 0.2, 0, '#ffffff', '#6ad0ff'), 0.018);
    c.shadowBlur = 0;
  });
  for (let i = 0; i < 6 + L; i++) { const p = (t * 0.4 + i / (6 + L)) % 1; c.globalAlpha = 1 - p; c.fillStyle = '#ffffff'; circle(c, Math.sin(i * 5.1) * 0.35, -0.3 + p * 0.65, 0.014); c.fill(); } c.globalAlpha = 1;
  if (L >= 4) hgWings(c, o, 'rgba(200,245,255,0.6)', 0, 0.02);
};

/* ---- Tempête (foudre) ---- */
HERO_ART.storm = (c, o) => {
  const t = o.time, L = o.level, sw = o.sway * 0.03;
  hgPath(c, () => { c.moveTo(-0.15, -0.04); c.quadraticCurveTo(-0.3 + sw, 0.15, -0.26 + sw * 2, 0.34); c.lineTo(0.26 + sw * 2, 0.34); c.quadraticCurveTo(0.3 + sw, 0.15, 0.15, -0.04); c.closePath(); }, hgLin(c, 0, 0, 0, 0.34, '#4a4fb0', '#1a1a50'));
  hgBoots(c, '#2a2a50');
  hgRobe(c, '#5a60d0', '#262a80', 0.17, sw);
  hgPath(c, () => { c.moveTo(0.02, 0.02); c.lineTo(-0.06, 0.15); c.lineTo(0.0, 0.15); c.lineTo(-0.04, 0.28); c.lineTo(0.08, 0.1); c.lineTo(0.02, 0.1); c.lineTo(0.06, 0.02); c.closePath(); }, '#ffe84a', 0.016);
  hgPath(c, () => c.rect(-0.17, 0.17, 0.34, 0.03), '#ffe84a', 0.014);
  hgFace(c, o, -0.17, '#ffd9b0', '#4a4020');
  for (let i = -3; i <= 3; i++) { const h = 0.12 + (3 - Math.abs(i)) * 0.03 + L * 0.012 + Math.sin(t * 12 + i) * 0.012; hgPath(c, () => { c.moveTo(i * 0.05 - 0.04, -0.28); c.lineTo(i * 0.075, -0.28 - h); c.lineTo(i * 0.05 + 0.04, -0.28); c.closePath(); }, i & 1 ? '#fff8a0' : '#ffd824', 0.014); }
  hgPath(c, () => { c.moveTo(-0.17, -0.17); c.quadraticCurveTo(0, -0.34, 0.17, -0.17); c.quadraticCurveTo(0.1, -0.24, 0, -0.25); c.quadraticCurveTo(-0.1, -0.24, -0.17, -0.17); }, '#ffd824', 0.014);
  hgHold(c, o, '#5a60d0', '#ffd9b0', (c) => {
    const x = 0.3 + L * 0.012, r = 0.07 + (o.hot ? 0.025 : 0);
    c.shadowColor = '#fff060'; c.shadowBlur = o.hot ? 20 : 10;
    hgBall(c, x, 0, r, '#ffe84a', hgVol(c, x, 0, r, '#fff6a0', 0.7));
    c.shadowBlur = 0; c.strokeStyle = '#fffbd0'; c.lineWidth = 0.016;
    for (let i = 0; i < 4; i++) { const a = t * 9 + i * 1.6; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + Math.cos(a) * r * 1.6, Math.sin(a) * r * 1.6); c.lineTo(x + Math.cos(a + 0.4) * r * 2.1, Math.sin(a + 0.4) * r * 2.1); c.stroke(); }
  });
  if (L >= 3) { c.strokeStyle = 'rgba(255,240,100,0.8)'; c.lineWidth = 0.014; for (let i = 0; i < L; i++) { const a = t * 3 + i * 2.1; c.beginPath(); c.moveTo(Math.cos(a) * 0.2, -0.05 + Math.sin(a) * 0.1); c.lineTo(Math.cos(a) * 0.3 + 0.04, -0.1 + Math.sin(a) * 0.16); c.lineTo(Math.cos(a) * 0.36, -0.02 + Math.sin(a) * 0.1); c.stroke(); } }
  if (L >= 5) { hgGlow(c, 0, -0.1, 0.45, '#fff060', 0.25 + Math.sin(t * 8) * 0.1); hgWings(c, o, 'rgba(255,240,120,0.5)', 0, 0.04); }
};

/* ---- Druide (nature) ---- */
HERO_ART.druid = (c, o) => {
  const t = o.time, L = o.level, sw = o.sway * 0.03;
  hgPath(c, () => { c.moveTo(-0.15, -0.04); c.quadraticCurveTo(-0.28 + sw, 0.15, -0.24 + sw * 2, 0.3); c.lineTo(0.24 + sw * 2, 0.3); c.quadraticCurveTo(0.28 + sw, 0.15, 0.15, -0.04); c.closePath(); }, hgLin(c, 0, 0, 0, 0.3, '#8a5a30', '#4a2c14'));
  hgBoots(c, '#5a3a1a');
  hgRobe(c, '#6ad070', '#2a7a3a', 0.18, sw);
  for (const [x, y, a] of [[-0.1, 0.16, -0.6], [0.09, 0.22, 0.5], [0.0, 0.28, 0.1]]) { c.save(); c.translate(x, y); c.rotate(a); hgPath(c, () => c.ellipse(0, 0, 0.022, 0.04, 0, 0, 6.283), '#c8f090', 0.01); c.restore(); }
  hgPath(c, () => c.rect(-0.18, 0.1, 0.36, 0.035), '#c8903a', 0.016);
  hgPath(c, () => { c.moveTo(-0.15, -0.2); c.quadraticCurveTo(-0.22 + sw, 0.0, -0.14 + sw, 0.12); c.lineTo(0.14 + sw, 0.12); c.quadraticCurveTo(0.22 + sw, 0.0, 0.15, -0.2); c.closePath(); }, '#8a4a20', 0.016);
  hgFace(c, o, -0.17, '#ffd9b0', '#2a5a2a');
  for (const sx of [-1, 1]) { hgLine(c, sx * 0.1, -0.3, sx * 0.2, -0.45, 0.025, '#8a5a30'); hgLine(c, sx * 0.17, -0.4, sx * 0.26, -0.42, 0.018, '#8a5a30'); }
  for (let i = -2; i <= 2; i++) { c.save(); c.translate(i * 0.07, -0.3 - (2 - Math.abs(i)) * 0.012); c.rotate(i * 0.4); hgPath(c, () => c.ellipse(0, -0.03, 0.03, 0.055, 0, 0, 6.283), i & 1 ? '#8ae070' : '#4aa850', 0.014); c.restore(); }
  if (L >= 3) for (const [x, col] of [[-0.12, '#ff8ac0'], [0.12, '#ffd24a']]) hgBall(c, x, -0.31, 0.022, col);
  hgHold(c, o, '#6ad070', '#ffd9b0', (c) => {
    hgLine(c, -0.05, 0, 0.32 + L * 0.015, 0, 0.04, '#7a4a20');
    const x = 0.34 + L * 0.015; c.strokeStyle = '#4aa850'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(x - 0.12, 0); c.bezierCurveTo(x - 0.06, -0.05, x - 0.02, 0.05, x + 0.02, 0); c.stroke();
    c.shadowColor = '#b8ff90'; c.shadowBlur = o.hot ? 16 : 8; hgBall(c, x + 0.04, 0, 0.06 + (o.hot ? 0.02 : 0), '#9aff7a'); c.shadowBlur = 0;
  });
  for (let i = 0; i < 3 + L; i++) { const p = (t * 0.35 + i / (3 + L)) % 1; c.globalAlpha = 1 - p; c.save(); c.translate(Math.sin(i * 4.3 + t) * 0.34, 0.3 - p * 0.7); c.rotate(t * 2 + i); hgPath(c, () => c.ellipse(0, 0, 0.012, 0.024, 0, 0, 6.283), '#7ae070', 0.006); c.restore(); } c.globalAlpha = 1;
  if (L >= 5) hgWings(c, o, 'rgba(110,220,110,0.55)', 0, 0.03);
};

/* ---- Golem (terre) ---- */
HERO_ART.golem = (c, o) => {
  const t = o.time, L = o.level;
  if (L >= 5) for (const [x, y, a] of [[-0.14, -0.12, -0.5], [0.0, -0.18, 0.0], [0.14, -0.12, 0.5]]) { c.save(); c.translate(x, y); c.rotate(a); hgPath(c, () => { c.moveTo(-0.035, 0); c.lineTo(0, -0.16); c.lineTo(0.035, 0); c.closePath(); }, hgLin(c, 0, -0.16, 0, 0, '#a8ffd0', '#2aa870'), 0.016); c.restore(); }
  for (const sx of [-1, 1]) hgPath(c, () => c.roundRect ? c.roundRect(sx * 0.1 - 0.06, 0.2, 0.12, 0.13, 0.03) : c.rect(sx * 0.1 - 0.06, 0.2, 0.12, 0.13), hgLin(c, 0, 0.2, 0, 0.33, '#a08a70', '#6a5a46'));
  hgPath(c, () => { c.moveTo(-0.21, -0.04); c.lineTo(0.21, -0.04); c.lineTo(0.27, 0.24); c.lineTo(-0.27, 0.24); c.closePath(); }, hgLin(c, -0.2, -0.04, 0.2, 0.24, '#b8a088', '#6a5642'));
  c.strokeStyle = 'rgba(40,24,10,0.55)'; c.lineWidth = 0.014; c.beginPath(); c.moveTo(-0.1, -0.03); c.lineTo(-0.14, 0.12); c.lineTo(-0.06, 0.24); c.moveTo(0.12, -0.03); c.lineTo(0.06, 0.1); c.lineTo(0.14, 0.24); c.stroke();
  c.save(); c.shadowColor = '#7aff9a'; c.shadowBlur = 8 + Math.sin(t * 3) * 3; hgPath(c, () => { c.moveTo(0, 0.0); c.lineTo(0.05, 0.08); c.lineTo(0, 0.17); c.lineTo(-0.05, 0.08); c.closePath(); }, '#7aff9a', 0.014); c.restore();
  for (const sx of [-1, 1]) { hgBall(c, sx * 0.24, 0.0, 0.085, '#a89078'); c.fillStyle = '#58c46a'; c.beginPath(); c.ellipse(sx * 0.24, -0.06, 0.06, 0.025, 0, 0, 6.283); c.fill(); }
  hgPath(c, () => { c.moveTo(-0.14, -0.1); c.lineTo(-0.12, -0.3); c.lineTo(0.12, -0.3); c.lineTo(0.14, -0.1); c.lineTo(0.08, -0.06); c.lineTo(-0.08, -0.06); c.closePath(); }, hgLin(c, -0.14, -0.3, 0.14, -0.06, '#c4aa90', '#7a6450'));
  c.fillStyle = '#58c46a'; c.beginPath(); c.ellipse(0.04, -0.3, 0.07, 0.025, 0, 0, 6.283); c.fill();
  const glow = o.hot ? 1 : 0.8;
  for (const sx of [-1, 1]) { c.save(); c.shadowColor = '#7aff9a'; c.shadowBlur = 8; c.fillStyle = 'rgba(160,255,190,' + glow + ')'; c.beginPath(); c.ellipse(sx * 0.055, -0.2, 0.03, 0.022, 0, 0, 6.283); c.fill(); c.restore(); }
  c.strokeStyle = HG_INK; c.lineWidth = 0.016; c.beginPath(); c.moveTo(-0.05, -0.12); c.lineTo(0.05, -0.12); c.stroke();
  hgHold(c, o, '#a89078', '#b8a088', (c) => {
    hgLine(c, -0.06, 0, 0.3 + L * 0.015, 0, 0.05, '#7a5a30');
    const x = 0.28 + L * 0.015;
    hgPath(c, () => c.rect(x, -0.1, 0.17, 0.2), hgLin(c, x, -0.1, x + 0.17, 0.1, '#c4aa90', '#6a5642'), 0.024);
    if (L >= 3) { c.fillStyle = '#7aff9a'; c.fillRect(x + 0.05, -0.03, 0.07, 0.06); }
    if (o.hot) { c.strokeStyle = '#fff2c0'; c.lineWidth = 0.02; c.strokeRect(x, -0.1, 0.17, 0.2); }
  }, 0.1);
  if (L >= 2) for (let i = 0; i < 4; i++) { const a = t * 1.2 + i * 1.57; hgPath(c, () => c.rect(Math.cos(a) * 0.36 - 0.02, 0.28 + Math.sin(a) * 0.05 - 0.02, 0.04, 0.04), '#a89078', 0.01); }
};

/* ---- Ombre (ninja) ---- */
HERO_ART.ninja = (c, o) => {
  const t = o.time, L = o.level, sw = o.sway * 0.03;
  if (L >= 3) { c.save(); c.globalAlpha = 0.22; c.translate(-0.26 + Math.sin(t * 2) * 0.02, 0); c.fillStyle = '#8a6aff'; c.beginPath(); c.ellipse(0, 0.1, 0.13, 0.25, 0, 0, 6.283); c.fill(); circle(c, 0, -0.2, 0.15); c.fill(); c.restore(); }
  const tail = Math.sin(t * 5) * 0.04;
  hgPath(c, () => { c.moveTo(-0.12, -0.28); c.quadraticCurveTo(-0.34, -0.3 + tail, -0.42 + tail, -0.22 - tail); c.quadraticCurveTo(-0.3, -0.24, -0.14, -0.22); c.closePath(); }, '#8a6aff', 0.016);
  hgBoots(c, '#1a1530');
  hgPath(c, () => { c.moveTo(-0.13, -0.03); c.quadraticCurveTo(0, -0.07, 0.13, -0.03); c.lineTo(0.15, 0.26); c.quadraticCurveTo(0, 0.3, -0.15, 0.26); c.closePath(); }, hgLin(c, -0.13, 0, 0.13, 0.28, '#4a3f78', '#1a1530'));
  hgPath(c, () => c.rect(-0.16, 0.14, 0.32, 0.05), '#8a6aff', 0.016);
  hgPath(c, () => { c.moveTo(-0.1, -0.04); c.lineTo(0.12, 0.14); c.lineTo(0.08, 0.17); c.lineTo(-0.12, -0.01); c.closePath(); }, '#c8c0e0', 0.012);
  const sc = Math.sin(t * 4) * 0.03;
  hgPath(c, () => { c.moveTo(0.06, -0.02); c.quadraticCurveTo(0.22, 0.0 + sc, 0.3, -0.08 + sc * 2); c.lineTo(0.28, 0.0 + sc * 2); c.quadraticCurveTo(0.18, 0.06, 0.08, 0.03); c.closePath(); }, '#8a6aff', 0.014);
  hgBall(c, 0, -0.17, 0.165, '#2a2248');
  hgPath(c, () => { c.moveTo(-0.15, -0.2); c.quadraticCurveTo(0, -0.24, 0.15, -0.2); c.lineTo(0.145, -0.1); c.quadraticCurveTo(0, -0.07, -0.145, -0.1); c.closePath(); }, '#ffe0c0', 0.012);
  const k = Math.sin(t * 1.3) > 0.985 ? 0.2 : 1;
  for (const sx of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(sx * 0.06, -0.15, 0.036, 0.034 * k, sx * -0.18, 0, 6.283); c.fill(); c.fillStyle = '#8a4aff'; circle(c, sx * 0.06 + o.ax * 0.01, -0.15 + o.ay * 0.01, 0.017); c.fill(); c.fillStyle = '#14101e'; circle(c, sx * 0.06 + o.ax * 0.01, -0.15 + o.ay * 0.01, 0.009); c.fill(); c.strokeStyle = HG_INK; c.lineWidth = 0.016; c.beginPath(); c.moveTo(sx * 0.1, -0.2 + sx * 0.02); c.lineTo(sx * 0.025, -0.19 - sx * 0.02); c.stroke(); }
  hgPath(c, () => c.rect(-0.17, -0.25, 0.34, 0.045), '#5a4aa8', 0.016);
  hgPath(c, () => c.rect(-0.05, -0.25, 0.1, 0.045), '#c8c0e0', 0.01);
  hgHold(c, o, '#4a3f78', '#ffe0c0', (c) => {
    c.shadowColor = '#b8a0ff'; c.shadowBlur = o.hot ? 14 : 4;
    hgPath(c, () => { c.moveTo(0.03, -0.022); c.lineTo(0.3 + L * 0.015, 0); c.lineTo(0.03, 0.022); c.closePath(); }, hgLin(c, 0, 0, 0.3, 0, '#ffffff', '#9a90c0'), 0.016);
    c.shadowBlur = 0; hgPath(c, () => c.rect(-0.05, -0.014, 0.08, 0.028), '#3a2a60', 0.014); hgPath(c, () => c.rect(0.025, -0.06, 0.02, 0.12), '#8a6aff', 0.012);
  });
  if (L >= 2) for (let i = 0; i < Math.min(L, 4); i++) { const a = t * 2.2 + i * (6.283 / Math.min(L, 4)); c.save(); c.translate(Math.cos(a) * 0.34, -0.1 + Math.sin(a) * 0.12); c.rotate(t * 8); hgPath(c, () => { for (let j = 0; j < 4; j++) { const q = j * 1.571; c.lineTo(Math.cos(q) * 0.045, Math.sin(q) * 0.045); c.lineTo(Math.cos(q + 0.785) * 0.016, Math.sin(q + 0.785) * 0.016); } c.closePath(); }, '#c8c0e0', 0.01); c.restore(); }
  if (L >= 5) hgSparks(c, o, '#b8a0ff', 8, 0.3, 0.65);
};

/* ---- Lumière (paladin) ---- */
HERO_ART.paladin = (c, o) => {
  const t = o.time, L = o.level, sw = o.sway * 0.03;
  hgWings(c, o, 'rgba(255,250,210,' + (0.55 + L * 0.07) + ')', 0, L * 0.02);
  hgPath(c, () => { c.moveTo(-0.16, -0.04); c.quadraticCurveTo(-0.3 + sw, 0.15, -0.26 + sw * 2, 0.35); c.lineTo(0.26 + sw * 2, 0.35); c.quadraticCurveTo(0.3 + sw, 0.15, 0.16, -0.04); c.closePath(); }, hgLin(c, 0, 0, 0, 0.35, '#ffffff', '#d8c880'));
  hgBoots(c, '#c8a850');
  hgPath(c, () => { c.moveTo(-0.15, -0.03); c.quadraticCurveTo(0, -0.08, 0.15, -0.03); c.lineTo(0.18, 0.28); c.quadraticCurveTo(0, 0.33, -0.18, 0.28); c.closePath(); }, hgLin(c, -0.15, 0, 0.15, 0.3, '#ffffff', '#c8b890'));
  hgPath(c, () => { c.moveTo(-0.045, 0.0); c.lineTo(0.045, 0.0); c.lineTo(0.045, 0.08); c.lineTo(0.09, 0.08); c.lineTo(0.09, 0.14); c.lineTo(0.045, 0.14); c.lineTo(0.045, 0.24); c.lineTo(-0.045, 0.24); c.lineTo(-0.045, 0.14); c.lineTo(-0.09, 0.14); c.lineTo(-0.09, 0.08); c.lineTo(-0.045, 0.08); c.closePath(); }, '#ffd24a', 0.014);
  hgPath(c, () => c.rect(-0.18, 0.2, 0.36, 0.03), '#ffd24a', 0.014);
  for (const sx of [-1, 1]) hgBall(c, sx * 0.17, 0.0, 0.07, '#ffd24a');
  hgPath(c, () => { c.moveTo(-0.15, -0.2); c.quadraticCurveTo(-0.2 + sw, 0.0, -0.13, 0.04); c.lineTo(0.13, 0.04); c.quadraticCurveTo(0.2 + sw, 0.0, 0.15, -0.2); c.closePath(); }, '#ffe27a', 0.016);
  hgFace(c, o, -0.17, '#ffe0c0', '#c89020');
  hgPath(c, () => { c.moveTo(-0.17, -0.2); c.quadraticCurveTo(-0.05, -0.36, 0.08, -0.3); c.quadraticCurveTo(0.14, -0.27, 0.17, -0.2); c.quadraticCurveTo(0.1, -0.25, 0, -0.24); c.quadraticCurveTo(-0.1, -0.23, -0.17, -0.2); }, '#ffe27a', 0.014);
  c.save(); c.shadowColor = '#fff2a0'; c.shadowBlur = 10; c.strokeStyle = '#ffe24a'; c.lineWidth = 0.032; c.beginPath(); c.ellipse(0, -0.4 + Math.sin(t * 3) * 0.012, 0.14, 0.04, 0, 0, 6.283); c.stroke(); c.restore();
  hgHold(c, o, '#ffffff', '#ffe0c0', (c) => {
    hgLine(c, -0.05, 0, 0.28 + L * 0.015, 0, 0.04, '#c8a850');
    const x = 0.3 + L * 0.015, r = 0.075 + (o.hot ? 0.025 : 0);
    c.shadowColor = '#fff2a0'; c.shadowBlur = o.hot ? 20 : 10;
    for (let i = 0; i < 8; i++) { const a = i * 0.785 + t; hgLine(c, x + Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, x + Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5, 0.014, '#fff2a0'); }
    hgBall(c, x, 0, r, '#ffd24a', hgVol(c, x, 0, r, '#ffe27a', 0.7)); c.shadowBlur = 0;
  });
  if (L >= 4) hgSparks(c, o, '#fff2a0', 7, 0.3, 0.7);
};

/* ---- Pirate (or) ---- */
HERO_ART.pirate = (c, o) => {
  const t = o.time, L = o.level, sw = o.sway * 0.03;
  hgPath(c, () => { c.moveTo(-0.15, -0.04); c.quadraticCurveTo(-0.3 + sw, 0.15, -0.26 + sw * 2, 0.34); c.lineTo(0.26 + sw * 2, 0.34); c.quadraticCurveTo(0.3 + sw, 0.15, 0.15, -0.04); c.closePath(); }, hgLin(c, 0, 0, 0, 0.34, '#c8302a', '#6a1010'));
  hgPath(c, () => c.rect(-0.27 + sw * 2, 0.3, 0.54, 0.04), '#ffd24a', 0.012);
  hgBoots(c, '#3a2410');
  hgPath(c, () => { c.moveTo(-0.14, -0.03); c.quadraticCurveTo(0, -0.07, 0.14, -0.03); c.lineTo(0.17, 0.27); c.quadraticCurveTo(0, 0.31, -0.17, 0.27); c.closePath(); }, hgLin(c, -0.14, 0, 0.14, 0.3, '#f4ecd8', '#b8a880'));
  hgPath(c, () => { c.moveTo(-0.14, -0.03); c.lineTo(-0.04, -0.03); c.lineTo(0.02, 0.26); c.lineTo(-0.17, 0.27); c.closePath(); }, '#a02424', 0.016);
  hgPath(c, () => { c.moveTo(0.14, -0.03); c.lineTo(0.04, -0.03); c.lineTo(-0.02, 0.26); c.lineTo(0.17, 0.27); c.closePath(); }, '#a02424', 0.016);
  for (let i = 0; i < 3; i++) { hgBall(c, -0.07, 0.03 + i * 0.07, 0.016, '#ffd24a'); hgBall(c, 0.07, 0.03 + i * 0.07, 0.016, '#ffd24a'); }
  hgPath(c, () => c.rect(-0.17, 0.2, 0.34, 0.04), '#4a2a10', 0.014); hgPath(c, () => c.rect(-0.03, 0.2, 0.06, 0.04), '#ffd24a', 0.01);
  hgFace(c, o, -0.17, '#f0c090', '#4a2a10');
  c.fillStyle = 'rgba(70,40,20,0.55)'; c.beginPath(); c.ellipse(0, -0.065, 0.06, 0.028, 0, 0, Math.PI); c.fill();   // barbe naissante
  hgPath(c, () => c.ellipse(-0.058, -0.162, 0.04, 0.036, 0, 0, 6.283), '#1a1018', 0.012);
  hgLine(c, -0.1, -0.2, 0.15, -0.28, 0.014, '#1a1018');
  hgPath(c, () => { c.moveTo(-0.27, -0.24); c.quadraticCurveTo(-0.2, -0.3, -0.1, -0.4); c.quadraticCurveTo(0, -0.46, 0.1, -0.4); c.quadraticCurveTo(0.2, -0.3, 0.27, -0.24); c.quadraticCurveTo(0, -0.18, -0.27, -0.24); c.closePath(); }, hgLin(c, 0, -0.46, 0, -0.2, '#3a2a48', '#1a1224'));
  hgPath(c, () => { c.moveTo(-0.27, -0.24); c.quadraticCurveTo(0, -0.18, 0.27, -0.24); c.lineTo(0.25, -0.27); c.quadraticCurveTo(0, -0.22, -0.25, -0.27); c.closePath(); }, '#ffd24a', 0.012);
  c.fillStyle = '#fff'; circle(c, 0, -0.34, 0.032); c.fill(); c.fillStyle = HG_INK; circle(c, -0.011, -0.34, 0.008); c.fill(); circle(c, 0.011, -0.34, 0.008); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 0.016; c.beginPath(); c.moveTo(-0.05, -0.29); c.lineTo(0.05, -0.31); c.moveTo(-0.05, -0.31); c.lineTo(0.05, -0.29); c.stroke();
  hgHold(c, o, '#a02424', '#f0c090', (c) => {
    c.shadowColor = '#ffffff'; c.shadowBlur = o.hot ? 12 : 0;
    const l = 0.34 + L * 0.015;
    c.lineCap = 'round'; c.strokeStyle = HG_INK; c.lineWidth = 0.06; c.beginPath(); c.moveTo(0.04, 0); c.quadraticCurveTo(l * 0.7, -0.1, l, 0.03); c.stroke();
    c.strokeStyle = '#e8eefc'; c.lineWidth = 0.034; c.stroke(); c.shadowBlur = 0;
    hgPath(c, () => c.rect(0.0, -0.07, 0.04, 0.14), '#ffd24a', 0.014); hgLine(c, -0.07, 0, 0.0, 0, 0.032, '#7a4a20');
  });
  if (L >= 3) { const px = 0.17 + Math.sin(t * 2) * 0.01, py = -0.07; hgBall(c, px, py, 0.05, '#e0334a'); hgPath(c, () => { c.moveTo(px + 0.03, py - 0.01); c.lineTo(px + 0.1, py - 0.03); c.lineTo(px + 0.04, py + 0.02); c.closePath(); }, '#2fa04a', 0.012); hgBall(c, px - 0.015, py - 0.03, 0.03, '#ff5a50'); hgPath(c, () => { c.moveTo(px - 0.04, py - 0.04); c.lineTo(px - 0.075, py - 0.03); c.lineTo(px - 0.04, py - 0.02); c.closePath(); }, '#ffd24a', 0.01); }
  if (L >= 2) for (let i = 0; i < L + 1; i++) { const p = (t * 0.5 + i / (L + 1)) % 1; c.globalAlpha = 1 - p; hgBall(c, Math.sin(i * 3.7) * 0.32, 0.2 - p * 0.55, 0.024, '#ffd24a'); } c.globalAlpha = 1;
};

/* ---- Sage du vent ---- */
HERO_ART.wind = (c, o) => {
  const t = o.time, L = o.level, sw = o.sway * 0.04;
  c.strokeStyle = 'rgba(220,255,240,0.65)'; c.lineWidth = 0.016; c.lineCap = 'round';
  for (let i = 0; i < 2 + Math.ceil(L / 2); i++) { const a = t * 2 + i * 2.2; c.beginPath(); c.ellipse(0, 0.0 + i * 0.05, 0.34 - i * 0.03, 0.09, 0, a, a + 2.2); c.stroke(); }
  hgPath(c, () => { c.moveTo(-0.15, -0.04); c.quadraticCurveTo(-0.32 + sw, 0.15, -0.3 + sw * 2, 0.32); c.lineTo(0.3 + sw * 2, 0.32); c.quadraticCurveTo(0.32 + sw, 0.15, 0.15, -0.04); c.closePath(); }, hgLin(c, 0, 0, 0, 0.32, '#e8fff4', '#8ad8c0'));
  hgBoots(c, '#3a8a7a');
  hgRobe(c, '#5ad0b8', '#1f7a6a', 0.18, sw);
  hgPath(c, () => { c.moveTo(-0.17, 0.1); c.quadraticCurveTo(0, 0.2, 0.17, 0.1); c.lineTo(0.17, 0.14); c.quadraticCurveTo(0, 0.24, -0.17, 0.14); c.closePath(); }, '#ffffff', 0.014);
  hgBall(c, 0, 0.16, 0.026, '#ffd24a');
  const rb = Math.sin(t * 3) * 0.04;
  hgPath(c, () => { c.moveTo(-0.1, -0.02); c.quadraticCurveTo(-0.3, -0.04 + rb, -0.36, 0.1 + rb * 2); c.lineTo(-0.32, 0.12 + rb * 2); c.quadraticCurveTo(-0.26, 0.02 + rb, -0.1, 0.02); c.closePath(); }, '#ffffff', 0.014);   // écharpe
  hgPath(c, () => { c.moveTo(-0.15, -0.2); c.quadraticCurveTo(-0.22 - sw, -0.04, -0.14, 0.0); c.lineTo(0.14, 0.0); c.quadraticCurveTo(0.22 - sw, -0.04, 0.15, -0.2); c.closePath(); }, '#e8fff4', 0.016);
  hgFace(c, o, -0.17, '#ffdcc0', '#2a8a6a');
  for (let i = 0; i < 5; i++) { c.save(); c.translate(-0.08 + i * 0.05, -0.31); c.rotate(-0.5 + i * 0.25 + Math.sin(t * 3 + i) * 0.04); hgPath(c, () => c.ellipse(0, -0.08 - (i === 2 ? 0.02 : 0), 0.026, 0.1, 0, 0, 6.283), i & 1 ? '#ffffff' : '#7ae8d0', 0.014); c.restore(); }
  hgPath(c, () => c.rect(-0.16, -0.32, 0.32, 0.04), '#ffd24a', 0.014);
  hgHold(c, o, '#5ad0b8', '#ffdcc0', (c) => {
    const x = 0.14 + L * 0.01, sp = 0.85 + (o.hot ? 0.15 : 0);
    hgPath(c, () => { c.moveTo(0, 0); c.arc(0, 0, 0.3 + L * 0.015, -sp, sp); c.closePath(); }, hgLin(c, 0, 0, 0.3, 0, '#ffffff', '#8ae8d0'), 0.02);
    c.strokeStyle = 'rgba(40,120,100,0.6)'; c.lineWidth = 0.01; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * sp * 0.4) * (0.3 + L * 0.015), Math.sin(i * sp * 0.4) * (0.3 + L * 0.015)); c.stroke(); }
    if (o.hot) { c.shadowColor = '#aef0d0'; c.shadowBlur = 16; c.strokeStyle = '#ffffff'; c.lineWidth = 0.014; c.stroke(); c.shadowBlur = 0; }
  });
  if (L >= 4) hgWings(c, o, 'rgba(200,255,235,0.55)', 0, 0.04);
  hgSparks(c, o, '#e8fff4', 3 + L, 0.34, 0.6);
};
