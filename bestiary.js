'use strict';

/* =====================================================================
   BESTIAIRE (style cartoon) : tous les ennemis et les boss, sauf la Gelée
   (models.js). Chaque fonction dessine le personnage debout, centré en (0, 0),
   avec le contour INK, un dégradé de volume et des yeux expressifs.
   p : { r, time, ph, dx, dy, ang, f (sens : 1 droite, -1 gauche), walk (distance
   parcourue, pour la marche), hit (0..1 juste après un coup), frozen, col, e, u, lw, k(couleur) }
   ===================================================================== */

// Petite patte qui avance et recule avec la marche
function leg(c, p, x, y, len, phase, col) {
  const sw = p.frozen ? 0 : Math.sin(p.walk * 9 + phase) * len * 0.45;
  c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = len * 0.62;
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + sw, y + len); c.stroke();
  c.strokeStyle = col; c.lineWidth = len * 0.34; c.stroke();
}
// Bouche : sourire, grimace ou « o » quand l'ennemi est touché
function mouth(c, p, x, y, w, kind) {
  c.strokeStyle = INK; c.lineWidth = p.lw; c.lineCap = 'round';
  c.beginPath();
  if (p.hit > 0.3) c.ellipse(x, y + w * 0.3, w * 0.4, w * 0.5, 0, 0, 6.283);
  else if (kind === 'grin') c.arc(x, y - w * 0.2, w, 0.25, Math.PI - 0.25);
  else c.arc(x, y + w * 0.9, w, Math.PI + 0.5, -0.5);                         // moue fâchée
  c.stroke();
}
// Croc blanc
function fang(c, x, y, w, h, lw) {
  c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x, y + h); c.lineTo(x + w / 2, y); c.closePath(); inked(c, '#fff', lw);
}
// Cœur « + » vert qui monte (régénération)
function healCross(c, x, y, s, a) {
  c.save(); c.globalAlpha = a; c.translate(x, y);
  c.beginPath(); c.rect(-s * 0.3, -s, s * 0.6, s * 2); c.rect(-s, -s * 0.3, s * 2, s * 0.6);
  c.fillStyle = '#9dff8a'; c.fill(); c.lineWidth = Math.max(1, s * 0.35); c.strokeStyle = INK; c.stroke(); c.fill();
  c.restore();
}

const ENEMY_ART = {
  /* ---- Éclaireur : petit renard-lutin pressé, lunettes d'aviateur ---- */
  rapide(c, p) {
    const { r, f, lw } = p, col = p.k(p.col);
    const bob = p.frozen ? 0 : Math.abs(Math.sin(p.walk * 9)) * r * 0.18;
    if (!FX.reduced && !p.frozen) {                       // traits de vitesse
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = Math.max(1.5, r * 0.12); c.lineCap = 'round';
      for (let i = -1; i <= 1; i++) { const o = (p.time * 6 + i * 0.3) % 1; c.beginPath(); c.moveTo(-f * r * (1.3 + o * 0.4), i * r * 0.35 - r * 0.1); c.lineTo(-f * r * (1.9 + o * 0.6), i * r * 0.35 - r * 0.1); c.stroke(); }
    }
    leg(c, p, -r * 0.3, r * 0.45, r * 0.6, 0, shade(col, -0.3));
    leg(c, p, r * 0.3, r * 0.45, r * 0.6, Math.PI, shade(col, -0.3));
    c.save(); c.translate(0, -bob); c.rotate(f * 0.18); c.scale(f, 1);
    // queue en panache
    c.beginPath(); c.moveTo(-r * 0.6, r * 0.2); c.quadraticCurveTo(-r * 1.7, r * 0.1 + Math.sin(p.time * 14 + p.ph) * r * 0.2, -r * 1.5, -r * 0.6); c.quadraticCurveTo(-r * 1.1, -r * 0.2, -r * 0.6, -r * 0.1); c.closePath(); inked(c, col, lw);
    c.beginPath(); c.moveTo(-r * 1.5, -r * 0.6); c.quadraticCurveTo(-r * 1.55, -r * 0.3, -r * 1.3, -r * 0.25); c.quadraticCurveTo(-r * 1.4, -r * 0.5, -r * 1.5, -r * 0.6); c.fillStyle = '#fff'; c.fill();
    // oreilles
    for (const ex of [-0.45, 0.35]) { c.beginPath(); c.moveTo(ex * r - r * 0.25, -r * 0.6); c.lineTo(ex * r - r * 0.05, -r * 1.35); c.lineTo(ex * r + r * 0.3, -r * 0.65); c.closePath(); inked(c, col, lw); c.beginPath(); c.moveTo(ex * r - r * 0.1, -r * 0.7); c.lineTo(ex * r - r * 0.03, -r * 1.05); c.lineTo(ex * r + r * 0.12, -r * 0.72); c.closePath(); c.fillStyle = '#ffb3a0'; c.fill(); }
    // corps (goutte penchée vers l'avant)
    c.beginPath(); c.ellipse(0, 0, r * 0.95, r * 0.82, 0, 0, 6.283); inked(c, volume(c, 0, 0, r, col), lw * 1.2);
    c.beginPath(); c.ellipse(r * 0.25, r * 0.3, r * 0.5, r * 0.4, 0, 0, 6.283); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fill();
    // museau
    c.beginPath(); c.ellipse(r * 0.82, r * 0.08, r * 0.32, r * 0.24, 0, 0, 6.283); inked(c, '#fff4de', lw);
    c.fillStyle = INK; circle(c, r * 1.1, r * 0.02, r * 0.1); c.fill();
    // lunettes d'aviateur
    c.strokeStyle = INK; c.lineWidth = r * 0.16; c.beginPath(); c.moveTo(-r * 0.9, -r * 0.3); c.lineTo(r * 0.7, -r * 0.28); c.stroke();
    c.strokeStyle = '#8a5a2a'; c.lineWidth = r * 0.08; c.stroke();
    for (const gx of [0.12, 0.55]) {
      circle(c, gx * r, -r * 0.28, r * 0.23); inked(c, '#cfe9ff', lw);
      c.fillStyle = INK; circle(c, gx * r + r * 0.06, -r * 0.27, r * 0.1); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.8)'; circle(c, gx * r - r * 0.07, -r * 0.36, r * 0.06); c.fill();
    }
    mouth(c, p, r * 0.6, r * 0.32, r * 0.16, 'grin');
    c.restore();
  },

  /* ---- Golem : bloc de pierre moussu qui tape des pieds ---- */
  resistant(c, p) {
    const { r, lw } = p, col = p.k(p.col);
    const step = p.frozen ? 0 : Math.sin(p.walk * 6);
    const bob = Math.abs(step) * r * 0.1;
    // pieds
    for (const sd of [-1, 1]) { roundRect(c, sd * r * 0.5 - r * 0.28, r * 0.6 - (sd * step > 0 ? r * 0.15 : 0), r * 0.56, r * 0.36, r * 0.12); inked(c, shade(col, -0.25), lw); }
    c.save(); c.translate(0, -bob);
    // bras (rochers)
    for (const sd of [-1, 1]) { const ay = r * 0.15 + sd * step * r * 0.15; c.beginPath(); c.ellipse(sd * r * 1.05, ay, r * 0.34, r * 0.42, sd * 0.3, 0, 6.283); inked(c, volume(c, sd * r * 1.05, ay, r * 0.4, shade(col, -0.08)), lw); }
    // corps
    roundRect(c, -r * 0.92, -r * 0.95, r * 1.84, r * 1.7, r * 0.42);
    const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, shade(col, 0.35)); g.addColorStop(0.6, col); g.addColorStop(1, shade(col, -0.3));
    inked(c, g, lw * 1.25);
    // fissures
    c.strokeStyle = shade(col, -0.45); c.lineWidth = lw * 0.7;
    c.beginPath(); c.moveTo(-r * 0.6, r * 0.2); c.lineTo(-r * 0.35, r * 0.4); c.lineTo(-r * 0.45, r * 0.6); c.moveTo(r * 0.55, -r * 0.1); c.lineTo(r * 0.7, r * 0.15); c.stroke();
    // mousse sur la tête
    c.beginPath(); c.moveTo(-r * 0.78, -r * 0.7);
    for (let i = 0; i <= 6; i++) c.quadraticCurveTo(-r * 0.78 + (i - 0.5) * r * 0.26, -r * (1.12 + (i % 2) * 0.08), -r * 0.78 + i * r * 0.26, -r * 0.72);
    c.lineTo(r * 0.78, -r * 0.6); c.quadraticCurveTo(0, -r * 0.5, -r * 0.78, -r * 0.6); c.closePath(); inked(c, '#6fbf4a', lw);
    c.fillStyle = '#ff7aa8'; circle(c, r * 0.4, -r * 0.95, r * 0.09); c.fill();
    // yeux lumineux (fentes)
    const gl = 0.75 + Math.sin(p.time * 3 + p.ph) * 0.25;
    for (const sd of [-1, 1]) {
      c.beginPath(); c.ellipse(sd * r * 0.35 + p.dx * r * 0.1, -r * 0.2, r * 0.2, r * 0.12, sd * -0.25, 0, 6.283); inked(c, 'rgba(255,' + Math.round(200 + 40 * gl) + ',80,1)', lw * 0.8);
    }
    c.strokeStyle = INK; c.lineWidth = lw * 1.1; c.beginPath(); c.moveTo(-r * 0.6, -r * 0.48); c.lineTo(-r * 0.12, -r * 0.36); c.moveTo(r * 0.6, -r * 0.48); c.lineTo(r * 0.12, -r * 0.36); c.stroke();
    mouth(c, p, 0, r * 0.25, r * 0.22);
    c.restore();
  },

  /* ---- Chauve-souris : boule poilue aux grandes oreilles ---- */
  volant(c, p) {
    const { r, lw } = p, col = p.k(p.col);
    const flap = p.frozen ? 0.3 : Math.sin(p.time * 16 + p.ph);
    for (const sd of [-1, 1]) {                             // ailes
      c.save(); c.scale(sd, 1);
      const tip = -r * (0.9 + flap * 0.6);
      c.beginPath(); c.moveTo(r * 0.45, -r * 0.2);
      c.quadraticCurveTo(r * 1.2, tip - r * 0.2, r * 2.0, tip * 0.5);
      c.quadraticCurveTo(r * 1.75, r * 0.1, r * 1.45, r * 0.25);
      c.quadraticCurveTo(r * 1.25, r * 0.0, r * 1.0, r * 0.35);
      c.quadraticCurveTo(r * 0.8, r * 0.1, r * 0.5, r * 0.35);
      c.closePath(); inked(c, shade(col, -0.25), lw);
      c.strokeStyle = shade(col, -0.5); c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(r * 0.5, -r * 0.1); c.lineTo(r * 1.45, r * 0.2); c.moveTo(r * 0.5, -r * 0.1); c.lineTo(r * 1.0, r * 0.3); c.stroke();
      c.restore();
    }
    // oreilles
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.2, -r * 0.6); c.lineTo(sd * r * 0.62, -r * 1.3); c.lineTo(sd * r * 0.72, -r * 0.45); c.closePath(); inked(c, col, lw); c.beginPath(); c.moveTo(sd * r * 0.38, -r * 0.62); c.lineTo(sd * r * 0.6, -r * 1.05); c.lineTo(sd * r * 0.62, -r * 0.6); c.fillStyle = '#ff9fc0'; c.fill(); }
    circle(c, 0, 0, r * 0.78); inked(c, volume(c, 0, 0, r * 0.78, col), lw * 1.2);
    c.beginPath(); c.ellipse(0, r * 0.32, r * 0.45, r * 0.34, 0, 0, 6.283); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fill();
    toonEyes(c, p.u, 0, -r * 0.12, r * 0.3, r * 0.2, p.ang, p.ph, p.time);
    c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); c.arc(0, r * 0.22, r * 0.2, 0.3, Math.PI - 0.3); c.stroke();
    fang(c, -r * 0.1, r * 0.36, r * 0.12, r * 0.18, lw * 0.6); fang(c, r * 0.1, r * 0.36, r * 0.12, r * 0.18, lw * 0.6);
  },

  /* ---- Troll : gros bonhomme vert, défenses et touffe de feuilles ---- */
  regen(c, p) {
    const { r, lw } = p, col = p.k(p.col);
    const sway = p.frozen ? 0 : Math.sin(p.walk * 5);
    leg(c, p, -r * 0.42, r * 0.55, r * 0.5, 0, shade(col, -0.25));
    leg(c, p, r * 0.42, r * 0.55, r * 0.5, Math.PI, shade(col, -0.25));
    c.save(); c.rotate(sway * 0.08);
    for (const sd of [-1, 1]) { const ay = r * 0.2 - sd * sway * r * 0.12; c.beginPath(); c.ellipse(sd * r * 1.0, ay, r * 0.26, r * 0.4, sd * 0.4, 0, 6.283); inked(c, shade(col, -0.1), lw); }
    c.beginPath(); c.ellipse(0, 0, r * 1.02, r * 0.95, 0, 0, 6.283); inked(c, volume(c, 0, 0, r, col), lw * 1.25);
    c.beginPath(); c.ellipse(0, r * 0.35, r * 0.6, r * 0.45, 0, 0, 6.283); c.fillStyle = 'rgba(255,255,200,0.3)'; c.fill();
    // touffe de feuilles
    for (let i = -1; i <= 1; i++) { c.save(); c.translate(i * r * 0.22, -r * 0.88); c.rotate(i * 0.5 + Math.sin(p.time * 3 + p.ph + i) * 0.15); c.beginPath(); c.ellipse(0, -r * 0.22, r * 0.12, r * 0.26, 0, 0, 6.283); inked(c, '#8ee05a', lw * 0.8); c.restore(); }
    // oreilles pointues
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.85, -r * 0.35); c.lineTo(sd * r * 1.35, -r * 0.55); c.lineTo(sd * r * 0.9, -r * 0.05); c.closePath(); inked(c, col, lw); }
    toonEyes(c, p.u, 0, -r * 0.3, r * 0.3, r * 0.18, p.ang, p.ph, p.time, 'angry');
    c.beginPath(); c.ellipse(0, -r * 0.02, r * 0.17, r * 0.13, 0, 0, 6.283); inked(c, shade(col, -0.15), lw * 0.8);   // nez
    mouth(c, p, 0, r * 0.32, r * 0.3, 'grin');
    // défenses
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.2, r * 0.42); c.quadraticCurveTo(sd * r * 0.32, r * 0.05, sd * r * 0.38, r * 0.02); c.lineTo(sd * r * 0.36, r * 0.42); c.closePath(); inked(c, '#fff8dc', lw * 0.8); }
    c.restore();
    // croix de soin qui montent quand il se régénère
    if (p.e.hp < p.e.maxHp && !FX.reduced) for (let i = 0; i < 2; i++) {
      const t = (p.time * 0.8 + i * 0.5 + p.ph) % 1;
      healCross(c, (i ? 1 : -1) * r * 0.75, -r * (0.9 + t * 0.9), r * 0.17, 1 - t);
    }
  },

  /* ---- Garde : chevalier rondouillard, casque à plumet et écu ---- */
  bouclier(c, p) {
    const { r, f, lw } = p, col = p.k(p.col);
    const bob = p.frozen ? 0 : Math.abs(Math.sin(p.walk * 8)) * r * 0.1;
    leg(c, p, -r * 0.35, r * 0.5, r * 0.5, 0, '#6b7385');
    leg(c, p, r * 0.35, r * 0.5, r * 0.5, Math.PI, '#6b7385');
    c.save(); c.translate(0, -bob);
    // corps en armure
    c.beginPath(); c.ellipse(0, r * 0.1, r * 0.85, r * 0.8, 0, 0, 6.283); inked(c, volume(c, 0, r * 0.1, r * 0.85, '#b8c2d4'), lw * 1.2);
    // casque
    c.beginPath(); c.moveTo(-r * 0.75, -r * 0.1); c.quadraticCurveTo(-r * 0.8, -r * 1.05, 0, -r * 1.05); c.quadraticCurveTo(r * 0.8, -r * 1.05, r * 0.75, -r * 0.1); c.closePath(); inked(c, volume(c, 0, -r * 0.6, r * 0.8, '#d6dde9'), lw * 1.1);
    roundRect(c, -r * 0.55, -r * 0.55, r * 1.1, r * 0.24, r * 0.1); inked(c, '#2b2440', lw * 0.8);       // visière
    const gl = 0.6 + 0.4 * Math.sin(p.time * 4 + p.ph);
    c.fillStyle = 'rgba(140,230,255,' + gl + ')'; circle(c, -r * 0.22 + p.dx * r * 0.1, -r * 0.43, r * 0.07); c.fill(); circle(c, r * 0.22 + p.dx * r * 0.1, -r * 0.43, r * 0.07); c.fill();
    // plumet
    c.beginPath(); c.moveTo(0, -r * 1.0); c.quadraticCurveTo(-r * 0.2 * f, -r * 1.75, -r * 0.85 * f, -r * 1.45 + Math.sin(p.time * 6 + p.ph) * r * 0.08); c.quadraticCurveTo(-r * 0.3 * f, -r * 1.35, 0, -r * 1.0); inked(c, '#ff5a6a', lw * 0.9);
    // écu tenu devant
    c.save(); c.translate(f * r * 0.5, r * 0.25); c.rotate(f * 0.12);
    c.beginPath(); c.moveTo(-r * 0.42, -r * 0.45); c.lineTo(r * 0.42, -r * 0.45); c.lineTo(r * 0.4, r * 0.05); c.quadraticCurveTo(r * 0.3, r * 0.45, 0, r * 0.6); c.quadraticCurveTo(-r * 0.3, r * 0.45, -r * 0.4, r * 0.05); c.closePath();
    inked(c, volume(c, 0, 0, r * 0.5, col), lw * 1.1);
    c.fillStyle = '#ffcb3d'; star(c, 0, r * 0.02, r * 0.2); c.fill(); c.lineWidth = lw * 0.6; c.strokeStyle = INK; c.stroke();
    c.restore();
    c.restore();
    // bulle de bouclier
    if (p.e.shield > 0) {
      const fr = p.e.shield / (p.e.maxShield || 1), hit = S.time - (p.e.shieldHit || -9) < 0.15;
      c.save(); c.globalAlpha = 0.35 + fr * 0.5;
      polygon(c, 0, 0, r * 1.45, 6, p.time * 0.5);
      c.fillStyle = hit ? 'rgba(170,235,255,0.45)' : 'rgba(120,210,255,0.16)'; c.fill();
      c.lineWidth = 2 + fr * 2; c.strokeStyle = '#8fe2ff'; c.stroke();
      c.restore();
    }
  },

  /* ---- Mitose : cellule qui est en train de se couper en deux ---- */
  diviseur(c, p) {
    const { r, lw } = p, col = p.k(p.col);
    const sp = p.frozen ? 0.28 : 0.28 + Math.sin(p.time * 4 + p.ph) * 0.08;
    // membrane commune
    c.save(); c.globalAlpha = 0.45;
    c.beginPath(); c.ellipse(0, 0, r * (1.05 + sp * 0.6), r * 0.92, 0, 0, 6.283); c.fillStyle = shade(col, 0.45); c.fill();
    c.restore();
    for (const sd of [-1, 1]) {
      const x = sd * r * sp * 1.3, bob = Math.sin(p.time * 5 + p.ph + sd) * r * 0.06;
      c.beginPath(); c.ellipse(x, bob, r * 0.68, r * 0.74, 0, 0, 6.283); inked(c, volume(c, x, bob, r * 0.7, col), lw * 1.1);
      c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(x - r * 0.25, bob - r * 0.38, r * 0.15, r * 0.08, -0.6, 0, 6.283); c.fill();
      toonEyes(c, p.u, x + sd * r * 0.05, bob - r * 0.08, r * 0.18, r * 0.13, p.ang, p.ph + sd, p.time);
      c.strokeStyle = INK; c.lineWidth = lw * 0.8; c.beginPath(); c.arc(x, bob + r * 0.22, r * 0.12, 0.3, Math.PI - 0.3); c.stroke();
    }
    // pincement au milieu
    c.strokeStyle = INK; c.lineWidth = lw; c.setLineDash([r * 0.12, r * 0.1]); c.beginPath(); c.moveTo(0, -r * 0.7); c.lineTo(0, r * 0.7); c.stroke(); c.setLineDash([]);
  },

  /* ---- Moucheron : petit insecte rayé qui bourdonne ---- */
  essaim(c, p) {
    const { r, lw } = p, col = p.k(p.col);
    const fl = p.frozen ? 0 : Math.sin(p.time * 50 + p.ph);
    c.save(); c.translate(0, Math.sin(p.time * 9 + p.ph) * r * 0.25);
    for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * r * 0.7, -r * (0.75 + fl * 0.2), r * 0.7, r * 0.42, sd * 0.6, 0, 6.283); c.fillStyle = 'rgba(235,250,255,0.75)'; c.fill(); c.lineWidth = lw * 0.6; c.strokeStyle = INK; c.stroke(); }
    circle(c, 0, 0, r); inked(c, volume(c, 0, 0, r, col), lw * 0.9);
    c.save(); circle(c, 0, 0, r); c.clip(); c.fillStyle = INK; c.fillRect(-r * 0.25, -r, r * 0.22, r * 2); c.fillRect(r * 0.35, -r, r * 0.2, r * 2); c.restore();
    circle(c, p.dx * r * 0.3, -r * 0.1, r * 0.42); inked(c, '#fff', lw * 0.6);
    c.fillStyle = INK; circle(c, p.dx * r * 0.42, -r * 0.08 + p.dy * r * 0.1, r * 0.22); c.fill();
    c.restore();
  },

  /* ================= BOSS ================= */
  /* ---- Roi Gelée : une Gelée géante avec cape et couronne ---- */
  roi(c, p) {
    const { r, lw } = p;
    const hop = p.frozen ? 0 : Math.abs(Math.sin(p.walk * 7));
    // cape
    c.save(); c.translate(0, -hop * r * 0.2);
    c.beginPath(); c.moveTo(-r * 0.8, -r * 0.3); c.quadraticCurveTo(-r * 1.4, r * 0.4, -r * 1.2, r * 0.95); c.lineTo(r * 1.2, r * 0.95); c.quadraticCurveTo(r * 1.4, r * 0.4, r * 0.8, -r * 0.3); c.closePath();
    inked(c, '#c2304a', lw * 1.2);
    c.strokeStyle = '#fff'; c.lineWidth = r * 0.12; c.setLineDash([r * 0.08, r * 0.1]); c.beginPath(); c.moveTo(-r * 1.2, r * 0.92); c.lineTo(r * 1.2, r * 0.92); c.stroke(); c.setLineDash([]);
    c.restore();
    drawSlime(c, { r, time: p.time, color: p.col, dist: p.walk * 0.6, wobble: p.ph, dx: p.dx, dy: p.dy, hit: p.hit, frozen: p.frozen });
    // couronne
    c.save(); c.translate(0, -r * 0.82 - hop * r * 0.3);
    c.beginPath(); c.moveTo(-r * 0.5, 0); c.lineTo(-r * 0.55, -r * 0.45); c.lineTo(-r * 0.27, -r * 0.22); c.lineTo(0, -r * 0.58); c.lineTo(r * 0.27, -r * 0.22); c.lineTo(r * 0.55, -r * 0.45); c.lineTo(r * 0.5, 0); c.closePath();
    inked(c, volume(c, 0, -r * 0.2, r * 0.5, '#ffcb3d'), lw);
    for (const [x, y, cl] of [[-r * 0.28, -r * 0.1, '#5ee7ff'], [0, -r * 0.14, '#ff4a6a'], [r * 0.28, -r * 0.1, '#7fe05a']]) { circle(c, x, y, r * 0.08); inked(c, cl, lw * 0.6); }
    c.restore();
  },

  /* ---- Scarabée royal : carapace dorée et grosse corne ---- */
  scarab(c, p) {
    const { r, f, lw } = p, col = p.k(p.col);
    for (let i = -1; i <= 1; i++) for (const sd of [-1, 1]) {   // pattes
      const sw = p.frozen ? 0 : Math.sin(p.walk * 10 + i * 2 + (sd > 0 ? Math.PI : 0)) * r * 0.15;
      c.strokeStyle = INK; c.lineWidth = r * 0.16; c.lineCap = 'round';
      c.beginPath(); c.moveTo(i * r * 0.5, r * 0.4); c.lineTo(i * r * 0.55 + sw + sd * r * 0.12, r * 0.95); c.stroke();
      c.strokeStyle = '#6a4a14'; c.lineWidth = r * 0.07; c.stroke();
    }
    c.save(); c.scale(f, 1);
    // tête + corne
    c.beginPath(); c.ellipse(r * 0.95, r * 0.05, r * 0.42, r * 0.38, 0, 0, 6.283); inked(c, '#4a3410', lw);
    c.beginPath(); c.moveTo(r * 1.1, -r * 0.2); c.quadraticCurveTo(r * 1.6, -r * 0.4, r * 1.55, -r * 1.0); c.quadraticCurveTo(r * 1.35, -r * 0.55, r * 1.25, r * 0.0); c.closePath(); inked(c, '#3a2a10', lw);
    c.fillStyle = '#ff5a3a'; circle(c, r * 1.1, r * 0.0, r * 0.09); c.fill();
    // carapace
    const shellCol = p.e.shield > 0 ? '#ffe27a' : col;
    c.beginPath(); c.ellipse(0, 0, r * 1.15, r * 0.88, 0, 0, 6.283); inked(c, volume(c, 0, 0, r * 1.1, shellCol, 0.6, -0.35), lw * 1.3);
    c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); c.moveTo(r * 0.55, -r * 0.75); c.quadraticCurveTo(-r * 0.1, -r * 0.1, -r * 1.1, r * 0.1); c.stroke();
    for (const [x, y] of [[-r * 0.45, -r * 0.4], [r * 0.15, r * 0.35], [-r * 0.6, r * 0.45]]) { circle(c, x, y, r * 0.14); inked(c, '#2fb6c9', lw * 0.7); c.fillStyle = 'rgba(255,255,255,0.7)'; circle(c, x - r * 0.04, y - r * 0.05, r * 0.04); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-r * 0.3, -r * 0.55, r * 0.35, r * 0.12, -0.3, 0, 6.283); c.fill();
    // œil furieux sur le côté de la tête
    c.beginPath(); c.ellipse(r * 1.05, -r * 0.05, r * 0.14, r * 0.16, 0, 0, 6.283); inked(c, '#fff', lw * 0.6);
    c.fillStyle = INK; circle(c, r * 1.1, -r * 0.03, r * 0.07); c.fill();
    c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); c.moveTo(r * 0.88, -r * 0.3); c.lineTo(r * 1.2, -r * 0.2); c.stroke();
    c.restore();
    if (p.e.shield > 0) {                                    // carapace dorée active : reflets
      c.save(); c.globalAlpha = 0.4 + 0.3 * Math.sin(p.time * 8);
      c.strokeStyle = '#fff3a0'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, r * 1.35, r * 1.08, 0, 0, 6.283); c.stroke();
      c.restore();
    }
  },

  /* ---- Yéti ancestral : grosse boule de fourrure, cornes, rage rouge ---- */
  yeti(c, p) {
    const { r, lw } = p, rage = p.e.rage;
    const col = p.k(rage ? '#ffd0c4' : p.col), face = rage ? '#ff8a7a' : '#8ec6ea';
    const stomp = p.frozen ? 0 : Math.sin(p.walk * 5);
    for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * r * 0.45, r * 0.85 - (sd * stomp > 0 ? r * 0.12 : 0), r * 0.32, r * 0.2, 0, 0, 6.283); inked(c, shade(face, -0.2), lw); }
    c.save(); c.translate(0, -Math.abs(stomp) * r * 0.08);
    for (const sd of [-1, 1]) {                              // bras qui pendent
      const ay = r * 0.15 + sd * stomp * r * 0.15;
      c.beginPath(); c.ellipse(sd * r * 1.05, ay, r * 0.36, r * 0.6, sd * 0.25, 0, 6.283); inked(c, volume(c, sd * r * 1.05, ay, r * 0.5, col), lw * 1.1);
    }
    // fourrure : contour en festons
    c.beginPath();
    const N = 14;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * 6.283, a2 = ((i + 0.5) / N) * 6.283, rr = r * (1 + 0.04 * Math.sin(p.time * 5 + i));
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr * 0.95;
      if (!i) c.moveTo(x, y); else c.quadraticCurveTo(Math.cos(a2 - 6.283 / N) * rr * 1.18, Math.sin(a2 - 6.283 / N) * rr * 1.12, x, y);
    }
    c.closePath(); inked(c, volume(c, 0, 0, r, col), lw * 1.3);
    // cornes
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.35, -r * 0.8); c.quadraticCurveTo(sd * r * 0.95, -r * 1.05, sd * r * 0.85, -r * 1.5); c.quadraticCurveTo(sd * r * 0.7, -r * 1.1, sd * r * 0.15, -r * 0.88); c.closePath(); inked(c, '#f3e2c0', lw); }
    // visage
    c.beginPath(); c.ellipse(0, -r * 0.05, r * 0.6, r * 0.52, 0, 0, 6.283); inked(c, volume(c, 0, -r * 0.05, r * 0.6, face), lw);
    toonEyes(c, p.u, 0, -r * 0.18, r * 0.24, r * 0.15, p.ang, p.ph, p.time, 'angry');
    c.beginPath(); c.ellipse(0, r * 0.22, r * 0.28, p.hit > 0.3 || rage ? r * 0.18 : r * 0.1, 0, 0, 6.283); inked(c, '#5a1a2a', lw * 0.9);
    fang(c, -r * 0.14, r * 0.15, r * 0.12, r * 0.14, lw * 0.6); fang(c, r * 0.14, r * 0.15, r * 0.12, r * 0.14, lw * 0.6);
    c.restore();
    if (rage && !FX.reduced) for (let i = 0; i < 3; i++) {   // vapeur de colère
      const t = (p.time * 1.2 + i * 0.33) % 1;
      c.fillStyle = 'rgba(255,255,255,' + (0.7 - t * 0.7) + ')'; circle(c, (i - 1) * r * 0.5, -r * (1.3 + t * 0.8), r * (0.12 + t * 0.15)); c.fill();
    }
  },

  /* ---- Dragon de lave : ailes qui battent, ventre doré, fumée aux naseaux ---- */
  dragon(c, p) {
    const { r, f, lw } = p, col = p.k(p.col);
    const flap = p.frozen ? 0.2 : Math.sin(p.time * 6 + p.ph);
    if (!FX.reduced) { const g = c.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.7); g.addColorStop(0, 'rgba(255,140,40,0.35)'); g.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = g; circle(c, 0, 0, r * 1.7); c.fill(); }
    for (const sd of [-1, 1]) {                              // ailes
      c.save(); c.scale(sd, 1); c.translate(r * 0.35, -r * 0.35); c.rotate(-0.2 - flap * 0.35);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 1.0, -r * 0.95); c.lineTo(r * 1.55, -r * 0.55);
      c.quadraticCurveTo(r * 1.2, -r * 0.35, r * 1.3, r * 0.05); c.quadraticCurveTo(r * 0.95, -r * 0.1, r * 0.9, r * 0.3); c.quadraticCurveTo(r * 0.55, r * 0.05, r * 0.2, r * 0.35); c.closePath();
      inked(c, shade(col, -0.3), lw);
      c.strokeStyle = shade(col, -0.55); c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 1.3, r * 0.05); c.moveTo(0, 0); c.lineTo(r * 0.9, r * 0.3); c.stroke();
      c.restore();
    }
    c.save(); c.scale(f, 1);
    // queue
    c.beginPath(); c.moveTo(-r * 0.7, r * 0.3); c.quadraticCurveTo(-r * 1.6, r * 0.7 + Math.sin(p.time * 4) * r * 0.15, -r * 1.75, r * 0.05); c.lineTo(-r * 1.5, r * 0.35); c.quadraticCurveTo(-r * 1.2, r * 0.45, -r * 0.6, r * 0.05); c.closePath(); inked(c, col, lw);
    // corps
    c.beginPath(); c.ellipse(0, r * 0.15, r * 0.95, r * 0.85, 0, 0, 6.283); inked(c, volume(c, 0, r * 0.15, r, col), lw * 1.3);
    c.beginPath(); c.ellipse(r * 0.2, r * 0.42, r * 0.5, r * 0.45, 0, 0, 6.283); inked(c, '#ffc85a', lw * 0.8);
    c.strokeStyle = 'rgba(160,90,10,0.6)'; c.lineWidth = lw * 0.6; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(r * (-0.15), r * (0.25 + i * 0.17)); c.lineTo(r * 0.55, r * (0.25 + i * 0.17)); c.stroke(); }
    // tête
    c.save(); c.translate(r * 0.55, -r * 0.55);
    for (const hx of [-0.25, 0.1]) { c.beginPath(); c.moveTo(hx * r, -r * 0.3); c.quadraticCurveTo(hx * r - r * 0.25, -r * 0.8, hx * r - r * 0.4, -r * 0.85); c.quadraticCurveTo(hx * r - r * 0.05, -r * 0.6, hx * r + r * 0.15, -r * 0.3); c.closePath(); inked(c, '#3a1208', lw * 0.8); }
    c.beginPath(); c.ellipse(0, 0, r * 0.55, r * 0.45, 0, 0, 6.283); inked(c, volume(c, 0, 0, r * 0.55, col), lw * 1.1);
    c.beginPath(); c.ellipse(r * 0.45, r * 0.12, r * 0.35, r * 0.25, 0, 0, 6.283); inked(c, volume(c, r * 0.45, r * 0.12, r * 0.35, shade(col, 0.1)), lw);
    c.fillStyle = INK; circle(c, r * 0.65, r * 0.05, r * 0.05); c.fill();
    c.beginPath(); c.ellipse(-r * 0.05, -r * 0.1, r * 0.17, r * 0.2, 0, 0, 6.283); inked(c, '#ffe27a', lw * 0.7);
    c.fillStyle = INK; c.beginPath(); c.ellipse(-r * 0.02 + p.dx * r * 0.04, -r * 0.08, r * 0.05, r * 0.14, 0, 0, 6.283); c.fill();
    c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); c.moveTo(-r * 0.25, -r * 0.35); c.lineTo(r * 0.12, -r * 0.24); c.stroke();
    if (!FX.reduced) for (let i = 0; i < 2; i++) {          // fumée
      const t = (p.time * 1.4 + i * 0.5 + p.ph) % 1;
      c.fillStyle = 'rgba(90,80,90,' + (0.55 - t * 0.55) + ')'; circle(c, r * (0.8 + t * 0.5), r * (0.0 - t * 0.6), r * (0.08 + t * 0.14)); c.fill();
    }
    c.restore();
    c.restore();
  },

  /* ---- Seigneur du Vide : spectre encapuchonné, œil unique, runes ---- */
  voidlord(c, p) {
    const { r, lw } = p, col = p.k(p.col);
    const fl = Math.sin(p.time * 2.5 + p.ph) * r * 0.1;
    if (!FX.reduced) { const g = c.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.8); g.addColorStop(0, 'rgba(150,90,255,0.4)'); g.addColorStop(1, 'rgba(150,90,255,0)'); c.fillStyle = g; circle(c, 0, 0, r * 1.8); c.fill(); }
    // runes en orbite (derrière)
    const runes = [];
    for (let i = 0; i < 5; i++) { const a = p.time * 1.4 + i * 1.2566; runes.push({ x: Math.cos(a) * r * 1.4, y: Math.sin(a) * r * 0.5 - r * 0.1, d: Math.sin(a) }); }
    const rune = (q) => { c.save(); c.translate(q.x, q.y); c.rotate(p.time); polygon(c, 0, 0, r * 0.17, 4, 0); inked(c, '#e0c8ff', lw * 0.6); c.restore(); };
    runes.filter((q) => q.d < 0).forEach(rune);
    c.save(); c.translate(0, fl);
    // robe effilochée
    c.beginPath(); c.moveTo(-r * 0.85, -r * 0.2);
    c.quadraticCurveTo(-r * 1.05, r * 0.6, -r * 0.95, r * 1.0);
    for (let i = 0; i < 5; i++) { const x0 = -r * 0.95 + i * r * 0.38, w = Math.sin(p.time * 5 + i) * r * 0.06; c.quadraticCurveTo(x0 + r * 0.19, r * (0.65 + w / r), x0 + r * 0.38, r * 1.0); }
    c.quadraticCurveTo(r * 1.05, r * 0.6, r * 0.85, -r * 0.2); c.closePath();
    const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, shade(col, 0.1)); g.addColorStop(1, '#1a0f35'); inked(c, g, lw * 1.2);
    // capuche
    c.beginPath(); c.moveTo(-r * 0.85, r * 0.05); c.quadraticCurveTo(-r * 0.95, -r * 1.0, 0, -r * 1.25); c.quadraticCurveTo(r * 0.95, -r * 1.0, r * 0.85, r * 0.05); c.quadraticCurveTo(0, r * 0.3, -r * 0.85, r * 0.05); c.closePath();
    inked(c, volume(c, 0, -r * 0.5, r, col), lw * 1.2);
    c.beginPath(); c.ellipse(0, -r * 0.3, r * 0.55, r * 0.5, 0, 0, 6.283); c.fillStyle = '#0d0818'; c.fill();
    // œil unique
    const gl = 0.75 + 0.25 * Math.sin(p.time * 6);
    c.beginPath(); c.ellipse(0, -r * 0.3, r * 0.32, r * 0.2 * (p.hit > 0.3 ? 0.5 : 1), 0, 0, 6.283); inked(c, 'rgba(255,' + Math.round(110 + 60 * gl) + ',232,1)', lw * 0.8);
    c.fillStyle = '#10051c'; c.beginPath(); c.ellipse(Math.cos(p.ang) * r * 0.1, -r * 0.3 + Math.sin(p.ang) * r * 0.05, r * 0.07, r * 0.16, 0, 0, 6.283); c.fill();
    // mains
    for (const sd of [-1, 1]) { circle(c, sd * r * 0.95, r * 0.25 + Math.sin(p.time * 3 + sd) * r * 0.08, r * 0.16); inked(c, '#c9a8ff', lw * 0.8); }
    c.restore();
    runes.filter((q) => q.d >= 0).forEach(rune);
  },
};

// Barre de vie cartoon (au-dessus d'un ennemi)
function drawHpBar(c, e, r, y) {
  const boss = e.def.boss, bw = Math.max(28, r * 2.2), bh = boss ? 8 : 5;
  const bx = -bw / 2, f = clamp(e.hp / e.maxHp, 0, 1);
  roundRect(c, bx - 1.5, y - 1.5, bw + 3, bh + 3, (bh + 3) / 2); c.fillStyle = INK; c.fill();
  if (f > 0) {
    roundRect(c, bx, y, Math.max(bh, bw * f), bh, bh / 2);
    c.fillStyle = f > 0.5 ? '#6ee07f' : f > 0.25 ? '#ffcb3d' : '#ff5a5a'; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(bx + bh / 2, y + 1, Math.max(0, bw * f - bh), bh * 0.3);
  }
  if (e.shield > 0) {
    const sf = clamp(e.shield / (e.maxShield || 1), 0, 1);
    roundRect(c, bx, y - 4, bw * sf, 3, 1.5); c.fillStyle = '#8fe2ff'; c.fill();
  }
}
