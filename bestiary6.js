'use strict';
/* =====================================================================
   BESTIAIRE 6 — quatre autres créatures « universelles » (toutes les cartes), style vinyle (wrap3)
   Farfadet   : petit farceur très rapide, chapeau pointu, langue tirée, pièce volée
   Mage       : apprenti sorcier tout nerveux, protégé par une bulle magique (bouclier = PV)
   Chouette   : sage volante à lunettes, clignement lent, bat des ailes (vole)
   Champignon : gros dormeur timide, lent et résistant, laisse échapper des spores
   Aucun pouvoir spécial : ils utilisent `flying` et `shield` déjà gérés par game.js.
   ===================================================================== */
Object.assign(ENEMY_ART, {
  /* ---- Farfadet : chapeau vert à boucle dorée, grandes oreilles, sourire en coin, langue, pièce qu'il fait sauter ---- */
  farfadet(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), sw = Math.sin(T * 12 + p.ph), hop = Math.abs(sw), gold = '#ffd23f';
    const tongue = Math.sin(T * 2.4 + p.ph) > 0.2 || p.hit > 0.3;
    c.save(); c.translate(0, -hop * r * 0.22 - bz2Bob(p, 0.03)); c.scale(f, 1);
    // traînée de paillettes
    if (!bzLite() && !p.frozen) for (let i = 0; i < 5; i++) { const t = (T * 1.4 + i / 5) % 1; c.globalAlpha = (1 - t) * 0.8; circle(c, -r * (0.5 + t * 1.3), r * 0.5 - Math.sin(t * 6 + i) * r * 0.2, r * (0.07 - t * 0.04)); c.fillStyle = ['#b8ffb0', gold, '#ffb0e0', '#b0e0ff', '#ffd0a0'][i]; c.fill(); } c.globalAlpha = 1;
    // jambes qui galopent
    for (const [x, s] of [[-0.18, sw], [0.2, -sw]]) { bz3Limb(c, r * x, r * 0.45, r * x + s * r * 0.3, r * 0.88 - Math.max(0, -s) * r * 0.12, r * 0.18, p.k('#5a3a22'), lw); c.beginPath(); c.ellipse(r * x + s * r * 0.3 + r * 0.1, r * 0.92 - Math.max(0, -s) * r * 0.12, r * 0.2, r * 0.09, 0, 0, TAU); inked(c, '#2a1a10', lw * 0.6); }
    // veste verte à boutons, ceinture
    bzBody(c, () => { c.beginPath(); c.ellipse(0, r * 0.2, r * 0.5, r * 0.55, 0, 0, TAU); }, col, 0, r * 0.2, r * 0.55, lw);
    c.beginPath(); c.rect(-r * 0.5, r * 0.34, r * 1.0, r * 0.1); inked(c, '#5a3a22', lw * 0.5); c.beginPath(); c.rect(-r * 0.09, r * 0.32, r * 0.18, r * 0.14); inked(c, gold, lw * 0.4);
    for (const y of [-0.02, 0.15]) { circle(c, r * 0.15, r * y, r * 0.05); c.fillStyle = gold; c.fill(); }
    // bras : un sur la hanche, l'autre lance la pièce
    bz3Limb(c, -r * 0.4, r * 0.05, -r * 0.65, r * 0.3, r * 0.15, col, lw);
    const ct = (T * 2.2 + p.ph) % 1, cy = -r * 0.9 - Math.sin(ct * Math.PI) * r * 0.7;
    bz3Limb(c, r * 0.4, r * 0.0, r * 0.7, -r * 0.2 - sw * r * 0.05, r * 0.15, col, lw); circle(c, r * 0.74, -r * 0.22 - sw * r * 0.05, r * 0.09); inked(c, p.k('#ffd9b0'), lw * 0.5);
    c.save(); c.translate(r * 0.74, cy); c.scale(Math.cos(T * 9), 1); circle(c, 0, 0, r * 0.12); inked(c, gold, lw * 0.6); c.restore();
    bzGlow(c, r * 0.74, cy, r * 0.35, gold, 0.4);
    // tête ronde, grandes oreilles pointues, joues
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.4, -r * 0.55); c.quadraticCurveTo(sd * r * 0.85, -r * 0.65 - sw * r * 0.03 * sd, sd * r * 0.95, -r * 0.95); c.quadraticCurveTo(sd * r * 0.62, -r * 0.82, sd * r * 0.38, -r * 0.8); c.closePath(); inked(c, p.k('#ffd9b0'), lw * 0.8); }
    bzBody(c, () => { c.beginPath(); c.arc(0, -r * 0.6, r * 0.5, 0, TAU); }, p.k('#ffd9b0'), 0, -r * 0.6, r * 0.5, lw);
    // barbe rousse en collier
    c.beginPath(); c.moveTo(-r * 0.46, -r * 0.45); c.quadraticCurveTo(0, r * 0.1, r * 0.46, -r * 0.45); c.quadraticCurveTo(r * 0.2, -r * 0.3, 0, -r * 0.34); c.quadraticCurveTo(-r * 0.2, -r * 0.3, -r * 0.46, -r * 0.45); c.closePath(); inked(c, p.k('#e0742a'), lw * 0.7);
    bz3Eye(c, p, -r * 0.17, -r * 0.62, r * 0.16, '#2a8a3a', 0.2); bz3Eye(c, p, r * 0.2, -r * 0.62, r * 0.16, '#2a8a3a', -0.2);
    bzBrow(c, -r * 0.17, -r * 0.8, r * 0.12, 0.3, lw); bzBrow(c, r * 0.2, -r * 0.82, r * 0.12, -0.5, lw);   // un sourcil moqueur
    bzBlush(c, -r * 0.32, -r * 0.48, r * 0.1); bzBlush(c, r * 0.34, -r * 0.48, r * 0.1);
    c.beginPath(); c.moveTo(-r * 0.15, -r * 0.4); c.quadraticCurveTo(r * 0.05, -r * 0.3, r * 0.25, -r * 0.44); c.lineWidth = lw * 0.8; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke();
    if (tongue) { c.beginPath(); c.moveTo(r * 0.0, -r * 0.34); c.quadraticCurveTo(r * 0.02, -r * 0.14, r * 0.12, -r * 0.16); c.quadraticCurveTo(r * 0.2, -r * 0.2, r * 0.17, -r * 0.36); c.closePath(); inked(c, '#ff6a8a', lw * 0.5); }
    // grand chapeau pointu qui ballotte, avec trèfle
    c.save(); c.translate(0, -r * 0.95); c.rotate(sw * 0.07); c.beginPath(); c.moveTo(-r * 0.62, 0); c.quadraticCurveTo(-r * 0.4, -r * 0.2, -r * 0.2, -r * 0.7); c.quadraticCurveTo(-r * 0.2, -r * 1.0, r * 0.35, -r * 1.05 - sw * r * 0.05); c.quadraticCurveTo(r * 0.2, -r * 0.6, r * 0.62, 0); c.quadraticCurveTo(0, r * 0.12, -r * 0.62, 0); c.closePath(); inked(c, shade(col, -0.1), lw);
    c.beginPath(); c.rect(-r * 0.5, -r * 0.1, r * 1.0, r * 0.14); inked(c, '#3a2410', lw * 0.5); c.beginPath(); c.rect(-r * 0.12, -r * 0.12, r * 0.24, r * 0.18); inked(c, gold, lw * 0.4);
    for (let k = 0; k < 3; k++) { const a = k / 3 * TAU - 1.57; circle(c, Math.cos(a) * r * 0.05 - r * 0.02, -r * 0.5 + Math.sin(a) * r * 0.05, r * 0.06); c.fillStyle = '#b8ffb0'; c.fill(); }
    c.restore();
    c.restore();
  },

  /* ---- Mage : apprenti sorcier dans une bulle ; yeux inquiets, chapeau étoilé trop grand, baguette qui étincelle ---- */
  mage(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), e = p.e || {}, sw = Math.sin(T * 5 + p.ph), tw = 0.5 + 0.5 * Math.sin(T * 7 + p.ph), gold = '#ffd23f';
    const sh = e.maxShield ? Math.max(0, e.shield / e.maxShield) : 1, scared = sh < 0.4 || p.hit > 0.3;
    c.save(); c.translate(0, -bz2Bob(p, 0.08)); c.scale(f, 1);
    // jambes + bottes pointues
    for (const [x, s] of [[-0.2, sw], [0.2, -sw]]) { bz3Limb(c, r * x, r * 0.5, r * x + s * r * 0.1, r * 0.85, r * 0.16, '#2a2050', lw); c.beginPath(); c.moveTo(r * x + s * r * 0.1 - r * 0.12, r * 0.84); c.quadraticCurveTo(r * x + s * r * 0.1 + r * 0.1, r * 0.78, r * x + s * r * 0.1 + r * 0.32, r * 0.94); c.lineTo(r * x + s * r * 0.1 - r * 0.12, r * 0.97); c.closePath(); inked(c, '#4a3a2a', lw * 0.6); }
    // robe étoilée un peu grande
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.6, r * 0.85); c.quadraticCurveTo(-r * 0.7, -r * 0.1, -r * 0.3, -r * 0.35); c.lineTo(r * 0.3, -r * 0.35); c.quadraticCurveTo(r * 0.7, -r * 0.1, r * 0.6, r * 0.85); c.quadraticCurveTo(0, r * 0.98, -r * 0.6, r * 0.85); c.closePath(); }, col, 0, r * 0.25, r * 0.8, lw);
    for (const [x, y, s] of [[-0.3, 0.3, 0.1], [0.25, 0.1, 0.08], [0.0, 0.6, 0.09], [0.38, 0.55, 0.07]]) { c.save(); c.translate(r * x, r * y); c.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * s * 0.45 : r * s, a = k / 10 * TAU - 1.57; c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fillStyle = gold; c.fill(); c.restore(); }
    // bras : un tient la baguette (étincelles), l'autre se protège le visage quand il a peur
    bz3Limb(c, r * 0.35, -r * 0.1, r * 0.8, -r * 0.4 + sw * r * 0.05, r * 0.15, col, lw); circle(c, r * 0.84, -r * 0.42 + sw * r * 0.05, r * 0.09); inked(c, p.k('#ffd9b0'), lw * 0.5);
    c.beginPath(); c.moveTo(r * 0.84, -r * 0.42 + sw * r * 0.05); c.lineTo(r * 1.1, -r * 0.8); c.lineWidth = lw * 1.4; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = lw * 0.6; c.strokeStyle = '#a0683a'; c.stroke();
    bzGlow(c, r * 1.1, -r * 0.8, r * (0.3 + tw * 0.15), '#8fd8ff', 0.8);
    if (!bzLite() && !p.frozen) for (let i = 0; i < 4; i++) { const t = (T * 1.6 + i / 4) % 1; c.globalAlpha = 1 - t; circle(c, r * 1.1 + Math.cos(i * 2 + T) * r * 0.25 * t, -r * 0.8 - t * r * 0.5, r * 0.04); c.fillStyle = '#d8f4ff'; c.fill(); } c.globalAlpha = 1;
    bz3Limb(c, -r * 0.35, -r * 0.1, scared ? -r * 0.2 : -r * 0.65, scared ? -r * 0.55 : r * 0.25, r * 0.15, col, lw);
    // tête + gros nez + lunettes rondes qui glissent
    bzBody(c, () => { c.beginPath(); c.arc(0, -r * 0.6, r * 0.46, 0, TAU); }, p.k('#ffd9b0'), 0, -r * 0.6, r * 0.46, lw);
    circle(c, r * 0.04, -r * 0.46, r * 0.08); inked(c, p.k('#f2b890'), lw * 0.5);
    for (const sd of [-1, 1]) { circle(c, sd * r * 0.2, -r * 0.62, r * 0.17); c.fillStyle = '#ffffffcc'; c.fill(); c.lineWidth = lw * 0.7; c.strokeStyle = '#a0683a'; c.stroke(); }
    bz3Eye(c, p, -r * 0.2, -r * 0.62, scared ? r * 0.16 : r * 0.13, '#3a5aa0', 0); bz3Eye(c, p, r * 0.2, -r * 0.62, scared ? r * 0.16 : r * 0.13, '#3a5aa0', 0);
    bzBrow(c, -r * 0.2, -r * 0.84, r * 0.11, scared ? -0.35 : 0.1, lw); bzBrow(c, r * 0.2, -r * 0.84, r * 0.11, scared ? 0.35 : -0.1, lw);
    if (scared) { c.beginPath(); c.ellipse(r * 0.02, -r * 0.3, r * 0.07, r * 0.09, 0, 0, TAU); c.fillStyle = '#52142c'; c.fill(); } else { c.beginPath(); c.moveTo(-r * 0.1, -r * 0.3); c.quadraticCurveTo(0, -r * 0.34, r * 0.12, -r * 0.3); c.lineWidth = lw * 0.7; c.strokeStyle = BZ3INK; c.stroke(); }
    if (!p.frozen) { const tx = r * 0.5, ty = -r * 0.78 + ((T * 0.8) % 1) * r * 0.3; c.globalAlpha = 1 - ((T * 0.8) % 1); c.beginPath(); c.ellipse(tx, ty, r * 0.05, r * 0.08, 0, 0, TAU); c.fillStyle = '#8fd8ff'; c.fill(); c.globalAlpha = 1; }   // goutte de sueur
    // chapeau pointu étoilé trop grand, qui retombe sur le front
    c.save(); c.translate(0, -r * 0.92); c.rotate(-0.12 + sw * 0.04); c.beginPath(); c.moveTo(-r * 0.7, r * 0.05); c.quadraticCurveTo(-r * 0.3, -r * 0.05, -r * 0.25, -r * 0.7); c.quadraticCurveTo(-r * 0.2, -r * 1.1, -r * 0.5 + sw * r * 0.05, -r * 1.35); c.quadraticCurveTo(r * 0.3, -r * 0.9, r * 0.28, -r * 0.55); c.quadraticCurveTo(r * 0.3, -r * 0.05, r * 0.7, r * 0.05); c.quadraticCurveTo(0, r * 0.2, -r * 0.7, r * 0.05); c.closePath(); inked(c, shade(col, -0.2), lw);
    c.beginPath(); c.rect(-r * 0.3, -r * 0.18, r * 0.6, r * 0.12); c.fillStyle = gold; c.fill();
    c.restore();
    // grimoire qui flotte autour de lui, pages qui tournent
    { const a = T * 1.3 + p.ph, bx = Math.cos(a) * r * 1.0, by = -r * 0.3 + Math.sin(a) * r * 0.25 - r * 0.2; c.save(); c.translate(bx, by); c.rotate(Math.sin(T * 3) * 0.2);
      c.beginPath(); c.rect(-r * 0.2, -r * 0.15, r * 0.4, r * 0.3); inked(c, '#8a2a4a', lw * 0.6); c.beginPath(); c.moveTo(0, -r * 0.13); c.lineTo(0, r * 0.13); c.lineWidth = lw * 0.5; c.strokeStyle = gold; c.stroke();
      c.beginPath(); c.moveTo(0, -r * 0.1); c.quadraticCurveTo(r * 0.12 * Math.cos(T * 6), -r * 0.2, r * 0.17, -r * 0.1); c.lineTo(r * 0.17, r * 0.1); c.lineTo(0, r * 0.1); c.closePath(); c.fillStyle = '#fff6e4'; c.fill(); c.restore(); bzGlow(c, bx, by, r * 0.3, '#ffd23f', 0.3); }
    // bulle de protection : plus elle est fine, plus elle est pâle ; reflets
    c.save(); const br = r * 1.4; c.globalAlpha = 0.15 + sh * 0.5; c.beginPath(); c.arc(0, -r * 0.1 + Math.sin(T * 2 + p.ph) * r * 0.02, br, 0, TAU); c.fillStyle = 'rgba(160,220,255,0.18)'; c.fill(); c.lineWidth = lw * 0.9; c.strokeStyle = '#a8e4ff'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(-br * 0.5, -br * 0.55 - r * 0.1, br * 0.15, br * 0.07, -0.7, 0, TAU); c.fill(); circle(c, -br * 0.28, -br * 0.78 - r * 0.1, br * 0.035); c.fill(); c.restore();
    c.restore();
  },

  /* ---- Chouette : sage à lunettes, sourcils touffus, ailes qui battent, plumes qui tombent (vole) ---- */
  chouette(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), fl = Math.sin(T * 9 + p.ph), gold = '#ffd23f', belly = p.k('#f4e6c8');
    const slow = Math.sin(T * 0.9 + p.ph) > 0.93;   // clignement lent et solennel
    c.save(); c.translate(0, -bz2Bob(p, 0.12) - Math.abs(fl) * r * 0.05); c.scale(f, 1);
    if (!bzLite() && !p.frozen) for (let i = 0; i < 3; i++) { const t = (T * 0.5 + i / 3) % 1; c.save(); c.globalAlpha = 1 - t; c.translate(-r * 0.2 + i * r * 0.3 + Math.sin(T * 3 + i) * r * 0.1, r * 0.4 + t * r * 1.1); c.rotate(t * 3 + i); c.beginPath(); c.ellipse(0, 0, r * 0.12, r * 0.04, 0, 0, TAU); c.fillStyle = shade(col, 0.2); c.fill(); c.restore(); }
    // aile arrière puis aile avant (battement)
    for (const [dx, a, sh2] of [[-0.35, 0.5, -0.15], [-0.15, 0.7, 0]]) { c.save(); c.translate(r * dx, -r * 0.05); c.rotate(-1.0 - fl * a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-r * 0.5, -r * 0.5, -r * 1.2, -r * 0.3); for (let k = 0; k < 4; k++) c.lineTo(-r * (1.2 - k * 0.22), -r * (0.3 - k * 0.14) + r * 0.12); c.quadraticCurveTo(-r * 0.4, r * 0.15, 0, r * 0.3); c.closePath(); inked(c, shade(col, sh2 - 0.05), lw * 0.9); c.restore(); }
    // griffes
    for (const x of [-0.18, 0.18]) { c.beginPath(); for (let k = -1; k <= 1; k++) { c.moveTo(r * x + k * r * 0.08, r * 0.75); c.lineTo(r * x + k * r * 0.12 + r * 0.04, r * 0.95); } c.lineWidth = lw * 0.9; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = lw * 0.4; c.strokeStyle = gold; c.stroke(); }
    // corps + ventre à plumetis
    bzBody(c, () => { c.beginPath(); c.ellipse(0, r * 0.2, r * 0.62, r * 0.7, 0, 0, TAU); }, col, 0, r * 0.2, r * 0.7, lw);
    c.beginPath(); c.ellipse(r * 0.05, r * 0.3, r * 0.4, r * 0.5, 0, 0, TAU); inked(c, belly, lw * 0.5);
    c.strokeStyle = shade(col, -0.2); c.lineWidth = lw * 0.5; for (let k = 0; k < 6; k++) { const x = r * (-0.15 + (k % 3) * 0.2), y = r * (0.1 + Math.floor(k / 3) * 0.3); c.beginPath(); c.arc(x, y, r * 0.07, 0.1, Math.PI - 0.1); c.stroke(); }
    // tête large avec disque facial, aigrettes
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.2, -r * 0.82); c.lineTo(sd * r * 0.5, -r * 1.2 + fl * r * 0.03); c.lineTo(sd * r * 0.55, -r * 0.7); c.closePath(); inked(c, shade(col, -0.1), lw * 0.8); }
    bzBody(c, () => { c.beginPath(); c.ellipse(0, -r * 0.5, r * 0.62, r * 0.5, 0, 0, TAU); }, col, 0, -r * 0.5, r * 0.62, lw);
    for (const sd of [-1, 1]) { circle(c, sd * r * 0.27, -r * 0.5, r * 0.26); inked(c, belly, lw * 0.5); }
    // lunettes rondes dorées
    for (const sd of [-1, 1]) { circle(c, sd * r * 0.27, -r * 0.5, r * 0.22); c.lineWidth = lw * 0.9; c.strokeStyle = BZ3INK; c.stroke(); c.lineWidth = lw * 0.5; c.strokeStyle = gold; c.stroke(); }
    c.beginPath(); c.moveTo(-r * 0.06, -r * 0.5); c.lineTo(r * 0.06, -r * 0.5); c.lineWidth = lw * 0.6; c.strokeStyle = gold; c.stroke();
    if (slow) for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * r * 0.27, -r * 0.5, r * 0.14, 0.1 * Math.PI, 0.9 * Math.PI); c.lineWidth = lw; c.strokeStyle = BZ3INK; c.stroke(); }
    else { bz3Eye(c, p, -r * 0.27, -r * 0.5, r * 0.2, '#e0902a', 0); bz3Eye(c, p, r * 0.27, -r * 0.5, r * 0.2, '#e0902a', 0); }
    bzBrow(c, -r * 0.27, -r * 0.78, r * 0.2, -0.2, lw); bzBrow(c, r * 0.27, -r * 0.78, r * 0.2, 0.2, lw);   // gros sourcils sérieux
    c.beginPath(); c.moveTo(-r * 0.09, -r * 0.4); c.lineTo(0, -r * 0.14); c.lineTo(r * 0.09, -r * 0.4); c.closePath(); inked(c, gold, lw * 0.6);
    // petit mortier (bonnet de docteur)
    c.beginPath(); c.rect(-r * 0.28, -r * 1.05, r * 0.56, r * 0.1); inked(c, '#2a2a40', lw * 0.6); c.save(); c.translate(0, -r * 1.1); c.beginPath(); c.moveTo(-r * 0.5, 0); c.lineTo(0, -r * 0.2); c.lineTo(r * 0.5, 0); c.lineTo(0, r * 0.12); c.closePath(); inked(c, '#3a3a58', lw * 0.7); c.beginPath(); c.moveTo(0, -r * 0.04); c.lineTo(r * 0.45, r * 0.05 + Math.sin(T * 3) * r * 0.02); c.lineWidth = lw * 0.5; c.strokeStyle = gold; c.stroke(); circle(c, r * 0.46, r * 0.1, r * 0.05); c.fillStyle = gold; c.fill(); c.restore();
    c.restore();
  },

  /* ---- Champignon : gros dormeur timide ; chapeau à pois, spores qui s'échappent, rougit quand on le touche ---- */
  champignon(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), sw = Math.sin(T * 5 + p.ph), puff = 0.5 + 0.5 * Math.sin(T * 1.6 + p.ph), shy = p.hit > 0.3, step = p.frozen ? 0 : Math.sin(p.walk * 5) * r * 0.06;
    const sleepy = Math.sin(T * 0.8 + p.ph) > 0.5;
    c.save(); c.translate(0, -bz2Bob(p, 0.05) - Math.abs(step)); c.scale(f, 1);
    // spores qui s'échappent du chapeau
    if (!bzLite() && !p.frozen) for (let i = 0; i < 7; i++) { const t = (T * 0.45 + i / 7) % 1; c.globalAlpha = Math.sin(t * Math.PI) * 0.7; circle(c, Math.sin(i * 2.7 + T * 0.6) * r * 0.9, -r * 1.0 - t * r * 1.2, r * (0.04 + (i % 3) * 0.015)); c.fillStyle = i % 2 ? '#fff0b0' : '#d8ffb8'; c.fill(); } c.globalAlpha = 1;
    // petits pieds
    for (const [x, s] of [[-0.3, 1], [0.3, -1]]) { c.beginPath(); c.ellipse(r * x + s * step, r * 0.9, r * 0.24, r * 0.11, 0, 0, TAU); inked(c, p.k('#f0dcc0'), lw * 0.7); }
    // pied dodu (crème), petits bras
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.5, r * 0.88); c.quadraticCurveTo(-r * 0.6, -r * 0.1, -r * 0.4, -r * 0.4); c.lineTo(r * 0.4, -r * 0.4); c.quadraticCurveTo(r * 0.6, -r * 0.1, r * 0.5, r * 0.88); c.quadraticCurveTo(0, r * 1.0, -r * 0.5, r * 0.88); c.closePath(); }, p.k('#f6e8d0'), 0, r * 0.25, r * 0.7, lw);
    for (const sd of [-1, 1]) { bz3Limb(c, sd * r * 0.5, r * 0.15, sd * r * 0.75, r * 0.5 + sw * sd * r * 0.05, r * 0.16, p.k('#f6e8d0'), lw); circle(c, sd * r * 0.77, r * 0.52 + sw * sd * r * 0.05, r * 0.1); inked(c, p.k('#f6e8d0'), lw * 0.5); }
    // visage sur le pied : yeux ensommeillés, joues roses, petite bouche
    for (const sd of [-1, 1]) {
      if (sleepy && !shy) { c.beginPath(); c.arc(sd * r * 0.2, r * 0.05, r * 0.09, 0.1 * Math.PI, 0.9 * Math.PI); c.lineWidth = lw * 0.9; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke(); }
      else bz3Eye(c, p, sd * r * 0.2, r * 0.03, r * 0.15, '#6a3a2a', 0);
      bzBlush(c, sd * r * 0.34, r * 0.2, r * (shy ? 0.18 : 0.12));
    }
    if (shy) { c.beginPath(); c.ellipse(0, r * 0.28, r * 0.06, r * 0.08, 0, 0, TAU); c.fillStyle = '#52142c'; c.fill(); } else { c.beginPath(); c.arc(0, r * 0.2, r * 0.1, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = lw * 0.7; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke(); }
    // gros chapeau rouge à pois, qui respire
    c.save(); c.translate(0, -r * 0.4); c.scale(1 + puff * 0.025, 1 + (1 - puff) * 0.02);
    const hat = () => { c.beginPath(); c.moveTo(-r * 1.15, r * 0.1); c.quadraticCurveTo(-r * 1.2, -r * 0.9, 0, -r * 0.95); c.quadraticCurveTo(r * 1.2, -r * 0.9, r * 1.15, r * 0.1); c.quadraticCurveTo(0, r * 0.28, -r * 1.15, r * 0.1); c.closePath(); };
    bzBody(c, hat, col, 0, -r * 0.4, r * 1.1, lw);
    c.save(); hat(); c.clip(); for (const [x, y, s] of [[-0.6, -0.15, 0.2], [0.0, -0.6, 0.24], [0.62, -0.2, 0.18], [-0.2, -0.05, 0.1], [0.3, -0.08, 0.12]]) { circle(c, r * x, r * y, r * s); c.fillStyle = '#fff6e8'; c.fill(); } c.restore();
    // coccinelle qui se promène sur le chapeau + petite pousse
    { const a = Math.sin(T * 0.7 + p.ph) * 0.9, bx = Math.sin(a) * r * 0.75, by = -r * 0.62 - Math.cos(a) * r * 0.2 + r * 0.2; c.save(); c.translate(bx, by); c.rotate(a * 0.6);
      c.beginPath(); c.ellipse(0, 0, r * 0.13, r * 0.1, 0, Math.PI, TAU); inked(c, '#e02a2a', lw * 0.5); c.beginPath(); c.moveTo(0, -r * 0.1); c.lineTo(0, 0); c.lineWidth = lw * 0.4; c.strokeStyle = BZ3INK; c.stroke(); for (const x of [-0.06, 0.06]) { circle(c, r * x, -r * 0.05, r * 0.025); c.fillStyle = BZ3INK; c.fill(); } c.restore(); }
    c.beginPath(); c.moveTo(-r * 0.05, -r * 0.93); c.quadraticCurveTo(-r * 0.1, -r * 1.12, -r * 0.02, -r * 1.2); c.lineWidth = lw * 1.2; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = lw * 0.5; c.strokeStyle = '#6fc84a'; c.stroke();
    for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(-r * 0.02 + sd * r * 0.1, -r * 1.2 + Math.sin(T * 3) * r * 0.01, r * 0.11, r * 0.06, sd * -0.5, 0, TAU); inked(c, '#8fe060', lw * 0.5); }
    c.beginPath(); c.moveTo(-r * 1.1, r * 0.12); c.quadraticCurveTo(0, r * 0.3, r * 1.1, r * 0.12); c.lineWidth = lw * 0.8; c.strokeStyle = BZ3INK; c.stroke();
    c.restore();
    // z z quand il somnole
    if (!bzLite() && !p.frozen && sleepy && !shy) { const t = (T * 0.8) % 1; c.globalAlpha = 1 - t; c.font = 'bold ' + Math.round(r * (0.3 + t * 0.15)) + 'px sans-serif'; c.fillStyle = '#eaf2ff'; c.strokeStyle = BZ3INK; c.lineWidth = lw * 0.5; c.strokeText('z', r * 0.6 + t * r * 0.3, -r * 0.2 - t * r * 0.6); c.fillText('z', r * 0.6 + t * r * 0.3, -r * 0.2 - t * r * 0.6); c.globalAlpha = 1; }
    c.restore();
  },
});
for (const n of ['farfadet', 'mage', 'chouette', 'champignon']) wrap3(n);
