'use strict';

/* =====================================================================
   BESTIAIRE 2 : créatures des mondes Jungle, Plage, Cirque, Marécage, Savane
   (même style que bestiary.js : outils bz*, contour encre, relief doux).
   Convention : on dessine tourné vers la droite, puis on retourne avec c.scale(f, 1).
   ===================================================================== */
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

Object.assign(ENEMY_ART, {
  /* ---- Singe voltigeur : queue en point d'interrogation, banane à la main ---- */
  singe(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.3), tan = p.k('#f0c890');
    const bob = bz2Bob(p, 0.2);
    c.save(); c.translate(0, -bob); c.scale(f, 1);
    const tw = Math.sin(T * 8 + p.ph) * r * 0.15;
    c.beginPath(); c.moveTo(-r * 0.5, r * 0.3); c.bezierCurveTo(-r * 1.5, r * 0.5, -r * 1.7, -r * 0.5 + tw, -r * 1.1, -r * 0.9 + tw); c.lineWidth = r * 0.34; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke();
    c.lineWidth = r * 0.2; c.strokeStyle = col; c.stroke();
    leg(c, p, -r * 0.3, r * 0.5, r * 0.45, 0, dark); leg(c, p, r * 0.1, r * 0.55, r * 0.42, 2.5, dark);
    const body = () => { c.beginPath(); c.ellipse(-r * 0.05, r * 0.2, r * 0.62, r * 0.55, -0.1, 0, TAU); };
    bzBody(c, body, col, 0, r * 0.2, r * 0.62, lw);
    c.beginPath(); c.ellipse(r * 0.1, r * 0.3, r * 0.34, r * 0.34, 0, 0, TAU); c.fillStyle = tan; c.fill();
    // bras qui se balance, banane
    const sw = p.frozen ? 0 : Math.sin(p.walk * 9) * r * 0.25;
    c.beginPath(); c.moveTo(r * 0.2, r * 0.1); c.lineTo(r * 0.6 + sw, r * 0.55); c.lineWidth = r * 0.3; c.strokeStyle = INK; c.stroke(); c.lineWidth = r * 0.17; c.strokeStyle = col; c.stroke();
    c.save(); c.translate(r * 0.62 + sw, r * 0.5); c.rotate(0.5);
    c.beginPath(); c.moveTo(-r * 0.25, -r * 0.1); c.quadraticCurveTo(0, r * 0.35, r * 0.3, -r * 0.2); c.quadraticCurveTo(0, r * 0.12, -r * 0.25, -r * 0.1); c.closePath(); inked(c, p.k('#ffd93a'), lw * 0.8); c.restore();
    // tête
    for (const sd of [-0.3, 0.95]) bz2Ball(c, r * (0.2 + sd) , -r * 0.62, r * 0.24, col, lw), bz2Ball(c, r * (0.2 + sd), -r * 0.62, r * 0.12, tan, 0);
    const head = () => { c.beginPath(); c.arc(r * 0.4, -r * 0.35, r * 0.55, 0, TAU); };
    bzBody(c, head, col, r * 0.4, -r * 0.35, r * 0.55, lw * 1.1);
    c.beginPath(); c.moveTo(r * 0.12, -r * 0.5); c.quadraticCurveTo(r * 0.4, -r * 0.7, r * 0.68, -r * 0.5); c.quadraticCurveTo(r * 0.95, -r * 0.15, r * 0.7, r * 0.0); c.quadraticCurveTo(r * 0.4, r * 0.2, r * 0.15, -r * 0.05); c.quadraticCurveTo(r * 0.0, -r * 0.3, r * 0.12, -r * 0.5); c.closePath(); c.fillStyle = tan; c.fill();
    bz2Eye(c, p, r * 0.28, -r * 0.45, r * 0.15, '#4a2a10'); bz2Eye(c, p, r * 0.58, -r * 0.45, r * 0.17, '#4a2a10');
    c.fillStyle = INK; circle(c, r * 0.5, -r * 0.2, r * 0.025); c.fill(); circle(c, r * 0.58, -r * 0.2, r * 0.025); c.fill();
    bzMouth(c, p, r * 0.46, -r * 0.08, r * 0.14, 'smile');
    c.restore();
  },

  /* ---- Perroquet pirate : bandana, cache-œil, plumes tropicales ---- */
  perroquet(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    const fl = p.frozen ? 0 : Math.sin(T * 11 + p.ph);
    c.save(); c.translate(0, Math.sin(T * 5 + p.ph) * r * 0.06); c.scale(f, 1);
    bz2Wing(c, -r * 0.1, -r * 0.1, r * 1.5, r * 0.9, -0.9 - fl * 0.7, p.k('#2f8fe0'), lw);
    // queue
    for (const [a, cl] of [[0.3, '#ffd23f'], [0, '#3fa7ff'], [-0.3, '#e8402e']]) { c.save(); c.translate(-r * 0.55, r * 0.35); c.rotate(Math.PI - 0.2 + a); c.beginPath(); c.ellipse(r * 0.55, 0, r * 0.6, r * 0.16, 0, 0, TAU); inked(c, p.k(cl), lw * 0.8); c.restore(); }
    const body = () => { c.beginPath(); c.ellipse(0, r * 0.15, r * 0.52, r * 0.68, 0.25, 0, TAU); };
    bzBody(c, body, col, 0, r * 0.15, r * 0.6, lw);
    c.beginPath(); c.ellipse(r * 0.12, r * 0.3, r * 0.3, r * 0.42, 0.25, 0, TAU); c.fillStyle = p.k('#ff8a6a'); c.fill();
    bz2Wing(c, -r * 0.05, 0, r * 1.5, r * 0.9, -0.5 + fl * 0.7, p.k('#2f8fe0'), lw);
    for (const o of [0.2, 0.55, 0.9]) { c.beginPath(); c.moveTo(r * (0.0 + o * 0.9), -r * 0.2); c.lineTo(r * (0.15 + o * 1.1), -r * 0.45 * (1 + fl * 0.3)); c.strokeStyle = p.k('#ffd23f'); c.lineWidth = r * 0.1; c.lineCap = 'round'; c.stroke(); }
    const head = () => { c.beginPath(); c.arc(r * 0.42, -r * 0.58, r * 0.4, 0, TAU); };
    bzBody(c, head, col, r * 0.42, -r * 0.58, r * 0.4, lw);
    // bandana
    c.beginPath(); c.moveTo(r * 0.04, -r * 0.62); c.quadraticCurveTo(r * 0.42, -r * 1.12, r * 0.8, -r * 0.7); c.lineTo(r * 0.78, -r * 0.55); c.quadraticCurveTo(r * 0.42, -r * 0.82, r * 0.06, -r * 0.5); c.closePath(); inked(c, p.k('#222a4a'), lw * 0.8);
    c.fillStyle = '#fff'; for (const x of [0.2, 0.42, 0.62]) { circle(c, r * x, -r * 0.82, r * 0.03); c.fill(); }
    c.beginPath(); c.moveTo(r * 0.06, -r * 0.55); c.lineTo(-r * 0.3, -r * 0.4 + Math.sin(T * 9) * r * 0.05); c.lineTo(-r * 0.2, -r * 0.62); c.closePath(); inked(c, p.k('#222a4a'), lw * 0.7);
    // bec crochu
    c.beginPath(); c.moveTo(r * 0.62, -r * 0.7); c.quadraticCurveTo(r * 1.25, -r * 0.75, r * 1.05, -r * 0.25); c.quadraticCurveTo(r * 0.95, -r * 0.45, r * 0.66, -r * 0.42); c.closePath(); inked(c, p.k('#ffcf3a'), lw);
    bz2Eye(c, p, r * 0.48, -r * 0.6, r * 0.15, '#222');
    c.beginPath(); c.arc(r * 0.48, -r * 0.6, r * 0.2, 0, TAU); c.fillStyle = 'rgba(0,0,0,0.0)'; c.fill();
    c.restore();
  },

  /* ---- Crabe cuirassé : carapace tachetée, grosses pinces, yeux sur tiges ---- */
  crabe(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.35);
    const wk = p.frozen ? 0 : Math.sin(p.walk * 11);
    c.save(); c.translate(0, -bz2Bob(p, 0.06));
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
      const x = sd * r * (0.5 + i * 0.28), s = Math.sin(p.walk * 11 + i * 2 + (sd > 0 ? 1.5 : 0)) * r * 0.12;
      c.beginPath(); c.moveTo(x * 0.6, r * 0.3); c.lineTo(x * 1.15 + s, r * 0.6); c.lineTo(x * 1.1 + s, r * 0.95); c.lineWidth = r * 0.2; c.strokeStyle = INK; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.lineWidth = r * 0.1; c.strokeStyle = dark; c.stroke();
    }
    for (const sd of [-1, 1]) {                           // pinces levées
      const up = Math.sin(T * 5 + p.ph + sd) * 0.15;
      c.save(); c.translate(sd * r * 0.95, -r * 0.1); c.rotate(-sd * (0.5 + up));
      c.beginPath(); c.moveTo(0, r * 0.1); c.lineTo(0, -r * 0.4); c.lineWidth = r * 0.22; c.strokeStyle = INK; c.stroke(); c.lineWidth = r * 0.1; c.strokeStyle = col; c.stroke();
      for (const o of [-1, 1]) { c.beginPath(); c.moveTo(0, -r * 0.35); c.quadraticCurveTo(o * r * 0.55, -r * 0.75, o * r * 0.1, -r * 1.0); c.quadraticCurveTo(o * r * 0.1, -r * 0.7, 0, -r * 0.5); c.closePath(); inked(c, p.k('#f26a3a'), lw * 0.9); }
      c.restore();
    }
    const shell = () => { c.beginPath(); c.ellipse(0, r * 0.1, r * 1.0, r * 0.68, 0, 0, TAU); };
    bzBody(c, shell, col, 0, r * 0.1, r * 0.95, lw * 1.1);
    c.save(); shell(); c.clip(); c.fillStyle = 'rgba(255,230,200,0.5)';
    for (const [x, y, s] of [[-0.5, 0.1, 0.1], [0.4, 0.25, 0.12], [0.0, 0.45, 0.08], [-0.15, -0.2, 0.07], [0.62, -0.1, 0.07]]) { circle(c, x * r, y * r, s * r); c.fill(); }
    c.restore();
    for (const sd of [-1, 1]) {                           // yeux sur tiges
      c.beginPath(); c.moveTo(sd * r * 0.22, -r * 0.3); c.lineTo(sd * r * 0.28, -r * 0.65); c.lineWidth = r * 0.12; c.strokeStyle = INK; c.stroke();
      c.lineWidth = r * 0.05; c.strokeStyle = col; c.stroke();
      bz2Eye(c, p, sd * r * 0.28, -r * 0.75, r * 0.2, '#222', 1);
    }
    bzMouth(c, p, 0, r * 0.12, r * 0.2, 'teeth');
    c.restore();
  },

  /* ---- Mouette pillarde : bec à pièce d'or, ailes larges ---- */
  mouette(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    const fl = p.frozen ? 0 : Math.sin(T * 10 + p.ph);
    c.save(); c.translate(0, Math.sin(T * 4 + p.ph) * r * 0.08); c.scale(f, 1);
    bz2Wing(c, -r * 0.1, -r * 0.1, r * 1.7, r * 1.0, -0.8 - fl * 0.8, p.k('#c9d3e0'), lw);
    c.beginPath(); c.moveTo(-r * 0.5, r * 0.15); c.lineTo(-r * 1.15, r * 0.05); c.lineTo(-r * 1.1, r * 0.4); c.closePath(); inked(c, p.k('#e6edf5'), lw * 0.8);
    const body = () => { c.beginPath(); c.ellipse(0, r * 0.15, r * 0.7, r * 0.45, -0.12, 0, TAU); };
    bzBody(c, body, col, 0, r * 0.15, r * 0.7, lw);
    bz2Wing(c, 0, 0, r * 1.7, r * 1.0, -0.2 + fl * 0.8, p.k('#aeb9c8'), lw);
    c.beginPath(); c.moveTo(r * 1.5 * 0.4, 0); c.strokeStyle = 'rgba(0,0,0,0)'; c.stroke();
    const head = () => { c.beginPath(); c.arc(r * 0.6, -r * 0.2, r * 0.36, 0, TAU); };
    bzBody(c, head, col, r * 0.6, -r * 0.2, r * 0.36, lw);
    c.beginPath(); c.moveTo(r * 0.88, -r * 0.3); c.lineTo(r * 1.3, -r * 0.15); c.lineTo(r * 0.9, -r * 0.05); c.closePath(); inked(c, p.k('#ffa21f'), lw * 0.9);
    c.save(); c.translate(r * 1.15, r * 0.0); c.beginPath(); c.arc(0, 0, r * 0.14, 0, TAU); inked(c, bzMetal(c, 0, r * 0.14, '#ffc83d'), lw * 0.7); c.restore();
    bz2Eye(c, p, r * 0.62, -r * 0.27, r * 0.14, '#222');
    c.beginPath(); c.moveTo(r * 0.5, -r * 0.45); c.quadraticCurveTo(r * 0.64, -r * 0.5, r * 0.78, -r * 0.4); c.strokeStyle = INK; c.lineWidth = lw * 0.8; c.stroke();
    c.restore();
  },

  /* ---- Clown farceur : perruque arc-en-ciel, nez rouge, chaussures géantes ---- */
  clown(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    const hop = bz2Bob(p, 0.22), sq = 1 + 0.06 * (1 - hop / (r * 0.22 || 1));
    c.save(); c.translate(0, -hop);
    for (const [x, s] of [[-0.35, 0], [0.35, 3]]) {         // godasses
      c.save(); c.translate(x * r, r * 0.85); const sw = p.frozen ? 0 : Math.sin(p.walk * 9 + s) * r * 0.1;
      c.beginPath(); c.ellipse(f * r * 0.15 + sw, 0, r * 0.45, r * 0.2, 0, 0, TAU); inked(c, p.k('#ffd23f'), lw); c.fillStyle = '#e8402e'; circle(c, f * r * 0.4 + sw, 0, r * 0.07); c.fill(); c.restore();
    }
    c.save(); c.scale(1 / sq, sq);
    const body = () => { c.beginPath(); c.ellipse(0, r * 0.3, r * 0.78, r * 0.68, 0, 0, TAU); };
    bzBody(c, body, col, 0, r * 0.3, r * 0.75, lw);
    c.save(); body(); c.clip();
    for (const [x, y, cl] of [[-0.4, 0.1, '#ffd23f'], [0.3, 0.0, '#3fa7ff'], [0.0, 0.55, '#ffd23f'], [-0.5, 0.6, '#3fa7ff'], [0.55, 0.5, '#ffd23f']]) { c.fillStyle = cl; circle(c, x * r, y * r + r * 0.2, r * 0.17); c.fill(); }
    c.restore();
    c.beginPath(); c.moveTo(-r * 0.3, -r * 0.3); c.lineTo(0, r * 0.05); c.lineTo(r * 0.3, -r * 0.3); c.closePath(); inked(c, '#fff', lw * 0.8);   // collerette
    for (const sd of [-1, 1]) { circle(c, sd * r * 0.25, -r * 0.28, r * 0.17); inked(c, '#fff', lw * 0.7); }
    // tête
    const wig = Math.sin(T * 6 + p.ph) * 0.05;
    for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.55 + wig; bz2Ball(c, Math.cos(a) * r * 0.62, -r * 0.72 + Math.sin(a) * r * 0.5, r * 0.26, ['#ff5a6a', '#ffd23f', '#6fe08a', '#3fa7ff', '#c46bd6'][i], lw * 0.8); }
    const head = () => { c.beginPath(); c.arc(0, -r * 0.62, r * 0.52, 0, TAU); };
    bzBody(c, head, p.k('#fff0e0'), 0, -r * 0.62, r * 0.5, lw * 1.1);
    // maquillage et visage
    c.fillStyle = 'rgba(70,160,255,0.85)'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.3, -r * 0.88); c.lineTo(sd * r * 0.14, -r * 0.7); c.lineTo(sd * r * 0.42, -r * 0.7); c.closePath(); c.fill(); }
    bz2Eye(c, p, -r * 0.2, -r * 0.7, r * 0.14, '#2a6ac8', 1); bz2Eye(c, p, r * 0.2, -r * 0.7, r * 0.14, '#2a6ac8', 1);
    bz2Ball(c, 0, -r * 0.52, r * 0.14, '#ff3b4a', lw * 0.8);
    c.beginPath(); c.moveTo(-r * 0.3, -r * 0.4); c.quadraticCurveTo(0, -r * 0.18, r * 0.3, -r * 0.4); c.quadraticCurveTo(0, -r * 0.3, -r * 0.3, -r * 0.4); c.closePath(); inked(c, '#e8223a', lw * 0.8);
    c.restore(); c.restore();
  },

  /* ---- Jongleur : costume rayé, chapeau haut-de-forme, balles en orbite ---- */
  jongleur(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, -bz2Bob(p, 0.12));
    leg(c, p, -r * 0.25, r * 0.55, r * 0.5, 0, '#2a1d3f'); leg(c, p, r * 0.25, r * 0.55, r * 0.5, 3, '#2a1d3f');
    const body = () => { roundRect(c, -r * 0.6, -r * 0.2, r * 1.2, r * 0.95, r * 0.4); };
    c.beginPath(); body(); bzBody(c, () => { c.beginPath(); roundRect(c, -r * 0.6, -r * 0.2, r * 1.2, r * 0.95, r * 0.4); }, col, 0, r * 0.3, r * 0.7, lw);
    c.save(); c.beginPath(); roundRect(c, -r * 0.6, -r * 0.2, r * 1.2, r * 0.95, r * 0.4); c.clip(); c.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = -3; i <= 3; i += 2) c.fillRect(i * r * 0.2 - r * 0.07, -r * 0.3, r * 0.14, r * 1.2); c.restore();
    const head = () => { c.beginPath(); c.arc(0, -r * 0.55, r * 0.46, 0, TAU); };
    bzBody(c, head, p.k('#ffe2c4'), 0, -r * 0.55, r * 0.46, lw);
    bz2Eye(c, p, -r * 0.17, -r * 0.55, r * 0.13, '#3a6a2a', 1); bz2Eye(c, p, r * 0.17, -r * 0.55, r * 0.13, '#3a6a2a', 1);
    c.beginPath(); c.moveTo(-r * 0.3, -r * 0.4); c.quadraticCurveTo(0, -r * 0.2, r * 0.3, -r * 0.4); c.quadraticCurveTo(0, -r * 0.3, -r * 0.3, -r * 0.4); c.closePath(); inked(c, '#2a1d3f', lw * 0.7);   // moustache
    // chapeau
    c.beginPath(); c.ellipse(0, -r * 0.92, r * 0.62, r * 0.14, 0, 0, TAU); inked(c, '#2a1d3f', lw);
    c.beginPath(); roundRect(c, -r * 0.38, -r * 1.55, r * 0.76, r * 0.66, r * 0.08); inked(c, volume(c, 0, -r * 1.2, r * 0.4, '#3a2a5a', 0.3), lw);
    c.fillStyle = '#e8402e'; c.fillRect(-r * 0.38, -r * 1.08, r * 0.76, r * 0.14);
    // bras + balles qui tournent
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.55, r * 0.05); c.lineTo(sd * r * 0.85, -r * 0.45); c.lineWidth = r * 0.26; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.14; c.strokeStyle = col; c.stroke(); }
    for (let i = 0; i < 3; i++) { const a = T * 4 + i * 2.094; bz2Ball(c, Math.cos(a) * r * 0.85, -r * 1.0 + Math.sin(a) * r * 0.4 - r * 0.2, r * 0.17, ['#ff5a6a', '#ffd23f', '#6fe08a'][i], lw * 0.8); }
    c.restore();
  },

  /* ---- Rainette bondissante : grands yeux, longue langue ---- */
  grenouille(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    const hop = bz2Bob(p, 0.5), air = hop > r * 0.1;
    c.save(); c.translate(0, -hop); c.scale(f, 1);
    c.save(); c.translate(-r * 0.3, r * 0.5); c.rotate(air ? 0.3 : -0.5);   // cuisses
    c.beginPath(); c.ellipse(0, 0, r * 0.5, r * 0.28, 0, 0, TAU); inked(c, shade(col, -0.15), lw);
    c.beginPath(); c.ellipse(-r * 0.4, r * 0.15, r * 0.34, r * 0.1, 0, 0, TAU); inked(c, shade(col, -0.15), lw * 0.8); c.restore();
    const body = () => { c.beginPath(); c.ellipse(0, r * 0.15, r * 0.82, r * 0.62, 0.05, 0, TAU); };
    bzBody(c, body, col, 0, r * 0.15, r * 0.75, lw);
    c.beginPath(); c.ellipse(r * 0.15, r * 0.4, r * 0.55, r * 0.34, 0, 0, TAU); c.fillStyle = p.k('#f4ffd0'); c.fill();
    c.fillStyle = shade(col, -0.3); for (const [x, y] of [[-0.5, -0.1], [-0.2, -0.3], [-0.65, 0.2]]) { circle(c, x * r, y * r, r * 0.07); c.fill(); }
    c.beginPath(); c.moveTo(r * 0.4, r * 0.25); c.lineTo(r * 0.75, r * 0.7); c.lineWidth = r * 0.2; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.1; c.strokeStyle = col; c.stroke();
    for (const [x, s] of [[0.28, 0.85], [0.68, 1]]) { bz2Ball(c, r * x, -r * 0.42, r * 0.3 * s, col, lw); bz2Eye(c, p, r * x + r * 0.02, -r * 0.44, r * 0.2 * s, '#e0a020'); }
    c.beginPath(); c.moveTo(r * 0.2, -r * 0.0); c.quadraticCurveTo(r * 0.7, r * 0.18, r * 1.0, -r * 0.02); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
    if (!bzLite() && (T * 0.7 + p.ph) % 3 < 0.35) { c.beginPath(); c.moveTo(r * 0.95, r * 0.0); c.quadraticCurveTo(r * 1.5, -r * 0.2, r * 1.7, -r * 0.5); c.lineWidth = r * 0.14; c.strokeStyle = INK; c.stroke(); c.lineWidth = r * 0.07; c.strokeStyle = '#ff6a8a'; c.stroke(); }
    bzBlush(c, r * 0.8, r * 0.1, r * 0.15);
    c.restore();
  },

  /* ---- Crapaud des marais : verrues, poche à poison, bave verte ---- */
  crapaud(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, -bz2Bob(p, 0.08)); c.scale(f, 1);
    leg(c, p, -r * 0.5, r * 0.55, r * 0.4, 0, shade(col, -0.3)); leg(c, p, r * 0.3, r * 0.6, r * 0.38, 2.6, shade(col, -0.3));
    const body = () => { c.beginPath(); c.ellipse(0, r * 0.1, r * 0.98, r * 0.78, 0, 0, TAU); };
    bzBody(c, body, col, 0, r * 0.1, r * 0.9, lw * 1.1);
    c.beginPath(); c.ellipse(r * 0.25, r * 0.45, r * 0.6, r * 0.34, 0, 0, TAU); c.fillStyle = p.k('#d9d98a'); c.fill();
    const pulse = 1 + Math.sin(T * 4 + p.ph) * 0.12;
    c.beginPath(); c.ellipse(r * 0.5, r * 0.2, r * 0.3 * pulse, r * 0.2 * pulse, 0, 0, TAU); inked(c, p.k('#b6e05a'), lw * 0.8);
    for (const [x, y, s] of [[-0.55, -0.2, 0.14], [-0.2, -0.45, 0.12], [-0.7, 0.15, 0.1], [0.05, -0.15, 0.1], [-0.4, 0.3, 0.09]]) { c.beginPath(); c.arc(x * r, y * r, s * r, 0, TAU); inked(c, shade(col, -0.18), lw * 0.7); }
    for (const x of [0.2, 0.75]) { c.beginPath(); c.arc(r * x, -r * 0.55, r * 0.28, 0, TAU); inked(c, shade(col, -0.05), lw); bz2Eye(c, p, r * x + r * 0.02, -r * 0.57, r * 0.19, '#f0b020'); c.fillStyle = INK; c.fillRect(r * x - r * 0.03, -r * 0.7, r * 0.06, r * 0.26); }
    bzMouth(c, p, r * 0.5, r * 0.05, r * 0.3, 'frown');
    if (!bzLite() && !p.frozen) for (let i = 0; i < 3; i++) { const t = (T * 0.8 + i / 3) % 1; c.fillStyle = 'rgba(160,230,90,' + (0.7 - t * 0.7) + ')'; circle(c, r * (0.2 + i * 0.3), -r * 0.9 - t * r * 0.6, r * (0.07 + t * 0.07)); c.fill(); }
    c.restore();
  },

  /* ---- Hyène rieuse : pelage tacheté, grandes oreilles, grand sourire ---- */
  hyene(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.35);
    c.save(); c.translate(0, -bz2Bob(p, 0.14)); c.scale(f, 1);
    leg(c, p, -r * 0.6, r * 0.45, r * 0.5, 0, dark); leg(c, p, -r * 0.3, r * 0.5, r * 0.46, 2, dark);
    c.beginPath(); c.moveTo(-r * 0.8, r * 0.0); c.quadraticCurveTo(-r * 1.3, r * 0.35 + Math.sin(T * 9) * r * 0.1, -r * 1.2, r * 0.7); c.lineWidth = r * 0.3; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.16; c.strokeStyle = dark; c.stroke();
    const body = () => { c.beginPath(); c.moveTo(-r * 0.85, r * 0.55); c.quadraticCurveTo(-r * 1.0, -r * 0.1, -r * 0.4, -r * 0.35); c.quadraticCurveTo(r * 0.2, -r * 0.45, r * 0.6, -r * 0.1); c.quadraticCurveTo(r * 0.75, r * 0.3, r * 0.5, r * 0.55); c.closePath(); };
    bzBody(c, body, col, -r * 0.1, r * 0.1, r * 0.8, lw);
    c.save(); body(); c.clip(); c.fillStyle = dark; for (const [x, y, s] of [[-0.6, 0.15, 0.1], [-0.3, 0.0, 0.12], [-0.1, 0.3, 0.09], [0.1, -0.05, 0.1], [-0.75, 0.4, 0.08]]) { circle(c, x * r, y * r, s * r); c.fill(); } c.restore();
    c.beginPath(); c.moveTo(-r * 0.7, -r * 0.2); for (let i = 0; i < 5; i++) c.lineTo(-r * 0.7 + i * r * 0.28 + r * 0.14, -r * 0.55 - (i % 2) * r * 0.05); c.lineTo(r * 0.4, -r * 0.25); c.closePath(); inked(c, dark, lw * 0.8);   // crinière
    leg(c, p, r * 0.2, r * 0.5, r * 0.5, Math.PI, dark); leg(c, p, r * 0.45, r * 0.45, r * 0.46, Math.PI + 2, dark);
    for (const [x, s] of [[0.3, 1], [0.78, 0.85]]) { c.beginPath(); c.arc(r * x, -r * 0.82, r * 0.3 * s, 0, TAU); inked(c, col, lw); c.beginPath(); c.arc(r * x, -r * 0.8, r * 0.16 * s, 0, TAU); c.fillStyle = '#2a1d3f'; c.fill(); }
    const head = () => { c.beginPath(); c.ellipse(r * 0.6, -r * 0.3, r * 0.5, r * 0.42, 0.1, 0, TAU); };
    bzBody(c, head, col, r * 0.6, -r * 0.3, r * 0.5, lw);
    c.beginPath(); c.ellipse(r * 1.0, -r * 0.12, r * 0.36, r * 0.3, 0.1, 0, TAU); inked(c, shade(col, 0.15), lw * 0.9);
    bz2Ball(c, r * 1.3, -r * 0.2, r * 0.1, '#2a1d3f', 0);
    bzMouth(c, p, r * 0.95, r * 0.0, r * 0.28, 'teeth');
    bz2Eye(c, p, r * 0.52, -r * 0.42, r * 0.14, '#d08a20'); bz2Eye(c, p, r * 0.82, -r * 0.42, r * 0.16, '#d08a20');
    c.restore();
  },

  /* ---- Rhinocéros : plaques blindées, corne polie, poussière aux sabots ---- */
  rhino(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.3);
    c.save(); c.translate(-r * 0.4, -bz2Bob(p, 0.05)); c.scale(f, 1);
    if (!bzLite() && !p.frozen) for (let i = 0; i < 3; i++) { const t = (T * 1.2 + i / 3) % 1; c.fillStyle = 'rgba(210,190,150,' + (0.5 - t * 0.5) + ')'; circle(c, -r * (0.9 + t * 0.8), r * 0.85 - t * r * 0.3, r * (0.12 + t * 0.15)); c.fill(); }
    for (const [x, ph] of [[-0.65, 0], [-0.25, 2], [0.35, Math.PI], [0.75, Math.PI + 2]]) leg(c, p, x * r, r * 0.45, r * 0.5, ph, dark);
    const body = () => { c.beginPath(); c.moveTo(-r * 1.1, r * 0.55); c.quadraticCurveTo(-r * 1.25, -r * 0.5, -r * 0.4, -r * 0.7); c.quadraticCurveTo(r * 0.4, -r * 0.75, r * 0.85, -r * 0.35); c.quadraticCurveTo(r * 1.1, r * 0.1, r * 0.9, r * 0.55); c.closePath(); };
    bzBody(c, body, col, -r * 0.1, -r * 0.05, r * 1.05, lw * 1.1);
    c.save(); body(); c.clip(); c.strokeStyle = 'rgba(40,30,50,0.35)'; c.lineWidth = lw * 0.8;
    for (const x of [-0.8, -0.35, 0.1, 0.5]) { c.beginPath(); c.moveTo(r * x, -r * 0.8); c.quadraticCurveTo(r * (x + 0.15), 0, r * (x - 0.05), r * 0.6); c.stroke(); } c.restore();
    c.beginPath(); c.moveTo(-r * 1.1, r * 0.1); c.lineTo(-r * 1.3, r * 0.3); c.lineTo(-r * 1.15, r * 0.35); c.closePath(); inked(c, dark, lw * 0.7);
    const head = () => { c.beginPath(); c.moveTo(r * 0.6, -r * 0.55); c.quadraticCurveTo(r * 1.2, -r * 0.6, r * 1.55, -r * 0.1); c.quadraticCurveTo(r * 1.55, r * 0.35, r * 1.1, r * 0.4); c.quadraticCurveTo(r * 0.7, r * 0.35, r * 0.6, -r * 0.1); c.closePath(); };
    bzBody(c, head, col, r * 1.05, -r * 0.1, r * 0.6, lw);
    c.beginPath(); c.moveTo(r * 1.35, -r * 0.2); c.quadraticCurveTo(r * 1.5, -r * 0.8, r * 1.9, -r * 0.95); c.quadraticCurveTo(r * 1.75, -r * 0.5, r * 1.6, -r * 0.1); c.closePath(); inked(c, p.k('#f3e6c8'), lw);
    c.beginPath(); c.moveTo(r * 0.95, -r * 0.5); c.lineTo(r * 0.85, -r * 0.95); c.lineTo(r * 1.1, -r * 0.55); c.closePath(); inked(c, col, lw * 0.8);
    bz2Eye(c, p, r * 1.0, -r * 0.2, r * 0.13, '#3a2a10');
    c.fillStyle = INK; circle(c, r * 1.48, r * 0.2, r * 0.05); c.fill();
    c.beginPath(); c.moveTo(r * 1.2, r * 0.25); c.quadraticCurveTo(r * 1.0, r * 0.3, r * 0.85, r * 0.2); c.strokeStyle = INK; c.lineWidth = lw * 0.8; c.stroke();
    c.restore();
  },

  /* ---- BOSS · Roi Gorille : dos argenté, couronne de lianes, tambourine sa poitrine ---- */
  gorille(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), rage = p.e && p.e.rage;
    const sw = p.frozen ? 0 : Math.sin(p.walk * 6) * r * 0.1;
    c.save(); c.translate(0, -bz2Bob(p, 0.05));
    leg(c, p, -r * 0.45, r * 0.65, r * 0.4, 0, shade(col, -0.3)); leg(c, p, r * 0.45, r * 0.65, r * 0.4, 3, shade(col, -0.3));
    const arm = (sd) => { c.beginPath(); c.moveTo(sd * r * 0.75, -r * 0.3); c.quadraticCurveTo(sd * r * 1.4, r * 0.1, sd * r * (1.1 + (sd > 0 ? 0 : 0)), r * 0.7 + sw * sd); c.lineWidth = r * 0.62; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.46; c.strokeStyle = col; c.stroke(); circle(c, sd * r * 1.1, r * 0.72 + sw * sd, r * 0.3); inked(c, shade(col, -0.05), lw); };
    arm(-1);
    const body = () => { c.beginPath(); c.moveTo(-r * 0.9, r * 0.7); c.quadraticCurveTo(-r * 1.15, -r * 0.5, -r * 0.5, -r * 0.8); c.quadraticCurveTo(0, -r * 0.95, r * 0.5, -r * 0.8); c.quadraticCurveTo(r * 1.15, -r * 0.5, r * 0.9, r * 0.7); c.closePath(); };
    bzBody(c, body, col, 0, -r * 0.1, r * 1.1, lw * 1.3);
    c.save(); body(); c.clip(); c.fillStyle = p.k('#c9ced8'); c.beginPath(); c.ellipse(0, -r * 0.55, r * 0.9, r * 0.4, 0, 0, TAU); c.fill(); c.restore();   // dos argenté
    c.beginPath(); c.ellipse(0, r * 0.15, r * 0.55, r * 0.5, 0, 0, TAU); inked(c, p.k('#6a6a78'), lw);
    arm(1);
    for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * r * 0.5, -r * 0.62, r * 0.14, 0, TAU); inked(c, col, lw * 0.8); }
    const head = () => { c.beginPath(); c.ellipse(0, -r * 0.62, r * 0.5, r * 0.45, 0, 0, TAU); };
    bzBody(c, head, col, 0, -r * 0.62, r * 0.5, lw * 1.1);
    c.beginPath(); c.ellipse(0, -r * 0.5, r * 0.34, r * 0.28, 0, 0, TAU); c.fillStyle = p.k('#8a6a50'); c.fill();
    for (const sd of [-1, 1]) bz2Eye(c, p, sd * r * 0.2, -r * 0.7, r * 0.12, rage ? '#ff3030' : '#3a1a10', 1);
    c.strokeStyle = INK; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(-r * 0.36, -r * (rage ? 0.88 : 0.82)); c.lineTo(-r * 0.08, -r * 0.76); c.moveTo(r * 0.36, -r * (rage ? 0.88 : 0.82)); c.lineTo(r * 0.08, -r * 0.76); c.stroke();
    bzMouth(c, p, 0, -r * 0.38, r * 0.18, rage ? 'teeth' : 'frown');
    // couronne de lianes et feuilles
    for (let i = 0; i < 7; i++) { const a = -Math.PI + 0.3 + i * 0.4; c.save(); c.translate(Math.cos(a) * r * 0.5, -r * 0.82 + Math.sin(a) * r * 0.2); c.rotate(a + 1.6); c.beginPath(); c.ellipse(0, -r * 0.1, r * 0.08, r * 0.2, 0, 0, TAU); inked(c, i % 2 ? '#4cc24a' : '#2f9a3a', lw * 0.7); c.restore(); }
    c.beginPath(); c.arc(0, -r * 0.62, r * 0.52, Math.PI * 1.06, Math.PI * 1.94); c.strokeStyle = '#ffd23f'; c.lineWidth = r * 0.07; c.stroke();
    if (rage && !bzLite()) bzGlow(c, 0, -r * 0.4, r * 1.4, '#ff3030', 0.35);
    c.restore();
  },

  /* ---- BOSS · Kraken des sables : tentacules, ventouses, œil unique géant ---- */
  kraken(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, -bz2Bob(p, 0.04));
    for (let i = 0; i < 6; i++) {                          // tentacules
      const sd = i < 3 ? -1 : 1, k = (i % 3) + 1, ph = T * 3 + i * 1.3 + p.ph, w = Math.sin(ph) * r * 0.2;
      c.beginPath(); c.moveTo(sd * r * 0.3 * k * 0.6, r * 0.2);
      c.bezierCurveTo(sd * r * (0.5 + k * 0.3), r * 0.8 + w, sd * r * (0.9 + k * 0.25) + w, r * 0.9, sd * r * (1.15 + k * 0.2), r * (0.4 - 0.12 * k) + w);
      c.lineWidth = r * 0.36; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.22; c.strokeStyle = shade(col, i % 2 ? -0.1 : 0.05); c.stroke();
      c.fillStyle = '#ffd9e6'; circle(c, sd * r * (0.62 + k * 0.28), r * 0.78 + w * 0.5, r * 0.05); c.fill();
    }
    const body = () => { c.beginPath(); c.moveTo(-r * 0.85, r * 0.3); c.bezierCurveTo(-r * 1.0, -r * 1.2, r * 1.0, -r * 1.2, r * 0.85, r * 0.3); c.quadraticCurveTo(0, r * 0.55, -r * 0.85, r * 0.3); c.closePath(); };
    bzBody(c, body, col, 0, -r * 0.35, r * 1.0, lw * 1.3);
    c.save(); body(); c.clip(); c.fillStyle = 'rgba(255,255,255,0.28)'; for (const [x, y, s] of [[-0.5, -0.7, 0.1], [0.4, -0.75, 0.12], [0.1, -0.95, 0.08], [0.6, -0.4, 0.07], [-0.2, -0.5, 0.09]]) { circle(c, x * r, y * r, s * r); c.fill(); } c.restore();
    // œil unique
    c.beginPath(); c.ellipse(0, -r * 0.3, r * 0.42, r * 0.34, 0, 0, TAU); inked(c, '#fff8e8', lw);
    bzEye(c, p, 0, -r * 0.3, r * 0.3, { w: 1.2, iris: '#6a1a8a', lidCol: col });
    c.strokeStyle = INK; c.lineWidth = lw * 1.3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-r * 0.5, -r * 0.68); c.lineTo(r * 0.0, -r * 0.6); c.lineTo(r * 0.5, -r * 0.68); c.stroke();
    // chapeau de marin à pompon posé en haut
    c.beginPath(); c.ellipse(0, -r * 0.98, r * 0.4, r * 0.12, 0, 0, TAU); inked(c, '#f5f5f5', lw * 0.8);
    c.beginPath(); c.moveTo(-r * 0.3, -r * 1.0); c.quadraticCurveTo(0, -r * 1.4, r * 0.3, -r * 1.0); c.closePath(); inked(c, '#f5f5f5', lw * 0.8);
    c.fillStyle = '#3fa7ff'; c.fillRect(-r * 0.3, -r * 1.06, r * 0.6, r * 0.07);
    bzMouth(c, p, 0, r * 0.05, r * 0.18, 'teeth');
    c.restore();
  },

  /* ---- BOSS · Monsieur Loyal : redingote rouge, haut-de-forme, fouet et moustache ---- */
  loyal(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, -bz2Bob(p, 0.08));
    leg(c, p, -r * 0.3, r * 0.6, r * 0.5, 0, '#2a1d3f'); leg(c, p, r * 0.3, r * 0.6, r * 0.5, 3, '#2a1d3f');
    const coat = () => { c.beginPath(); c.moveTo(-r * 0.75, r * 0.85); c.quadraticCurveTo(-r * 0.95, -r * 0.2, -r * 0.45, -r * 0.55); c.lineTo(r * 0.45, -r * 0.55); c.quadraticCurveTo(r * 0.95, -r * 0.2, r * 0.75, r * 0.85); c.lineTo(r * 0.3, r * 0.65); c.lineTo(0, r * 0.85); c.lineTo(-r * 0.3, r * 0.65); c.closePath(); };
    bzBody(c, coat, col, 0, r * 0.1, r * 0.95, lw * 1.2);
    c.beginPath(); c.moveTo(-r * 0.25, -r * 0.55); c.lineTo(0, r * 0.5); c.lineTo(r * 0.25, -r * 0.55); c.closePath(); inked(c, '#fff8e8', lw * 0.8);
    c.fillStyle = bzMetal(c, 0, r * 0.07, '#ffc83d'); for (const y of [-0.2, 0.05, 0.3]) { circle(c, 0, r * y, r * 0.07); c.fill(); c.lineWidth = lw * 0.6; c.strokeStyle = INK; c.stroke(); }
    c.beginPath(); c.moveTo(-r * 0.25, -r * 0.55); c.lineTo(0, -r * 0.3); c.lineTo(r * 0.25, -r * 0.55); c.closePath(); inked(c, '#2a1d3f', lw * 0.8);   // nœud papillon
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.2, -r * 0.55); c.lineTo(sd * r * 0.5, -r * 0.65); c.lineTo(sd * r * 0.5, -r * 0.4); c.closePath(); inked(c, '#e8223a', lw * 0.7); }
    // bras avec fouet
    const wh = Math.sin(T * 5 + p.ph);
    c.beginPath(); c.moveTo(r * 0.7, -r * 0.2); c.lineTo(r * 1.2, -r * 0.5); c.lineWidth = r * 0.34; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.2; c.strokeStyle = col; c.stroke();
    c.beginPath(); c.moveTo(r * 1.2, -r * 0.5); c.bezierCurveTo(r * 1.7, -r * 1.1 + wh * r * 0.3, r * 1.9, -r * 0.2, r * 1.5 + wh * r * 0.2, r * 0.2); c.lineWidth = lw * 1.2; c.strokeStyle = '#5a2a10'; c.stroke();
    c.beginPath(); c.moveTo(-r * 0.7, -r * 0.2); c.lineTo(-r * 1.0, r * 0.3); c.lineWidth = r * 0.34; c.strokeStyle = INK; c.stroke(); c.lineWidth = r * 0.2; c.strokeStyle = col; c.stroke();
    // tête
    const head = () => { c.beginPath(); c.arc(0, -r * 0.88, r * 0.46, 0, TAU); };
    bzBody(c, head, p.k('#ffe2c4'), 0, -r * 0.88, r * 0.46, lw);
    bz2Eye(c, p, -r * 0.18, -r * 0.92, r * 0.12, '#3a2a10', 1); bz2Eye(c, p, r * 0.18, -r * 0.92, r * 0.12, '#3a2a10', 1);
    const mw = Math.sin(T * 3) * r * 0.03;
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, -r * 0.7); c.bezierCurveTo(sd * r * 0.2, -r * 0.8, sd * r * 0.5, -r * 0.65, sd * r * 0.62, -r * (0.8 + mw / r * 4)); c.bezierCurveTo(sd * r * 0.45, -r * 0.55, sd * r * 0.2, -r * 0.55, 0, -r * 0.62); c.closePath(); inked(c, '#2a1d3f', lw * 0.7); }
    bzMouth(c, p, 0, -r * 0.55, r * 0.12, 'smile');
    // haut-de-forme
    c.beginPath(); c.ellipse(0, -r * 1.22, r * 0.62, r * 0.15, 0, 0, TAU); inked(c, '#2a1d3f', lw);
    c.beginPath(); roundRect(c, -r * 0.4, -r * 1.95, r * 0.8, r * 0.78, r * 0.08); inked(c, volume(c, 0, -r * 1.55, r * 0.45, '#3a2a5a', 0.3), lw);
    c.fillStyle = '#ffc83d'; c.fillRect(-r * 0.4, -r * 1.36, r * 0.8, r * 0.14);
    c.save(); c.translate(0, -r * 1.7); c.fillStyle = '#ffd23f'; star(c, 0, 0, r * 0.14); c.fill(); c.lineWidth = lw * 0.6; c.strokeStyle = INK; c.stroke(); c.restore();
    c.restore();
  },

  /* ---- BOSS · Hydre des marais : trois têtes sur des cous ondulants ---- */
  hydre(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, -bz2Bob(p, 0.04));
    for (const x of [-0.7, 0.7]) leg(c, p, x * r, r * 0.7, r * 0.4, x > 0 ? 3 : 0, shade(col, -0.35));
    const body = () => { c.beginPath(); c.ellipse(0, r * 0.3, r * 1.0, r * 0.62, 0, 0, TAU); };
    bzBody(c, body, col, 0, r * 0.3, r * 0.95, lw * 1.2);
    c.beginPath(); c.ellipse(0, r * 0.5, r * 0.7, r * 0.35, 0, 0, TAU); c.fillStyle = p.k('#d8e8a0'); c.fill();
    c.save(); body(); c.clip(); c.fillStyle = shade(col, -0.25); for (const [x, y, s] of [[-0.6, 0.1, 0.12], [-0.3, -0.1, 0.1], [0.45, 0.0, 0.11], [0.7, 0.25, 0.09]]) { circle(c, x * r, y * r, s * r); c.fill(); } c.restore();
    const heads = [[-0.7, -0.15, '#4aa86a'], [0, -0.35, '#3d9a5e'], [0.7, -0.15, '#58b878']];
    heads.forEach(([hx, hy, cl], i) => {
      const sway = Math.sin(T * 2.4 + i * 2 + p.ph) * r * 0.18, tx = hx * r + sway, ty = -r * (0.95 + (i === 1 ? 0.35 : 0));
      c.beginPath(); c.moveTo(hx * r * 0.55, r * 0.05); c.bezierCurveTo(hx * r * 0.7 - sway, -r * 0.4, tx + sway, ty + r * 0.5, tx, ty); c.lineWidth = r * 0.5; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.34; c.strokeStyle = p.k(cl); c.stroke();
      c.save(); c.translate(tx, ty);
      const h = () => { c.beginPath(); c.ellipse(0, 0, r * 0.4, r * 0.3, 0, 0, TAU); };
      bzBody(c, h, p.k(cl), 0, 0, r * 0.4, lw);
      for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.22, -r * 0.2); c.lineTo(sd * r * 0.36, -r * 0.5); c.lineTo(sd * r * 0.08, -r * 0.28); c.closePath(); inked(c, '#f3e6c8', lw * 0.7); }
      bz2Eye(c, p, -r * 0.14, -r * 0.05, r * 0.11, '#e8d020', 1); bz2Eye(c, p, r * 0.14, -r * 0.05, r * 0.11, '#e8d020', 1);
      bzMouth(c, p, 0, r * 0.12, r * 0.2, 'teeth');
      if (!bzLite() && i === 1) { const t = (T * 1.3) % 1; c.fillStyle = 'rgba(160,230,90,' + (0.8 - t * 0.8) + ')'; circle(c, 0, r * 0.3 + t * r * 0.5, r * 0.07); c.fill(); }
      c.restore();
    });
    c.restore();
  },

  /* ---- BOSS · Lion d'or : crinière flamboyante, couronne, regard royal ---- */
  lion(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.3);
    c.save(); c.translate(0, -bz2Bob(p, 0.05)); c.scale(f, 1);
    c.beginPath(); c.moveTo(-r * 0.8, r * 0.1); c.bezierCurveTo(-r * 1.5, r * 0.5, -r * 1.6, -r * 0.3 + Math.sin(T * 3) * r * 0.1, -r * 1.3, -r * 0.5); c.lineWidth = r * 0.22; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.1; c.strokeStyle = col; c.stroke();
    bz2Ball(c, -r * 1.3, -r * 0.55, r * 0.2, p.k('#b8571a'), lw);
    for (const [x, ph] of [[-0.65, 0], [-0.3, 2], [0.4, Math.PI], [0.75, Math.PI + 2]]) leg(c, p, x * r, r * 0.5, r * 0.5, ph, dark);
    const body = () => { c.beginPath(); c.ellipse(-r * 0.2, r * 0.1, r * 1.0, r * 0.62, 0, 0, TAU); };
    bzBody(c, body, col, -r * 0.2, r * 0.1, r * 0.95, lw * 1.2);
    // crinière
    const mane = p.k('#c4601c');
    c.save(); c.translate(r * 0.75, -r * 0.25);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, w = Math.sin(T * 3 + i) * 0.06; c.save(); c.rotate(a + w); c.beginPath(); c.moveTo(r * 0.45, -r * 0.18); c.quadraticCurveTo(r * 0.95, -r * 0.1, r * 1.05, 0); c.quadraticCurveTo(r * 0.95, r * 0.1, r * 0.45, r * 0.18); c.closePath(); inked(c, i % 2 ? mane : shade(mane, 0.2), lw * 0.8); c.restore(); }
    bz2Ball(c, 0, 0, r * 0.62, mane, 0);
    const head = () => { c.beginPath(); c.arc(0, 0, r * 0.52, 0, TAU); };
    bzBody(c, head, col, 0, 0, r * 0.52, lw);
    for (const sd of [-1, 1]) bz2Ball(c, sd * r * 0.4, -r * 0.46, r * 0.14, col, lw * 0.8);
    c.beginPath(); c.ellipse(r * 0.12, r * 0.15, r * 0.3, r * 0.22, 0, 0, TAU); c.fillStyle = p.k('#fff0c8'); c.fill();
    c.beginPath(); c.moveTo(r * 0.0, r * 0.0); c.lineTo(r * 0.3, r * 0.0); c.lineTo(r * 0.15, r * 0.1); c.closePath(); inked(c, '#8a3a2a', lw * 0.7);
    bz2Eye(c, p, -r * 0.06, -r * 0.14, r * 0.12, '#c4601c'); bz2Eye(c, p, r * 0.3, -r * 0.14, r * 0.14, '#c4601c');
    bzMouth(c, p, r * 0.15, r * 0.25, r * 0.16, 'smile');
    // couronne d'or
    c.beginPath(); c.moveTo(-r * 0.32, -r * 0.46); c.lineTo(-r * 0.36, -r * 0.82); c.lineTo(-r * 0.16, -r * 0.62); c.lineTo(0, -r * 0.9); c.lineTo(r * 0.16, -r * 0.62); c.lineTo(r * 0.36, -r * 0.82); c.lineTo(r * 0.32, -r * 0.46); c.closePath(); inked(c, bzMetal(c, 0, r * 0.4, '#ffc83d'), lw);
    for (const [x, y, gc] of [[-0.36, -0.82, '#4dd0ff'], [0, -0.9, '#ff4d6d'], [0.36, -0.82, '#7dff8a']]) { c.fillStyle = gc; circle(c, x * r, y * r, r * 0.06); c.fill(); }
    c.restore(); c.restore();
  },
});
