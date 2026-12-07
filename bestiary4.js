'use strict';
/* =====================================================================
   BESTIAIRE 4 — créatures dédiées aux 3 nouveaux mondes (style « vinyle » de bestiary3.js)
   Cité des Nuages : harpie, nuage d'orage, gargouille, sylphe
   Cimetière       : squelette, zombie, vampire, citrouille
   Cavernes        : mineur, ver de roche, prisme, araignée de cristal
   ===================================================================== */
Object.assign(ENEMY_ART, {
  /* ---- Nuages : Harpie — plumes pourpres, serres, cri strident (vole) ---- */
  harpie(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), fl = Math.sin(T * 9 + p.ph);
    c.save(); c.translate(0, -bz2Bob(p, 0.1)); c.scale(f, 1);
    for (const far of [1, 0]) for (let i = 0; i < 5; i++) { c.save(); c.translate(-r * 0.1, -r * 0.1); c.rotate(-1.6 + i * 0.28 + fl * 0.32 * (far ? 0.7 : 1)); const len = r * (1.15 - i * 0.04); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -r * 0.2, len, 0); c.quadraticCurveTo(len * 0.5, r * 0.12, 0, 0); inked(c, far ? shade(col, -0.3) : (i % 2 ? col : shade(col, 0.15)), lw * 0.8); c.restore(); }
    bz3Limb(c, -r * 0.1, r * 0.4, -r * 0.2, r * 0.85, r * 0.12, p.k('#ffc12e'), lw); bz3Limb(c, r * 0.15, r * 0.4, r * 0.3, r * 0.85, r * 0.12, p.k('#ffc12e'), lw);
    bzBody(c, () => { c.beginPath(); c.ellipse(0, r * 0.1, r * 0.55, r * 0.5, 0, 0, TAU); }, col, 0, r * 0.1, r * 0.55, lw);
    c.beginPath(); c.ellipse(r * 0.08, r * 0.28, r * 0.32, r * 0.26, 0, 0, TAU); c.fillStyle = p.k('#f3d6ff'); c.fill();
    bzBody(c, () => { c.beginPath(); c.arc(r * 0.5, -r * 0.3, r * 0.38, 0, TAU); }, p.k('#f6e2d4'), r * 0.5, -r * 0.3, r * 0.38, lw);
    for (let i = 0; i < 4; i++) { c.save(); c.translate(r * 0.4, -r * 0.55); c.rotate(-2.2 + i * 0.25); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * 0.3, -r * 0.1, r * 0.7, 0); c.quadraticCurveTo(r * 0.3, r * 0.1, 0, 0); inked(c, p.k('#7a2aa8'), lw * 0.6); c.restore(); }
    c.beginPath(); c.moveTo(r * 0.72, -r * 0.34); c.lineTo(r * 1.02, -r * 0.2); c.lineTo(r * 0.74, -r * 0.14); c.closePath(); inked(c, p.k('#ffc12e'), lw * 0.7);
    bz3Eye(c, p, r * 0.55, -r * 0.4, r * 0.18, '#ff3a5a', 0.45, col); bzMouth(c, p, r * 0.7, -r * 0.08, r * 0.14, 'frown');
    c.restore();
  },
  /* ---- Nuages : Nuage d'orage — gros nuage gris, yeux furieux, éclairs (vole) ---- */
  nuage(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, -bz2Bob(p, 0.08)); c.scale(f, 1);
    const puff = [[-0.7, 0.2, 0.45], [-0.3, -0.25, 0.55], [0.25, -0.3, 0.55], [0.7, 0.15, 0.45], [0, 0.25, 0.55]];
    for (const [x, y, s] of puff) bzBody(c, () => { c.beginPath(); c.arc(x * r, y * r, s * r, 0, TAU); }, shade(col, y > 0 ? -0.1 : 0), x * r, y * r, s * r, lw);
    bzBody(c, () => { c.beginPath(); c.ellipse(0, r * 0.1, r * 0.9, r * 0.5, 0, 0, TAU); }, col, 0, r * 0.1, r * 0.8, 0);
    bz3Eye(c, p, -r * 0.25, -r * 0.05, r * 0.2, '#ffe14a', 0.5, col); bz3Eye(c, p, r * 0.25, -r * 0.05, r * 0.2, '#ffe14a', 0.5, col);
    bzMouth(c, p, 0, r * 0.3, r * 0.22, 'frown');
    const zz = (Math.sin(T * 7 + p.ph) > 0.2);
    if (zz) { c.beginPath(); c.moveTo(r * 0.1, r * 0.6); c.lineTo(-r * 0.1, r * 0.95); c.lineTo(r * 0.06, r * 0.95); c.lineTo(-r * 0.12, r * 1.4); c.lineTo(r * 0.28, r * 0.85); c.lineTo(r * 0.1, r * 0.85); c.closePath(); inked(c, '#ffe14a', lw * 0.7); }
    if (!bzLite()) for (let i = 0; i < 4; i++) { const t = (T * 1.6 + i * 0.25) % 1; c.fillStyle = 'rgba(150,200,255,' + (1 - t) + ')'; c.beginPath(); c.ellipse((i - 1.5) * r * 0.4, r * 0.65 + t * r * 0.7, r * 0.04, r * 0.09, 0, 0, TAU); c.fill(); }
    c.restore();
  },
  /* ---- Nuages : Gargouille — statue de pierre ailée, cornes, griffes ---- */
  gargouille(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), sw = Math.sin(T * 5 + p.ph);
    c.save(); c.translate(0, -bz2Bob(p, 0.04)); c.scale(f, 1);
    for (const a of [-0.9, -0.5]) { c.save(); c.translate(-r * 0.2, -r * 0.2); c.rotate(a + sw * 0.05); c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 0.4, -r * 0.9); c.lineTo(r * 0.7, -r * 0.4); c.lineTo(r * 1.0, -r * 0.7); c.lineTo(r * 0.9, r * 0.1); c.closePath(); inked(c, shade(col, a < -0.7 ? -0.2 : 0), lw); c.restore(); }
    bz3Limb(c, -r * 0.35, r * 0.4, -r * 0.4 + sw * r * 0.15, r * 0.9, r * 0.28, shade(col, -0.15), lw); bz3Limb(c, r * 0.2, r * 0.4, r * 0.25 - sw * r * 0.15, r * 0.9, r * 0.28, shade(col, -0.15), lw);
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.7, r * 0.5); c.lineTo(-r * 0.6, -r * 0.4); c.lineTo(r * 0.5, -r * 0.45); c.lineTo(r * 0.7, r * 0.5); c.closePath(); }, col, 0, 0, r * 0.8, lw * 1.1);
    bzBody(c, () => { c.beginPath(); c.moveTo(r * 0.1, -r * 0.3); c.lineTo(r * 0.7, -r * 0.55); c.lineTo(r * 1.05, -r * 0.1); c.lineTo(r * 0.7, r * 0.3); c.lineTo(r * 0.2, r * 0.2); c.closePath(); }, shade(col, 0.08), r * 0.6, -r * 0.1, r * 0.5, lw);
    for (const x of [0.3, 0.62]) { c.beginPath(); c.moveTo(r * x, -r * 0.45); c.lineTo(r * (x + 0.05), -r * 0.95); c.lineTo(r * (x + 0.18), -r * 0.45); c.closePath(); inked(c, p.k('#e8dfc8'), lw * 0.7); }
    bz3Eye(c, p, r * 0.5, -r * 0.2, r * 0.17, '#ff8a2a', 0.6, col); bzMouth(c, p, r * 0.75, r * 0.1, r * 0.2, 'teeth');
    c.strokeStyle = 'rgba(30,25,45,0.5)'; c.lineWidth = lw * 0.5; c.beginPath(); c.moveTo(-r * 0.3, -r * 0.3); c.lineTo(-r * 0.1, 0); c.lineTo(-r * 0.3, r * 0.25); c.stroke();
    c.restore();
  },
  /* ---- Nuages : Sylphe — esprit du vent, spirale translucide (vole) ---- */
  sylphe(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, -bz2Bob(p, 0.14)); c.scale(f, 1);
    if (!bzLite()) { c.save(); c.globalAlpha = 0.55; c.strokeStyle = '#ffffff'; c.lineWidth = r * 0.07; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); for (let k = 0; k <= 12; k++) { const t = k / 12, a = t * 7 + T * 6 + i * 2.1; c.lineTo(-r * (0.1 + t * 1.4) , Math.sin(a) * r * 0.25 * (0.4 + t) + (i - 1) * r * 0.2); } c.stroke(); } c.restore(); }
    for (const sd of [-1, 1]) { c.save(); c.translate(-r * 0.05, -r * 0.05); c.rotate(sd * (0.7 + Math.sin(T * 14) * 0.3) - 1.4); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * 0.5, -r * 0.6, r * 1.0, -r * 0.1); c.quadraticCurveTo(r * 0.5, r * 0.15, 0, 0); c.globalAlpha = 0.85; inked(c, '#e8f8ff', lw * 0.7); c.globalAlpha = 1; c.restore(); }
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.3, r * 0.6); c.quadraticCurveTo(-r * 0.4, -r * 0.1, 0, -r * 0.2); c.quadraticCurveTo(r * 0.4, -r * 0.1, r * 0.3, r * 0.6); c.quadraticCurveTo(0, r * 0.4, -r * 0.3, r * 0.6); c.closePath(); }, col, 0, r * 0.2, r * 0.5, lw);
    bzBody(c, () => { c.beginPath(); c.arc(r * 0.05, -r * 0.35, r * 0.34, 0, TAU); }, p.k('#ffeccf'), r * 0.05, -r * 0.35, r * 0.34, lw);
    bz3Eye(c, p, r * 0.14, -r * 0.38, r * 0.16, '#28b0ff', 0, p.k('#ffeccf')); bzMouth(c, p, r * 0.12, -r * 0.2, r * 0.1, 'smile');
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-r * 0.1 + i * r * 0.14, -r * 0.62); c.lineTo(-r * 0.05 + i * r * 0.14, -r * 0.9); c.lineTo(r * 0.04 + i * r * 0.14, -r * 0.62); c.closePath(); inked(c, p.k('#7fe0ff'), lw * 0.6); }
    c.restore();
  },
  /* ---- Cimetière : Squelette — os, casque rouillé, épée ébréchée ---- */
  squelette(c, p) {
    const { r, f, lw } = p, T = bzT(p), sw = Math.sin(T * 8 + p.ph), bone = p.k('#efe8d0');
    c.save(); c.translate(0, -Math.abs(sw) * r * 0.06); c.scale(f, 1);
    bz3Limb(c, -r * 0.15, r * 0.3, -r * 0.2 + sw * r * 0.3, r * 0.95, r * 0.14, bone, lw); bz3Limb(c, r * 0.15, r * 0.3, r * 0.2 - sw * r * 0.3, r * 0.95, r * 0.14, bone, lw);
    bzBody(c, () => { c.beginPath(); c.roundRect ? c.roundRect(-r * 0.4, -r * 0.3, r * 0.8, r * 0.7, r * 0.2) : c.rect(-r * 0.4, -r * 0.3, r * 0.8, r * 0.7); }, bone, 0, 0, r * 0.5, lw);
    c.strokeStyle = BZ3INK; c.lineWidth = lw * 0.8; for (const y of [-0.12, 0.05, 0.22]) { c.beginPath(); c.moveTo(-r * 0.3, r * y); c.lineTo(r * 0.3, r * y); c.stroke(); }
    c.save(); c.translate(r * 0.55, r * 0.15); c.rotate(-0.9 + sw * 0.35); bz3Limb(c, 0, 0, r * 0.1, -r * 0.2, r * 0.12, bone, lw); c.beginPath(); c.moveTo(r * 0.1, -r * 0.2); c.lineTo(r * 0.25, -r * 1.0); c.lineTo(r * 0.32, -r * 0.92); c.lineTo(r * 0.2, -r * 0.2); c.closePath(); inked(c, p.k('#a8b4c0'), lw * 0.7); c.restore();
    bzBody(c, () => { c.beginPath(); c.arc(r * 0.05, -r * 0.62, r * 0.38, 0, TAU); }, bone, r * 0.05, -r * 0.62, r * 0.38, lw);
    c.beginPath(); c.moveTo(-r * 0.36, -r * 0.7); c.quadraticCurveTo(r * 0.05, -r * 1.25, r * 0.46, -r * 0.7); c.lineTo(r * 0.4, -r * 0.62); c.lineTo(-r * 0.3, -r * 0.62); c.closePath(); inked(c, p.k('#8a6a52'), lw * 0.8);
    for (const sx of [-0.1, 0.2]) { c.fillStyle = '#07050f'; circle(c, r * sx, -r * 0.55, r * 0.09); c.fill(); c.fillStyle = '#7dffa8'; circle(c, r * sx, -r * 0.55, r * 0.04); c.fill(); }
    c.strokeStyle = BZ3INK; c.lineWidth = lw * 0.6; c.beginPath(); for (let i = -1; i <= 2; i++) { c.moveTo(r * (0.0 + i * 0.07), -r * 0.4); c.lineTo(r * (0.0 + i * 0.07), -r * 0.33); } c.stroke();
    c.restore();
  },
  /* ---- Cimetière : Zombie — peau verte rapiécée, bras tendus, cerveau qui dépasse ---- */
  zombie(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), sw = Math.sin(T * 4 + p.ph);
    c.save(); c.translate(0, -Math.abs(sw) * r * 0.05); c.scale(f, 1);
    bz3Limb(c, -r * 0.2, r * 0.3, -r * 0.25 + sw * r * 0.2, r * 0.95, r * 0.3, p.k('#4a4a7a'), lw); bz3Limb(c, r * 0.15, r * 0.3, r * 0.2 - sw * r * 0.2, r * 0.95, r * 0.3, p.k('#3a3a68'), lw);
    bzBody(c, () => { c.beginPath(); c.ellipse(-r * 0.05, 0, r * 0.55, r * 0.6, 0, 0, TAU); }, p.k('#7a5a8a'), 0, 0, r * 0.6, lw);
    c.fillStyle = 'rgba(230,220,180,0.7)'; c.fillRect(-r * 0.4, -r * 0.1, r * 0.4, r * 0.1);
    bz3Limb(c, r * 0.25, -r * 0.15, r * 0.95, -r * 0.2 + sw * r * 0.08, r * 0.22, col, lw); bz3Limb(c, r * 0.15, r * 0.05, r * 0.85, r * 0.05 - sw * r * 0.08, r * 0.2, shade(col, -0.1), lw);
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.2, -r * 0.62, r * 0.4, r * 0.38, 0, 0, TAU); }, col, r * 0.2, -r * 0.62, r * 0.4, lw);
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.1, -r * 0.92, r * 0.25, r * 0.14, 0, 0, TAU); }, p.k('#ff9fb8'), r * 0.1, -r * 0.92, r * 0.25, lw * 0.8);
    bz3Eye(c, p, r * 0.1, -r * 0.65, r * 0.15, '#2a2a2a', 0.2, col); bz3Eye(c, p, r * 0.38, -r * 0.62, r * 0.12, '#2a2a2a', 0.2, col);
    bzMouth(c, p, r * 0.25, -r * 0.45, r * 0.2, 'teeth');
    c.strokeStyle = BZ3INK; c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(r * 0.0, -r * 0.82); c.lineTo(r * 0.12, -r * 0.7); c.moveTo(r * 0.05, -r * 0.7); c.lineTo(r * 0.15, -r * 0.82); c.stroke();
    c.restore();
  },
  /* ---- Cimetière : Vampire — cape rouge, col haut, crocs, ailes de chauve-souris ---- */
  vampire(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), sw = Math.sin(T * 6 + p.ph);
    c.save(); c.translate(0, -bz2Bob(p, 0.05)); c.scale(f, 1);
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.9 - sw * r * 0.08, r * 0.8); c.quadraticCurveTo(-r * 0.7, -r * 0.7, 0, -r * 0.5); c.quadraticCurveTo(r * 0.5, -r * 0.4, r * 0.35, r * 0.8); c.lineTo(-r * 0.2, r * 0.6); c.closePath(); }, p.k('#c8233a'), -r * 0.2, 0, r * 0.9, lw * 1.1);
    bz3Limb(c, -r * 0.05, r * 0.3, -r * 0.1 + sw * r * 0.2, r * 0.95, r * 0.22, p.k('#2a2440'), lw); bz3Limb(c, r * 0.15, r * 0.3, r * 0.2 - sw * r * 0.2, r * 0.95, r * 0.22, p.k('#2a2440'), lw);
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.05, -r * 0.05, r * 0.42, r * 0.55, 0, 0, TAU); }, p.k('#2a2440'), 0, 0, r * 0.55, lw);
    c.beginPath(); c.moveTo(-r * 0.25, -r * 0.45); c.lineTo(r * 0.1, -r * 0.2); c.lineTo(r * 0.4, -r * 0.45); c.lineTo(r * 0.3, -r * 0.7); c.lineTo(r * 0.05, -r * 0.4); c.lineTo(-r * 0.2, -r * 0.7); c.closePath(); inked(c, p.k('#c8233a'), lw * 0.8);
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.12, -r * 0.65, r * 0.34, r * 0.38, 0, 0, TAU); }, col, r * 0.12, -r * 0.65, r * 0.36, lw);
    c.beginPath(); c.moveTo(-r * 0.2, -r * 0.8); c.quadraticCurveTo(r * 0.1, -r * 1.2, r * 0.4, -r * 0.82); c.quadraticCurveTo(r * 0.12, -r * 0.78, -r * 0.2, -r * 0.8); c.closePath(); inked(c, p.k('#1a1428'), lw * 0.8);
    bz3Eye(c, p, r * 0.0, -r * 0.65, r * 0.14, '#ff1a3a', 0.5, col); bz3Eye(c, p, r * 0.3, -r * 0.65, r * 0.12, '#ff1a3a', 0.5, col);
    bzMouth(c, p, r * 0.15, -r * 0.48, r * 0.16, 'smile');
    for (const x of [0.08, 0.22]) { c.beginPath(); c.moveTo(r * x, -r * 0.46); c.lineTo(r * (x + 0.04), -r * 0.33); c.lineTo(r * (x + 0.08), -r * 0.46); c.closePath(); inked(c, '#ffffff', lw * 0.5); }
    c.restore();
  },
  /* ---- Cimetière : Citrouille hantée — tête de lanterne, flamme, tiges ---- */
  citrouille(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), sw = Math.sin(T * 6 + p.ph), fl = 0.8 + Math.sin(T * 12 + p.ph) * 0.2;
    c.save(); c.translate(0, -Math.abs(sw) * r * 0.07); c.scale(f, 1);
    bz3Limb(c, -r * 0.25, r * 0.5, -r * 0.3 + sw * r * 0.25, r * 0.95, r * 0.2, p.k('#4a6a2a'), lw); bz3Limb(c, r * 0.25, r * 0.5, r * 0.3 - sw * r * 0.25, r * 0.95, r * 0.2, p.k('#4a6a2a'), lw);
    bzBody(c, () => { c.beginPath(); c.ellipse(0, 0, r * 0.95, r * 0.8, 0, 0, TAU); }, col, 0, 0, r * 0.9, lw * 1.1);
    c.save(); c.strokeStyle = 'rgba(120,50,0,0.45)'; c.lineWidth = lw * 0.8; for (const x of [-0.5, -0.25, 0.25, 0.5]) { c.beginPath(); c.moveTo(r * x, -r * 0.75); c.quadraticCurveTo(r * x * 1.3, 0, r * x, r * 0.75); c.stroke(); } c.restore();
    c.beginPath(); c.moveTo(-r * 0.12, -r * 0.75); c.lineTo(-r * 0.05, -r * 1.1); c.lineTo(r * 0.2, -r * 1.05); c.lineTo(r * 0.14, -r * 0.75); c.closePath(); inked(c, p.k('#4a6a2a'), lw * 0.8);
    for (const [x, d] of [[-0.35, 1], [0.35, 1]]) { c.beginPath(); c.moveTo(r * x, -r * 0.25); c.lineTo(r * (x + 0.2 * d), -r * 0.05 + 0); c.lineTo(r * (x - 0.2 * d), -r * 0.05); c.closePath(); c.fillStyle = 'rgba(255,230,90,' + fl + ')'; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.7; c.stroke(); }
    c.beginPath(); c.moveTo(-r * 0.5, r * 0.2); for (let i = 0; i <= 6; i++) c.lineTo(-r * 0.5 + i * r * 0.166, r * (i % 2 ? 0.2 : 0.42)); c.lineTo(r * 0.5, r * 0.2); c.closePath(); c.fillStyle = 'rgba(255,200,60,' + fl + ')'; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.7; c.stroke();
    if (!bzLite()) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, r * 0.1, 2, 0, r * 0.1, r * 1.1); g.addColorStop(0, 'rgba(255,170,40,' + 0.35 * fl + ')'); g.addColorStop(1, 'rgba(255,170,40,0)'); c.fillStyle = g; c.fillRect(-r * 1.2, -r * 1.0, r * 2.4, r * 2.2); c.restore(); }
    c.restore();
  },
  /* ---- Cristal : Mineur — lutin à casque-lampe, pioche, barbe de poussière ---- */
  mineur(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), sw = Math.sin(T * 9 + p.ph);
    c.save(); c.translate(0, -Math.abs(sw) * r * 0.08); c.scale(f, 1);
    bz3Limb(c, -r * 0.15, r * 0.35, -r * 0.2 + sw * r * 0.3, r * 0.95, r * 0.24, p.k('#5a4a3a'), lw); bz3Limb(c, r * 0.15, r * 0.35, r * 0.2 - sw * r * 0.3, r * 0.95, r * 0.24, p.k('#4a3a2a'), lw);
    bzBody(c, () => { c.beginPath(); c.ellipse(0, r * 0.05, r * 0.5, r * 0.55, 0, 0, TAU); }, p.k('#c0702a'), 0, 0, r * 0.55, lw);
    c.save(); c.translate(r * 0.4, 0); c.rotate(-1.0 + sw * 0.5); c.beginPath(); c.moveTo(0, r * 0.2); c.lineTo(0, -r * 0.9); c.lineWidth = r * 0.12; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.07; c.strokeStyle = '#8a5a2a'; c.stroke();
    c.beginPath(); c.moveTo(-r * 0.55, -r * 0.75); c.quadraticCurveTo(0, -r * 1.2, r * 0.55, -r * 0.75); c.quadraticCurveTo(0, -r * 0.95, -r * 0.55, -r * 0.75); c.closePath(); inked(c, p.k('#b8c4d8'), lw * 0.8); c.restore();
    bzBody(c, () => { c.beginPath(); c.arc(r * 0.05, -r * 0.5, r * 0.4, 0, TAU); }, col, r * 0.05, -r * 0.5, r * 0.4, lw);
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.3, -r * 0.25); c.quadraticCurveTo(r * 0.05, r * 0.3, r * 0.4, -r * 0.25); c.quadraticCurveTo(r * 0.05, -r * 0.1, -r * 0.3, -r * 0.25); c.closePath(); }, p.k('#e8e0d0'), 0, 0, r * 0.4, lw * 0.8);
    bz3Eye(c, p, r * 0.0, -r * 0.55, r * 0.13, '#5a3a1a', 0.3, col); bz3Eye(c, p, r * 0.27, -r * 0.55, r * 0.11, '#5a3a1a', 0.3, col);
    c.beginPath(); c.moveTo(-r * 0.4, -r * 0.65); c.quadraticCurveTo(r * 0.05, -r * 1.2, r * 0.5, -r * 0.65); c.closePath(); inked(c, p.k('#f0c040'), lw * 0.9);
    circle(c, r * 0.1, -r * 0.9, r * 0.1); inked(c, '#ffffff', lw * 0.6);
    if (!bzLite()) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(r * 0.1, -r * 0.9, 1, r * 0.1, -r * 0.9, r * 0.9); g.addColorStop(0, 'rgba(255,240,150,0.5)'); g.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = g; c.fillRect(-r, -r * 1.8, r * 2.2, r * 1.8); c.restore(); }
    c.restore();
  },
  /* ---- Cristal : Ver de roche — anneaux de pierre, gueule à cristaux ---- */
  ver(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.scale(f, 1);
    for (let i = 4; i >= 0; i--) { const x = -r * (0.2 + i * 0.5), y = Math.sin(T * 5 - i * 0.9 + p.ph) * r * 0.22 + r * 0.2, s = r * (0.55 - i * 0.03); bzBody(c, () => { c.beginPath(); c.arc(x, y, s, 0, TAU); }, shade(col, i % 2 ? -0.1 : 0), x, y, s, lw); c.fillStyle = ['#6fd0ff', '#c070ff'][i % 2]; c.beginPath(); c.moveTo(x - s * 0.15, y - s * 0.7); c.lineTo(x, y - s * 1.2); c.lineTo(x + s * 0.2, y - s * 0.7); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.6; c.stroke(); }
    const hy = Math.sin(T * 5 + p.ph) * r * 0.22 + r * 0.2;
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.3, hy - r * 0.1, r * 0.7, r * 0.6, 0, 0, TAU); }, col, r * 0.3, hy, r * 0.65, lw * 1.1);
    c.beginPath(); c.ellipse(r * 0.7, hy - r * 0.05, r * 0.3, r * 0.34, 0, -1.2, 1.2); c.closePath(); inked(c, '#2a0a1a', lw * 0.8);
    for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.6; c.beginPath(); c.moveTo(r * 0.7 + Math.cos(a) * r * 0.28, hy - r * 0.05 + Math.sin(a) * r * 0.3); c.lineTo(r * 0.5 + Math.cos(a) * r * 0.1, hy - r * 0.05 + Math.sin(a) * r * 0.1); c.lineTo(r * 0.7 + Math.cos(a + 0.3) * r * 0.28, hy - r * 0.05 + Math.sin(a + 0.3) * r * 0.3); c.closePath(); inked(c, '#f4ffff', lw * 0.5); }
    bz3Eye(c, p, r * 0.2, hy - r * 0.45, r * 0.15, '#ff4fa8', 0.5, col);
    c.restore();
  },
  /* ---- Cristal : Prisme — losange flottant qui disperse la lumière (vole) ---- */
  prisme(c, p) {
    const { r, f, lw } = p, T = bzT(p);
    c.save(); c.translate(0, -bz2Bob(p, 0.12)); c.scale(f, 1);
    c.save(); c.rotate(Math.sin(T * 2 + p.ph) * 0.15);
    const dia = () => { c.beginPath(); c.moveTo(0, -r * 1.0); c.lineTo(r * 0.65, -r * 0.1); c.lineTo(0, r * 0.8); c.lineTo(-r * 0.65, -r * 0.1); c.closePath(); };
    bzBody(c, dia, p.k('#bff0ff'), 0, -r * 0.1, r * 0.8, lw * 1.1);
    c.save(); dia(); c.clip();
    const cols = ['rgba(255,80,120,0.5)', 'rgba(255,220,80,0.5)', 'rgba(80,255,170,0.5)', 'rgba(90,150,255,0.5)'];
    cols.forEach((cl, i) => { c.fillStyle = cl; c.beginPath(); c.moveTo(0, -r * 0.1); c.lineTo(-r * 0.65 + i * r * 0.43, r * 0.8); c.lineTo(-r * 0.22 + i * r * 0.43, r * 0.8); c.closePath(); c.fill(); });
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(-r * 0.65, -r * 0.1); c.lineTo(r * 0.65, -r * 0.1); c.moveTo(0, -r * 1.0); c.lineTo(0, r * 0.8); c.stroke();
    bz3Eye(c, p, -r * 0.18, -r * 0.15, r * 0.14, '#5a2aa8', 0, p.k('#e8ffff')); bz3Eye(c, p, r * 0.2, -r * 0.15, r * 0.14, '#5a2aa8', 0, p.k('#e8ffff'));
    c.restore();
    if (!bzLite()) for (let i = 0; i < 3; i++) { const a = T * 2.2 + i * 2.1; c.fillStyle = ['#ff7aa0', '#ffe27a', '#7affc0'][i]; star(c, Math.cos(a) * r * 1.0, Math.sin(a) * r * 0.45 - r * 0.1, r * 0.1); c.fill(); }
    c.restore();
  },
  /* ---- Cristal : Araignée de cristal — abdomen taillé, huit pattes, yeux multiples ---- */
  araignee(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.scale(f, 1);
    for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const ph = Math.sin(T * 10 + i * 1.3 + (sd > 0 ? 1.5 : 0)) * r * 0.12, bx = (-0.3 + i * 0.28) * r; c.strokeStyle = INK; c.lineWidth = r * 0.14 + lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(bx, 0); c.lineTo(bx + (i - 1.5) * r * 0.25 + ph, sd * r * 0.9 - r * 0.2); c.lineTo(bx + (i - 1.5) * r * 0.5 + ph, r * 0.2 + sd * r * 0.15 + r * 0.55); c.stroke(); c.strokeStyle = shade(col, -0.15); c.lineWidth = r * 0.14; c.stroke(); }
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 1.0, 0); c.lineTo(-r * 0.6, -r * 0.7); c.lineTo(-r * 0.1, -r * 0.45); c.lineTo(-r * 0.1, r * 0.45); c.lineTo(-r * 0.6, r * 0.7); c.closePath(); }, p.k('#8a6aff'), -r * 0.5, 0, r * 0.7, lw * 1.1);
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.moveTo(-r * 0.85, -r * 0.05); c.lineTo(-r * 0.55, -r * 0.55); c.lineTo(-r * 0.4, -r * 0.1); c.closePath(); c.fill();
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.25, 0, r * 0.45, r * 0.4, 0, 0, TAU); }, col, r * 0.25, 0, r * 0.45, lw);
    for (const [x, y, s] of [[0.45, -0.15, 0.12], [0.5, 0.05, 0.1], [0.3, -0.2, 0.08], [0.35, 0.12, 0.08]]) { c.fillStyle = '#ff4fa8'; circle(c, r * x, r * y, r * s); c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.5; c.stroke(); }
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(r * 0.6, sd * r * 0.1); c.lineTo(r * 0.85, sd * r * 0.22); c.lineTo(r * 0.68, sd * r * 0.02); c.closePath(); inked(c, '#f4ffff', lw * 0.5); }
    c.restore();
  },
});
['harpie', 'nuage', 'gargouille', 'sylphe', 'squelette', 'zombie', 'vampire', 'citrouille', 'mineur', 'ver', 'prisme', 'araignee'].forEach(wrap3);
