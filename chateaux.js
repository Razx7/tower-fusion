'use strict';

/* =====================================================================
   CHÂTEAUX : un par monde, au bout du chemin (refaits en entier).
   Repère : origine au centre, sol à y = 24, largeur ≈ ±40, hauteur ≈ -66.
   t = temps (animation), k = secousse quand un ennemi passe (0 à 1).
   Pièces communes (castleWall, castleTower…) : worlds.js. Dégâts : castleDamage.
   ===================================================================== */
// Pierres d'un mur arrondi (tour ronde) avec léger volume
function ctRound(c, x, y, w, h, col) {
  c.beginPath(); c.rect(x - w / 2, y, w, h);
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, shade(col, 0.28)); g.addColorStop(0.45, col); g.addColorStop(1, shade(col, -0.3));
  inked(c, g, 2);
}
// Toit pointu avec liseré et bardeaux
function ctRoof(c, x, y, w, h, col) {
  c.beginPath(); c.moveTo(x - w / 2 - 3, y); c.quadraticCurveTo(x - w * 0.18, y - h * 0.55, x, y - h); c.quadraticCurveTo(x + w * 0.18, y - h * 0.55, x + w / 2 + 3, y); c.closePath();
  inked(c, volume(c, x - 3, y - h * 0.4, w * 0.6, col, 0.4, -0.3), 2.2);
  c.save(); c.clip(); c.strokeStyle = 'rgba(42,29,63,0.25)'; c.lineWidth = 1;
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x - w, y - i * h / 4); c.lineTo(x + w, y - i * h / 4); c.stroke(); } c.restore();
}
// Herse (grille) dans une porte
function ctPortcullis(c, x, yb, w, h) {
  c.save(); c.beginPath(); c.moveTo(x - w / 2, yb); c.lineTo(x - w / 2, yb - h + w / 2); c.arc(x, yb - h + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, yb); c.closePath(); c.clip();
  c.strokeStyle = 'rgba(30,20,40,0.85)'; c.lineWidth = 1.6;
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x + i * w / 7, yb - h); c.lineTo(x + i * w / 7, yb); c.stroke(); }
  for (let j = 1; j < 5; j++) { c.beginPath(); c.moveTo(x - w / 2, yb - j * h / 5); c.lineTo(x + w / 2, yb - j * h / 5); c.stroke(); } c.restore();
}
// Torche / brasero dont la flamme danse
function ctFlame(c, x, y, s, t, col) {
  const fl = Math.sin(t * 14 + x) * s * 0.18;
  c.beginPath(); c.moveTo(x - s * 0.5, y); c.quadraticCurveTo(x - s * 0.7, y - s, x + fl, y - s * 1.8); c.quadraticCurveTo(x + s * 0.7, y - s, x + s * 0.5, y); c.closePath(); inked(c, col || '#ff8a2a', 1.4);
  c.fillStyle = '#ffe27a'; c.beginPath(); c.ellipse(x, y - s * 0.5, s * 0.22, s * 0.45, 0, 0, 6.283); c.fill();
}
function ctCastleShadowArc(c, w) { c.fillStyle = 'rgba(0,0,0,0.12)'; c.beginPath(); c.ellipse(0, 24, w, 4, 0, 0, 6.283); c.fill(); }

const CASTLE_ART = {
  // ---- Prairie : château royal, donjon central, tours rondes aux toits rouges, pont-levis ----
  grass(c, t) {
    const stone = '#cfd4e0', dark = '#a3abbd';
    ctRound(c, 0, -34, 30, 58, stone); castleBricks(c, -15, -34, 30, 58);          // donjon
    castleCrenels(c, -17, -41, 34, 4, stone);
    ctRoof(c, 0, -41, 24, 22, '#e8505b'); castleFlag(c, 0, -63, 12, '#ffd23f', t);
    castleWindow(c, 0, -26, 7, 11, true, false, '#ffe9a0');
    for (const sx of [-30, 30]) {                                                   // tours rondes
      ctRound(c, sx, -22, 18, 46, dark); castleBricks(c, sx - 9, -22, 18, 46);
      ctRoof(c, sx, -22, 22, 26, '#d63a48'); castleFlag(c, sx, -48, 10, '#ff5a6a', t, true);
      castleWindow(c, sx, -8, 5, 9, true, false, '#ffe9a0');
    }
    for (const sx of [-17, 17]) { castleWall(c, sx - 6, -4, 12, 28, stone); castleBricks(c, sx - 6, -4, 12, 28); castleCrenels(c, sx - 6, -10, 12, 2, stone); }
    // porte voûtée, herse et pont-levis
    castleDoor(c, 0, 24, 20, 24, '#7a4a26'); ctPortcullis(c, 0, 24, 18, 22);
    c.beginPath(); c.moveTo(-10, 24); c.lineTo(10, 24); c.lineTo(14, 30); c.lineTo(-14, 30); c.closePath(); inked(c, '#8a5a2e', 1.6);
    // lierre et fleurs au pied
    for (const [x, cl] of [[-40, '#4ea84a'], [40, '#4ea84a'], [-8, '#5aba50']]) { c.beginPath(); c.ellipse(x, 23, 8, 5, 0, 0, 6.283); inked(c, volume(c, x, 22, 8, cl), 1.5); c.fillStyle = '#ff7aa8'; circle(c, x - 2, 21, 1.5); c.fill(); circle(c, x + 3, 23, 1.4); c.fill(); }
  },
  // ---- Désert : palais du sultan, coupoles en bulbe, arche à frise, palmier ----
  sand(c, t) {
    const sandC = '#f0d89f', dark = '#d4b270', teal = '#2fb6c9';
    for (const sx of [-31, 31]) {                                                  // minarets
      castleWall(c, sx - 6, -34, 12, 58, dark);
      c.beginPath(); c.rect(sx - 8, -37, 16, 5); inked(c, sandC, 1.6);
      c.beginPath(); c.moveTo(sx - 7, -37); c.quadraticCurveTo(sx - 9, -49, sx, -56); c.quadraticCurveTo(sx + 9, -49, sx + 7, -37); c.closePath(); inked(c, volume(c, sx, -46, 9, teal, 0.5), 2);
      c.fillStyle = '#ffcb3d'; circle(c, sx, -58, 2.2); c.fill(); c.lineWidth = 1.2; c.strokeStyle = INK; c.stroke();
      castleWindow(c, sx, -22, 4, 9, false, true);
    }
    castleWall(c, -24, -14, 48, 38, sandC);
    c.beginPath(); c.rect(-24, -8, 48, 5); inked(c, teal, 1.4); c.fillStyle = '#ffcb3d'; for (let x = -20; x <= 20; x += 8) { polygon(c, x, -5.5, 2, 4, 0); c.fill(); }
    for (const [x, rr] of [[-14, 8], [14, 8]]) { c.beginPath(); c.moveTo(x - rr, -14); c.bezierCurveTo(x - rr - 3, -22, x - 2, -26, x, -32); c.bezierCurveTo(x + 2, -26, x + rr + 3, -22, x + rr, -14); c.closePath(); inked(c, volume(c, x, -22, rr, '#e8a03a', 0.5), 1.8); }
    c.beginPath(); c.moveTo(-14, -14); c.bezierCurveTo(-22, -30, -7, -40, 0, -54); c.bezierCurveTo(7, -40, 22, -30, 14, -14); c.closePath(); inked(c, volume(c, -2, -32, 17, teal, 0.55, -0.3), 2.2);
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -52); c.quadraticCurveTo(-6, -34, -10, -15); c.moveTo(0, -52); c.quadraticCurveTo(6, -34, 10, -15); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -54); c.lineTo(0, -62); c.stroke(); c.beginPath(); c.arc(0, -64, 3.5, 0.4, 5.9); c.strokeStyle = '#ffcb3d'; c.lineWidth = 2.2; c.stroke();
    castleDoor(c, 0, 24, 18, 22, '#8a4a22', true); c.strokeStyle = '#ffcb3d'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 4, 11, Math.PI, 0); c.stroke();
    castleFlag(c, 31, -58, 0, teal, t, true);
    c.beginPath(); c.moveTo(44, 22); c.quadraticCurveTo(42 + Math.sin(t) * 1.5, 8, 46, -4); c.lineWidth = 3.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.8; c.strokeStyle = '#a8793a'; c.stroke();
    for (let i = 0; i < 5; i++) { c.save(); c.translate(46, -4); c.rotate(-2.6 + i * 0.6 + Math.sin(t * 1.5) * 0.04); c.beginPath(); c.ellipse(8, 0, 9, 2.6, 0, 0, 6.283); inked(c, '#3aa84a', 1.2); c.restore(); }
  },
  // ---- Glacier : citadelle de glace, flèches de cristal, aurore ----
  ice(c, t) {
    const ice = '#dff3fc', dark = '#aad4ec';
    ctRound(c, 0, -30, 34, 54, ice);
    c.strokeStyle = 'rgba(80,150,200,0.35)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-14 + i * 9, -28); c.lineTo(-10 + i * 9, 22); c.stroke(); }
    for (const [sx, h] of [[-30, 52], [30, 52], [-15, 70], [15, 70]]) {            // flèches de cristal
      const big = h > 60, w = big ? 8 : 12;
      ctRound(c, sx, -h + 30 + (big ? 6 : 0), w * 1.6, h - 6, dark);
      c.beginPath(); c.moveTo(sx - w, -h + 36); c.lineTo(sx - 3, -h + 14); c.lineTo(sx, -h - 4); c.lineTo(sx + 3, -h + 14); c.lineTo(sx + w, -h + 36); c.closePath();
      const g = c.createLinearGradient(sx - w, -h, sx + w, -h + 36); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#8fd8ff'); g.addColorStop(1, '#4a8cff'); inked(c, g, 2);
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(sx, -h); c.lineTo(sx - 2, -h + 30); c.stroke();
    }
    castleWall(c, -22, -2, 44, 26, ice);
    c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(-20 + i * 8, -3, 4.2, 2.2, 0, 0, 6.283); c.fill(); }
    for (const [x, l] of [[-18, 7], [-8, 5], [6, 8], [17, 5]]) { c.beginPath(); c.moveTo(x - 2.5, -2); c.lineTo(x, -2 + l); c.lineTo(x + 2.5, -2); c.closePath(); inked(c, '#f4fcff', 1.1); }
    castleWindow(c, 0, -16, 7, 11, true, false, '#9fe8ff'); castleDoor(c, 0, 24, 18, 20, '#4a7ab0');
    const fy = -76 + Math.sin(t * 2) * 2;
    c.beginPath(); c.moveTo(0, fy - 8); c.lineTo(5, fy); c.lineTo(0, fy + 8); c.lineTo(-5, fy); c.closePath(); inked(c, volume(c, 0, fy, 7, '#9fe8ff'), 1.6);
    if (!FX.reduced) { c.save(); c.globalCompositeOperation = 'lighter'; const g2 = c.createRadialGradient(0, fy, 0, 0, fy, 26); g2.addColorStop(0, 'rgba(160,240,255,0.5)'); g2.addColorStop(1, 'rgba(160,240,255,0)'); c.fillStyle = g2; c.fillRect(-26, fy - 26, 52, 52); c.restore(); }
  },
  // ---- Volcan : forteresse d'obsidienne, pointes, braseros, porte de lave ----
  lava(c, t) {
    const rock = '#4e4048', dark = '#352a31', glow = 0.7 + 0.3 * Math.sin(t * 3);
    c.beginPath(); c.moveTo(-30, 24); c.lineTo(-22, 8); c.lineTo(22, 8); c.lineTo(30, 24); c.closePath(); inked(c, '#2a1d21', 2);   // socle rocheux
    castleWall(c, -24, -14, 48, 24, rock); castleBricks(c, -24, -14, 48, 24);
    c.beginPath(); c.moveTo(-24, -14); for (let i = 0; i < 7; i++) { c.lineTo(-24 + i * 7 + 3.5, -23); c.lineTo(-24 + (i + 1) * 7, -14); } c.closePath(); inked(c, rock, 1.8);
    for (const sx of [-30, 30, 0]) {
      const big = sx === 0, h = big ? 74 : 56, w = big ? 22 : 16;
      castleTower(c, sx, -h + 22, w, h - 6, dark);
      c.beginPath(); c.moveTo(sx - w / 2 - 3, -h + 22); c.lineTo(sx - w / 4, -h + 8); c.lineTo(sx, -h - 6); c.lineTo(sx + w / 4, -h + 8); c.lineTo(sx + w / 2 + 3, -h + 22); c.closePath(); inked(c, '#241a20', 2);
      castleWindow(c, sx, -h + 36, 5, 8, true, false, 'rgba(255,' + Math.round(120 + 60 * glow) + ',40,1)');
      ctFlame(c, sx, -h - 6, big ? 6 : 4.5, t, '#ff7a2a');
    }
    c.strokeStyle = 'rgba(255,' + Math.round(110 + 60 * glow) + ',40,0.95)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-19, -10); c.lineTo(-15, -3); c.lineTo(-18, 6); c.moveTo(18, -9); c.lineTo(15, -1); c.lineTo(18, 7); c.stroke();
    castleDoor(c, 0, 24, 18, 22, '#1a1014');
    c.fillStyle = 'rgba(255,140,40,' + 0.5 * glow + ')'; c.beginPath(); c.moveTo(-8, 24); c.lineTo(-8, 8); c.arc(0, 8, 8, Math.PI, 0); c.lineTo(8, 24); c.closePath(); c.fill();
    c.beginPath(); c.arc(0, -22, 5, 0, 6.283); inked(c, '#e8dcc8', 1.4); c.fillStyle = INK; circle(c, -2, -22.5, 1.4); c.fill(); circle(c, 2, -22.5, 1.4); c.fill();
    c.beginPath(); c.moveTo(-14, 26); c.quadraticCurveTo(0, 32 + Math.sin(t * 2) * 1.5, 14, 26); c.strokeStyle = 'rgba(255,120,30,0.8)'; c.lineWidth = 4; c.stroke();
  },
  // ---- Vide : citadelle astrale flottante, anneau de runes, orbe ----
  void(c, t) {
    const fl = Math.sin(t * 1.6) * 2.5, wall = '#8470d0', dark = '#5e4ea6';
    c.beginPath(); c.moveTo(-36, 16); c.lineTo(36, 16); c.lineTo(24, 26); c.lineTo(10, 38); c.lineTo(-4, 33); c.lineTo(-18, 40); c.lineTo(-30, 26); c.closePath(); inked(c, '#3a2f5c', 2);
    c.fillStyle = 'rgba(255,123,232,0.65)'; for (const [x, y] of [[-14, 27], [6, 29], [18, 21]]) { polygon(c, x, y, 2.6, 4, 0); c.fill(); }
    c.save(); c.translate(0, fl);
    for (const [sx, h] of [[-28, 48], [28, 48], [0, 62]]) {
      castleTower(c, sx, 16 - h, sx ? 14 : 20, h, dark);
      c.beginPath(); c.moveTo(sx - (sx ? 9 : 13), 16 - h); c.lineTo(sx, 16 - h - 20); c.lineTo(sx + (sx ? 9 : 13), 16 - h); c.closePath(); inked(c, volume(c, sx, 16 - h - 8, 10, '#ff7be8', 0.4), 2);
      castleWindow(c, sx, 16 - h + 14, 4, 8, true, false, '#ff9cf0');
    }
    castleWall(c, -20, -10, 40, 26, wall); castleCrenels(c, -20, -17, 40, 5, wall);
    castleDoor(c, 0, 16, 14, 16, '#2a1d4a');
    c.restore();
    const oy = -62 + fl * 1.4 - 18;
    c.save(); c.translate(0, oy); c.strokeStyle = 'rgba(224,200,255,0.8)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, 0, 15, 5, 0, 0, 6.283); c.stroke();
    for (let i = 0; i < 4; i++) { const a = t * 1.5 + i * 1.571; c.fillStyle = '#e0c8ff'; polygon(c, Math.cos(a) * 15, Math.sin(a) * 5, 2.2, 4, a); c.fill(); }
    circle(c, 0, 0, 6); inked(c, volume(c, 0, 0, 6, '#ff7be8', 0.7), 1.8); c.restore();
    for (let i = 0; i < 3; i++) { const a = t * 0.8 + i * 2.09; c.save(); c.translate(Math.cos(a) * 40, -6 + Math.sin(a * 1.3) * 10); c.rotate(a); polygon(c, 0, 0, 3.5, 4, 0); inked(c, '#9a7ae0', 1.2); c.restore(); }
  },
  // ---- Jungle : temple à gradins, visage de pierre, lianes, torches ----
  jungle(c, t) {
    const st = '#a4ab92', dk = '#7e866e', moss = '#4cc24a';
    for (let i = 0; i < 4; i++) {                                                  // gradins
      const w = 84 - i * 18, y = 24 - (i + 1) * 15;
      c.beginPath(); c.rect(-w / 2, y, w, 15); inked(c, volume(c, -w * 0.2, y + 6, w * 0.6, i % 2 ? st : '#b2b9a0', 0.3), 2);
      c.strokeStyle = 'rgba(42,29,63,0.25)'; c.lineWidth = 1; for (let x = -w / 2 + 8; x < w / 2; x += 11) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 15); c.stroke(); }
    }
    c.beginPath(); c.rect(-12, -50, 24, 20); inked(c, st, 2);                   // sanctuaire
    c.beginPath(); c.moveTo(-15, -50); c.lineTo(0, -62); c.lineTo(15, -50); c.closePath(); inked(c, dk, 2);
    // escalier central
    c.beginPath(); c.moveTo(-9, 24); c.lineTo(-5, -30); c.lineTo(5, -30); c.lineTo(9, 24); c.closePath(); inked(c, '#8a6a3c', 1.6);
    c.strokeStyle = 'rgba(42,29,63,0.35)'; c.lineWidth = 1; for (let y = 20; y > -30; y -= 5) { c.beginPath(); c.moveTo(-8 + (24 - y) * 0.07, y); c.lineTo(8 - (24 - y) * 0.07, y); c.stroke(); }
    // visage de pierre sculpté
    c.beginPath(); c.arc(0, -40, 7, 0, 6.283); inked(c, '#c4cab0', 1.6); c.fillStyle = INK; circle(c, -2.6, -41.5, 1.5); c.fill(); circle(c, 2.6, -41.5, 1.5); c.fill(); c.fillRect(-2.5, -37, 5, 1.6);
    // torches et lianes
    for (const sx of [-36, 36]) { c.beginPath(); c.moveTo(sx, 24); c.lineTo(sx, -2); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#7a4a22'; c.stroke(); ctFlame(c, sx, -3, 4, t, '#ff8a2a'); }
    c.strokeStyle = moss; c.lineWidth = 2.2; c.lineCap = 'round';
    for (const [x, l] of [[-34, 18], [-20, 12], [22, 15], [36, 20], [-4, 10]]) { c.beginPath(); c.moveTo(x, 24 - 15 * ((x * 7 | 0) % 3 + 1)); c.quadraticCurveTo(x + 3 + Math.sin(t + x) * 1.2, 24 - 15 * ((x * 7 | 0) % 3 + 1) + l / 2, x, 24 - 15 * ((x * 7 | 0) % 3 + 1) + l); c.stroke(); }
    for (const [x, y] of [[-26, 2], [26, -8], [-14, -22]]) { c.beginPath(); c.ellipse(x, y, 7, 3, 0, 0, 6.283); inked(c, moss, 1.2); }
    castleFlag(c, 0, -62, 10, '#ffb02e', t, true);
  },
  // ---- Plage : château de sable, phare rayé, drapeau coquillage ----
  beach(c, t) {
    const sand = '#f0d08a', dark = '#d4aa62';
    ctRound(c, -30, -14, 18, 38, dark);                                            // tourelles
    ctRound(c, 30, -14, 18, 38, dark);
    for (const sx of [-30, 30]) { castleCrenels(c, sx - 10, -20, 20, 3, dark); castleFlag(c, sx, -20, 12, '#ff6f61', t, true); }
    castleWall(c, -22, -8, 44, 32, sand);
    c.strokeStyle = 'rgba(160,110,50,0.3)'; c.lineWidth = 1; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-18 + (i % 5) * 9, -2 + Math.floor(i / 5) * 12, 1.5, 0, 6.283); c.stroke(); }
    castleCrenels(c, -22, -15, 44, 5, sand);
    // phare rayé au centre
    c.beginPath(); c.moveTo(-9, -8); c.lineTo(-6, -50); c.lineTo(6, -50); c.lineTo(9, -8); c.closePath(); inked(c, '#fff', 2);
    c.save(); c.clip(); c.fillStyle = '#ff6f61'; for (let y = -48; y < -8; y += 16) c.fillRect(-10, y, 20, 8); c.restore();
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-9, -8); c.lineTo(-6, -50); c.lineTo(6, -50); c.lineTo(9, -8); c.stroke();
    c.beginPath(); c.rect(-7, -60, 14, 10); inked(c, '#ffe9a0', 1.8);
    c.beginPath(); c.moveTo(-9, -60); c.lineTo(0, -70); c.lineTo(9, -60); c.closePath(); inked(c, '#ff6f61', 1.8);
    if (!FX.reduced) { c.save(); c.globalCompositeOperation = 'lighter'; const a = Math.sin(t * 2) * 0.5 + 0.5, g = c.createRadialGradient(0, -55, 0, 0, -55, 24); g.addColorStop(0, 'rgba(255,240,150,' + 0.6 * a + ')'); g.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = g; c.fillRect(-24, -80, 48, 50); c.restore(); }
    castleDoor(c, 0, 24, 16, 18, '#8a5a30', true);
    // coquillage, seau et pelle
    c.beginPath(); c.ellipse(-38, 22, 5, 4, 0, 0, 6.283); inked(c, '#ffb4c4', 1.2);
    c.beginPath(); c.moveTo(34, 14); c.lineTo(46, 14); c.lineTo(44, 25); c.lineTo(36, 25); c.closePath(); inked(c, '#3fa7ff', 1.6);
    c.strokeStyle = '#ffd23f'; c.lineWidth = 2; c.beginPath(); c.moveTo(48, 28); c.lineTo(42, 8); c.stroke();
    c.beginPath(); c.moveTo(-44, 26); c.quadraticCurveTo(-30, 30 + Math.sin(t * 2) * 1.5, -12, 26); c.strokeStyle = 'rgba(88,200,232,0.7)'; c.lineWidth = 4; c.stroke();
  },
  // ---- Cirque : grand chapiteau rayé, rideau d'entrée, fanions ----
  circus(c, t) {
    const red = '#e8223a', cream = '#fff3e0';
    c.beginPath(); c.moveTo(-40, 24); c.lineTo(-40, -8); c.quadraticCurveTo(-40, -20, -28, -28); c.lineTo(-6, -50); c.lineTo(6, -50); c.lineTo(28, -28); c.quadraticCurveTo(40, -20, 40, -8); c.lineTo(40, 24); c.closePath();
    inked(c, cream, 2.4);
    c.save(); c.clip(); c.fillStyle = red; for (let i = -6; i <= 6; i += 2) { c.beginPath(); c.moveTo(0, -52); c.lineTo(i * 8 - 4, 26); c.lineTo(i * 8 + 4, 26); c.closePath(); c.fill(); }
    const g = c.createLinearGradient(-40, 0, 40, 0); g.addColorStop(0, 'rgba(255,255,255,0.28)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.25)'); c.fillStyle = g; c.fillRect(-42, -52, 84, 80); c.restore();
    c.strokeStyle = INK; c.lineWidth = 2.4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-40, 24); c.lineTo(-40, -8); c.quadraticCurveTo(-40, -20, -28, -28); c.lineTo(-6, -50); c.lineTo(6, -50); c.lineTo(28, -28); c.quadraticCurveTo(40, -20, 40, -8); c.lineTo(40, 24); c.closePath(); c.stroke();
    // festons dorés
    c.fillStyle = '#ffd23f'; for (let x = -38; x < 38; x += 11) { c.beginPath(); c.moveTo(x, -10); c.quadraticCurveTo(x + 5.5, 0, x + 11, -10); c.closePath(); c.fill(); c.lineWidth = 1.2; c.strokeStyle = INK; c.stroke(); }
    // rideau d'entrée
    c.beginPath(); c.moveTo(-13, 24); c.lineTo(-13, 2); c.quadraticCurveTo(0, -10, 13, 2); c.lineTo(13, 24); c.closePath(); inked(c, '#5a1a7a', 2);
    c.beginPath(); c.moveTo(-13, 24); c.quadraticCurveTo(-9, 8, -2, 2); c.lineTo(-13, 2); c.closePath(); inked(c, '#8a3ab0', 1.6); c.beginPath(); c.moveTo(13, 24); c.quadraticCurveTo(9, 8, 2, 2); c.lineTo(13, 2); c.closePath(); inked(c, '#8a3ab0', 1.6);
    c.fillStyle = 'rgba(255,230,140,0.55)'; c.fillRect(-1.5, 4, 3, 20);
    // mâts et fanions
    for (const [x, y, cl] of [[-6, -50, '#ffd23f'], [6, -50, '#3fa7ff']]) castleFlag(c, x, y, 12, cl, t + x, true);
    for (const sx of [-40, 40]) { c.beginPath(); c.moveTo(sx, 24); c.lineTo(sx, -24); c.lineWidth = 3.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.8; c.strokeStyle = '#d6d6e0'; c.stroke(); castleFlag(c, sx, -24, 0, sx < 0 ? '#ff5a6a' : '#4aa8ff', t, true); }
    c.fillStyle = '#ffd23f'; star(c, 0, -30, 6); c.fill(); c.lineWidth = 1.4; c.strokeStyle = INK; c.stroke();
    for (const [x, cl] of [[-48, '#ff5a6a'], [-44, '#ffd23f'], [46, '#4aa8ff']]) { const b = Math.sin(t * 1.5 + x) * 1.5; c.strokeStyle = 'rgba(42,29,63,0.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, 24); c.lineTo(x + b, 4); c.stroke(); c.beginPath(); c.ellipse(x + b, -1, 5, 6.5, 0, 0, 6.283); inked(c, volume(c, x - 1, -3, 6, cl, 0.5), 1.4); }
  },
  // ---- Marécage : manoir sur pilotis, toit de travers, lanterne verte ----
  swamp(c, t) {
    const wood = '#6b5232', dk = '#4a3a24', moss = '#7aa03a';
    for (const x of [-26, -10, 10, 26]) { c.beginPath(); c.rect(x - 2.5, 4, 5, 22); inked(c, dk, 1.6); }    // pilotis
    c.beginPath(); c.rect(-32, 0, 64, 5); inked(c, '#7a6038', 1.8);                                            // plancher
    castleWall(c, -26, -26, 52, 26, wood);
    c.strokeStyle = 'rgba(20,12,6,0.45)'; c.lineWidth = 1; for (let x = -22; x < 26; x += 7) { c.beginPath(); c.moveTo(x, -26); c.lineTo(x, 0); c.stroke(); }
    // tour penchée
    c.save(); c.translate(18, -26); c.rotate(0.07); castleWall(c, -9, -30, 18, 32, wood);
    c.beginPath(); c.moveTo(-13, -30); c.lineTo(0, -52); c.lineTo(13, -30); c.closePath(); inked(c, '#3a4a2a', 2); castleWindow(c, 0, -17, 5, 9, true, false, '#b6e05a'); c.restore();
    // toit de travers couvert de mousse
    c.beginPath(); c.moveTo(-32, -26); c.lineTo(-6, -50); c.lineTo(8, -46); c.lineTo(30, -26); c.closePath(); inked(c, '#4a5a30', 2.2);
    c.fillStyle = moss; for (const [x, y] of [[-18, -35], [-4, -45], [12, -38]]) { c.beginPath(); c.ellipse(x, y, 7, 3, 0.2, 0, 6.283); c.fill(); }
    castleWindow(c, -14, -14, 7, 10, true, false, '#b6e05a'); castleWindow(c, 4, -14, 7, 10, false);
    castleDoor(c, -4, 0, 12, 16, '#2a1d10');
    // échelle / ponton et lanterne
    c.beginPath(); c.moveTo(-12, 5); c.lineTo(-24, 24); c.lineTo(-18, 24); c.lineTo(-6, 5); c.closePath(); inked(c, '#8a6a3c', 1.4);
    c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-34, -6); c.lineTo(-34, 6); c.stroke();
    const gl = 0.6 + Math.sin(t * 3) * 0.3; c.beginPath(); c.rect(-37, 6, 6, 8); inked(c, 'rgba(190,255,90,' + (0.7 + gl * 0.3) + ')', 1.4);
    if (!FX.reduced) bzGlowLite(c, -34, 10, 22, 0.3 + gl * 0.2);
    c.strokeStyle = moss; c.lineWidth = 2; c.lineCap = 'round'; for (const x of [-30, -6, 22, 30]) { c.beginPath(); c.moveTo(x, 4); c.quadraticCurveTo(x + 1 + Math.sin(t + x) * 1.2, 10, x, 17); c.stroke(); }
    c.beginPath(); c.ellipse(0, 25, 40, 4, 0, 0, 6.283); c.fillStyle = 'rgba(40,70,50,0.55)'; c.fill();
  },
  // ---- Savane : fort tribal, palissade d'acacia, huttes de chaume, tour de guet à totem ----
  savanna(c, t) {
    const wood = '#9a6a3a', thatch = '#e0b84a';
    for (let x = -42; x <= 42; x += 7) { const h = 18 + ((x * 3) % 5 + 5) % 5; c.beginPath(); c.moveTo(x - 3.5, 24); c.lineTo(x - 3.5, 24 - h); c.lineTo(x, 24 - h - 4); c.lineTo(x + 3.5, 24 - h); c.lineTo(x + 3.5, 24); c.closePath(); inked(c, volume(c, x, 24 - h / 2, 6, wood, 0.3), 1.4); }   // palissade
    for (const [hx, w] of [[-28, 22], [28, 22]]) {                                  // huttes rondes
      c.beginPath(); c.rect(hx - w / 2, -2, w, 24); inked(c, volume(c, hx - 3, 10, w, '#c4916a', 0.3), 2);
      c.beginPath(); c.moveTo(hx - w / 2 - 4, -2); c.quadraticCurveTo(hx, -22, hx, -26); c.quadraticCurveTo(hx, -22, hx + w / 2 + 4, -2); c.closePath(); inked(c, volume(c, hx - 3, -12, w * 0.7, thatch, 0.4), 2);
      c.save(); c.clip(); c.strokeStyle = 'rgba(120,80,20,0.4)'; c.lineWidth = 1; for (let i = -4; i < 5; i++) { c.beginPath(); c.moveTo(hx, -26); c.lineTo(hx + i * 3.5, -2); c.stroke(); } c.restore();
      castleDoor(c, hx, 22, 8, 12, '#4a2a10');
    }
    // grande tour de guet centrale en bois
    for (const x of [-9, 9]) { c.beginPath(); c.moveTo(x, 24); c.lineTo(x * 0.7, -32); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = wood; c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = 2.4; for (const y of [14, 2, -10, -22]) { c.beginPath(); c.moveTo(-9 + (24 - y) * 0.0 - (y < 0 ? 0 : 0), y); c.lineTo(9, y); c.stroke(); }
    c.strokeStyle = wood; c.lineWidth = 1.2; for (const y of [14, 2, -10, -22]) { c.beginPath(); c.moveTo(-8, y); c.lineTo(8, y); c.stroke(); }
    c.beginPath(); c.rect(-14, -38, 28, 8); inked(c, volume(c, 0, -34, 18, wood, 0.3), 2);
    for (let x = -12; x <= 12; x += 6) { c.beginPath(); c.rect(x - 2, -44, 4, 6); inked(c, wood, 1.4); }
    c.beginPath(); c.moveTo(-17, -44); c.quadraticCurveTo(0, -66, 17, -44); c.closePath(); inked(c, volume(c, -3, -54, 16, thatch, 0.4), 2);
    // totem et drapeau de plumes
    c.beginPath(); c.rect(-2, -62, 4, 12); inked(c, '#7a4a22', 1.4);
    castleFlag(c, 0, -62, 8, '#e8402e', t, true);
    for (const [x, y, cl] of [[-5, -34, '#e8402e'], [0, -34, '#ffd23f'], [5, -34, '#2fb6c9']]) { c.fillStyle = cl; c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x, y + 6); c.lineTo(x + 2, y); c.closePath(); c.fill(); }
    castleDoor(c, 0, 24, 14, 16, '#4a2a10'); c.fillStyle = '#ffcb3d'; circle(c, 0, 6, 2); c.fill();
    c.fillStyle = '#e8c870'; for (const [x, y, s] of [[-44, 22, 5], [44, 22, 6]]) { c.beginPath(); c.ellipse(x, y, s, s * 0.6, 0, Math.PI, 0); c.fill(); }
  },

  // ---- Cité des Nuages : temple blanc aux colonnes dorées sur son nuage ----
  sky(c, t) {
    for (const [x, y, r] of [[-30, 22, 12], [-14, 24, 14], [8, 24, 15], [28, 22, 12], [0, 18, 12]]) { circle(c, x, y, r); inked(c, '#ffffff', 1.6); }
    for (const x of [-26, -13, 13, 26]) { c.beginPath(); c.rect(x - 4, -14, 8, 34); inked(c, volume(c, x - 1, 4, 10, '#fff6e0', 0.35), 1.8); c.beginPath(); c.rect(x - 6, -18, 12, 5); inked(c, '#ffd23f', 1.4); }
    c.beginPath(); c.moveTo(-36, -18); c.lineTo(0, -46); c.lineTo(36, -18); c.closePath(); inked(c, volume(c, -6, -30, 30, '#fff6e0', 0.4), 2.2);
    c.beginPath(); c.arc(0, -29, 5, 0, Math.PI * 2); inked(c, '#ffcb3d', 1.4);
    c.beginPath(); c.rect(-10, -12, 20, 32); inked(c, volume(c, -2, 6, 14, '#e8dcc0', 0.35), 2); castleDoor(c, 0, 20, 12, 18, '#6a4a2a');
    castleFlag(c, 0, -46, 9, '#4aa8ff', t, true);
    c.fillStyle = '#ffd23f'; star(c, 0, -58, 4); c.fill();
  },
  // ---- Cimetière : manoir hanté, tourelles pointues, fenêtres vertes ----
  crypt(c, t) {
    const st = '#6e6a86', dk = '#4a4660';
    c.beginPath(); c.rect(-32, -10, 64, 32); inked(c, volume(c, -8, 6, 36, st, 0.3), 2.2);
    for (const sx of [-30, 30]) { c.beginPath(); c.rect(sx - 8, -32, 16, 54); inked(c, volume(c, sx - 2, -4, 16, dk, 0.3), 2); c.beginPath(); c.moveTo(sx - 11, -32); c.lineTo(sx, -56); c.lineTo(sx + 11, -32); c.closePath(); inked(c, '#2a2440', 2); castleWindow(c, sx, -18, 5, 9, true, false, '#8affc0'); }
    c.beginPath(); c.rect(-12, -34, 24, 30); inked(c, volume(c, -3, -20, 18, st, 0.3), 2); c.beginPath(); c.moveTo(-15, -34); c.lineTo(0, -66); c.lineTo(15, -34); c.closePath(); inked(c, '#2a2440', 2);
    castleWindow(c, 0, -22, 6, 11, true, false, '#8affc0'); castleWindow(c, -16, 4, 5, 9, true, false, '#8affc0'); castleWindow(c, 16, 4, 5, 9, true, false, '#8affc0');
    castleDoor(c, 0, 22, 12, 16, '#1a1428'); castleFlag(c, 0, -66, 8, '#8affc0', t, true);
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-46, 22); c.lineTo(-46, 8); c.moveTo(-52, 14); c.lineTo(-40, 14); c.moveTo(46, 22); c.lineTo(46, 8); c.moveTo(40, 14); c.lineTo(52, 14); c.stroke();
  },
  // ---- Cavernes de Cristal : forteresse de gemmes taillées ----
  crystal(c, t) {
    const cols = ['#6fd0ff', '#c070ff', '#5fe8b0', '#6fd0ff', '#c070ff'];
    c.beginPath(); c.moveTo(-40, 22); c.lineTo(-34, 4); c.lineTo(34, 4); c.lineTo(40, 22); c.closePath(); inked(c, volume(c, -8, 12, 40, '#5a6a9a', 0.3), 2.2);
    [[-30, 34, 12], [-14, 54, 14], [0, 76, 18], [15, 50, 14], [31, 36, 12]].forEach(([x, h, w], i) => {
      c.beginPath(); c.moveTo(x - w / 2, 6); c.lineTo(x - w / 2, 6 - h * 0.7); c.lineTo(x, 6 - h); c.lineTo(x + w / 2, 6 - h * 0.7); c.lineTo(x + w / 2, 6); c.closePath(); inked(c, volume(c, x - 2, 6 - h * 0.5, w, cols[i], 0.45), 2);
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(x - w / 2 + 1.6, 6 - h * 0.65, 2, h * 0.45);
    });
    castleDoor(c, 0, 22, 13, 15, '#101a38'); castleFlag(c, 0, -70, 8, '#ff5a8a', t, true);
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, -20, 4, 0, -20, 50); g.addColorStop(0, 'rgba(150,230,255,0.3)'); g.addColorStop(1, 'rgba(150,230,255,0)'); c.fillStyle = g; c.fillRect(-55, -70, 110, 100); c.restore();
  },
};
