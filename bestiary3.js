'use strict';

/* =====================================================================
   BESTIAIRE 3 : créatures propres aux mondes Prairie, Désert, Glacier, Volcan et Le Vide
   Style « chibi » : grosse tête, grands yeux brillants, relief doux, lueurs et petits détails animés.
   (outils bz* de bestiary.js ; on dessine tourné vers la droite, puis on retourne avec c.scale(f, 1)).
   ===================================================================== */

/* ---------------------------------------------------------------------
   STYLE « VINYLE » : figurines laquées. Contour teinté (jamais noir pur), ombre en aplat
   façon cel-shading, gros reflet de laque, lumière de contour et halo coloré.
   Les créatures de ce fichier sont dessinées avec ces outils : on remplace temporairement
   bzBody / inked / volume pendant leur dessin (wrap3), puis on remet les originaux.
   --------------------------------------------------------------------- */
let BZ3INK = '#1a1330';
function bz3Volume(c, x, y, r, col, hi, lo) {
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.38, r * 0.05, x, y, r * 1.2);
  g.addColorStop(0, shade(col, 0.5)); g.addColorStop(0.42, shade(col, 0.1)); g.addColorStop(0.58, shade(col, -0.16)); g.addColorStop(1, shade(col, -0.36));
  return g;
}
function bz3Inked(c, fill, lw) {
  c.fillStyle = fill; c.fill();
  c.lineWidth = lw * 1.1; c.strokeStyle = BZ3INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
}
function bz3Body(c, path, col, x, y, r, lw, o) {
  path(); c.fillStyle = bz3Volume(c, x, y, r, col); c.fill();
  c.save(); path(); c.clip();
  if (!bzLite()) {
    c.translate(-r * 0.06, -r * 0.1); path(); c.lineWidth = r * 0.16; c.strokeStyle = shade(col, 0.6) + '88'; c.stroke();   // lumière de contour
    c.setTransform(c.getTransform());
  }
  c.restore();
  if (!bzLite()) {   // grand reflet de laque + éclat
    c.save(); path(); c.clip(); c.globalAlpha *= 0.85; c.fillStyle = '#ffffff';
    c.beginPath(); c.ellipse(x - r * 0.38, y - r * 0.42, r * 0.26, r * 0.13, -0.6, 0, TAU); c.fill();
    circle(c, x - r * 0.12, y - r * 0.6, r * 0.05); c.fill(); c.restore();
  }
  path(); c.lineWidth = lw * 1.15; c.strokeStyle = BZ3INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
}
function wrap3(name) {
  const orig = ENEMY_ART[name];
  ENEMY_ART[name] = function (c, p) {
    const sb = bzBody, si = inked, sv = volume, sk = BZ3INK;
    BZ3INK = shade(p.k(p.col), -0.72);
    if (!bzLite() && !p.frozen) bzGlow(c, 0, 0, p.r * 1.7, p.k(p.col), 0.2);
    bzBody = bz3Body; inked = bz3Inked; volume = bz3Volume;
    try { orig(c, p); } finally { bzBody = sb; inked = si; volume = sv; BZ3INK = sk; }
  };
}

// Membre épais encré (de (x1,y1) à (x2,y2))
function bz3Limb(c, x1, y1, x2, y2, w, col, lw) {
  c.save(); c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.lineWidth = w + lw * 1.6; c.strokeStyle = BZ3INK; c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke();
  if (!bzLite()) { c.lineWidth = w * 0.28; c.strokeStyle = shade(col, 0.5) + 'aa'; c.beginPath(); c.moveTo(x1, y1 - w * 0.2); c.lineTo(x2, y2 - w * 0.2); c.stroke(); }
  c.restore();
}
// Corps en pelage : contour duveteux + relief
function bz3Fur(c, x, y, rx, ry, col, lw, n, amp, rot) {
  bzBody(c, () => bzFuzz(c, x, y, rx, ry, n || 12, amp || 0.07, rot || 0), col, x, y, Math.max(rx, ry), lw);
}
// Grand œil brillant (iris coloré), sourcil fâché facultatif
function bz3Eye(c, p, x, y, s, iris, tilt, col) { bzEye(c, p, x, y, s, { fx: p.f, iris, lidCol: col || p.k(p.col), tilt: tilt || 0, w: 0.88 }); }
// Étincelles / braises qui montent
function bz3Sparks(c, p, T, n, x, y, spread, rise, col, size) {
  if (bzLite() || p.frozen) return;
  for (let i = 0; i < n; i++) {
    const t = (T * 0.8 + i / n) % 1, wob = Math.sin(T * 3 + i * 5) * spread * 0.3;
    c.fillStyle = col; c.globalAlpha = (1 - t) * 0.9;
    circle(c, x + (i / n - 0.5) * spread + wob, y - t * rise, size * (1 - t * 0.5)); c.fill();
  }
  c.globalAlpha = 1;
}

Object.assign(ENEMY_ART, {
  /* ---- Prairie : Lapin enragé — gros yeux rouges, oreilles pliées, veine de colère ---- */
  lapin(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), pink = p.k('#ff9fb8'), cream = p.k('#fff6ee');
    const hop = bz2Bob(p, 0.65), air = hop > r * 0.15;
    c.save(); c.translate(0, -hop); c.scale(f, 1);
    bz3Fur(c, -r * 0.85, r * 0.3, r * 0.3, r * 0.28, '#ffffff', lw * 0.8, 9, 0.2);   // queue pompon
    bz3Limb(c, -r * 0.35, r * 0.5, -r * 0.55 - (air ? r * 0.25 : 0), r * 0.85, r * 0.3, shade(col, -0.12), lw);   // pattes arrière
    bz3Limb(c, r * 0.2, r * 0.55, r * 0.3 + (air ? r * 0.2 : 0), r * 0.9, r * 0.24, shade(col, -0.12), lw);
    bz3Fur(c, -r * 0.05, r * 0.25, r * 0.72, r * 0.55, col, lw, 12, 0.06);   // corps
    c.beginPath(); c.ellipse(r * 0.1, r * 0.4, r * 0.42, r * 0.32, 0, 0, TAU); c.fillStyle = cream; c.fill();
    for (const [x, a, d] of [[r * 0.15, -0.35, 0.08], [r * 0.55, 0.12, -0.08]]) {   // oreilles qui frétillent
      c.save(); c.translate(x, -r * 0.62); c.rotate(a + Math.sin(T * 6 + p.ph) * d);
      c.beginPath(); c.moveTo(-r * 0.2, 0); c.quadraticCurveTo(-r * 0.3, -r * 0.9, -r * 0.02, -r * 1.2); c.quadraticCurveTo(r * 0.3, -r * 0.9, r * 0.2, 0); c.closePath(); inked(c, col, lw);
      c.beginPath(); c.moveTo(-r * 0.1, -r * 0.05); c.quadraticCurveTo(-r * 0.16, -r * 0.8, -r * 0.01, -r * 1.0); c.quadraticCurveTo(r * 0.16, -r * 0.8, r * 0.1, -r * 0.05); c.closePath(); c.fillStyle = pink; c.fill(); c.restore();
    }
    bz3Fur(c, r * 0.4, -r * 0.18, r * 0.62, r * 0.55, col, lw * 1.05, 14, 0.06);   // tête
    c.beginPath(); c.ellipse(r * 0.62, r * 0.05, r * 0.3, r * 0.22, 0, 0, TAU); c.fillStyle = cream; c.fill();   // museau
    bz3Eye(c, p, r * 0.35, -r * 0.3, r * 0.25, '#d6182f', 0.4);
    bz3Eye(c, p, r * 0.68, -r * 0.3, r * 0.2, '#d6182f', 0.4);
    c.beginPath(); c.ellipse(r * 0.9, -r * 0.03, r * 0.1, r * 0.07, 0, 0, TAU); inked(c, '#ff5a86', lw * 0.6);   // nez
    c.strokeStyle = BZ3INK; c.lineWidth = lw * 0.55; c.lineCap = 'round';
    for (const dy of [-0.05, 0.08]) { c.beginPath(); c.moveTo(r * 0.8, r * (0.0 + dy)); c.lineTo(r * 1.25, r * (-0.12 + dy * 2.2)); c.stroke(); }   // moustaches
    c.beginPath(); c.rect(r * 0.7, r * 0.1, r * 0.1, r * 0.2); inked(c, '#ffffff', lw * 0.55); c.beginPath(); c.rect(r * 0.82, r * 0.1, r * 0.1, r * 0.2); inked(c, '#ffffff', lw * 0.55);   // dents
    bzBlush(c, r * 0.5, r * 0.05, r * 0.22);
    if (!bzLite()) { const k = 1 + Math.sin(T * 9) * 0.15; c.save(); c.translate(r * 0.12, -r * 0.62); c.scale(k, k); c.strokeStyle = '#ff2a3a'; c.lineWidth = r * 0.07; c.lineCap = 'round';   // 💢
      for (const [a, b] of [[0, 1], [1, 0]]) { c.beginPath(); c.arc(a ? r * 0.07 : -r * 0.07, b ? -r * 0.07 : r * 0.07, r * 0.1, a ? 3.5 : 0.4, a ? 5.5 : 2.3); c.stroke(); } c.restore(); }
    bz3Limb(c, r * 0.1, r * 0.35, r * 0.4, r * 0.55, r * 0.2, col, lw);   // patte avant
    c.restore();
  },

  /* ---- Prairie : Abeille guerrière — casque doré, lance, ailes vibrantes (vole) ---- */
  abeille(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), gold = p.k('#ffe27a');
    c.save(); c.translate(0, Math.sin(T * 6 + p.ph) * r * 0.1); c.scale(f, 1);
    const fl = p.frozen ? 0.3 : Math.sin(T * 40 + p.ph) * 0.4;
    for (const [a, len] of [[-1.15, 1.15], [-0.6, 0.95]]) { c.save(); c.globalAlpha *= 0.85; bz2Wing(c, -r * 0.2, -r * 0.5, r * len, r * 0.55, a + fl, 'rgba(225,242,255,0.9)', lw * 0.7); c.restore(); }
    c.beginPath(); c.moveTo(-r * 0.95, r * 0.25); c.lineTo(-r * 1.5, r * 0.3); c.lineTo(-r * 0.95, r * 0.5); c.closePath(); inked(c, '#4a3216', lw * 0.8);   // dard
    bz3Limb(c, -r * 0.1, r * 0.55, -r * 0.2, r * 0.95, r * 0.12, '#4a3216', lw * 0.6); bz3Limb(c, r * 0.15, r * 0.55, r * 0.2, r * 0.95, r * 0.12, '#4a3216', lw * 0.6);
    const body = () => { c.beginPath(); c.ellipse(-r * 0.3, r * 0.2, r * 0.9, r * 0.62, 0.05, 0, TAU); };
    bzBody(c, body, col, -r * 0.3, r * 0.2, r * 0.85, lw);
    c.save(); body(); c.clip(); c.fillStyle = '#2b2118';
    for (const x of [-0.95, -0.45, 0.05]) { c.beginPath(); c.ellipse(r * x, r * 0.2, r * 0.13, r * 0.9, 0, 0, TAU); c.fill(); }
    bzFuzz(c, r * 0.35, r * 0.2, r * 0.3, r * 0.5, 8, 0.2); c.fillStyle = shade(col, 0.35); c.fill(); c.restore();
    body(); c.lineWidth = lw; c.strokeStyle = BZ3INK; c.stroke();
    bzGloss(c, -r * 0.55, -r * 0.1, r * 0.2, r * 0.08, -0.3, 0.6);
    bz3Limb(c, r * 0.25, r * 0.3, r * 0.75, r * 0.55, r * 0.14, '#4a3216', lw * 0.6);   // bras + lance
    bz3Limb(c, r * 0.75, r * 0.8, r * 0.75, -r * 0.4, r * 0.06, '#8a5a2a', lw * 0.5);
    c.beginPath(); c.moveTo(r * 0.68, -r * 0.4); c.lineTo(r * 0.75, -r * 0.8); c.lineTo(r * 0.82, -r * 0.4); c.closePath(); inked(c, '#dfe8f0', lw * 0.6);
    bzBody(c, () => { c.beginPath(); c.arc(r * 0.5, -r * 0.15, r * 0.52, 0, TAU); }, col, r * 0.5, -r * 0.15, r * 0.52, lw);
    bz3Eye(c, p, r * 0.52, -r * 0.1, r * 0.24, '#2a1a08', 0.4, col); bz3Eye(c, p, r * 0.82, -r * 0.1, r * 0.17, '#2a1a08', 0.4, col);
    bzMouth(c, p, r * 0.72, r * 0.15, r * 0.12, 'teeth'); bzBlush(c, r * 0.4, r * 0.1, r * 0.17);
    c.beginPath(); c.arc(r * 0.45, -r * 0.3, r * 0.55, Math.PI * 1.05, Math.PI * 1.95); c.lineTo(r * 0.0, -r * 0.3); c.closePath(); inked(c, gold, lw * 0.9);   // casque
    c.beginPath(); c.moveTo(r * 0.3, -r * 0.82); c.lineTo(r * 0.45, -r * 1.1); c.lineTo(r * 0.6, -r * 0.82); c.closePath(); inked(c, '#e03a3a', lw * 0.6);   // aigrette
    for (const s of [0, 1]) { c.beginPath(); c.moveTo(r * (0.55 + s * 0.2), -r * 0.62); c.quadraticCurveTo(r * (0.65 + s * 0.35), -r * 1.1, r * (0.95 + s * 0.35), -r * 1.0); c.lineWidth = lw * 0.6; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke(); circle(c, r * (0.95 + s * 0.35), -r * 1.0, r * 0.07); c.fillStyle = '#ffd02a'; c.fill(); }
    c.restore();
  },

  /* ---- Désert : Scorpion des dunes — carapace à plaques, queue articulée, venin luisant ---- */
  scorpion(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.35), light = shade(col, 0.3);
    c.save(); c.translate(0, -bz2Bob(p, 0.05)); c.scale(f, 1);
    for (let i = 0; i < 4; i++) { const x = -r * 0.4 + i * r * 0.27, s = Math.sin(p.walk * 9 + i * 1.6) * r * 0.14; bz3Limb(c, x, r * 0.35, x - r * 0.1 + s, r * 0.78, r * 0.1, dark, lw * 0.7); }
    const sw = Math.sin(T * 3.5 + p.ph) * r * 0.1;
    const seg = [[-r * 0.65, r * 0.1], [-r * 1.05, r * 0.0], [-r * 1.25, -r * 0.4 + sw], [-r * 1.1, -r * 0.8 + sw], [-r * 0.75, -r * 1.0 + sw * 1.4]];
    seg.forEach(([x, y], i) => { const k = 0.26 - i * 0.015; bzBody(c, () => { c.beginPath(); c.arc(x, y, r * k, 0, TAU); }, col, x, y, r * k, lw * 0.8); });
    const [tx, ty] = seg[4]; if (!bzLite()) bzGlow(c, tx + r * 0.2, ty + r * 0.25, r * 0.5, '#7aff4a', 0.8);
    c.beginPath(); c.moveTo(tx - r * 0.05, ty - r * 0.2); c.quadraticCurveTo(tx + r * 0.5, ty - r * 0.2, tx + r * 0.4, ty + r * 0.3); c.quadraticCurveTo(tx + r * 0.25, ty, tx - r * 0.05, ty + r * 0.15); c.closePath(); inked(c, '#7a1020', lw * 0.8);   // dard
    circle(c, tx + r * 0.38, ty + r * 0.4 + ((T * 1.5) % 1) * r * 0.3, r * 0.06); c.fillStyle = '#9aff5a'; c.fill();   // goutte de venin
    const body = () => { c.beginPath(); c.ellipse(0, r * 0.2, r * 0.82, r * 0.55, 0, 0, TAU); };
    bzBody(c, body, col, 0, r * 0.2, r * 0.8, lw);
    c.save(); body(); c.clip(); c.strokeStyle = dark; c.lineWidth = lw * 0.7;
    for (const x of [-0.5, -0.15, 0.2]) { c.beginPath(); c.ellipse(r * x, r * 0.2, r * 0.18, r * 0.8, 0, 0, TAU); c.stroke(); }
    c.beginPath(); c.moveTo(-r * 0.9, r * 0.2); c.lineTo(r * 0.9, r * 0.2); c.stroke(); c.restore();
    bzGloss(c, -r * 0.3, -r * 0.05, r * 0.28, r * 0.08, -0.15, 0.55);
    for (const [y, a] of [[-0.08, 0.28], [0.52, -0.28]]) {   // grandes pinces
      c.save(); c.translate(r * 0.62, r * y); c.rotate(a + Math.sin(T * 4 + y * 9) * 0.15);
      bz3Limb(c, 0, 0, r * 0.4, 0, r * 0.2, col, lw);
      c.beginPath(); c.ellipse(r * 0.68, 0, r * 0.34, r * 0.24, 0, 0, TAU); inked(c, col, lw);
      c.beginPath(); c.moveTo(r * 0.9, -r * 0.1); c.quadraticCurveTo(r * 1.25, -r * 0.35, r * 1.2, -r * 0.02); c.lineTo(r * 0.95, r * 0.04); c.closePath(); inked(c, light, lw * 0.8); c.restore();
    }
    c.beginPath(); c.arc(r * 0.45, r * 0.0, r * 0.34, 0, TAU); inked(c, shade(col, 0.1), lw);
    bz3Eye(c, p, r * 0.4, -r * 0.06, r * 0.19, '#2a1008', 0.35); bz3Eye(c, p, r * 0.62, -r * 0.0, r * 0.14, '#2a1008', 0.35);
    bz3Sparks(c, p, T, 3, 0, r * 0.9, r * 1.6, r * 0.5, 'rgba(235,205,140,0.8)', r * 0.05);
    c.restore();
  },

  /* ---- Désert : Momie ensevelie — bandelettes, yeux verts spectraux, scarabée en or ---- */
  momie(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.35);
    c.save(); c.translate(0, -bz2Bob(p, 0.1)); c.scale(f, 1);
    bz3Limb(c, -r * 0.25, r * 0.55, -r * 0.3 + Math.sin(p.walk * 9) * r * 0.1, r * 0.95, r * 0.26, col, lw); bz3Limb(c, r * 0.2, r * 0.55, r * 0.25 - Math.sin(p.walk * 9) * r * 0.1, r * 0.95, r * 0.26, col, lw);
    const w1 = Math.sin(T * 4 + p.ph) * r * 0.14;
    for (const [y, l] of [[0.2, 0.8], [0.5, 0.6]]) { c.beginPath(); c.moveTo(-r * 0.6, r * y); c.quadraticCurveTo(-r * (0.6 + l * 0.6), r * (y + 0.2) + w1, -r * (0.7 + l), r * (y - 0.05) - w1); c.lineWidth = r * 0.17; c.lineCap = 'round'; c.strokeStyle = BZ3INK; c.stroke(); c.lineWidth = r * 0.09; c.strokeStyle = col; c.stroke(); }   // bandelettes qui flottent
    const body = () => { c.beginPath(); c.moveTo(-r * 0.62, r * 0.75); c.quadraticCurveTo(-r * 0.8, r * 0.0, -r * 0.5, -r * 0.45); c.quadraticCurveTo(-r * 0.4, -r * 0.95, r * 0.1, -r * 1.0); c.quadraticCurveTo(r * 0.7, -r * 0.95, r * 0.65, -r * 0.4); c.quadraticCurveTo(r * 0.8, r * 0.0, r * 0.62, r * 0.75); c.closePath(); };
    bzBody(c, body, col, 0, -r * 0.1, r * 0.95, lw);
    c.save(); body(); c.clip(); c.strokeStyle = dark; c.lineWidth = lw * 0.65; c.lineCap = 'round';
    for (let i = -4; i < 7; i++) { const y = r * (i * 0.2 - 0.55); c.beginPath(); c.moveTo(-r * 0.9, y + r * 0.12); c.quadraticCurveTo(0, y - r * 0.08 * (i % 2 ? 1 : -1), r * 0.9, y + r * 0.05); c.stroke(); }
    c.fillStyle = '#120c20'; c.beginPath(); c.roundRect(-r * 0.2, -r * 0.6, r * 0.85, r * 0.34, r * 0.17); c.fill(); c.restore();   // fente du regard
    bzGloss(c, -r * 0.3, -r * 0.7, r * 0.2, r * 0.07, -0.4, 0.5);
    bzGlow(c, r * 0.18, -r * 0.43, r * 0.4, '#5aff8a', 0.7); bzGlow(c, r * 0.5, -r * 0.43, r * 0.4, '#5aff8a', 0.7);
    bzEye(c, p, r * 0.15, -r * 0.43, r * 0.13, { fx: f, glow: '#6aff9a', iris: '#eafff0' }); bzEye(c, p, r * 0.48, -r * 0.43, r * 0.13, { fx: f, glow: '#6aff9a', iris: '#eafff0' });
    c.beginPath(); c.moveTo(r * 0.0, r * 0.05); c.lineTo(r * 0.14, r * 0.28); c.lineTo(r * 0.0, r * 0.5); c.lineTo(-r * 0.14, r * 0.28); c.closePath(); inked(c, '#f2c230', lw * 0.7);   // scarabée d'or
    circle(c, 0, r * 0.28, r * 0.05); c.fillStyle = '#2aa8c8'; c.fill();
    bz3Limb(c, r * 0.45, r * 0.0, r * 1.05, r * 0.08 + Math.sin(T * 3 + p.ph) * r * 0.06, r * 0.24, col, lw);   // bras tendu
    bz3Sparks(c, p, T, 4, 0, r * 0.9, r * 1.4, r * 0.8, 'rgba(225,200,140,0.7)', r * 0.045);
    c.restore();
  },

  /* ---- Glacier : Loup des neiges — crinière givrée, yeux de glace, souffle gelé ---- */
  loup(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.32), white = p.k('#f4f9ff');
    c.save(); c.translate(0, -bz2Bob(p, 0.22)); c.scale(f, 1);
    const tl = Math.sin(T * 6 + p.ph) * r * 0.12;
    c.beginPath(); c.moveTo(-r * 0.7, r * 0.15); c.bezierCurveTo(-r * 1.5, r * 0.1 + tl, -r * 1.7, -r * 0.6 + tl, -r * 1.35, -r * 0.8 + tl); c.bezierCurveTo(-r * 1.1, -r * 0.3, -r * 0.9, -r * 0.1, -r * 0.5, r * 0.45); c.closePath(); inked(c, col, lw);
    c.beginPath(); c.moveTo(-r * 1.2, -r * 0.65 + tl); c.quadraticCurveTo(-r * 1.4, -r * 0.8 + tl, -r * 1.35, -r * 0.8 + tl); c.lineTo(-r * 1.5, -r * 0.55 + tl); c.closePath(); c.fillStyle = white; c.fill();
    for (const [x, ph] of [[-0.5, 0], [-0.15, 2.4], [0.3, 1.1], [0.6, 3.4]]) bz3Limb(c, r * x, r * 0.45, r * x + Math.sin(p.walk * 9 + ph) * r * 0.2, r * 0.9, r * 0.2, ph > 2 ? dark : col, lw);
    bz3Fur(c, -r * 0.1, r * 0.15, r * 0.88, r * 0.52, col, lw, 14, 0.07);
    c.save(); bzFuzz(c, -r * 0.1, r * 0.15, r * 0.88, r * 0.52, 14, 0.07); c.clip(); c.fillStyle = white; c.beginPath(); c.ellipse(-r * 0.1, r * 0.62, r * 1.0, r * 0.3, 0, 0, TAU); c.fill(); c.restore();
    bzStrands(c, -r * 0.4, 0, r * 0.4, r * 0.25, 7, shade(col, -0.25), r * 0.14, lw * 0.4);
    if (!bzLite()) for (const [x, y] of [[-0.55, -0.32], [-0.25, -0.42], [0.05, -0.38]]) { c.beginPath(); c.moveTo(r * x, r * y); c.lineTo(r * (x + 0.07), r * (y - 0.28)); c.lineTo(r * (x + 0.14), r * y); c.closePath(); inked(c, '#bfe8ff', lw * 0.5); }   // cristaux de givre
    bz3Fur(c, r * 0.5, -r * 0.05, r * 0.5, r * 0.46, shade(col, 0.08), lw, 10, 0.13);   // crinière
    for (const x of [0.25, 0.7]) { c.beginPath(); c.moveTo(r * x, -r * 0.35); c.lineTo(r * (x + 0.05), -r * 0.95); c.lineTo(r * (x + 0.32), -r * 0.4); c.closePath(); inked(c, col, lw * 0.9); c.beginPath(); c.moveTo(r * (x + 0.07), -r * 0.42); c.lineTo(r * (x + 0.08), -r * 0.78); c.lineTo(r * (x + 0.22), -r * 0.45); c.closePath(); c.fillStyle = p.k('#ffb8d0'); c.fill(); }
    const head = () => { c.beginPath(); c.moveTo(r * 0.25, -r * 0.35); c.quadraticCurveTo(r * 0.8, -r * 0.55, r * 1.0, -r * 0.1); c.lineTo(r * 1.45, r * 0.0); c.quadraticCurveTo(r * 1.55, r * 0.2, r * 1.2, r * 0.3); c.quadraticCurveTo(r * 0.6, r * 0.5, r * 0.3, r * 0.2); c.closePath(); };
    bzBody(c, head, col, r * 0.8, -r * 0.05, r * 0.65, lw);
    c.save(); head(); c.clip(); c.fillStyle = white; c.beginPath(); c.ellipse(r * 1.1, r * 0.32, r * 0.55, r * 0.18, 0, 0, TAU); c.fill(); c.restore();
    c.beginPath(); c.ellipse(r * 1.45, r * 0.03, r * 0.11, r * 0.08, 0, 0, TAU); inked(c, '#1a2a3a', lw * 0.5);
    bzGloss(c, r * 1.35, -r * 0.01, r * 0.03, r * 0.02, 0, 0.9);
    bz3Eye(c, p, r * 0.78, -r * 0.18, r * 0.2, '#37b4ff', 0.4);
    for (const x of [1.05, 1.28]) fang(c, r * x, r * 0.27, r * 0.1, r * 0.22, lw * 0.5);
    if (!bzLite() && !p.frozen) for (let i = 0; i < 3; i++) { const t = (T * 0.9 + i / 3) % 1; c.fillStyle = 'rgba(225,245,255,' + (0.6 - t * 0.6) + ')'; circle(c, r * (1.6 + t * 0.6), r * (0.05 - t * 0.3), r * (0.08 + t * 0.12)); c.fill(); }   // buée
    c.restore();
  },

  /* ---- Glacier : Bonhomme de neige — écharpe flottante, chapeau, nez carotte, joues roses ---- */
  bonhomme(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = '#2b3a55';
    c.save(); c.translate(0, -bz2Bob(p, 0.15)); c.scale(f, 1);
    bz3Limb(c, -r * 0.4, r * 0.85, -r * 0.4, r * 1.0, r * 0.01, col, 0);
    bz2Ball(c, 0, r * 0.45, r * 0.68, col, lw);
    bzGloss(c, -r * 0.28, r * 0.25, r * 0.16, r * 0.07, -0.5, 0.6);
    for (const s of [-1, 1]) {   // bras en brindilles
      const wv = Math.sin(T * 4 + s * 2) * r * 0.1, ex = s * r * 1.05, ey = -r * 0.25 + wv;
      c.strokeStyle = '#6b4a2a'; c.lineCap = 'round'; c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(s * r * 0.45, r * 0.0); c.lineTo(ex, ey); c.stroke();
      c.lineWidth = r * 0.06; for (const a of [-0.6, 0.5]) { c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + s * r * 0.2, ey + Math.sin(a) * r * 0.25); c.stroke(); }
    }
    c.fillStyle = dark; for (const y of [0.3, 0.55, 0.8]) { circle(c, r * 0.05, r * y, r * 0.065); c.fill(); }
    bz2Ball(c, 0, -r * 0.42, r * 0.5, col, lw);
    bzGloss(c, -r * 0.2, -r * 0.65, r * 0.13, r * 0.06, -0.5, 0.6);
    c.beginPath(); c.ellipse(0, -r * 0.68, r * 0.62, r * 0.12, 0, 0, TAU); inked(c, dark, lw * 0.8);   // chapeau
    c.beginPath(); c.roundRect(-r * 0.36, -r * 1.3, r * 0.72, r * 0.62, r * 0.08); inked(c, dark, lw * 0.9);
    c.fillStyle = '#d6283a'; c.fillRect(-r * 0.36, -r * 0.92, r * 0.72, r * 0.12);
    for (const [x, y] of [[0.1, -0.88], [0.22, -0.9]]) { circle(c, r * x, r * y, r * 0.05); c.fillStyle = '#e0443a'; c.fill(); }
    bz3Eye(c, p, r * 0.05, -r * 0.42, r * 0.12, '#1a1a1a', 0.2); bz3Eye(c, p, r * 0.3, -r * 0.42, r * 0.12, '#1a1a1a', 0.2);
    bzBlush(c, r * 0.28, -r * 0.22, r * 0.17);
    c.beginPath(); c.moveTo(r * 0.2, -r * 0.3); c.lineTo(r * 0.85, -r * 0.2); c.lineTo(r * 0.2, -r * 0.14); c.closePath(); inked(c, '#ff8a2a', lw * 0.7);
    c.beginPath(); c.moveTo(r * 0.3, -r * 0.27); c.lineTo(r * 0.7, -r * 0.2); c.strokeStyle = '#ffc07a'; c.lineWidth = lw * 0.4; c.stroke();
    c.fillStyle = '#2a2a2a'; for (let i = 0; i < 4; i++) { const a = 0.3 + i * 0.35; circle(c, r * (0.08 + Math.cos(a * 3.14) * 0.0 + i * 0.07), r * (-0.05 + Math.sin(a * 3.14) * 0.05), r * 0.03); c.fill(); }
    const sw = Math.sin(T * 5 + p.ph) * r * 0.15;   // écharpe
    c.beginPath(); c.moveTo(-r * 0.4, -r * 0.05); c.quadraticCurveTo(0, r * 0.18, r * 0.42, -r * 0.05); c.lineWidth = r * 0.22; c.strokeStyle = BZ3INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.14; c.strokeStyle = '#d6283a'; c.stroke();
    c.beginPath(); c.moveTo(-r * 0.4, -r * 0.03); c.quadraticCurveTo(-r * 0.8, r * 0.05 + sw, -r * 1.0, r * 0.3 + sw); c.lineWidth = r * 0.2; c.strokeStyle = BZ3INK; c.stroke(); c.lineWidth = r * 0.12; c.strokeStyle = '#d6283a'; c.stroke();
    bz3Sparks(c, p, T, 4, 0, -r * 0.2, r * 1.8, r * 1.0, 'rgba(225,245,255,0.95)', r * 0.045);
    c.restore();
  },

  /* ---- Volcan : Salamandre de feu — dos en flammes, taches de lave, queue incandescente ---- */
  salamandre(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.4), belly = p.k('#ffd08a');
    c.save(); c.translate(0, -bz2Bob(p, 0.12)); c.scale(f, 1);
    const sw = Math.sin(T * 7 + p.ph) * r * 0.2;
    c.beginPath(); c.moveTo(-r * 0.6, r * 0.2); c.bezierCurveTo(-r * 1.2, r * 0.6 + sw, -r * 1.5, r * 0.3 + sw, -r * 1.8, r * 0.0 + sw); c.lineCap = 'round';
    c.lineWidth = r * 0.55; c.strokeStyle = BZ3INK; c.stroke(); c.lineWidth = r * 0.38; c.strokeStyle = col; c.stroke(); c.lineWidth = r * 0.12; c.strokeStyle = '#ffb030'; c.stroke();
    const fx = -r * 1.8, fy = r * 0.0 + sw; bzGlow(c, fx, fy, r * 0.9, '#ff9a20', 0.9);
    for (let i = 0; i < 3; i++) { const a = -0.6 + i * 0.6 + Math.sin(T * 10 + i) * 0.15; c.beginPath(); c.moveTo(fx, fy + r * 0.12); c.quadraticCurveTo(fx - r * 0.35, fy + Math.sin(a) * r * 0.5, fx - r * 0.45, fy - r * 0.55 - i * r * 0.06); c.quadraticCurveTo(fx - r * 0.1, fy - r * 0.15, fx + r * 0.1, fy - r * 0.05); c.closePath(); inked(c, i == 1 ? '#fff08a' : '#ff7a1a', lw * 0.5); }
    for (const [x, ph] of [[-0.45, 0], [0.4, 2.5]]) { bz3Limb(c, r * x, r * 0.4, r * x + Math.sin(p.walk * 9 + ph) * r * 0.18, r * 0.8, r * 0.22, dark, lw); bz3Limb(c, r * (x - 0.15), r * 0.4, r * (x - 0.15) - Math.sin(p.walk * 9 + ph) * r * 0.15, r * 0.78, r * 0.2, col, lw); }
    const body = () => { c.beginPath(); c.ellipse(0, r * 0.2, r * 0.92, r * 0.5, 0, 0, TAU); };
    bzBody(c, body, col, 0, r * 0.2, r * 0.88, lw);
    c.save(); body(); c.clip(); c.fillStyle = belly; c.beginPath(); c.ellipse(0, r * 0.62, r * 1.0, r * 0.3, 0, 0, TAU); c.fill();
    for (const [x, y, s] of [[-0.65, 0.0, 0.14], [-0.3, -0.12, 0.17], [0.08, -0.15, 0.15], [0.45, -0.05, 0.12], [-0.5, 0.25, 0.1], [-0.05, 0.2, 0.1]]) { bzGlow(c, r * x, r * y, r * s * 2.2, '#ffcf40', 0.5); circle(c, r * x, r * y, r * s); c.fillStyle = '#ffd860'; c.fill(); c.lineWidth = lw * 0.4; c.strokeStyle = '#c0501a'; c.stroke(); }
    c.restore();
    for (let i = 0; i < 4; i++) { const fl = Math.sin(T * 9 + i * 1.7 + p.ph) * r * 0.07, x = -r * 0.5 + i * r * 0.33; c.beginPath(); c.moveTo(x - r * 0.12, -r * 0.2); c.quadraticCurveTo(x - r * 0.05, -r * (0.55 + (i % 2) * 0.15) + fl, x, -r * (0.65 + (i % 2) * 0.15) + fl); c.quadraticCurveTo(x + r * 0.06, -r * 0.5, x + r * 0.12, -r * 0.2); c.closePath(); inked(c, '#ff8a1a', lw * 0.5); }
    const head = () => { c.beginPath(); c.ellipse(r * 0.95, r * 0.0, r * 0.52, r * 0.42, 0.05, 0, TAU); };
    bzBody(c, head, col, r * 0.95, r * 0.0, r * 0.5, lw);
    bzGloss(c, r * 0.78, -r * 0.22, r * 0.15, r * 0.06, -0.3, 0.6);
    bz3Eye(c, p, r * 1.0, -r * 0.1, r * 0.22, '#ffb820', 0.3);
    circle(c, r * 1.4, r * 0.02, r * 0.04); c.fillStyle = BZ3INK; c.fill();
    bzMouth(c, p, r * 1.15, r * 0.2, r * 0.18, 'smile'); bzBlush(c, r * 0.85, r * 0.12, r * 0.18);
    if (!bzLite() && (T * 0.8 + p.ph) % 2 < 0.45) { c.beginPath(); c.moveTo(r * 1.35, r * 0.2); c.quadraticCurveTo(r * 1.7, r * 0.25, r * 1.8, r * 0.1); c.lineTo(r * 1.65, r * 0.35); c.closePath(); inked(c, '#ff3a3a', lw * 0.4); }
    bz3Sparks(c, p, T, 5, -r * 0.2, -r * 0.3, r * 1.6, r * 1.0, '#ffb030', r * 0.045);
    c.restore();
  },

  /* ---- Volcan : Golem de magma — roche basaltique, cœur de lave, poings fondus ---- */
  magmoid(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), lava = '#ff7a1a', pulse = 0.5 + Math.sin(T * 3 + p.ph) * 0.2;
    c.save(); c.translate(0, -bz2Bob(p, 0.07)); c.scale(f, 1);
    bz3Limb(c, -r * 0.4, r * 0.55, -r * 0.4 + Math.sin(p.walk * 9) * r * 0.1, r * 1.0, r * 0.4, shade(col, -0.15), lw);
    bz3Limb(c, r * 0.35, r * 0.55, r * 0.35 - Math.sin(p.walk * 9) * r * 0.1, r * 1.0, r * 0.4, shade(col, -0.15), lw);
    bzGlow(c, 0, r * 0.1, r * 1.5, lava, pulse * 0.8);
    const body = () => { c.beginPath(); c.moveTo(-r * 0.85, r * 0.65); c.lineTo(-r * 1.0, -r * 0.05); c.lineTo(-r * 0.7, -r * 0.55); c.lineTo(-r * 0.3, -r * 0.95); c.lineTo(r * 0.3, -r * 1.0); c.lineTo(r * 0.75, -r * 0.6); c.lineTo(r * 1.0, r * 0.0); c.lineTo(r * 0.85, r * 0.7); c.closePath(); };
    bzBody(c, body, col, 0, 0, r * 1.0, lw * 1.15);
    c.save(); body(); c.clip();
    c.fillStyle = shade(col, 0.18); c.beginPath(); c.moveTo(-r * 0.7, -r * 0.55); c.lineTo(-r * 0.3, -r * 0.95); c.lineTo(r * 0.0, -r * 0.2); c.lineTo(-r * 0.6, -r * 0.05); c.closePath(); c.fill();   // facettes
    c.fillStyle = shade(col, -0.2); c.beginPath(); c.moveTo(r * 0.3, -r * 1.0); c.lineTo(r * 0.75, -r * 0.6); c.lineTo(r * 0.9, r * 0.5); c.lineTo(r * 0.3, r * 0.1); c.closePath(); c.fill();
    c.strokeStyle = lava; c.lineWidth = lw * 1.0; c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = lava; c.shadowBlur = bzLite() ? 0 : r * 0.3;
    for (const pts of [[[-0.85, -0.2], [-0.5, 0.05], [-0.65, 0.35], [-0.4, 0.65]], [[0.6, -0.5], [0.3, -0.1], [0.55, 0.2], [0.35, 0.65]], [[-0.1, 0.7], [-0.2, 0.35], [0.0, 0.1]]]) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(r * x, r * y) : c.moveTo(r * x, r * y)); c.stroke(); }
    c.shadowBlur = 0; c.restore();
    c.beginPath(); c.arc(0, r * 0.3, r * 0.22, 0, TAU); c.fillStyle = '#ffd060'; c.fill(); bzGlow(c, 0, r * 0.3, r * 0.5, '#ffb030', pulse + 0.3);   // cœur de lave
    for (const [x, y] of [[-1.0, 0.2], [1.0, 0.25]]) { bz2Ball(c, r * x, r * y, r * 0.36, shade(col, 0.05), lw); c.strokeStyle = lava; c.lineWidth = lw * 0.7; c.beginPath(); c.moveTo(r * (x - 0.15), r * (y + 0.05)); c.lineTo(r * x, r * (y - 0.12)); c.lineTo(r * (x + 0.15), r * (y + 0.1)); c.stroke(); }
    bz3Eye(c, p, r * 0.05, -r * 0.4, r * 0.2, '#ffe070', 0.45, col); bz3Eye(c, p, r * 0.5, -r * 0.4, r * 0.2, '#ffe070', 0.45, col);
    bzGlow(c, r * 0.05, -r * 0.4, r * 0.35, '#ffb030', 0.6); bzGlow(c, r * 0.5, -r * 0.4, r * 0.35, '#ffb030', 0.6);
    bzMouth(c, p, r * 0.28, -r * 0.08, r * 0.28, 'teeth');
    bz3Sparks(c, p, T, 5, 0, -r * 0.9, r * 1.5, r * 0.9, '#ffa030', r * 0.06);
    c.restore();
  },

  /* ---- Le Vide : Spectre — drap spectral, lueur violette, filaments d'âme (vole) ---- */
  spectre(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, Math.sin(T * 3 + p.ph) * r * 0.14); c.scale(f, 1);
    bzGlow(c, 0, 0, r * 1.9, '#9b6bff', 0.45);
    const w = Math.sin(T * 5 + p.ph) * r * 0.14;
    c.save(); c.globalAlpha *= 0.55;   // traîne translucide
    c.beginPath(); c.moveTo(-r * 0.5, r * 0.5); c.quadraticCurveTo(-r * 1.2, r * 0.6 + w, -r * 1.7, r * 1.0 - w); c.quadraticCurveTo(-r * 1.1, r * 0.9, -r * 0.2, r * 0.95); c.closePath(); c.fillStyle = shade(col, 0.2); c.fill(); c.restore();
    const body = () => { c.beginPath(); c.moveTo(-r * 0.8, r * 0.78 + w); c.quadraticCurveTo(-r * 1.0, -r * 0.2, -r * 0.55, -r * 0.7); c.quadraticCurveTo(0, -r * 1.15, r * 0.55, -r * 0.7); c.quadraticCurveTo(r * 1.0, -r * 0.2, r * 0.8, r * 0.78 - w); for (let i = 0; i < 4; i++) c.quadraticCurveTo(r * (0.6 - i * 0.4), r * (1.1 + (i % 2 ? w : -w) / r), r * (0.4 - i * 0.4), r * 0.78); c.closePath(); };
    c.save(); c.globalAlpha *= 0.9; bzBody(c, body, col, 0, -r * 0.1, r * 1.0, lw); c.restore();
    c.save(); body(); c.clip(); const g = c.createLinearGradient(0, r * 0.1, 0, r * 1.0); g.addColorStop(0, shade(col, 0.5) + '00'); g.addColorStop(1, shade(col, 0.5) + 'aa'); c.fillStyle = g; c.fillRect(-r, 0, r * 2, r * 1.2); c.restore();
    bzGloss(c, -r * 0.35, -r * 0.55, r * 0.2, r * 0.09, -0.5, 0.7);
    for (const s of [-1, 1]) { const a = Math.sin(T * 4 + s) * r * 0.1; c.beginPath(); c.moveTo(s * r * 0.8, r * 0.0); c.quadraticCurveTo(s * r * 1.3, r * 0.25 + a, s * r * 1.15, r * 0.65 + a); c.lineWidth = r * 0.26; c.lineCap = 'round'; c.strokeStyle = BZ3INK; c.stroke(); c.lineWidth = r * 0.16; c.strokeStyle = col; c.stroke(); }
    for (const x of [-0.05, 0.4]) { c.beginPath(); c.ellipse(r * x, -r * 0.3, r * 0.19, r * 0.27, 0, 0, TAU); c.fillStyle = '#150a2a'; c.fill(); bzGlow(c, r * x, -r * 0.3, r * 0.35, '#e0c8ff', 0.8); bz3Eye(c, p, r * x, -r * 0.3, r * 0.15, '#ffffff', 0.35, col); }
    c.beginPath(); c.ellipse(r * 0.2, r * 0.18, r * 0.12, r * 0.17, 0, 0, TAU); c.fillStyle = '#150a2a'; c.fill(); c.lineWidth = lw * 0.6; c.strokeStyle = BZ3INK; c.stroke();
    bzBlush(c, r * 0.0, -r * 0.0, r * 0.2);
    bz3Sparks(c, p, T, 5, 0, r * 0.7, r * 1.6, r * 1.4, 'rgba(210,180,255,0.9)', r * 0.05);
    c.restore();
  },

  /* ---- Le Vide : Œil du Vide — iris cosmique, tentacules à ventouses, anneau de runes ---- */
  orbe(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, Math.sin(T * 2.5 + p.ph) * r * 0.1); c.scale(f, 1);
    bzGlow(c, 0, 0, r * 1.9, '#ff4ad8', 0.4);
    for (let i = 0; i < 5; i++) {   // tentacules
      const a = T * 2 + i * 1.3 + p.ph, bx = (i - 2) * r * 0.22;
      c.beginPath(); c.moveTo(bx, r * 0.45); c.bezierCurveTo(bx + Math.cos(a) * r * 0.5, r * 0.9, bx - Math.cos(a * 0.8) * r * 0.5, r * 1.2, bx + Math.sin(a) * r * 0.55, r * 1.5 - Math.abs(i - 2) * r * 0.1);
      c.lineWidth = r * 0.24; c.lineCap = 'round'; c.strokeStyle = BZ3INK; c.stroke(); c.lineWidth = r * 0.13; c.strokeStyle = shade(col, -0.1); c.stroke();
      if (!bzLite()) { c.lineWidth = r * 0.04; c.strokeStyle = '#ffd0f4'; c.setLineDash([r * 0.02, r * 0.14]); c.stroke(); c.setLineDash([]); }
    }
    bzBody(c, () => { c.beginPath(); c.arc(0, 0, r * 0.82, 0, TAU); }, col, 0, 0, r * 0.82, lw * 1.1);
    c.beginPath(); c.ellipse(0, 0, r * 0.64, r * 0.58, 0, 0, TAU); c.fillStyle = '#fff4fb'; c.fill(); c.lineWidth = lw * 0.7; c.strokeStyle = BZ3INK; c.stroke();
    if (!bzLite()) { c.save(); c.beginPath(); c.ellipse(0, 0, r * 0.64, r * 0.58, 0, 0, TAU); c.clip(); c.strokeStyle = 'rgba(220,60,120,0.5)'; c.lineWidth = lw * 0.4; for (let i = 0; i < 8; i++) { const a = i * 0.8; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.58); c.lineTo(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.36 + Math.sin(i) * r * 0.05); c.stroke(); } c.restore(); }   // veinules
    const lx = (p.dx || 0) * f * r * 0.14, ly = (p.dy || 0) * r * 0.1;
    const ig = c.createRadialGradient(lx, ly, r * 0.04, lx, ly, r * 0.36); ig.addColorStop(0, '#ffe04a'); ig.addColorStop(0.5, '#ff2ab0'); ig.addColorStop(1, '#6a0a8a');
    c.beginPath(); c.arc(lx, ly, r * 0.36, 0, TAU); c.fillStyle = ig; c.fill(); c.lineWidth = lw * 0.6; c.strokeStyle = BZ3INK; c.stroke();
    c.beginPath(); c.ellipse(lx, ly, r * 0.08 * (p.hit > 0.3 ? 1.6 : 1), r * 0.24, 0, 0, TAU); c.fillStyle = '#10051a'; c.fill();   // pupille fendue
    bzGloss(c, lx - r * 0.16, ly - r * 0.2, r * 0.1, r * 0.06, -0.4, 0.95);
    c.beginPath(); c.moveTo(-r * 0.7, -r * 0.25); c.quadraticCurveTo(0, -r * 0.8, r * 0.7, -r * 0.25); c.lineWidth = lw * 1.4; c.strokeStyle = shade(col, -0.2); c.stroke();   // paupière
    if (!bzLite()) { const a0 = T * 1.5; c.lineCap = 'round'; c.lineWidth = r * 0.07; c.strokeStyle = 'rgba(255,140,235,0.9)';
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, r * 1.12, a0 + i * 2.1, a0 + i * 2.1 + 1.1); c.stroke(); circle(c, Math.cos(a0 + i * 2.1 + 0.55) * r * 1.12, Math.sin(a0 + i * 2.1 + 0.55) * r * 1.12, r * 0.06); c.fillStyle = '#ffd0f8'; c.fill(); } }
    c.restore();
  },
});

Object.assign(ENEMY_ART, {
  /* ---- Jungle : Serpent liane — écailles losangées, langue fourchue, ondulation ---- */
  serpent(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), alt = shade(col, 0.28), dark = shade(col, -0.3);
    c.save(); c.scale(f, 1);
    const N = 9, pts = [];
    for (let i = 0; i < N; i++) { const u = i / (N - 1), x = -r * 1.3 + u * r * 1.9; pts.push([x, r * 0.35 + Math.sin(T * 7 - u * 5 + p.ph) * r * 0.28 * (1 - u * 0.5) - u * r * 0.1]); }
    for (let i = 0; i < N; i++) { const u = i / (N - 1), rr = r * (0.24 + u * 0.22); bzBody(c, () => { c.beginPath(); c.arc(pts[i][0], pts[i][1], rr, 0, TAU); }, i % 2 ? alt : col, pts[i][0], pts[i][1], rr, lw * 0.9); if (!bzLite()) { c.beginPath(); c.arc(pts[i][0], pts[i][1] + rr * 0.15, rr * 0.45, 0, TAU); c.fillStyle = p.k('#f7e6a8'); c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1; } }
    const [hx, hy] = pts[N - 1];
    bzBody(c, () => { c.beginPath(); c.ellipse(hx + r * 0.2, hy - r * 0.1, r * 0.5, r * 0.4, -0.1, 0, TAU); }, col, hx + r * 0.2, hy - r * 0.1, r * 0.5, lw);
    bzGloss(c, hx + r * 0.0, hy - r * 0.35, r * 0.15, r * 0.06, -0.3, 0.6);
    c.save(); c.translate(hx + r * 0.65, hy - r * 0.02); c.strokeStyle = '#e83a4a'; c.lineWidth = r * 0.06; c.lineCap = 'round'; const tg = Math.sin(T * 14) * 0.2;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 0.4, 0); c.moveTo(r * 0.4, 0); c.lineTo(r * 0.55, -r * 0.1 + tg * r); c.moveTo(r * 0.4, 0); c.lineTo(r * 0.55, r * 0.1 - tg * r); c.stroke(); c.restore();
    bz3Eye(c, p, hx + r * 0.18, hy - r * 0.25, r * 0.2, '#d8e020', 0.4); bz3Eye(c, p, hx + r * 0.5, hy - r * 0.22, r * 0.14, '#d8e020', 0.4);
    bzBlush(c, hx + r * 0.3, hy, r * 0.15);
    c.restore();
  },

  /* ---- Plage : Tortue cuirassée — carapace hexagonale, étoile de mer, bandana ---- */
  tortue(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), skin = p.k('#8fcf6a');
    c.save(); c.translate(0, -bz2Bob(p, 0.05)); c.scale(f, 1);
    for (const [x, ph] of [[-0.55, 0], [0.35, 2.7]]) { bz3Limb(c, r * x, r * 0.45, r * x + Math.sin(p.walk * 9 + ph) * r * 0.12, r * 0.85, r * 0.28, skin, lw); }
    bz3Limb(c, -r * 0.9, r * 0.35, -r * 1.15, r * 0.45, r * 0.16, skin, lw);
    const head = () => { c.beginPath(); c.ellipse(r * 0.95, r * 0.05, r * 0.42, r * 0.36, 0, 0, TAU); };
    const shell = () => { c.beginPath(); c.ellipse(-r * 0.1, r * 0.1, r * 0.98, r * 0.78, 0, Math.PI, TAU); c.lineTo(r * 0.88, r * 0.35); c.quadraticCurveTo(-r * 0.1, r * 0.6, -r * 1.08, r * 0.35); c.closePath(); };
    bzBody(c, shell, col, -r * 0.1, 0, r * 1.0, lw * 1.1);
    c.save(); shell(); c.clip(); c.strokeStyle = shade(col, -0.4); c.lineWidth = lw * 0.75; c.lineJoin = 'round';
    for (const [x, y] of [[-0.1, -0.35], [-0.65, -0.1], [0.45, -0.1], [-0.35, 0.25], [0.2, 0.25]]) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; const px = r * x + Math.cos(a) * r * 0.3, py = r * y + Math.sin(a) * r * 0.3; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); c.stroke(); }
    c.restore(); bzGloss(c, -r * 0.55, -r * 0.5, r * 0.25, r * 0.09, -0.4, 0.55);
    bz3Limb(c, r * 0.55, r * 0.15, r * 0.8, r * 0.1, r * 0.28, skin, lw);
    bzBody(c, head, skin, r * 0.95, r * 0.05, r * 0.4, lw);
    bz3Eye(c, p, r * 1.0, -r * 0.05, r * 0.2, '#2a1a08', 0.3, skin); bzBlush(c, r * 0.9, r * 0.2, r * 0.16); bzMouth(c, p, r * 1.15, r * 0.22, r * 0.12, 'smile');
    c.beginPath(); c.moveTo(r * 0.55, -r * 0.18); c.quadraticCurveTo(r * 0.95, -r * 0.4, r * 1.35, -r * 0.1); c.lineTo(r * 1.3, r * 0.0); c.quadraticCurveTo(r * 0.95, -r * 0.2, r * 0.6, -r * 0.05); c.closePath(); inked(c, '#d6283a', lw * 0.7);   // bandana
    c.save(); c.translate(-r * 0.05, -r * 0.45); c.rotate(0.3); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * 0.08 : r * 0.2; i ? c.lineTo(Math.cos(a) * d, Math.sin(a) * d) : c.moveTo(Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); inked(c, '#ff8a5a', lw * 0.6); c.restore();   // étoile de mer
    bz3Sparks(c, p, T, 3, -r * 0.2, -r * 0.6, r * 1.5, r * 0.5, 'rgba(190,235,255,0.9)', r * 0.05);
    c.restore();
  },

  /* ---- Cirque : Ballon fou — gonflé, visage de farceur, ficelle ondulante (vole) ---- */
  ballon(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, Math.sin(T * 3 + p.ph) * r * 0.12 - r * 0.1); c.scale(f, 1);
    const sw = Math.sin(T * 5 + p.ph) * r * 0.2;
    c.beginPath(); c.moveTo(0, r * 0.85); c.bezierCurveTo(-r * 0.4 + sw, r * 1.1, r * 0.4 - sw, r * 1.3, sw * 0.5, r * 1.6); c.lineWidth = lw * 0.7; c.strokeStyle = BZ3INK; c.stroke();
    c.beginPath(); c.moveTo(0, r * 0.82); c.lineTo(-r * 0.14, r * 1.02); c.lineTo(r * 0.14, r * 1.02); c.closePath(); inked(c, shade(col, -0.2), lw * 0.7);
    const body = () => { c.beginPath(); c.moveTo(0, r * 0.82); c.bezierCurveTo(-r * 1.0, r * 0.35, -r * 0.95, -r * 1.0, 0, -r * 1.0); c.bezierCurveTo(r * 0.95, -r * 1.0, r * 1.0, r * 0.35, 0, r * 0.82); c.closePath(); };
    bzBody(c, body, col, 0, -r * 0.1, r * 0.95, lw * 1.05);
    c.save(); body(); c.clip(); c.fillStyle = 'rgba(255,255,255,0.28)'; for (const x of [-0.55, 0.15]) { c.beginPath(); c.ellipse(r * x, -r * 0.1, r * 0.15, r * 1.0, 0, 0, TAU); c.fill(); } c.restore();
    bzGloss(c, -r * 0.45, -r * 0.62, r * 0.2, r * 0.1, -0.5, 0.85);
    bz3Eye(c, p, -r * 0.2, -r * 0.2, r * 0.22, '#2a1d3f', 0.35, col); bz3Eye(c, p, r * 0.3, -r * 0.2, r * 0.22, '#2a1d3f', 0.35, col);
    bzMouth(c, p, r * 0.05, r * 0.2, r * 0.3, 'teeth'); bzBlush(c, -r * 0.45, r * 0.1, r * 0.17); bzBlush(c, r * 0.55, r * 0.1, r * 0.17);
    c.restore();
  },

  /* ---- Marécage : Feu follet — flamme spectrale, traînée de lueur (vole) ---- */
  feufollet(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, Math.sin(T * 4 + p.ph) * r * 0.16); c.scale(f, 1);
    bzGlow(c, 0, 0, r * 2.0, '#6aff9a', 0.5);
    for (let i = 0; i < 4; i++) { const t = i / 4; c.globalAlpha = 0.55 - t * 0.5; circle(c, -r * (0.8 + i * 0.5), Math.sin(T * 6 + i) * r * 0.15, r * (0.35 - t * 0.2)); c.fillStyle = shade(col, 0.2); c.fill(); }
    c.globalAlpha = 1;
    const fl = Math.sin(T * 12 + p.ph) * r * 0.06;
    const body = () => { c.beginPath(); c.moveTo(-r * 0.2, -r * 1.1 + fl); c.bezierCurveTo(-r * 0.1, -r * 0.7, -r * 0.8, -r * 0.5, -r * 0.8, r * 0.1); c.bezierCurveTo(-r * 0.8, r * 0.75, r * 0.8, r * 0.75, r * 0.8, r * 0.1); c.bezierCurveTo(r * 0.8, -r * 0.4, r * 0.15, -r * 0.6, -r * 0.2, -r * 1.1 + fl); c.closePath(); };
    bzBody(c, body, col, 0, r * 0.05, r * 0.85, lw);
    c.save(); body(); c.clip(); c.fillStyle = shade(col, 0.55) + '88'; c.beginPath(); c.ellipse(0, r * 0.2, r * 0.45, r * 0.45, 0, 0, TAU); c.fill(); c.restore();
    bzGloss(c, -r * 0.35, -r * 0.1, r * 0.14, r * 0.07, -0.5, 0.8);
    bz3Eye(c, p, -r * 0.18, r * 0.05, r * 0.22, '#0a3a2a', 0.2, col); bz3Eye(c, p, r * 0.34, r * 0.05, r * 0.22, '#0a3a2a', 0.2, col);
    bzMouth(c, p, r * 0.08, r * 0.38, r * 0.14, 'smile'); bzBlush(c, -r * 0.4, r * 0.28, r * 0.15);
    bz3Sparks(c, p, T, 5, 0, -r * 0.6, r * 1.6, r * 1.0, '#b6ffd0', r * 0.05);
    c.restore();
  },

  /* ---- Savane : Vautour charognard — crâne chauve, collerette de plumes, grandes ailes (vole) ---- */
  vautour(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), skin = p.k('#e88a7a'), dark = shade(col, -0.3);
    c.save(); c.translate(0, Math.sin(T * 3 + p.ph) * r * 0.1); c.scale(f, 1);
    const fl = p.frozen ? 0.3 : Math.sin(T * 7 + p.ph) * 0.55;
    for (const [a, sc] of [[-0.7, 1.0], [0.4, 0.8]]) { c.save(); c.translate(-r * 0.1, -r * 0.15); c.rotate(a + fl * (sc > 0.9 ? 1 : 0.8)); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(r * 0.2, -r * 0.8 * sc, r * 0.9 * sc, -r * 0.9 * sc, r * 1.3 * sc, -r * 0.4 * sc); for (let i = 0; i < 4; i++) c.quadraticCurveTo(r * (1.2 - i * 0.3) * sc, -r * 0.05 * sc, r * (1.0 - i * 0.3) * sc, -r * 0.15 * sc); c.closePath(); inked(c, i_dark(dark, sc), lw); c.restore(); }
    c.beginPath(); c.moveTo(-r * 0.7, r * 0.2); c.lineTo(-r * 1.3, r * 0.5); c.lineTo(-r * 1.1, r * 0.1); c.lineTo(-r * 1.35, -r * 0.05); c.lineTo(-r * 0.7, -r * 0.1); c.closePath(); inked(c, dark, lw * 0.8);   // queue
    bz3Fur(c, -r * 0.1, r * 0.2, r * 0.78, r * 0.6, col, lw, 12, 0.08);
    bz3Limb(c, r * 0.0, r * 0.6, r * 0.05, r * 0.95, r * 0.12, '#d8a85a', lw * 0.7);
    bz3Limb(c, r * 0.3, 0.6 * r, r * 0.4, r * 0.9, r * 0.12, '#d8a85a', lw * 0.7);
    c.beginPath(); c.moveTo(r * 0.45, -r * 0.1); c.quadraticCurveTo(r * 0.55, -r * 0.55, r * 0.78, -r * 0.65); c.lineWidth = r * 0.34; c.lineCap = 'round'; c.strokeStyle = BZ3INK; c.stroke(); c.lineWidth = r * 0.22; c.strokeStyle = skin; c.stroke();   // cou chauve
    bz3Fur(c, r * 0.5, r * 0.02, r * 0.5, r * 0.28, p.k('#fff2dc'), lw * 0.8, 10, 0.2);   // collerette
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.88, -r * 0.6, r * 0.38, r * 0.34, 0, 0, TAU); }, skin, r * 0.88, -r * 0.6, r * 0.38, lw);
    c.beginPath(); c.moveTo(r * 1.15, -r * 0.7); c.quadraticCurveTo(r * 1.65, -r * 0.7, r * 1.55, -r * 0.4); c.quadraticCurveTo(r * 1.45, -r * 0.55, r * 1.2, -r * 0.5); c.closePath(); inked(c, '#e8c040', lw * 0.8);   // bec crochu
    bz3Eye(c, p, r * 0.88, -r * 0.68, r * 0.17, '#2a1008', 0.5, skin);
    for (const x of [0.65, 0.78]) { c.fillStyle = shade(skin, -0.2); circle(c, r * x, -r * 0.88, r * 0.04); c.fill(); }
    c.restore();
  },
});
function i_dark(col, sc) { return sc > 0.9 ? col : shade(col, 0.1); }

Object.assign(ENEMY_ART, {
  /* ---- Prairie : Sanglier fonceur — défenses, crinière hérissée, sabots ---- */
  sanglier(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.35), snout = p.k('#e8a89a');
    c.save(); c.translate(0, -bz2Bob(p, 0.12)); c.scale(f, 1);
    c.beginPath(); c.moveTo(-r * 0.85, r * 0.0); c.quadraticCurveTo(-r * 1.2, -r * 0.3 + Math.sin(T * 6) * r * 0.1, -r * 1.05, -r * 0.55); c.lineWidth = r * 0.1; c.lineCap = 'round'; c.strokeStyle = BZ3INK; c.stroke();   // queue en tire-bouchon
    for (const [x, ph] of [[-0.5, 0], [-0.15, 2.5], [0.3, 1.2], [0.6, 3.7]]) bz3Limb(c, r * x, r * 0.5, r * x + Math.sin(p.walk * 9 + ph) * r * 0.2, r * 0.9, r * 0.2, ph > 2 ? dark : col, lw);
    bz3Fur(c, -r * 0.1, r * 0.15, r * 0.95, r * 0.6, col, lw, 16, 0.09);
    bzStrands(c, -r * 0.3, 0, r * 0.5, r * 0.3, 10, dark, r * 0.15, lw * 0.45);
    for (let i = 0; i < 5; i++) { const x = -r * 0.7 + i * r * 0.3; c.beginPath(); c.moveTo(x - r * 0.08, -r * 0.35); c.lineTo(x, -r * 0.62 - (i % 2) * r * 0.08); c.lineTo(x + r * 0.1, -r * 0.35); c.closePath(); inked(c, dark, lw * 0.5); }   // crinière
    bz3Fur(c, r * 0.7, r * 0.1, r * 0.55, r * 0.5, col, lw, 12, 0.06);
    c.beginPath(); c.moveTo(r * 0.95, -r * 0.3); c.lineTo(r * 0.9, -r * 0.7); c.lineTo(r * 1.15, -r * 0.35); c.closePath(); inked(c, col, lw * 0.7);
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 1.2, r * 0.2, r * 0.36, r * 0.3, 0, 0, TAU); }, snout, r * 1.2, r * 0.2, r * 0.36, lw);
    for (const y of [0.15, 0.3]) { circle(c, r * 1.35, r * y, r * 0.05); c.fillStyle = BZ3INK; c.fill(); }
    for (const s2 of [0, 1]) { c.beginPath(); c.moveTo(r * (1.0 + s2 * 0.12), r * 0.38); c.quadraticCurveTo(r * (1.1 + s2 * 0.1), r * 0.8, r * (1.35 + s2 * 0.1), r * 0.62); c.quadraticCurveTo(r * (1.2 + s2 * 0.1), r * 0.55, r * (1.12 + s2 * 0.1), r * 0.38); c.closePath(); inked(c, '#fffbe8', lw * 0.6); }   // défenses
    bz3Eye(c, p, r * 0.78, -r * 0.1, r * 0.2, '#c8301a', 0.45); bzBlush(c, r * 0.7, r * 0.25, r * 0.15);
    bz3Sparks(c, p, T, 3, -r * 0.8, r * 0.9, r * 1.2, r * 0.4, 'rgba(210,190,150,0.8)', r * 0.06);
    c.restore();
  },

  /* ---- Désert : Cactus marcheur — côtes, épines, fleur rose sur la tête ---- */
  cactus(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.3);
    c.save(); c.translate(0, -bz2Bob(p, 0.1)); c.scale(f, 1);
    bz3Limb(c, -r * 0.22, r * 0.65, -r * 0.25 + Math.sin(p.walk * 9) * r * 0.1, r * 1.0, r * 0.24, '#b8764a', lw); bz3Limb(c, r * 0.22, r * 0.65, r * 0.25 - Math.sin(p.walk * 9) * r * 0.1, r * 1.0, r * 0.24, '#b8764a', lw);
    for (const s2 of [-1, 1]) { const w2 = Math.sin(T * 3 + s2) * r * 0.1; c.beginPath(); c.moveTo(s2 * r * 0.5, r * 0.15); c.quadraticCurveTo(s2 * r * 1.0, r * 0.2, s2 * r * 1.0, -r * 0.4 + w2); c.lineWidth = r * 0.42; c.lineCap = 'round'; c.strokeStyle = BZ3INK; c.stroke(); c.lineWidth = r * 0.3; c.strokeStyle = col; c.stroke(); }   // bras
    const body = () => { c.beginPath(); c.roundRect(-r * 0.58, -r * 0.85, r * 1.16, r * 1.6, r * 0.5); };
    bzBody(c, body, col, 0, 0, r * 0.9, lw * 1.1);
    c.save(); body(); c.clip(); c.strokeStyle = dark; c.lineWidth = lw * 0.6;
    for (const x of [-0.35, 0, 0.35]) { c.beginPath(); c.moveTo(r * x, -r * 0.9); c.quadraticCurveTo(r * (x * 1.3), 0, r * x, r * 0.8); c.stroke(); }
    c.fillStyle = '#fff6c8'; for (const [x, y] of [[-0.45, -0.5], [-0.2, 0.3], [0.2, -0.65], [0.45, 0.1], [0.3, 0.55], [-0.4, 0.6]]) { c.beginPath(); c.moveTo(r * x - r * 0.04, r * y); c.lineTo(r * x, r * y - r * 0.12); c.lineTo(r * x + r * 0.04, r * y); c.closePath(); c.fill(); }
    c.restore(); bzGloss(c, -r * 0.35, -r * 0.55, r * 0.14, r * 0.12, -0.2, 0.55);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.6, cx = Math.cos(a) * r * 0.2, cy = -r * 0.95 + Math.sin(a) * r * 0.2 + r * 0.2; c.save(); c.translate(cx, cy); c.rotate(a + Math.PI / 2); c.beginPath(); c.ellipse(0, -r * 0.14, r * 0.12, r * 0.2, 0, 0, TAU); inked(c, '#ff7aa8', lw * 0.6); c.restore(); }   // fleur
    circle(c, 0, -r * 0.92, r * 0.1); c.fillStyle = '#ffd84a'; c.fill();
    bz3Eye(c, p, -r * 0.18, -r * 0.25, r * 0.19, '#1a3a1a', 0.35); bz3Eye(c, p, r * 0.22, -r * 0.25, r * 0.19, '#1a3a1a', 0.35);
    bzMouth(c, p, r * 0.02, r * 0.1, r * 0.17, 'frown'); bzBlush(c, -r * 0.35, r * 0.0, r * 0.15); bzBlush(c, r * 0.4, r * 0.0, r * 0.15);
    c.restore();
  },

  /* ---- Glacier : Pingouin glisseur — ventre blanc, bec orange, écharpe bleue ---- */
  pingouin(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), orange = p.k('#ff9a2a');
    c.save(); c.translate(0, -bz2Bob(p, 0.06)); c.scale(f, 1);
    const wob = p.frozen ? 0 : Math.sin(p.walk * 9) * 0.08; c.rotate(wob);
    for (const [x, ph] of [[-0.25, 0], [0.25, 2.8]]) { c.beginPath(); c.ellipse(r * x + Math.sin(p.walk * 9 + ph) * r * 0.08, r * 0.85, r * 0.26, r * 0.12, 0, 0, TAU); inked(c, orange, lw * 0.8); }
    const body = () => { c.beginPath(); c.ellipse(0, r * 0.1, r * 0.72, r * 0.85, 0, 0, TAU); };
    bzBody(c, body, col, 0, r * 0.1, r * 0.85, lw * 1.05);
    c.beginPath(); c.ellipse(r * 0.12, r * 0.28, r * 0.5, r * 0.6, 0, 0, TAU); c.fillStyle = p.k('#fafcff'); c.fill();
    bzGloss(c, -r * 0.35, -r * 0.35, r * 0.14, r * 0.09, -0.3, 0.5);
    const fl = Math.sin(T * 8 + p.ph) * 0.35;   // ailerons qui battent
    for (const s2 of [-1, 1]) { c.save(); c.translate(s2 * r * 0.65, r * 0.1); c.rotate(s2 * (0.5 + fl)); c.beginPath(); c.ellipse(0, r * 0.3, r * 0.15, r * 0.4, 0, 0, TAU); inked(c, shade(col, 0.05), lw * 0.8); c.restore(); }
    for (const [x, y] of [[-0.45, 0], [0.45, 0]]) bzBlush(c, r * x + r * 0.1, r * (y - 0.02) - r * 0.05, r * 0.15);
    bz3Eye(c, p, -r * 0.15, -r * 0.38, r * 0.22, '#1a2a4a', 0.3, col); bz3Eye(c, p, r * 0.3, -r * 0.38, r * 0.22, '#1a2a4a', 0.3, col);
    c.beginPath(); c.moveTo(-r * 0.05, -r * 0.2); c.quadraticCurveTo(r * 0.5, -r * 0.3, r * 0.75, -r * 0.1); c.quadraticCurveTo(r * 0.4, r * 0.05, -r * 0.05, -r * 0.05); c.closePath(); inked(c, orange, lw * 0.7);
    const sw = Math.sin(T * 5 + p.ph) * r * 0.12;   // écharpe
    c.beginPath(); c.moveTo(-r * 0.55, r * 0.0); c.quadraticCurveTo(0, r * 0.2, r * 0.55, r * 0.0); c.lineWidth = r * 0.22; c.lineCap = 'round'; c.strokeStyle = BZ3INK; c.stroke(); c.lineWidth = r * 0.13; c.strokeStyle = '#3aa8ff'; c.stroke();
    c.beginPath(); c.moveTo(-r * 0.55, r * 0.02); c.quadraticCurveTo(-r * 0.95, r * 0.1 + sw, -r * 1.15, r * 0.4 + sw); c.lineWidth = r * 0.2; c.strokeStyle = BZ3INK; c.stroke(); c.lineWidth = r * 0.11; c.strokeStyle = '#3aa8ff'; c.stroke();
    bz3Sparks(c, p, T, 3, 0, r * 0.9, r * 1.4, r * 0.4, 'rgba(225,245,255,0.9)', r * 0.05);
    c.restore();
  },

  /* ---- Volcan : Diablotin ardent — cornes, ailes de chauve-souris, fourche et queue en flèche (vole) ---- */
  diablotin(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.35);
    c.save(); c.translate(0, Math.sin(T * 4 + p.ph) * r * 0.14); c.scale(f, 1);
    const fl = p.frozen ? 0.2 : Math.sin(T * 14 + p.ph) * 0.5;
    for (const sc of [1, 0.75]) { c.save(); c.translate(-r * 0.2, -r * 0.1); c.rotate(-0.9 + fl * sc - (sc < 1 ? 0.5 : 0)); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * 0.6 * sc, -r * 1.0 * sc, r * 1.4 * sc, -r * 0.7 * sc); c.quadraticCurveTo(r * 1.1 * sc, -r * 0.5 * sc, r * 1.25 * sc, -r * 0.2 * sc); c.quadraticCurveTo(r * 0.8 * sc, -r * 0.3 * sc, r * 0.8 * sc, r * 0.0); c.quadraticCurveTo(r * 0.4 * sc, -r * 0.1 * sc, 0, 0); c.closePath(); inked(c, sc < 1 ? dark : shade(col, -0.15), lw); c.restore(); }
    const tw = Math.sin(T * 5 + p.ph) * r * 0.15;
    c.beginPath(); c.moveTo(-r * 0.5, r * 0.4); c.bezierCurveTo(-r * 1.1, r * 0.8, -r * 1.3, r * 0.2 + tw, -r * 1.0, -r * 0.1 + tw); c.lineWidth = r * 0.12; c.lineCap = 'round'; c.strokeStyle = BZ3INK; c.stroke();
    c.beginPath(); c.moveTo(-r * 1.0, -r * 0.0 + tw); c.lineTo(-r * 1.25, -r * 0.3 + tw); c.lineTo(-r * 0.85, -r * 0.3 + tw); c.closePath(); inked(c, col, lw * 0.7);   // pointe de flèche
    bz3Limb(c, -r * 0.1, r * 0.7, -r * 0.2, r * 1.0, r * 0.16, dark, lw * 0.8); bz3Limb(c, r * 0.2, r * 0.7, r * 0.25, r * 1.0, r * 0.16, dark, lw * 0.8);
    bzBody(c, () => { c.beginPath(); c.ellipse(0, r * 0.35, r * 0.55, r * 0.55, 0, 0, TAU); }, col, 0, r * 0.35, r * 0.55, lw);
    c.beginPath(); c.ellipse(r * 0.08, r * 0.45, r * 0.3, r * 0.34, 0, 0, TAU); c.fillStyle = '#ffb06a'; c.fill();
    bz3Limb(c, r * 0.3, r * 0.3, r * 0.75, r * 0.15, r * 0.14, col, lw * 0.8);   // bras + fourche
    bz3Limb(c, r * 0.8, r * 0.7, r * 0.8, -r * 0.4, r * 0.07, '#4a2a1a', lw * 0.5);
    c.beginPath(); c.moveTo(r * 0.62, -r * 0.4); c.lineTo(r * 0.62, -r * 0.62); c.moveTo(r * 0.8, -r * 0.4); c.lineTo(r * 0.8, -r * 0.7); c.moveTo(r * 0.98, -r * 0.4); c.lineTo(r * 0.98, -r * 0.62); c.moveTo(r * 0.62, -r * 0.4); c.lineTo(r * 0.98, -r * 0.4); c.lineWidth = lw * 0.9; c.strokeStyle = '#d8dce8'; c.stroke();
    for (const s2 of [0.1, 0.62]) { c.beginPath(); c.moveTo(r * s2, -r * 0.35); c.quadraticCurveTo(r * (s2 - 0.1), -r * 0.8, r * (s2 + 0.1), -r * 0.95); c.quadraticCurveTo(r * (s2 + 0.2), -r * 0.55, r * (s2 + 0.25), -r * 0.35); c.closePath(); inked(c, '#f4e6c0', lw * 0.7); }   // cornes
    bz3Fur(c, r * 0.35, -r * 0.1, r * 0.55, r * 0.5, col, lw, 8, 0.0);
    bz3Eye(c, p, r * 0.22, -r * 0.18, r * 0.2, '#ffe030', 0.5); bz3Eye(c, p, r * 0.55, -r * 0.18, r * 0.17, '#ffe030', 0.5);
    bzMouth(c, p, r * 0.4, r * 0.12, r * 0.22, 'teeth');
    bz3Sparks(c, p, T, 4, 0, r * 0.4, r * 1.5, r * 1.0, '#ffa030', r * 0.045);
    c.restore();
  },

  /* ---- Le Vide : Golem de cristal — amas de cristaux violets, cœur lumineux, éclats en orbite ---- */
  cristal(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), pulse = 0.5 + Math.sin(T * 3 + p.ph) * 0.2;
    c.save(); c.translate(0, -bz2Bob(p, 0.08) + Math.sin(T * 2) * r * 0.05); c.scale(f, 1);
    bzGlow(c, 0, 0, r * 1.8, '#b06aff', pulse * 0.8);
    bz3Limb(c, -r * 0.35, r * 0.55, -r * 0.35 + Math.sin(p.walk * 9) * r * 0.1, r * 0.95, r * 0.3, shade(col, -0.2), lw);
    bz3Limb(c, r * 0.3, r * 0.55, r * 0.3 - Math.sin(p.walk * 9) * r * 0.1, r * 0.95, r * 0.3, shade(col, -0.2), lw);
    const spikes = [[-0.75, 0.0, 0.5, -0.9, 0.38], [-0.4, -0.45, 0.2, -1.05, 0.36], [0.2, -0.55, 0.3, -1.2, 0.32], [0.65, -0.3, 0.9, -0.8, 0.34], [0.85, 0.15, 1.2, 0.0, 0.3]];
    for (const [bx, by, tx, ty, w] of spikes) { c.beginPath(); c.moveTo(r * (bx - w), r * by + r * 0.15); c.lineTo(r * (tx), r * ty * 0.9 + r * (by > -0.1 ? 0 : 0)); c.lineTo(r * (bx + w), r * by + r * 0.15); c.closePath(); inked(c, shade(col, 0.12), lw * 0.9); c.beginPath(); c.moveTo(r * bx, r * by + r * 0.15); c.lineTo(r * tx, r * ty * 0.9); c.lineTo(r * (bx + w), r * by + r * 0.15); c.closePath(); c.fillStyle = 'rgba(255,255,255,0.28)'; c.fill(); }
    const body = () => { c.beginPath(); c.moveTo(-r * 0.7, r * 0.65); c.lineTo(-r * 0.9, -r * 0.1); c.lineTo(-r * 0.4, -r * 0.65); c.lineTo(r * 0.4, -r * 0.65); c.lineTo(r * 0.9, -r * 0.1); c.lineTo(r * 0.7, r * 0.65); c.closePath(); };
    bzBody(c, body, col, 0, 0, r * 0.95, lw * 1.1);
    c.save(); body(); c.clip(); c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.moveTo(-r * 0.9, -r * 0.1); c.lineTo(-r * 0.4, -r * 0.65); c.lineTo(0, 0); c.closePath(); c.fill();
    c.fillStyle = 'rgba(20,0,50,0.25)'; c.beginPath(); c.moveTo(r * 0.9, -r * 0.1); c.lineTo(r * 0.7, r * 0.65); c.lineTo(0, 0); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = lw * 0.5; c.beginPath(); c.moveTo(-r * 0.9, -r * 0.1); c.lineTo(0, 0); c.lineTo(r * 0.9, -r * 0.1); c.moveTo(0, 0); c.lineTo(0, r * 0.65); c.stroke(); c.restore();
    bzGlow(c, 0, r * 0.05, r * 0.6, '#ffd8ff', pulse + 0.2);
    bz3Eye(c, p, -r * 0.25, -r * 0.2, r * 0.2, '#ff40d0', 0.4, col); bz3Eye(c, p, r * 0.28, -r * 0.2, r * 0.2, '#ff40d0', 0.4, col);
    bzMouth(c, p, r * 0.0, r * 0.25, r * 0.2, 'frown');
    for (let i = 0; i < 3; i++) { const a = T * 1.8 + i * 2.1 + p.ph, x = Math.cos(a) * r * 1.2, y = Math.sin(a) * r * 0.35 - r * 0.2; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -r * 0.16); c.lineTo(r * 0.09, 0); c.lineTo(0, r * 0.16); c.lineTo(-r * 0.09, 0); c.closePath(); inked(c, '#e0b0ff', lw * 0.6); c.restore(); }
    c.restore();
  },
});

['lapin', 'abeille', 'scorpion', 'momie', 'loup', 'bonhomme', 'salamandre', 'magmoid', 'spectre', 'orbe', 'serpent', 'tortue', 'ballon', 'feufollet', 'vautour', 'sanglier', 'cactus', 'pingouin', 'diablotin', 'cristal'].forEach(wrap3);
