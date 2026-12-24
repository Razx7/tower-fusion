'use strict';

/* =====================================================================
   BESTIAIRE 2 : créatures des mondes Jungle, Plage, Cirque, Marécage, Savane
   (10 ennemis, 5 boss) + les ennemis de base Bicéphale, Guêpe, Golem de cristal,
   Vautour et Sanglier. Dessinées en unités de rayon : bete() pose l'échelle, donc
   1 = rayon de l'ennemi. Tournées vers la droite puis retournées (o.face).
   ===================================================================== */
// --- Petits outils partagés avec bestiary3.js ---
const bz2Bob = (p, k) => (p.frozen ? 0 : Math.abs(Math.sin(p.walk * 9 + p.ph)) * p.r * (k || 0.16));
// Cercle encré avec relief
function bz2Ball(c, x, y, rr, col, lw) { c.beginPath(); c.arc(x, y, rr, 0, TAU); inked(c, volume(c, x, y, rr, col), lw); }
// Aile battante (angle autour de l'épaule)
function bz2Wing(c, x, y, len, wid, ang, col, lw) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -wid, len, -wid * 0.2); c.quadraticCurveTo(len * 0.7, wid * 0.5, 0, wid * 0.3); c.closePath();
  inked(c, col, lw);
  c.restore();
}
// Œil rond de dessin animé, regard vers l'avant
function bz2Eye(c, p, x, y, s, iris, fx) { bzEye(c, p, x, y, s, { fx: fx || p.f, iris: iris || '#2a1d3f', lidCol: p.k(p.col) }); }

// Déclare une créature. o : { bob (rebond de marche), libre (ne se retourne pas) }
function bete(name, fn, o) {
  o = o || {};
  ENEMY_ART[name] = (c, p) => {
    const q = Object.assign({}, p, { r: 1, lw: p.lw / p.r * 0.92, u: 0.05 }), T = bzT(p), col = p.k(p.col);
    c.save(); c.scale(p.r, p.r);
    const st = p.frozen ? 0 : Math.sin(p.walk * 9 + p.ph);
    c.translate(0, -Math.abs(st) * (o.bob === undefined ? 0.1 : o.bob));
    if (!o.libre) c.scale(p.f, 1); else q.f = 1;
    fn(c, q, col, T, st);
    c.restore();
  };
}
// Membre courbe : contour, chair, reflet
function btMembre(c, x0, y0, cx, cy, x1, y1, w, col, lw) {
  c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1);
  c.strokeStyle = INK; c.lineWidth = w + lw * 2; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
  if (!bzLite()) { c.save(); c.translate(-w * 0.12, -w * 0.2); c.strokeStyle = shade(col, 0.45); c.lineWidth = w * 0.22; c.globalAlpha *= 0.8; c.stroke(); c.restore(); }
}
const btForme = (c, d, col, x, y, r, lw, o) => bzBody(c, () => { c.beginPath(); d(); c.closePath(); }, col, x, y, r, lw, o);
const btEl = (c, x, y, rx, ry, rot) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); };
const btOeil = (c, p, x, y, s, iris, o) => bzEye(c, p, x, y, s, Object.assign({ fx: p.f, iris: iris || '#3a2468', lidCol: p.k(p.col) }, o));
// Pas : décalage horizontal et levée d'une patte (phase)
const btPas = (p, ph, a) => (p.frozen ? [0, 0] : [Math.sin(p.walk * 9 + ph) * a, Math.max(0, Math.cos(p.walk * 9 + ph)) * a * 0.8]);
// Patte d'animal : cuisse + pied griffu
function btPatte(c, p, x, y, h, w, ph, col, griffe) {
  const [dx, up] = btPas(p, ph, h * 0.38); btMembre(c, x, y, x + dx * 0.2 - w * 0.2, y + h * 0.5, x + dx, y + h - up, w, col, p.lw);
  btEl(c, x + dx + w * 0.22, y + h - up + w * 0.12, w * 0.72, w * 0.42); inked(c, shade(col, 0.1), p.lw * 0.9);
  if (griffe) for (let i = 0; i < 3; i++) { btEl(c, x + dx + w * (0.35 + i * 0.27), y + h - up + w * 0.28, w * 0.12, w * 0.15); c.fillStyle = griffe; c.fill(); }
}

/* ---- Singe voltigeur : queue en crosse, banane, houppette ---- */
bete('singe', (c, p, col, T, st) => {
  const lw = p.lw, dk = shade(col, -0.28), tan = p.k('#f6cf9e'), sw = Math.sin(T * 6 + p.ph) * 0.12;
  c.beginPath(); c.moveTo(-0.45, 0.35); c.bezierCurveTo(-1.5, 0.65, -1.75, -0.55 + sw, -1.2, -0.85 + sw); c.bezierCurveTo(-0.85, -1.0 + sw, -0.75, -0.55 + sw, -1.05, -0.5 + sw); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 0.32; c.stroke(); c.strokeStyle = col; c.lineWidth = 0.18; c.stroke();
  btPatte(c, p, -0.35, 0.45, 0.42, 0.24, 0, dk); btMembre(c, -0.2, 0.1, -0.6, 0.35 - st * 0.1, -0.55 - st * 0.25, 0.7, 0.2, dk, lw);
  btForme(c, () => { c.moveTo(-0.6, 0.35); c.bezierCurveTo(-0.65, -0.25, 0.4, -0.3, 0.45, 0.3); c.bezierCurveTo(0.45, 0.8, -0.5, 0.85, -0.6, 0.35); }, col, -0.05, 0.25, 0.62, lw);
  btEl(c, 0.1, 0.4, 0.28, 0.3); c.fillStyle = tan; c.fill(); btPatte(c, p, 0.12, 0.5, 0.38, 0.25, 3.1, col);
  for (const x of [-0.36, 0.98]) { btEl(c, x, -0.5, 0.26, 0.28); inked(c, col, lw); btEl(c, x, -0.49, 0.14, 0.17); c.fillStyle = p.k('#e89a78'); c.fill(); }
  for (const [x, a] of [[0.18, -0.5], [0.32, -0.1], [0.46, 0.3]]) { c.save(); c.translate(x, -0.95); c.rotate(a); btEl(c, 0, -0.1, 0.08, 0.2); inked(c, col, lw * 0.8); c.restore(); }
  btForme(c, () => c.arc(0.32, -0.45, 0.62, 0, TAU), col, 0.32, -0.45, 0.62, lw * 1.1);
  btForme(c, () => { c.moveTo(0.36, -0.72); c.bezierCurveTo(0.1, -1.0, -0.2, -0.55, 0.02, -0.35); c.bezierCurveTo(-0.15, 0.1, 0.95, 0.15, 0.82, -0.3); c.bezierCurveTo(1.05, -0.55, 0.7, -1.0, 0.36, -0.72); }, tan, 0.4, -0.35, 0.5, lw * 0.6);
  btOeil(c, p, 0.2, -0.5, 0.17, '#7a4218'); btOeil(c, p, 0.6, -0.5, 0.18, '#7a4218'); c.fillStyle = INK; btEl(c, 0.41, -0.27, 0.035, 0.025); c.fill(); btEl(c, 0.52, -0.27, 0.035, 0.025); c.fill(); bzMouth(c, p, 0.45, -0.14, 0.19, 'smile'); bzBlush(c, 0.02, -0.25, 0.14); bzBlush(c, 0.82, -0.25, 0.12);
  btMembre(c, 0.2, 0.12, 0.65, 0.35, 0.85 + st * 0.12, 0.1, 0.2, col, lw);
  c.save(); c.translate(0.9 + st * 0.12, 0.02); c.rotate(-0.5 + st * 0.2); btForme(c, () => { c.moveTo(-0.08, 0.18); c.quadraticCurveTo(0.4, 0.2, 0.42, -0.42); c.quadraticCurveTo(0.2, -0.12, -0.1, 0.02); }, p.k('#ffdc3a'), 0.15, 0, 0.35, lw * 0.9); c.fillStyle = '#6a4418'; btEl(c, 0.42, -0.4, 0.05, 0.05); c.fill(); c.restore();
  btEl(c, 0.86 + st * 0.12, 0.1, 0.13, 0.13); inked(c, tan, lw * 0.9);
}, { bob: 0.2 });

/* ---- Perroquet pirate : bandana, cache-œil, plumes tropicales ---- */
bete('perroquet', (c, p, col, T) => {
  const lw = p.lw, fl = p.frozen ? 0.2 : Math.sin(T * 13 + p.ph);
  const aile = (dos) => { c.save(); c.translate(dos ? 0.05 : -0.05, -0.12); c.rotate(-0.55 + fl * 0.75 + (dos ? -0.3 : 0)); for (let i = 4; i >= 0; i--) { c.save(); c.rotate(-i * 0.2); btEl(c, -0.62, -0.02, 0.62, 0.17); inked(c, p.k(['#ffd23f', '#4fd06a', '#2fb4f0', '#2f7ae8', '#2450c0'][i]), lw * 0.8); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = lw * 0.4; c.beginPath(); c.moveTo(-0.15, -0.02); c.lineTo(-1.1, -0.02); c.stroke(); c.restore(); } btEl(c, -0.18, 0, 0.3, 0.2, -0.3); inked(c, col, lw); c.restore(); };
  aile(true);
  for (let i = 0; i < 4; i++) { c.save(); c.translate(-0.45, 0.35); c.rotate(0.55 - i * 0.2 + Math.sin(T * 4 + i) * 0.06); btForme(c, () => { c.moveTo(0.1, -0.1); c.quadraticCurveTo(-0.6, -0.22, -1.1 + i * 0.1, 0); c.quadraticCurveTo(-0.6, 0.2, 0.1, 0.1); }, p.k(['#2f7ae8', '#4fd06a', '#ffd23f', '#ff5a3a'][i]), -0.4, 0, 0.5, lw * 0.8); c.restore(); }
  for (const x of [0.0, 0.25]) { btMembre(c, x, 0.55, x, 0.7, x + 0.05, 0.8, 0.08, '#ffb84a', lw * 0.8); }
  btForme(c, () => { c.moveTo(0.35, -0.75); c.bezierCurveTo(0.95, -0.3, 0.6, 0.7, -0.1, 0.65); c.bezierCurveTo(-0.75, 0.55, -0.6, -0.3, -0.05, -0.55); }, col, 0.05, 0.05, 0.8, lw * 1.1);
  btForme(c, () => { c.moveTo(0.35, -0.1); c.bezierCurveTo(0.65, 0.1, 0.4, 0.6, 0.05, 0.55); c.bezierCurveTo(-0.15, 0.4, 0.05, 0, 0.35, -0.1); }, p.k('#ffd23f'), 0.25, 0.25, 0.35, lw * 0.5);
  c.strokeStyle = p.k('#f08a2a'); c.lineWidth = lw * 0.6; for (const [x, y] of [[0.2, 0.1], [0.4, 0.1], [0.12, 0.28], [0.32, 0.28], [0.2, 0.44]]) { c.beginPath(); c.arc(x, y, 0.09, 0.2, 2.9); c.stroke(); }
  btForme(c, () => c.arc(0.4, -0.6, 0.5, 0, TAU), col, 0.4, -0.6, 0.5, lw * 1.1); btEl(c, 0.56, -0.52, 0.27, 0.28); c.fillStyle = p.k('#fff4e4'); c.fill();
  btForme(c, () => { c.moveTo(0.7, -0.72); c.bezierCurveTo(1.25, -0.8, 1.3, -0.35, 1.05, -0.12); c.quadraticCurveTo(1.02, -0.4, 0.72, -0.42); }, p.k('#ffc23a'), 0.95, -0.55, 0.32, lw); btForme(c, () => { c.moveTo(0.72, -0.4); c.lineTo(0.98, -0.36); c.quadraticCurveTo(0.92, -0.12, 0.7, -0.24); }, p.k('#c47a1a'), 0.8, -0.3, 0.2, lw * 0.8);
  btOeil(c, p, 0.56, -0.58, 0.17, '#1a4a8a'); btEl(c, 0.2, -0.56, 0.14, 0.15); inked(c, '#1c1430', lw * 0.7); c.strokeStyle = '#1c1430'; c.lineWidth = lw * 0.9; c.beginPath(); c.moveTo(-0.08, -0.72); c.lineTo(0.62, -0.86); c.stroke();
  btForme(c, () => { c.moveTo(-0.1, -0.68); c.bezierCurveTo(-0.05, -1.25, 0.75, -1.3, 0.88, -0.78); c.quadraticCurveTo(0.4, -0.98, -0.1, -0.68); }, p.k('#2c2448'), 0.35, -0.95, 0.5, lw); c.fillStyle = '#fff'; for (const [x, y] of [[0.1, -0.92], [0.36, -1.04], [0.62, -0.98]]) { circle(c, x, y, 0.045); c.fill(); } c.save(); c.translate(-0.08, -0.72); c.rotate(Math.sin(T * 7) * 0.2); for (const a of [0.2, -0.35]) { c.save(); c.rotate(a); btForme(c, () => { c.moveTo(0, -0.05); c.lineTo(-0.42, -0.1); c.lineTo(-0.36, 0.1); c.lineTo(0, 0.06); }, p.k('#2c2448'), -0.2, 0, 0.25, lw * 0.8); c.restore(); } c.restore();
  aile(false);
}, { bob: 0 });

/* ---- Crabe cuirassé : carapace à pointes, pinces massives, bernacles ---- */
bete('crabe', (c, p, col, T, st) => {
  const lw = p.lw, dk = shade(col, -0.25);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = p.frozen ? 0 : Math.sin(p.walk * 11 + i * 2 + (s > 0 ? 1.5 : 0)) * 0.12; btMembre(c, s * (0.5 + i * 0.08), 0.25, s * (1.0 + i * 0.1), 0.0 + i * 0.14, s * (1.05 + i * 0.05 + a), 0.8 - i * 0.06 - Math.max(0, a), 0.14, dk, lw); }
  for (const s of [-1, 1]) {
    const o = 0.2 + 0.18 * Math.max(0, Math.sin(T * 4 + s)); btMembre(c, s * 0.7, 0.0, s * 1.15, 0.0, s * 1.1, -0.42 + st * s * 0.05, 0.24, col, lw);
    c.save(); c.translate(s * 1.12, -0.62 + st * s * 0.05); c.scale(s, 1); c.rotate(-0.25);
    btForme(c, () => { c.moveTo(-0.24, 0.22); c.bezierCurveTo(-0.5, -0.2, -0.25, -0.65, 0.12, -0.7); c.quadraticCurveTo(-0.05, -0.4, 0.05, -0.12); c.quadraticCurveTo(0.2, 0.2, -0.24, 0.22); }, col, -0.1, -0.2, 0.42, lw); c.save(); c.translate(0.02, 0.08); c.rotate(o); btForme(c, () => { c.moveTo(-0.05, 0.12); c.quadraticCurveTo(0.42, 0.0, 0.32, -0.6); c.quadraticCurveTo(0.12, -0.35, -0.02, -0.14); }, shade(col, 0.1), 0.15, -0.15, 0.32, lw); c.restore(); c.restore();
  }
  btForme(c, () => { c.moveTo(-0.95, 0.12); c.lineTo(-1.02, -0.18); c.lineTo(-0.78, -0.2); c.lineTo(-0.72, -0.52); c.lineTo(-0.45, -0.42); c.bezierCurveTo(-0.2, -0.6, 0.2, -0.6, 0.45, -0.42); c.lineTo(0.72, -0.52); c.lineTo(0.78, -0.2); c.lineTo(1.02, -0.18); c.lineTo(0.95, 0.12); c.bezierCurveTo(0.8, 0.72, -0.8, 0.72, -0.95, 0.12); }, col, 0, 0, 1, lw * 1.2);
  btForme(c, () => { c.moveTo(-0.72, 0.22); c.quadraticCurveTo(0, 0.42, 0.72, 0.22); c.quadraticCurveTo(0.5, 0.62, 0, 0.62); c.quadraticCurveTo(-0.5, 0.62, -0.72, 0.22); }, p.k('#ffd9a8'), 0, 0.4, 0.7, lw * 0.6);
  c.fillStyle = shade(col, -0.22); for (const [x, y, s] of [[-0.6, -0.1, 0.1], [0.62, -0.08, 0.11], [-0.35, -0.33, 0.07], [0.32, -0.36, 0.08]]) { circle(c, x, y, s); c.fill(); }
  for (const [x, y, s] of [[-0.72, 0.08, 0.1], [0.5, -0.24, 0.09]]) { circle(c, x, y, s); inked(c, '#e8f0f4', lw * 0.7); circle(c, x, y, s * 0.4); c.fillStyle = '#5a6a80'; c.fill(); }
  for (const s of [-1, 1]) { btMembre(c, s * 0.22, -0.42, s * 0.24, -0.6, s * 0.26, -0.68, 0.1, dk, lw * 0.9); btOeil(c, p, s * 0.27, -0.82, 0.21, '#c42a3a', { fx: 1, tilt: s * 0.35 }); }
  bzMouth(c, p, 0, 0.08, 0.24, 'teeth'); bzBlush(c, -0.45, 0.1, 0.16); bzBlush(c, 0.45, 0.1, 0.16);
}, { libre: true });

/* ---- Mouette pillarde : calot, frite dans le bec ---- */
bete('mouette', (c, p, col, T) => {
  const lw = p.lw, fl = p.frozen ? 0.2 : Math.sin(T * 10 + p.ph), g = p.k('#a8b4c8');
  const aile = (d) => { c.save(); c.translate(-0.05, -0.15); c.rotate(-0.2 + fl * 0.6 + (d ? -0.35 : 0)); btForme(c, () => { c.moveTo(0.28, 0.08); c.bezierCurveTo(0.05, -0.5, -0.5, -0.95, -1.3, -1.02); c.quadraticCurveTo(-1.1, -0.82, -1.15, -0.72); c.quadraticCurveTo(-0.9, -0.62, -0.92, -0.48); c.quadraticCurveTo(-0.7, -0.4, -0.7, -0.24); c.quadraticCurveTo(-0.4, 0.15, 0.28, 0.08); }, d ? shade(g, -0.22) : g, -0.4, -0.4, 0.8, lw); c.beginPath(); c.moveTo(-1.3, -1.02); c.quadraticCurveTo(-1.1, -0.82, -1.15, -0.72); c.quadraticCurveTo(-0.98, -0.66, -0.94, -0.56); c.quadraticCurveTo(-0.82, -0.78, -0.86, -0.87); c.closePath(); inked(c, '#2a2a40', lw * 0.7); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(0.0, -0.12); c.quadraticCurveTo(-0.4, -0.55, -0.85, -0.7); c.stroke(); c.restore(); };
  aile(true); btForme(c, () => { c.moveTo(-0.55, 0.05); c.lineTo(-1.15, -0.02); c.lineTo(-1.02, 0.15); c.lineTo(-1.12, 0.32); c.lineTo(-0.5, 0.35); }, p.k('#e4eaf4'), -0.8, 0.15, 0.4, lw);
  for (const x of [-0.05, 0.18]) { c.lineCap = 'round'; btMembre(c, x, 0.5, x - 0.08, 0.62, x - 0.16, 0.74, 0.07, '#ff9a3a', lw * 0.8); }
  btForme(c, () => { c.moveTo(0.6, -0.4); c.bezierCurveTo(0.85, 0.35, 0.2, 0.62, -0.25, 0.52); c.bezierCurveTo(-0.9, 0.4, -0.75, -0.1, -0.2, -0.18); c.quadraticCurveTo(0.1, -0.25, 0.2, -0.5); }, p.k('#fbfdff'), 0, 0.15, 0.75, lw * 1.1, { ao: '50' });
  btForme(c, () => c.arc(0.45, -0.5, 0.44, 0, TAU), p.k('#ffffff'), 0.45, -0.5, 0.44, lw * 1.1, { ao: '40' });
  btForme(c, () => { c.moveTo(0.78, -0.62); c.quadraticCurveTo(1.25, -0.66, 1.42, -0.3); c.quadraticCurveTo(1.3, -0.34, 1.22, -0.26); c.quadraticCurveTo(1.0, -0.42, 0.8, -0.4); }, p.k('#ffb52e'), 1.05, -0.5, 0.35, lw); btForme(c, () => { c.moveTo(0.8, -0.4); c.quadraticCurveTo(1.0, -0.4, 1.14, -0.26); c.quadraticCurveTo(0.95, -0.16, 0.78, -0.26); }, p.k('#e87a1a'), 0.95, -0.3, 0.2, lw * 0.8); circle(c, 1.26, -0.42, 0.05); c.fillStyle = '#e8303a'; c.fill();
  c.save(); c.translate(1.08, -0.3); c.rotate(0.9); roundRect(c, -0.05, -0.3, 0.1, 0.62, 0.03); inked(c, '#ffe07a', lw * 0.7); c.restore();
  btOeil(c, p, 0.6, -0.58, 0.16, '#d8901a', { lidCol: '#dfe6f0', tilt: 0.45 }); bzBlush(c, 0.4, -0.36, 0.13);
  c.save(); c.translate(0.36, -0.9); c.rotate(-0.2); btForme(c, () => { c.moveTo(-0.32, 0.06); c.quadraticCurveTo(-0.3, -0.28, 0, -0.28); c.quadraticCurveTo(0.3, -0.28, 0.32, 0.06); }, p.k('#ffffff'), 0, -0.1, 0.3, lw * 0.9); roundRect(c, -0.36, -0.02, 0.72, 0.13, 0.05); inked(c, p.k('#2f6ae0'), lw * 0.8); circle(c, 0, -0.3, 0.08); inked(c, p.k('#e8303a'), lw * 0.7); c.restore();
  aile(false);
}, { bob: 0 });

/* ---- Clown farceur : perruque, fraise plissée, ballon à ressort ---- */
bete('clown', (c, p, col, T, st) => {
  const lw = p.lw;
  for (const s of [-1, 1]) { const [dx, up] = btPas(p, s > 0 ? 3.1 : 0, 0.18); btMembre(c, s * 0.28, 0.5, s * 0.28, 0.7, s * 0.3 + dx, 0.78 - up, 0.22, p.k(s > 0 ? '#ffd23f' : '#3fb4ff'), lw); btForme(c, () => { c.moveTo(s * 0.3 - 0.2 + dx, 0.92 - up); c.quadraticCurveTo(s * 0.3 - 0.2 + dx, 0.68 - up, s * 0.3 + 0.1 + dx, 0.7 - up); c.quadraticCurveTo(s * 0.3 + 0.5 + dx, 0.7 - up, s * 0.3 + 0.48 + dx, 0.92 - up); }, p.k('#e8303a'), s * 0.3 + dx, 0.8 - up, 0.35, lw); }
  btMembre(c, -0.5, 0.1, -0.95, 0.15, -0.95, -0.25 + st * 0.1, 0.24, p.k('#3fb4ff'), lw); circle(c, -0.95, -0.3 + st * 0.1, 0.16); inked(c, '#ffffff', lw);
  btForme(c, () => { c.moveTo(-0.35, -0.2); c.bezierCurveTo(-0.95, 0.1, -0.75, 0.78, 0, 0.78); c.bezierCurveTo(0.75, 0.78, 0.95, 0.1, 0.35, -0.2); }, col, 0, 0.25, 0.8, lw * 1.1);
  c.save(); c.beginPath(); c.moveTo(-0.35, -0.2); c.bezierCurveTo(-0.95, 0.1, -0.75, 0.78, 0, 0.78); c.lineTo(0, -0.2); c.closePath(); c.clip(); c.fillStyle = p.k('#8a4ae8'); c.globalAlpha *= 0.85; c.fillRect(-1, -0.2, 1, 1); c.restore(); for (const [x, y, k] of [[-0.42, 0.18, '#ffd23f'], [-0.25, 0.52, '#5ae08a'], [0.4, 0.2, '#ffffff'], [0.28, 0.54, '#3fb4ff'], [0.62, 0.42, '#ffd23f']]) { circle(c, x, y, 0.09); c.fillStyle = p.k(k); c.fill(); } for (const y of [0.18, 0.44]) { circle(c, 0, y, 0.11); inked(c, p.k('#ffd23f'), lw * 0.8); }
  for (let i = 0; i < 9; i++) { const a = 0.25 + i * 0.33; btEl(c, Math.cos(a) * 0.5, -0.24 + Math.sin(a) * 0.16, 0.16, 0.13, a); inked(c, i % 2 ? '#ffffff' : '#ffe6f0', lw * 0.8); }
  btMembre(c, 0.5, 0.1, 0.9, 0.0, 0.92, -0.35 - st * 0.1, 0.24, p.k('#ffd23f'), lw); const by = -1.15 - st * 0.1 + Math.sin(T * 3) * 0.05; c.strokeStyle = INK; c.lineWidth = lw * 0.8; c.beginPath(); c.moveTo(0.95, -0.35 - st * 0.1); c.quadraticCurveTo(0.8, -0.65, 1.05, by + 0.3); c.stroke(); btForme(c, () => { c.moveTo(1.05, by + 0.34); c.bezierCurveTo(0.65, by + 0.1, 0.75, by - 0.36, 1.05, by - 0.36); c.bezierCurveTo(1.35, by - 0.36, 1.45, by + 0.1, 1.05, by + 0.34); }, p.k('#5ae08a'), 1.05, by, 0.35, lw * 0.9); circle(c, 0.93, -0.38 - st * 0.1, 0.16); inked(c, '#ffffff', lw);
  for (const s of [-1, 1]) for (const [x, y, q, k] of [[0.5, -0.95, 0.26, '#ff7a2a'], [0.66, -0.68, 0.25, '#ffb52e'], [0.58, -0.42, 0.2, '#ff7a2a']]) { bzFuzz(c, s * x, y, q, q, 8, 0.2, T * 0.2); inked(c, volume(c, s * x, y, q, p.k(k)), lw); }
  btForme(c, () => c.arc(0, -0.62, 0.5, 0, TAU), p.k('#fff2e6'), 0, -0.62, 0.5, lw * 1.1, { ao: '45' });
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.2, -1.0); c.lineTo(s * 0.32, -0.7); c.lineTo(s * 0.2, -0.38); c.lineTo(s * 0.08, -0.7); c.closePath(); c.fillStyle = p.k('#4ab4ff'); c.fill(); btOeil(c, p, s * 0.2, -0.7, 0.14, '#2a1a5a', { fx: 1, lidCol: '#4ab4ff' }); bzBlush(c, s * 0.36, -0.48, 0.14); }
  btForme(c, () => { c.moveTo(-0.32, -0.42); c.quadraticCurveTo(0, -0.28, 0.32, -0.42); c.quadraticCurveTo(0.22, -0.12, 0, -0.13); c.quadraticCurveTo(-0.22, -0.12, -0.32, -0.42); }, p.k('#e8303a'), 0, -0.3, 0.3, lw * 0.8); c.beginPath(); c.moveTo(-0.2, -0.33); c.quadraticCurveTo(0, -0.24, 0.2, -0.33); c.quadraticCurveTo(0, -0.17, -0.2, -0.33); c.fillStyle = '#ffffff'; c.fill(); btForme(c, () => c.arc(0, -0.52, 0.14, 0, TAU), p.k('#ff3a4a'), 0, -0.52, 0.14, lw * 0.9);
  c.save(); c.translate(0.1, -1.06); c.rotate(0.22); btForme(c, () => { c.moveTo(-0.22, 0.05); c.lineTo(0, -0.52); c.lineTo(0.22, 0.05); c.quadraticCurveTo(0, 0.14, -0.22, 0.05); }, p.k('#8a4ae8'), 0, -0.15, 0.3, lw); c.fillStyle = '#ffd23f'; star(c, 0, -0.1, 0.09); c.fill(); circle(c, 0, -0.54, 0.1); inked(c, '#ffffff', lw * 0.8); c.restore();
}, { bob: 0.14, libre: true });

/* ---- Jongleur bouclier : acrobate au haut-de-forme, balles et quille ---- */
bete('jongleur', (c, p, col, T, st) => {
  const lw = p.lw, S1 = -0.62 + st * 0.08, S2 = -0.62 - st * 0.08;
  for (const s of [-1, 1]) { const [dx, up] = btPas(p, s > 0 ? 3.1 : 0, 0.2); btMembre(c, s * 0.2, 0.42, s * 0.24, 0.62, s * 0.24 + dx, 0.82 - up, 0.21, p.k('#2c2448'), lw); btEl(c, s * 0.24 + dx + 0.07, 0.88 - up, 0.2, 0.1); inked(c, p.k('#e8303a'), lw * 0.9); }
  btMembre(c, -0.38, -0.02, -0.95, 0.05, -0.88, S1, 0.19, p.k('#ffffff'), lw); btMembre(c, 0.38, -0.02, 0.95, 0.05, 0.88, S2, 0.19, p.k('#ffffff'), lw);
  const torse = () => { c.moveTo(-0.44, -0.2); c.quadraticCurveTo(-0.52, 0.2, -0.4, 0.56); c.quadraticCurveTo(0, 0.7, 0.4, 0.56); c.quadraticCurveTo(0.52, 0.2, 0.44, -0.2); c.quadraticCurveTo(0, -0.34, -0.44, -0.2); }; btForme(c, torse, p.k('#ffffff'), 0, 0.15, 0.55, lw * 1.1, { ao: '50' });
  c.save(); c.beginPath(); torse(); c.closePath(); c.clip(); c.fillStyle = col; for (let i = -2; i <= 2; i++) c.fillRect(i * 0.24 - 0.06, -0.4, 0.12, 1.2); c.fillStyle = 'rgba(30,10,80,0.22)'; c.fillRect(0.16, -0.4, 0.5, 1.2); c.restore(); c.beginPath(); torse(); c.closePath(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); for (const s of [-1, 1]) { c.strokeStyle = p.k('#e8303a'); c.lineWidth = 0.08; c.beginPath(); c.moveTo(s * 0.26, -0.24); c.lineTo(s * 0.2, 0.6); c.stroke(); } roundRect(c, -0.44, 0.44, 0.88, 0.13, 0.05); inked(c, p.k('#ffc83a'), lw * 0.8);
  for (const s of [-1, 1]) { btForme(c, () => { c.moveTo(0, -0.24); c.lineTo(s * 0.26, -0.38); c.lineTo(s * 0.26, -0.08); }, p.k('#e8303a'), s * 0.14, -0.23, 0.18, lw * 0.8); } circle(c, 0, -0.23, 0.07); inked(c, '#ffd23f', lw * 0.7);
  btForme(c, () => c.arc(0, -0.62, 0.44, 0, TAU), p.k('#ffd8b4'), 0, -0.62, 0.44, lw * 1.1); for (const s of [-1, 1]) btOeil(c, p, s * 0.17, -0.66, 0.14, '#2a5a8a', { fx: 1, lidCol: '#ffd8b4' });
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -0.46); c.bezierCurveTo(s * 0.14, -0.54, s * 0.3, -0.42, s * 0.38, -0.56); c.bezierCurveTo(s * 0.36, -0.34, s * 0.14, -0.34, 0, -0.4); c.closePath(); c.fillStyle = INK; c.fill(); bzBlush(c, s * 0.32, -0.48, 0.11); } bzMouth(c, p, 0, -0.35, 0.1, 'smile');
  c.save(); c.translate(0, -0.95); c.rotate(st * 0.06); btForme(c, () => { c.moveTo(-0.28, 0); c.lineTo(-0.34, -0.55); c.quadraticCurveTo(0, -0.66, 0.34, -0.55); c.lineTo(0.28, 0); }, p.k('#3a2c66'), 0, -0.25, 0.4, lw); c.fillStyle = p.k('#e8303a'); c.beginPath(); c.moveTo(-0.29, -0.16); c.quadraticCurveTo(0, -0.1, 0.29, -0.16); c.lineTo(0.28, -0.01); c.quadraticCurveTo(0, 0.05, -0.28, -0.01); c.closePath(); c.fill(); btEl(c, 0, 0.02, 0.48, 0.11); inked(c, p.k('#3a2c66'), lw); c.restore();
  for (const [s, y] of [[-1, S1], [1, S2]]) { circle(c, s * 0.88, y, 0.13); inked(c, '#ffffff', lw * 0.9); }
  for (let i = 0; i < 4; i++) { const t = (T * 0.75 + i / 4) % 1, x = -0.88 + t * 1.76, y = -0.8 - Math.sin(t * Math.PI) * 1.05, k = ['#ff4a5a', '#ffd23f', '#5ae08a', '#c06aff'][i]; if (!bzLite()) for (let j = 1; j < 4; j++) { const u = Math.max(0, t - j * 0.035); c.globalAlpha = 0.25 / j; circle(c, -0.88 + u * 1.76, -0.8 - Math.sin(u * Math.PI) * 1.05, 0.13); c.fillStyle = k; c.fill(); c.globalAlpha = 1; } btForme(c, () => c.arc(x, y, 0.155, 0, TAU), p.k(k), x, y, 0.155, lw * 0.9); }
}, { bob: 0.08, libre: true });

/* ---- Rainette bondissante : grandes cuisses, langue, pois lumineux ---- */
bete('grenouille', (c, p, col, T) => {
  const lw = p.lw, h = p.frozen ? 0 : Math.abs(Math.sin(p.walk * 6 + p.ph)), be = p.k('#eef8b4'); c.translate(0, -h * 0.45); c.rotate(-0.22 * h);
  const cuisse = (x, k) => { btMembre(c, x - 0.25, 0.35 + h * 0.15, x - 0.65 - h * 0.35, 0.35 + h * 0.3, x - 0.5 - h * 0.45, 0.68 + h * 0.25, 0.17, k, lw); btEl(c, x - 0.4 - h * 0.5, 0.74 + h * 0.28, 0.32, 0.1, h * 0.5); inked(c, k, lw); btForme(c, () => c.ellipse(x - 0.2, 0.28, 0.4 + h * 0.08, 0.32, -0.5 + h * 0.4, 0, TAU), k, x - 0.2, 0.28, 0.4, lw); };
  cuisse(-0.12, shade(col, -0.25)); btMembre(c, 0.42, 0.35, 0.66, 0.5, 0.62 + h * 0.2, 0.74, 0.14, shade(col, -0.25), lw);
  btForme(c, () => { c.moveTo(-0.72, 0.45); c.bezierCurveTo(-0.75, -0.1, -0.2, -0.42, 0.3, -0.42); c.bezierCurveTo(0.95, -0.42, 1.05, 0.1, 0.8, 0.35); c.bezierCurveTo(0.5, 0.75, -0.55, 0.78, -0.72, 0.45); }, col, 0.05, 0.12, 0.85, lw * 1.15); btForme(c, () => { c.moveTo(-0.35, 0.58); c.quadraticCurveTo(0.2, 0.22, 0.86, 0.18); c.bezierCurveTo(0.7, 0.62, 0.1, 0.78, -0.35, 0.58); }, be, 0.3, 0.45, 0.6, lw * 0.5);
  for (const [x, y, s] of [[-0.45, 0.12, 0.13], [-0.18, -0.12, 0.1], [-0.55, 0.38, 0.08]]) { circle(c, x, y, s); inked(c, p.k('#ffd23f'), lw * 0.6); circle(c, x, y, s * 0.45); c.fillStyle = p.k('#ff8a2a'); c.fill(); }
  c.strokeStyle = INK; c.lineWidth = lw * 1.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.28, 0.14); c.quadraticCurveTo(0.62, 0.3, 0.92, 0.08); c.stroke(); const lg = Math.max(0, Math.sin(T * 2.2 + p.ph) - 0.72) * 3; if (lg > 0) { c.beginPath(); c.moveTo(0.85, 0.12); c.quadraticCurveTo(1.1, 0.1 - lg * 0.2, 1.0 + lg * 0.6, -0.1 - lg * 0.3); c.strokeStyle = INK; c.lineWidth = 0.15; c.stroke(); c.strokeStyle = '#ff6a8a'; c.lineWidth = 0.09; c.stroke(); }
  for (const x of [0.22, 0.72]) { btForme(c, () => c.arc(x, -0.44, 0.27, 0, TAU), col, x, -0.44, 0.27, lw); btOeil(c, p, x + 0.03, -0.45, 0.2, '#e8501a', { w: 0.95 }); } c.fillStyle = INK; circle(c, 0.86, -0.12, 0.025); c.fill(); bzBlush(c, 0.4, 0.05, 0.16);
  cuisse(0.05, col); btMembre(c, 0.25, 0.42, 0.45, 0.6, 0.42 + h * 0.25, 0.78, 0.15, col, lw); for (let i = -1; i <= 1; i++) { circle(c, 0.44 + h * 0.25 + i * 0.09, 0.84, 0.055); inked(c, be, lw * 0.6); }
}, { bob: 0 });

/* ---- Crapaud des marais : bajoues, verrues, nénuphar et mouche ---- */
bete('crapaud', (c, p, col, T, st) => {
  const lw = p.lw, g = 0.5 + 0.5 * Math.sin(T * 2.6 + p.ph), be = p.k('#efe6a6');
  btPatte(c, p, -0.62, 0.35, 0.42, 0.28, 0, shade(col, -0.25)); btPatte(c, p, 0.5, 0.4, 0.38, 0.26, 3.1, shade(col, -0.25));
  btForme(c, () => { c.moveTo(-0.98, 0.38); c.bezierCurveTo(-1.08, -0.35, -0.5, -0.7, 0.1, -0.62); c.bezierCurveTo(0.8, -0.6, 1.12, -0.1, 0.96, 0.32); c.bezierCurveTo(0.8, 0.85, -0.85, 0.88, -0.98, 0.38); }, col, 0, 0.05, 1.0, lw * 1.2);
  btForme(c, () => c.ellipse(0.42, 0.42, 0.5 + g * 0.06, 0.3 + g * 0.08, -0.08, 0, TAU), be, 0.42, 0.42, 0.5, lw * 0.7);
  for (const [x, y, s] of [[-0.7, -0.05, 0.14], [-0.4, -0.38, 0.12], [-0.42, 0.12, 0.1], [-0.78, 0.35, 0.1], [-0.05, -0.42, 0.09], [-0.15, -0.05, 0.08]]) { btForme(c, () => c.arc(x, y, s, 0, TAU), shade(col, 0.22), x, y, s, lw * 0.6); }
  btEl(c, -0.38, -0.66, 0.46, 0.13, -0.18); inked(c, p.k('#4fae4a'), lw); c.strokeStyle = p.k('#a8e46a'); c.lineWidth = lw * 0.6; c.beginPath(); for (const a of [-0.3, 0, 0.3]) { c.moveTo(-0.38, -0.66); c.lineTo(-0.38 + a, -0.72 + Math.abs(a) * 0.1); } c.stroke(); for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.52; btEl(c, -0.5 + Math.cos(a) * 0.12, -0.8 + Math.sin(a) * 0.1, 0.06, 0.14, a + 1.57); inked(c, p.k(i % 2 ? '#ffb4d4' : '#ff7ab0'), lw * 0.6); }
  c.strokeStyle = INK; c.lineWidth = lw * 1.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.02, 0.12); c.quadraticCurveTo(0.5, 0.36, 0.95, 0.05); c.stroke(); fang(c, 0.2, 0.2, 0.09, -0.13, lw * 0.7); fang(c, 0.72, 0.18, 0.09, -0.13, lw * 0.7);
  for (const x of [0.2, 0.74]) { btForme(c, () => c.arc(x, -0.52, 0.29, 0, TAU), col, x, -0.52, 0.29, lw); btOeil(c, p, x + 0.02, -0.5, 0.21, '#e8a81a', { lid: 0.42, w: 0.98 }); } c.fillStyle = INK; btEl(c, 0.82, -0.16, 0.035, 0.025); c.fill();
  btMembre(c, 0.15, 0.55, 0.3, 0.72, 0.36, 0.8 - Math.max(0, st) * 0.1, 0.2, col, lw); const a = T * 5; c.save(); c.translate(0.95 + Math.cos(a) * 0.18, -0.95 + Math.sin(a * 1.4) * 0.14); btEl(c, 0, 0, 0.07, 0.055); c.fillStyle = INK; c.fill(); c.fillStyle = 'rgba(230,245,255,0.8)'; btEl(c, -0.04, -0.07, 0.06, 0.035, -0.6); c.fill(); btEl(c, 0.04, -0.07, 0.06, 0.035, 0.6); c.fill(); c.restore();
}, { bob: 0.05 });

/* ---- Hyène rieuse : échine hérissée, taches, rictus ---- */
bete('hyene', (c, p, col, T, st) => {
  const lw = p.lw, br = p.k('#5a3a2a'), clr = p.k('#f0dcae');
  btMembre(c, -0.75, -0.05, -1.15, 0.0, -1.2 + Math.sin(T * 7) * 0.08, 0.35, 0.13, col, lw); bzFuzz(c, -1.2 + Math.sin(T * 7) * 0.08, 0.45, 0.15, 0.2, 7, 0.25); inked(c, br, lw * 0.9);
  btPatte(c, p, -0.62, 0.2, 0.58, 0.19, 1.2, shade(col, -0.3)); btPatte(c, p, 0.42, 0.2, 0.58, 0.19, 4.3, shade(col, -0.3));
  btForme(c, () => { c.moveTo(-0.9, 0.1); c.bezierCurveTo(-0.9, -0.3, -0.3, -0.32, 0.2, -0.5); c.bezierCurveTo(0.75, -0.6, 0.85, 0.1, 0.6, 0.35); c.bezierCurveTo(0.2, 0.55, -0.85, 0.5, -0.9, 0.1); }, col, -0.05, 0, 0.8, lw * 1.1); c.save(); btEl(c, -0.1, 0.36, 0.55, 0.13, -0.05); c.fillStyle = clr; c.fill(); c.restore();
  c.fillStyle = br; for (const [x, y, s] of [[-0.62, 0.02, 0.11], [-0.35, -0.12, 0.1], [-0.38, 0.17, 0.09], [-0.08, 0.0, 0.11], [0.15, -0.2, 0.09], [0.2, 0.15, 0.08], [-0.75, 0.22, 0.07]]) { btEl(c, x, y, s, s * 0.8, x); c.fill(); }
  for (let i = 0; i < 6; i++) { const x = -0.55 + i * 0.22, y = -0.24 - i * 0.055; btForme(c, () => { c.moveTo(x - 0.1, y + 0.05); c.lineTo(x - 0.12, y - 0.32); c.lineTo(x + 0.13, y - 0.02); }, br, x, y - 0.1, 0.15, lw * 0.8); }
  btPatte(c, p, -0.42, 0.22, 0.56, 0.21, 4.3, col, '#fff4dc'); btPatte(c, p, 0.55, 0.2, 0.58, 0.21, 1.2, col, '#fff4dc');
  c.save(); c.translate(0.72, -0.42); c.rotate(-0.08 + st * 0.05); for (const x of [-0.2, 0.18]) { btForme(c, () => c.ellipse(x, -0.42, 0.18, 0.25, x * 0.8, 0, TAU), col, x, -0.42, 0.22, lw); btEl(c, x, -0.4, 0.09, 0.15, x * 0.8); c.fillStyle = p.k('#e8958a'); c.fill(); }
  const o = 0.12 + 0.1 * Math.abs(Math.sin(T * 9 + p.ph)); btForme(c, () => { c.moveTo(0.1, 0.12); c.lineTo(0.62, 0.1 + o); c.quadraticCurveTo(0.6, 0.3 + o, 0.3, 0.3 + o); c.quadraticCurveTo(0, 0.3, 0.1, 0.12); }, p.k('#c8a878'), 0.3, 0.2, 0.3, lw * 0.9); btForme(c, () => { c.moveTo(-0.42, 0.05); c.bezierCurveTo(-0.45, -0.42, 0.2, -0.48, 0.35, -0.2); c.quadraticCurveTo(0.75, -0.18, 0.78, 0.02); c.quadraticCurveTo(0.7, 0.16, 0.3, 0.14); c.quadraticCurveTo(-0.3, 0.42, -0.42, 0.05); }, col, 0.05, -0.05, 0.55, lw * 1.1); btForme(c, () => { c.moveTo(0.32, -0.12); c.quadraticCurveTo(0.76, -0.16, 0.76, 0.02); c.quadraticCurveTo(0.6, 0.15, 0.3, 0.13); c.quadraticCurveTo(0.2, 0, 0.32, -0.12); }, br, 0.55, 0, 0.3, lw * 0.6); for (let i = 0; i < 4; i++) fang(c, 0.32 + i * 0.12, 0.12, 0.07, 0.11, lw * 0.5); btEl(c, 0.74, -0.09, 0.08, 0.06); inked(c, INK, lw * 0.4); btOeil(c, p, 0.13, -0.17, 0.14, '#e8b01a', { tilt: 0.4 }); btOeil(c, p, -0.12, -0.15, 0.12, '#e8b01a', { tilt: 0.4 }); c.restore();
}, { bob: 0.13 });

/* ---- Rhinocéros : plaques d'armure cloutées, corne cerclée d'or ---- */
bete('rhino', (c, p, col, T, st) => {
  const lw = p.lw, dk = shade(col, -0.28), fer = p.k('#7f8bb0');
  btPatte(c, p, -0.7, 0.3, 0.5, 0.32, 1.2, dk, '#e8e0d0'); btPatte(c, p, 0.35, 0.3, 0.5, 0.32, 4.3, dk, '#e8e0d0'); btMembre(c, -1.0, -0.1, -1.25, 0.1, -1.18 + Math.sin(T * 5) * 0.06, 0.4, 0.09, dk, lw);
  btForme(c, () => { c.moveTo(-1.05, 0.15); c.bezierCurveTo(-1.1, -0.55, -0.4, -0.72, 0.1, -0.62); c.bezierCurveTo(0.6, -0.68, 0.85, -0.2, 0.75, 0.25); c.bezierCurveTo(0.5, 0.7, -0.95, 0.68, -1.05, 0.15); }, col, -0.15, 0, 1, lw * 1.2);
  btForme(c, () => { c.moveTo(-0.92, -0.05); c.bezierCurveTo(-0.85, -0.7, -0.45, -0.78, -0.25, -0.72); c.quadraticCurveTo(-0.32, -0.2, -0.22, 0.22); c.quadraticCurveTo(-0.65, 0.35, -0.92, -0.05); }, fer, -0.6, -0.3, 0.6, lw); btForme(c, () => { c.moveTo(-0.2, -0.74); c.quadraticCurveTo(0.3, -0.85, 0.5, -0.55); c.quadraticCurveTo(0.45, 0.0, 0.42, 0.28); c.quadraticCurveTo(0, 0.38, -0.16, 0.2); c.quadraticCurveTo(-0.26, -0.3, -0.2, -0.74); }, shade(fer, 0.12), 0.1, -0.3, 0.6, lw);
  for (const [x, y] of [[-0.75, -0.2], [-0.62, 0.08], [-0.42, -0.55], [-0.38, 0.12], [0.0, -0.62], [0.32, -0.5], [0.3, 0.14], [-0.04, 0.12]]) { circle(c, x, y, 0.055); inked(c, '#ffe9a8', lw * 0.6); } c.strokeStyle = p.k('#ffc83a'); c.lineWidth = 0.06; c.beginPath(); c.moveTo(-0.85, -0.05); c.quadraticCurveTo(-0.6, 0.22, -0.27, 0.12); c.moveTo(-0.14, 0.1); c.quadraticCurveTo(0.1, 0.26, 0.38, 0.18); c.stroke();
  btPatte(c, p, -0.48, 0.32, 0.5, 0.34, 4.3, col, '#fff4e0'); btPatte(c, p, 0.55, 0.3, 0.5, 0.34, 1.2, col, '#fff4e0');
  c.save(); c.translate(0.85, -0.1); c.rotate(0.06 + st * 0.05); for (const x of [-0.2, 0.05]) { btForme(c, () => { c.moveTo(x - 0.1, -0.35); c.quadraticCurveTo(x - 0.18, -0.72, x + 0.04, -0.75); c.quadraticCurveTo(x + 0.18, -0.55, x + 0.1, -0.32); }, col, x, -0.5, 0.2, lw); }
  btForme(c, () => { c.moveTo(-0.4, 0.05); c.bezierCurveTo(-0.42, -0.5, 0.1, -0.48, 0.3, -0.25); c.quadraticCurveTo(0.72, -0.2, 0.78, 0.12); c.quadraticCurveTo(0.75, 0.42, 0.35, 0.42); c.quadraticCurveTo(-0.3, 0.48, -0.4, 0.05); }, col, 0.1, 0, 0.6, lw * 1.1);
  for (const [x, y, h, w] of [[0.62, -0.12, 0.78, 0.17], [0.3, -0.26, 0.36, 0.12]]) { const cr = () => { c.moveTo(x - w, y); c.quadraticCurveTo(x + w * 0.6, y - h * 0.4, x + w * 1.6, y - h); c.quadraticCurveTo(x + w * 2.3, y - h * 0.3, x + w, y + 0.08); }; btForme(c, cr, p.k('#fff2d4'), x, y - h * 0.4, h * 0.6, lw); if (w > 0.15) { c.beginPath(); c.moveTo(x - w * 0.5, y - 0.12); c.quadraticCurveTo(x + w * 0.8, y - 0.1, x + w * 1.45, y - 0.12); c.strokeStyle = INK; c.lineWidth = 0.13; c.stroke(); c.strokeStyle = '#ffc83a'; c.lineWidth = 0.075; c.stroke(); } }
  btOeil(c, p, 0.12, -0.12, 0.12, '#c4301a', { tilt: 0.5 }); c.fillStyle = INK; btEl(c, 0.66, 0.08, 0.05, 0.035); c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.72, 0.26); c.quadraticCurveTo(0.5, 0.22, 0.34, 0.3); c.stroke();
  if (!bzLite()) for (let i = 0; i < 2; i++) { const t = (T * 1.4 + i * 0.5) % 1; c.globalAlpha = (1 - t) * 0.7; circle(c, 0.82 + t * 0.35, 0.1 - t * 0.12, 0.05 + t * 0.12); c.fillStyle = '#ffffff'; c.fill(); c.globalAlpha = 1; } c.restore();
}, { bob: 0.06 });

/* ================= BOSS ================= */
const btCouronne = (c, x, y, w, lw) => { c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w * 1.2, y - w * 0.8); c.lineTo(x - w * 0.5, y - w * 0.38); c.lineTo(x, y - w * 1.1); c.lineTo(x + w * 0.5, y - w * 0.38); c.lineTo(x + w * 1.2, y - w * 0.8); c.lineTo(x + w, y); c.quadraticCurveTo(x, y + w * 0.25, x - w, y); c.closePath(); inked(c, tkLin(c, x - w, 0, x + w, 0, '#c97a14', '#fff3ae', '#ffc53a', '#b06212'), lw); for (const [a, b, k] of [[-1.2, -0.82, '#4dd0ff'], [0, -1.13, '#ff4d6d'], [1.2, -0.82, '#7dff8a']]) { circle(c, x + a * w, y + b * w, w * 0.17); inked(c, k, lw * 0.7); } for (const [a, k] of [[-0.5, '#7dff8a'], [0, '#4dd0ff'], [0.5, '#ff4d6d']]) { btEl(c, x + a * w, y - w * 0.08, w * 0.14, w * 0.1); inked(c, k, lw * 0.5); } };

/* ---- BOSS · Roi Gorille : poings de roche, peintures de guerre, collier de crânes ---- */
bete('gorille', (c, p, col, T, st) => {
  const lw = p.lw, rage = p.e && p.e.rage, dk = shade(col, -0.3), peau = p.k('#9a8a86'), g = Math.sin(T * 2 + p.ph) * 0.03;
  if (rage) bzGlow(c, 0, -0.3, 1.7, '#ff3a1a', 0.6);
  for (const s of [-1, 1]) btPatte(c, p, s * 0.42, 0.45, 0.42, 0.38, s > 0 ? 3.1 : 0, dk, '#c8b8b0');
  const corps = () => { c.moveTo(-0.62, 0.78); c.bezierCurveTo(-1.05, 0.3, -1.1, -0.55, -0.62, -0.88 - g); c.quadraticCurveTo(0, -1.1 - g, 0.62, -0.88 - g); c.bezierCurveTo(1.1, -0.55, 1.05, 0.3, 0.62, 0.78); c.quadraticCurveTo(0, 0.95, -0.62, 0.78); };
  btForme(c, corps, col, 0, -0.1, 1.1, lw * 1.3, { hi: 0.5 }); c.save(); c.beginPath(); corps(); c.closePath(); c.clip(); bzStrands(c, 0, -0.1, 0.95, 0.85, 46, shade(col, 0.28), 0.12, lw * 0.5); c.restore();
  for (const s of [-1, 1]) btForme(c, () => { c.moveTo(s * 0.04, -0.3); c.bezierCurveTo(s * 0.55, -0.45, s * 0.7, -0.1, s * 0.52, 0.12); c.bezierCurveTo(s * 0.35, 0.26, s * 0.1, 0.2, s * 0.04, 0.08); }, peau, s * 0.3, -0.1, 0.4, lw * 0.9); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { btEl(c, s * 0.17, 0.26 + i * 0.17, 0.15, 0.08); inked(c, shade(peau, -0.08), lw * 0.6); }
  c.strokeStyle = rage ? '#ff5a2a' : p.k('#e8443a'); c.lineWidth = 0.075; c.lineCap = 'round'; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 0.2, -0.24); c.lineTo(s * 0.5, -0.12); c.moveTo(s * 0.2, -0.1); c.lineTo(s * 0.44, 0.01); } c.stroke();
  for (const s of [-1, 1]) { const w = st * s * 0.1; btMembre(c, s * 0.85, -0.55, s * 1.5, -0.2, s * 1.18, 0.38 + w, 0.44, col, lw * 1.2); btForme(c, () => c.arc(s * 0.88, -0.58, 0.36, 0, TAU), shade(col, 0.1), s * 0.88, -0.58, 0.36, lw); btForme(c, () => { c.moveTo(s * 0.9, 0.35 + w); c.lineTo(s * 1.44, 0.28 + w); c.lineTo(s * 1.52, 0.72 + w); c.quadraticCurveTo(s * 1.2, 0.96 + w, s * 0.86, 0.76 + w); }, p.k('#8d8398'), s * 1.2, 0.6 + w, 0.4, lw * 1.1); c.strokeStyle = INK; c.lineWidth = lw * 0.8; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(s * (1.0 + i * 0.15), 0.84 + w); c.lineTo(s * (1.0 + i * 0.15), 0.64 + w); } c.stroke(); roundRect(c, s * 1.18 - 0.32, 0.24 + w, 0.64, 0.15, 0.05); inked(c, p.k('#d89a3a'), lw * 0.9); for (let i = -1; i <= 1; i++) { circle(c, s * 1.18 + i * 0.18, 0.315 + w, 0.04); c.fillStyle = '#fff0b0'; c.fill(); } }
  c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); c.moveTo(-0.5, -0.62); c.quadraticCurveTo(0, -0.12, 0.5, -0.62); c.stroke(); for (const [x, y] of [[-0.3, -0.42], [0, -0.34], [0.3, -0.42]]) { btEl(c, x, y, 0.1, 0.1); inked(c, '#fff6e4', lw * 0.7); c.fillStyle = INK; circle(c, x - 0.035, y, 0.025); c.fill(); circle(c, x + 0.035, y, 0.025); c.fill(); }
  for (const s of [-1, 1]) { btEl(c, s * 0.5, -0.88, 0.14, 0.17); inked(c, peau, lw * 0.9); }
  btForme(c, () => { c.moveTo(0, -1.52); c.bezierCurveTo(0.45, -1.5, 0.6, -1.0, 0.46, -0.72); c.quadraticCurveTo(0, -0.42, -0.46, -0.72); c.bezierCurveTo(-0.6, -1.0, -0.45, -1.5, 0, -1.52); }, col, 0, -1, 0.55, lw * 1.2); btForme(c, () => { c.moveTo(-0.4, -1.08); c.quadraticCurveTo(-0.2, -1.22, 0, -1.08); c.quadraticCurveTo(0.2, -1.22, 0.4, -1.08); c.bezierCurveTo(0.46, -0.85, 0.44, -0.62, 0, -0.56); c.bezierCurveTo(-0.44, -0.62, -0.46, -0.85, -0.4, -1.08); }, peau, 0, -0.85, 0.42, lw * 0.8);
  for (const s of [-1, 1]) { btOeil(c, p, s * 0.18, -1.0, 0.11, rage ? '#ff2a1a' : '#c87a1a', { fx: 1, tilt: s * 0.5, lidCol: peau }); c.beginPath(); c.moveTo(s * 0.04, -1.03); c.lineTo(s * 0.4, -1.17); c.lineTo(s * 0.38, -1.08); c.lineTo(s * 0.06, -0.95); c.closePath(); c.fillStyle = INK; c.fill(); btEl(c, s * 0.07, -0.83, 0.05, 0.035); c.fill(); } bzMouth(c, p, 0, -0.71, rage ? 0.24 : 0.19, rage ? 'teeth' : 'frown'); fang(c, -0.13, -0.68, 0.07, -0.12, lw * 0.6); fang(c, 0.13, -0.68, 0.07, -0.12, lw * 0.6);
  for (let i = 0; i < 7; i++) { const a = -2.65 + i * 0.355; c.save(); c.translate(Math.cos(a) * 0.48, -1.2 + Math.sin(a) * 0.28); c.rotate(a + 1.57); btForme(c, () => { c.moveTo(-0.07, 0.03); c.quadraticCurveTo(-0.13, -0.25, 0, -0.42); c.quadraticCurveTo(0.13, -0.25, 0.07, 0.03); }, p.k(i % 2 ? '#7ad84a' : '#3f9e3e'), 0, -0.2, 0.2, lw * 0.7); c.restore(); } btCouronne(c, 0, -1.34, 0.26, lw * 0.9);
}, { bob: 0.05, libre: true });

/* ---- BOSS · Kraken des sables : manteau tacheté, œil de tempête, tricorne ---- */
bete('kraken', (c, p, col, T) => {
  const lw = p.lw, cl = p.k('#ffd0dc'), dk = shade(col, -0.25);
  const tent = (i, d) => { const s = i % 2 ? 1 : -1, k = Math.floor(i / 2), a = Math.sin(T * 2.4 + i * 1.4 + p.ph) * (p.frozen ? 0 : 0.16), x0 = s * (0.2 + k * 0.22), x1 = s * (0.85 + k * 0.36), y1 = 0.78 - k * 0.2, x2 = s * (1.35 + k * 0.26) + a, y2 = 0.15 - k * 0.45 + a; const n = 14, w0 = d ? 0.24 : 0.34; const pt = (t) => { const u = 1 - t; return [u * u * u * x0 + 3 * u * u * t * x1 * 0.7 + 3 * u * t * t * x1 * 1.25 + t * t * t * x2, u * u * u * 0.2 + 3 * u * u * t * (y1 + 0.25) + 3 * u * t * t * (y1 + 0.3) + t * t * t * y2]; };
    for (const [e, k2] of [[lw * 1.1, INK], [0, d ? dk : col]]) { c.fillStyle = k2; for (let j = 0; j <= n * 2; j++) { const t = j / (n * 2), q = pt(t); circle(c, q[0], q[1], (w0 * (1 - t * 0.72)) * 0.55 + e); c.fill(); } } if (!d || !bzLite()) for (let j = 3; j < n; j++) { const t = j / n, q = pt(t), q2 = pt(t + 0.03), an = Math.atan2(q2[1] - q[1], q2[0] - q[0]) - s * 1.57, w = w0 * (1 - t * 0.72) * 0.28; circle(c, q[0] + Math.cos(an) * w, q[1] + Math.sin(an) * w, w0 * (1 - t * 0.7) * 0.2); c.fillStyle = cl; c.fill(); } };
  for (const i of [6, 7]) tent(i, true); for (const i of [4, 5]) tent(i, false);
  const mant = () => { c.moveTo(-0.72, 0.42); c.bezierCurveTo(-0.95, 0.1, -1.12, -0.55, -0.72, -0.98); c.bezierCurveTo(-0.35, -1.38, 0.35, -1.38, 0.72, -0.98); c.bezierCurveTo(1.12, -0.55, 0.95, 0.1, 0.72, 0.42); c.quadraticCurveTo(0, 0.68, -0.72, 0.42); };
  btForme(c, mant, col, 0, -0.35, 1.05, lw * 1.3, { hi: 0.6 }); c.save(); c.beginPath(); mant(); c.closePath(); c.clip(); for (const [x, y, s] of [[-0.62, -0.75, 0.15], [-0.35, -1.02, 0.1], [0.55, -0.85, 0.17], [0.75, -0.45, 0.1], [-0.8, -0.35, 0.1], [0.28, -1.1, 0.08], [-0.6, 0.15, 0.08], [0.62, 0.12, 0.1]]) { circle(c, x, y, s); c.fillStyle = shade(col, -0.2); c.fill(); circle(c, x - s * 0.15, y - s * 0.15, s * 0.6); c.fillStyle = shade(col, 0.3); c.fill(); } c.restore();
  for (const i of [2, 3, 0, 1]) tent(i, false);
  bzGlow(c, 0, -0.38, 0.85, '#ffd23f', 0.4 + 0.15 * Math.sin(T * 3)); btForme(c, () => c.ellipse(0, -0.38, 0.52, 0.44, 0, 0, TAU), dk, 0, -0.38, 0.5, lw); bzEye(c, p, 0, -0.38, 0.36, { w: 1.18, iris: '#e8a01a', lidCol: col, lid: 0.12, fx: 1 }); c.fillStyle = INK; btEl(c, p.dx * 0.1, -0.35, 0.055, 0.19); c.fill(); c.beginPath(); c.moveTo(-0.62, -0.82); c.quadraticCurveTo(-0.1, -0.86, 0, -0.68); c.quadraticCurveTo(0.1, -0.86, 0.62, -0.82); c.lineTo(0.5, -0.66); c.quadraticCurveTo(0, -0.56, -0.5, -0.66); c.closePath(); inked(c, dk, lw);
  btForme(c, () => { c.moveTo(-0.34, 0.16); c.quadraticCurveTo(0, 0.06, 0.34, 0.16); c.quadraticCurveTo(0.24, 0.48, 0, 0.5); c.quadraticCurveTo(-0.24, 0.48, -0.34, 0.16); }, '#4a1030', 0, 0.3, 0.3, lw); for (let i = 0; i < 5; i++) { fang(c, -0.24 + i * 0.12, 0.13, 0.1, 0.13, lw * 0.5); } for (let i = 0; i < 3; i++) fang(c, -0.12 + i * 0.12, 0.47, 0.1, -0.12, lw * 0.5);
  btForme(c, () => { c.moveTo(-0.95, -1.12); c.quadraticCurveTo(-0.6, -1.12, -0.5, -1.5); c.quadraticCurveTo(0, -1.85, 0.5, -1.5); c.quadraticCurveTo(0.6, -1.12, 0.95, -1.12); c.quadraticCurveTo(0.5, -0.82, 0, -0.98); c.quadraticCurveTo(-0.5, -0.82, -0.95, -1.12); }, p.k('#3a2a56'), 0, -1.25, 0.7, lw * 1.1); c.strokeStyle = '#ffc83a'; c.lineWidth = 0.065; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.84, -1.1); c.quadraticCurveTo(-0.45, -0.94, 0, -1.07); c.quadraticCurveTo(0.45, -0.94, 0.84, -1.1); c.stroke(); btEl(c, 0, -1.33, 0.14, 0.13); inked(c, '#fff8ea', lw * 0.8); c.fillStyle = INK; circle(c, -0.05, -1.34, 0.035); c.fill(); circle(c, 0.05, -1.34, 0.035); c.fill(); c.fillRect(-0.05, -1.24, 0.1, 0.02); for (const a of [0.6, -0.6]) { c.save(); c.translate(0, -1.18); c.rotate(a); roundRect(c, -0.2, -0.025, 0.4, 0.05, 0.02); inked(c, '#fff8ea', lw * 0.5); c.restore(); }
}, { bob: 0.04, libre: true });

/* ---- BOSS · Monsieur Loyal : redingote à brandebourgs, cape, fouet enflammé ---- */
bete('loyal', (c, p, col, T, st) => {
  const lw = p.lw, nuit = p.k('#2e2350'), or = p.k('#ffc83a'), pe = p.k('#ffdcc0'), w = Math.sin(T * 3 + p.ph) * 0.06;
  btForme(c, () => { c.moveTo(-0.4, -0.55); c.bezierCurveTo(-0.9, -0.2, -1.15 + w, 0.5, -1.0 + w, 0.9); c.lineTo(-0.7, 0.8); c.lineTo(-0.45, 0.94); c.lineTo(0, 0.82); c.lineTo(0.45, 0.94); c.lineTo(0.7, 0.8); c.lineTo(1.0 + w, 0.9); c.bezierCurveTo(1.15 + w, 0.5, 0.9, -0.2, 0.4, -0.55); }, nuit, 0, 0.2, 1.1, lw * 1.1);
  for (const s of [-1, 1]) { const [dx, up] = btPas(p, s > 0 ? 3.1 : 0, 0.16); btMembre(c, s * 0.2, 0.45, s * 0.23, 0.68, s * 0.23 + dx, 0.85 - up, 0.24, p.k('#f4efe6'), lw); btForme(c, () => { c.moveTo(s * 0.23 - 0.17 + dx, 0.66 - up); c.lineTo(s * 0.23 + 0.16 + dx, 0.66 - up); c.quadraticCurveTo(s * 0.23 + 0.4 + dx, 0.84 - up, s * 0.23 + 0.36 + dx, 0.98 - up); c.lineTo(s * 0.23 - 0.18 + dx, 0.98 - up); }, nuit, s * 0.23 + dx, 0.82 - up, 0.3, lw); }
  const hx = 1.12, hy = -0.62 + st * 0.06, wh = Math.sin(T * 5 + p.ph); c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy); c.bezierCurveTo(hx + 0.5, hy - 0.75 + wh * 0.2, hx + 0.95, hy + 0.1, hx + 0.45 + wh * 0.15, hy + 0.55); c.bezierCurveTo(hx + 0.2, hy + 0.85, hx + 0.65, hy + 1.0, hx + 0.7 + wh * 0.1, hy + 1.15); c.strokeStyle = INK; c.lineWidth = 0.11; c.stroke(); c.strokeStyle = '#ff9a3a'; c.lineWidth = 0.055; c.stroke(); bzGlow(c, hx + 0.7 + wh * 0.1, hy + 1.15, 0.3, '#ff8a2a', 0.9);
  btMembre(c, -0.45, -0.3, -1.05, -0.1, -0.7, 0.3, 0.25, col, lw); circle(c, -0.62, 0.32, 0.14); inked(c, '#ffffff', lw);
  btForme(c, () => { c.moveTo(-0.46, -0.52); c.bezierCurveTo(-0.62, -0.1, -0.5, 0.2, -0.66, 0.72); c.quadraticCurveTo(-0.35, 0.78, -0.12, 0.5); c.lineTo(0.12, 0.5); c.quadraticCurveTo(0.35, 0.78, 0.66, 0.72); c.bezierCurveTo(0.5, 0.2, 0.62, -0.1, 0.46, -0.52); c.quadraticCurveTo(0, -0.66, -0.46, -0.52); }, col, 0, 0, 0.8, lw * 1.2);
  btForme(c, () => { c.moveTo(-0.24, -0.56); c.lineTo(0.24, -0.56); c.lineTo(0.14, 0.4); c.lineTo(0, 0.52); c.lineTo(-0.14, 0.4); }, p.k('#fffaf0'), 0, -0.1, 0.45, lw * 0.8, { ao: '40' }); c.strokeStyle = or; c.lineWidth = 0.06; c.beginPath(); for (let i = 0; i < 4; i++) { const y = -0.3 + i * 0.18; for (const s of [-1, 1]) { c.moveTo(s * 0.18, y); c.quadraticCurveTo(s * 0.32, y - 0.06, s * 0.42, y + 0.02); } } c.stroke(); for (let i = 0; i < 3; i++) { circle(c, 0, -0.24 + i * 0.22, 0.05); inked(c, or, lw * 0.6); }
  for (const s of [-1, 1]) { btEl(c, s * 0.52, -0.5, 0.22, 0.12, s * 0.25); inked(c, or, lw * 0.9); c.strokeStyle = '#c07a14'; c.lineWidth = lw * 0.8; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(s * 0.52 + i * 0.075, -0.42); c.lineTo(s * 0.52 + i * 0.09, -0.28); } c.stroke(); } for (const s of [-1, 1]) btForme(c, () => { c.moveTo(0, -0.52); c.lineTo(s * 0.25, -0.66); c.lineTo(s * 0.25, -0.38); }, nuit, s * 0.13, -0.52, 0.18, lw * 0.8); circle(c, 0, -0.52, 0.06); inked(c, '#ff4a5a', lw * 0.6);
  btMembre(c, 0.46, -0.32, 1.05, -0.1, hx - 0.02, hy + 0.08, 0.25, col, lw); circle(c, hx, hy, 0.15); inked(c, '#ffffff', lw);
  btForme(c, () => c.ellipse(0, -0.95, 0.43, 0.46, 0, 0, TAU), pe, 0, -0.95, 0.45, lw * 1.1); for (const s of [-1, 1]) { btOeil(c, p, s * 0.17, -1.0, 0.125, '#8a1a3a', { fx: 1, lidCol: '#c49ad0', lid: 0.2, tilt: s * 0.3 }); bzBlush(c, s * 0.3, -0.84, 0.13); btForme(c, () => { c.moveTo(0, -0.84); c.bezierCurveTo(s * 0.16, -0.94, s * 0.34, -0.72, s * 0.56, -0.92 + w); c.bezierCurveTo(s * 0.62, -1.05 + w, s * 0.46, -1.06 + w, s * 0.48, -0.96 + w); c.bezierCurveTo(s * 0.4, -0.62, s * 0.12, -0.66, 0, -0.75); }, nuit, s * 0.25, -0.8, 0.3, lw * 0.6); } bzMouth(c, p, 0, -0.7, 0.13, 'teeth'); btForme(c, () => { c.moveTo(-0.07, -0.57); c.lineTo(0.07, -0.57); c.lineTo(0, -0.38); }, nuit, 0, -0.5, 0.1, lw * 0.5); circle(c, 0.17, -1.0, 0.17); c.strokeStyle = '#ffd23f'; c.lineWidth = 0.035; c.stroke();
  c.save(); c.translate(0, -1.3); c.rotate(w * 0.8); btForme(c, () => { c.moveTo(-0.36, 0); c.quadraticCurveTo(-0.34, -0.4, -0.46, -0.78); c.quadraticCurveTo(0, -0.92, 0.46, -0.78); c.quadraticCurveTo(0.34, -0.4, 0.36, 0); }, nuit, 0, -0.4, 0.55, lw * 1.1); btEl(c, 0, -0.8, 0.45, 0.09); inked(c, shade(nuit, 0.25), lw * 0.8); c.beginPath(); c.moveTo(-0.36, -0.22); c.quadraticCurveTo(0, -0.13, 0.36, -0.22); c.lineTo(0.36, -0.03); c.quadraticCurveTo(0, 0.06, -0.36, -0.03); c.closePath(); inked(c, col, lw * 0.8); star(c, 0, -0.1, 0.14); inked(c, or, lw * 0.7); btEl(c, 0, 0.03, 0.66, 0.13); c.save(); c.clip(); c.restore(); btForme(c, () => { c.moveTo(-0.68, -0.06); c.quadraticCurveTo(0, 0.14, 0.68, -0.06); c.quadraticCurveTo(0.5, 0.18, 0, 0.18); c.quadraticCurveTo(-0.5, 0.18, -0.68, -0.06); }, nuit, 0, 0.05, 0.6, lw * 0.9); c.restore();
}, { bob: 0.08, libre: true });

/* ---- BOSS · Hydre des marais : trois gueules crachant du venin, écailles et nageoires ---- */
bete('hydre', (c, p, col, T, st) => {
  const lw = p.lw, dk = shade(col, -0.32), be = p.k('#e6efa4');
  btMembre(c, -0.8, 0.35, -1.6, 0.6, -1.65, -0.1 + Math.sin(T * 3) * 0.1, 0.26, col, lw * 1.1); btForme(c, () => { const y = -0.2 + Math.sin(T * 3) * 0.1; c.moveTo(-1.65, y + 0.12); c.lineTo(-1.92, y - 0.18); c.lineTo(-1.66, y - 0.38); c.lineTo(-1.45, y - 0.14); }, p.k('#c8e45a'), -1.65, -0.35, 0.3, lw);
  for (const [x, ph] of [[-0.62, 0], [0.62, 3.1]]) btPatte(c, p, x, 0.42, 0.42, 0.36, ph, dk, '#fff4d0');
  const cou = (hx, hy, i, k) => {
    const s = Math.sin(T * 2.1 + i * 2.1 + p.ph) * (p.frozen ? 0 : 0.13), x0 = hx * 0.42, pt = (t) => { const u = 1 - t; return [u * u * x0 + 2 * u * t * (hx * 0.62 - s * 1.6 - (i === 1 ? 0.3 : 0)) + t * t * (hx + s), u * u * 0.15 + 2 * u * t * (hy + 0.55) + t * t * hy]; };
    for (const [e, q] of [[lw * 1.15, INK], [0, k]]) { c.fillStyle = q; for (let j = 0; j <= 22; j++) { const t = j / 22, a = pt(t); circle(c, a[0], a[1], 0.25 - t * 0.08 + e); c.fill(); } } for (let j = 2; j < 11; j++) { const a = pt(j / 11); btEl(c, a[0] + 0.05, a[1] + 0.02, 0.13 - j * 0.004, 0.045); c.fillStyle = be; c.fill(); c.lineWidth = lw * 0.35; c.strokeStyle = shade(be, -0.4); c.stroke(); } if (!bzLite()) for (let j = 2; j < 10; j += 2) { const a = pt(j / 10); btForme(c, () => { c.moveTo(a[0] - 0.14, a[1] - 0.05); c.lineTo(a[0] - 0.36, a[1] - 0.16); c.lineTo(a[0] - 0.16, a[1] + 0.12); }, p.k('#c8e45a'), a[0] - 0.2, a[1], 0.12, lw * 0.6); }
    c.save(); c.translate(hx + s, hy); c.rotate(s * 0.6 + (hx < 0 ? 0.08 : -0.05)); const o = 0.1 + 0.12 * Math.max(0, Math.sin(T * 2.6 + i * 2)); 
    for (const y of [-0.3, -0.05, 0.18]) btForme(c, () => { c.moveTo(-0.18, y + 0.07); c.lineTo(-0.55, y - 0.12); c.lineTo(-0.2, y - 0.16); }, p.k('#c8e45a'), -0.35, y, 0.2, lw * 0.7);
    btForme(c, () => { c.moveTo(-0.15, 0.12); c.lineTo(0.55, 0.12 + o); c.quadraticCurveTo(0.5, 0.32 + o, 0.05, 0.3); }, shade(k, -0.15), 0.2, 0.2, 0.35, lw * 0.9); c.beginPath(); c.moveTo(-0.05, 0.1); c.lineTo(0.55, 0.05); c.lineTo(0.52, 0.14 + o); c.lineTo(0, 0.2); c.closePath(); c.fillStyle = '#5a1230'; c.fill();
    btForme(c, () => { c.moveTo(-0.32, 0.1); c.bezierCurveTo(-0.38, -0.38, 0.12, -0.42, 0.24, -0.22); c.quadraticCurveTo(0.62, -0.2, 0.64, 0.0); c.quadraticCurveTo(0.58, 0.12, 0.1, 0.12); c.quadraticCurveTo(-0.2, 0.25, -0.32, 0.1); }, k, 0.1, -0.1, 0.45, lw * 1.1); for (const x of [0.22, 0.36, 0.5]) fang(c, x, 0.09, 0.075, x > 0.4 ? 0.17 : 0.11, lw * 0.5); for (const x of [-0.15, 0.05]) btForme(c, () => { c.moveTo(x - 0.07, -0.26); c.quadraticCurveTo(x - 0.3, -0.42, x - 0.32, -0.62); c.quadraticCurveTo(x + 0.02, -0.5, x + 0.08, -0.29); }, p.k('#fff0c8'), x - 0.1, -0.4, 0.2, lw * 0.8); btOeil(c, p, 0.1, -0.13, 0.115, '#ffc81a', { tilt: 0.5, lidCol: k }); c.fillStyle = INK; btEl(c, 0.55, -0.08, 0.03, 0.02); c.fill();
    if (!bzLite()) { const t = (T * 0.9 + i * 0.33) % 1; bzGlow(c, 0.6, 0.12, 0.22, '#a6ff4a', 0.6); c.globalAlpha = 1 - t; btEl(c, 0.58 + t * 0.3, 0.16 + t * 0.5, 0.05 + t * 0.03, 0.08); c.fillStyle = '#b6ff5a'; c.fill(); c.globalAlpha = 1; } c.restore();
  };
  cou(0.05, -1.32, 1, p.k('#2f8a5a'));
  btForme(c, () => { c.moveTo(-1.02, 0.35); c.bezierCurveTo(-1.05, -0.25, -0.5, -0.38, 0, -0.32); c.bezierCurveTo(0.6, -0.38, 1.05, -0.15, 1.0, 0.35); c.bezierCurveTo(0.9, 0.9, -0.95, 0.9, -1.02, 0.35); }, col, 0, 0.2, 1, lw * 1.25); if (!bzLite()) { c.strokeStyle = shade(col, -0.4); c.lineWidth = lw * 0.55; for (let y = 0; y < 3; y++) for (let x = 0; x < 7; x++) { c.beginPath(); c.arc(-0.75 + x * 0.24 + (y % 2) * 0.12, -0.08 + y * 0.17, 0.11, 0.25, 2.9); c.stroke(); } } btForme(c, () => c.ellipse(0.12, 0.5, 0.62, 0.27, 0, 0, TAU), be, 0.1, 0.5, 0.6, lw * 0.6); c.strokeStyle = shade(be, -0.3); c.lineWidth = lw * 0.6; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(0.12 + i * 0.2, 0.28 + Math.abs(i) * 0.03); c.quadraticCurveTo(0.16 + i * 0.22, 0.5, 0.12 + i * 0.2, 0.72 - Math.abs(i) * 0.03); } c.stroke();
  cou(-0.82, -0.82, 0, p.k('#58b878')); cou(0.78, -0.72, 2, p.k('#46a868'));
}, { bob: 0.04 });

/* ---- BOSS · Lion d'or : crinière de flammes, armure solaire ---- */
bete('lion', (c, p, col, T, st) => {
  const lw = p.lw, mane = p.k('#d8561a'), or = p.k('#ffc83a'), dk = shade(col, -0.28), be = p.k('#fff2cc'), tq = Math.sin(T * 2.6 + p.ph) * 0.14;
  btMembre(c, -0.95, 0.05, -1.65, 0.35, -1.55, -0.45 + tq, 0.15, col, lw * 1.1); for (let i = 0; i < 3; i++) { c.save(); c.translate(-1.55, -0.45 + tq); c.rotate(-0.35 + i * 0.35 + tq); btForme(c, () => { c.moveTo(-0.13, 0.08); c.quadraticCurveTo(-0.22, -0.26, 0, -0.56 + Math.abs(i - 1) * 0.14); c.quadraticCurveTo(0.22, -0.26, 0.13, 0.08); }, i === 1 ? p.k('#ff9a2a') : mane, 0, -0.2, 0.3, lw * 0.9); c.restore(); }
  btPatte(c, p, -0.78, 0.25, 0.6, 0.27, 1.2, dk, '#fff'); btPatte(c, p, 0.3, 0.28, 0.58, 0.27, 4.3, dk, '#fff');
  btForme(c, () => { c.moveTo(-1.12, 0.05); c.bezierCurveTo(-1.12, -0.5, -0.4, -0.52, 0.2, -0.55); c.bezierCurveTo(0.8, -0.5, 0.8, 0.3, 0.5, 0.48); c.bezierCurveTo(0, 0.7, -1.05, 0.6, -1.12, 0.05); }, col, -0.25, 0, 1, lw * 1.25); btEl(c, -0.35, 0.42, 0.55, 0.13); c.fillStyle = be; c.fill();
  btForme(c, () => { c.moveTo(-0.95, -0.34); c.quadraticCurveTo(-0.4, -0.66, 0.15, -0.58); c.quadraticCurveTo(0.05, -0.2, 0.0, 0.18); c.quadraticCurveTo(-0.35, 0.05, -0.5, 0.22); c.quadraticCurveTo(-0.62, -0.02, -0.95, -0.34); }, p.k('#c8283a'), -0.4, -0.2, 0.6, lw); c.strokeStyle = or; c.lineWidth = 0.07; c.beginPath(); c.moveTo(-0.9, -0.28); c.quadraticCurveTo(-0.6, 0, -0.5, 0.15); c.quadraticCurveTo(-0.3, 0, -0.02, 0.12); c.stroke(); c.save(); c.translate(-0.38, -0.26); for (let i = 0; i < 8; i++) { c.rotate(0.785); c.beginPath(); c.moveTo(-0.04, -0.12); c.lineTo(0, -0.22); c.lineTo(0.04, -0.12); c.closePath(); c.fillStyle = or; c.fill(); } circle(c, 0, 0, 0.12); inked(c, or, lw * 0.7); c.restore();
  btPatte(c, p, -0.55, 0.25, 0.62, 0.3, 4.3, col, '#fff'); btPatte(c, p, 0.55, 0.25, 0.62, 0.3, 1.2, col, '#fff');
  c.save(); c.translate(0.72, -0.38); c.rotate(st * 0.03); bzGlow(c, 0, 0, 1.45, '#ff8a1a', 0.5 + 0.12 * Math.sin(T * 4));
  for (const [n, R, k, o] of [[15, 1.12, shade(mane, -0.2), 0], [14, 0.96, mane, 0.2], [13, 0.8, p.k('#ff9430'), 0.45]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + o, q = R * (1 + Math.sin(T * 5 + i * 1.9 + o * 7) * 0.05); c.save(); c.rotate(a); c.beginPath(); c.moveTo(0.3, -0.2); c.bezierCurveTo(0.65, -0.22, q * 0.8, -0.05, q, 0.1); c.bezierCurveTo(q * 0.75, 0.16, 0.6, 0.2, 0.3, 0.2); c.closePath(); inked(c, k, lw * 0.75); c.restore(); }
  for (const s of [-1, 1]) { btForme(c, () => c.arc(s * 0.42, -0.44, 0.17, 0, TAU), col, s * 0.42, -0.44, 0.17, lw); circle(c, s * 0.42, -0.42, 0.08); c.fillStyle = p.k('#d87a5a'); c.fill(); }
  btForme(c, () => { c.moveTo(0, -0.58); c.bezierCurveTo(0.5, -0.58, 0.6, -0.1, 0.46, 0.18); c.quadraticCurveTo(0.3, 0.52, 0, 0.54); c.quadraticCurveTo(-0.3, 0.52, -0.46, 0.18); c.bezierCurveTo(-0.6, -0.1, -0.5, -0.58, 0, -0.58); }, col, 0, 0, 0.58, lw * 1.1);
  for (const s of [-1, 1]) { btOeil(c, p, 0.04 + s * 0.23, -0.12, 0.14, '#e87a1a', { tilt: s * 0.45 }); c.beginPath(); c.moveTo(0.04 + s * 0.06, -0.2); c.lineTo(0.04 + s * 0.42, -0.36); c.lineTo(0.04 + s * 0.4, -0.27); c.lineTo(0.04 + s * 0.08, -0.12); c.closePath(); c.fillStyle = mane; c.fill(); }
  btForme(c, () => { c.moveTo(0.04, 0.02); c.bezierCurveTo(0.42, 0.0, 0.42, 0.36, 0.2, 0.36); c.lineTo(-0.12, 0.36); c.bezierCurveTo(-0.34, 0.36, -0.34, 0.0, 0.04, 0.02); }, be, 0.04, 0.18, 0.35, lw * 0.6, { ao: '40' }); bzMouth(c, p, 0.04, 0.26, 0.2, 'teeth'); fang(c, -0.09, 0.25, 0.08, 0.15, lw * 0.6); fang(c, 0.17, 0.25, 0.08, 0.15, lw * 0.6); btForme(c, () => { c.moveTo(-0.1, -0.02); c.quadraticCurveTo(0.04, -0.08, 0.18, -0.02); c.quadraticCurveTo(0.12, 0.12, 0.04, 0.14); c.quadraticCurveTo(-0.04, 0.12, -0.1, -0.02); }, p.k('#8a3428'), 0.04, 0.03, 0.14, lw * 0.7); c.fillStyle = shade(be, -0.4); for (const s of [-1, 1]) for (const [x, y] of [[0.2, 0.16], [0.27, 0.22]]) { circle(c, 0.04 + s * x, y, 0.018); c.fill(); }
  btCouronne(c, 0, -0.52, 0.34, lw); c.restore();
}, { bob: 0.07 });

/* ================= Ennemis de base redessinés ================= */
/* ---- Bicéphale : deux gelées soudées qui se chamaillent ---- */
bete('diviseur', (c, p, col, T, st) => {
  const lw = p.lw, w = Math.sin(T * 4 + p.ph) * 0.05, k2 = p.k('#7a8af0');
  const lobe = (s, k) => { const y = -0.1 + s * w; btForme(c, () => { c.moveTo(s * 0.02, -0.28); c.bezierCurveTo(s * 0.2, -0.85 + y, s * 1.1, -0.8 + y, s * 1.12, 0.05 + y); c.bezierCurveTo(s * 1.14, 0.62, s * 0.7, 0.72, s * 0.02, 0.68); }, k, s * 0.55, y, 0.7, lw * 1.1, { hi: 0.7 }); c.save(); c.globalAlpha *= 0.4; btEl(c, s * 0.58, 0.45, 0.36, 0.14); c.fillStyle = '#ffffff'; c.fill(); c.restore(); if (!bzLite()) for (let i = 0; i < 2; i++) { const t = (T * 0.4 + i * 0.5 + (s > 0 ? 0.2 : 0)) % 1; circle(c, s * (0.4 + i * 0.4), 0.4 - t * 0.7, 0.05 + i * 0.02); c.strokeStyle = 'rgba(255,255,255,' + (0.8 - t * 0.7) + ')'; c.lineWidth = lw * 0.5; c.stroke(); } bzGloss(c, s * 0.55 - 0.25, -0.42 + y, 0.17, 0.08, -0.6, 0.9);
    for (const q of [-1, 1]) btOeil(c, p, s * 0.56 + q * 0.2, -0.12 + y, 0.17, s < 0 ? '#5a1a8a' : '#1a2a8a', { fx: 1, lidCol: k, tilt: s < 0 ? q * 0.4 : 0 }); bzMouth(c, p, s * 0.56, 0.2 + y, 0.15, s < 0 ? 'frown' : 'smile'); btForme(c, () => { c.moveTo(s * 0.45, -0.66 + y); c.quadraticCurveTo(s * 0.5, -1.05 + y, s * 0.75 + w, -1.02 + y); c.quadraticCurveTo(s * 0.66, -0.85 + y, s * 0.68, -0.64 + y); }, shade(k, 0.12), s * 0.58, -0.8, 0.2, lw * 0.9); };
  lobe(-1, col); lobe(1, k2); c.strokeStyle = INK; c.lineWidth = lw; c.setLineDash([0.1, 0.08]); c.beginPath(); c.moveTo(0, -0.26); c.quadraticCurveTo(0.08 * Math.sin(T * 5), 0.2, 0, 0.68); c.stroke(); c.setLineDash([]); bzGlow(c, 0, 0.15, 0.45, '#ffffff', 0.35 + 0.15 * Math.sin(T * 6));
}, { bob: 0.14, libre: true });

/* ---- Essaim : frelon de combat, dard d'acier, ailes vibrantes ---- */
bete('essaim', (c, p, col, T) => {
  const lw = p.lw, fl = p.frozen ? 0.3 : Math.sin(T * 60 + p.ph), noir = '#2c1c30'; c.translate(0, -0.15 + (p.frozen ? 0 : Math.sin(T * 6 + p.ph) * 0.08));
  for (const [a, l] of [[-0.9, 1.0], [-0.35, 0.85]]) { c.save(); c.translate(0.05, -0.35); c.rotate(a + fl * 0.22); btEl(c, -0.08, -l * 0.55, 0.24, l * 0.55, -0.2); c.fillStyle = 'rgba(215,240,255,0.72)'; c.fill(); c.lineWidth = lw * 0.9; c.strokeStyle = INK; c.stroke(); c.strokeStyle = 'rgba(90,130,190,0.7)'; c.lineWidth = lw * 0.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(-0.1, -l); c.moveTo(-0.03, -l * 0.3); c.lineTo(-0.24, -l * 0.6); c.stroke(); c.restore(); }
  btForme(c, () => { c.moveTo(-0.95, 0.24); c.lineTo(-1.4, 0.5); c.lineTo(-0.85, 0.45); }, '#dfe6f4', -1.1, 0.4, 0.3, lw * 0.9); const ab = () => { c.moveTo(0.05, -0.22); c.bezierCurveTo(-0.5, -0.52, -1.1, 0.0, -1.05, 0.38); c.bezierCurveTo(-0.8, 0.72, -0.1, 0.6, 0.1, 0.18); }; btForme(c, ab, p.k('#ffc42e'), -0.5, 0.1, 0.65, lw * 1.1); c.save(); c.beginPath(); ab(); c.closePath(); c.clip(); c.strokeStyle = noir; c.lineWidth = 0.16; for (const x of [-0.18, -0.52, -0.86]) { c.beginPath(); c.moveTo(x - 0.05, -0.6); c.quadraticCurveTo(x + 0.12, 0.1, x - 0.12, 0.8); c.stroke(); } c.restore();
  c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = lw * 1.3; c.beginPath(); for (const x of [0.0, 0.18, 0.36]) { c.moveTo(x, 0.2); c.lineTo(x - 0.05, 0.42); c.lineTo(x - 0.16, 0.62); } c.stroke();
  bzFuzz(c, 0.18, -0.05, 0.36, 0.34, 11, 0.12); inked(c, volume(c, 0.18, -0.05, 0.36, p.k('#8a5a2e')), lw); btForme(c, () => c.ellipse(0.62, -0.18, 0.38, 0.36, 0, 0, TAU), p.k('#ffd04a'), 0.62, -0.18, 0.38, lw * 1.1); for (const x of [0.6, 0.82]) { c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); c.moveTo(x, -0.48); c.quadraticCurveTo(x + 0.02, -0.8, x + 0.24, -0.86); c.stroke(); circle(c, x + 0.24, -0.86, 0.065); inked(c, p.k('#ff8a2a'), lw * 0.6); }
  btOeil(c, p, 0.5, -0.2, 0.14, '#d8203a', { tilt: 0.45, lidCol: noir }); btOeil(c, p, 0.8, -0.2, 0.14, '#d8203a', { tilt: 0.45, lidCol: noir }); for (const s of [0, 1]) btForme(c, () => { c.moveTo(0.62 + s * 0.12, 0.08); c.quadraticCurveTo(0.7 + s * 0.2, 0.3, 0.72, 0.34 - s * 0.03); c.quadraticCurveTo(0.6 + s * 0.12, 0.22, 0.54 + s * 0.16, 0.1); }, noir, 0.7, 0.2, 0.14, lw * 0.4);
}, { bob: 0 });

/* ---- Golem de cristal : corps taillé, éclats en orbite ---- */
bete('cristal', (c, p, col, T, st) => {
  const lw = p.lw, F = (q, k) => { c.beginPath(); q.forEach((a, i) => c[i ? 'lineTo' : 'moveTo'](a[0], a[1])); c.closePath(); c.fillStyle = shade(col, k); c.fill(); }, pu = 0.6 + 0.4 * Math.sin(T * 3 + p.ph);
  const ec = (d) => { for (let i = 0; i < 5; i++) { const a = T * 1.3 + i * 1.257; if ((Math.sin(a) > 0) !== d) continue; c.save(); c.translate(Math.cos(a) * 1.25, -0.2 + Math.sin(a) * 0.36); c.rotate(a); c.scale(0.05, 0.05); tkGemme(c, 0, 0, 2.8, p.k('#e0a8ff'), 0); c.restore(); } };
  const eclat = (x, y, w, h, r) => { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w * 0.8, -h * 0.7); c.lineTo(0, -h); c.lineTo(w * 0.8, -h * 0.65); c.lineTo(w, 0); c.closePath(); inked(c, tkLin(c, -w, 0, w, 0, shade(col, 0.6), col, shade(col, -0.4)), lw * 0.9); c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.moveTo(-w * 0.65, 0); c.lineTo(-w * 0.55, -h * 0.65); c.lineTo(0, -h * 0.9); c.lineTo(-w * 0.15, 0); c.closePath(); c.fill(); c.restore(); };
  bzGlow(c, 0, 0, 1.5, col, 0.45); if (!bzLite()) { ec(false); }
  for (const s of [-1, 1]) { const [dx, up] = btPas(p, s > 0 ? 3.1 : 0, 0.14); F([[s * 0.12, 0.4], [s * 0.52, 0.4], [s * 0.56 + dx, 0.9 - up], [s * 0.12 + dx, 0.9 - up]], -0.25); c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); F([[s * 0.16, 0.42], [s * 0.28, 0.42], [s * 0.28 + dx, 0.84 - up], [s * 0.18 + dx, 0.84 - up]], 0.35); }
  for (const [x, y, w, h, r] of [[-0.55, -0.45, 0.16, 0.6, -0.5], [0.55, -0.45, 0.16, 0.55, 0.5], [-0.25, -0.62, 0.17, 0.7, -0.15], [0.22, -0.62, 0.19, 0.85, 0.12]]) eclat(x, y, w, h, r); for (const s of [-1, 1]) { const y = st * s * 0.08; F([[s * 0.72, -0.25 + y], [s * 1.1, -0.35 + y], [s * 1.22, 0.2 + y], [s * 1.0, 0.55 + y], [s * 0.76, 0.3 + y]], s < 0 ? 0.18 : -0.2); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); F([[s * 0.76, -0.2 + y], [s * 1.05, -0.28 + y], [s * 0.95, 0.12 + y]], 0.55); }
  const P = [[-0.38, -0.72], [0.38, -0.72], [0.82, -0.18], [0.6, 0.48], [0, 0.66], [-0.6, 0.48], [-0.82, -0.18]], I = [[-0.2, -0.4], [0.2, -0.4], [0.46, -0.08], [0.32, 0.26], [0, 0.36], [-0.32, 0.26], [-0.46, -0.08]]; const K = [0.55, 0.05, -0.28, -0.42, -0.3, 0.1, 0.72]; P.forEach((a, i) => { const j = (i + 1) % 7; F([a, P[j], I[j], I[i]], K[i]); }); F(I, 0.28); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = lw * 0.45; c.beginPath(); P.forEach((a, i) => { c.moveTo(a[0], a[1]); c.lineTo(I[i][0], I[i][1]); }); c.stroke(); c.beginPath(); P.forEach((a, i) => c[i ? 'lineTo' : 'moveTo'](a[0], a[1])); c.closePath(); c.lineWidth = lw * 1.2; c.strokeStyle = INK; c.stroke();
  for (const s of [-1, 1]) { btOeil(c, p, s * 0.21, -0.13, 0.16, '#ff4ae0', { fx: 1, tilt: s * 0.4 }); } bzMouth(c, p, 0, 0.16, 0.15, 'frown'); bzGlow(c, 0, 0, 0.9, '#ff9aff', 0.25 * pu); if (!bzLite()) ec(true);
}, { bob: 0.06, libre: true });

/* ---- Vautour : grandes ailes frangées, collerette, crâne au bec ---- */
bete('vautour', (c, p, col, T) => {
  const lw = p.lw, fl = p.frozen ? 0.2 : Math.sin(T * 7 + p.ph), dk = shade(col, -0.3), rose = p.k('#f09a8a');
  const aile = (d) => { c.save(); c.translate(-0.05, -0.2); c.rotate(-0.1 + fl * 0.5 + (d ? -0.4 : 0)); for (let i = 5; i >= 0; i--) { c.save(); c.translate(-0.1 - i * 0.1, -0.1 - i * 0.07); c.rotate(0.55 - i * 0.17); btForme(c, () => { c.moveTo(0.05, -0.1); c.quadraticCurveTo(-0.5, -0.25, -0.98 - (5 - Math.abs(i - 3)) * 0.05, 0.0); c.quadraticCurveTo(-0.5, 0.15, 0.05, 0.1); }, i % 2 ? dk : shade(col, d ? -0.4 : -0.12), -0.45, 0, 0.5, lw * 0.8); c.restore(); } btForme(c, () => { c.moveTo(0.25, 0.08); c.bezierCurveTo(0.15, -0.4, -0.35, -0.75, -0.85, -0.7); c.bezierCurveTo(-0.7, -0.35, -0.35, 0.15, 0.25, 0.08); }, d ? dk : col, -0.25, -0.25, 0.5, lw); c.restore(); };
  aile(true); btForme(c, () => { c.moveTo(-0.6, 0.12); c.lineTo(-1.2, 0.18); c.lineTo(-1.1, 0.34); c.lineTo(-1.18, 0.5); c.lineTo(-0.5, 0.45); }, dk, -0.85, 0.32, 0.4, lw); for (const x of [-0.1, 0.18]) { btMembre(c, x, 0.5, x + 0.02, 0.66, x + 0.08, 0.76, 0.09, '#f0b04a', lw * 0.8); c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); for (const a of [-0.1, 0, 0.1]) { c.moveTo(x + 0.08, 0.78); c.lineTo(x + 0.1 + a, 0.9); } c.stroke(); }
  btForme(c, () => { c.moveTo(0.45, -0.25); c.bezierCurveTo(0.7, 0.35, 0.2, 0.65, -0.25, 0.58); c.bezierCurveTo(-0.85, 0.45, -0.75, -0.1, -0.25, -0.25); }, col, -0.1, 0.15, 0.75, lw * 1.1); bzStrands(c, -0.1, 0.18, 0.45, 0.32, 16, shade(col, 0.35), 0.1, lw * 0.5);
  btMembre(c, 0.35, -0.12, 0.75, -0.1, 0.72, -0.5, 0.17, rose, lw); for (const [x, y, q] of [[0.12, -0.16, 0.18], [0.3, -0.05, 0.2], [0.5, -0.08, 0.19], [0.62, -0.2, 0.15], [0.24, -0.26, 0.17], [0.44, -0.24, 0.2]]) { bzFuzz(c, x, y, q, q, 8, 0.2, x * 9); inked(c, volume(c, x, y, q, p.k('#fff4e2')), lw * 0.7); }
  btForme(c, () => c.ellipse(0.78, -0.68, 0.33, 0.3, 0.1, 0, TAU), rose, 0.78, -0.68, 0.33, lw * 1.1); btForme(c, () => { c.moveTo(0.98, -0.82); c.bezierCurveTo(1.35, -0.88, 1.55, -0.6, 1.4, -0.3); c.quadraticCurveTo(1.3, -0.52, 1.0, -0.5); }, p.k('#ffb83a'), 1.2, -0.65, 0.35, lw); btForme(c, () => { c.moveTo(1.0, -0.5); c.lineTo(1.24, -0.5); c.quadraticCurveTo(1.12, -0.36, 0.94, -0.42); }, p.k('#c87a1a'), 1.1, -0.45, 0.15, lw * 0.7); btOeil(c, p, 0.88, -0.74, 0.14, '#e8c01a', { tilt: 0.5, lidCol: shade(rose, -0.2) }); for (let i = 0; i < 3; i++) { c.strokeStyle = INK; c.lineWidth = lw * 1.2; c.beginPath(); c.moveTo(0.62 + i * 0.08, -0.93); c.quadraticCurveTo(0.55 + i * 0.07, -1.1, 0.42 + i * 0.1, -1.14); c.stroke(); }
  aile(false);
}, { bob: 0 });

/* ---- Sanglier : crinière hérissée, défenses, groin fumant ---- */
bete('sanglier', (c, p, col, T, st) => {
  const lw = p.lw, dk = shade(col, -0.32), cr = p.k('#3e2620');
  btMembre(c, -0.95, -0.05, -1.25, -0.2, -1.18, -0.42 + Math.sin(T * 9) * 0.07, 0.07, col, lw); bzFuzz(c, -1.18, -0.5 + Math.sin(T * 9) * 0.07, 0.1, 0.13, 6, 0.3); inked(c, cr, lw * 0.7);
  btPatte(c, p, -0.6, 0.28, 0.5, 0.23, 1.2, dk, '#2a1a20'); btPatte(c, p, 0.3, 0.28, 0.5, 0.23, 4.3, dk, '#2a1a20');
  bzBody(c, () => bzFuzz(c, -0.15, 0.02, 0.88, 0.56, 18, 0.06), col, -0.15, 0, 0.9, lw * 1.15); bzStrands(c, -0.2, 0.05, 0.65, 0.4, 26, shade(col, -0.35), 0.14, lw * 0.6); bzStrands(c, -0.3, -0.12, 0.5, 0.25, 12, shade(col, 0.4), 0.12, lw * 0.5);
  for (let i = 0; i < 9; i++) { const x = -0.85 + i * 0.17, y = -0.34 - Math.sin(i / 8 * 2.6) * 0.2; btForme(c, () => { c.moveTo(x - 0.1, y + 0.12); c.lineTo(x - 0.17, y - 0.26 + Math.sin(T * 6 + i) * 0.03); c.lineTo(x + 0.12, y + 0.06); }, cr, x, y - 0.05, 0.15, lw * 0.8); }
  btPatte(c, p, -0.4, 0.3, 0.5, 0.25, 4.3, col, '#2a1a20'); btPatte(c, p, 0.5, 0.3, 0.5, 0.25, 1.2, col, '#2a1a20');
  c.save(); c.translate(0.72, -0.08); c.rotate(0.08 + st * 0.06); for (const x of [-0.18, 0.12]) { btForme(c, () => { c.moveTo(x - 0.12, -0.3); c.lineTo(x - 0.16, -0.72); c.lineTo(x + 0.16, -0.38); }, col, x, -0.45, 0.22, lw); btForme(c, () => { c.moveTo(x - 0.07, -0.36); c.lineTo(x - 0.1, -0.58); c.lineTo(x + 0.07, -0.4); }, p.k('#e8988a'), x, -0.45, 0.1, 0); }
  bzBody(c, () => bzFuzz(c, 0, 0, 0.5, 0.46, 14, 0.07), col, 0, 0, 0.5, lw * 1.1); btForme(c, () => { c.moveTo(0.18, -0.16); c.quadraticCurveTo(0.6, -0.22, 0.68, 0.05); c.quadraticCurveTo(0.66, 0.36, 0.3, 0.34); c.quadraticCurveTo(0.08, 0.2, 0.18, -0.16); }, p.k('#c98a6a'), 0.4, 0.08, 0.32, lw * 0.8); btForme(c, () => c.ellipse(0.66, 0.06, 0.15, 0.21, 0.1, 0, TAU), p.k('#f4a89a'), 0.66, 0.06, 0.2, lw); c.fillStyle = INK; btEl(c, 0.68, -0.01, 0.04, 0.05); c.fill(); btEl(c, 0.68, 0.13, 0.04, 0.05); c.fill();
  for (const [x, h] of [[0.3, 0.34], [0.48, 0.44]]) btForme(c, () => { c.moveTo(x - 0.08, 0.3); c.quadraticCurveTo(x + 0.02, 0.44, x + 0.2, 0.32 - h * 0.6); c.quadraticCurveTo(x + 0.14, 0.24, x + 0.07, 0.24); }, p.k('#fff6de'), x + 0.05, 0.25, 0.2, lw * 0.8); btOeil(c, p, 0.12, -0.12, 0.14, '#d83a1a', { tilt: 0.55 }); btOeil(c, p, -0.16, -0.1, 0.12, '#d83a1a', { tilt: 0.55 });
  if (!bzLite()) for (let i = 0; i < 2; i++) { const t = (T * 1.5 + i * 0.5) % 1; c.globalAlpha = (1 - t) * 0.7; circle(c, 0.82 + t * 0.4, 0.08 - t * 0.14, 0.05 + t * 0.12); c.fillStyle = '#ffffff'; c.fill(); c.globalAlpha = 1; } c.restore();
}, { bob: 0.12 });
