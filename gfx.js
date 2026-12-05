'use strict';

/* =====================================================================
   OUTILS GRAPHIQUES : style commun « cartoon 2.5D » + réglages d'effets
   Contours encre nets, ombres douces, lumière venant du haut à gauche.
   ===================================================================== */
const INK = '#2a1d3f';   // couleur unique des contours

// Réglages des effets (sauvegardés dans SAVE.fx)
const FX = {
  get reduced() { return !!(SAVE.fx && SAVE.fx.reduced); },
  get shake() { return !(SAVE.fx && SAVE.fx.shake === false) && !this.reduced; },
};

const ease = {
  outCubic: (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3),
  outBack: (t) => { t = clamp(t, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};

// Ombre douce elliptique (dégradé radial, pas de flou coûteux)
function softShadow(c, x, y, rx, ry, a) {
  c.save();
  c.translate(x, y); c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, 'rgba(20,10,40,' + a + ')'); g.addColorStop(0.6, 'rgba(20,10,40,' + a * 0.55 + ')'); g.addColorStop(1, 'rgba(20,10,40,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill();
  c.restore();
}
// Remplit puis contoure le tracé courant
function inked(c, fill, lw) {
  c.fillStyle = fill; c.fill();
  c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
}
// Dégradé « volume » : clair en haut à gauche, sombre en bas à droite
function volume(c, x, y, r, col, hi, lo) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.15);
  g.addColorStop(0, shade(col, hi === undefined ? 0.55 : hi)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, lo === undefined ? -0.28 : lo));
  return g;
}
function rainbow(time, off) { return 'hsl(' + ((time * 90 + (off || 0)) % 360) + ',95%,66%)'; }
