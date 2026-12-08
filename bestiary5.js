'use strict';
/* =====================================================================
   BESTIAIRE 5 — quatre créatures « universelles » (elles peuvent apparaître sur n'importe quelle carte)
   Soigneur   : soigne les ennemis proches (anneau vert)         → CONFIG.enemies.guerisseur.heals
   Capitaine  : accélère les ennemis proches (bannière)          → .haste
   Furie      : de plus en plus rapide à mesure qu'elle est touchée → .enrage
   Mastodonte : énorme bloc de PV et d'armure, lent
   Les pouvoirs sont gérés dans update() (game.js). Style « vinyle » (wrap3, voir bestiary3.js).
   Chacune a une personnalité qui se lit dans l'animation :
   - Soigneur : moine serein, paupières closes, auréole, orbe de soin qui brille quand il va soigner.
   - Capitaine : vieux soldat moustachu et balafré, cape, bannière, gueule ouverte quand il hurle.
   - Furie : petite boule de rage ; plus elle est blessée, plus elle tremble, fume et rougeoie.
   - Mastodonte : géant paisible et somnolent, mousse sur le dos, un oiseau y fait la sieste.
   ===================================================================== */
Object.assign(ENEMY_ART, {
  /* ---- Soigneur : moine à capuche, orbe de soin, auréole, petites étoiles qui montent ---- */
  guerisseur(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), e = p.e || {}, robe = p.k('#f6f0de'), gold = '#ffd86b';
    const soon = e.healCd !== undefined && e.healCd < 0.5 ? 1 - e.healCd / 0.5 : 0;   // il va soigner : l'orbe s'embrase
    const fl = 0.5 + 0.5 * Math.sin(T * 4 + p.ph), sw = Math.sin(T * 5 + p.ph);
    c.save(); c.translate(0, -bz2Bob(p, 0.1)); c.scale(f, 1);
    bzGlow(c, 0, -r * 0.2, r * (1.3 + soon * 0.5), '#5fe0a0', 0.22 + soon * 0.25);
    // étoiles de soin qui montent
    if (!bzLite() && !p.frozen) for (let i = 0; i < 5; i++) {
      const t = (T * 0.5 + i / 5) % 1, x = Math.sin(i * 2.3 + T) * r * 0.8, y = r * 0.3 - t * r * 1.9;
      c.save(); c.globalAlpha = Math.sin(t * Math.PI) * 0.9; c.translate(x, y); c.rotate(T * 2 + i);
      c.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.04 : r * 0.1, a = k / 8 * TAU; c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath();
      c.fillStyle = i % 2 ? '#b8ffd8' : gold; c.fill(); c.restore();
    }
    // pieds nus qui dépassent
    for (const [x, s] of [[-0.28, sw], [0.14, -sw]]) { c.beginPath(); c.ellipse(r * x, r * 0.9 + s * r * 0.03, r * 0.2, r * 0.1, 0, 0, TAU); inked(c, p.k('#ffd9b0'), lw * 0.6); }
    // robe en cloche, ourlet vert, ceinture dorée
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.85, r * 0.88); c.quadraticCurveTo(-r * 1.0, -r * 0.1, -r * 0.4, -r * 0.5); c.lineTo(r * 0.4, -r * 0.5); c.quadraticCurveTo(r * 1.0, -r * 0.1, r * 0.85, r * 0.88); c.quadraticCurveTo(0, r * 1.02, -r * 0.85, r * 0.88); c.closePath(); }, robe, 0, r * 0.2, r * 0.95, lw);
    c.beginPath(); c.moveTo(-r * 0.84, r * 0.8); c.quadraticCurveTo(0, r * 0.95, r * 0.84, r * 0.8); c.lineWidth = r * 0.12; c.strokeStyle = col; c.stroke();
    c.beginPath(); c.moveTo(-r * 0.15, -r * 0.45); c.lineTo(-r * 0.2, r * 0.85); c.moveTo(r * 0.15, -r * 0.45); c.lineTo(r * 0.2, r * 0.85); c.lineWidth = r * 0.07; c.strokeStyle = col; c.stroke();
    c.beginPath(); c.rect(-r * 0.62, r * 0.12, r * 1.24, r * 0.1); inked(c, gold, lw * 0.5);
    // manches + mains jointes qui tiennent l'orbe
    bz3Limb(c, -r * 0.5, -r * 0.1, -r * 0.12, r * 0.18, r * 0.24, robe, lw); bz3Limb(c, r * 0.5, -r * 0.1, r * 0.12, r * 0.18, r * 0.24, robe, lw);
    const oy = -r * 0.05 - fl * r * 0.06, orb = r * (0.2 + soon * 0.1 + fl * 0.03);
    bzGlow(c, 0, oy, orb * 3.4, '#8fffc0', 0.7 + soon * 0.3);
    c.beginPath(); c.arc(0, oy, orb, 0, TAU); inked(c, '#b8ffd8', lw * 0.6);
    c.beginPath(); c.rect(-orb * 0.17, oy - orb * 0.55, orb * 0.34, orb * 1.1); c.rect(-orb * 0.55, oy - orb * 0.17, orb * 1.1, orb * 0.34); c.fillStyle = '#2f9b6a'; c.fill();
    for (const sd of [-1, 1]) { circle(c, sd * r * 0.1, r * 0.2, r * 0.1); inked(c, p.k('#ffd9b0'), lw * 0.5); }
    // tête : visage doux, capuche, auréole
    bzBody(c, () => { c.beginPath(); c.arc(0, -r * 0.62, r * 0.52, 0, TAU); }, p.k('#ffd9b0'), 0, -r * 0.62, r * 0.52, lw);
    for (const sd of [-1, 1]) {   // paupières closes, sourire en croissant
      c.beginPath(); c.arc(sd * r * 0.2, -r * 0.58, r * 0.1, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = lw * 0.9; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke();
      bzBlush(c, sd * r * 0.33, -r * 0.45, r * 0.12);
    }
    if (p.hit > 0.3) bzMouth(c, p, 0, -r * 0.38, r * 0.1, 'smile');
    else { c.beginPath(); c.arc(0, -r * 0.46, r * 0.12, 0.1 * Math.PI, 0.9 * Math.PI); c.lineWidth = lw * 0.8; c.strokeStyle = BZ3INK; c.stroke(); }
    c.beginPath(); c.moveTo(-r * 0.6, -r * 0.35); c.quadraticCurveTo(-r * 0.7, -r * 1.35, 0, -r * 1.3); c.quadraticCurveTo(r * 0.7, -r * 1.35, r * 0.6, -r * 0.35);
    c.quadraticCurveTo(r * 0.5, -r * 0.6, r * 0.4, -r * 0.72); c.quadraticCurveTo(0, -r * 0.98, -r * 0.4, -r * 0.72); c.quadraticCurveTo(-r * 0.5, -r * 0.6, -r * 0.6, -r * 0.35); c.closePath(); inked(c, robe, lw);
    c.beginPath(); c.moveTo(-r * 0.4, -r * 0.72); c.quadraticCurveTo(0, -r * 0.98, r * 0.4, -r * 0.72); c.lineWidth = r * 0.07; c.strokeStyle = col; c.stroke();
    const ha = -r * 1.5 - Math.sin(T * 3 + p.ph) * r * 0.05;
    c.beginPath(); c.ellipse(0, ha, r * 0.5, r * 0.13, 0, 0, TAU); c.lineWidth = r * 0.1; c.strokeStyle = BZ3INK; c.stroke(); c.lineWidth = r * 0.06; c.strokeStyle = gold; c.stroke();
    bzGlow(c, 0, ha, r * 0.8, gold, 0.35);
    c.restore();
  },

  /* ---- Capitaine : vieux soldat moustachu et balafré, casque à plume, cape, bannière ; hurle ses ordres ---- */
  capitaine(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), steel = p.k('#b4bdd0'), gold = '#e8c050', wave = Math.sin(T * 6 + p.ph), sw = Math.sin(T * 6 + p.ph);
    const shout = !p.frozen && Math.sin(T * 1.6 + p.ph) > 0.55;   // il hurle un ordre de temps en temps
    const e = p.e || {}, fury = e.hasteUntil && e.hasteUntil > (S.time || 0);
    c.save(); c.translate(0, -bz2Bob(p, 0.07)); c.scale(f, 1);
    // bannière derrière, hampe dorée, drapeau qui claque
    c.beginPath(); c.moveTo(-r * 0.55, r * 0.7); c.lineTo(-r * 0.6, -r * 1.7); c.lineWidth = lw * 1.7; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = lw * 0.7; c.strokeStyle = gold; c.stroke();
    circle(c, -r * 0.6, -r * 1.75, r * 0.09); inked(c, gold, lw * 0.6);
    c.beginPath(); c.moveTo(-r * 0.6, -r * 1.62);
    for (let i = 1; i <= 6; i++) c.lineTo(-r * 0.6 - i * r * 0.2, -r * 1.62 + Math.sin(T * 7 - i * 0.9 + p.ph) * r * 0.08 * i * 0.5);
    c.lineTo(-r * 1.65, -r * 1.3); for (let i = 6; i >= 1; i--) c.lineTo(-r * 0.6 - i * r * 0.2, -r * 1.2 + Math.sin(T * 7 - i * 0.9 + p.ph) * r * 0.08 * i * 0.5); c.lineTo(-r * 0.6, -r * 1.2); c.closePath(); inked(c, col, lw * 0.8);
    c.beginPath(); c.moveTo(-r * 0.92, -r * 1.5); c.lineTo(-r * 1.1, -r * 1.4); c.lineTo(-r * 0.92, -r * 1.3); c.lineTo(-r * 0.74, -r * 1.4); c.closePath(); c.fillStyle = gold; c.fill();   // emblème
    // cape rouge
    c.beginPath(); c.moveTo(-r * 0.4, -r * 0.2); c.quadraticCurveTo(-r * 1.1 - wave * r * 0.06, r * 0.3, -r * 1.0 - wave * r * 0.1, r * 0.95); c.lineTo(-r * 0.2, r * 0.7); c.closePath(); inked(c, shade(col, -0.15), lw);
    // jambes, bottes
    for (const [x, s] of [[-0.25, sw], [0.25, -sw]]) { bz3Limb(c, r * x, r * 0.45, r * x + s * r * 0.12, r * 0.88, r * 0.22, p.k('#4a3c5a'), lw); c.beginPath(); c.ellipse(r * x + s * r * 0.12 + r * 0.08, r * 0.93, r * 0.2, r * 0.1, 0, 0, TAU); inked(c, '#2a2030', lw * 0.6); }
    // cuirasse + ceinturon + insigne
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.62, r * 0.55); c.quadraticCurveTo(-r * 0.78, -r * 0.2, -r * 0.4, -r * 0.4); c.lineTo(r * 0.4, -r * 0.4); c.quadraticCurveTo(r * 0.78, -r * 0.2, r * 0.62, r * 0.55); c.closePath(); }, steel, 0, r * 0.1, r * 0.8, lw);
    c.beginPath(); c.rect(-r * 0.64, r * 0.32, r * 1.28, r * 0.12); inked(c, '#6a4a2a', lw * 0.5);
    c.beginPath(); c.rect(-r * 0.1, r * 0.3, r * 0.2, r * 0.16); inked(c, gold, lw * 0.4);
    c.beginPath(); c.moveTo(-r * 0.3, -r * 0.3); c.lineTo(0, r * 0.05); c.lineTo(r * 0.3, -r * 0.3); c.lineWidth = lw * 0.6; c.strokeStyle = shade(steel, -0.4); c.stroke();
    for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * r * 0.55, -r * 0.3, r * 0.2, 0, TAU); inked(c, gold, lw * 0.7); }   // épaulières
    // bras : pointe vers l'avant quand il hurle
    bz3Limb(c, r * 0.5, -r * 0.2, r * 0.9, shout ? -r * 0.7 - sw * r * 0.05 : r * 0.1 + sw * r * 0.06, r * 0.2, steel, lw); circle(c, r * 0.95, shout ? -r * 0.78 : r * 0.12, r * 0.12); inked(c, p.k('#ffd9b0'), lw * 0.6);
    // tête carrée, joues rouges, moustache, balafre
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.05, -r * 0.66, r * 0.46, r * 0.42, 0, 0, TAU); }, p.k('#f2c9a0'), r * 0.05, -r * 0.66, r * 0.46, lw);
    c.beginPath(); c.moveTo(r * 0.28, -r * 0.88); c.lineTo(r * 0.14, -r * 0.5); c.lineWidth = lw * 0.55; c.strokeStyle = '#b4506a'; c.stroke(); c.beginPath(); c.moveTo(r * 0.2, -r * 0.8); c.lineTo(r * 0.3, -r * 0.76); c.moveTo(r * 0.17, -r * 0.7); c.lineTo(r * 0.27, -r * 0.66); c.stroke();
    bz3Eye(c, p, -r * 0.08, -r * 0.66, r * 0.12, '#3a2a1a', shout ? 0.5 : 0.2); bz3Eye(c, p, r * 0.26, -r * 0.66, r * 0.12, '#3a2a1a', shout ? 0.5 : 0.2);
    bzBrow(c, -r * 0.08, -r * 0.84, r * 0.14, shout ? 0.35 : 0.15, lw); bzBrow(c, r * 0.28, -r * 0.84, r * 0.14, shout ? -0.35 : -0.15, lw);
    bzBlush(c, -r * 0.12, -r * 0.5, r * 0.1);
    if (shout || p.hit > 0.3) { c.beginPath(); c.ellipse(r * 0.1, -r * 0.4, r * 0.13, r * 0.11 + Math.abs(wave) * r * 0.03, 0, 0, TAU); c.fillStyle = '#52142c'; c.fill(); c.lineWidth = lw * 0.5; c.strokeStyle = BZ3INK; c.stroke(); }
    c.beginPath(); c.moveTo(r * 0.1, -r * 0.5); c.quadraticCurveTo(-r * 0.2, -r * 0.55, -r * 0.34, -r * 0.4 + Math.sin(T * 3) * r * 0.02); c.quadraticCurveTo(-r * 0.05, -r * 0.43, r * 0.1, -r * 0.46);
    c.quadraticCurveTo(r * 0.35, -r * 0.43, r * 0.52, -r * 0.4); c.quadraticCurveTo(r * 0.4, -r * 0.55, r * 0.1, -r * 0.5); c.closePath(); inked(c, '#5a4030', lw * 0.7);   // moustache
    // casque + cimier + plume
    c.beginPath(); c.arc(r * 0.05, -r * 0.7, r * 0.5, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(r * 0.56, -r * 0.82); c.quadraticCurveTo(r * 0.05, -r * 0.92, -r * 0.46, -r * 0.82); c.closePath(); inked(c, steel, lw);
    c.beginPath(); c.moveTo(r * 0.05, -r * 1.2); c.lineTo(r * 0.05, -r * 0.88); c.lineWidth = lw * 0.9; c.strokeStyle = gold; c.stroke();
    c.save(); c.translate(r * 0.05, -r * 1.2); c.rotate(wave * 0.1 - 0.2); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-r * 0.55, -r * 0.55, -r * 0.95, -r * 0.05 + wave * r * 0.05); c.quadraticCurveTo(-r * 0.45, -r * 0.12, 0, r * 0.1); c.closePath(); inked(c, '#e03a4a', lw * 0.8); c.restore();
    if (fury && !bzLite()) for (let i = 0; i < 3; i++) { const x = -r * 1.2 - ((T * 3 + i * 0.4) % 1) * r * 0.8; c.beginPath(); c.moveTo(x, -r * 0.1 + i * r * 0.35); c.lineTo(x - r * 0.4, -r * 0.1 + i * r * 0.35); c.lineWidth = lw * 0.5; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.stroke(); }   // lignes de vitesse
    c.restore();
  },

  /* ---- Furie : boule de poils à cornes ; la rage (PV perdus) la fait trembler, fumer et rougeoyer ---- */
  furie(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), e = p.e || {}, rage = e.maxHp ? Math.max(0, Math.min(1, 1 - e.hp / e.maxHp)) : 0;
    const sh = p.frozen ? 0 : Math.sin(T * (18 + rage * 26) + p.ph) * r * 0.04 * (0.3 + rage * 2.2), sw = Math.sin(T * 14 + p.ph), pu = 0.5 + 0.5 * Math.sin(T * (8 + rage * 10));
    c.save(); c.translate(sh, -bz2Bob(p, 0.14)); c.scale(f, 1);
    if (rage > 0.15) bzGlow(c, 0, 0, r * (1.5 + pu * 0.2), '#ff3a1a', 0.15 + rage * 0.35);
    // fumée par les naseaux / sommet du crâne
    if (!bzLite() && !p.frozen) for (let i = 0; i < 4; i++) {
      const t = (T * (0.9 + rage) + i / 4) % 1; c.globalAlpha = (1 - t) * (0.25 + rage * 0.4);
      circle(c, r * 0.3 + Math.sin(i * 3 + T * 2) * r * 0.15, -r * 0.2 - t * r * 1.6, r * (0.08 + t * 0.14)); c.fillStyle = '#d8d0d4'; c.fill();
    } c.globalAlpha = 1;
    // pattes minuscules qui piétinent
    for (const [x, s] of [[-0.35, sw], [0.3, -sw]]) { c.beginPath(); c.ellipse(r * x, r * 0.78 + Math.max(0, s) * -r * 0.08, r * 0.22, r * 0.12, 0, 0, TAU); inked(c, shade(col, -0.45), lw * 0.7); }
    // cornes ivoire
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.3, -r * 0.6); c.quadraticCurveTo(sd * r * 0.85, -r * 0.7, sd * r * 0.62, -r * 1.4); c.quadraticCurveTo(sd * r * 0.5, -r * 0.95, sd * r * 0.12, -r * 0.75); c.closePath(); inked(c, '#f4ead0', lw); }
    // corps hérissé de poils (pointes qui se dressent avec la rage)
    bzBody(c, () => { c.beginPath(); const n = 22; for (let i = 0; i <= n; i++) { const a = i / n * TAU, rr = r * (0.82 + (i % 2) * (0.14 + rage * 0.1) + Math.sin(T * 10 + i) * 0.015 * rage); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr * 0.92); } c.closePath(); }, shade(col, rage * 0.12), 0, 0, r, lw);
    // petits bras serrés
    for (const sd of [-1, 1]) { bz3Limb(c, sd * r * 0.7, r * 0.15, sd * r * 0.55, r * 0.5 + sw * r * 0.04 * sd, r * 0.2, shade(col, -0.1), lw); circle(c, sd * r * 0.52, r * 0.52, r * 0.13); inked(c, shade(col, -0.25), lw * 0.6); }
    // visage : yeux ronds injectés, sourcils en V, gros crocs
    for (const sd of [-1, 1]) {
      c.beginPath(); c.ellipse(sd * r * 0.3, -r * 0.1, r * 0.2, r * 0.23, 0, 0, TAU); c.fillStyle = '#fff4f0'; c.fill(); c.lineWidth = lw * 0.7; c.strokeStyle = BZ3INK; c.stroke();
      c.beginPath(); c.arc(sd * r * 0.3 - sd * r * 0.02 + (p.dx || 0) * r * 0.04, -r * 0.08, r * (0.1 + rage * 0.03), 0, TAU); c.fillStyle = rage > 0.5 ? '#ff1a1a' : '#c8231a'; c.fill();
      circle(c, sd * r * 0.3 - sd * r * 0.02, -r * 0.08, r * 0.045); c.fillStyle = '#1a0408'; c.fill();
      c.beginPath(); c.moveTo(sd * r * 0.62, -r * 0.4 - rage * r * 0.04); c.lineTo(sd * r * 0.06, -r * 0.2 + rage * r * 0.05); c.lineWidth = lw * 1.5; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke();
      if (rage > 0.35) { c.beginPath(); c.moveTo(sd * r * 0.6, -r * 0.02); c.lineTo(sd * r * 0.74, -r * 0.1); c.lineTo(sd * r * 0.66, r * 0.04); c.lineWidth = lw * 0.5; c.strokeStyle = '#ffb02a'; c.stroke(); }   // veines de rage
    }
    c.beginPath(); c.moveTo(-r * 0.46, r * 0.32); c.quadraticCurveTo(0, r * 0.12 + pu * r * 0.04, r * 0.46, r * 0.32); c.quadraticCurveTo(r * 0.3, r * 0.72, 0, r * 0.7); c.quadraticCurveTo(-r * 0.3, r * 0.72, -r * 0.46, r * 0.32); c.closePath(); c.fillStyle = '#4a0818'; c.fill(); c.lineWidth = lw * 0.9; c.strokeStyle = BZ3INK; c.stroke();
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.28 - r * 0.07, r * 0.27); c.lineTo(sd * r * 0.28, r * 0.5); c.lineTo(sd * r * 0.28 + r * 0.07, r * 0.27); c.closePath(); inked(c, '#fffaf0', lw * 0.5); }
    c.beginPath(); c.ellipse(0, r * 0.6, r * 0.14, r * 0.07, 0, 0, TAU); c.fillStyle = '#ff6a7a'; c.fill();   // langue
    c.restore();
  },

  /* ---- Mastodonte : colosse de pierre somnolent — mousse, plaques, défenses, trompe qui balance, oiseau endormi ---- */
  mastodonte(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.32), stone = shade(col, 0.1), step = p.frozen ? 0 : Math.sin(p.walk * 5) * r * 0.05;
    const sw = Math.sin(T * 2 + p.ph), bz = Math.sin(T * 1.1 + p.ph), snore = 0.5 + 0.5 * Math.sin(T * 1.8 + p.ph);
    c.save(); c.translate(0, -bz2Bob(p, 0.04) - Math.abs(step)); c.scale(f, 1);
    // poussière aux pas
    if (!bzLite() && !p.frozen) for (let i = 0; i < 3; i++) { const t = (T * 0.9 + i / 3) % 1; c.globalAlpha = (1 - t) * 0.35; circle(c, -r * 0.9 - t * r * 0.7, r * 0.95 - t * r * 0.25, r * (0.1 + t * 0.18)); c.fillStyle = '#d8cfc0'; c.fill(); } c.globalAlpha = 1;
    // pattes piliers
    for (const [x, ph] of [[-0.55, 0], [-0.12, 2.5], [0.32, 1.2], [0.72, 3.7]]) { const s = p.frozen ? 0 : Math.sin(p.walk * 5 + ph) * r * 0.06; bz3Limb(c, r * x, r * 0.45, r * x + s, r * 0.92, r * 0.34, dark, lw); c.beginPath(); c.ellipse(r * x + s + r * 0.04, r * 0.96, r * 0.24, r * 0.1, 0, 0, TAU); inked(c, shade(dark, -0.2), lw * 0.6); }
    // grosse carcasse
    const body = () => { c.beginPath(); c.moveTo(-r * 1.05, r * 0.7); c.quadraticCurveTo(-r * 1.25, -r * 0.5, -r * 0.2, -r * 0.88); c.quadraticCurveTo(r * 0.7, -r * 1.0, r * 1.05, -r * 0.2); c.quadraticCurveTo(r * 1.15, r * 0.4, r * 0.9, r * 0.7); c.closePath(); };
    // plaques de pierre sur le dos
    for (let i = 0; i < 4; i++) { const x = -r * 0.75 + i * r * 0.4, y = -r * 0.62 + i * r * 0.05 - Math.abs(Math.sin(i)) * 0.0; c.beginPath(); c.moveTo(x - r * 0.17, y); c.lineTo(x - r * 0.02, y - r * 0.5 - (i % 2) * r * 0.1); c.lineTo(x + r * 0.17, y); c.closePath(); inked(c, shade(stone, 0.12), lw * 0.8); }
    bzBody(c, body, col, 0, 0, r * 1.1, lw);
    // fissures, taches de mousse, rune gravée qui pulse doucement
    c.save(); body(); c.clip();
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = lw * 0.6; c.lineCap = 'round';
    for (const [x, y, x2, y2, x3, y3] of [[-0.7, 0.0, -0.5, 0.25, -0.58, 0.45], [-0.15, -0.35, 0.05, -0.12, -0.06, 0.1], [0.3, 0.2, 0.18, 0.42, 0.3, 0.6]]) { c.beginPath(); c.moveTo(r * x, r * y); c.lineTo(r * x2, r * y2); c.lineTo(r * x3, r * y3); c.stroke(); }
    for (const [x, y, s] of [[-0.45, -0.72, 0.3], [0.05, -0.8, 0.22], [0.5, -0.6, 0.26]]) { c.beginPath(); c.ellipse(r * x, r * y, r * s, r * s * 0.55, 0, 0, TAU); c.fillStyle = '#6fa04a'; c.fill(); circle(c, r * (x - 0.06), r * (y - 0.04), r * 0.05); c.fillStyle = '#a8d870'; c.fill(); }
    c.restore();
    c.beginPath(); c.moveTo(-r * 0.3, r * 0.05); c.lineTo(-r * 0.15, -r * 0.1); c.lineTo(0, r * 0.05); c.lineTo(r * 0.15, -r * 0.1); c.lineWidth = lw * 0.7; c.strokeStyle = '#ffcf6a'; c.globalAlpha = 0.5 + snore * 0.4; c.stroke(); c.globalAlpha = 1;
    bzGlow(c, 0, 0, r * 0.4, '#ffcf6a', 0.15 + snore * 0.2);
    // oiseau qui fait la sieste sur le dos
    const by = -r * 0.98 + sw * r * 0.01;
    c.beginPath(); c.ellipse(-r * 0.05, by - r * 0.1, r * 0.2, r * 0.17, 0, 0, TAU); inked(c, p.k('#7ac8e8'), lw * 0.6); circle(c, r * 0.1, by - r * 0.2, r * 0.1); inked(c, p.k('#7ac8e8'), lw * 0.5);
    c.beginPath(); c.moveTo(r * 0.04, by - r * 0.22); c.lineTo(r * 0.1, by - r * 0.2); c.lineWidth = lw * 0.5; c.strokeStyle = BZ3INK; c.stroke();
    c.beginPath(); c.moveTo(r * 0.18, by - r * 0.2); c.lineTo(r * 0.27, by - r * 0.17); c.lineTo(r * 0.18, by - r * 0.14); c.closePath(); c.fillStyle = '#ffb02a'; c.fill();
    // tête : front massif, oreilles, yeux mi-clos, sourcils broussailleux, trompe qui balance
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.8, -r * 0.05, r * 0.5, r * 0.5, 0, 0, TAU); }, stone, r * 0.8, -r * 0.05, r * 0.5, lw);
    c.beginPath(); c.ellipse(r * 0.55, -r * 0.2, r * 0.22, r * 0.3, 0.3, 0, TAU); inked(c, shade(stone, -0.12), lw * 0.7);
    const lid = bz > 0.8 ? 0.8 : 0.4;   // somnole : s'endort par moments
    for (const [x, s] of [[0.72, 0.13], [1.0, 0.11]]) {
      c.beginPath(); c.arc(r * x, -r * 0.1, r * s, 0, TAU); c.fillStyle = '#fff6e4'; c.fill(); c.lineWidth = lw * 0.6; c.strokeStyle = BZ3INK; c.stroke();
      circle(c, r * x + (p.dx || 0) * r * 0.02, -r * 0.08, r * s * 0.55); c.fillStyle = '#6a3a1a'; c.fill(); circle(c, r * x - r * 0.02, -r * 0.12, r * s * 0.2); c.fillStyle = '#fff'; c.fill();
      c.beginPath(); c.rect(r * x - r * s - 1, -r * 0.1 - r * s - 1, r * s * 2 + 2, r * s * (0.55 + lid) + 1); c.fillStyle = shade(stone, -0.05); c.fill(); c.beginPath(); c.moveTo(r * x - r * s, -r * 0.1 - r * s * (1 - 2 * lid * 0.5) + r * s); c.lineTo(r * x + r * s, -r * 0.1 - r * s * (1 - 2 * lid * 0.5) + r * s); c.lineWidth = lw * 0.8; c.strokeStyle = BZ3INK; c.stroke();
    }
    for (const x of [0.72, 1.0]) bzBrow(c, r * x, -r * 0.34, r * 0.12, x < 0.9 ? 0.15 : -0.1, lw);
    // défenses courbes + trompe qui balance
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(r * 1.0, r * 0.18 + sd * r * 0.1); c.quadraticCurveTo(r * 1.5, r * 0.45 + sd * r * 0.12, r * 1.4, r * 0.0 + sd * r * 0.08); c.quadraticCurveTo(r * 1.25, r * 0.28 + sd * r * 0.06, r * 1.0, r * 0.1 + sd * r * 0.08); c.closePath(); inked(c, '#f6ecd0', lw * 0.8); }
    c.beginPath(); c.moveTo(r * 1.05, r * 0.05); c.quadraticCurveTo(r * 1.25 + sw * r * 0.05, r * 0.4, r * 1.1 + sw * r * 0.14, r * 0.78); c.lineWidth = r * 0.26; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.2; c.strokeStyle = stone; c.stroke();
    c.beginPath(); c.moveTo(r * 1.05, r * 0.05); c.quadraticCurveTo(r * 1.25 + sw * r * 0.05, r * 0.4, r * 1.1 + sw * r * 0.14, r * 0.78); c.lineWidth = r * 0.05; c.strokeStyle = shade(stone, 0.4); c.setLineDash([r * 0.04, r * 0.1]); c.stroke(); c.setLineDash([]);
    // ronflement : petits « z »
    if (!bzLite() && !p.frozen && lid > 0.8) for (let i = 0; i < 2; i++) { const t = (T * 0.7 + i / 2) % 1; c.globalAlpha = 1 - t; c.font = 'bold ' + Math.round(r * (0.3 + t * 0.2)) + 'px sans-serif'; c.fillStyle = '#eaf2ff'; c.strokeStyle = BZ3INK; c.lineWidth = lw * 0.5; c.strokeText('z', r * 1.1 + t * r * 0.3, -r * 0.5 - t * r * 0.6); c.fillText('z', r * 1.1 + t * r * 0.3, -r * 0.5 - t * r * 0.6); } c.globalAlpha = 1;
    c.restore();
  },
});
for (const n of ['guerisseur', 'capitaine', 'furie', 'mastodonte']) wrap3(n);
