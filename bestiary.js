'use strict';

/* =====================================================================
   BESTIAIRE (style cartoon détaillé) : tous les ennemis et les boss, sauf la
   Gelée (models.js, qui utilise les mêmes outils). Chaque fonction dessine le
   personnage debout, centré en (0, 0) : volume, ombre propre, liseré de lumière,
   reflets, textures (poils, pierre, écailles), yeux qui clignent et suivent la
   direction, respiration. Les détails fins sautent en mode « effets réduits ».
   p : { r, time, ph, dx, dy, ang, f (sens : 1 droite, -1 gauche), walk (distance
   parcourue, pour la marche), hit (0..1 juste après un coup), frozen, col, e, u, lw, k(couleur) }
   ===================================================================== */
const TAU = Math.PI * 2;
// Niveau de détail : allégé en mode « effets réduits » ou quand beaucoup d'ennemis
// sont à l'écran (bzBusy est mis à jour par drawEnemy)
let bzBusy = false;
function bzLite() { return FX.reduced || bzBusy; }

// Temps d'animation (figé quand l'ennemi est gelé)
function bzT(p) { return p.frozen ? p.ph : p.time; }
// Ouverture des yeux (1 ouvert, 0 fermé) : un clignement toutes les ~4 s
function bzBlink(p) {
  if (p.frozen) return 1;
  const t = (p.time * 0.45 + p.ph * 0.37) % 4;
  return t < 0.14 ? Math.abs(t - 0.07) / 0.07 : 1;
}
// Respiration : léger gonflement vertical
function bzBreath(p, a) { return 1 + Math.sin(bzT(p) * 3 + p.ph) * (a || 0.03); }

// Remplit une forme avec du relief : dégradé, ombre propre en bas à droite,
// liseré de lumière en haut à gauche, puis contour encre. path() trace la forme.
function bzBody(c, path, col, x, y, r, lw, o) {
  o = o || {};
  path(); c.fillStyle = volume(c, x, y, r, col, o.hi === undefined ? 0.5 : o.hi, o.lo === undefined ? -0.3 : o.lo); c.fill();
  if (!bzLite()) {
    c.save(); path(); c.clip();
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.55, x - r * 0.15, y - r * 0.2, r * 1.5);
    g.addColorStop(0, shade(col, -0.6) + '00'); g.addColorStop(1, shade(col, -0.6) + (o.ao || '8c'));
    c.fillStyle = g; c.fillRect(x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2);
    c.translate(r * 0.08, r * 0.1); path();
    c.lineWidth = r * 0.13; c.strokeStyle = shade(col, 0.75) + 'aa'; c.stroke();
    c.restore();
  }
  path(); c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
}
// Reflet brillant (grand ovale + petit point)
function bzGloss(c, x, y, rx, ry, rot, a) {
  c.save(); c.globalAlpha *= a === undefined ? 0.8 : a; c.fillStyle = '#fff';
  c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fill();
  circle(c, x + rx * 0.9, y + ry * 1.6, Math.min(rx, ry) * 0.45); c.fill();
  c.restore();
}
// Contour duveteux (fourrure) autour d'une ellipse
function bzFuzz(c, cx, cy, rx, ry, n, amp, rot) {
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU + (rot || 0), x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    if (!i) { c.moveTo(x, y); continue; }
    const am = a - Math.PI / n, k = 1 + amp;
    c.quadraticCurveTo(cx + Math.cos(am) * rx * k, cy + Math.sin(am) * ry * k, x, y);
  }
  c.closePath();
}
// Mèches de poils dessinées à l'intérieur d'une zone (texture)
function bzStrands(c, cx, cy, rx, ry, n, col, len, w) {
  if (bzLite()) return;
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = i * 2.399, d = Math.sqrt((i + 0.5) / n);
    const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
    c.moveTo(x, y); c.quadraticCurveTo(x + len * 0.5, y + len * 0.2, x + len * 0.3, y + len);
  }
  c.stroke();
}
// Œil expressif : blanc ombré, iris en dégradé, pupille, deux reflets, paupière
// (clignement, regard mi-clos ou méchant avec tilt), suit la direction.
// o : { iris, lidCol, lid (0..1 fermé), tilt (-0.5..0.5), w (largeur), fx (sens) }
function bzEye(c, p, x, y, s, o) {
  o = o || {};
  const w = o.w || 0.82, lx = (p.dx || 0) * (o.fx || 1) * s * 0.3, ly = (p.dy || 0) * s * 0.2;
  c.save();
  c.beginPath(); c.ellipse(x, y, s * w, s, 0, 0, TAU);
  if (bzLite()) c.fillStyle = '#f4f6fc';
  else { const sg = c.createLinearGradient(0, y - s, 0, y + s); sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#d5dcef'); c.fillStyle = sg; }
  c.fill();
  c.save(); c.clip();
  const ix = x + lx, iy = y + ly + s * 0.1, ir = s * 0.6 * (o.ir || 1), iris = o.iris || '#5a3f9e';
  if (o.glow) { c.fillStyle = o.glow; c.fillRect(x - s, y - s, s * 2, s * 2); }
  else {
    if (bzLite()) c.fillStyle = iris;
    else { const ig = c.createRadialGradient(ix, iy + ir * 0.5, ir * 0.1, ix, iy, ir); ig.addColorStop(0, shade(iris, 0.55)); ig.addColorStop(1, shade(iris, -0.3)); c.fillStyle = ig; }
    circle(c, ix, iy, ir); c.fill();
    c.fillStyle = INK; circle(c, ix, iy, ir * (p.hit > 0.3 ? 0.3 : 0.55)); c.fill();
  }
  c.fillStyle = '#fff'; circle(c, ix - ir * 0.38, iy - ir * 0.42, ir * 0.3); c.fill();
  circle(c, ix + ir * 0.32, iy + ir * 0.35, ir * 0.12); c.fill();
  const L = Math.max(1 - bzBlink(p), o.lid || 0), tl = o.tilt || 0;
  if (L > 0.02 || tl) {
    const y0 = y - s + 2 * s * L;
    c.beginPath(); c.moveTo(x - s * 1.3, y - s * 1.4); c.lineTo(x + s * 1.3, y - s * 1.4);
    c.lineTo(x + s * 1.3, y0 + tl * s * 1.3); c.lineTo(x - s * 1.3, y0 - tl * s * 1.3); c.closePath();
    c.fillStyle = o.lidCol || '#888888'; c.fill();
    c.strokeStyle = INK; c.lineWidth = p.lw * 0.9;
    c.beginPath(); c.moveTo(x - s * 1.3, y0 - tl * s * 1.3); c.lineTo(x + s * 1.3, y0 + tl * s * 1.3); c.stroke();
  }
  c.restore();
  c.beginPath(); c.ellipse(x, y, s * w, s, 0, 0, TAU); c.lineWidth = p.lw * 0.8; c.strokeStyle = INK; c.stroke();
  c.restore();
}
// Bouche ouverte : 'smile' (langue), 'teeth' (dents), 'frown' (grimace) ; « o » si touché
function bzMouth(c, p, x, y, w, kind) {
  c.save(); c.beginPath();
  if (p.hit > 0.3) c.ellipse(x, y + w * 0.2, w * 0.36, w * 0.46, 0, 0, TAU);
  else if (kind === 'frown') { c.moveTo(x - w, y + w * 0.45); c.quadraticCurveTo(x, y - w * 0.55, x + w, y + w * 0.45); c.quadraticCurveTo(x, y + w * 0.15, x - w, y + w * 0.45); }
  else { c.moveTo(x - w, y - w * 0.15); c.quadraticCurveTo(x, y + w * 0.05, x + w, y - w * 0.15); c.quadraticCurveTo(x + w * 0.65, y + w * 0.95, x, y + w * 0.95); c.quadraticCurveTo(x - w * 0.65, y + w * 0.95, x - w, y - w * 0.15); }
  c.closePath(); c.fillStyle = '#52142c'; c.fill();
  c.save(); c.clip();
  c.fillStyle = '#ff7a8e'; c.beginPath(); c.ellipse(x, y + w * 1.0, w * 0.62, w * 0.48, 0, 0, TAU); c.fill();
  if (kind === 'teeth') { c.fillStyle = '#fff'; c.fillRect(x - w, y - w * 0.5, w * 2, w * 0.42); }
  if (kind === 'frown') { c.fillStyle = '#fff'; c.fillRect(x - w, y - w * 0.6, w * 2, w * 0.55); }
  c.restore();
  c.lineWidth = p.lw * 0.85; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  c.restore();
}
// Joues roses
function bzBlush(c, x, y, s) {
  if (bzLite()) return;
  const g = c.createRadialGradient(x, y, 0, x, y, s);
  g.addColorStop(0, 'rgba(255,110,140,0.55)'); g.addColorStop(1, 'rgba(255,110,140,0)');
  c.fillStyle = g; c.fillRect(x - s, y - s, s * 2, s * 2);
}
// Sourcil épais (angle > 0 : fâché quand sd = côté)
function bzBrow(c, x, y, w, ang, lw) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.ellipse(0, 0, w, w * 0.28, 0, 0, TAU); c.fillStyle = INK; c.fill();
  c.restore();
}
// Petite patte qui avance et recule avec la marche (avec chausson clair)
function leg(c, p, x, y, len, phase, col) {
  const sw = p.frozen ? 0 : Math.sin(p.walk * 9 + phase) * len * 0.45;
  c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = len * 0.66;
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + sw, y + len); c.stroke();
  c.strokeStyle = col; c.lineWidth = len * 0.38; c.stroke();
  c.fillStyle = shade(col, 0.35); circle(c, x + sw - len * 0.06, y + len * 0.1, len * 0.1); c.fill();
}
// Croc blanc
function fang(c, x, y, w, h, lw) {
  c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * 0.1, y + h * 0.7, x, y + h); c.quadraticCurveTo(x + w * 0.1, y + h * 0.7, x + w / 2, y); c.closePath(); inked(c, '#fffaf0', lw);
}
// Croix « + » verte qui monte (régénération)
function healCross(c, x, y, s, a) {
  c.save(); c.globalAlpha = a; c.translate(x, y);
  c.beginPath(); c.rect(-s * 0.3, -s, s * 0.6, s * 2); c.rect(-s, -s * 0.3, s * 2, s * 0.6);
  c.fillStyle = '#9dff8a'; c.fill(); c.lineWidth = Math.max(1, s * 0.35); c.strokeStyle = INK; c.stroke(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(-s * 0.2, -s * 0.9, s * 0.2, s * 0.6);
  c.restore();
}
// Lueur additive (halo)
function bzGlow(c, x, y, rad, col, a) {
  if (bzLite()) return;
  const g = c.createRadialGradient(x, y, 0, x, y, rad);
  g.addColorStop(0, col + 'ff'); g.addColorStop(1, col + '00');
  c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter';
  c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); c.restore();
}

// Dégradé métallique (bandes de reflets verticales)
function bzMetal(c, x, w, col) {
  const g = c.createLinearGradient(x - w, 0, x + w, 0);
  g.addColorStop(0, shade(col, -0.25)); g.addColorStop(0.28, shade(col, 0.65)); g.addColorStop(0.42, shade(col, 0.15));
  g.addColorStop(0.75, shade(col, -0.35)); g.addColorStop(0.92, shade(col, 0.2)); g.addColorStop(1, shade(col, -0.3));
  return g;
}

const ENEMY_ART = {
  /* ---- Éclaireur : renard-lutin pressé, écharpe au vent, lunettes d'aviateur ---- */
  rapide(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    const bob = p.frozen ? 0 : Math.abs(Math.sin(p.walk * 9)) * r * 0.16;
    if (!bzLite() && !p.frozen) {                       // traits de vitesse
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = Math.max(1.5, r * 0.11); c.lineCap = 'round';
      for (let i = -1; i <= 1; i++) { const o = (T * 6 + i * 0.37) % 1; c.beginPath(); c.moveTo(-f * r * (1.4 + o * 0.5), i * r * 0.32); c.lineTo(-f * r * (2.0 + o * 0.7), i * r * 0.32); c.stroke(); }
    }
    const dark = shade(col, -0.32), cream = p.k('#fff3dc');
    c.save(); c.translate(0, -bob); c.scale(f, 1);
    // pattes arrière
    leg(c, p, -r * 0.5, r * 0.5, r * 0.45, 0, dark); leg(c, p, -r * 0.2, r * 0.55, r * 0.42, 2, dark);
    // queue en panache (pointe blanche)
    const tw = Math.sin(T * 12 + p.ph) * r * 0.18;
    const tail = () => { c.beginPath(); c.moveTo(-r * 0.6, r * 0.25); c.bezierCurveTo(-r * 1.5, r * 0.5, -r * 2.0, -r * 0.2 + tw, -r * 1.55, -r * 0.85 + tw); c.bezierCurveTo(-r * 1.2, -r * 0.55, -r * 0.9, -r * 0.1, -r * 0.55, -r * 0.05); c.closePath(); };
    bzBody(c, tail, col, -r * 1.3, -r * 0.2, r * 0.7, lw);
    c.save(); tail(); c.clip(); c.beginPath(); c.ellipse(-r * 1.6, -r * 0.8 + tw, r * 0.38, r * 0.3, -0.6, 0, TAU); c.fillStyle = cream; c.fill(); c.restore();
    tail(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
    // corps
    const body = () => { c.beginPath(); c.ellipse(-r * 0.12, r * 0.22, r * 0.72, r * 0.5, -0.12, 0, TAU); };
    bzBody(c, body, col, -r * 0.12, r * 0.22, r * 0.72, lw);
    c.beginPath(); c.ellipse(r * 0.22, r * 0.35, r * 0.32, r * 0.28, 0.3, 0, TAU); c.fillStyle = cream; c.fill();
    // pattes avant
    leg(c, p, r * 0.25, r * 0.55, r * 0.42, Math.PI, dark); leg(c, p, r * 0.45, r * 0.5, r * 0.45, Math.PI + 2, dark);
    // écharpe : pans qui flottent
    const sw = Math.sin(T * 15 + p.ph);
    c.beginPath(); c.moveTo(-r * 0.05, -r * 0.02); c.quadraticCurveTo(-r * 0.6, -r * 0.15 + sw * r * 0.1, -r * 1.05, -r * 0.05 + sw * r * 0.25);
    c.lineTo(-r * 0.95, r * 0.18 + sw * r * 0.2); c.quadraticCurveTo(-r * 0.55, r * 0.12, -r * 0.05, r * 0.2); c.closePath(); inked(c, p.k('#e8505b'), lw * 0.8);
    // tête
    const head = () => { c.beginPath(); c.arc(r * 0.45, -r * 0.32, r * 0.6, 0, TAU); };
    for (const [bx, tx] of [[0.0, 0.05], [0.55, 0.85]]) {           // oreilles
      c.beginPath(); c.moveTo(r * bx, -r * 0.7); c.quadraticCurveTo(r * (tx - 0.1), -r * 1.2, r * tx, -r * 1.5); c.quadraticCurveTo(r * (tx + 0.15), -r * 1.1, r * (bx + 0.38), -r * 0.8); c.closePath();
      inked(c, col, lw);
      c.beginPath(); c.moveTo(r * (bx + 0.1), -r * 0.8); c.quadraticCurveTo(r * (tx - 0.02), -r * 1.15, r * tx, -r * 1.32); c.quadraticCurveTo(r * (tx + 0.08), -r * 1.05, r * (bx + 0.28), -r * 0.85); c.closePath();
      c.fillStyle = p.k('#ff9fa8'); c.fill();
    }
    bzBody(c, head, col, r * 0.45, -r * 0.32, r * 0.6, lw * 1.1);
    // joues duveteuses + museau
    c.beginPath(); c.moveTo(r * 0.25, -r * 0.05); c.quadraticCurveTo(r * 0.45, r * 0.25, r * 0.75, r * 0.12); c.quadraticCurveTo(r * 1.0, r * 0.05, r * 1.05, -r * 0.2); c.quadraticCurveTo(r * 0.7, -r * 0.3, r * 0.25, -r * 0.05); c.fillStyle = cream; c.fill();
    c.beginPath(); c.ellipse(r * 0.95, -r * 0.15, r * 0.3, r * 0.2, 0.1, 0, TAU); inked(c, cream, lw * 0.8);
    c.beginPath(); c.ellipse(r * 1.2, -r * 0.22, r * 0.1, r * 0.08, 0, 0, TAU); c.fillStyle = INK; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.8)'; circle(c, r * 1.17, -r * 0.25, r * 0.03); c.fill();
    // yeux (le lointain plus petit)
    bzEye(c, p, r * 0.25, -r * 0.4, r * 0.17, { fx: f, w: 0.7, lidCol: col, iris: '#3e7d3a' });
    bzEye(c, p, r * 0.64, -r * 0.4, r * 0.21, { fx: f, lidCol: col, iris: '#3e7d3a' });
    bzBlush(c, r * 0.72, -r * 0.08, r * 0.16);
    // lunettes relevées sur le front
    c.strokeStyle = INK; c.lineWidth = r * 0.15; c.beginPath(); c.arc(r * 0.45, -r * 0.32, r * 0.6, -2.7, -0.5); c.stroke();
    c.strokeStyle = p.k('#8a5a2a'); c.lineWidth = r * 0.08; c.stroke();
    for (const gx of [0.3, 0.68]) {
      circle(c, gx * r, -r * 0.82, r * 0.17); inked(c, bzMetal(c, gx * r, r * 0.17, '#c9a44a'), lw * 0.8);
      circle(c, gx * r, -r * 0.82, r * 0.11); c.fillStyle = 'rgba(150,220,255,0.95)'; c.fill();
      c.fillStyle = '#fff'; circle(c, gx * r - r * 0.04, -r * 0.86, r * 0.04); c.fill();
    }
    bzMouth(c, p, r * 0.82, r * 0.02, r * 0.11, 'smile');
    c.restore();
  },



  /* ---- Troll : gros ventre verruqueux, défenses, massue, se régénère ---- */
  regen(c, p) {
    const { r, lw } = p, col = p.k(p.col), T = bzT(p);
    const step = p.frozen ? 0 : Math.sin(p.walk * 7), br = bzBreath(p, 0.03);
    for (const sd of [-1, 1]) {                                   // jambes courtes
      const ly = r * 0.62 - (sd * step > 0 ? r * 0.12 : 0);
      c.beginPath(); c.ellipse(sd * r * 0.42, ly, r * 0.26, r * 0.24, 0, 0, TAU); inked(c, volume(c, sd * r * 0.42, ly, r * 0.3, shade(col, -0.15)), lw);
      for (let t = -1; t <= 1; t++) { c.fillStyle = '#f3e3c0'; circle(c, sd * r * 0.42 + t * r * 0.09, ly + r * 0.2, r * 0.05); c.fill(); }
    }
    c.save(); c.translate(0, -Math.abs(step) * r * 0.06); c.scale(1, br);
    // massue sur l'épaule
    c.save(); c.translate(r * 0.85, -r * 0.05); c.rotate(-0.6 + step * 0.1);
    roundRect(c, -r * 0.08, -r * 0.1, r * 0.16, r * 0.8, r * 0.06); inked(c, '#8a5a2a', lw * 0.8);
    c.beginPath(); c.ellipse(0, -r * 0.35, r * 0.26, r * 0.42, 0, 0, TAU); inked(c, volume(c, 0, -r * 0.35, r * 0.42, p.k('#a8743c')), lw);
    c.fillStyle = '#f3e3c0'; for (const [x, y] of [[-0.18, -0.5], [0.2, -0.25], [-0.1, -0.15]]) { c.beginPath(); c.moveTo(x * r, y * r - r * 0.06); c.lineTo(x * r + Math.sign(x) * r * 0.16, y * r); c.lineTo(x * r, y * r + r * 0.06); c.fill(); }
    c.restore();
    // oreilles pointues
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.7, -r * 0.45); c.lineTo(sd * r * 1.25, -r * 0.75); c.lineTo(sd * r * 0.78, -r * 0.15); c.closePath(); inked(c, shade(col, -0.05), lw); c.beginPath(); c.moveTo(sd * r * 0.78, -r * 0.4); c.lineTo(sd * r * 1.08, -r * 0.62); c.lineTo(sd * r * 0.82, -r * 0.27); c.fillStyle = p.k('#e88a8a'); c.fill(); }
    // corps
    const body = () => { c.beginPath(); c.moveTo(-r * 0.55, -r * 0.85); c.quadraticCurveTo(0, -r * 1.15, r * 0.55, -r * 0.85); c.quadraticCurveTo(r * 1.0, -r * 0.4, r * 0.88, r * 0.25); c.quadraticCurveTo(r * 0.7, r * 0.8, 0, r * 0.8); c.quadraticCurveTo(-r * 0.7, r * 0.8, -r * 0.88, r * 0.25); c.quadraticCurveTo(-r * 1.0, -r * 0.4, -r * 0.55, -r * 0.85); c.closePath(); };
    bzBody(c, body, col, 0, -r * 0.05, r * 1.0, lw * 1.25);
    c.save(); body(); c.clip();
    c.beginPath(); c.ellipse(0, r * 0.42, r * 0.58, r * 0.45, 0, 0, TAU); c.fillStyle = volume(c, 0, r * 0.4, r * 0.6, shade(col, 0.35)); c.fill();
    c.strokeStyle = shade(col, -0.1); c.lineWidth = lw * 0.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, r * (0.15 + i * 0.2), r * 0.45, 0.6, Math.PI - 0.6); c.stroke(); }
    if (!bzLite()) for (const [x, y, s] of [[-0.6, -0.3, 0.08], [0.62, -0.1, 0.1], [-0.7, 0.2, 0.06], [0.45, -0.6, 0.06], [0.7, 0.35, 0.07]]) { c.fillStyle = shade(col, -0.25); circle(c, x * r, y * r, s * r); c.fill(); c.fillStyle = shade(col, 0.3); circle(c, x * r - s * r * 0.3, y * r - s * r * 0.3, s * r * 0.35); c.fill(); }
    c.restore();
    c.strokeStyle = INK; c.lineWidth = lw * 0.6; c.beginPath(); c.arc(0, r * 0.55, r * 0.05, 0.5, Math.PI * 2 - 0.5); c.stroke();   // nombril
    // pagne
    c.beginPath(); c.moveTo(-r * 0.75, r * 0.5); c.quadraticCurveTo(0, r * 0.72, r * 0.75, r * 0.5); c.lineTo(r * 0.6, r * 0.82); c.lineTo(r * 0.3, r * 0.7); c.lineTo(0, r * 0.88); c.lineTo(-r * 0.3, r * 0.7); c.lineTo(-r * 0.6, r * 0.82); c.closePath();
    inked(c, volume(c, 0, r * 0.65, r * 0.6, p.k('#9b6a3a')), lw);
    // touffe de cheveux
    c.fillStyle = shade(col, -0.45); c.strokeStyle = INK; c.lineWidth = lw * 0.7;
    c.beginPath(); c.moveTo(-r * 0.25, -r * 0.95); for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.25 + Math.sin(T * 4 + i) * 0.05; c.quadraticCurveTo(Math.sin(a) * r * 0.5, -r * 1.4, -r * 0.2 + (i + 1) * r * 0.1, -r * 0.98); } c.closePath(); c.fill(); c.stroke();
    // visage
    const ex = p.dx * r * 0.05;
    bzEye(c, p, -r * 0.3 + ex, -r * 0.55, r * 0.18, { lidCol: col, iris: '#ffcc33', tilt: -0.28 });
    bzEye(c, p, r * 0.3 + ex, -r * 0.55, r * 0.18, { lidCol: col, iris: '#ffcc33', tilt: 0.28 });
    c.beginPath(); c.ellipse(ex, -r * 0.3, r * 0.15, r * 0.12, 0, 0, TAU); inked(c, volume(c, ex, -r * 0.3, r * 0.15, shade(col, 0.1)), lw);   // gros nez
    c.fillStyle = shade(col, -0.5); circle(c, ex - r * 0.05, -r * 0.26, r * 0.03); c.fill(); circle(c, ex + r * 0.05, -r * 0.26, r * 0.03); c.fill();
    bzMouth(c, p, ex, r * 0.0, r * 0.3, 'frown');
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(ex + sd * r * 0.14, r * 0.14); c.quadraticCurveTo(ex + sd * r * 0.2, -r * 0.12, ex + sd * r * 0.32, -r * 0.18); c.lineTo(ex + sd * r * 0.27, r * 0.12); c.closePath(); inked(c, '#fff8dc', lw * 0.7); }
    c.restore();
    if (p.e.hp < p.e.maxHp) {
      bzGlow(c, 0, 0, r * 1.2, '#7dff6a', 0.18 + Math.sin(T * 5) * 0.08);
      if (!bzLite()) for (let i = 0; i < 2; i++) { const t = (T * 0.8 + i * 0.5 + p.ph) % 1; healCross(c, (i ? 1 : -1) * r * 0.8, -r * (0.95 + t * 0.9), r * 0.17, 1 - t); }
    }
  },

  /* ---- Garde : petit chevalier en armure, plumet, grand bouclier ---- */
  bouclier(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    const step = p.frozen ? 0 : Math.sin(p.walk * 8), steel = p.k('#c4cfdc');
    c.save(); c.scale(f, 1);
    for (const sd of [-1, 1]) {                                   // jambes en armure
      const ly = r * 0.55 - (sd * step > 0 ? r * 0.12 : 0);
      roundRect(c, sd * r * 0.3 - r * 0.15, ly - r * 0.2, r * 0.3, r * 0.42, r * 0.1); inked(c, bzMetal(c, sd * r * 0.3, r * 0.15, steel), lw);
      c.beginPath(); c.ellipse(sd * r * 0.3 + r * 0.05, ly + r * 0.24, r * 0.2, r * 0.1, 0, 0, TAU); inked(c, shade(steel, -0.3), lw * 0.8);
    }
    c.translate(0, -Math.abs(step) * r * 0.05);
    // torse : cotte bleue sur l'armure
    const torso = () => roundRect(c, -r * 0.55, -r * 0.2, r * 1.1, r * 0.82, r * 0.28);
    bzBody(c, torso, col, 0, r * 0.2, r * 0.7, lw * 1.1);
    c.fillStyle = p.k('#ffcb3d'); c.fillRect(-r * 0.55, r * 0.3, r * 1.1, r * 0.1); c.strokeStyle = INK; c.lineWidth = lw * 0.6; c.strokeRect(-r * 0.55, r * 0.3, r * 1.1, r * 0.1);
    // plumet (plumes qui ondulent)
    for (let i = 0; i < 3; i++) {
      const w = Math.sin(T * 6 + i + p.ph) * r * 0.1;
      c.beginPath(); c.moveTo(-r * 0.05, -r * 1.05); c.bezierCurveTo(-r * 0.2, -r * (1.6 - i * 0.12), -r * (0.7 + i * 0.15), -r * (1.5 - i * 0.1) + w, -r * (1.0 + i * 0.12), -r * (1.05 - i * 0.15) + w);
      c.quadraticCurveTo(-r * 0.5, -r * 1.15, -r * 0.05, -r * 0.92); c.closePath(); inked(c, p.k(i === 1 ? '#ff6b6b' : '#e8434f'), lw * 0.7);
    }
    // casque
    const helm = () => { c.beginPath(); c.moveTo(-r * 0.62, -r * 0.1); c.quadraticCurveTo(-r * 0.7, -r * 1.1, 0, -r * 1.12); c.quadraticCurveTo(r * 0.7, -r * 1.1, r * 0.62, -r * 0.1); c.quadraticCurveTo(0, r * 0.02, -r * 0.62, -r * 0.1); c.closePath(); };
    helm(); c.fillStyle = bzMetal(c, 0, r * 0.65, steel); c.fill();
    c.save(); helm(); c.clip(); c.fillStyle = 'rgba(30,20,60,0.25)'; c.beginPath(); c.ellipse(r * 0.4, -r * 0.2, r * 0.6, r * 0.5, 0, 0, TAU); c.fill(); c.restore();
    helm(); c.lineWidth = lw * 1.2; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = shade(steel, -0.35); c.lineWidth = lw * 0.7; c.beginPath(); c.moveTo(0, -r * 1.1); c.lineTo(0, -r * 0.75); c.stroke();
    for (let i = 0; i < 5; i++) { c.fillStyle = shade(steel, 0.4); circle(c, -r * 0.5 + i * r * 0.25, -r * 0.2, r * 0.035); c.fill(); }
    // visière : fente sombre et yeux lumineux
    roundRect(c, -r * 0.48, -r * 0.62, r * 0.9, r * 0.26, r * 0.12); inked(c, '#1b1530', lw * 0.8);
    const bl = bzBlink(p);
    bzGlow(c, r * 0.05, -r * 0.49, r * 0.4, '#6fe8ff', 0.6);
    for (const ex of [-0.18, 0.22]) { c.beginPath(); c.ellipse(ex * r + p.dx * f * r * 0.04, -r * 0.49, r * 0.08, r * 0.06 * bl, 0, 0, TAU); c.fillStyle = '#bff6ff'; c.fill(); }
    bzGloss(c, -r * 0.35, -r * 0.88, r * 0.12, r * 0.06, -0.6, 0.75);
    // bouclier (devant, côté où il marche)
    c.save(); c.translate(r * 0.5, r * 0.15); c.rotate(step * 0.05);
    const shield = () => { c.beginPath(); c.moveTo(-r * 0.38, -r * 0.42); c.quadraticCurveTo(0, -r * 0.55, r * 0.38, -r * 0.42); c.quadraticCurveTo(r * 0.42, r * 0.25, 0, r * 0.6); c.quadraticCurveTo(-r * 0.42, r * 0.25, -r * 0.38, -r * 0.42); c.closePath(); };
    shield(); c.fillStyle = bzMetal(c, 0, r * 0.4, p.k('#ffcb3d')); c.fill(); c.lineWidth = lw * 1.1; c.strokeStyle = INK; c.stroke();
    c.save(); c.translate(0, r * 0.02); c.scale(0.8, 0.8); shield(); c.restore();
    c.fillStyle = volume(c, 0, 0, r * 0.4, shade(col, -0.05)); c.fill(); c.lineWidth = lw * 0.6; c.strokeStyle = INK; c.stroke();
    c.fillStyle = p.k('#ffe27a'); star(c, 0, r * 0.02, r * 0.17); c.fill(); c.lineWidth = lw * 0.5; c.stroke();
    bzGloss(c, -r * 0.17, -r * 0.25, r * 0.08, r * 0.04, -0.5, 0.7);
    c.restore();
    c.restore();
    // bulle de bouclier (points de bouclier restants)
    if (p.e.shield > 0) {
      const fr = p.e.shield / (p.e.maxShield || 1), hit = S.time - (p.e.shieldHit || -9) < 0.15;
      c.save(); c.globalAlpha = 0.35 + fr * 0.5;
      polygon(c, 0, -r * 0.1, r * 1.5, 6, p.time * 0.5);
      const g = c.createRadialGradient(0, -r * 0.1, r * 0.6, 0, -r * 0.1, r * 1.5);
      g.addColorStop(0, 'rgba(120,210,255,0.02)'); g.addColorStop(1, hit ? 'rgba(200,245,255,0.6)' : 'rgba(120,210,255,0.35)');
      c.fillStyle = g; c.fill();
      c.lineWidth = 2 + fr * 2; c.strokeStyle = '#8fe2ff'; c.stroke();
      c.restore();
    }
  },



  /* ================= BOSS ================= */

  /* ---- Roi Gelée : énorme gelée, cape d'hermine, couronne à gemmes, moustache ---- */
  roi(c, p) {
    const { r, lw } = p, col = p.k(p.col), T = bzT(p);
    const hop = p.frozen ? 0 : Math.abs(Math.sin(p.walk * 6 + p.ph)), sq = 1 + 0.08 * (1 - hop);
    // cape de velours
    const cape = () => { c.beginPath(); c.moveTo(-r * 0.75, -r * 0.35); c.quadraticCurveTo(-r * 1.35, r * 0.3, -r * 1.2, r * 0.9); c.lineTo(r * 1.2, r * 0.9); c.quadraticCurveTo(r * 1.35, r * 0.3, r * 0.75, -r * 0.35); c.closePath(); };
    bzBody(c, cape, p.k('#c8233a'), 0, r * 0.3, r * 1.2, lw);
    c.beginPath(); c.moveTo(-r * 1.22, r * 0.78); c.quadraticCurveTo(0, r * 1.02, r * 1.22, r * 0.78); c.lineTo(r * 1.2, r * 0.98); c.quadraticCurveTo(0, r * 1.2, -r * 1.2, r * 0.98); c.closePath();
    inked(c, p.k('#fbf7ef'), lw * 0.8);
    c.fillStyle = INK; for (let i = -4; i <= 4; i += 2) { c.beginPath(); c.ellipse(i * r * 0.26, r * 0.95 + Math.abs(i) * r * 0.005, r * 0.03, r * 0.05, 0, 0, TAU); c.fill(); }
    // corps de gelée
    c.save(); c.translate(0, -hop * r * 0.12); c.scale(1 / sq, sq);
    const N = 18, pts = [];
    for (let i = 0; i < N; i++) { const a = (i / N) * TAU, w = bzLite() ? 0 : Math.sin(T * 4 + i * 1.7 + p.ph) * 0.03, fl = Math.sin(a) > 0.35 ? 0.88 : 1; pts.push([Math.cos(a) * r * 0.98 * (1 + w), Math.sin(a) * r * 0.85 * fl * (1 + w) + r * 0.05]); }
    const blob = () => { c.beginPath(); for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N], cc = pts[(i + 2) % N]; if (!i) c.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); c.quadraticCurveTo(b[0], b[1], (b[0] + cc[0]) / 2, (b[1] + cc[1]) / 2); } c.closePath(); };
    bzBody(c, blob, col, 0, 0, r, lw * 1.3, { hi: 0.6 });
    c.save(); blob(); c.clip();
    if (!bzLite()) for (let i = 0; i < 6; i++) { const t = (T * 0.25 + i * 0.17 + p.ph) % 1; c.strokeStyle = 'rgba(255,255,255,' + (0.6 - t * 0.5) + ')'; c.lineWidth = r * 0.025; circle(c, (i - 2.5) * r * 0.28, r * (0.6 - t * 1.1), r * (0.04 + (i % 3) * 0.02)); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.14)'; c.beginPath(); c.ellipse(0, r * 0.6, r * 0.85, r * 0.35, 0, 0, TAU); c.fill();
    c.restore();
    bzGloss(c, -r * 0.5, -r * 0.45, r * 0.22, r * 0.11, -0.7, 0.85);
    // visage : regard hautain, moustache en guidon
    const ex = p.dx * r * 0.08;
    bzEye(c, p, -r * 0.3 + ex, -r * 0.15, r * 0.2, { lidCol: shade(col, -0.05), iris: '#3a2a7a', lid: 0.32 });
    bzEye(c, p, r * 0.3 + ex, -r * 0.15, r * 0.2, { lidCol: shade(col, -0.05), iris: '#3a2a7a', lid: 0.32 });
    bzBlush(c, -r * 0.58 + ex, r * 0.1, r * 0.16); bzBlush(c, r * 0.58 + ex, r * 0.1, r * 0.16);
    bzMouth(c, p, ex, r * 0.3, r * 0.14, 'smile');
    const mw = Math.sin(T * 3 + p.ph) * 0.08;
    for (const sd of [-1, 1]) {
      c.beginPath(); c.moveTo(ex, r * 0.17); c.bezierCurveTo(ex + sd * r * 0.15, r * 0.08, ex + sd * r * 0.4, r * 0.3, ex + sd * r * 0.5, r * (0.1 + mw));
      c.bezierCurveTo(ex + sd * r * 0.55, r * 0.0, ex + sd * r * 0.42, r * 0.0, ex + sd * r * 0.45, r * 0.08);
      c.bezierCurveTo(ex + sd * r * 0.35, r * 0.18, ex + sd * r * 0.15, r * 0.24, ex, r * 0.24); c.closePath();
      inked(c, p.k('#3d2468'), lw * 0.6);
    }
    c.restore();
    // couronne d'or et gemmes
    c.save(); c.translate(0, -r * 0.78 - hop * r * 0.12); c.rotate(Math.sin(T * 2 + p.ph) * 0.05);
    const crown = () => { c.beginPath(); c.moveTo(-r * 0.48, r * 0.12); c.lineTo(-r * 0.55, -r * 0.3); c.lineTo(-r * 0.27, -r * 0.08); c.lineTo(0, -r * 0.42); c.lineTo(r * 0.27, -r * 0.08); c.lineTo(r * 0.55, -r * 0.3); c.lineTo(r * 0.48, r * 0.12); c.closePath(); };
    crown(); c.fillStyle = bzMetal(c, 0, r * 0.55, p.k('#ffc83d')); c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    roundRect(c, -r * 0.5, 0, r * 1.0, r * 0.14, r * 0.05); inked(c, bzMetal(c, 0, r * 0.5, p.k('#ffb21f')), lw * 0.8);
    for (const [x, y, gc] of [[-0.55, -0.3, '#4dd0ff'], [0, -0.42, '#ff4d6d'], [0.55, -0.3, '#7dff8a']]) { c.fillStyle = INK; circle(c, x * r, y * r, r * 0.08); c.fill(); c.fillStyle = gc; circle(c, x * r, y * r, r * 0.055); c.fill(); }
    for (const [x, gc] of [[-0.25, '#ff4d6d'], [0, '#4dd0ff'], [0.25, '#7dff8a']]) { c.beginPath(); c.ellipse(x * r, r * 0.07, r * 0.07, r * 0.05, 0, 0, TAU); inked(c, volume(c, x * r, r * 0.07, r * 0.07, gc), lw * 0.5); c.fillStyle = '#fff'; circle(c, x * r - r * 0.02, r * 0.05, r * 0.015); c.fill(); }
    if (!bzLite()) { const tw = (T * 0.8 + p.ph) % 1; c.save(); c.globalAlpha = Math.sin(tw * Math.PI); c.fillStyle = '#fff'; star(c, -r * 0.3, -r * 0.12, r * 0.07); c.fill(); c.restore(); }
    c.restore();
  },




  /* ---- Seigneur du Vide : spectre encapuchonné, cape étoilée, œil unique, éclats ---- */
  voidlord(c, p) {
    const { r, lw } = p, col = p.k(p.col), T = bzT(p);
    const fl = Math.sin(T * 2 + p.ph) * r * 0.1, dark = shade(col, -0.55);
    // cercle runique au sol
    if (!bzLite()) { c.save(); c.translate(0, r * 0.9); c.scale(1, 0.32); c.rotate(T * 0.6); c.strokeStyle = 'rgba(190,140,255,0.6)'; c.lineWidth = lw * 1.2; c.setLineDash([r * 0.3, r * 0.15]); circle(c, 0, 0, r * 1.0); c.stroke(); c.setLineDash([]); polygon(c, 0, 0, r * 0.8, 5, 0); c.stroke(); c.restore(); }
    const shard = (i, front) => {                                 // éclats de cristal en orbite
      const a = T * 1.2 + i * TAU / 4, z = Math.sin(a);
      if ((z > 0) !== front) return;
      const x = Math.cos(a) * r * 1.25, y = -r * 0.2 + z * r * 0.25 + fl, s = r * (0.15 + 0.04 * z);
      c.save(); c.translate(x, y); c.rotate(T * 2 + i);
      c.beginPath(); c.moveTo(0, -s * 1.5); c.lineTo(s * 0.7, 0); c.lineTo(0, s * 1.5); c.lineTo(-s * 0.7, 0); c.closePath();
      const g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#f0e0ff'); g.addColorStop(0.5, '#b58cff'); g.addColorStop(1, '#5a2ea8');
      inked(c, g, lw * 0.6); c.restore();
      bzGlow(c, x, y, s * 2.5, '#b58cff', 0.4);
    };
    for (let i = 0; i < 4; i++) shard(i, false);
    c.save(); c.translate(0, fl);
    // cape en lambeaux qui ondulent
    const cloak = () => {
      c.beginPath(); c.moveTo(0, -r * 1.2); c.bezierCurveTo(r * 0.75, -r * 1.15, r * 0.85, -r * 0.3, r * 0.95, r * 0.7);
      for (let i = 0; i < 5; i++) { const x0 = r * (0.95 - i * 0.38), w = Math.sin(T * 5 + i * 1.3 + p.ph) * r * 0.08; c.quadraticCurveTo(x0 - r * 0.12 + w, r * 0.55, x0 - r * 0.19 + w, r * (0.95 + (i % 2) * 0.12)); c.quadraticCurveTo(x0 - r * 0.26, r * 0.6, x0 - r * 0.38, r * 0.7); }
      c.bezierCurveTo(-r * 0.85, -r * 0.3, -r * 0.75, -r * 1.15, 0, -r * 1.2); c.closePath();
    };
    bzBody(c, cloak, col, 0, -r * 0.2, r * 1.1, lw * 1.3, { hi: 0.35, lo: -0.5 });
    c.save(); cloak(); c.clip();
    const ng = c.createRadialGradient(0, r * 0.3, r * 0.1, 0, r * 0.3, r * 0.9);   // nébuleuse
    ng.addColorStop(0, 'rgba(255,120,220,0.45)'); ng.addColorStop(0.5, 'rgba(80,40,180,0.35)'); ng.addColorStop(1, 'rgba(20,10,40,0)');
    c.fillStyle = ng; c.fillRect(-r * 1.2, -r * 0.4, r * 2.4, r * 1.6);
    if (!bzLite()) for (let i = 0; i < 14; i++) { const tw = 0.5 + 0.5 * Math.sin(T * 3 + i * 1.7); c.fillStyle = 'rgba(255,255,255,' + tw + ')'; circle(c, Math.sin(i * 12.9) * r * 0.75, r * (0.85 - (i * 0.37 % 1.1)), r * (0.018 + (i % 3) * 0.012)); c.fill(); }
    c.strokeStyle = shade(col, 0.3) + '90'; c.lineWidth = lw * 0.6;                 // plis
    c.beginPath(); c.moveTo(-r * 0.3, -r * 0.4); c.quadraticCurveTo(-r * 0.4, r * 0.2, -r * 0.5, r * 0.75); c.moveTo(r * 0.3, -r * 0.4); c.quadraticCurveTo(r * 0.4, r * 0.2, r * 0.45, r * 0.75); c.stroke();
    c.restore();
    // ouverture de la capuche : le vide, et l'œil
    c.beginPath(); c.ellipse(0, -r * 0.55, r * 0.45, r * 0.38, 0, 0, TAU);
    const vg = c.createRadialGradient(0, -r * 0.5, 0, 0, -r * 0.55, r * 0.45); vg.addColorStop(0, '#2a0f4a'); vg.addColorStop(1, '#07030f');
    inked(c, vg, lw);
    c.strokeStyle = shade(col, 0.35); c.lineWidth = lw * 0.8; c.beginPath(); c.ellipse(0, -r * 0.55, r * 0.45, r * 0.38, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    bzGlow(c, p.dx * r * 0.06, -r * 0.55, r * 0.55, '#ff4dd8', 0.55 + 0.2 * Math.sin(T * 4));
    bzEye(c, p, p.dx * r * 0.05, -r * 0.55, r * 0.2, { w: 1.2, iris: '#ff4dd8', lidCol: '#07030f', lid: 0.2, ir: 0.85 });
    // mains griffues flottantes
    for (const sd of [-1, 1]) {
      const hy = r * 0.05 + Math.sin(T * 2.5 + sd + p.ph) * r * 0.1;
      bzGlow(c, sd * r * 1.0, hy, r * 0.35, '#b58cff', 0.5);
      c.save(); c.translate(sd * r * 1.0, hy); c.scale(sd, 1);
      c.beginPath(); c.ellipse(0, 0, r * 0.16, r * 0.14, 0, 0, TAU); inked(c, volume(c, 0, 0, r * 0.16, p.k('#d9c2ff')), lw * 0.7);
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(r * 0.08, i * r * 0.08 - r * 0.03); c.quadraticCurveTo(r * 0.3, i * r * 0.12, r * 0.36, i * r * 0.16 + r * 0.06); c.quadraticCurveTo(r * 0.24, i * r * 0.1 + r * 0.04, r * 0.08, i * r * 0.08 + r * 0.03); c.closePath(); inked(c, p.k('#efe4ff'), lw * 0.5); }
      c.restore();
    }
    c.restore();
    for (let i = 0; i < 4; i++) shard(i, true);
  },
};

// Barre de vie : cadre biseauté, dégradé, traîne blanche des dégâts récents, crans pour les boss
function peindreVie(c, bx, y, bw, bh, f, show) {
  roundRect(c, bx - 2, y - 2, bw + 4, bh + 4, (bh + 4) / 2); c.fillStyle = INK; c.fill();
  roundRect(c, bx, y, bw, bh, bh / 2); c.fillStyle = '#4b3a68'; c.fill();
  if (show > f + 0.005) { roundRect(c, bx, y, Math.max(bh, bw * show), bh, bh / 2); c.fillStyle = '#fff2d8'; c.fill(); }
  if (f > 0) {
    const col = f > 0.5 ? '#4fd873' : f > 0.25 ? '#ffc02e' : '#ff4a55', w = Math.max(bh, bw * f);
    roundRect(c, bx, y, w, bh, bh / 2); c.fillStyle = col; c.fill();
    roundRect(c, bx + 1, y + bh * 0.55, Math.max(1, w - 2), bh * 0.42, bh * 0.2); c.fillStyle = shade(col, -0.28); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(bx + bh / 2, y + bh * 0.14, Math.max(0, w - bh), bh * 0.2);
  }
}
function drawHpBar(c, e, r, y) {
  const boss = e.def.boss, bw = Math.max(28, r * 2.2), bh = boss ? 8 : 5, bx = -bw / 2, f = clamp(e.hp / e.maxHp, 0, 1);
  e.hpShow = e.hpShow === undefined || e.hpShow < f ? f : Math.max(f, e.hpShow - Math.max(0.004, (e.hpShow - f) * 0.07));
  // barre au repos (le cas courant) : une image par longueur, partagée entre les ennemis de même taille
  if (!boss && !(e.shield > 0) && e.hpShow <= f + 0.005) {
    const n = Math.round(f * 40), g = c.globalAlpha; c.save(); c.translate(0, y);
    enImage(c, 'vie' + bw.toFixed(1) + '|' + n, bw / 2 + 3, 3, bh + 3, (b) => peindreVie(b, bx, 0, bw, bh, n / 40, 0)); c.restore(); c.globalAlpha = g;
  } else peindreVie(c, bx, y, bw, bh, f, e.hpShow);

  if (boss) { c.fillStyle = 'rgba(42,29,63,0.7)'; for (let i = 1; i < 4; i++) c.fillRect(bx + bw * i / 4 - 0.7, y, 1.4, bh); }
  if (e.shield > 0) {
    const sf = clamp(e.shield / (e.maxShield || 1), 0, 1);
    roundRect(c, bx - 1, y - 6, bw + 2, 5, 2.5); c.fillStyle = INK; c.fill();
    roundRect(c, bx, y - 5, Math.max(3, bw * sf), 3, 1.5); c.fillStyle = '#7fdcff'; c.fill();
  }
}
