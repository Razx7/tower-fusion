'use strict';

/* =====================================================================
   TÊTES DES HYBRIDES (24) : chacune marie les deux tours dont elle est issue.
   Même boîte à outils que tetes.js (unités de 1/64 de case, plateau en y = 0).
   Un hybride commence au niveau 3 ; le niveau 4 ajoute couronne et ornements.
   ===================================================================== */
// Nuage joufflu éclairé ; lobes : [x, y, r]
function tkNuage(c, y, col, lobes, bas) {
  c.fillStyle = INK; for (const q of lobes) { circle(c, q[0], y + q[1], q[2] + 1.6); c.fill(); }
  for (const q of lobes) { c.fillStyle = volume(c, q[0], y + q[1], q[2], col, 0.85, -0.25); circle(c, q[0], y + q[1], q[2]); c.fill(); }
  c.save(); c.beginPath(); for (const q of lobes) { c.moveTo(q[0] + q[2], y + q[1]); c.arc(q[0], y + q[1], q[2], 0, 6.283); } c.clip(); c.fillStyle = tkLin(c, 0, y - 3, 0, y + 13, bas + '00', bas + 'b0'); c.fillRect(-30, y - 3, 60, 18); c.restore();
  c.fillStyle = 'rgba(255,255,255,0.85)'; tkEl(c, -9, y - 9, 4, 1.8, -0.5); c.fill(); tkEl(c, 1, y - 13, 3, 1.3, -0.1); c.fill();
}
const TK_LOBES = [[-14, 2, 7.6], [14, 2, 7.6], [-8, -5.4, 9], [8, -5, 8.6], [0, -8, 9], [0, 3, 10.5], [-7, 5, 7], [7, 5, 7]];
// Éclair plein, pointe en bas
function tkEclair(c, x, y, h, col, rot) { c.save(); c.translate(x, y); c.rotate(rot || 0); const k = h / 20; glow(c, 0, h * 0.5, h * 0.8, col, 0.7); tkPath(c, [[2 * k, 0], [-5 * k, 10 * k], [-0.6 * k, 10 * k], [-3.4 * k, 20 * k], [6 * k, 7.6 * k], [1.4 * k, 7.6 * k], [6 * k, 0]]); inked(c, tkLin(c, 0, 0, 0, h, '#ffffff', col, shade(col, -0.2)), 1.4); c.restore(); }
// Canon d'hybride : tube, bagues, gueule lumineuse, éclair de tir
function tkCanon(c, p, y, L, w, col, feu, or) { tkVise(c, 0, y, p.angle, () => { const k = -p.fk * 4; tkTube(c, k + 4, k + L, w * 0.85, w, col, 1.7); tkBague(c, k + 11, 3, w + 1.6, p.trim); tkBague(c, k + L, 4.4, w + 3.6, or || tkOr); tkGueule(c, k + L + 2, w * 0.86, feu); tkFeu(c, k + L + 4, w * 0.7, p.fk, feu, p.time); }); }
const tkJoues = (c, x, y, col) => { c.fillStyle = col || 'rgba(255,110,140,0.5)'; tkEl(c, -x, y, 2.2, 1.3); c.fill(); tkEl(c, x, y, 2.2, 1.3); c.fill(); };
const tkFlocon = (c, x, y, r, rot) => { c.save(); c.translate(x, y); c.rotate(rot); c.lineCap = 'round'; for (const [w, k] of [[2.8, INK], [1.2, '#ffffff']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.047; c.moveTo(0, 0); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.moveTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6); c.lineTo(Math.cos(a + 0.4) * r * 0.95, Math.sin(a + 0.4) * r * 0.95); } c.stroke(); } c.restore(); };

/* ---- Tempête : roi-nuage, foudre et flocons en orbite ---- */
tete('tempete', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -20, z = Math.floor(time * 9) % 5;
  for (const [x, h, r] of [[-9, 20, 0.15], [9, 18, -0.15], [0, 23, 0]]) { c.globalAlpha = fk > 0 || z !== (x > 0 ? 2 : x < 0 ? 4 : 1) ? 1 : 0.45; tkEclair(c, x, y + 7, h + fk * 6, '#ffe04a', r); c.globalAlpha = 1; }
  const orb = (d) => { for (let i = 0; i < 5; i++) { const a = time * 1.5 + i * 1.257; if ((Math.sin(a) > 0) === d) tkFlocon(c, Math.cos(a) * 25, y + 2 + Math.sin(a) * 8, 4.2, time + i); } };
  orb(false); glow(c, 0, y, 34 + fk * 12, '#4aa8ff', 0.5 + fk * 0.4);
  for (const s of [-1, 1]) tkAiguille(c, s * 10, y - 8, 3, 15, s * 0.45, '#a4ecff'); tkAiguille(c, 0, y - 11, 3.4, 15, 0, '#d0f8ff');
  tkNuage(c, y, '#79c4f6', TK_LOBES, '#2a5ac8');
  toonEyes(c, 1, 0, y, 5.6, 4.2, angle, ph, time, 'angry'); c.strokeStyle = INK; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3.4, y + 7.6); c.quadraticCurveTo(0, y + 5, 3.4, y + 7.6); c.stroke();
  c.strokeStyle = trim; c.lineWidth = 1.6; c.beginPath(); c.arc(0, y - 1, 20, 0.5, 1.1); c.arc(0, y - 1, 20, 2.0, 2.6); orb(true);
  if (level >= 4) crown(c, 1, y - 17, 4.4);
}, { vole: true });

/* ---- Peste : chaudron de sorcier à crâne, brouet toxique ---- */
tete('peste', (c, p) => {
  const { level, angle, time, fk, ph } = p, y = -9;
  if (tkHaut(p)) tkCanon(c, p, y + 1, 22, 11, '#4c6a3a', '#a6ff4a', '#8fd84a');
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 9, y + 8); c.lineTo(s * 15, 6); c.lineTo(s * 10, 6.6); c.lineTo(s * 5, y + 11); c.closePath(); inked(c, '#3a3450', 1.5); circle(c, s * 20.5, y - 2, 4); c.strokeStyle = INK; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = '#b8924a'; c.lineWidth = 2; c.stroke(); }
  glow(c, 0, y - 12, 26 + fk * 10, '#9cff4a', 0.75);
  bzBody(c, () => { c.beginPath(); c.moveTo(-15, y - 9); c.bezierCurveTo(-24, y + 2, -17, y + 13, 0, y + 13.6); c.bezierCurveTo(17, y + 13, 24, y + 2, 15, y - 9); c.closePath(); }, '#4d4668', 0, y, 19, 2.1, { hi: 0.65, lo: -0.45 });
  c.fillStyle = 'rgba(255,255,255,0.55)'; tkEl(c, -13, y - 1, 1.8, 5, 0.25); c.fill();
  tkEl(c, 0, y - 10, 18, 5.4); inked(c, tkLin(c, -18, 0, 18, 0, '#aba2cc', '#5a527a', '#2c2644'), 1.9); tkEl(c, 0, y - 10.4, 14.4, 3.8); inked(c, tkLin(c, -14, 0, 14, 0, '#e4ff9a', '#8cf04a', '#3fa82e'), 1.3);
  for (let i = 0; i < 6; i++) { const t = (time * 0.7 + i * 0.19) % 1, x = Math.sin(i * 2.3) * 10; circle(c, x, y - 11 - t * 14, (1.4 + (i % 3)) * Math.sin(Math.min(1, t * 2) * 1.57)); c.globalAlpha = 1 - t; inked(c, '#c8ff7a', 1); c.globalAlpha = 1; }
  for (const [x, h] of [[-10, 8], [8, 11], [13, 6]]) { c.beginPath(); c.moveTo(x - 2.6, y - 7); c.lineTo(x - 1.5, y - 7 + h); c.quadraticCurveTo(x, y - 4 + h, x + 1.5, y - 7 + h); c.lineTo(x + 2.6, y - 7); c.closePath(); inked(c, '#9cf05a', 1.1); }
  toonEyes(c, 1, 0, y - 0.6, 5.6, 4, angle, ph, time, 'angry'); c.beginPath(); c.moveTo(-6, y + 5.4); c.quadraticCurveTo(0, y + 8, 6, y + 5.4); c.quadraticCurveTo(3, y + 11, 0, y + 11); c.quadraticCurveTo(-3, y + 11, -6, y + 5.4); c.closePath(); inked(c, '#1a2a12', 1.2); for (const x of [-3, 0, 3]) fang(c, x, y + 6.4, 1.8, 2.2, 0.6);
  if (level >= 4) crown(c, 1, y - 13, 5);
  if (!tkHaut(p)) tkCanon(c, p, y + 3, 24, 11, '#4c6a3a', '#a6ff4a', '#8fd84a');
});

/* ---- Rail : canon électromagnétique à double rail ---- */
tete('rail', (c, p) => {
  const { level, angle, time, fk, ph, col, trim } = p, y = -12;
  const canon = () => tkVise(c, 0, y + 1, angle, () => {
    const k = -fk * 6, L = 38; glow(c, k + 24, 0, 16 + fk * 14, '#5ad8ff', 0.6 + fk * 0.4);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = tkLin(c, k + 8, 0, k + L, 0, 'rgba(90,210,255,0.3)', 'rgba(230,255,255,0.95)'); c.fillRect(k + 8, -1.6, L - 8, 3.2); c.restore();
    for (const s of [-1, 1]) { c.save(); c.translate(0, s * 4.4); tkTube(c, k + 5, k + L, 4.6, 4, '#69769a', 1.5); c.restore(); tkPath(c, [[k + L - 1, s * 2], [k + L + 6, s * 5], [k + L - 1, s * 7]]); inked(c, tkOr, 1.2); }
    for (let i = 0; i < 5; i++) { const a = (time * 5 + i) % 5 < 1 || fk > 0; tkBague(c, k + 11 + i * 5.4, 2.8, 14.4, a ? '#7fe8ff' : col); }
    if (!FX.reduced) tkArc(c, k + 12, -3, k + L + 3, 3, '#5ad8ff', Math.floor(time * 16), 1.6, 0.8);
    tkFeu(c, k + L + 4, 10, fk, '#5ad8ff', time);
  });
  roundRect(c, -8, -6, 16, 9, 3); inked(c, tkLin(c, -8, 0, 8, 0, '#a8b4d4', '#454f72'), 1.6);
  if (tkHaut(p)) canon();
  for (const s of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(s * 7, y - 9); c.lineTo(s * 12, y - 20); c.stroke(); c.strokeStyle = '#cfd8ee'; c.lineWidth = 1; c.stroke(); glow(c, s * 12, y - 21, 8, '#ff4a5a', 0.5 + 0.5 * Math.sin(time * 7 + s)); tkBoule(c, s * 12, y - 21, 2.6, '#ff5a6a', 1.2); }
  bzBody(c, () => tkPath(c, [[-17, y + 8], [-15, y - 5], [-8, y - 12], [8, y - 12], [15, y - 5], [17, y + 8], [10, y + 12], [-10, y + 12]]), col, 0, y, 17, 2, { lo: -0.45 });
  c.strokeStyle = 'rgba(90,30,20,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-15, y - 5); c.lineTo(15, y - 5); c.moveTo(-8, y - 5); c.lineTo(-8, y - 11); c.moveTo(8, y - 5); c.lineTo(8, y - 11); c.stroke(); for (const s of [-1, 1]) { tkRivet(c, s * 12, y - 7.4); tkRivet(c, s * 13.6, y + 7); }
  roundRect(c, -12, y - 3.6, 24, 9, 4.5); inked(c, '#1a1236', 1.7); for (const s of [-1, 1]) { const x = s * 5 + Math.cos(angle) * 1.6; glow(c, x, y + 1, 7, '#5ad8ff', 0.8); tkEl(c, x, y + 1, 2.9, 3); c.fillStyle = '#8af0ff'; c.fill(); c.fillStyle = '#fff'; circle(c, x - 0.8, y, 0.9); c.fill(); }
  if (level >= 4) { crown(c, 1, y - 11.6, 5); c.strokeStyle = trim; }
  if (!tkHaut(p)) canon();
});

/* ---- Tesla : bobine géante, tore chromé, arcs verts ---- */
tete('tesla', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -30, k = Math.floor(time * 15), v = '#b8ff4a';
  for (let i = 0; i < 8; i++) { const yy = 1 - i * 2.8, w = 16 - i * 1.35; tkEl(c, 0, yy, w, w * 0.3); inked(c, tkLin(c, -w, 0, w, 0, '#3c5a2a', '#e4ffa0', '#8ac83e', '#2e4a22'), 1.4); }
  for (const s of [-1, 1]) { tkPath(c, [[s * 15, 4], [s * 19, -10], [s * 22, -10], [s * 21, 4]]); inked(c, tkLin(c, 0, -10, 0, 4, '#d8deec', '#4e5a7a'), 1.5); tkBoule(c, s * 20.4, -13, 3.6, tkOr, 1.3); if ((k + (s > 0 ? 2 : 0)) % 3 || fk > 0) tkArc(c, s * 20, -14, s * 14, y + 6, v, k + s * 3, 2.6, 1.1); }
  glow(c, 0, y, 38 + fk * 14, v, 0.65 + fk * 0.35);
  tkEl(c, 0, y + 7, 19, 6); inked(c, tkLin(c, 0, y + 1, 0, y + 13, '#ffffff', '#a8b6d0', '#4a5674', '#8896b4'), 1.9); tkEl(c, 0, y + 5.6, 13, 3); c.fillStyle = '#3a4664'; c.fill();
  tkBoule(c, 0, y - 2, 11.5, '#a4e83e', 2); c.save(); circle(c, 0, y - 2, 10.6); c.clip(); for (let i = 0; i < 2; i++) { const a = k * 1.3 + i * 3; tkArc(c, 0, y - 2, Math.cos(a) * 11, y - 2 + Math.sin(a) * 11, '#ffffff', k + i, 2, 0.7); } c.restore();
  toonEyes(c, 1, 0, y - 2, 4.7, 3.7, angle, ph, time, 'angry'); c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-3.6, y + 4); c.lineTo(-1.8, y + 5.6); c.lineTo(0, y + 4); c.lineTo(1.8, y + 5.6); c.lineTo(3.6, y + 4); c.stroke();
  if (level >= 4) crown(c, 1, y - 12.6, 4.4); else tkEclair(c, 1, y - 25, 12, v, 0.2);
  c.strokeStyle = trim; c.lineWidth = 1.5; tkEl(c, 0, y + 7, 15.6, 4.4); c.stroke();
});

/* ---- Napalm : fiole incendiaire, orange et vert qui refusent de se mélanger ---- */
tete('napalm', (c, p) => {
  const { level, angle, time, fk, ph } = p, y = -12, r = 15;
  if (tkHaut(p)) tkCanon(c, p, y + 3, 23, 9, '#8a5432', '#ff8a2a');
  glow(c, 0, y, 32 + fk * 10, '#ff7a1a', 0.65); tkFlamme(c, 0, y - 20, 15 + fk * 8, time, ph, '#ff5a1a', '#ffb62e', '#fff6c0');
  roundRect(c, -5.4, y - 22, 10.8, 11, 2); inked(c, tkLin(c, -5, 0, 5, 0, '#fff8ec', '#ffd0a0', '#a86a4a'), 1.6);
  circle(c, 0, y, r); inked(c, '#ffe6c8', 2.1); c.save(); circle(c, 0, y, r - 1.2); c.clip();
  const w = (x) => Math.sin(x * 0.4 + time * 3) * 1.6; c.beginPath(); c.moveTo(-r, y - 5); for (let x = -r; x <= r; x += 2) c.lineTo(x, y - 6 + w(x)); c.lineTo(r, y + r); c.lineTo(-r, y + r); c.closePath(); c.fillStyle = tkLin(c, 0, y - 6, 0, y + 5, '#ffe07a', '#ff8a1a', '#e8401a'); c.fill();
  c.beginPath(); c.moveTo(-r, y + 5); for (let x = -r; x <= r; x += 2) c.lineTo(x, y + 5 + w(x + 7)); c.lineTo(r, y + r); c.lineTo(-r, y + r); c.closePath(); c.fillStyle = tkLin(c, 0, y + 4, 0, y + r, '#c8ff6a', '#3fa82e'); c.fill();
  for (let i = 0; i < 6; i++) { const t = (time * 0.6 + i * 0.17) % 1; circle(c, Math.sin(i * 2.7) * 9, y + 12 - t * 18, 1.2 + (i % 2)); c.fillStyle = i % 2 ? '#e8ff9a' : '#fff2b0'; c.fill(); } c.restore();
  c.fillStyle = 'rgba(255,255,255,0.9)'; tkEl(c, -8, y - 7.6, 2.2, 5, 0.65); c.fill();
  roundRect(c, -7, y - 14, 14, 4, 1.6); inked(c, tkOr, 1.3); roundRect(c, -6.6, y - 24, 13.2, 4, 1.6); inked(c, '#6a4a3a', 1.4);
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 4, y + 16); c.quadraticCurveTo(s * 15, y + 14, s * 16.4, y + 2); c.lineTo(s * 13, y + 4); c.quadraticCurveTo(s * 11, y + 11, s * 4, y + 12.6); c.closePath(); inked(c, tkOr, 1.4); }
  toonEyes(c, 1, 0, y - 0.4, 5.2, 4, angle, ph, time, 'angry'); c.beginPath(); c.moveTo(-4.6, y + 6); c.lineTo(4.6, y + 6); c.quadraticCurveTo(0, y + 11.6, -4.6, y + 6); c.closePath(); inked(c, '#4a1420', 1.2); fang(c, -2.2, y + 6.2, 1.8, 2.2, 0.6); fang(c, 2.2, y + 6.2, 1.8, 2.2, 0.6);
  if (level >= 4) crown(c, 1, y - 23.6, 4);
  if (!tkHaut(p)) tkCanon(c, p, y + 5, 23, 9, '#8a5432', '#ff8a2a');
});

/* ---- Poix : fût de goudron en feu ---- */
tete('poix', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -10, noir = '#2e2844';
  if (tkHaut(p)) tkCanon(c, p, y + 2, 23, 11, '#3e3a56', '#ff7a1a', '#ff9a3a');
  glow(c, 0, y - 16, 32 + fk * 12, '#ff6a1a', 0.8);
  for (const [x, h] of [[-9, 14], [9, 15], [0, 24], [-4, 17], [5, 18]]) tkFlamme(c, x, y - 11, h + fk * 8, time, ph + x, '#f2441a', '#ff9a2a', '#fff0a0');
  bzBody(c, () => { c.beginPath(); c.moveTo(-15, y - 11); c.quadraticCurveTo(-21, y + 1, -14, y + 14); c.quadraticCurveTo(0, y + 19, 14, y + 14); c.quadraticCurveTo(21, y + 1, 15, y - 11); c.closePath(); }, '#6e4a3c', 0, y, 18, 2, { lo: -0.5 });
  c.strokeStyle = 'rgba(30,14,14,0.6)'; c.lineWidth = 1; c.beginPath(); for (const x of [-10, -5, 0, 5, 10]) { c.moveTo(x, y - 9); c.quadraticCurveTo(x * 1.25, y + 1, x * 0.95, y + 15); } c.stroke();
  for (const [a, b] of [[-5, 17.4], [8, 16.4]]) { c.beginPath(); c.moveTo(-b, y + a); c.quadraticCurveTo(0, y + a + 6, b, y + a); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.strokeStyle = level >= 4 ? trim : '#ffb04a'; c.lineWidth = 2.8; c.stroke(); }
  tkEl(c, 0, y - 11, 15.4, 4.6); inked(c, noir, 1.8); tkEl(c, 0, y - 11, 11, 2.7); c.fillStyle = '#ff8a2a'; c.fill();
  for (const [x, h] of [[-12, 13], [-5, 8], [7, 10], [13, 16]]) { c.beginPath(); c.moveTo(x - 3, y - 9); c.lineTo(x - 1.7, y - 9 + h); c.quadraticCurveTo(x, y - 5 + h, x + 1.7, y - 9 + h); c.lineTo(x + 3, y - 9); c.closePath(); inked(c, noir, 1.1); c.fillStyle = 'rgba(200,190,255,0.75)'; c.fillRect(x - 1, y - 6, 0.9, h * 0.45); }
  toonEyes(c, 1, 0, y + 1, 5.6, 4.2, angle, ph, time, 'angry'); c.strokeStyle = INK; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-4, y + 12); c.quadraticCurveTo(0, y + 9, 4, y + 12); c.stroke();
  if (level >= 4) crown(c, 1, y - 13, 5.4);
  if (!tkHaut(p)) tkCanon(c, p, y + 4, 23, 11, '#3e3a56', '#ff7a1a', '#ff9a3a');
});

/* ---- Commandant : général mécanique, étendards et tambour ---- */
tete('commandant', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -15;
  for (const s of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 14, 3); c.lineTo(s * 21, -37); c.stroke(); c.strokeStyle = '#ffd98a'; c.lineWidth = 1.4; c.stroke(); const w = Math.sin(time * 4 + s) * 2; c.beginPath(); c.moveTo(s * 20.8, -36); c.quadraticCurveTo(s * 26, -38 + w, s * 31, -34 - w); c.lineTo(s * 28.6, -29); c.lineTo(s * 30, -23 - w); c.quadraticCurveTo(s * 25, -26 + w, s * 18.8, -23); c.closePath(); inked(c, s < 0 ? tkLin(c, -30, 0, -19, 0, '#ff6a5a', '#c01f3a') : tkLin(c, 19, 0, 30, 0, '#5aa8ff', '#2450c0'), 1.5); star(c, s * 25, -30, 2.4); c.fillStyle = '#ffe07a'; c.fill(); tkBoule(c, s * 21.2, -38.4, 2, tkOr, 1); }
  const gun = () => tkCanon(c, p, y + 7, 25, 8, '#7f8db4', '#ffd24a');
  if (tkHaut(p)) gun();
  bzBody(c, () => { c.beginPath(); c.moveTo(-13, 5); c.quadraticCurveTo(-15, -9, 0, -10); c.quadraticCurveTo(15, -9, 13, 5); c.quadraticCurveTo(0, 9, -13, 5); c.closePath(); }, '#c22a44', 0, -2, 14, 1.9); c.fillStyle = '#ffd24a'; for (const q of [-5, -1, 3]) { circle(c, 0, q, 1.2); c.fill(); } for (const s of [-1, 1]) { tkEl(c, s * 12, -6, 5.4, 3); inked(c, tkOr, 1.4); c.strokeStyle = '#b8741a'; c.lineWidth = 1; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(s * 12 + i * 2, -4); c.lineTo(s * 12 + i * 2.2, -0.6); } c.stroke(); }
  tkBoule(c, 0, y - 3, 11.6, '#f2c79e', 2); toonEyes(c, 1, 0, y - 4, 4.7, 3.5, angle, ph, time, 'angry');
  c.beginPath(); c.moveTo(0, y + 1); c.quadraticCurveTo(6, y - 1, 11, y + 3 + Math.sin(time * 3)); c.quadraticCurveTo(6, y + 6, 0, y + 3.4); c.quadraticCurveTo(-6, y + 6, -11, y + 3 + Math.sin(time * 3)); c.quadraticCurveTo(-6, y - 1, 0, y + 1); c.closePath(); inked(c, '#f4f6ff', 1.4);
  bzBody(c, () => tkPath(c, [[-12, y - 8], [-10.4, y - 21], [10.4, y - 21], [12, y - 8]]), '#2c3f8f', 0, y - 14, 12, 1.9); tkEl(c, 0, y - 21, 10.6, 3); inked(c, '#3f58b8', 1.5); roundRect(c, -12.8, y - 10.6, 25.6, 3.6, 1.4); inked(c, tkOr, 1.3); c.beginPath(); c.moveTo(-11, y - 7); c.quadraticCurveTo(0, y - 2.6, 11, y - 7); c.closePath(); inked(c, '#1c1836', 1.3); tkGemme(c, 0, y - 15, 3.6, level >= 4 ? trim : '#ff4a6a');
  for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 2, y - 21); c.quadraticCurveTo(i * 8 - 2, y - 30, i * 7, y - 36 + Math.abs(i) * 4 + Math.sin(time * 3 + i)); c.quadraticCurveTo(i * 6 + 5, y - 29, i * 2 + 2, y - 21); c.closePath(); inked(c, ['#ff5a4a', '#ffffff', '#4ab4ff'][i + 1], 1.2); }
  if (!tkHaut(p)) gun();
});

/* ---- Prime : chasseur de primes en or massif ---- */
tete('prime', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -12;
  const gun = () => tkVise(c, 0, y + 5, angle, () => { const k = -fk * 6; tkPath(c, [[k - 4, -3], [k + 9, -3], [k + 9, 3.6], [k + 1, 5.6], [k - 6, 5]]); inked(c, '#8a5228', 1.5); for (const s of [-1, 1]) { c.save(); c.translate(0, s * 1.9); tkTube(c, k + 7, k + 35, 3.8, 3.4, '#8490b0', 1.2); c.restore(); } tkBague(c, k + 12, 3, 9, tkOr); tkBague(c, k + 33, 2.6, 8.6, tkOr); roundRect(c, k + 6, -9.4, 11, 4.4, 1.8); inked(c, '#3c3560', 1.2); glow(c, k + 17, -7, 5, '#5affd0', 0.9); tkFeu(c, k + 36, 9, fk, '#ffd24a', time); });
  if (tkHaut(p)) gun();
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const h = i * 2.5; if (i > 2 && s > 0) continue; tkEl(c, s * 20, 4 - h, 5, 2.2); inked(c, tkLin(c, s * 20 - 5, 0, s * 20 + 5, 0, '#fff2a8', '#ffc02e', '#b8720e'), 1.1); }
  c.beginPath(); c.moveTo(-14, 3); c.quadraticCurveTo(-18, y + 6, -10, y + 4); c.lineTo(10, y + 4); c.quadraticCurveTo(18, y + 6, 14, 3); c.quadraticCurveTo(0, 8, -14, 3); c.closePath(); inked(c, tkLin(c, 0, y + 4, 0, 4, '#a85c34', '#5e2c1c'), 1.8);
  circle(c, 0, y - 2, 14.4); inked(c, tkLin(c, -14, y - 16, 14, y + 12, '#fff6b8', '#ffcf3e', '#d98e14', '#8a4e0a'), 2.1); circle(c, 0, y - 2, 11.6); c.strokeStyle = '#b8740e'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.8)'; tkEl(c, -7.6, y - 8, 1.8, 4.4, 0.7); c.fill();
  toonEyes(c, 1, 0, y - 1.6, 4.8, 3.7, angle, ph, time, 'angry'); c.beginPath(); c.moveTo(-13, y + 4); c.quadraticCurveTo(0, y + 1.6, 13, y + 4); c.lineTo(0, y + 14.6); c.closePath(); inked(c, tkLin(c, 0, y + 2, 0, y + 14, '#ff5a5a', '#a81a30'), 1.6); c.fillStyle = '#ffd9d9'; for (const [x, q] of [[-6, 5.4], [0, 5], [6, 5.4], [-2.6, 8.6], [3, 8.6]]) { circle(c, x, y + q, 0.8); c.fill(); }
  tkEl(c, 0, y - 12, 20.4, 4.6, Math.sin(time * 2 + ph) * 0.03); inked(c, tkLin(c, -20, 0, 20, 0, '#c98a50', '#8a5630', '#4e2c18'), 1.8); bzBody(c, () => { c.beginPath(); c.moveTo(-11, y - 12.6); c.quadraticCurveTo(-11.4, y - 26, -5, y - 25.4); c.quadraticCurveTo(0, y - 22, 5, y - 25.4); c.quadraticCurveTo(11.4, y - 26, 11, y - 12.6); c.quadraticCurveTo(0, y - 9.4, -11, y - 12.6); c.closePath(); }, '#9a6236', 0, y - 18, 12, 1.8); c.beginPath(); c.moveTo(-11, y - 16); c.quadraticCurveTo(0, y - 12.8, 11, y - 16); c.lineTo(11, y - 12.8); c.quadraticCurveTo(0, y - 9.6, -11, y - 12.8); c.closePath(); inked(c, level >= 4 ? trim : '#3a2030', 1.1); star(c, 0, y - 13, 3.6); inked(c, '#ffe07a', 1);
  if (level >= 4) crown(c, 1, y - 23.4, 3.8);
  if (!tkHaut(p)) gun();
});

/* ---- Cataclysme : colosse de magma armé d'un mortier ---- */
tete('cataclysme', (c, p) => {
  const { level, angle, time, fk, ph } = p, y = -13, pu = 0.7 + 0.3 * Math.sin(time * 3 + ph) + fk;
  if (tkHaut(p)) tkCanon(c, p, y + 2, 24, 14, '#54465a', '#ff6a1a', '#ff9a3a');
  const roc = (pts, cc, x, yy, r) => bzBody(c, () => tkPath(c, pts), cc, x, yy, r, 1.9, { lo: -0.5 });
  glow(c, 0, y, 34 + fk * 12, '#ff5a1a', 0.6);
  for (const s of [-1, 1]) { roc([[s * 12, y - 10], [s * 24, y - 12], [s * 27, y - 1], [s * 20, y + 5], [s * 11, y + 2]], '#7a5648', s * 19, y - 4, 9); roc([[s * 19, y + 4], [s * 27, y + 3], [s * 28, y + 13], [s * 19, y + 15]], '#5e4240', s * 23, y + 9, 7); c.strokeStyle = '#ffb04a'; c.lineWidth = 1.4 * Math.min(1.4, pu); c.beginPath(); c.moveTo(s * 16, y - 8); c.lineTo(s * 19, y - 4); c.lineTo(s * 24, y - 5); c.stroke(); }
  roc([[-15, y + 14], [-18, y], [-12, y - 13], [-3, y - 17], [9, y - 15], [17, y - 4], [16, y + 13], [0, y + 18]], '#8a5e4a', 0, y, 19);
  c.save(); c.lineCap = 'round'; for (const [w, k] of [[4, '#ff5a1a'], [1.8, '#fff0a0']]) { c.strokeStyle = k; c.lineWidth = w * Math.min(1.2, pu); c.beginPath(); c.moveTo(-14, y - 6); c.lineTo(-9, y - 9); c.lineTo(-7, y - 15); c.moveTo(12, y - 10); c.lineTo(9, y - 7); c.moveTo(-15, y + 7); c.lineTo(-9, y + 9); c.lineTo(-6, y + 15); c.moveTo(14, y + 6); c.lineTo(9, y + 10); c.lineTo(10, y + 15); c.stroke(); } c.restore();
  for (const [x, h] of [[-5, 10], [3, 14]]) tkFlamme(c, x, y - 15, h + fk * 8, time, ph + x, '#ff5a1a', '#ffb62e', '#fff2b0');
  toonEyes(c, 1, 0, y - 2, 5.8, 4.2, angle, ph, time, 'angry'); roundRect(c, -6.6, y + 5, 13.2, 5, 1.6); inked(c, '#ff8a2a', 1.4); c.fillStyle = '#4a2a2a'; for (let i = -2; i <= 2; i++) { tkPath(c, [[i * 2.6 - 1.2, y + 5], [i * 2.6 + 1.2, y + 5], [i * 2.6, y + 8]]); c.fill(); }
  if (level >= 4) crown(c, 1, y - 15, 5);
  if (!tkHaut(p)) tkCanon(c, p, y + 5, 24, 14, '#54465a', '#ff6a1a', '#ff9a3a');
});

/* ---- Singularité : planète dévorée, anneau d'or et de violet ---- */
tete('singularite', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -19, R = 13;
  const an = (d) => { c.save(); c.translate(0, y); c.rotate(-0.35 + Math.sin(time) * 0.05); for (const [q, w, k] of [[24, 4.6, '#ffc24a'], [19.6, 3, '#ff7ad8'], [28, 1.8, '#a06aff']]) { c.beginPath(); c.ellipse(0, 0, q, q * 0.3, 0, d ? 0 : Math.PI, d ? Math.PI : 6.283); c.lineWidth = w + 2; c.strokeStyle = INK; c.stroke(); c.lineWidth = w; c.strokeStyle = k; c.stroke(); c.lineWidth = w * 0.25; c.strokeStyle = '#fff6e0'; c.stroke(); } c.restore(); };
  glow(c, 0, y, 42 + fk * 12, '#9a5aff', 0.75); an(false);
  circle(c, 0, y, R); const g = c.createRadialGradient(-4, y - 5, 1, 0, y, R); g.addColorStop(0, '#8a6ae0'); g.addColorStop(0.5, '#3a2080'); g.addColorStop(1, '#0c0524'); inked(c, g, 2.1);
  c.save(); circle(c, 0, y, R - 1); c.clip(); for (let i = 0; i < 4; i++) { c.strokeStyle = ['#c08aff', '#ff8ae0', '#7a5aff', '#ffd08a'][i] + '88'; c.lineWidth = 1.8; c.beginPath(); c.ellipse(0, y - 9 + i * 6, 15, 3.4, -0.2, 0, 3.14); c.stroke(); } for (let i = 0; i < 8; i++) { c.fillStyle = '#ffffff'; circle(c, Math.sin(i * 7.7 + time * 0.3) * 11, y + Math.cos(i * 5.1) * 11, 0.6); c.fill(); } c.restore();
  toonEyes(c, 1, 0, y - 2, 5, 4, angle, ph, time, 'angry'); c.beginPath(); c.ellipse(0, y + 6, 2.6 + fk * 2, 1.8 + fk * 3, 0, 0, 6.283); inked(c, '#05020f', 1.1);
  an(true); for (let i = 0; i < 4; i++) { const a = time * 1.6 + i * 1.571; tkBoule(c, Math.cos(a) * 27, y + Math.sin(a) * 13, 2.4, ['#ffb04a', '#5ad8ff', '#ff6aa8', '#9cf05a'][i], 1.1); }
  if (level >= 4) crown(c, 1, y - R - 0.6, 4.6);
}, { vole: true });

/* ---- Arcplasma : réacteur à plasma cerclé d'or ---- */
tete('arcplasma', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -15, k = Math.floor(time * 16), b = '#4ae0ff';
  const em = () => tkVise(c, 0, y + 1, angle, () => { const q = -fk * 4; tkTube(c, q + 10, q + 22, 9, 11, '#4a5a8c', 1.6); for (let i = 0; i < 3; i++) tkBague(c, q + 13 + i * 3.6, 2, 13, i === 1 ? tkOr : '#8a9cc8'); glow(c, q + 26, 0, 17 + fk * 16, b, 0.95); circle(c, q + 26, 0, 5.4 + fk * 2); inked(c, tkLin(c, q + 21, -5, q + 31, 5, '#ffffff', '#8af4ff', '#1a9ae8'), 1.5); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(q + 21, s * 5); c.quadraticCurveTo(q + 28, s * 10, q + 33, s * 5); c.quadraticCurveTo(q + 28, s * 7.4, q + 22, s * 3); c.closePath(); inked(c, tkOr, 1.2); } });
  if (tkHaut(p)) em();
  for (const s of [-1, 1]) { tkPath(c, [[s * 7, 4], [s * 18, 3], [s * 20, y - 2], [s * 14, y + 6]]); inked(c, tkLin(c, 0, y, 0, 4, '#8a9cc8', '#2e3a66'), 1.6); tkBoule(c, s * 19, y - 4, 3.2, tkOr, 1.3); tkArc(c, s * 18, y - 5, s * 8, y - 11, '#ffe04a', k + s, 2, 1); }
  glow(c, 0, y, 32 + fk * 10, b, 0.6); circle(c, 0, y, 14.6); inked(c, tkLin(c, -14, y - 14, 14, y + 14, '#5a7ae0', '#1c2a78', '#0c1440'), 2.1);
  c.save(); circle(c, 0, y, 13.6); c.clip(); for (let i = 0; i < 4; i++) { const a = k * 0.9 + i * 1.6; tkArc(c, 0, y, Math.cos(a) * 14, y + Math.sin(a) * 14, i % 2 ? '#ffd84a' : b, k + i * 7, 2.6, 0.9); } glow(c, 0, y, 15, b, 0.55); c.restore();
  c.fillStyle = 'rgba(255,255,255,0.75)'; tkEl(c, -7.4, y - 8, 2, 4.4, 0.7); c.fill(); c.lineWidth = 3.8; c.strokeStyle = INK; c.beginPath(); c.arc(0, y, 14.8, 0.7, 2.44); c.stroke(); c.lineWidth = 2; c.strokeStyle = level >= 4 ? trim : tkOr; c.stroke();
  toonEyes(c, 1, 0, y - 1, 5.2, 4, angle, ph, time, 'angry'); c.strokeStyle = '#eaffff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-3.4, y + 6.4); c.lineTo(-1.2, y + 7.8); c.lineTo(1, y + 6.4); c.lineTo(3.4, y + 7.8); c.stroke();
  if (level >= 4) crown(c, 1, y - 14, 4.8);
  if (!tkHaut(p)) em();
});

/* ---- Cryolaser : diamant de glace qui focalise un rayon ---- */
tete('cryolaser', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -17, b = '#6ad0ff';
  const em = () => tkVise(c, 0, y + 3, angle, () => { const q = -fk * 3; tkTube(c, q + 9, q + 22, 7, 10, '#c8d8f0', 1.6); tkBague(c, q + 14, 2.6, 12, trim); glow(c, q + 25, 0, 15 + fk * 16, b, 0.95); tkEl(c, q + 24, 0, 3, 6.4); inked(c, tkLin(c, 0, -6, 0, 6, '#ffffff', '#5ae0ff', '#2a7ae0'), 1.5); tkFeu(c, q + 26, 7, fk, b, time); });
  if (tkHaut(p)) em();
  for (const [x, h, r] of [[-11, 17, -0.65], [11, 16, 0.65], [-6, 24, -0.32], [6, 23, 0.32]]) tkAiguille(c, x, 2, 4.2, h, r, '#8ae4ff');
  glow(c, 0, y, 32, b, 0.6);
  const P = [[0, y - 20], [13, y - 10], [14.6, y + 5], [0, y + 18], [-14.6, y + 5], [-13, y - 10]], I = [[0, y - 9], [7, y - 4.6], [7, y + 5], [0, y + 9.6], [-7, y + 5], [-7, y - 4.6]]; tkPath(c, P); inked(c, '#8adcff', 2.2);
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; tkPath(c, [P[i], P[j], I[j], I[i]]); c.fillStyle = shade('#7ad4ff', [0.2, -0.22, -0.4, -0.12, 0.35, 0.75][i]); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 0.8; c.stroke(); } tkPath(c, I); c.fillStyle = '#c4f2ff'; c.fill(); tkPath(c, P); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  toonEyes(c, 1, 0, y - 0.6, 4.8, 3.9, angle, ph, time); c.strokeStyle = INK; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.arc(0, y + 4, 2.4, 0.3, 2.84); c.stroke(); tkJoues(c, 9.4, y + 4);
  if (level >= 4) crown(c, 1, y - 17, 4.6);
  for (let i = 0; i < 3; i++) { const a = time * 1.4 + i * 2.09; tkFlocon(c, Math.cos(a) * 23, y + Math.sin(a) * 9, 3.8, time * 2 + i); }
  if (!tkHaut(p)) em();
}, { vole: true });

/* ---- Serpent : cobra royal lové, capuchon déployé ---- */
tete('serpent', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -27, v = '#58b83e', sw = Math.sin(time * 1.7 + ph) * 2.4, fx = Math.cos(angle) * fk * 6;
  const ecaille = (x, yy, w) => { c.strokeStyle = 'rgba(20,70,30,0.55)'; c.lineWidth = 0.9; for (let i = -3; i <= 3; i++) { c.beginPath(); c.arc(x + i * w / 3.6, yy, w / 7, 0.2, 2.9); c.stroke(); } };
  for (const [yy, w, h] of [[1, 20, 7], [-5, 16, 6]]) { bzBody(c, () => tkEl(c, 0, yy, w, h), v, 0, yy, w, 2, { lo: -0.45 }); ecaille(0, yy + 1, w); c.strokeStyle = '#d8f08a'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, yy, w * 0.82, h * 0.66, 0, 0.4, 2.74); c.stroke(); }
  c.lineCap = 'round'; const cou = () => { c.beginPath(); c.moveTo(3, -7); c.bezierCurveTo(-10, -13, 9 + sw, -16, sw + fx, y + 6); }; cou(); c.strokeStyle = INK; c.lineWidth = 12.6; c.stroke(); c.strokeStyle = v; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#d8f08a'; c.lineWidth = 3.6; c.setLineDash([2, 1.8]); c.lineCap = 'butt'; c.stroke(); c.setLineDash([]);
  c.save(); c.translate(sw + fx, y); glow(c, 0, 0, 28 + fk * 10, '#a05aff', 0.5);
  bzBody(c, () => { c.beginPath(); c.moveTo(0, -13); c.bezierCurveTo(14, -15, 23, -6, 18, 3); c.bezierCurveTo(14, 11, 6, 11, 0, 14); c.bezierCurveTo(-6, 11, -14, 11, -18, 3); c.bezierCurveTo(-23, -6, -14, -15, 0, -13); c.closePath(); }, '#8a4ad0', 0, 0, 20, 2, { lo: -0.4 });
  for (const s of [-1, 1]) { tkEl(c, s * 13, -2, 3.6, 5.4, s * 0.3); inked(c, '#ffd24a', 1.2); tkEl(c, s * 13, -2, 1.5, 2.8, s * 0.3); c.fillStyle = INK; c.fill(); }
  bzBody(c, () => { c.beginPath(); c.moveTo(0, -11); c.bezierCurveTo(10, -11, 10, 1, 6, 7); c.quadraticCurveTo(0, 11, -6, 7); c.bezierCurveTo(-10, 1, -10, -11, 0, -11); c.closePath(); }, v, 0, -2, 10, 1.7);
  toonEyes(c, 1, 0, -2.6, 4.2, 3.2, angle, ph, time, 'angry'); c.fillStyle = INK; circle(c, -1.4, 2.6, 0.6); c.fill(); circle(c, 1.4, 2.6, 0.6); c.fill(); c.beginPath(); c.moveTo(-5, 4.4); c.quadraticCurveTo(0, 6.4, 5, 4.4); c.quadraticCurveTo(0, 10.6 + fk * 4, -5, 4.4); c.closePath(); inked(c, '#4a1024', 1.1); fang(c, -2.8, 4.8, 1.9, 4, 0.7); fang(c, 2.8, 4.8, 1.9, 4, 0.7);
  if (Math.sin(time * 4 + ph) > 0.2) { c.strokeStyle = '#ff4a6a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 7); c.lineTo(0, 12); c.lineTo(-2, 15); c.moveTo(0, 12); c.lineTo(2, 15); c.stroke(); }
  if (level >= 4) crown(c, 1, -10.6, 4.4); else tkGemme(c, 0, -8, 2.4, trim); c.restore();
});

/* ---- Zéro : étoile-shuriken noire à spirale hypnotique ---- */
tete('zero', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -18, b = '#7adcff';
  glow(c, 0, y, 38 + fk * 12, b, 0.6); c.save(); c.translate(0, y); c.rotate(time * 0.9 + fk * 1.4);
  for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * 0.785); tkPath(c, [[-5, -10], [i % 2 ? 2 : 1, i % 2 ? -20 : -26], [5, -10]]); inked(c, tkLin(c, -5, 0, 5, 0, '#ffffff', i % 2 ? '#7ab4e8' : '#c4d8f4', '#3a4a80'), 1.6); c.restore(); } c.restore();
  circle(c, 0, y, 14); inked(c, tkLin(c, -14, y - 14, 14, y + 14, '#4a5a9c', '#171a44', '#060818'), 2.1);
  c.save(); circle(c, 0, y, 13); c.clip(); c.strokeStyle = b; c.lineWidth = 1.5; for (const o of [0, 3.14]) { c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.36 - time * 2.4 + o, q = i * 0.36; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, y + Math.sin(a) * q); } c.globalAlpha = 0.7; c.stroke(); c.globalAlpha = 1; } c.restore();
  c.fillStyle = 'rgba(255,255,255,0.7)'; tkEl(c, -7, y - 8, 1.8, 4, 0.7); c.fill(); toonEyes(c, 1, 0, y - 0.6, 5, 4.1, angle, ph, time, 'angry'); c.strokeStyle = '#e4f8ff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-3, y + 7.4); c.lineTo(3, y + 7.4); c.stroke();
  c.strokeStyle = trim; c.lineWidth = 1.7; tkEl(c, 0, y, 27, 7, 0.2); c.globalAlpha = 0.75; c.stroke(); c.globalAlpha = 1; for (let i = 0; i < 3; i++) { const a = -time * 2 + i * 2.09; tkShuriken(c, Math.cos(a) * 26, y + Math.sin(a) * 10, 4.4, time * 10, b); }
  if (level >= 4) crown(c, 1, y - 13, 4.6);
}, { vole: true });

/* ---- Veuve : araignée noire sur sa toile de soie ---- */
tete('veuve', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -14, vi = '#5a4a86';
  c.strokeStyle = 'rgba(240,244,255,0.85)'; c.lineWidth = 1; for (let k = 0; k < 9; k++) { const a = -3.3 + k * 0.45; c.beginPath(); c.moveTo(0, y + 4); c.lineTo(Math.cos(a) * 29, y + 4 + Math.sin(a) * 27); c.stroke(); } for (const q of [13, 20, 27]) { c.beginPath(); for (let k = 0; k < 9; k++) { const a = -3.3 + k * 0.45, x = Math.cos(a) * q, z = y + 4 + Math.sin(a) * q * 0.93, m = a - 0.225; if (k) c.quadraticCurveTo(Math.cos(m) * q * 0.86, y + 4 + Math.sin(m) * q * 0.8, x, z); else c.moveTo(x, z); } c.stroke(); }
  c.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const w = Math.sin(time * 4 + i * 1.7 + s) * 1.6, kx = s * (17 + i * 1.6), ky = y - 13 + i * 7 + w, fx = s * (26 - Math.abs(i - 1.5) * 2), fy = y + 1 + i * 5.4; for (const [lw, cc] of [[5, INK], [2.8, vi], [0.9, '#a894e0']]) { c.strokeStyle = cc; c.lineWidth = lw; c.beginPath(); c.moveTo(s * 7, y + i * 1.6); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke(); } circle(c, kx, ky, 1.6); c.fillStyle = '#ff4a6a'; c.fill(); }
  bzBody(c, () => tkEl(c, 0, y + 4, 13.4, 13), '#33284e', 0, y + 4, 14, 2, { hi: 0.75, lo: -0.4 }); tkPath(c, [[-4.6, y + 2], [4.6, y + 2], [-4.6, y + 13], [4.6, y + 13]]); inked(c, '#ff2f4f', 1.2); glow(c, 0, y + 7.6, 9, '#ff2f4f', 0.6);
  tkBoule(c, 0, y - 9, 9.8, '#40325f', 1.9); toonEyes(c, 1, 0, y - 9, 4, 3.4, angle, ph, time, 'angry'); for (const s of [-1, 1]) { circle(c, s * 3, y - 15.6, 1.3); inked(c, '#ff5a7a', 0.7); circle(c, s * 6.6, y - 13.8, 1); inked(c, '#ff5a7a', 0.7); c.beginPath(); c.moveTo(s * 1.4, y - 3); c.quadraticCurveTo(s * 5, y - 1, s * 2, y + 3.4 + fk * 2); c.quadraticCurveTo(s * 1.4, y, s * 0.4, y - 1.6); c.closePath(); inked(c, '#ffeccf', 0.9); }
  if (level >= 4) crown(c, 1, y - 17.6, 4); else { c.strokeStyle = trim; }
  if (fk > 0) tkVise(c, 0, y - 4, angle, () => { c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(8, 0); c.lineTo(28, i * 5); } c.stroke(); });
});

/* ---- Cumulo : cumulonimbus furieux ---- */
tete('cumulo', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -21, z = Math.floor(time * 8) % 6;
  c.strokeStyle = '#8ab8ff'; c.lineWidth = 1.5; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const t = (time * 1.9 + i * 0.23) % 1, x = -16 + (i * 4.1) % 33; c.globalAlpha = 1 - t; c.beginPath(); c.moveTo(x, y + 9 + t * 20); c.lineTo(x - 1.4, y + 13 + t * 20); c.stroke(); } c.globalAlpha = 1;
  tkEclair(c, -7, y + 7, 19 + fk * 5, '#ffe04a', 0.12); if (z < 3 || fk > 0) tkEclair(c, 8, y + 7, 15 + fk * 5, '#c8a0ff', -0.15);
  glow(c, 0, y, 36 + fk * 14, z === 0 || fk > 0 ? '#e8e0ff' : '#6a7ad8', 0.55 + fk * 0.45); tkNuage(c, y, '#8a92b4', TK_LOBES.concat([[-3, -14, 7.4], [6, -12, 6.6]]), '#2a2a6a');
  toonEyes(c, 1, 0, y - 0.6, 5.8, 4.4, angle, ph, time, 'angry'); c.beginPath(); c.moveTo(-6, y + 9); c.quadraticCurveTo(0, y + 3.6, 6, y + 9); c.quadraticCurveTo(0, y + 7.6 + fk * 4, -6, y + 9); c.closePath(); inked(c, '#1c1a40', 1.2); c.fillStyle = '#fff'; for (const x of [-2.4, 0, 2.4]) c.fillRect(x - 0.9, y + 6.2, 1.8, 1.5);
  for (const s of [-1, 1]) tkArc(c, s * 20, y, s * 25, y + 8, '#ffe04a', z + s * 4, 1.8, 0.9); if (level >= 4) crown(c, 1, y - 19.6, 4.6); else { c.strokeStyle = trim; }
}, { vole: true });

/* ---- Blizzard : tourbillon de neige coiffé d'un nuage ---- */
tete('blizzard', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -23;
  for (let i = 6; i >= 0; i--) { const t = i / 6, w = 7 + t * 9, x = Math.sin(time * 3 + i * 0.9) * (2.6 - t * 1.4), yy = 3 - t * 17; tkEl(c, x, yy, w, w * 0.34); inked(c, tkLin(c, x - w, 0, x + w, 0, '#ffffff', '#b8e0fa', '#6a9ad0'), 1.3); c.strokeStyle = '#ffffff'; c.lineWidth = 1.2; const a = time * 7 + i; c.beginPath(); c.ellipse(x, yy, w * 0.8, w * 0.22, 0, a, a + 2); c.stroke(); }
  const orb = (d) => { for (let i = 0; i < 6; i++) { const a = time * 2.6 + i * 1.047; if ((Math.sin(a) > 0) === d) tkFlocon(c, Math.cos(a) * 25, -8 + Math.sin(a) * 8 - (i % 3) * 5, 3.6, time * 3 + i); } }; orb(false);
  glow(c, 0, y, 34 + fk * 12, '#c8f0ff', 0.55); tkNuage(c, y, '#e4f1ff', TK_LOBES, '#5a8ad8');
  toonEyes(c, 1, 0, y, 5.6, 4.2, angle, ph, time); tkJoues(c, 11.4, y + 5); tkEl(c, 0, y + 7.6, 2.4 + fk, 2.6 + fk * 2); inked(c, '#2a4a8a', 1.2);
  c.beginPath(); c.moveTo(-13, y - 9); c.bezierCurveTo(-11, y - 21, 6, y - 23, 14, y - 12 + Math.sin(time * 3)); c.quadraticCurveTo(8, y - 14, 12, y - 8); c.quadraticCurveTo(0, y - 13, -13, y - 9); c.closePath(); inked(c, tkLin(c, 0, y - 21, 0, y - 8, '#5ab4ff', '#2a5ad0'), 1.6); tkBoule(c, 16, y - 11 + Math.sin(time * 3), 3.2, '#ffffff', 1.3); c.beginPath(); c.moveTo(-14, y - 8.6); c.quadraticCurveTo(0, y - 13.6, 13, y - 8); c.strokeStyle = INK; c.lineWidth = 5.4; c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#f8fcff'; c.lineWidth = 3.2; c.stroke();
  orb(true); if (level >= 4) crown(c, 1, y - 17, 4.2); else c.strokeStyle = trim;
}, { vole: true });

/* ---- Volcan : double cratère, bombes de lave ---- */
tete('volcan', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, T = -25;
  glow(c, 0, T, 38 + fk * 16, '#ff5a1a', 0.85); for (let i = 0; i < 4; i++) { const t = (time * 0.4 + i / 4) % 1; c.globalAlpha = (1 - t) * 0.55; circle(c, Math.sin(i * 2 + time) * 5, T - 8 - t * 20, 4 + t * 7); c.fillStyle = '#5a4a5c'; c.fill(); } c.globalAlpha = 1;
  for (let i = 0; i < 9; i++) { const t = (time * (0.75 + (i % 3) * 0.14) + i * 0.17) % 1, a = (i - 4) * 0.36; c.globalAlpha = Math.min(1, 2.4 - t * 2.4); circle(c, Math.sin(a) * 27 * t, T - Math.sin(t * 2.7) * (20 + fk * 10), 3.2 - t * 1.8); inked(c, t < 0.4 ? '#fff0a0' : '#ff7a2a', 0.9); } c.globalAlpha = 1;
  tkFlamme(c, 0, T + 4, 18 + fk * 14, time, ph, '#ff4a1a', '#ffae2e', '#fff6c0'); for (const s of [-1, 1]) { tkFlamme(c, s * 17, -9, 9 + fk * 5, time, ph + s, '#ff5a1a', '#ffb62e', '#fff2b0'); bzBody(c, () => tkPath(c, [[s * 8, 5], [s * 13.6, -9], [s * 20, -9], [s * 26, 4], [s * 18, 8]]), '#6a4650', s * 17, 0, 10, 1.7, { lo: -0.5 }); }
  bzBody(c, () => { c.beginPath(); c.moveTo(-20, 5); c.quadraticCurveTo(-13, -4, -10, T + 2); c.lineTo(-4, T + 5); c.lineTo(2, T + 2); c.lineTo(10, T + 3); c.quadraticCurveTo(13, -4, 20, 5); c.quadraticCurveTo(0, 14, -20, 5); c.closePath(); }, '#7a4c4a', 0, -8, 21, 2.1, { lo: -0.5 });
  for (const [x, l, w] of [[-7.6, 27, 2.8], [8, 23, 3], [0.4, 9, 3.6]]) { c.beginPath(); c.moveTo(x - w, T + 2); c.quadraticCurveTo(x * 1.1 - w, T + l * 0.6, x * 1.5 - w * 0.7, T + l); c.quadraticCurveTo(x * 1.5, T + l + 5, x * 1.5 + w * 0.7, T + l); c.quadraticCurveTo(x * 1.1 + w, T + l * 0.6, x + w, T + 2); c.closePath(); inked(c, tkLin(c, 0, T, 0, T + l, '#fff6b0', '#ffa02a', '#f0381a'), 1.2); }
  tkEl(c, 0, T + 2.4, 10, 3); inked(c, tkLin(c, -9, 0, 9, 0, '#ffd24a', '#fffbd8', '#ff8a2a'), 1.6); toonEyes(c, 1, 0, -8, 5.8, 4.4, angle, ph, time, 'angry');
  c.beginPath(); c.moveTo(-6.4, -1); c.quadraticCurveTo(0, -3, 6.4, -1); c.quadraticCurveTo(4, 4 + fk * 2, 0, 4 + fk * 2); c.quadraticCurveTo(-4, 4 + fk * 2, -6.4, -1); c.closePath(); inked(c, '#ffc23a', 1.4); for (const x of [-3.4, 0, 3.4]) fang(c, x, -1.8, 2.2, 2.8, 0.7);
  if (level >= 4) crown(c, 1, T + 1.6, 4.2); else c.strokeStyle = trim;
});

/* ---- Court-circuit : blob de goudron électrocuté par sa bobine ---- */
tete('courtcircuit', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, noir = '#3a3254', k = Math.floor(time * 15), w = (i) => Math.sin(time * 2.6 + i + ph) * 1;
  for (let i = 0; i < 5; i++) { const yy = -17 - i * 3, r = 7 - i * 0.7; tkEl(c, 0, yy, r, r * 0.36); inked(c, tkLin(c, -r, 0, r, 0, '#8a4420', '#ffc48a', '#e08a4a', '#7a3a1c'), 1.3); }
  glow(c, 0, -35, 24 + fk * 14, '#ffe04a', 0.8); tkBoule(c, 0, -35, 5.6, '#ffe46a', 1.7); for (let i = 0; i < 4; i++) { const a = k * 1.1 + i * 1.571; tkArc(c, 0, -35, Math.cos(a) * 17, -34 + Math.sin(a) * 13, i % 2 ? '#c08aff' : '#ffe04a', k + i * 3, 2.6, 1); }
  bzBody(c, () => { c.beginPath(); c.moveTo(-20, 5); c.bezierCurveTo(-23, -4 + w(0), -16, -8, -12, -12 + w(1)); c.bezierCurveTo(-8, -20 + w(2), 8, -20 + w(3), 12, -12 + w(4)); c.bezierCurveTo(16, -8, 23, -4 + w(5), 20, 5); c.quadraticCurveTo(14, 11, 8, 7.6); c.quadraticCurveTo(0, 13, -8, 7.6); c.quadraticCurveTo(-14, 11, -20, 5); c.closePath(); }, noir, 0, -4, 20, 2.1, { hi: 0.7, lo: -0.4, ao: '40' });
  c.fillStyle = 'rgba(200,190,255,0.8)'; tkEl(c, -9.4, -12, 2, 4.4, 0.75); c.fill(); c.fillStyle = 'rgba(255,224,74,0.35)'; tkEl(c, 11, -4, 1.8, 6, -0.3); c.fill();
  for (const s of [-1, 1]) { tkArc(c, s * 19, 2, s * 11, -10, '#ffe04a', k + s * 2, 2.4, 1); circle(c, s * 15, 1 + w(s), 2.6); inked(c, '#5c5280', 1); } toonEyes(c, 1, 0, -5.6, 5.8, 4.4, angle, ph, time, 'angry');
  c.strokeStyle = '#ffe04a'; c.lineWidth = 1.9; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-6, 2); c.lineTo(-3, 4.4); c.lineTo(0, 2); c.lineTo(3, 4.4); c.lineTo(6, 2); c.stroke();
  if (level >= 4) crown(c, 1, -39.4, 3.6); else c.strokeStyle = trim;
});

/* ---- Symphonie : cloche-arlequin chef d'orchestre ---- */
tete('symphonie', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -13, cs = ['#ff5a8a', '#ffb03a', '#ffe95a', '#5ae0a0', '#4ab4ff', '#b06aff'], sw = Math.sin(time * 3 + ph) * 0.06;
  c.strokeStyle = '#fff6d8'; c.lineWidth = 0.9; for (let i = 0; i < 4; i++) { c.beginPath(); for (let x = -28; x <= 28; x += 4) c[x > -28 ? 'lineTo' : 'moveTo'](x, y - 12 + i * 3 + Math.sin(x * 0.12 + time * 2) * 5); c.globalAlpha = 0.6; c.stroke(); c.globalAlpha = 1; }
  for (let i = 0; i < 6; i++) { const a = time * 0.9 + i * 1.047, x = Math.cos(a) * 25, yy = y - 8 + Math.sin(a) * 12; c.save(); c.translate(x, yy); c.rotate(Math.sin(time * 3 + i) * 0.25); glow(c, 0, 0, 8, cs[i], 0.7); c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(2, 0); c.lineTo(2, -9); if (i % 2) c.quadraticCurveTo(5, -8, 6, -4); c.stroke(); c.strokeStyle = cs[i]; c.lineWidth = 1.2; c.stroke(); tkEl(c, 0, 0.6, 2.8, 2.1, -0.3); inked(c, cs[i], 1.1); c.restore(); }
  c.save(); c.rotate(sw); bzBody(c, () => { c.beginPath(); c.moveTo(-18, 3); c.quadraticCurveTo(-13, -3, -12, y); c.bezierCurveTo(-10, y - 16, 10, y - 16, 12, y); c.quadraticCurveTo(13, -3, 18, 3); c.quadraticCurveTo(0, 10, -18, 3); c.closePath(); }, '#ffd0e4', 0, y + 2, 18, 2.1, { lo: -0.3 });
  c.save(); c.beginPath(); c.moveTo(-18, 3); c.quadraticCurveTo(-13, -3, -12, y); c.bezierCurveTo(-10, y - 16, 10, y - 16, 12, y); c.quadraticCurveTo(13, -3, 18, 3); c.quadraticCurveTo(0, 10, -18, 3); c.closePath(); c.clip(); c.globalAlpha = 0.8; cs.forEach((k, i) => { tkPath(c, [[0, y - 18], [-21 + i * 7, 9], [-14 + i * 7, 9]]); c.fillStyle = k; c.fill(); }); c.globalAlpha = 1; c.fillStyle = tkLin(c, -16, 0, 18, 0, 'rgba(255,255,255,0.5)', 'rgba(255,255,255,0)', 'rgba(60,10,90,0.4)'); c.fillRect(-20, -34, 40, 46); c.restore();
  c.beginPath(); c.moveTo(-15.4, -0.4); c.quadraticCurveTo(0, 5.4, 15.4, -0.4); c.strokeStyle = INK; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = level >= 4 ? trim : tkOr; c.lineWidth = 2.4; c.stroke();
  tkEl(c, 0, y, 9.6, 7.4); inked(c, '#fff2e4', 1.3); toonEyes(c, 1, 0, y - 1.6, 4.6, 3.6, angle, ph, time); tkEl(c, 0, y + 4.6, 2.3 + fk, 1.7 + fk * 1.6); inked(c, '#8a1a3a', 1); tkJoues(c, 7.4, y + 3); c.restore();
  c.save(); c.translate(17, y + 2); c.rotate(-0.5 + Math.sin(time * 5) * 0.4 - fk * 0.6); roundRect(c, -0.9, -17, 1.8, 18, 0.9); inked(c, '#fffbe8', 1.1); glow(c, 0, -17, 9, '#ffe07a', 0.9); star(c, 0, -17, 3.2); inked(c, '#ffe07a', 0.9); circle(c, 0, 0, 3); inked(c, '#ffffff', 1.3); c.restore();
  if (level >= 4) crown(c, 1, y - 11.6, 4.4); else tkGemme(c, 0, y - 14, 3, '#5ad8ff');
});

/* ---- Rôdeur : archer camouflé, plume et carquois ---- */
tete('rodeur', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -14, fl = Math.cos(angle) >= 0 ? 1 : -1;
  const arc = () => tkVise(c, 0, y + 6, angle, () => { const L = 17, b = 17, t = fk > 0 ? 0 : 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(L - 6, -b); c.bezierCurveTo(L + 6, -b * 0.8, L + 2, -4, L + 2, 0); c.bezierCurveTo(L + 2, 4, L + 6, b * 0.8, L - 6, b); c.strokeStyle = INK; c.lineWidth = 5.4; c.stroke(); c.strokeStyle = '#a86a34'; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#ffd98a'; c.lineWidth = 0.9; c.stroke(); tkBague(c, L + 2, 4, 6, trim); for (const s of [-1, 1]) { tkEl(c, L - 3, s * (b - 1), 3.4, 1.7, s * 0.7); inked(c, '#7ed04e', 0.9); } c.strokeStyle = '#ffffff'; c.lineWidth = 1; c.beginPath(); c.moveTo(L - 6, -b); c.lineTo(L - 7 - t, 0); c.lineTo(L - 6, b); c.stroke(); if (fk <= 0) { c.strokeStyle = INK; c.lineWidth = 2.8; c.beginPath(); c.moveTo(L - 14, 0); c.lineTo(L + 12, 0); c.stroke(); c.strokeStyle = '#ffe6b0'; c.lineWidth = 1.3; c.stroke(); glow(c, L + 14, 0, 9, '#8cff5a', 0.9); tkPath(c, [[L + 18, 0], [L + 11, -3.4], [L + 11, 3.4]]); inked(c, '#d8ff9a', 1.1); } });
  if (tkHaut(p)) arc();
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { c.save(); c.translate(s * 10, 1); c.rotate(s * (0.5 + i * 0.5)); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-5, -5, -4, -13, 0, -17); c.bezierCurveTo(4, -13, 5, -5, 0, 0); c.closePath(); inked(c, tkLin(c, -4, 0, 4, 0, '#a0e060', '#3f8a3a'), 1.3); c.restore(); }
  bzBody(c, () => { c.beginPath(); c.moveTo(-14, 4); c.quadraticCurveTo(-17, y + 5, 0, y + 4); c.quadraticCurveTo(17, y + 5, 14, 4); c.quadraticCurveTo(0, 9, -14, 4); c.closePath(); }, '#3f7a3a', 0, -2, 14, 1.9);
  bzBody(c, () => { c.beginPath(); c.moveTo(0, y - 21); c.bezierCurveTo(13, y - 14, 17, y - 2, 13, y + 8); c.quadraticCurveTo(0, y + 13, -13, y + 8); c.bezierCurveTo(-17, y - 2, -13, y - 14, 0, y - 21); c.closePath(); }, '#4c9a40', 0, y - 3, 17, 2, { lo: -0.45 }); c.fillStyle = 'rgba(20,70,30,0.45)'; for (const [x, z, r] of [[-9, -6, 3], [8, -9, 2.6], [11, 2, 2.6], [-10, 5, 2.4]]) { tkEl(c, x, y + z, r, r * 0.7, x); c.fill(); }
  bzBody(c, () => { c.beginPath(); c.moveTo(0, y - 12); c.bezierCurveTo(11, y - 9, 11, y + 3, 7, y + 6); c.quadraticCurveTo(0, y + 9, -7, y + 6); c.bezierCurveTo(-11, y + 3, -11, y - 9, 0, y - 12); c.closePath(); }, '#2a2238', 0, y - 1, 10, 1.4); toonEyes(c, 1, 0, y - 2.6, 4.6, 3.8, angle, ph, time, 'angry'); c.beginPath(); c.moveTo(-9.4, y + 1.6); c.quadraticCurveTo(0, y + 4.6, 9.4, y + 1.6); c.lineTo(6.6, y + 7); c.quadraticCurveTo(0, y + 9.4, -6.6, y + 7); c.closePath(); inked(c, '#8ac850', 1.2);
  c.save(); c.translate(-7 * fl, y - 12); c.rotate(-fl * (0.5 + Math.sin(time * 2.4 + ph) * 0.07)); c.beginPath(); c.moveTo(-1, 0); c.bezierCurveTo(-5, -7, -2, -15, 2, -19); c.bezierCurveTo(5, -12, 4, -5, 1, 0); c.closePath(); inked(c, tkLin(c, 0, -18, 0, 0, '#ffe08a', '#ff7a2a', '#b83a1a'), 1.4); c.restore();
  if (level >= 4) crown(c, 1, y - 16, 4);
  if (!tkHaut(p)) arc();
});

/* ---- Aurore : prisme polaire voilé d'aurores boréales ---- */
tete('aurore', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -15, cs = ['#5affc0', '#5ad8ff', '#a07aff', '#ff8ae0'];
  c.save(); c.globalCompositeOperation = 'lighter'; const g0 = c.globalAlpha; cs.forEach((k, i) => { c.fillStyle = tkLin(c, 0, y - 36 + i * 3, 0, y - 13 + i * 3, k + '00', k + 'a0', k + '00'); for (let x = -30; x < 30; x += 1.5) { const f = Math.sin(x * 0.13 + time * 1.7 + i * 0.9) * 4.6; c.globalAlpha = g0 * Math.pow(Math.cos(x / 30 * 1.5), 1.2) * (0.75 + 0.25 * Math.sin(x * 0.8 + time * 3 + i)); c.fillRect(x, y - 36 + i * 3 + f, 1.7, 23); } }); c.restore();
  for (const s of [-1, 1]) { tkAiguille(c, s * 14, 3, 3.8, 16, s * 0.5, '#8ae8ff'); tkAiguille(c, s * 19, 4, 2.8, 10, s * 0.9, '#c8a8ff'); }
  glow(c, 0, y, 32 + fk * 12, '#8affe0', 0.55); const A = [0, y - 21], B = [15.5, y + 12], D = [-15.5, y + 12], M = [-3, y + 7]; tkPath(c, [A, B, [0, y + 18], D]); inked(c, '#d8fbff', 2.2);
  const F = (q, g) => { tkPath(c, q); c.fillStyle = g; c.fill(); }; F([A, D, M], tkLin(c, D[0], D[1], 0, A[1], '#9ae8ff', '#ffffff')); F([A, M, B], tkLin(c, -2, A[1], 14, B[1], '#d8fff0', '#8ae0ff', '#b89aff', '#ff9ae0')); F([D, M, [0, y + 18]], '#7ab8f0'); F([M, B, [0, y + 18]], '#8a7ae0');
  c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, A[1] + 2); c.lineTo(M[0], M[1]); c.lineTo(B[0] - 1, B[1]); c.moveTo(M[0], M[1]); c.lineTo(D[0] + 1, D[1]); c.moveTo(M[0], M[1]); c.lineTo(0, y + 17); c.stroke(); tkPath(c, [A, B, [0, y + 18], D]); c.lineWidth = 2; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  toonEyes(c, 1, 0, y + 1, 4.7, 3.8, angle, ph, time); c.strokeStyle = INK; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.arc(0, y + 5.4, 2.5, 0.3, 2.84); c.stroke(); tkJoues(c, 9, y + 6);
  tkVise(c, 0, y + 3, angle, () => { if (fk > 0) cs.forEach((k, i) => { c.save(); c.globalCompositeOperation = 'lighter'; c.rotate((i - 1.5) * 0.1); c.fillStyle = tkLin(c, 10, 0, 34, 0, k, k + '00'); c.fillRect(10, -1.6, 24, 3.2); c.restore(); }); });
  for (let i = 0; i < 4; i++) { const a = time * 1.2 + i * 1.571; flare(c, Math.cos(a) * 23, y + Math.sin(a) * 10, 4.6, cs[i], a, 4); }
  if (level >= 4) crown(c, 1, y - 17, 4); else tkGemme(c, 0, y - 21, 2.6, trim);
}, { vole: true });

/* ---- Tocsin : cloche de guerre en bronze, battant-canon ---- */
tete('tocsin', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -14, sw = Math.sin(time * 3 + ph) * 0.05 + fk * Math.sin(time * 45) * 0.1;
  if (tkHaut(p)) tkCanon(c, p, y + 6, 24, 12, '#6a4a3a', '#ff9a2a');
  for (const s of [-1, 1]) { tkPath(c, [[s * 13, 5], [s * 17, -26], [s * 21, -26], [s * 23, 5]]); inked(c, tkLin(c, s * 13, 0, s * 23, 0, '#b87a4a', '#5e341e'), 1.7); tkRivet(c, s * 19, -20); tkRivet(c, s * 19.6, -4); } roundRect(c, -24, -34, 48, 7.4, 2.4); inked(c, tkLin(c, 0, -34, 0, -26, '#d09060', '#6a3c22'), 1.8); for (const s of [-1, 1]) { tkPath(c, [[s * 23, -34], [s * 29, -38], [s * 25, -28]]); inked(c, tkOr, 1.2); }
  c.save(); c.translate(0, -28); c.rotate(sw); c.translate(0, 28); bzBody(c, () => { c.beginPath(); c.moveTo(-18, 3); c.quadraticCurveTo(-13, -2, -12.4, y + 2); c.bezierCurveTo(-11, y - 14, 11, y - 14, 12.4, y + 2); c.quadraticCurveTo(13, -2, 18, 3); c.quadraticCurveTo(0, 10, -18, 3); c.closePath(); }, '#d8803a', 0, y + 2, 18, 2.1, { hi: 0.65, lo: -0.5 });
  c.fillStyle = 'rgba(255,250,220,0.75)'; tkEl(c, -8.6, y - 1, 1.7, 6, 0.2); c.fill(); for (const q of [-1, 4]) { c.beginPath(); c.moveTo(-15 - (q < 0 ? -1 : 2), q - 0.6); c.quadraticCurveTo(0, q + 6, 15 + (q < 0 ? -1 : 2), q - 0.6); c.strokeStyle = INK; c.lineWidth = 3.8; c.stroke(); c.strokeStyle = q < 0 ? '#ffd98a' : level >= 4 ? trim : tkOr; c.lineWidth = 2; c.stroke(); } c.strokeStyle = 'rgba(70,24,10,0.8)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(7, y - 9); c.lineTo(5, y - 5); c.lineTo(8, y - 3); c.lineTo(6.6, y + 1); c.stroke();
  toonEyes(c, 1, 0, y - 1, 5, 4, angle, ph, time, 'angry'); tkEl(c, 0, y + 6.6, 3.4 + fk, 2.4 + fk * 2.4); inked(c, '#4a1420', 1.3); c.restore();
  for (let i = 0; i < 2; i++) { const t = (time * 0.8 + i * 0.5) % 1; c.globalAlpha = (1 - t) * (0.5 + fk * 0.5); c.strokeStyle = '#ffc46a'; c.lineWidth = 2; for (const s of [0, Math.PI]) { c.beginPath(); c.arc(0, -12, 21 + t * 12, s - 0.5, s + 0.5); c.stroke(); } } c.globalAlpha = 1;
  if (level >= 4) crown(c, 1, -33.6, 4.6); else tkFlamme(c, 0, -33, 9, time, ph, '#ff5a1a', '#ffb62e', '#fff2b0');
  if (!tkHaut(p)) tkCanon(c, p, y + 8, 24, 12, '#6a4a3a', '#ff9a2a');
});

/* ---- Mancenillier : arbre vénéneux, fruits luisants ---- */
tete('mancenillier', (c, p) => {
  const { level, angle, time, fk, ph, trim } = p, y = -22, sw = Math.sin(time * 1.6 + ph) * 0.03;
  glow(c, 0, y, 36 + fk * 12, '#8cff4a', 0.5); c.lineCap = 'round';
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { for (const [w, k] of [[6, INK], [3.6, '#7a5636'], [1, '#c89a64']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(s * 4, 0); c.quadraticCurveTo(s * (12 + i * 5), 0 + i * 3, s * (17 + i * 5), 5 - i * 5 + Math.sin(time * 2 + i) * 1); c.stroke(); } }
  bzBody(c, () => { c.beginPath(); c.moveTo(-10, 5); c.quadraticCurveTo(-5, -4, -7, y + 8); c.lineTo(7, y + 8); c.quadraticCurveTo(5, -4, 10, 5); c.quadraticCurveTo(0, 9, -10, 5); c.closePath(); }, '#8a6240', 0, -6, 11, 1.9); c.strokeStyle = 'rgba(50,26,14,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-2, 5); c.quadraticCurveTo(0, -4, -3, y + 12); c.moveTo(4, 4); c.quadraticCurveTo(3, -4, 4, y + 12); c.stroke();
  c.save(); c.translate(0, y); c.rotate(sw); const lob = [[-15, 3, 8], [15, 3, 8], [-9, -7, 9.4], [9, -7, 9.4], [0, -11, 9], [0, 2, 12], [-8, 7, 7], [8, 7, 7]]; c.fillStyle = INK; for (const q of lob) { bzFuzz(c, q[0], q[1], q[2] + 1.4, q[2] + 1.4, 9, 0.16, q[0]); c.fill(); } for (const q of lob) { bzFuzz(c, q[0], q[1], q[2], q[2], 9, 0.14, q[0]); c.fillStyle = volume(c, q[0], q[1], q[2], '#4c9e48', 0.6, -0.4); c.fill(); }
  c.fillStyle = 'rgba(200,255,140,0.75)'; for (const [x, z] of [[-13, -9], [-6, -15], [4, -15], [-18, 1], [10, -11], [16, 0]]) { tkEl(c, x, z, 2.4, 1.1, -0.5); c.fill(); }
  toonEyes(c, 1, 0, -0.6, 5.6, 4.2, angle, ph, time, 'angry'); c.beginPath(); c.moveTo(-6, 6); c.quadraticCurveTo(0, 8.4, 6, 6); c.quadraticCurveTo(3, 12 + fk * 3, 0, 12 + fk * 3); c.quadraticCurveTo(-3, 12 + fk * 3, -6, 6); c.closePath(); inked(c, '#1c2a14', 1.3); fang(c, -3, 6.8, 2, 2.8, 0.7); fang(c, 3, 6.8, 2, 2.8, 0.7);
  for (const [x, z, k] of [[-17, 9, 0], [17, 9, 1], [-13, -13, 2], [14, -13, 3], [-22, -1, 4], [22, -2, 5]]) { const q = 0.7 + 0.3 * Math.sin(time * 3 + k), dy = Math.sin(time * 2.4 + k) * 1; glow(c, x, z + dy, 10, '#d8ff4a', q); tkBoule(c, x, z + dy, 3.8, '#c8f04a', 1.4); c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, z + dy - 3.6); c.lineTo(x + 1, z + dy - 6); c.stroke(); }
  if (level >= 4) crown(c, 1, -18.6, 4.6); else c.strokeStyle = trim; c.restore();
  if (fk > 0) tkVise(c, 0, y + 4, angle, () => tkFeu(c, 16, 10, fk, '#a6ff4a', time));
});
