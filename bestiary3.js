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

});
function i_dark(col, sc) { return sc > 0.9 ? col : shade(col, 0.1); }

Object.assign(ENEMY_ART, {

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

});

['abeille', 'bonhomme', 'salamandre', 'magmoid', 'spectre', 'orbe', 'ballon', 'feufollet', 'cactus', 'diablotin', ].forEach(wrap3);
