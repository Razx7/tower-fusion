'use strict';

/* =====================================================================
   HYBRIDES 3 : une tête dessinée sur mesure pour chacun des 15 hybrides récents
   (avant : deux mini-têtes de tours collées). Même socle violet, même animation
   (respiration, flottement, écrasement au tir) + halo des deux couleurs d'origine,
   étincelles qui tournent et couronne au niveau 4. Les 4 premiers hybrides
   (Tempête, Peste, Rail, Tesla) gardent leur dessin de models.js.
   ===================================================================== */
const H3_EYES = (c, p, x, y, gap, r, mood) => toonEyes(c, p.u, x, y, gap, r, p.angle, p.ph, p.time, mood);
const h3Fall = (t, i) => (t * 0.9 + i * 0.27) % 1;   // 0..1 : progression d'une particule qui tombe/monte

// Canon qui vise : part de (x, y), longueur len, épaisseur w
function h3Gun(c, p, x, y, len, w, col, tip) {
  const { u, angle, fk } = p, k = -fk * 3 * u;
  c.save(); c.translate(x, y); c.rotate(angle);
  roundRect(c, k + 2 * u, -w / 2, len, w, w * 0.3);
  const g = c.createLinearGradient(0, -w / 2, 0, w / 2); g.addColorStop(0, shade(col, 0.45)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.38)); inked(c, g, 1.5 * u);
  roundRect(c, k + len - u, -w / 2 - 1.2 * u, 4 * u, w + 2.4 * u, 1.4 * u); inked(c, tip, 1.3 * u);
  if (fk > 0) { c.fillStyle = tip; circle(c, k + len + 6 * u, 0, 2 * u + 5 * u * fk); c.fill(); }
  c.restore();
}
// Flamme animée dont la base est en (x, y)
function h3Flame(c, u, x, y, s, time, ph, outer, inner) {
  const f = 1 + Math.sin(time * 11 + ph + x) * 0.14, sw = Math.sin(time * 7 + ph + x) * s * 0.18;
  c.beginPath(); c.moveTo(x - s * 0.55, y); c.quadraticCurveTo(x - s * 0.7, y - s * 0.9 * f, x + sw, y - s * 1.7 * f); c.quadraticCurveTo(x + s * 0.7, y - s * 0.9 * f, x + s * 0.55, y); c.closePath(); inked(c, outer, 1.2 * u);
  c.beginPath(); c.moveTo(x - s * 0.28, y); c.quadraticCurveTo(x - s * 0.3, y - s * 0.6 * f, x + sw * 0.6, y - s * 1.0 * f); c.quadraticCurveTo(x + s * 0.3, y - s * 0.6 * f, x + s * 0.28, y); c.closePath(); c.fillStyle = inner; c.fill();
}
// Éclair en zigzag de (x1, y1) à (x2, y2)
function h3Bolt(c, u, x1, y1, x2, y2, col, seed, w) {
  const n = 5; c.beginPath(); c.moveTo(x1, y1);
  for (let i = 1; i < n; i++) { const t = i / n; c.lineTo(x1 + (x2 - x1) * t + Math.sin(seed * 7 + i * 3.1) * 3.2 * u, y1 + (y2 - y1) * t + Math.cos(seed * 5 + i * 2.3) * 2.4 * u); }
  c.lineTo(x2, y2); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = (w || 2.6) * u + 2 * u; c.strokeStyle = INK; c.stroke(); c.lineWidth = (w || 2.6) * u; c.strokeStyle = col; c.stroke();
}
// Nuage joufflu : renvoie le tracé utile pour y dessiner un visage
function h3Cloud(c, u, x, y, s, col, wob) {
  const lobes = [[-0.9, 0.1, 0.62], [-0.35, -0.35, 0.78], [0.4, -0.3, 0.74], [0.95, 0.12, 0.6], [0, 0.3, 0.8]];
  const path = () => { c.beginPath(); for (const [lx, ly, lr] of lobes) { c.moveTo(x + lx * s + lr * s, y + ly * s); c.arc(x + lx * s, y + ly * s + (wob || 0), lr * s, 0, Math.PI * 2); } };
  c.save(); path(); c.fillStyle = volume(c, x, y - s * 0.2, s * 1.3, col, 0.5, -0.3); c.fill();
  c.lineWidth = 2.2 * u; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.restore();
  // on redessine le remplissage par-dessus le contour intérieur pour une silhouette unie
  c.save(); path(); c.fillStyle = volume(c, x, y - s * 0.2, s * 1.3, col, 0.5, -0.3); c.fill(); c.restore();
}

const H3 = {
  /* ---- Napalm (Lance-flammes + Poison) : fiole d'alchimiste, liquide orange et vert, bouchon enflammé ---- */
  napalm(c, p) {
    const { u, time, ph, angle } = p, by = -14 * u, behind = Math.sin(angle) < -0.25;
    if (behind) h3Gun(c, p, 0, by + 3 * u, 21 * u, 7 * u, '#8a5a3a', '#ff9a2a');
    c.beginPath(); c.moveTo(-4.5 * u, by - 20 * u); c.lineTo(-4.5 * u, by - 9 * u); c.arc(0, by + 2 * u, 14 * u, -Math.PI * 0.62, Math.PI * 1.62, false); c.lineTo(4.5 * u, by - 20 * u); c.closePath();
    const glass = () => { c.beginPath(); c.moveTo(-4.5 * u, by - 20 * u); c.lineTo(-4.5 * u, by - 9 * u); c.arc(0, by + 2 * u, 14 * u, -Math.PI * 0.62, Math.PI * 1.62, false); c.lineTo(4.5 * u, by - 20 * u); c.closePath(); };
    glass(); c.fillStyle = 'rgba(235,248,255,0.55)'; c.fill();
    c.save(); glass(); c.clip();
    const lv = by + 1 * u + Math.sin(time * 2.4 + ph) * 1 * u, g = c.createLinearGradient(0, lv, 0, by + 16 * u); g.addColorStop(0, '#ffb43a'); g.addColorStop(0.5, '#ff6a1a'); g.addColorStop(1, '#6fcf3a');
    c.beginPath(); c.moveTo(-16 * u, lv); for (let i = 0; i <= 8; i++) c.lineTo(-16 * u + i * 4 * u, lv + Math.sin(time * 4 + i * 1.3 + ph) * 1.2 * u); c.lineTo(16 * u, by + 18 * u); c.lineTo(-16 * u, by + 18 * u); c.closePath(); c.fillStyle = g; c.fill();
    for (let i = 0; i < 5; i++) { const t = h3Fall(time + ph, i); c.fillStyle = 'rgba(255,240,170,' + (1 - t) * 0.9 + ')'; circle(c, Math.sin(i * 2.7 + time) * 8 * u, by + 14 * u - t * 20 * u, (1 + t * 1.6) * u); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(-8 * u, by - 2 * u, 2.4 * u, 6 * u, 0.4, 0, 6.283); c.fill();
    c.restore(); glass(); c.lineWidth = 2.2 * u; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    roundRect(c, -6 * u, by - 22 * u, 12 * u, 4 * u, 1.6 * u); inked(c, '#b88a5a', 1.5 * u);   // collerette
    h3Flame(c, u, 0, by - 22 * u, 5 * u, time, ph, '#ff7a1a', '#ffe070');
    H3_EYES(c, p, 0, by + 4 * u, 5.2 * u, 3.4 * u, 'angry');
    if (!behind) h3Gun(c, p, 0, by + 3 * u, 21 * u, 7 * u, '#8a5a3a', '#ff9a2a');
  },

  /* ---- Poix ardente (Lance-flammes + Goudron) : tonneau de poix en feu qui goutte ---- */
  poix(c, p) {
    const { u, time, ph, angle } = p, by = -13 * u, behind = Math.sin(angle) < -0.25;
    if (behind) h3Gun(c, p, 0, by - 2 * u, 20 * u, 8 * u, '#3a3644', '#ff7a1a');
    const body = () => { c.beginPath(); c.moveTo(-13 * u, by - 10 * u); c.quadraticCurveTo(-17 * u, by + 2 * u, -13 * u, by + 13 * u); c.lineTo(13 * u, by + 13 * u); c.quadraticCurveTo(17 * u, by + 2 * u, 13 * u, by - 10 * u); c.closePath(); };
    body(); const g = c.createLinearGradient(-15 * u, 0, 15 * u, 0); g.addColorStop(0, '#5a5668'); g.addColorStop(0.3, '#2e2b38'); g.addColorStop(1, '#14121a'); inked(c, g, 2.2 * u);
    c.save(); body(); c.clip();
    for (const y of [-6, 3, 11]) { c.fillStyle = '#ff7a1a'; c.globalAlpha = 0.55 + Math.sin(time * 3 + y) * 0.2; c.fillRect(-18 * u, by + y * u, 36 * u, 2 * u); }
    c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.ellipse(-9 * u, by, 2 * u, 8 * u, 0.1, 0, 6.283); c.fill(); c.restore();
    c.beginPath(); c.ellipse(0, by - 10 * u, 13 * u, 4.6 * u, 0, 0, 6.283); inked(c, '#16131c', 2 * u);
    c.beginPath(); c.ellipse(0, by - 10 * u, 10 * u, 3 * u, 0, 0, 6.283); c.fillStyle = '#ff6a1a'; c.fill();
    for (const [x, s] of [[-6, 4.6], [0, 6.4], [6, 4.2]]) h3Flame(c, u, x * u, by - 10 * u, s * u, time, ph + x, '#ff6a1a', '#ffd860');
    for (let i = 0; i < 3; i++) { const t = h3Fall(time * 0.8 + ph, i), x = (-9 + i * 9) * u;   // gouttes de poix
      c.beginPath(); c.moveTo(x, by + 8 * u); c.quadraticCurveTo(x - 2.4 * u, by + (14 + t * 10) * u, x, by + (16 + t * 10) * u); c.quadraticCurveTo(x + 2.4 * u, by + (14 + t * 10) * u, x, by + 8 * u); inked(c, '#1b1822', 1.3 * u); }
    H3_EYES(c, p, 0, by + 1 * u, 5.4 * u, 3.4 * u, 'angry');
    c.fillStyle = '#ffb04a'; circle(c, -5.4 * u, by + 1.4 * u, 1.2 * u); c.fill(); circle(c, 5.4 * u, by + 1.4 * u, 1.2 * u); c.fill();
    if (!behind) h3Gun(c, p, 0, by - 2 * u, 20 * u, 8 * u, '#3a3644', '#ff7a1a');
  },

  /* ---- Commandant (Totem + Rapide) : totem-général, casquette dorée, deux mitrailleuses, anneau de commandement ---- */
  commandant(c, p) {
    const { u, time, ph } = p, by = -14 * u;
    if (!FX.reduced) { for (let i = 0; i < 2; i++) { const t = (time * 0.6 + i * 0.5) % 1; c.strokeStyle = 'rgba(255,215,90,' + (1 - t) * 0.6 + ')'; c.lineWidth = 2 * u; c.beginPath(); c.ellipse(0, -2 * u, (10 + t * 22) * u, (6 + t * 12) * u, 0, 0, 6.283); c.stroke(); } }
    for (const sd of [-1, 1]) { const x = sd * 14 * u; h3Gun(c, Object.assign({}, p, { angle: p.angle }), x, by + 6 * u, 15 * u, 4.4 * u, '#8a98b4', '#ffd24a'); }
    const body = () => roundRect(c, -11 * u, by - 12 * u, 22 * u, 28 * u, 5 * u);
    body(); const g = c.createLinearGradient(-11 * u, 0, 11 * u, 0); g.addColorStop(0, '#d8a85a'); g.addColorStop(0.5, '#b9873e'); g.addColorStop(1, '#7a5628'); inked(c, g, 2.2 * u);
    c.save(); body(); c.clip(); c.strokeStyle = 'rgba(70,40,10,0.5)'; c.lineWidth = 1.2 * u; for (const y of [-2, 6]) { c.beginPath(); c.moveTo(-12 * u, by + y * u); c.lineTo(12 * u, by + y * u + 1.4 * u); c.stroke(); } c.restore();
    for (const sd of [-1, 1]) { roundRect(c, sd * 12 * u - 4 * u, by - 10 * u, 8 * u, 5 * u, 1.6 * u); inked(c, '#ffd24a', 1.3 * u); }   // épaulettes
    c.fillStyle = '#ffd24a'; for (let i = 0; i < 3; i++) { circle(c, -5 * u + i * 5 * u, by + 10 * u, 1.5 * u); c.fill(); }   // médailles
    H3_EYES(c, p, 0, by - 2 * u, 4.4 * u, 3.4 * u, 'angry');
    c.beginPath(); c.moveTo(-6 * u, by + 3.4 * u); c.quadraticCurveTo(0, by + 1 * u, 6 * u, by + 3.4 * u); c.quadraticCurveTo(0, by + 6.4 * u, -6 * u, by + 3.4 * u); inked(c, '#2a1c14', 1.2 * u);   // moustache
    c.beginPath(); c.moveTo(-12 * u, by - 12 * u); c.quadraticCurveTo(0, by - 21 * u, 12 * u, by - 12 * u); c.closePath(); inked(c, '#c8303a', 1.8 * u);   // casquette
    roundRect(c, -13 * u, by - 14 * u, 26 * u, 3.4 * u, 1.6 * u); inked(c, '#ffd24a', 1.5 * u);
    star(c, 0, by - 17 * u, 3.2 * u); c.fillStyle = '#ffd24a'; c.fill(); c.strokeStyle = INK; c.lineWidth = u; c.stroke();
    for (const [i, col] of [[0, '#ff4a4a'], [1, '#4a9aff'], [2, '#ffd24a']]) { const sw = Math.sin(time * 3 + i + ph) * 1.4 * u; c.beginPath(); c.moveTo((i - 1) * 4 * u, by - 20 * u); c.quadraticCurveTo((i - 1) * 6 * u + sw, by - 28 * u, (i - 1) * 8 * u + sw, by - 30 * u); c.lineWidth = 2.4 * u; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.4 * u; c.strokeStyle = col; c.stroke(); }   // plumes
  },

  /* ---- Chasseur de primes (Mine d'or + Sniper) : pièce d'or à chapeau de cow-boy, étoile de shérif, long fusil ---- */
  prime(c, p) {
    const { u, time, ph, angle } = p, by = -13 * u, behind = Math.sin(angle) < -0.25;
    const rifle = () => { h3Gun(c, p, 0, by + 2 * u, 30 * u, 4.2 * u, '#6a4a2a', '#ffd24a'); c.save(); c.translate(0, by + 2 * u); c.rotate(p.angle); roundRect(c, 10 * u, -7 * u, 9 * u, 4 * u, 1.6 * u); inked(c, '#3a3a4a', 1.2 * u); c.fillStyle = '#7affd0'; circle(c, 12 * u, -5 * u, 1.2 * u); c.fill(); c.restore(); };
    if (behind) rifle();
    for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse((i - 1) * 6 * u, by + 15 * u - i % 2 * 2 * u, 7 * u, 2.6 * u, 0, 0, 6.283); inked(c, '#e8b020', 1.3 * u); }   // pile de pièces
    c.beginPath(); c.arc(0, by + 2 * u, 13.4 * u, 0, 6.283); inked(c, volume(c, -3 * u, by - 2 * u, 15 * u, '#ffd84a', 0.6, -0.3), 2.2 * u);
    c.beginPath(); c.arc(0, by + 2 * u, 10 * u, 0, 6.283); c.lineWidth = 1.2 * u; c.strokeStyle = 'rgba(160,100,10,0.55)'; c.stroke();
    star(c, 0, by + 8.4 * u, 3.8 * u); c.fillStyle = '#c0c8d8'; c.fill(); c.strokeStyle = INK; c.lineWidth = u; c.stroke();   // étoile de shérif
    H3_EYES(c, p, 0, by + 0.5 * u, 4.6 * u, 3.2 * u, 'angry');
    c.strokeStyle = '#2a1c14'; c.lineWidth = 1.6 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3 * u, by + 5.2 * u); c.quadraticCurveTo(0, by + 6.6 * u, 3 * u, by + 5.2 * u); c.stroke();
    c.beginPath(); c.ellipse(0, by - 8 * u, 17 * u, 4.4 * u, 0, 0, 6.283); inked(c, '#8a5a30', 1.8 * u);   // chapeau
    c.beginPath(); c.moveTo(-8 * u, by - 9 * u); c.quadraticCurveTo(-7 * u, by - 20 * u, 0, by - 18 * u); c.quadraticCurveTo(7 * u, by - 20 * u, 8 * u, by - 9 * u); c.closePath(); inked(c, '#a06a38', 1.8 * u);
    c.fillStyle = '#ffd24a'; c.fillRect(-8 * u, by - 12 * u, 16 * u, 2.2 * u);
    for (let i = 0; i < 4; i++) { const t = h3Fall(time + ph, i); if (FX.reduced) break; c.fillStyle = 'rgba(255,240,150,' + (1 - t) + ')'; star(c, Math.sin(i * 2.1 + time) * 14 * u, by + 12 * u - t * 26 * u, 1.8 * u); c.fill(); }   // éclats d'or
    if (!behind) rifle();
  },

  /* ---- Cataclysme (Séisme + Mortier) : rocher fissuré de lave, mortier et bombe à mèche ---- */
  cataclysme(c, p) {
    const { u, time, ph, angle } = p, by = -12 * u, behind = Math.sin(angle) < -0.25;
    const mortar = () => h3Gun(c, p, 0, by - 4 * u, 18 * u, 11 * u, '#4a4658', '#ff7a1a');
    if (behind) mortar();
    const rock = () => { c.beginPath(); c.moveTo(-17 * u, by + 12 * u); c.lineTo(-19 * u, by - 1 * u); c.lineTo(-11 * u, by - 12 * u); c.lineTo(-1 * u, by - 15 * u); c.lineTo(10 * u, by - 11 * u); c.lineTo(18 * u, by - 1 * u); c.lineTo(16 * u, by + 12 * u); c.closePath(); };
    rock(); const g = c.createLinearGradient(-19 * u, by - 14 * u, 16 * u, by + 12 * u); g.addColorStop(0, '#c9a47a'); g.addColorStop(0.5, '#8a6a46'); g.addColorStop(1, '#4e3a28'); inked(c, g, 2.4 * u);
    c.save(); rock(); c.clip(); const gl = 0.6 + Math.sin(time * 3 + ph) * 0.25;
    c.strokeStyle = 'rgba(255,130,30,' + gl + ')'; c.lineWidth = 2 * u; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const pts of [[[-14, -6], [-8, -1], [-11, 5], [-6, 11]], [[10, -9], [5, -3], [11, 2], [8, 10]], [[0, 12], [-1, 5], [3, 1]]]) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x * u, by + y * u) : c.moveTo(x * u, by + y * u)); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.moveTo(-12 * u, by - 10 * u); c.lineTo(-2 * u, by - 14 * u); c.lineTo(-4 * u, by - 4 * u); c.lineTo(-14 * u, by - 2 * u); c.closePath(); c.fill(); c.restore();
    H3_EYES(c, p, 1 * u, by + 0 * u, 5.4 * u, 3.6 * u, 'angry');
    c.fillStyle = '#ffb04a'; circle(c, -4.4 * u, by + 0.6 * u, 1.2 * u); c.fill(); circle(c, 6.4 * u, by + 0.6 * u, 1.2 * u); c.fill();
    c.beginPath(); c.arc(-9 * u, by - 17 * u, 6.2 * u, 0, 6.283); inked(c, volume(c, -10 * u, by - 18 * u, 7 * u, '#33303c', 0.5, -0.3), 1.8 * u);   // bombe
    c.beginPath(); c.moveTo(-9 * u, by - 23 * u); c.quadraticCurveTo(-6 * u, by - 28 * u, -3 * u, by - 26 * u); c.lineWidth = 1.6 * u; c.strokeStyle = '#c9a070'; c.stroke();
    if (!FX.reduced) { const f = 0.6 + Math.sin(time * 14) * 0.4; c.fillStyle = '#ffd860'; star(c, -3 * u, by - 26 * u, (2.4 + f * 1.4) * u); c.fill(); }
    if (!behind) mortar();
  },

  /* ---- Singularité (Séisme + Gravité) : trou noir à disque d'accrétion, matière aspirée ---- */
  singularite(c, p) {
    const { u, time, ph } = p, by = -16 * u;
    const disc = (front) => { c.save(); c.translate(0, by); c.rotate(-0.25); c.beginPath(); c.ellipse(0, 0, 22 * u, 6.4 * u, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
      const g = c.createLinearGradient(-22 * u, 0, 22 * u, 0); g.addColorStop(0, '#ff9a3a'); g.addColorStop(0.5, '#ffe8a0'); g.addColorStop(1, '#c46bff'); c.lineWidth = 4.4 * u; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.6 * u; c.strokeStyle = g; c.stroke(); c.restore(); };
    disc(false);
    c.beginPath(); c.arc(0, by, 14 * u, 0, 6.283); inked(c, volume(c, -4 * u, by - 4 * u, 15 * u, '#2a1850', 0.3, -0.6), 2.4 * u);
    c.beginPath(); c.arc(0, by, 14 * u, 0, 6.283); c.lineWidth = 1.4 * u; c.strokeStyle = 'rgba(210,170,255,0.85)'; c.stroke();
    if (!FX.reduced) for (let i = 0; i < 6; i++) {   // étoiles aspirées en spirale
      const t = (time * 0.5 + i / 6 + ph) % 1, a = i * 1.05 + t * 5, rr = (26 - t * 22) * u;
      c.fillStyle = 'rgba(255,255,255,' + (1 - Math.abs(t - 0.5) * 1.4) + ')'; star(c, Math.cos(a) * rr, by + Math.sin(a) * rr * 0.4, (2.4 - t * 1.2) * u); c.fill();
    }
    H3_EYES(c, p, 0, by + 1 * u, 5.4 * u, 3.8 * u, 'angry');
    c.fillStyle = '#fff'; c.globalAlpha = 0.9; circle(c, -6 * u, by - 7 * u, 1.4 * u); c.fill(); c.globalAlpha = 1;
    disc(true);
  },

  /* ---- Arc plasma (Laser + Foudre) : globe de plasma à arcs électriques et lentille laser ---- */
  arcplasma(c, p) {
    const { u, time, ph, angle } = p, by = -15 * u;
    roundRect(c, -9 * u, by + 9 * u, 18 * u, 6 * u, 2.4 * u); inked(c, '#5a6a8a', 1.8 * u);
    c.beginPath(); c.arc(0, by, 14 * u, 0, 6.283); inked(c, volume(c, -3 * u, by - 4 * u, 15 * u, '#12204a', 0.5, -0.5), 2.2 * u);
    c.save(); c.beginPath(); c.arc(0, by, 13 * u, 0, 6.283); c.clip();
    const g = c.createRadialGradient(0, by, 1 * u, 0, by, 14 * u); g.addColorStop(0, 'rgba(180,250,255,0.95)'); g.addColorStop(0.5, 'rgba(60,200,255,0.5)'); g.addColorStop(1, 'rgba(60,80,255,0)'); c.fillStyle = g; c.fillRect(-14 * u, by - 14 * u, 28 * u, 28 * u);
    c.restore();
    if (!FX.reduced) for (let i = 0; i < 4; i++) { const a = time * 1.6 + i * 1.57 + ph, a2 = a + 1.1 + Math.sin(time * 5 + i) * 0.4; h3Bolt(c, u, Math.cos(a) * 3 * u, by + Math.sin(a) * 3 * u, Math.cos(a2) * 13 * u, by + Math.sin(a2) * 13 * u, i % 2 ? '#fff8a0' : '#9af0ff', time * 6 + i, 1.4); }
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-6 * u, by - 7 * u, 3.4 * u, 1.8 * u, -0.6, 0, 6.283); c.fill();
    H3_EYES(c, p, 0, by + 1 * u, 5 * u, 3.4 * u);
    c.save(); c.translate(0, by); c.rotate(angle); c.beginPath(); c.moveTo(11 * u, -5 * u); c.lineTo(20 * u, -7 * u); c.lineTo(20 * u, 7 * u); c.lineTo(11 * u, 5 * u); c.closePath(); inked(c, '#8a98b4', 1.6 * u);   // lentille laser
    c.beginPath(); c.arc(20 * u, 0, 5.4 * u, 0, 6.283); inked(c, '#35e0ff', 1.6 * u); c.fillStyle = '#fff'; circle(c, 21 * u, -1.4 * u, 1.6 * u); c.fill(); c.restore();
    for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 14 * u, by + 12 * u, 3 * u, 0, 6.283); inked(c, '#ffe27a', 1.4 * u); }
  },

  /* ---- Cryo-laser (Laser + Ralentissante) : cristal de glace taillé, lentille de givre ---- */
  cryolaser(c, p) {
    const { u, time, ph, angle } = p, by = -15 * u;
    const gem = () => { c.beginPath(); c.moveTo(0, by - 17 * u); c.lineTo(12 * u, by - 7 * u); c.lineTo(12 * u, by + 7 * u); c.lineTo(0, by + 16 * u); c.lineTo(-12 * u, by + 7 * u); c.lineTo(-12 * u, by - 7 * u); c.closePath(); };
    gem(); const g = c.createLinearGradient(-12 * u, by - 17 * u, 12 * u, by + 16 * u); g.addColorStop(0, '#f2fdff'); g.addColorStop(0.45, '#9fe6ff'); g.addColorStop(1, '#3aa0e0'); inked(c, g, 2.4 * u);
    c.save(); gem(); c.clip(); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.moveTo(-12 * u, by - 7 * u); c.lineTo(0, by - 17 * u); c.lineTo(0, by + 2 * u); c.closePath(); c.fill();
    c.fillStyle = 'rgba(30,110,200,0.28)'; c.beginPath(); c.moveTo(12 * u, by - 7 * u); c.lineTo(12 * u, by + 7 * u); c.lineTo(0, by + 16 * u); c.lineTo(0, by + 2 * u); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1 * u; c.beginPath(); c.moveTo(-12 * u, by - 7 * u); c.lineTo(0, by + 2 * u); c.lineTo(12 * u, by - 7 * u); c.moveTo(0, by + 2 * u); c.lineTo(0, by + 16 * u); c.stroke(); c.restore();
    H3_EYES(c, p, 0, by - 1 * u, 4.8 * u, 3.2 * u);
    c.save(); c.translate(0, by); c.rotate(angle); roundRect(c, 10 * u, -4 * u, 12 * u, 8 * u, 2 * u); inked(c, '#cfeaff', 1.6 * u);
    c.beginPath(); c.arc(22 * u, 0, 5 * u, 0, 6.283); inked(c, '#35e0ff', 1.5 * u); c.fillStyle = '#fff'; circle(c, 23 * u, -1.4 * u, 1.5 * u); c.fill();
    if (p.fk > 0) { c.fillStyle = 'rgba(160,240,255,0.8)'; circle(c, 28 * u, 0, 6 * u * p.fk + 2 * u); c.fill(); } c.restore();
    if (!FX.reduced) for (let i = 0; i < 5; i++) { const t = h3Fall(time + ph, i); c.fillStyle = 'rgba(235,250,255,' + (1 - t) + ')'; c.save(); c.translate(Math.sin(i * 2.3 + time * 0.7) * 17 * u, by + 14 * u - t * 30 * u); c.rotate(time + i); c.fillRect(-1.2 * u, -1.2 * u, 2.4 * u, 2.4 * u); c.restore(); }
  },

  /* ---- Serpent (Éventail + Poison) : cobra aux capuchon éventail, fléchettes de venin ---- */
  serpent(c, p) {
    const { u, time, ph, angle } = p, sway = Math.sin(time * 2 + ph) * 2 * u, tx = Math.cos(angle) * 4 * u;
    // anneaux du corps
    for (const [r2, y, col] of [[14, 2, '#5aa83a'], [11.5, -4, '#6cc04a']]) { c.beginPath(); c.ellipse(0, y * u, r2 * u, r2 * 0.55 * u, 0, 0, 6.283); inked(c, volume(c, -3 * u, (y - 3) * u, r2 * u, col, 0.5, -0.3), 2 * u); }
    c.strokeStyle = 'rgba(30,70,20,0.45)'; c.lineWidth = 1.2 * u; for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(i * 4.4 * u, -1 * u, 1.6 * u, 0, 6.283); c.stroke(); }
    // cou et capuchon
    const hx = tx + sway, hy = -24 * u;
    c.beginPath(); c.moveTo(-5 * u, -5 * u); c.quadraticCurveTo(-5 * u + sway * 0.4, -16 * u, hx - 5 * u, hy + 4 * u); c.lineTo(hx + 5 * u, hy + 4 * u); c.quadraticCurveTo(5 * u + sway * 0.4, -16 * u, 5 * u, -5 * u); c.closePath(); inked(c, '#6cc04a', 2 * u);
    const hood = () => { c.beginPath(); c.moveTo(hx, hy + 8 * u); c.bezierCurveTo(hx - 24 * u, hy + 4 * u, hx - 20 * u, hy - 14 * u, hx, hy - 12 * u); c.bezierCurveTo(hx + 20 * u, hy - 14 * u, hx + 24 * u, hy + 4 * u, hx, hy + 8 * u); c.closePath(); };
    const hg = c.createRadialGradient(hx, hy - 2 * u, 2 * u, hx, hy - 2 * u, 20 * u); hg.addColorStop(0, '#c9a8ff'); hg.addColorStop(0.6, '#8a5ac8'); hg.addColorStop(1, '#4a2a88');
    c.save(); c.translate(0, 0); hood(); inked(c, hg, 2.2 * u); c.restore();
    c.fillStyle = '#ffe070'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(hx + (i - 1.5) * 4.6 * u, hy + 3 * u, 1.3 * u, 2.4 * u, 0, 0, 6.283); c.fill(); }   // motif du capuchon
    c.beginPath(); c.ellipse(hx, hy - 3 * u, 8 * u, 7 * u, 0, 0, 6.283); inked(c, volume(c, hx - 2 * u, hy - 6 * u, 8 * u, '#7ad04a', 0.5, -0.3), 1.8 * u);
    for (const sd of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(hx + sd * 3.4 * u, hy - 4 * u, 2.4 * u, 2.9 * u, 0, 0, 6.283); c.fill(); c.lineWidth = 1.2 * u; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#c8e020'; c.beginPath(); c.ellipse(hx + sd * 3.4 * u + Math.cos(angle) * 0.5 * u, hy - 4 * u, 1.1 * u, 2.4 * u, 0, 0, 6.283); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(hx + sd * 3.4 * u, hy - 4 * u, 0.5 * u, 2.2 * u, 0, 0, 6.283); c.fill(); }
    if (((time * 0.8 + ph) % 2) < 0.5) { c.strokeStyle = '#e8304a'; c.lineWidth = 1.2 * u; c.lineCap = 'round'; const ty2 = hy + 2.4 * u; c.beginPath(); c.moveTo(hx, ty2); c.lineTo(hx, ty2 + 6 * u); c.moveTo(hx, ty2 + 6 * u); c.lineTo(hx - 2 * u, ty2 + 9 * u); c.moveTo(hx, ty2 + 6 * u); c.lineTo(hx + 2 * u, ty2 + 9 * u); c.stroke(); }
    for (const sd of [-1, 0, 1]) { c.save(); c.translate(hx, hy - 2 * u); c.rotate(angle + sd * 0.34); c.fillStyle = '#8fe05a'; c.beginPath(); c.moveTo(12 * u, 0); c.lineTo(17 * u, -1.2 * u); c.lineTo(17 * u, 1.2 * u); c.closePath(); c.fill(); c.restore(); }
  },

  /* ---- Zéro absolu (Gravité + Ralentissante) : sphère noire givrée, pointes de glace, spirale ---- */
  zero(c, p) {
    const { u, time, ph } = p, by = -15 * u;
    if (!FX.reduced) for (let i = 0; i < 3; i++) { const t = (time * 0.4 + i / 3) % 1; c.strokeStyle = 'rgba(160,230,255,' + (1 - t) * 0.6 + ')'; c.lineWidth = 1.6 * u; c.beginPath(); c.ellipse(0, by, (28 - t * 14) * u, (11 - t * 5) * u, 0, 0, 6.283); c.stroke(); }
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, l = (i % 2 ? 22 : 18) * u; c.save(); c.translate(0, by); c.rotate(a); c.beginPath(); c.moveTo(11 * u, -3.4 * u); c.lineTo(l, 0); c.lineTo(11 * u, 3.4 * u); c.closePath(); inked(c, i % 2 ? '#e6fbff' : '#9fe6ff', 1.5 * u); c.restore(); }
    c.beginPath(); c.arc(0, by, 13 * u, 0, 6.283); inked(c, volume(c, -4 * u, by - 4 * u, 14 * u, '#16284a', 0.5, -0.6), 2.4 * u);
    c.save(); c.beginPath(); c.arc(0, by, 12.4 * u, 0, 6.283); c.clip(); c.strokeStyle = 'rgba(190,240,255,0.55)'; c.lineWidth = 1.3 * u;
    for (let k = 0; k < 3; k++) { c.beginPath(); for (let t = 0; t < 1; t += 0.05) { const a = t * 9 + time * 1.4 + k * 2.09, rr = t * 12 * u; c.lineTo(Math.cos(a) * rr, by + Math.sin(a) * rr); } c.stroke(); } c.restore();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-6 * u, by - 7 * u, 3 * u, 1.6 * u, -0.6, 0, 6.283); c.fill();
    H3_EYES(c, p, 0, by + 1 * u, 4.8 * u, 3.4 * u);
    if (!FX.reduced) for (let i = 0; i < 6; i++) { const t = h3Fall(time + ph, i); c.fillStyle = 'rgba(235,250,255,' + (1 - t) + ')'; circle(c, Math.sin(i * 2.7 + time * 0.6) * 20 * u, by - 18 * u + t * 40 * u, 1.2 * u); c.fill(); }
  },

  /* ---- Veuve noire (Filet + Poison) : araignée à sablier rouge, huit pattes, toile ---- */
  veuve(c, p) {
    const { u, time, ph, angle } = p, by = -12 * u;
    c.save(); c.strokeStyle = 'rgba(235,255,225,0.7)'; c.lineWidth = 1 * u; c.translate(0, by - 2 * u);   // toile derrière
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 24 * u, Math.sin(a) * 15 * u); c.stroke(); }
    for (const r2 of [8, 15, 22]) { c.beginPath(); for (let i = 0; i <= 8; i++) { const a = i * Math.PI / 4, k = i % 2 ? 0.88 : 1; c.lineTo(Math.cos(a) * r2 * k * u, Math.sin(a) * r2 * 0.62 * k * u); } c.stroke(); } c.restore();
    for (let i = 0; i < 8; i++) { const sd = i < 4 ? -1 : 1, k = i % 4, bend = Math.sin(time * 5 + i * 1.3 + ph) * 1.6 * u;
      c.beginPath(); c.moveTo(sd * 5 * u, by + (k - 1.5) * 2.4 * u); c.quadraticCurveTo(sd * (14 + k) * u, by - (8 - k * 2) * u + bend, sd * (19 + k * 1.4) * u, by + (6 + k * 2) * u); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 3.4 * u; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.8 * u; c.strokeStyle = '#3a3048'; c.stroke(); }
    c.beginPath(); c.ellipse(0, by + 4 * u, 11 * u, 12 * u, 0, 0, 6.283); inked(c, volume(c, -3 * u, by - 2 * u, 12 * u, '#2a2536', 0.5, -0.4), 2.2 * u);
    c.beginPath(); c.moveTo(-3.6 * u, by + 0.4 * u); c.lineTo(3.6 * u, by + 0.4 * u); c.lineTo(0, by + 5 * u); c.lineTo(3.6 * u, by + 10 * u); c.lineTo(-3.6 * u, by + 10 * u); c.lineTo(0, by + 5 * u); c.closePath(); inked(c, '#ff3a3a', 1.2 * u);   // sablier
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-6 * u, by - 1 * u, 2 * u, 4.4 * u, 0.3, 0, 6.283); c.fill();
    c.beginPath(); c.arc(0, by - 9 * u, 7.4 * u, 0, 6.283); inked(c, volume(c, -2 * u, by - 12 * u, 8 * u, '#3a3550', 0.5, -0.3), 2 * u);
    H3_EYES(c, p, 0, by - 10 * u, 3.2 * u, 2.7 * u, 'angry');
    c.fillStyle = '#ff5a5a'; for (const sd of [-1, 1]) { circle(c, sd * 1.6 * u, by - 14.6 * u, 0.9 * u); c.fill(); circle(c, sd * 5 * u, by - 13.6 * u, 0.7 * u); c.fill(); }
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 2 * u, by - 4 * u); c.lineTo(sd * 1 * u, by - 0.4 * u + Math.sin(time * 4 + ph) * 0.6 * u); c.lineWidth = 2 * u; c.strokeStyle = '#d8ffb0'; c.stroke(); }
    c.fillStyle = '#9fff5a'; if (!FX.reduced) { const t = h3Fall(time + ph, 1); circle(c, 0, by - 2 * u + t * 8 * u, 1.3 * u * (1 - t * 0.4)); c.fill(); }
  },

  /* ---- Cumulonimbus (Grêle + Foudre) : gros nuage d'orage, éclair, grêlons ---- */
  cumulo(c, p) {
    const { u, time, ph } = p, by = -22 * u, wob = Math.sin(time * 2 + ph) * 0.6 * u;
    if (!FX.reduced) for (let i = 0; i < 7; i++) { const t = h3Fall(time * 1.3 + ph, i), x = (-13 + i * 4.4) * u; c.fillStyle = i % 2 ? 'rgba(215,240,255,' + (1 - t) + ')' : 'rgba(150,200,255,' + (1 - t) * 0.8 + ')'; if (i % 2) { circle(c, x, by + 8 * u + t * 24 * u, 1.8 * u); c.fill(); } else c.fillRect(x, by + 8 * u + t * 22 * u, 1.2 * u, 4 * u); }
    h3Cloud(c, u, 0, by, 12 * u, '#8a94b0', wob);
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-9 * u, by - 7 * u, 5 * u, 2.4 * u, -0.5, 0, 6.283); c.fill();
    const flash = (Math.sin(time * 7 + ph) > 0.8 || p.fk > 0) ? 1 : 0.35;
    c.globalAlpha = flash; h3Bolt(c, u, 9 * u, by + 8 * u, 5 * u, by + 25 * u, '#fff27a', time * 3 + ph, 3); c.globalAlpha = 1;
    H3_EYES(c, p, 0, by + 1 * u, 6.4 * u, 3.8 * u, 'angry');
    c.strokeStyle = INK; c.lineWidth = 1.8 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(-7 * u, by + 7.4 * u); c.quadraticCurveTo(-3.6 * u, by + 5 * u, -0.6 * u, by + 7.4 * u); c.stroke();
  },

  /* ---- Blizzard (Grêle + Ralentissante) : nuage de neige, tourbillon, stalactites ---- */
  blizzard(c, p) {
    const { u, time, ph } = p, by = -22 * u, wob = Math.sin(time * 2 + ph) * 0.6 * u;
    for (let i = 0; i < 5; i++) { const x = (-11 + i * 5.5) * u, l = (6 + (i % 2) * 4) * u; c.beginPath(); c.moveTo(x - 2.4 * u, by + 7 * u); c.lineTo(x, by + 7 * u + l); c.lineTo(x + 2.4 * u, by + 7 * u); c.closePath(); inked(c, '#dff6ff', 1.4 * u); }   // stalactites
    h3Cloud(c, u, 0, by, 12 * u, '#cfe6ff', wob);
    c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.ellipse(-9 * u, by - 7 * u, 5 * u, 2.4 * u, -0.5, 0, 6.283); c.fill();
    if (!FX.reduced) { c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.6 * u; c.lineCap = 'round';
      for (let k = 0; k < 2; k++) { c.beginPath(); for (let t = 0; t < 1; t += 0.06) { const a = t * 7 + time * 2.4 + k * Math.PI, rr = (6 + t * 18) * u; c.lineTo(Math.cos(a) * rr, by + 16 * u + Math.sin(a) * rr * 0.36); } c.stroke(); }
      for (let i = 0; i < 8; i++) { const t = h3Fall(time + ph, i), a = i * 2.2 + time; c.fillStyle = 'rgba(255,255,255,' + (1 - t) + ')'; star(c, Math.cos(a) * 20 * u, by + 6 * u + t * 22 * u + Math.sin(a) * 3 * u, 1.6 * u); c.fill(); } }
    H3_EYES(c, p, 0, by + 1 * u, 6.4 * u, 3.8 * u);
    c.fillStyle = '#ff9ab8'; c.globalAlpha = 0.5; circle(c, -10 * u, by + 5 * u, 2 * u); c.fill(); circle(c, 10 * u, by + 5 * u, 2 * u); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = INK; c.lineWidth = 1.8 * u; c.lineCap = 'round'; c.beginPath(); c.arc(0, by + 5 * u, 2.6 * u, 0.2, Math.PI - 0.2); c.stroke();
  },

  /* ---- Volcan (Geyser + Mortier) : petit volcan qui crache de la lave ---- */
  volcan(c, p) {
    const { u, time, ph, angle } = p, by = -6 * u;
    const cone = () => { c.beginPath(); c.moveTo(-21 * u, by + 8 * u); c.quadraticCurveTo(-12 * u, by - 4 * u, -7 * u, by - 14 * u); c.lineTo(7 * u, by - 14 * u); c.quadraticCurveTo(12 * u, by - 4 * u, 21 * u, by + 8 * u); c.closePath(); };
    for (let i = 0; i < 4; i++) { const t = (time * 0.9 + i * 0.25 + ph) % 1, a = angle + Math.sin(i * 3.7) * 0.5, d = t * 24 * u;   // bombes de lave
      const x = Math.cos(a) * d * 0.9, y = by - 16 * u - Math.sin(t * Math.PI) * 22 * u + Math.sin(a) * d * 0.35;
      c.fillStyle = 'rgba(255,' + Math.round(120 + 100 * t) + ',40,' + (1 - t * 0.6) + ')'; circle(c, x, y, (3 - t * 1.4) * u); c.fill(); }
    cone(); const g = c.createLinearGradient(-21 * u, 0, 21 * u, 0); g.addColorStop(0, '#8a5a46'); g.addColorStop(0.5, '#5a3a30'); g.addColorStop(1, '#2e1c1c'); inked(c, g, 2.4 * u);
    c.save(); cone(); c.clip(); c.strokeStyle = '#ff7a1a'; c.lineWidth = 2.2 * u; c.lineCap = 'round';
    for (const x of [-4, 4]) { c.beginPath(); c.moveTo(x * u, by - 13 * u); c.bezierCurveTo((x - 3) * u, by - 6 * u, (x + 4) * u, by - 2 * u, (x * 2.6) * u, by + 9 * u); c.globalAlpha = 0.75 + Math.sin(time * 3 + x) * 0.2; c.stroke(); } c.globalAlpha = 1; c.restore();
    c.beginPath(); c.ellipse(0, by - 14 * u, 8 * u, 3 * u, 0, 0, 6.283); inked(c, '#ff8a1a', 1.8 * u); c.beginPath(); c.ellipse(0, by - 14.4 * u, 5 * u, 1.6 * u, 0, 0, 6.283); c.fillStyle = '#ffe070'; c.fill();
    h3Flame(c, u, -4 * u, by - 14 * u, 3.4 * u, time, ph, '#ff6a1a', '#ffd860'); h3Flame(c, u, 5 * u, by - 14 * u, 4.2 * u, time, ph + 2, '#ff6a1a', '#ffd860');
    H3_EYES(c, p, 0, by + 2 * u, 5.4 * u, 3.8 * u, 'angry');
    c.fillStyle = '#ffb04a'; circle(c, -5.6 * u, by + 2.6 * u, 1.2 * u); c.fill(); circle(c, 5.6 * u, by + 2.6 * u, 1.2 * u); c.fill();
    if (!FX.reduced) { for (let i = 0; i < 3; i++) { const t = h3Fall(time * 0.7 + ph, i); c.fillStyle = 'rgba(70,60,70,' + (0.5 - t * 0.5) + ')'; circle(c, (-4 + i * 4) * u + Math.sin(time + i) * 2 * u, by - 24 * u - t * 14 * u, (3 + t * 3) * u); c.fill(); } }
  },

  /* ---- Court-circuit (Goudron + Foudre) : flaque de poix électrique, bobine et étincelles ---- */
  courtcircuit(c, p) {
    const { u, time, ph } = p, by = -10 * u;
    c.beginPath(); c.moveTo(-20 * u, by + 10 * u); c.quadraticCurveTo(-21 * u, by - 2 * u, -11 * u, by - 4 * u); c.quadraticCurveTo(-4 * u, by - 14 * u, 4 * u, by - 7 * u); c.quadraticCurveTo(16 * u, by - 9 * u, 19 * u, by + 2 * u); c.quadraticCurveTo(23 * u, by + 12 * u, 11 * u, by + 13 * u); c.lineTo(-14 * u, by + 13 * u); c.closePath();
    inked(c, volume(c, -4 * u, by - 4 * u, 22 * u, '#34304a', 0.5, -0.5), 2.4 * u);
    c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.ellipse(-8 * u, by - 2 * u, 6 * u, 2 * u, -0.2, 0, 6.283); c.fill();
    if (!FX.reduced) for (let i = 0; i < 4; i++) { const t = h3Fall(time * 0.9 + ph, i); c.fillStyle = 'rgba(40,36,56,' + (1 - t) + ')'; circle(c, (-12 + i * 8) * u, by + 6 * u - t * 6 * u, (2.4 - t) * u); c.fill(); }   // bulles de goudron
    // bobine de cuivre qui émerge
    roundRect(c, -4.4 * u, by - 24 * u, 8.8 * u, 18 * u, 3 * u); const cg = c.createLinearGradient(-4.4 * u, 0, 4.4 * u, 0); cg.addColorStop(0, '#f0a050'); cg.addColorStop(0.5, '#c8742a'); cg.addColorStop(1, '#7a4418'); inked(c, cg, 1.8 * u);
    for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,230,160,0.5)'; c.fillRect(-4.4 * u, by - 22 * u + i * 4.4 * u, 8.8 * u, 1.2 * u); }
    c.beginPath(); c.arc(0, by - 26 * u, 4 * u, 0, 6.283); inked(c, '#ffe27a', 1.6 * u);
    if (!FX.reduced) for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 1.1 + Math.sin(time * 4 + i + ph) * 0.3; h3Bolt(c, u, Math.cos(a) * 4 * u, by - 26 * u + Math.sin(a) * 4 * u, Math.cos(a) * 18 * u, by - 26 * u + Math.sin(a) * 14 * u, '#fff27a', time * 5 + i * 3, 2); }
    H3_EYES(c, p, 0, by + 5 * u, 5.2 * u, 3.4 * u, 'angry');
    c.fillStyle = '#ffe27a'; circle(c, -5.4 * u, by + 5.6 * u, 1.1 * u); c.fill(); circle(c, 5.4 * u, by + 5.6 * u, 1.1 * u); c.fill();
  },
};

// Enregistrement : halo des deux couleurs d'origine + animation commune + étincelles + couronne (niveau 4+)
for (const id of Object.keys(H3)) {
  const hy = CONFIG.hybrids[id], ca = towerDef(hy.a).color, cb = towerDef(hy.b).color, draw = H3[id];
  TOWER_HEADS[id] = (c, p) => {
    const { u, time, ph, fk } = p, br = Math.sin(time * 2.2 + ph), pulse = 0.5 + Math.sin(time * 3 + ph) * 0.2;
    if (!FX.reduced) {
      const g = c.createRadialGradient(0, -14 * u, 3 * u, 0, -14 * u, 34 * u); g.addColorStop(0, ca + Math.round(pulse * 90).toString(16).padStart(2, '0')); g.addColorStop(0.55, cb + '22'); g.addColorStop(1, cb + '00');
      c.fillStyle = g; circle(c, 0, -14 * u, 34 * u); c.fill();
    }
    c.save();
    c.translate(0, Math.sin(time * 2.6 + ph) * 1.4 * u - fk * 1.5 * u);
    c.scale(1 + br * 0.012 + 0.07 * fk, 1 - br * 0.012 - 0.09 * fk);
    draw(c, p);
    c.restore();
    if (!FX.reduced) for (let i = 0; i < 4; i++) { const q = (time * 0.6 + i / 4 + ph) % 1; c.globalAlpha = 1 - q; c.fillStyle = i % 2 ? ca : cb; star(c, Math.sin(i * 2.4 + ph) * 18 * u, -8 * u - q * 36 * u, (2.2 + (1 - q) * 1.4) * u); c.fill(); c.globalAlpha = 1; }
    if (p.level >= 4) crown(c, u, -40 * u, 6 * u);
  };
}
