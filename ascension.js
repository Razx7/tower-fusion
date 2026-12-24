'use strict';

/* =====================================================================
   NIVEAU 5 « ASCENSION » : les tours de base ont 5 étoiles.
   Le modèle du niveau 4 est conservé, puis habillé d'un design à part :
   cercle de runes au sol, grandes ailes, halo rayonnant, étincelles et un
   cortège d'objets propre à chaque tour (engrenages, bombes, cristaux…).
   ===================================================================== */
let EXTRA_STARS = 0;   // étoile en plus affichée par les modèles (niveau 5 = modèle 4 + 1)
const ASC_ORBIT = { tempete: 'ralentissante', peste: 'poison', rail: 'sniper', tesla: 'foudre' };   // cortège des hybrides
const ASC_COLORS = { rapide: '#3fa7ff', explosive: '#ff7a2f', ralentissante: '#6fe3d8', foudre: '#b58cff', sniper: '#ffd24a', poison: '#7fe05a' };

// Objet qui tourne autour de la tour (forme propre à chaque type)
function ascOrbiter(c, type, u, t, i, col) {
  c.save();
  if (type === 'rapide') {                      // engrenage
    c.rotate(t * 3 + i); c.beginPath();
    for (let k = 0; k < 8; k++) { const a = k * 0.785, r = k % 2 ? 3.4 * u : 5 * u; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.closePath(); inked(c, '#cfd8ea', 1.4 * u); c.fillStyle = col; circle(c, 0, 0, 1.6 * u); c.fill();
  } else if (type === 'explosive') {            // petite bombe + flamme
    circle(c, 0, 0, 4 * u); inked(c, volume(c, 0, 0, 4 * u, '#3a3a48'), 1.4 * u);
    c.fillStyle = '#ffd84a'; star(c, 2.5 * u, -5 * u + Math.sin(t * 20 + i) * u, 2 * u); c.fill();
  } else if (type === 'ralentissante') {        // flocon
    c.rotate(t + i); c.strokeStyle = '#eafffd'; c.lineWidth = 1.6 * u; c.lineCap = 'round';
    for (let k = 0; k < 3; k++) { c.rotate(1.047); c.beginPath(); c.moveTo(-5 * u, 0); c.lineTo(5 * u, 0); c.stroke(); }
  } else if (type === 'foudre') {               // éclair
    c.beginPath(); c.moveTo(1 * u, -6 * u); c.lineTo(-3 * u, 0); c.lineTo(0, 0); c.lineTo(-1 * u, 6 * u); c.lineTo(4 * u, -1 * u); c.lineTo(1 * u, -1 * u); c.closePath(); inked(c, '#ffe9a0', 1.3 * u);
  } else if (type === 'sniper') {               // viseur
    c.strokeStyle = '#fff3c0'; c.lineWidth = 1.4 * u; circle(c, 0, 0, 4 * u); c.stroke();
    c.beginPath(); c.moveTo(-6 * u, 0); c.lineTo(6 * u, 0); c.moveTo(0, -6 * u); c.lineTo(0, 6 * u); c.stroke();
  } else if (type !== 'poison') {                // autres tours : gemme de leur couleur
    c.rotate(t * 2 + i); c.beginPath(); c.moveTo(0, -5.5 * u); c.lineTo(4 * u, 0); c.lineTo(0, 5.5 * u); c.lineTo(-4 * u, 0); c.closePath(); inked(c, col, 1.4 * u);
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.moveTo(0, -4 * u); c.lineTo(1.6 * u, -0.6 * u); c.lineTo(-1.4 * u, -0.6 * u); c.closePath(); c.fill();
  } else {                                      // bulle de poison
    circle(c, 0, 0, 4 * u); inked(c, 'rgba(150,240,100,0.85)', 1.3 * u);
    c.fillStyle = 'rgba(255,255,255,0.8)'; circle(c, -1.4 * u, -1.4 * u, 1.1 * u); c.fill();
  }
  c.restore();
}

// Aile de lumière (côté sd = -1 ou 1) : trois rangs de plumes, liseré de la couleur de la tour
function ascWing(c, u, sd, flap, col) {
  c.save(); c.scale(sd * u, u);
  for (const [n, L, a0, da, w, c1, c2] of [[6, 37, -1.22, 0.27, 4.4, '#fff8d8', '#f7b733'], [5, 27, -1.08, 0.27, 3.8, '#ffffff', '#ffd86a'], [4, 18, -0.95, 0.28, 3.2, shade(col, 0.75), col]]) {
    for (let k = 0; k < n; k++) {
      const l = L * (1 - k * 0.075); c.save(); c.rotate(a0 + k * da - flap * (0.09 + k * 0.012));
      c.beginPath(); c.moveTo(5, -1.4); c.quadraticCurveTo(l * 0.55, -w * 1.25, l, -0.4); c.quadraticCurveTo(l * 0.7, w, 5, 2); c.closePath(); inked(c, tkLin(c, 5, 0, l, 0, c2, c1), 1.3);
      c.strokeStyle = 'rgba(190,120,30,0.5)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(8, 0.2); c.lineTo(l * 0.8, -0.8); c.stroke(); c.restore();
    }
  }
  c.restore();
}

function drawAscended(c, type, x, y, s, angle, time, flash, stunned, mergeFx, seed) {
  const u = s / 64, col = ASC_COLORS[type] || (CONFIG.hybrids[type] || {}).color || '#ffd24a', ph = (seed || 0) * 1.3, lite = FX.reduced;
  c.save(); c.translate(x, y);
  // sol : cercle de runes qui tourne + halo
  c.save(); c.translate(0, 15 * u); c.scale(1, 0.5);
  c.scale(u, u); c.rotate(time * 0.9);
  enImage(c, 'runes' + col, 40, 40, 40, (b) => {
    b.strokeStyle = 'rgba(255,226,122,0.95)'; b.lineWidth = 2.2; circle(b, 0, 0, 37); b.stroke();
    b.strokeStyle = col; b.lineWidth = 1.4; circle(b, 0, 0, 32.5); b.stroke();
    for (let k = 0; k < 8; k++) { const a = k * 0.785; b.fillStyle = k % 2 ? '#ffe27a' : col; polygon(b, Math.cos(a) * 34.8, Math.sin(a) * 34.8, 3, 4, a); b.fill(); }
  });
  c.restore();
  if (!lite) {                                               // gloire : halo et rayons qui tournent lentement
    glow(c, 0, -12 * u, 50 * u, '#ffe08a', 0.6 + 0.08 * Math.sin(time * 2)); c.save(); c.translate(0, -14 * u); c.rotate(time * 0.25); c.globalCompositeOperation = 'lighter';
    c.scale(u, u); enImage(c, 'rayons', 51, 51, 51, (b) => { b.globalCompositeOperation = 'lighter'; for (let k = 0; k < 10; k++) { b.rotate(0.6283); const L = k % 2 ? 40 : 50; b.beginPath(); b.moveTo(0, 0); b.lineTo(L, -3.4); b.lineTo(L, 3.4); b.closePath(); b.fillStyle = tkLin(b, 8, 0, L, 0, 'rgba(255,226,130,0.5)', 'rgba(255,226,130,0)'); b.fill(); } });
    c.restore();
  }
  // ailes derrière la tour
  const flap = Math.sin(time * 3 + ph);
  c.save(); c.translate(0, -8 * u); c.scale(u, u); const pas = Math.round(flap * 12);      // battement en 25 étapes, partagées entre les tours
  enImage(c, 'ailes' + col + pas, 44, 44, 26, (b) => { ascWing(b, 1, -1, pas / 12, col); ascWing(b, 1, 1, pas / 12, col); }); c.restore();
  // objets qui tournent derrière
  const N = lite ? 3 : 5, orb = [];
  for (let i = 0; i < N; i++) { const a = time * 1.6 + i * (6.283 / N); orb.push({ a, i, z: Math.sin(a) }); }
  for (const o of orb) if (o.z < 0) { c.save(); c.translate(Math.cos(o.a) * 30 * u, -6 * u + o.z * 9 * u); c.scale(0.8, 0.8); ascOrbiter(c, ASC_ORBIT[type] || type, u, time, o.i, col); c.restore(); }
  // tour (modèle niveau 4)
  c.restore();
  EXTRA_STARS = 1;
  try { drawModelTower(c, type, 4, x, y, s, angle, time, flash, stunned, mergeFx, seed); } finally { EXTRA_STARS = 0; }
  c.save(); c.translate(x, y);
  for (const o of orb) if (o.z >= 0) { c.save(); c.translate(Math.cos(o.a) * 30 * u, -6 * u + o.z * 9 * u); ascOrbiter(c, ASC_ORBIT[type] || type, u, time, o.i, col); c.restore(); }
  // étincelles d'or qui montent
  if (!lite) for (let k = 0; k < 6; k++) { const q = (time * 0.5 + k / 6 + ph) % 1, x = Math.sin(k * 2.4 + ph + q) * 27 * u, y2 = (12 - q * 62) * u; glow(c, x, y2, 5 * u, k % 2 ? '#ffe27a' : col, Math.sin(q * Math.PI)); star(c, x, y2, (2.8 - q * 1.2) * u); c.globalAlpha = Math.sin(q * Math.PI); c.fillStyle = '#fff8d8'; c.fill(); c.globalAlpha = 1; }
  c.restore();
}
