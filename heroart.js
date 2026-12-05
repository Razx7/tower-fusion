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
  if (!lw || lw >= 0.02) {   // ombre portée « cel » en bas à droite, découpée dans la forme
    c.save(); c.clip();
    c.beginPath(); c.rect(-1, -1, 2, 2); c.translate(-0.028, -0.036); fn();
    c.setTransform(c.getTransform().translate(0.028, 0.036));
    c.fillStyle = 'rgba(30,10,60,0.2)'; c.fill('evenodd');
    c.restore();
    c.beginPath(); fn();
  }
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
function hgBall(c, x, y, r, col, fill) {
  hgPath(c, () => c.arc(x, y, r, 0, 6.283), fill || hgVol(c, x, y, r, col));
  if (r > 0.028) { c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.14, -0.6, 0, 6.283); c.fill(); }
}
// opts : iris (couleur des yeux), brow ('dur' | 'doux' | 'calme' | 'malin'), smirk
function hgFace(c, o, y, skin, opts) {
  opts = opts || {};
  const k = Math.sin(o.time * 1.3) > 0.985 ? 0.12 : 1;   // clignement
  hgBall(c, 0, y, 0.165, skin);
  c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.ellipse(-0.06, y - 0.1, 0.05, 0.022, -0.5, 0, 6.283); c.fill();
  for (const sx of [-1, 1]) {
    c.fillStyle = 'rgba(255,100,120,0.32)'; c.beginPath(); c.ellipse(sx * 0.105, y + 0.055, 0.028, 0.017, 0, 0, 6.283); c.fill();
    const ex = sx * 0.058, ey = y + 0.008;
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, 0.033, 0.044 * k, 0, 0, 6.283); c.fill();
    if (k > 0.5) {
      const px = ex + o.ax * 0.01, py = ey + o.ay * 0.014;
      c.fillStyle = opts.iris || '#3a5aa0'; c.beginPath(); c.ellipse(px, py, 0.026, 0.034, 0, 0, 6.283); c.fill();
      c.fillStyle = '#14101e'; circle(c, px, py, 0.014); c.fill();
      c.fillStyle = '#fff'; circle(c, px - 0.009, py - 0.014, 0.0085); c.fill(); circle(c, px + 0.008, py + 0.012, 0.004); c.fill();
    }
    c.lineWidth = 0.016; c.strokeStyle = HG_INK; c.lineCap = 'round'; c.beginPath(); c.ellipse(ex, ey, 0.033, 0.044 * k, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();   // paupière
    // sourcil
    const by = y - 0.058, tilt = ({ dur: 0.35, doux: -0.12, calme: 0.0, malin: 0.45 })[opts.brow || 'doux'] * sx;
    c.lineWidth = 0.02; c.beginPath(); c.moveTo(ex - 0.03, by - tilt * 0.06); c.lineTo(ex + 0.03, by + tilt * 0.06); c.stroke();
  }
  c.strokeStyle = 'rgba(80,30,20,0.5)'; c.lineWidth = 0.012; c.beginPath(); c.arc(0, y + 0.04, 0.012, 0.3, 2.8); c.stroke();   // nez
  c.strokeStyle = HG_INK; c.lineWidth = 0.014; c.beginPath();
  if (o.hot) { c.fillStyle = '#7a1a2a'; c.ellipse(0, y + 0.092, 0.026, 0.019, 0, 0, 6.283); c.fill(); c.stroke(); }
  else if (opts.smirk) { c.moveTo(-0.025, y + 0.088); c.quadraticCurveTo(0.01, y + 0.1, 0.04, y + 0.075); c.stroke(); }
  else { c.arc(0, y + 0.078, 0.026, 0.25, 2.9); c.stroke(); }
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
  const bob = Math.sin(time * 3) * 0.012;
  softShadow(c, x, y + s * 0.33, s * 0.3, s * 0.1, 0.55);
  hgGlow(c, x, y + s * 0.05, s * (0.5 + level * 0.06), d.color, 0.16 + level * 0.04 + Math.sin(time * 3) * 0.03);
  if (lvFx > 0) { c.strokeStyle = 'rgba(255,240,150,' + lvFx + ')'; c.lineWidth = 3; circle(c, x, y, s * (0.9 - lvFx * 0.35)); c.stroke(); }
  c.save(); c.translate(x, y + bob * s); c.scale(s, s);
  art(c, { level, time, angle, ax: Math.cos(angle), ay: Math.sin(angle), hot: flash > 0, flash, col: d.color, sway: Math.sin(time * 3.2) });
  c.restore();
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
  hgFace(c, o, -0.17, '#ffd9b0', { iris: '#3a7ad8', brow: 'dur' });
  hgPath(c, () => { c.arc(0, -0.19, 0.18, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(0.17, -0.2); c.lineTo(-0.17, -0.2); c.closePath(); }, hgLin(c, -0.17, -0.37, 0.17, -0.19, '#f6f8ff', '#8a96b4'));
  hgPath(c, () => { c.rect(-0.18, -0.215, 0.36, 0.035); }, '#ffcb3d', 0.02);
  for (const sx of [-1, 1]) hgPath(c, () => { c.moveTo(sx * 0.17, -0.2); c.lineTo(sx * 0.19, -0.08); c.lineTo(sx * 0.13, -0.1); c.lineTo(sx * 0.14, -0.2); c.closePath(); }, '#aab4cc', 0.02);
  const pl = Math.sin(t * 5) * 0.02, ps = 0.1 + L * 0.02;
  hgPath(c, () => { c.moveTo(0.03, -0.37); c.quadraticCurveTo(0.16, -0.37 - ps + pl, 0.26 + pl * 2, -0.24 - ps * 0.3); c.quadraticCurveTo(0.14, -0.3, 0.03, -0.32); c.closePath(); }, hgLin(c, 0, -0.5, 0.2, -0.3, '#ff5a70', '#b01c3a'));
  if (L >= 4) for (const sx of [-1, 1]) { hgPath(c, () => { c.moveTo(sx * 0.16, -0.27); c.quadraticCurveTo(sx * 0.3, -0.47, sx * 0.4, -0.42); c.quadraticCurveTo(sx * 0.34, -0.36, sx * 0.3, -0.33); c.quadraticCurveTo(sx * 0.3, -0.27, sx * 0.24, -0.25); c.quadraticCurveTo(sx * 0.24, -0.22, sx * 0.17, -0.2); c.closePath(); }, hgLin(c, 0, -0.45, 0, -0.2, '#ffffff', '#c8d6f0'), 0.018); }
  if (L >= 5) { hgPath(c, () => { c.moveTo(-0.13, -0.335); for (let i = 0; i < 5; i++) { c.lineTo(-0.13 + i * 0.05, -0.335 - (i & 1 ? 0 : 0.06)); c.lineTo(-0.105 + i * 0.05, -0.335); } c.closePath(); }, '#ffd24a', 0.018); hgGlow(c, 0, -0.4, 0.2, '#fff2a0', 0.5 + Math.sin(t * 4) * 0.2); }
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
  hgFace(c, o, -0.17, '#ffd9b0', { iris: '#2fa04a', brow: 'doux' });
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
  hgFace(c, o, -0.17, '#ffe2c8', { iris: '#8a5af0', brow: 'calme' });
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
  hgFace(c, o, -0.17, '#f0c090', { iris: '#7a4a20', brow: 'doux', smirk: true });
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
  hgFace(c, o, -0.17, '#ffd0a0', { iris: '#e08a20', brow: 'malin', smirk: true });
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
