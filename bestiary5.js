'use strict';
/* =====================================================================
   BESTIAIRE 5 — quatre créatures « universelles » (elles peuvent apparaître sur n'importe quelle carte)
   Soigneur   : soigne les ennemis proches (anneau vert)         → CONFIG.enemies.guerisseur.heals
   Capitaine  : accélère les ennemis proches (bannière)          → .haste
   Furie      : de plus en plus rapide à mesure qu'elle est touchée → .enrage
   Mastodonte : énorme bloc de PV et d'armure, lent
   Les pouvoirs sont gérés dans update() (game.js).
   ===================================================================== */
Object.assign(ENEMY_ART, {
  /* ---- Soigneur : petit moine à capuche, croix verte qui brille au-dessus de la tête ---- */
  guerisseur(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), robe = p.k('#f4efe0');
    c.save(); c.translate(0, -bz2Bob(p, 0.1)); c.scale(f, 1);
    if (!bzLite() && !p.frozen) { const k = 0.5 + 0.5 * Math.sin(T * 4 + p.ph); bzGlow(c, 0, -r * 0.9, r * (0.9 + k * 0.4), '#5fe0a0', 0.35 + k * 0.2); }
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.75, r * 0.85); c.quadraticCurveTo(-r * 0.9, -r * 0.1, -r * 0.4, -r * 0.55); c.lineTo(r * 0.4, -r * 0.55); c.quadraticCurveTo(r * 0.9, -r * 0.1, r * 0.75, r * 0.85); c.closePath(); }, robe, 0, r * 0.1, r * 0.9, lw);
    c.fillStyle = col; c.beginPath(); c.moveTo(-r * 0.2, r * 0.85); c.lineTo(0, -r * 0.2); c.lineTo(r * 0.2, r * 0.85); c.closePath(); c.fill(); c.lineWidth = lw * 0.6; c.strokeStyle = INK; c.stroke();
    bzBody(c, () => { c.beginPath(); c.arc(0, -r * 0.55, r * 0.55, 0, TAU); }, p.k('#ffd9b0'), 0, -r * 0.55, r * 0.55, lw);
    c.beginPath(); c.arc(0, -r * 0.62, r * 0.62, Math.PI * 0.95, Math.PI * 2.05); c.lineTo(r * 0.5, -r * 0.5); c.quadraticCurveTo(0, -r * 0.95, -r * 0.5, -r * 0.5); c.closePath(); inked(c, robe, lw);
    bz2Eye(c, p, -r * 0.2, -r * 0.5, r * 0.15, '#2a6a4a'); bz2Eye(c, p, r * 0.2, -r * 0.5, r * 0.15, '#2a6a4a');
    bzMouth(c, p, 0, -r * 0.27, r * 0.14, 'smile'); bzBlush(c, -r * 0.34, -r * 0.34, r * 0.1); bzBlush(c, r * 0.34, -r * 0.34, r * 0.1);
    const by = -r * 1.5 - Math.sin(T * 3 + p.ph) * r * 0.06;       // croix verte flottante
    c.save(); c.translate(0, by); c.rotate(Math.sin(T * 2 + p.ph) * 0.12); c.beginPath(); c.rect(-r * 0.09, -r * 0.3, r * 0.18, r * 0.6); c.rect(-r * 0.3, -r * 0.09, r * 0.6, r * 0.18); inked(c, '#5fe0a0', lw * 0.8); c.restore();
    c.restore();
  },

  /* ---- Capitaine : armure, casque à plume rouge, bannière sur le dos ---- */
  capitaine(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), steel = p.k('#aab4c8'), wave = Math.sin(T * 6 + p.ph);
    c.save(); c.translate(0, -bz2Bob(p, 0.07)); c.scale(f, 1);
    c.beginPath(); c.moveTo(-r * 0.45, r * 0.3); c.lineTo(-r * 0.5, -r * 1.45); c.lineWidth = lw * 1.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = lw * 0.5; c.strokeStyle = '#d9b04a'; c.stroke();
    c.beginPath(); c.moveTo(-r * 0.5, -r * 1.42); c.quadraticCurveTo(-r * 1.1, -r * (1.3 - wave * 0.12), -r * 1.5, -r * 1.2 + wave * r * 0.1); c.lineTo(-r * 1.25, -r * 0.95 + wave * r * 0.1); c.quadraticCurveTo(-r * 0.9, -r * 1.0, -r * 0.5, -r * 0.9); c.closePath(); inked(c, col, lw * 0.9);
    leg(c, p, -r * 0.28, r * 0.55, r * 0.42, 0, p.k('#5a4a6a')); leg(c, p, r * 0.2, r * 0.58, r * 0.4, 2.5, p.k('#5a4a6a'));
    bzBody(c, () => { c.beginPath(); c.ellipse(0, r * 0.1, r * 0.78, r * 0.72, 0, 0, TAU); }, steel, 0, r * 0.1, r * 0.78, lw);
    c.beginPath(); c.moveTo(-r * 0.6, r * 0.05); c.lineTo(r * 0.6, r * 0.05); c.lineWidth = lw * 0.6; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.arc(0, r * 0.35, r * 0.15, 0, TAU); inked(c, '#d9b04a', lw * 0.7);
    bzBody(c, () => { c.beginPath(); c.arc(r * 0.05, -r * 0.5, r * 0.5, 0, TAU); }, p.k('#ffd9b0'), r * 0.05, -r * 0.5, r * 0.5, lw);
    bz2Eye(c, p, r * 0.0, -r * 0.5, r * 0.13, '#3a2a1a'); bz2Eye(c, p, r * 0.3, -r * 0.5, r * 0.13, '#3a2a1a');
    c.beginPath(); c.moveTo(-r * 0.12, -r * 0.62); c.lineTo(r * 0.12, -r * 0.55); c.moveTo(r * 0.18, -r * 0.55); c.lineTo(r * 0.42, -r * 0.62); c.lineWidth = lw * 0.7; c.strokeStyle = INK; c.stroke();   // sourcils sévères
    c.beginPath(); c.arc(r * 0.05, -r * 0.62, r * 0.55, Math.PI, Math.PI * 2); c.lineTo(r * 0.6, -r * 0.5); c.lineTo(-r * 0.5, -r * 0.5); c.closePath(); inked(c, steel, lw);
    c.save(); c.translate(r * 0.05, -r * 1.15); c.rotate(wave * 0.12); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-r * 0.6, -r * 0.6, -r * 0.9, -r * 0.1 + wave * r * 0.05); c.quadraticCurveTo(-r * 0.4, -r * 0.1, 0, r * 0.1); c.closePath(); inked(c, '#e8402e', lw * 0.8); c.restore();   // plume
    c.restore();
  },

  /* ---- Furie : boule de poils rouges à cornes, yeux injectés, crocs ; tremble de plus en plus fort ---- */
  furie(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), e = p.e || {}, rage = e.maxHp ? 1 - e.hp / e.maxHp : 0;
    const sh = p.frozen ? 0 : Math.sin(T * (18 + rage * 24) + p.ph) * r * 0.04 * (0.4 + rage * 2);
    c.save(); c.translate(sh, -bz2Bob(p, 0.14)); c.scale(f, 1);
    if (!bzLite() && !p.frozen && rage > 0.2) bzGlow(c, 0, 0, r * 1.6, '#ff3a1a', 0.15 + rage * 0.3);
    leg(c, p, -r * 0.35, r * 0.6, r * 0.4, 0, shade(col, -0.4)); leg(c, p, r * 0.25, r * 0.62, r * 0.4, 2.5, shade(col, -0.4));
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.35, -r * 0.55); c.quadraticCurveTo(sd * r * 0.75, -r * 0.8, sd * r * 0.55, -r * 1.3); c.quadraticCurveTo(sd * r * 0.45, -r * 0.9, sd * r * 0.15, -r * 0.7); c.closePath(); inked(c, p.k('#f4efe0'), lw * 0.9); }
    bzBody(c, () => { c.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, rr = r * (0.88 + (i % 2) * 0.14); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr * 0.92); } c.closePath(); }, col, 0, 0, r * 0.95, lw);
    bz2Eye(c, p, -r * 0.28, -r * 0.1, r * 0.2, '#ff2a1a'); bz2Eye(c, p, r * 0.3, -r * 0.1, r * 0.2, '#ff2a1a');
    c.beginPath(); c.moveTo(-r * 0.55, -r * 0.42); c.lineTo(-r * 0.08, -r * 0.2); c.moveTo(r * 0.58, -r * 0.42); c.lineTo(r * 0.1, -r * 0.2); c.lineWidth = lw * 1.1; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke();
    bzMouth(c, p, 0, r * 0.38, r * 0.3, 'frown');
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.17 - r * 0.06, r * 0.4); c.lineTo(sd * r * 0.17, r * 0.62); c.lineTo(sd * r * 0.17 + r * 0.06, r * 0.4); c.closePath(); inked(c, '#fff', lw * 0.5); }
    c.restore();
  },

  /* ---- Mastodonte : brute de pierre à défenses, dos hérissé de plaques ---- */
  mastodonte(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.35), step = p.frozen ? 0 : Math.sin(p.walk * 5) * r * 0.06;
    c.save(); c.translate(0, -bz2Bob(p, 0.04) - Math.abs(step)); c.scale(f, 1);
    for (const [x, ph] of [[-0.5, 0], [-0.1, 2.5], [0.3, 1.2], [0.7, 3.7]]) leg(c, p, r * x, r * 0.6, r * 0.5, ph, dark);
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 1.0, r * 0.65); c.quadraticCurveTo(-r * 1.15, -r * 0.45, -r * 0.2, -r * 0.8); c.quadraticCurveTo(r * 0.7, -r * 0.9, r * 1.0, -r * 0.2); c.quadraticCurveTo(r * 1.1, r * 0.5, r * 0.85, r * 0.7); c.closePath(); }, col, 0, 0, r * 1.05, lw * 1.1);
    for (let i = 0; i < 4; i++) { const x = -r * 0.7 + i * r * 0.38; c.beginPath(); c.moveTo(x - r * 0.14, -r * 0.55 + i * r * 0.04); c.lineTo(x, -r * 1.0 + i * r * 0.04); c.lineTo(x + r * 0.14, -r * 0.62 + i * r * 0.04); c.closePath(); inked(c, p.k('#7a7a8c'), lw * 0.8); }
    c.save(); c.beginPath(); c.moveTo(-r * 1.0, r * 0.65); c.quadraticCurveTo(-r * 1.15, -r * 0.45, -r * 0.2, -r * 0.8); c.quadraticCurveTo(r * 0.7, -r * 0.9, r * 1.0, -r * 0.2); c.quadraticCurveTo(r * 1.1, r * 0.5, r * 0.85, r * 0.7); c.closePath(); c.clip();
    c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = lw * 0.6; for (const [x, y, x2, y2] of [[-0.6, 0.1, -0.35, 0.4], [-0.1, -0.1, 0.15, 0.2], [0.5, 0.3, 0.3, 0.55]]) { c.beginPath(); c.moveTo(r * x, r * y); c.lineTo(r * x2, r * y2); c.stroke(); }
    c.restore();
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.75, r * 0.05, r * 0.5, r * 0.45, 0, 0, TAU); }, shade(col, 0.1), r * 0.75, r * 0.05, r * 0.5, lw);
    bz2Eye(c, p, r * 0.8, -r * 0.08, r * 0.14, '#b04a1a'); bzMouth(c, p, r * 0.9, r * 0.28, r * 0.14, 'frown');
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(r * 1.0, r * 0.2 + sd * r * 0.1); c.quadraticCurveTo(r * 1.45, r * 0.4 + sd * r * 0.1, r * 1.35, r * 0.05 + sd * r * 0.05); c.quadraticCurveTo(r * 1.2, r * 0.25, r * 1.0, r * 0.1 + sd * r * 0.1); c.closePath(); inked(c, '#f4efe0', lw * 0.8); }
    c.restore();
  },
});
