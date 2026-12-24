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

// Ombre douce elliptique : un dégradé dessiné une seule fois dans une petite image,
// puis recopié (bien plus rapide que de recréer un dégradé à chaque ennemi)
let SHADOW_SPRITE = null;
function softShadow(c, x, y, rx, ry, a) {
  if (!SHADOW_SPRITE) {
    SHADOW_SPRITE = document.createElement('canvas'); SHADOW_SPRITE.width = SHADOW_SPRITE.height = 64;
    const sc = SHADOW_SPRITE.getContext('2d'), g = sc.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(20,10,40,1)'); g.addColorStop(0.6, 'rgba(20,10,40,0.55)'); g.addColorStop(1, 'rgba(20,10,40,0)');
    sc.fillStyle = g; sc.fillRect(0, 0, 64, 64);
  }
  const ga = c.globalAlpha;
  c.globalAlpha = ga * clamp(a, 0, 1);
  c.drawImage(SHADOW_SPRITE, x - rx, y - ry, rx * 2, ry * 2);
  c.globalAlpha = ga;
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
// Couleur arc-en-ciel animée, en hex pour pouvoir passer dans shade()
function rainbow(time, off) {
  const h = (((time * 90 + (off || 0)) % 360) + 360) % 360 / 30, f = (n) => { const k = (n + h) % 12; return Math.round(255 * (0.66 - 0.323 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return '#' + ((1 << 24) | (f(0) << 16) | (f(8) << 8) | f(4)).toString(16).slice(1);
}
