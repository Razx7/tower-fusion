'use strict';

/* =====================================================================
   NIVEAU 5 « ASCENSION » : les tours de base ont 5 étoiles.
   Le modèle du niveau 4 est conservé, puis habillé d'un design à part :
   cercle de runes au sol, ailes dorées, halo, couronne flottante et un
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

// Aile dorée (côté sd = -1 ou 1)
function ascWing(c, u, sd, flap) {
  c.save(); c.scale(sd, 1);
  for (let k = 0; k < 4; k++) {
    c.save(); c.rotate(-0.25 - k * 0.3 - flap * 0.08);
    c.beginPath(); c.moveTo(8 * u, 0); c.quadraticCurveTo(24 * u, -5 * u - k * u, (30 - k * 3) * u, 1 * u); c.quadraticCurveTo(18 * u, 5 * u, 8 * u, 3 * u); c.closePath();
    inked(c, k % 2 ? '#ffd86a' : '#fff0b0', 1.5 * u); c.restore();
  }
  c.restore();
}

function drawAscended(c, type, x, y, s, angle, time, flash, stunned, mergeFx, seed) {
  const u = s / 64, col = ASC_COLORS[type] || (CONFIG.hybrids[type] || {}).color || '#ffd24a', ph = (seed || 0) * 1.3, lite = FX.reduced;
  c.save(); c.translate(x, y);
  // sol : cercle de runes qui tourne + halo
  c.save(); c.translate(0, 14 * u); c.scale(1, 0.4);
  c.strokeStyle = 'rgba(255,226,122,0.95)'; c.lineWidth = 2.2 * u; circle(c, 0, 0, 30 * u); c.stroke();
  c.strokeStyle = col; c.lineWidth = 1.4 * u; circle(c, 0, 0, 24 * u); c.stroke();
  for (let k = 0; k < 8; k++) { const a = time * 0.9 + k * 0.785; c.fillStyle = k % 2 ? '#ffe27a' : col; polygon(c, Math.cos(a) * 27 * u, Math.sin(a) * 27 * u, 2.6 * u, 4, a); c.fill(); }
  c.restore();
  if (!lite) { const g = c.createRadialGradient(0, -4 * u, 4 * u, 0, -4 * u, 38 * u); g.addColorStop(0, 'rgba(255,240,170,0.5)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(-40 * u, -44 * u, 80 * u, 80 * u); }
  // ailes derrière la tour
  const flap = Math.sin(time * 3 + ph);
  c.save(); c.translate(0, -8 * u); ascWing(c, u, -1, flap); ascWing(c, u, 1, flap); c.restore();
  // objets qui tournent derrière
  const N = lite ? 3 : 5, orb = [];
  for (let i = 0; i < N; i++) { const a = time * 1.6 + i * (6.283 / N); orb.push({ a, i, z: Math.sin(a) }); }
  for (const o of orb) if (o.z < 0) { c.save(); c.translate(Math.cos(o.a) * 30 * u, -6 * u + o.z * 9 * u); c.scale(0.8, 0.8); ascOrbiter(c, ASC_ORBIT[type] || type, u, time, o.i, col); c.restore(); }
  // tour (modèle niveau 4)
  c.restore();
  const draw4 = type === 'rapide' ? drawGatling : (cc, l, ...r) => drawModelTower(cc, type, l, ...r);
  EXTRA_STARS = 1;
  try { draw4(c, 4, x, y, s, angle, time, flash, stunned, mergeFx, seed); } finally { EXTRA_STARS = 0; }
  c.save(); c.translate(x, y);
  for (const o of orb) if (o.z >= 0) { c.save(); c.translate(Math.cos(o.a) * 30 * u, -6 * u + o.z * 9 * u); ascOrbiter(c, ASC_ORBIT[type] || type, u, time, o.i, col); c.restore(); }
  // couronne flottante à cinq pointes
  const fy = -46 * u + Math.sin(time * 2.4 + ph) * 2 * u;
  c.beginPath(); c.moveTo(-11 * u, fy + 6 * u); c.lineTo(-13 * u, fy - 6 * u); c.lineTo(-6 * u, fy); c.lineTo(0, fy - 10 * u); c.lineTo(6 * u, fy); c.lineTo(13 * u, fy - 6 * u); c.lineTo(11 * u, fy + 6 * u); c.closePath();
  inked(c, bzMetal(c, 0, 12 * u, '#ffc83d'), 1.8 * u);
  for (const [gx, gc] of [[-6, '#ff4d6d'], [0, col], [6, '#7dff8a']]) { c.fillStyle = gc; circle(c, gx * u, fy + 2 * u, 1.9 * u); c.fill(); }
  if (!lite) for (let k = 0; k < 3; k++) { const p2 = (time * 0.7 + k / 3 + ph) % 1; c.fillStyle = 'rgba(255,240,170,' + (1 - p2) + ')'; star(c, Math.sin(k * 2.4 + ph) * 16 * u, fy - p2 * 16 * u, (3 - p2 * 1.5) * u); c.fill(); }
  c.restore();
}
