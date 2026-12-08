'use strict';
/* =====================================================================
   BESTIAIRE 7 — quatre créatures « universelles » de plus (toutes les cartes), style vinyle (wrap3)
   Ninja      : minuscule et très rapide, écharpe qui flotte, clignote entre deux pas
   Automate   : petit robot de fer-blanc blindé, clé dans le dos, étincelles quand il est touché
   Dragonnet  : bébé dragon qui vole, éternue de petites flammes, ailes trop petites
   Gelée royale : grosse gelée vaniteuse à couronne, qui tremble et garde un bonbon dedans
   Aucun pouvoir spécial : `flying` seulement pour le Dragonnet.
   ===================================================================== */
Object.assign(ENEMY_ART, {
  /* ---- Ninja : cagoule + bandeau, grands yeux déterminés, écharpe, shuriken qui tourne ---- */
  ninja(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), sw = Math.sin(T * 13 + p.ph), hop = Math.abs(sw), red = '#e0243a';
    c.save(); c.translate(0, -hop * r * 0.15 - bz2Bob(p, 0.03)); c.scale(f, 1);
    // images rémanentes
    if (!bzLite() && !p.frozen) for (let i = 1; i <= 3; i++) { c.globalAlpha = 0.16 / i; c.beginPath(); c.ellipse(-r * 0.5 * i, r * 0.2, r * 0.4, r * 0.65, 0, 0, TAU); c.fillStyle = col; c.fill(); } c.globalAlpha = 1;
    // pétales de cerisier qui tourbillonnent derrière lui
    if (!bzLite() && !p.frozen) for (let i = 0; i < 6; i++) { const t = (T * 0.9 + i / 6) % 1; c.save(); c.globalAlpha = Math.sin(t * Math.PI) * 0.9; c.translate(-r * (0.4 + t * 1.6), -r * 0.6 + t * r * 1.2 + Math.sin(T * 4 + i * 2) * r * 0.2); c.rotate(T * 3 + i); c.beginPath(); c.ellipse(0, 0, r * 0.1, r * 0.05, 0, 0, TAU); c.fillStyle = i % 2 ? '#ffc0d8' : '#ff9ac0'; c.fill(); c.restore(); }
    // écharpe qui flotte loin derrière
    c.beginPath(); c.moveTo(-r * 0.1, -r * 0.35);
    for (let i = 1; i <= 6; i++) c.lineTo(-r * (0.1 + i * 0.22), -r * 0.35 + Math.sin(T * 9 - i * 0.8 + p.ph) * r * 0.1 * i * 0.4 - i * r * 0.03);
    for (let i = 6; i >= 1; i--) c.lineTo(-r * (0.1 + i * 0.22), -r * 0.2 + Math.sin(T * 9 - i * 0.8 + p.ph) * r * 0.1 * i * 0.4 - i * r * 0.03); c.lineTo(-r * 0.1, -r * 0.18); c.closePath(); inked(c, red, lw * 0.8);
    // jambes qui filent
    for (const [x, s] of [[-0.12, sw], [0.14, -sw]]) { bz3Limb(c, r * x, r * 0.4, r * x + s * r * 0.35, r * 0.82 - Math.max(0, -s) * r * 0.15, r * 0.18, '#1e1c34', lw); c.beginPath(); c.ellipse(r * x + s * r * 0.35 + r * 0.08, r * 0.86 - Math.max(0, -s) * r * 0.15, r * 0.17, r * 0.08, 0, 0, TAU); inked(c, '#0c0a18', lw * 0.6); }
    // torse + ceinture rouge
    bzBody(c, () => { c.beginPath(); c.ellipse(0, r * 0.12, r * 0.44, r * 0.5, 0, 0, TAU); }, col, 0, r * 0.12, r * 0.5, lw);
    c.beginPath(); c.rect(-r * 0.44, r * 0.2, r * 0.88, r * 0.1); inked(c, red, lw * 0.5);
    bz3Limb(c, -r * 0.3, -r * 0.05, -r * 0.55, r * 0.25 - sw * r * 0.1, r * 0.14, col, lw);
    // bras qui tient un kunai ; shuriken en rotation au-dessus
    bz3Limb(c, r * 0.3, -r * 0.05, r * 0.65, r * 0.1 + sw * r * 0.1, r * 0.14, col, lw);
    c.save(); c.translate(r * 0.85, r * 0.0 + sw * r * 0.05); c.rotate(-0.6); c.beginPath(); c.moveTo(0, -r * 0.3); c.lineTo(r * 0.06, 0); c.lineTo(0, r * 0.06); c.lineTo(-r * 0.06, 0); c.closePath(); inked(c, '#cfd8e8', lw * 0.5); c.restore();
    c.save(); c.translate(r * 0.15, -r * 1.12); c.rotate(T * 8); c.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.06 : r * 0.2, a = k / 8 * TAU; c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); inked(c, '#cfd8e8', lw * 0.6); circle(c, 0, 0, r * 0.04); c.fillStyle = BZ3INK; c.fill(); c.restore();
    // tête cagoulée : bande de peau, yeux déterminés
    bzBody(c, () => { c.beginPath(); c.arc(0.0, -r * 0.55, r * 0.5, 0, TAU); }, col, 0, -r * 0.55, r * 0.5, lw);
    c.beginPath(); c.ellipse(r * 0.04, -r * 0.55, r * 0.4, r * 0.17, 0, 0, TAU); inked(c, p.k('#ffd9b0'), lw * 0.6);
    bz3Eye(c, p, -r * 0.12, -r * 0.55, r * 0.14, '#2a2a4a', 0.35); bz3Eye(c, p, r * 0.22, -r * 0.55, r * 0.14, '#2a2a4a', 0.35);
    bzBrow(c, -r * 0.12, -r * 0.72, r * 0.13, 0.4, lw); bzBrow(c, r * 0.22, -r * 0.72, r * 0.13, -0.4, lw);
    // bandeau avec plaque + nœud qui vole
    c.beginPath(); c.rect(-r * 0.5, -r * 0.82, r * 1.0, r * 0.14); inked(c, red, lw * 0.6); c.beginPath(); c.rect(-r * 0.15, -r * 0.84, r * 0.34, r * 0.18); inked(c, '#cfd8e8', lw * 0.5);
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(-r * 0.5, -r * 0.75); c.quadraticCurveTo(-r * 0.8, -r * 0.7 + sd * r * 0.1 + Math.sin(T * 9 + sd) * r * 0.08, -r * 1.0, -r * 0.75 + sd * r * 0.22 + Math.sin(T * 9 + sd) * r * 0.1); c.lineWidth = r * 0.1; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.06; c.strokeStyle = red; c.stroke(); }
    c.restore();
  },

  /* ---- Automate : robot de fer-blanc, antenne à ampoule, œil-lentille, clé qui tourne, étincelles ---- */
  automate(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), e = p.e || {}, sw = Math.sin(p.walk * 5), blink = Math.sin(T * 4 + p.ph), steel = p.k('#b8c0d0'), lowHp = e.maxHp && e.hp / e.maxHp < 0.4;
    c.save(); c.translate(0, -bz2Bob(p, 0.05) - Math.abs(sw) * r * 0.04); c.scale(f, 1);
    // fumée de vapeur au dos + étincelles si abîmé
    if (!bzLite() && !p.frozen) for (let i = 0; i < 3; i++) { const t = (T * 0.8 + i / 3) % 1; c.globalAlpha = (1 - t) * 0.4; circle(c, -r * 0.7 - t * r * 0.2, -r * 0.3 - t * r * 1.0, r * (0.08 + t * 0.14)); c.fillStyle = '#e8eef8'; c.fill(); } c.globalAlpha = 1;
    // chenilles-pieds à ressort
    for (const [x, s] of [[-0.3, sw], [0.3, -sw]]) { c.beginPath(); for (let k = 0; k <= 4; k++) c.lineTo(r * x + (k % 2 ? 0.07 : -0.07) * r, r * 0.55 + k * r * 0.08 - Math.max(0, s) * r * 0.05); c.lineWidth = lw * 0.9; c.strokeStyle = BZ3INK; c.stroke(); c.beginPath(); c.rect(r * x - r * 0.22, r * 0.86 - Math.max(0, s) * r * 0.05, r * 0.44, r * 0.12); inked(c, '#4a4a60', lw * 0.6); }
    // clé à ailettes qui tourne dans le dos
    c.save(); c.translate(-r * 0.5, r * 0.05); c.rotate(T * 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r * 0.2); c.lineWidth = lw * 1.5; c.strokeStyle = BZ3INK; c.stroke(); c.lineWidth = lw * 0.6; c.strokeStyle = '#ffd23f'; c.stroke(); for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * r * 0.12, -r * 0.2, r * 0.1, r * 0.07, 0, 0, TAU); inked(c, '#ffd23f', lw * 0.6); } c.restore();
    // corps de tôle : rivets, hublot de cœur qui bat
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.55, r * 0.62); c.lineTo(-r * 0.6, -r * 0.2); c.quadraticCurveTo(-r * 0.6, -r * 0.4, -r * 0.4, -r * 0.4); c.lineTo(r * 0.4, -r * 0.4); c.quadraticCurveTo(r * 0.6, -r * 0.4, r * 0.6, -r * 0.2); c.lineTo(r * 0.55, r * 0.62); c.closePath(); }, steel, 0, r * 0.12, r * 0.75, lw);
    for (const [x, y] of [[-0.45, -0.28], [0.45, -0.28], [-0.43, 0.5], [0.43, 0.5]]) { circle(c, r * x, r * y, r * 0.04); c.fillStyle = shade(steel, -0.3); c.fill(); }
    const beat = 0.5 + 0.5 * Math.sin(T * (lowHp ? 10 : 5)); c.beginPath(); c.arc(0, r * 0.18, r * 0.2, 0, TAU); inked(c, '#2a2a40', lw * 0.8); bzGlow(c, 0, r * 0.18, r * 0.45, lowHp ? '#ff6a3a' : '#6affc0', 0.5 + beat * 0.4); circle(c, 0, r * 0.18, r * (0.1 + beat * 0.04)); c.fillStyle = lowHp ? '#ff9a6a' : '#b8ffe0'; c.fill();
    // bras pince : l'un salue, l'autre balance
    bz3Limb(c, -r * 0.6, 0, -r * 0.8, r * 0.38 + sw * r * 0.05, r * 0.15, steel, lw); bz3Limb(c, r * 0.6, 0, r * 0.85, -r * 0.1 - Math.abs(Math.sin(T * 4)) * r * 0.1, r * 0.15, steel, lw);
    for (const [x, y] of [[-0.8, 0.45 + sw * 0.05], [0.88, -0.2]]) { c.beginPath(); c.arc(r * x, r * y, r * 0.12, 0.3, TAU - 0.3); c.lineWidth = lw * 1.3; c.strokeStyle = BZ3INK; c.stroke(); c.lineWidth = lw * 0.5; c.strokeStyle = '#6a6a80'; c.stroke(); }
    { const fx = r * 0.88, fy = -r * 0.2 - Math.abs(Math.sin(T * 4)) * r * 0.1; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + r * 0.05, fy - r * 0.4); c.lineWidth = lw * 1.1; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = lw * 0.5; c.strokeStyle = '#4ab04a'; c.stroke();
      c.save(); c.translate(fx + r * 0.05, fy - r * 0.44); c.rotate(Math.sin(T * 3) * 0.3); for (let k = 0; k < 6; k++) { c.save(); c.rotate(k / 6 * TAU); c.beginPath(); c.ellipse(0, -r * 0.1, r * 0.05, r * 0.09, 0, 0, TAU); inked(c, '#fffaf0', lw * 0.4); c.restore(); } circle(c, 0, 0, r * 0.06); inked(c, '#ffd23f', lw * 0.4); c.restore(); }
    // tête carrée à grand œil-lentille, antenne à ampoule
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.45, -r * 0.35); c.lineTo(-r * 0.45, -r * 0.95); c.quadraticCurveTo(-r * 0.45, -r * 1.05, -r * 0.35, -r * 1.05); c.lineTo(r * 0.35, -r * 1.05); c.quadraticCurveTo(r * 0.45, -r * 1.05, r * 0.45, -r * 0.95); c.lineTo(r * 0.45, -r * 0.35); c.closePath(); }, col, 0, -r * 0.7, r * 0.55, lw);
    c.beginPath(); c.ellipse(-r * 0.05, -r * 0.7, r * 0.3, r * 0.22, 0, 0, TAU); inked(c, '#1e1e30', lw * 0.8);
    const dx = (p.dx || 0) * r * 0.05; bz3Eye(c, p, -r * 0.17 + dx, -r * 0.7, r * 0.14, '#38e0c8', 0); bz3Eye(c, p, r * 0.07 + dx, -r * 0.7, r * 0.14, '#38e0c8', 0);
    c.beginPath(); c.moveTo(r * 0.2, -r * 0.5); c.lineTo(r * 0.38, -r * 0.5); c.moveTo(r * 0.2, -r * 0.43); c.lineTo(r * 0.38, -r * 0.43); c.lineWidth = lw * 0.5; c.strokeStyle = BZ3INK; c.stroke();   // haut-parleur
    c.beginPath(); c.moveTo(0, -r * 1.05); c.lineTo(r * 0.05, -r * 1.35); c.lineWidth = lw * 1.2; c.strokeStyle = BZ3INK; c.stroke(); c.lineWidth = lw * 0.4; c.strokeStyle = '#d8d8e8'; c.stroke();
    const on = blink > 0; bzGlow(c, r * 0.05, -r * 1.4, r * 0.5, '#ffd23f', on ? 0.8 : 0.2); circle(c, r * 0.05, -r * 1.4, r * 0.1); inked(c, on ? '#fff0a0' : '#8a8050', lw * 0.6);
    if ((lowHp || p.hit > 0.3) && !bzLite()) for (let i = 0; i < 3; i++) { const t = (T * 5 + i * 0.33) % 1; c.beginPath(); c.moveTo(r * (0.2 + i * 0.1), -r * 0.2); c.lineTo(r * (0.2 + i * 0.1) + (i - 1) * r * 0.2 * t, -r * 0.2 - r * 0.3 * t); c.lineWidth = lw * 0.6; c.strokeStyle = '#ffe070'; c.globalAlpha = 1 - t; c.stroke(); c.globalAlpha = 1; }
    c.restore();
  },

  /* ---- Dragonnet : bébé dragon rond, ailes minuscules qui s'agitent, éternue des flammes, dent de lait ---- */
  dragonnet(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), fl = Math.sin(T * 14 + p.ph), belly = p.k('#ffe0a0'), sneeze = (T * 0.45 + p.ph * 0.2) % 1, sn = sneeze > 0.9 ? (sneeze - 0.9) * 10 : 0;
    c.save(); c.translate(0, -bz2Bob(p, 0.1) - Math.abs(fl) * r * 0.04); c.scale(f, 1);
    // aile arrière / queue à pointe de flèche
    c.beginPath(); c.moveTo(-r * 0.4, r * 0.4); c.quadraticCurveTo(-r * 1.0, r * 0.7 + Math.sin(T * 4) * r * 0.1, -r * 1.2, r * 0.2 + Math.sin(T * 4 + 1) * r * 0.15); c.lineWidth = r * 0.2; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.13; c.strokeStyle = col; c.stroke();
    c.save(); c.translate(-r * 1.2, r * 0.2 + Math.sin(T * 4 + 1) * r * 0.15); c.beginPath(); c.moveTo(0, 0); c.lineTo(-r * 0.2, -r * 0.18); c.lineTo(-r * 0.15, r * 0.02); c.lineTo(-r * 0.2, r * 0.22); c.closePath(); inked(c, '#ff6a2a', lw * 0.6); c.restore();
    for (const sd of [-0.1, 0.2]) { c.save(); c.translate(r * sd, -r * 0.1); c.rotate(-0.9 - fl * 0.5); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-r * 0.4, -r * 0.5, -r * 0.8, -r * 0.2); c.quadraticCurveTo(-r * 0.6, -r * 0.1, -r * 0.7, r * 0.1); c.quadraticCurveTo(-r * 0.4, r * 0.0, 0, r * 0.2); c.closePath(); inked(c, shade(col, sd < 0 ? -0.2 : 0.05), lw * 0.8); c.restore(); }
    { const t = T * 2 + p.ph, bx = r * 0.9 + Math.cos(t) * r * 0.15, by = -r * 1.1 + Math.sin(t * 1.3) * r * 0.12, fk = Math.sin(T * 14) * r * 0.03;
      bzGlow(c, bx, by, r * 0.45, '#ff9a3a', 0.6); c.beginPath(); c.moveTo(bx - r * 0.12, by + r * 0.1); c.quadraticCurveTo(bx - r * 0.16, by - r * 0.1, bx + fk, by - r * 0.3); c.quadraticCurveTo(bx + r * 0.16, by - r * 0.05, bx + r * 0.12, by + r * 0.1); c.quadraticCurveTo(bx, by + r * 0.2, bx - r * 0.12, by + r * 0.1); c.closePath(); inked(c, '#ff8a2a', lw * 0.6);
      c.beginPath(); c.ellipse(bx, by + r * 0.08, r * 0.06, r * 0.08, 0, 0, TAU); c.fillStyle = '#ffe070'; c.fill(); for (const sd of [-1, 1]) { circle(c, bx + sd * r * 0.04, by + r * 0.03, r * 0.025); c.fillStyle = BZ3INK; c.fill(); } }
    // pattes
    for (const x of [-0.25, 0.2]) { c.beginPath(); c.ellipse(r * x, r * 0.78, r * 0.18, r * 0.12, 0, 0, TAU); inked(c, shade(col, -0.1), lw * 0.7); for (let k = -1; k <= 1; k++) { circle(c, r * x + k * r * 0.08 + r * 0.04, r * 0.88, r * 0.03); c.fillStyle = '#fff0d0'; c.fill(); } }
    // gros ventre rond + écailles du ventre + dos à pointes
    for (let i = 0; i < 4; i++) { const x = -r * 0.35 + i * r * 0.2; c.beginPath(); c.moveTo(x - r * 0.1, -r * 0.62 + i * r * 0.04); c.lineTo(x, -r * 0.85 + i * r * 0.04); c.lineTo(x + r * 0.1, -r * 0.62 + i * r * 0.04); c.closePath(); inked(c, '#ff8a3a', lw * 0.6); }
    bzBody(c, () => { c.beginPath(); c.ellipse(0, r * 0.2, r * 0.68, r * 0.62, 0, 0, TAU); }, col, 0, r * 0.2, r * 0.7, lw);
    c.beginPath(); c.ellipse(r * 0.1, r * 0.35, r * 0.42, r * 0.42, 0, 0, TAU); inked(c, belly, lw * 0.5); c.strokeStyle = shade(belly, -0.2); c.lineWidth = lw * 0.5; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(r * 0.1, r * (0.12 + k * 0.17), r * 0.3, 0.2, Math.PI - 0.2); c.stroke(); }
    bz3Limb(c, r * 0.3, r * 0.1, r * 0.55, r * 0.3, r * 0.14, col, lw);
    // grosse tête : petites cornes, museau, joues, dent de lait
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.2 + r * 0.05, -r * 0.88); c.lineTo(sd * r * 0.32 + r * 0.05, -r * 1.2); c.lineTo(sd * r * 0.42 + r * 0.05, -r * 0.82); c.closePath(); inked(c, '#fff0d0', lw * 0.7); }
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.08, -r * 0.5, r * 0.62, r * 0.52, 0, 0, TAU); }, col, r * 0.08, -r * 0.5, r * 0.62, lw);
    c.beginPath(); c.ellipse(r * 0.5, -r * 0.35, r * 0.3, r * 0.22, 0, 0, TAU); inked(c, shade(col, 0.12), lw * 0.7);
    for (const sd of [-1, 1]) { circle(c, r * 0.5 + sd * r * 0.06, -r * 0.45, r * 0.03 + sn * r * 0.04); c.fillStyle = BZ3INK; c.fill(); }
    bz3Eye(c, p, -r * 0.1, -r * 0.62, r * 0.19, '#e0902a', 0); bz3Eye(c, p, r * 0.3, -r * 0.62, r * 0.19, '#e0902a', 0);
    bzBlush(c, -r * 0.2, -r * 0.4, r * 0.12); bzBlush(c, r * 0.3, -r * 0.25, r * 0.1);
    if (sn > 0 || p.hit > 0.3) { c.beginPath(); c.ellipse(r * 0.62, -r * 0.2, r * 0.12, r * 0.1 + sn * r * 0.05, 0, 0, TAU); c.fillStyle = '#52142c'; c.fill();
      if (!bzLite()) for (let i = 0; i < 4; i++) { const t = (sn + i * 0.2) % 1; c.globalAlpha = 1 - t; circle(c, r * 0.75 + t * r * 0.7, -r * 0.2 - t * r * 0.1 + Math.sin(i * 3) * r * 0.05, r * (0.07 + t * 0.12)); c.fillStyle = i % 2 ? '#ffd23f' : '#ff6a2a'; c.fill(); } c.globalAlpha = 1; }
    else { c.beginPath(); c.arc(r * 0.55, -r * 0.2, r * 0.1, 0.1 * Math.PI, 0.9 * Math.PI); c.lineWidth = lw * 0.7; c.strokeStyle = BZ3INK; c.stroke(); c.beginPath(); c.moveTo(r * 0.5, -r * 0.14); c.lineTo(r * 0.53, -r * 0.06); c.lineTo(r * 0.57, -r * 0.14); c.closePath(); c.fillStyle = '#fffaf0'; c.fill(); }
    c.restore();
  },

  /* ---- Gelée royale : grosse gelée rose à couronne, vaniteuse, bonbon prisonnier, tremble comme de la gélatine ---- */
  gelee(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), wob = p.frozen ? 0 : Math.sin(T * 4 + p.ph), sq = 1 + wob * 0.06, hop = p.frozen ? 0 : Math.abs(Math.sin(T * 3 + p.ph));
    c.save(); c.translate(0, -hop * r * 0.12); c.scale(f * (1 + hop * 0.04), 1); c.translate(0, r * 0.9); c.scale(1, sq); c.translate(0, -r * 0.9);
    // flaque + bulles
    c.beginPath(); c.ellipse(0, r * 0.95, r * 1.1, r * 0.14, 0, 0, TAU); c.fillStyle = shade(col, 0.1) + '66'; c.fill();
    const body = () => { c.beginPath(); c.moveTo(-r * 0.95, r * 0.9); c.quadraticCurveTo(-r * 1.05, -r * 0.1 + wob * r * 0.05, -r * 0.5, -r * 0.55); c.quadraticCurveTo(0, -r * 0.85, r * 0.5, -r * 0.55); c.quadraticCurveTo(r * 1.05, -r * 0.1 - wob * r * 0.05, r * 0.95, r * 0.9); c.quadraticCurveTo(0, r * 1.05, -r * 0.95, r * 0.9); c.closePath(); };
    bzBody(c, body, col, 0, 0, r * 1.1, lw);
    // intérieur translucide : bulles, bonbon, étoile
    c.save(); body(); c.clip();
    for (const [x, y, s] of [[-0.5, 0.5, 0.12], [0.55, 0.2, 0.09], [-0.2, 0.75, 0.07], [0.3, 0.65, 0.1]]) { const yy = y - ((T * 0.15 + x) % 0.3); circle(c, r * x, r * yy, r * s); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = lw * 0.5; c.stroke(); }
    c.save(); c.translate(r * 0.4, r * 0.55); c.rotate(Math.sin(T * 1.5) * 0.3); c.beginPath(); c.ellipse(0, 0, r * 0.14, r * 0.1, 0, 0, TAU); inked(c, '#ffd23f', lw * 0.5); c.beginPath(); c.moveTo(-r * 0.14, 0); c.lineTo(-r * 0.26, -r * 0.08); c.lineTo(-r * 0.26, r * 0.08); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.beginPath(); c.moveTo(r * 0.14, 0); c.lineTo(r * 0.26, -r * 0.08); c.lineTo(r * 0.26, r * 0.08); c.closePath(); c.fill(); c.restore();
    { const dy = Math.sin(T * 1.8 + p.ph) * r * 0.05; c.save(); c.translate(-r * 0.5, r * 0.55 + dy); c.rotate(Math.sin(T * 1.8) * 0.15); c.globalAlpha = 0.9;
      c.beginPath(); c.ellipse(0, 0, r * 0.17, r * 0.12, 0, 0, TAU); inked(c, '#ffe24a', lw * 0.5); circle(c, r * 0.1, -r * 0.14, r * 0.09); inked(c, '#ffe24a', lw * 0.5);
      c.beginPath(); c.moveTo(r * 0.17, -r * 0.15); c.lineTo(r * 0.27, -r * 0.12); c.lineTo(r * 0.17, -r * 0.09); c.closePath(); c.fillStyle = '#ff8a2a'; c.fill(); circle(c, r * 0.12, -r * 0.16, r * 0.02); c.fillStyle = BZ3INK; c.fill(); c.restore(); }
    c.restore();
    // visage hautain : yeux mi-clos brillants, petit sourire en coin, joues
    for (const sd of [-1, 1]) { bz3Eye(c, p, sd * r * 0.3, r * 0.1, r * 0.17, '#a02a6a', sd * -0.2); c.beginPath(); c.moveTo(sd * r * 0.5, r * 0.0); c.lineTo(sd * r * 0.1, r * 0.03 - sd * r * 0.03); c.lineWidth = lw * 1.3; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke(); bzBlush(c, sd * r * 0.5, r * 0.32, r * 0.14); }
    c.beginPath(); c.moveTo(-r * 0.15, r * 0.38); c.quadraticCurveTo(r * 0.05, r * 0.5, r * 0.3, r * 0.34); c.lineWidth = lw * 0.8; c.strokeStyle = BZ3INK; c.stroke();
    // couronne dorée aux pierres, légèrement de travers ; petit sceptre-cuillère
    c.save(); c.translate(0, -r * 0.62 - wob * r * 0.03); c.rotate(0.12 + wob * 0.04); c.beginPath(); c.moveTo(-r * 0.4, 0); c.lineTo(-r * 0.44, -r * 0.4); c.lineTo(-r * 0.22, -r * 0.2); c.lineTo(0, -r * 0.5); c.lineTo(r * 0.22, -r * 0.2); c.lineTo(r * 0.44, -r * 0.4); c.lineTo(r * 0.4, 0); c.closePath(); inked(c, '#ffd23f', lw * 0.8);
    for (const [x, y, k] of [[-0.44, -0.4, '#ff4a6a'], [0, -0.5, '#4ac8ff'], [0.44, -0.4, '#6aff9a']]) { circle(c, r * x, r * y, r * 0.06); c.fillStyle = k; c.fill(); }
    c.beginPath(); c.rect(-r * 0.4, -r * 0.06, r * 0.8, r * 0.08); c.fillStyle = '#c8962a'; c.fill(); c.restore();
    if (!bzLite() && !p.frozen) for (let i = 0; i < 3; i++) { const t = (T * 0.6 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(t * Math.PI); c.translate(Math.sin(i * 3) * r * 0.9, -r * 0.7 - t * r * 0.6); c.rotate(T + i); c.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.025 : r * 0.07, a = k / 8 * TAU; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fillStyle = '#fff0b0'; c.fill(); c.restore(); }   // étincelles de vanité
    c.restore();
  },
});
for (const n of ['ninja', 'automate', 'dragonnet', 'gelee']) wrap3(n);
