'use strict';

/* =====================================================================
   EFFETS SPÉCIAUX : tout ce qui brille, explose ou fume.
   Création (appelée par la logique) : fxExplosion, fxGivre, fxToxique, fxPoussiere,
   fxMort, fxFusion, fxMarque. Elles remplissent S.particles / S.decals, sans toucher aux règles.
   Dessin (appelé par render) : drawDecals, drawZones, drawBolts, drawBeams,
   drawProjectile, drawMeteors, drawRings, drawParticles.
   Particule : { x, y, vx, vy, life, max, color, size, grav, k } ; k = nature :
   absent = étincelle, 'fume' fumée, 'eclat' débris, 'lueur' flash, 'braise', 'bulle',
   'flocon', 'etoile', 'ame'. Unités : cases ; TILE convertit en pixels.
   ===================================================================== */
const HEX6 = /^#[0-9a-f]{6}$/i;
const hex6 = (c) => (HEX6.test(c) ? c : /^#[0-9a-f]{3}$/i.test(c) ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : '#ffffff');
const fxMax = () => (FX.reduced ? 220 : 700 - 500 * LUM.charge);

function fxPart(o) { if (S.particles.length < fxMax()) S.particles.push(Object.assign({ vx: 0, vy: 0, life: 0.5, max: 0.5, color: '#ffffff', size: 0.06 }, o, { max: o.max || o.life || 0.5 })); }
// n particules de nature k qui partent en rond ; o : vitesse, durée, taille, gravité, dispersion
function fxGerbe(x, y, n, k, color, o) {
  n = Math.ceil(n * (FX.reduced ? 0.34 : 1 - 0.5 * LUM.charge));
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, v = o.v * (0.35 + Math.random() * 0.65), life = o.life * (0.6 + Math.random() * 0.4), d = (o.d || 0) * Math.random();
    fxPart({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: Math.cos(a) * v, vy: Math.sin(a) * v + (o.up || 0), life, color: Array.isArray(color) ? color[i % color.length] : color, size: o.size * (0.6 + Math.random() * 0.7), grav: o.grav || 0, k, rot: Math.random() * 6.283 });
  }
}
// Marque au sol qui s'efface : 'brulure', 'givre', 'toxique', 'fissure'
function fxMarque(x, y, r, kind, life) { const D = S.decals || (S.decals = []); D.push({ x, y, r: Math.min(r, kind === 'fissure' ? 1.1 : 0.62), kind, t0: S.time, life: life || 5, s: Math.random() * 6 }); if (D.length > 36) D.shift(); }

function fxExplosion(x, y, r, col) {
  col = hex6(col || '#ff8a2a');
  fxPart({ x, y, life: 0.22, size: r * 1.5, color: '#fff0b8', k: 'lueur' }); fxPart({ x, y, life: 0.4, size: r * 1.9, color: col, k: 'lueur' });
  fxGerbe(x, y, 9, 'feu', ['#ffd24a', col, '#ff5a1a'], { v: r * 2.2, life: 0.45, size: r * 0.34, d: r * 0.25 });
  fxGerbe(x, y, 7, 'fume', ['#5a4c56', '#7a6a70', '#423642'], { v: r * 1.3, life: 1.1, size: r * 0.34, up: -0.45, d: r * 0.4 });
  fxGerbe(x, y, 9, 'eclat', ['#6a4a34', '#8a6a4a', '#4a3630'], { v: r * 4, life: 0.75, size: 0.06, grav: 7, up: -1.8 });
  fxMarque(x, y, r * 0.8, 'brulure', 4.5);
}
function fxGivre(x, y, r) {
  fxPart({ x, y, life: 0.32, size: r * 1.5, color: '#8ae8ff', k: 'lueur' });
  fxGerbe(x, y, 9, 'flocon', ['#ffffff', '#c8f6ff', '#8adcff'], { v: r * 2.4, life: 0.8, size: 0.09 });
  fxGerbe(x, y, 4, 'fume', ['#dff6ff', '#c4ecff'], { v: r * 0.8, life: 0.8, size: r * 0.3, d: r * 0.3 });
  fxMarque(x, y, r * 0.75, 'givre', 3);
}
function fxToxique(x, y, r) {
  fxPart({ x, y, life: 0.35, size: r * 1.4, color: '#9cff4a', k: 'lueur' });
  fxGerbe(x, y, 9, 'bulle', ['#b6ff6a', '#7fe03a', '#e0ffa0'], { v: r * 1.3, life: 0.9, size: 0.09, up: -0.6, d: r * 0.5 });
  fxGerbe(x, y, 7, 'fume', ['#7ac83e', '#5a9c3a', '#9ae05a'], { v: r * 0.9, life: 1.2, size: r * 0.36, up: -0.25, d: r * 0.4 });
  fxMarque(x, y, r * 0.8, 'toxique', 3.5);
}
function fxPoussiere(x, y, r) {
  fxGerbe(x, y, 12, 'fume', ['#d8c4a0', '#b89a74', '#eadbbd'], { v: r * 2.2, life: 0.7, size: 0.2, d: r * 0.3 });
  fxGerbe(x, y, 10, 'eclat', ['#8a7258', '#6a5644', '#a88c6c'], { v: r * 2.4, life: 0.7, size: 0.07, grav: 8, up: -2.2 });
  fxMarque(x, y, r * 0.9, 'fissure', 2.2);
}
function fxMort(e, color, boss) {
  const r = e.def.radius, c = hex6(color);
  fxPart({ x: e.x, y: e.y, life: boss ? 0.7 : 0.25, size: r * (boss ? 5 : 2.4), color: boss ? '#ffe27a' : '#ffffff', k: 'lueur' });
  fxGerbe(e.x, e.y, boss ? 18 : 4, 'fume', [shade(c, 0.45), shade(c, 0.1), '#efe6ff'], { v: boss ? 3 : 1.2, life: boss ? 1.3 : 0.6, size: r * 0.55, up: -0.3, d: r * 0.4 });
  fxGerbe(e.x, e.y, boss ? 24 : 5, 'eclat', [c, shade(c, 0.4), shade(c, -0.35)], { v: boss ? 5.5 : 2.6, life: boss ? 1.1 : 0.6, size: r * 0.2, grav: 7, up: -1.8 });
  if (e.def.flying || boss || Math.random() < 0.35) fxPart({ x: e.x, y: e.y, vy: -0.7, life: boss ? 1.6 : 0.9, size: r * (boss ? 0.7 : 0.5), color: shade(c, 0.5), k: 'ame' });
  if (boss) { fxGerbe(e.x, e.y, 26, 'etoile', ['#ffe27a', '#ffffff', '#ffb03a', c], { v: 5, life: 1.4, size: 0.14, grav: 2, up: -1 }); fxMarque(e.x, e.y, r * 2.4, 'brulure', 8); }
}
function fxFusion(x, y, color, lv) {
  fxPart({ x, y, life: 0.6, size: 1.3 + lv * 0.25, color: '#ffe9a0', k: 'lueur' }); fxPart({ x, y, life: 0.8 + lv * 0.1, max: 0.8 + lv * 0.1, size: 0.4 + lv * 0.06, color: hex6(color), k: 'colonne' });
  fxGerbe(x, y, 8 + lv * 4, 'etoile', ['#ffe27a', '#ffffff', hex6(color)], { v: 2 + lv * 0.5, life: 0.9, size: 0.13, up: -0.8, grav: 1.2 });
}

/* ---------- Dessin ---------- */
function drawDecals(c) {
  const D = S.decals; if (!D || !D.length) return;
  S.decals = D.filter((d) => S.time - d.t0 < d.life && S.time >= d.t0);
  for (const d of S.decals) {
    const q = (S.time - d.t0) / d.life, a = Math.min(1, (1 - q) * 1.6), r = d.r * TILE;
    upright(c, d.x * TILE, d.y * TILE); c.scale(1, 0.62); c.rotate(d.s); c.globalAlpha = a * 0.6;
    if (d.kind === 'fissure') {
      c.strokeStyle = '#3a2a24'; c.lineCap = 'round'; c.lineWidth = TILE * 0.045; c.beginPath();
      for (let i = 0; i < 7; i++) { const b = i * 0.9, m = b + 0.18; c.moveTo(Math.cos(b) * r * 0.25, Math.sin(b) * r * 0.25); c.lineTo(Math.cos(m) * r * 0.6, Math.sin(m) * r * 0.6); c.lineTo(Math.cos(b - 0.08) * r, Math.sin(b - 0.08) * r); } c.stroke();
    } else {
      const k = { brulure: ['#1c1016', '#2c1614'], givre: ['#f0fdff', '#a8ecff'], toxique: ['#4a8a1f', '#8ae03a'] }[d.kind];
      c.globalAlpha = a * 0.7; for (let i = 0; i < 6; i++) { const b = i * 1.047, z = r * 1.05; c.drawImage(glowSprite(k[i % 2]), Math.cos(b) * r * 0.32 - z, Math.sin(b) * r * 0.32 - z, z * 2, z * 2); }
      if (d.kind === 'brulure' && q < 0.35) { c.globalAlpha = 1; for (let i = 0; i < 6; i++) glow(c, Math.cos(i * 1.9) * r * 0.55, Math.sin(i * 1.9) * r * 0.55, r * 0.2, '#ff7a1a', (0.35 - q) * 2.4); }
      if (d.kind === 'givre') { c.globalAlpha = a * 0.9; c.strokeStyle = '#ffffff'; c.lineWidth = TILE * 0.03; c.beginPath(); for (let i = 0; i < 6; i++) { const b = i * 1.047; c.moveTo(0, 0); c.lineTo(Math.cos(b) * r * 0.9, Math.sin(b) * r * 0.9); c.moveTo(Math.cos(b) * r * 0.55, Math.sin(b) * r * 0.55); c.lineTo(Math.cos(b + 0.32) * r * 0.8, Math.sin(b + 0.32) * r * 0.8); } c.stroke(); }
    }
    c.restore();
  }
  c.globalAlpha = 1;
}

// Taches au sol : lave, goudron, ronces
function drawZones(c, time) {
  for (const z of S.zones) {
    const a = Math.min(1, z.life / 0.6), born = Math.min(1, (z.max - z.life) / 0.22), r = z.r * TILE * (0.4 + 0.6 * born), sd = z.x * 3.1 + z.y * 1.7, lite = FX.reduced;
    const bord = (k, w) => { c.beginPath(); for (let i = 0; i <= 16; i++) { const b = i / 16 * 6.283, q = r * k * (0.94 + 0.09 * Math.sin((i % 16) * 2.4 + sd) + 0.03 * Math.sin(time * 2.2 + i * 1.3)); const x = Math.cos(b) * q, y = Math.sin(b) * q * 0.72 + (w || 0); c[i ? 'lineTo' : 'moveTo'](x, y); } c.closePath(); };
    upright(c, z.x * TILE, z.y * TILE); c.globalAlpha = a; c.lineJoin = 'round';
    if (z.kind === 'lava') {
      if (!lite) glow(c, 0, 0, r * 1.7, '#ff5a1a', 0.55 + 0.12 * Math.sin(time * 4 + sd));
      bord(1.06, r * 0.06); c.fillStyle = '#3a1a1c'; c.fill(); bord(0.95); const g = c.createRadialGradient(0, 0, r * 0.08, 0, 0, r); g.addColorStop(0, '#fff6b0'); g.addColorStop(0.4, '#ffae2a'); g.addColorStop(0.8, '#f2501a'); g.addColorStop(1, '#a8241a'); c.fillStyle = g; c.fill();
      c.fillStyle = 'rgba(74,24,24,0.75)'; for (let i = 0; i < 5; i++) { const b = i * 1.257 + sd + time * 0.12, q = r * (0.45 + (i % 2) * 0.22); c.beginPath(); c.ellipse(Math.cos(b) * q, Math.sin(b) * q * 0.7, r * 0.17, r * 0.09, b, 0, 6.283); c.fill(); }
      for (let i = 0; i < (lite ? 2 : 5); i++) { const p = (time * (0.7 + (i % 3) * 0.2) + i * 0.23 + sd) % 1, bx = Math.sin(i * 5.3 + sd) * r * 0.6, by = Math.cos(i * 3.1 + sd) * r * 0.36; if (p < 0.55) { circle(c, bx, by, r * 0.16 * p / 0.55); c.fillStyle = '#ffe07a'; c.fill(); c.strokeStyle = '#c43a1a'; c.lineWidth = 1; c.stroke(); } else { const k = (p - 0.55) / 0.45; c.globalAlpha = a * (1 - k); glow(c, bx + Math.sin(i) * k * r * 0.2, by - k * r * 1.1, r * 0.16, '#ffb03a', 1); c.globalAlpha = a; } }
    } else if (z.kind === 'thorn') {
      bord(1.02); c.fillStyle = 'rgba(38,70,34,0.72)'; c.fill(); if (!lite) glow(c, 0, 0, r * 1.3, '#4aff5a', 0.22); c.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const b = i * 2.09 + sd; c.beginPath(); c.moveTo(Math.cos(b) * r * 0.95, Math.sin(b) * r * 0.66); c.bezierCurveTo(Math.cos(b + 0.9) * r * 0.9, Math.sin(b + 0.9) * r * 0.2, Math.cos(b + 2) * r * 0.4, Math.sin(b + 2) * r * 0.6, Math.cos(b + 3) * r * 0.9, Math.sin(b + 3) * r * 0.62); c.strokeStyle = INK; c.lineWidth = r * 0.2; c.stroke(); c.strokeStyle = '#3f8a3a'; c.lineWidth = r * 0.11; c.stroke(); }
      for (let i = 0; i < 10; i++) { const b = i * 0.628 + sd, q = r * (0.3 + (i % 3) * 0.28), px = Math.cos(b) * q, py = Math.sin(b) * q * 0.68, h = r * (0.42 + 0.1 * Math.sin(time * 3 + i)) * born, s = i % 2 ? 1 : -1; c.beginPath(); c.moveTo(px - r * 0.08, py); c.quadraticCurveTo(px + s * r * 0.02, py - h * 0.6, px + s * r * 0.13, py - h); c.quadraticCurveTo(px + r * 0.12, py - h * 0.4, px + r * 0.08, py); c.closePath(); inked(c, i % 3 ? '#6ad04a' : '#a4e85a', r * 0.05); }
      for (let i = 0; i < 2; i++) { const b = i * 3 + sd * 2, px = Math.cos(b) * r * 0.5, py = Math.sin(b) * r * 0.35 - r * 0.2; for (let k = 0; k < 5; k++) { circle(c, px + Math.cos(k * 1.257) * r * 0.09, py + Math.sin(k * 1.257) * r * 0.08, r * 0.085); inked(c, '#ff5a9a', r * 0.03); } circle(c, px, py, r * 0.06); c.fillStyle = '#ffe07a'; c.fill(); }
    } else {
      bord(1.05, r * 0.05); c.fillStyle = 'rgba(20,14,34,0.8)'; c.fill(); bord(0.97); const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.05, 0, 0, r); g.addColorStop(0, '#6a6094'); g.addColorStop(0.35, '#39314f'); g.addColorStop(1, '#1c1630'); c.fillStyle = g; c.fill();
      c.strokeStyle = 'rgba(190,175,255,0.55)'; c.lineWidth = r * 0.06; c.lineCap = 'round'; c.beginPath(); c.ellipse(-r * 0.05, -r * 0.03, r * 0.72, r * 0.48, 0, 3.4, 4.6); c.stroke(); c.fillStyle = 'rgba(235,228,255,0.6)'; c.beginPath(); c.ellipse(-r * 0.4, -r * 0.32, r * 0.17, r * 0.06, -0.4, 0, 6.283); c.fill();
      if (!lite) for (let i = 0; i < 4; i++) { const p = (time * 0.6 + i * 0.27 + sd) % 1, bx = Math.sin(i * 5.3 + sd) * r * 0.55, by = Math.cos(i * 3.1 + sd) * r * 0.36, s = r * 0.15 * Math.sin(Math.min(1, p * 1.25) * 1.57); if (p < 0.8) { circle(c, bx, by, s); c.fillStyle = '#4c4368'; c.fill(); c.strokeStyle = '#120c20'; c.lineWidth = 1.2; c.stroke(); circle(c, bx - s * 0.3, by - s * 0.35, s * 0.28); c.fillStyle = '#e8e0ff'; c.fill(); } else { c.globalAlpha = a * (1 - p) * 5; c.strokeStyle = '#a89ad8'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(bx, by, s * (1 + (p - 0.8) * 5), s * 0.6, 0, 0, 6.283); c.stroke(); c.globalAlpha = a; } }
    }
    c.restore();
  }
  c.globalAlpha = 1;
}

// Tracé d'éclair brisé entre deux points (pixels)
function boltPath(c, x1, y1, x2, y2, amp) {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(3, Math.min(12, Math.round(L / (TILE * 0.22)))), nx = (y2 - y1) / L, ny = -(x2 - x1) / L, P = [[x1, y1]];
  for (let k = 1; k < n; k++) { const f = k / n, j = (Math.random() - 0.5) * amp * Math.sin(f * Math.PI * 0.8 + 0.3); P.push([x1 + (x2 - x1) * f + nx * j, y1 + (y2 - y1) * f + ny * j]); }
  P.push([x2, y2]); P.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); return P;
}
function drawBolts(c) {
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
  for (const b of S.bolts) {
    const a = clamp(b.life / b.max, 0, 1), col = hex6(b.color), T = [];
    c.beginPath();
    for (let i = 0; i < b.pts.length - 2; i += 2) {
      const x1 = b.pts[i] * TILE, y1 = b.pts[i + 1] * TILE, x2 = b.pts[i + 2] * TILE, y2 = b.pts[i + 3] * TILE;
      if (b.smooth) { c.moveTo(x1, y1); c.lineTo(x2, y2); } else T.push(boltPath(c, x1, y1, x2, y2, TILE * 0.42));
    }
    c.strokeStyle = col; c.globalAlpha = a * 0.22; c.lineWidth = b.w * 4.4; c.stroke(); c.globalAlpha = a * 0.6; c.lineWidth = b.w * 1.9; c.stroke(); c.globalAlpha = a; c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(1.2, b.w * 0.6); c.stroke();
    if (!FX.reduced) {                                                       // ramifications
      c.beginPath(); for (const P of T) for (let k = 1; k < P.length - 1; k += 2) { const q = P[k], g = Math.random() * 6.283, l = TILE * (0.15 + Math.random() * 0.3); c.moveTo(q[0], q[1]); c.lineTo(q[0] + Math.cos(g) * l, q[1] + Math.sin(g) * l); c.lineTo(q[0] + Math.cos(g + 0.6) * l * 1.6, q[1] + Math.sin(g + 0.6) * l * 1.6); }
      c.globalAlpha = a * 0.7; c.strokeStyle = col; c.lineWidth = b.w * 0.55; c.stroke();
    }
    c.globalAlpha = 1; for (let i = 2; i < b.pts.length; i += 2) { const x = b.pts[i] * TILE, y = b.pts[i + 1] * TILE; glow(c, x, y, TILE * 0.55, col, a); if (!FX.reduced) flare(c, x, y, TILE * 0.36 * a, col, i + a * 3, 4); }
  }
  c.restore();
}

// Tirs instantanés. b.k : 'balle' (par défaut), 'laser', 'arc' (prisme), 'shuriken', 'grele', 'filet', 'jet', 'croc'
function drawBeams(c, time) {
  c.save(); c.lineCap = 'round';
  for (const b of S.beams) {
    const a = clamp(b.life / b.max, 0, 1), col = hex6(b.color), x1 = b.x1 * TILE, y1 = b.y1 * TILE, x2 = b.x2 * TILE, y2 = b.y2 * TILE, an = Math.atan2(y2 - y1, x2 - x1), f = 1 - a, k = b.k;
    const px = x1 + (x2 - x1) * Math.min(1, f * 1.35), py = y1 + (y2 - y1) * Math.min(1, f * 1.35), line = (w, cc, al, ax, ay, bx, by) => { c.globalAlpha = al; c.strokeStyle = cc; c.lineWidth = w; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); };
    if (k === 'shuriken' || k === 'croc') {
      c.globalCompositeOperation = 'lighter'; const q = Math.max(0, f * 1.35 - 0.4); line(TILE * 0.13, col, 0.45, x1 + (x2 - x1) * q, y1 + (y2 - y1) * q, px, py); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; tkShuriken(c, px, py, TILE * 0.17, time * 40, k === 'croc' ? '#a8f06a' : '#d4dcf4'); glow(c, px, py, TILE * 0.32, col, 0.7);
    } else if (k === 'grele') {
      c.globalCompositeOperation = 'lighter'; const q = Math.max(0, f * 1.35 - 0.35); line(TILE * 0.1, col, 0.5, x1 + (x2 - x1) * q, y1 + (y2 - y1) * q, px, py); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; polygon(c, px, py, TILE * 0.12, 6, time * 9); inked(c, tkLin(c, px - 6, py - 6, px + 6, py + 6, '#ffffff', '#9adcff'), TILE * 0.025); glow(c, px, py, TILE * 0.28, '#aee8ff', 0.7);
    } else if (k === 'filet') {
      const s = TILE * (0.12 + 0.3 * f); c.globalAlpha = 0.9; line(TILE * 0.03, '#fff6dc', 0.7, x1, y1, px, py); c.save(); c.translate(px, py); c.rotate(an + f * 3); c.globalAlpha = 1; c.strokeStyle = INK; c.lineWidth = TILE * 0.05; const net = () => { c.beginPath(); for (let i = 0; i < 8; i++) { const g = i * 0.785; c.moveTo(0, 0); c.lineTo(Math.cos(g) * s, Math.sin(g) * s); } for (const q of [0.4, 0.7, 1]) { for (let i = 0; i <= 8; i++) { const g = i * 0.785; c[i ? 'lineTo' : 'moveTo'](Math.cos(g) * s * q, Math.sin(g) * s * q); } } c.stroke(); }; net(); c.strokeStyle = col; c.lineWidth = TILE * 0.024; net(); for (let i = 0; i < 8; i++) { circle(c, Math.cos(i * 0.785) * s, Math.sin(i * 0.785) * s, TILE * 0.035); c.fillStyle = '#8a6a4a'; c.fill(); } c.restore();
    } else if (k === 'jet') {
      const lob = Math.sin(Math.min(1, f * 1.35) * Math.PI) * TILE * 0.7, lx = ROT ? lob : 0, ly = ROT ? 0 : -lob; for (let i = 0; i < 6; i++) { const q = Math.max(0, Math.min(1, f * 1.35) - i * 0.06), l2 = Math.sin(q * Math.PI) * TILE * 0.7; c.globalAlpha = 1 - i * 0.15; const gx = x1 + (x2 - x1) * q + (ROT ? l2 : 0), gy = y1 + (y2 - y1) * q - (ROT ? 0 : l2); circle(c, gx, gy, TILE * (0.15 - i * 0.017)); if (i) { c.fillStyle = col; c.fill(); } else inked(c, col, TILE * 0.03); } c.globalAlpha = 1; if (col !== '#8a84b0') glow(c, px + lx, py + ly, TILE * 0.45, col, 0.9);
    } else {
      const laser = k === 'laser', arc = k === 'arc', w = TILE * (laser ? 0.1 : arc ? 0.13 : 0.075) * (laser ? 0.85 + 0.25 * Math.sin(time * 40) : 0.4 + a * 0.8);
      c.globalCompositeOperation = 'lighter'; line(w * 4, col, a * 0.18, x1, y1, x2, y2); line(w * 2, col, a * 0.55, x1, y1, x2, y2); line(w * 0.8, '#ffffff', a * 0.95, x1, y1, x2, y2);
      if (arc) ['#ff5a6a', '#ffe64a', '#4fe07a', '#4ab4ff'].forEach((cc, i) => { const o = (i - 1.5) * w * 0.9, nx = -Math.sin(an) * o, ny = Math.cos(an) * o; line(w * 0.5, cc, a * 0.7, x1, y1, x2 + nx * 2, y2 + ny * 2); });
      if (!laser && !arc && a > 0.35) line(w * 1.4, '#ffffff', a, x2 - Math.cos(an) * TILE * 0.35, y2 - Math.sin(an) * TILE * 0.35, x2, y2);
      c.globalAlpha = 1; if (laser && !FX.reduced) { c.strokeStyle = '#ffffff'; c.lineWidth = 1.2; c.globalAlpha = 0.6; c.beginPath(); const L = Math.hypot(x2 - x1, y2 - y1); for (let d = 0; d <= L; d += 5) { const o = Math.sin(d * 0.12 - time * 40) * w * 1.3; c[d ? 'lineTo' : 'moveTo'](x1 + Math.cos(an) * d - Math.sin(an) * o, y1 + Math.sin(an) * d + Math.cos(an) * o); } c.stroke(); c.globalAlpha = 1; }
      glow(c, x1, y1, TILE * 0.3, col, a * 0.8); if (!arc) { glow(c, x2, y2, TILE * (laser ? 0.5 : 0.42), col, a); flare(c, x2, y2, TILE * (laser ? 0.34 : 0.4) * (0.5 + a * 0.5), col, laser ? time * 9 : an + 0.4, laser ? 6 : 4); }
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  c.restore();
}

function drawProjectile(p, time) {
  const c = ctx, x = p.x * TILE, y = p.y * TILE, lob = p.kind === 'explosive' || p.kind === 'plague', lift = lob ? Math.sin(Math.min(1, p.age * 2) * Math.PI) * TILE * 0.32 + TILE * 0.05 : 0, s = TILE * (0.09 + p.level * 0.014);
  const col = { rapide: '#4fc3ff', explosive: '#ff8a2a', ralentissante: '#7ff0ff', plague: '#a6ff4a', poison: '#8cf04a' }[p.kind] || '#ffffff', n = p.trail.length;
  if (n > 2) {                                                              // traînée effilée
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; const up = ROT ? [lift, 0] : [0, -lift];
    for (let i = 2; i <= n; i += 2) { const q = i / n, ax = p.trail[i - 2] * TILE, ay = p.trail[i - 1] * TILE, bx = i < n ? p.trail[i] * TILE : x, by = i < n ? p.trail[i + 1] * TILE : y; c.globalAlpha = q * 0.55; c.strokeStyle = col; c.lineWidth = s * 2 * q; c.beginPath(); c.moveTo(ax + up[0], ay + up[1]); c.lineTo(bx + up[0], by + up[1]); c.stroke(); c.globalAlpha = q * 0.7; c.strokeStyle = '#ffffff'; c.lineWidth = s * 0.7 * q; c.stroke(); } c.restore();
  }
  upright(c, x, y);
  const an = n > 2 ? localAngle(Math.atan2(p.y - p.trail[n - 1], p.x - p.trail[n - 2])) : localAngle(Math.atan2(p.ty - p.y, p.tx - p.x));
  if (lob) softShadow(c, 0, TILE * 0.06, s * 1.5, s * 0.7, 0.4);
  c.translate(0, -lift);
  if (p.kind === 'rapide') {
    glow(c, 0, 0, s * 3.4, col, 0.9); c.rotate(an); c.beginPath(); c.moveTo(s * 2.1, 0); c.quadraticCurveTo(s, -s * 0.72, -s * 1.2, -s * 0.62); c.lineTo(-s * 1.2, s * 0.62); c.quadraticCurveTo(s, s * 0.72, s * 2.1, 0); c.closePath(); inked(c, tkLin(c, 0, -s, 0, s, '#fff8d0', '#ffcf4a', '#d9801a'), TILE * 0.022); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(s * 0.5, -s * 0.2, s * 0.7, s * 0.14, 0, 0, 6.283); c.fill();
  } else if (p.kind === 'explosive') {
    glow(c, 0, 0, s * 3, '#ff7a1a', 0.6); c.save(); c.rotate(p.age * 9); circle(c, 0, 0, s * 1.25); inked(c, volume(c, 0, 0, s * 1.25, '#4a4460', 0.7), TILE * 0.026); c.strokeStyle = '#ff9a3a'; c.lineWidth = s * 0.34; c.beginPath(); c.arc(0, 0, s * 0.82, 0.3, 1.9); c.stroke(); roundRect(c, -s * 0.32, -s * 1.7, s * 0.64, s * 0.5, s * 0.1); inked(c, '#8a8094', TILE * 0.018); glow(c, 0, -s * 2, s * 1.6, '#ffd24a', 1); flare(c, 0, -s * 2, s * 1.2, '#ffe07a', time * 20, 5); c.restore();
  } else if (p.kind === 'ralentissante') {
    glow(c, 0, 0, s * 3.4, col, 0.95); c.rotate(p.age * 9); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * 1.047); c.beginPath(); c.moveTo(-s * 0.3, 0); c.lineTo(0, -s * 1.8); c.lineTo(s * 0.3, 0); c.closePath(); inked(c, '#e8fdff', TILE * 0.016); c.restore(); } polygon(c, 0, 0, s * 0.75, 6, 0); inked(c, tkLin(c, -s, -s, s, s, '#ffffff', '#5ad4f8'), TILE * 0.02);
  } else if (p.kind === 'plague') {
    glow(c, 0, 0, s * 3.4, col, 0.85); c.rotate(p.age * 7); circle(c, 0, 0, s * 1.3); inked(c, volume(c, 0, 0, s * 1.3, '#7fd03a', 0.8), TILE * 0.024); c.fillStyle = '#1c3a12'; for (const [a, b, q] of [[-0.45, -0.15, 0.3], [0.45, -0.15, 0.3]]) { circle(c, a * s, b * s, q * s); c.fill(); } c.fillRect(-s * 0.4, s * 0.45, s * 0.8, s * 0.24); for (let i = 0; i < 3; i++) { circle(c, Math.cos(i * 2.1) * s * 1.5, Math.sin(i * 2.1) * s * 1.5, s * 0.36); inked(c, '#c8ff7a', TILE * 0.014); }
  } else if (p.kind === 'poison') {
    glow(c, 0, 0, s * 3.2, col, 0.85); c.rotate(an); c.beginPath(); c.moveTo(-s * 2.2, 0); c.quadraticCurveTo(-s * 0.4, -s * 1.1, s * 0.5, -s); c.arc(s * 0.4, 0, s, -1.5, 1.5); c.quadraticCurveTo(-s * 0.4, s * 1.1, -s * 2.2, 0); c.closePath(); inked(c, tkLin(c, 0, -s, 0, s, '#e8ffb0', '#8cf04a', '#3f9a1f'), TILE * 0.022); circle(c, s * 0.55, -s * 0.35, s * 0.28); c.fillStyle = '#ffffff'; c.fill();
  }
  c.restore();
}

function drawMeteors(c, time) {
  for (const m of S.meteors) {
    if (m.hit) continue;
    const f = clamp(m.t / m.dur, 0, 1), R = m.r * TILE, u = 1 - f;
    upright(c, m.x * TILE, m.y * TILE);
    c.save(); c.scale(1, 0.72); glow(c, 0, 0, R * 1.2, '#ff4a1a', 0.3 + f * 0.5); c.strokeStyle = '#ff6a2a'; c.globalAlpha = 0.6 + 0.4 * Math.sin(time * 20); c.lineWidth = 3; c.setLineDash([10, 7]); c.lineDashOffset = -time * 60; circle(c, 0, 0, R * (1.1 - f * 0.1)); c.stroke(); c.setLineDash([]); circle(c, 0, 0, R * (1 - f * 0.75)); c.lineWidth = 2; c.stroke(); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * 1.571 + time); c.beginPath(); c.moveTo(R * 0.95, 0); c.lineTo(R * 1.2, -7); c.lineTo(R * 1.2, 7); c.closePath(); c.fillStyle = '#ff8a3a'; c.fill(); c.restore(); } c.restore();
    softShadow(c, 0, 0, R * 0.6 * f + 6, R * 0.35 * f + 4, 0.5 * f);
    const px = -u * TILE * 2.6, py = -u * TILE * 6.2, an = Math.atan2(6.2, 2.6), s = TILE * 0.42; c.translate(px, py); glow(c, 0, 0, s * 4, '#ff6a1a', 1);
    c.save(); c.rotate(an); c.globalCompositeOperation = 'lighter'; for (const [w, l, cc] of [[1.25, 6.4, 'rgba(255,70,20,0.65)'], [0.9, 4.6, 'rgba(255,150,40,0.8)'], [0.5, 3, 'rgba(255,240,170,0.95)']]) { const z = l * (1 + Math.sin(time * 40 + l) * 0.08); c.beginPath(); c.moveTo(0, -s * w); c.quadraticCurveTo(-s * z * 0.5, -s * w * 0.8, -s * z, Math.sin(time * 30 + l) * s * 0.2); c.quadraticCurveTo(-s * z * 0.5, s * w * 0.8, 0, s * w); c.closePath(); c.fillStyle = tkLin(c, 0, 0, -s * z, 0, cc, 'rgba(255,60,20,0)'); c.fill(); } c.restore();
    c.rotate(time * 7); c.beginPath(); for (let i = 0; i < 9; i++) { const b = i * 0.698, q = s * (0.85 + 0.22 * socRnd(i + 3)); c[i ? 'lineTo' : 'moveTo'](Math.cos(b) * q, Math.sin(b) * q); } c.closePath(); inked(c, volume(c, 0, 0, s, '#8a4a34', 0.6, -0.5), 2); c.strokeStyle = '#ffc24a'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-s * 0.5, -s * 0.3); c.lineTo(-s * 0.1, 0); c.lineTo(-s * 0.3, s * 0.5); c.moveTo(s * 0.5, -s * 0.4); c.lineTo(s * 0.2, s * 0.05); c.lineTo(s * 0.5, s * 0.4); c.stroke();
    c.restore();
  }
}

// Ondes de choc : disque léger, front épais qui s'affine, liseré blanc, échos
function drawRings(c) {
  c.save();
  for (const q of S.rings) {
    const a = clamp(q.life / q.max, 0, 1), t = 1 - a, e = 1 - Math.pow(1 - t, 3), col = hex6(q.color), R = q.r * TILE * (0.25 + 0.8 * e), w = Math.max(1, TILE * 0.17 * a * Math.min(1.5, 0.6 + q.r * 0.4)), x = q.x * TILE, y = q.y * TILE;
    if (R > 2) { const g = c.createRadialGradient(x, y, R * 0.3, x, y, R); g.addColorStop(0, col + '00'); g.addColorStop(0.75, col + '2a'); g.addColorStop(1, col + '90'); c.globalAlpha = a * 0.8; c.fillStyle = g; circle(c, x, y, R); c.fill(); }
    c.globalAlpha = Math.min(1, a * 1.4); c.strokeStyle = col; c.lineWidth = w; circle(c, x, y, R); c.stroke(); c.globalAlpha = a; c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(0.8, w * 0.35); circle(c, x, y, R + w * 0.2); c.stroke();
    if (!FX.reduced && q.r > 0.9) { c.globalAlpha = a * 0.4; c.strokeStyle = col; c.lineWidth = Math.max(0.8, w * 0.4); circle(c, x, y, R * 0.7); c.stroke(); }
  }
  c.restore();
}

const FX_MAT = { fume: 1, eclat: 1, bulle: 1, flocon: 1, feu: 1, lueur: 1 };   // « matière » : dessinée avant la lumière additive
// Étincelle : halo et point blanc réunis dans une seule image par couleur
function etincelle(col) {
  const id = 'pt' + col; let s = LUM.glows[id];
  if (!s) {
    s = LUM.glows[id] = document.createElement('canvas'); s.width = s.height = 64; const c = s.getContext('2d');
    c.drawImage(glowSprite(col), 0, 0); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(32, 32, 6, 0, 7); c.fill();
  }
  return s;
}
function drawParticles(c, time) {
  // 1. matière : flammes, fumée, débris
  for (const q of S.particles) {
    if (!FX_MAT[q.k]) continue;
    const a = clamp(q.life / q.max, 0, 1), x = q.x * TILE, y = q.y * TILE, s = q.size * TILE;
    // flashs et flammes en mélange normal : lisibles aussi sur les cartes claires (nuages, neige)
    if ((q.k === 'lueur' && a < 0.24) || (q.k === 'fume' && a < 0.05)) continue;      // presque transparent
    if (q.k === 'lueur') { const r = s * (0.55 + 0.45 * (1 - a * a)); c.globalAlpha = a * a * 0.8; c.drawImage(glowSprite(hex6(q.color)), x - r, y - r, r * 2, r * 2); }
    else if (q.k === 'feu') { const r = s * (0.75 + a * 1.0), k = hex6(q.color); c.globalAlpha = Math.min(1, a * 1.6); c.drawImage(glowSprite(k), x - r, y - r, r * 2, r * 2); c.globalAlpha = a * a * 0.7; c.drawImage(glowSprite('#ffe27a'), x - r * 0.5, y - r * 0.5, r, r); }
    else if (q.k === 'fume') { const r = s * (1 + (1 - a) * 1.6), k = hex6(q.color); c.globalAlpha = Math.min(1, a * 1.6) * 0.85; c.drawImage(glowSprite(shade(k, -0.12)), x - r, y - r, r * 2, r * 2); c.globalAlpha *= 0.6; c.drawImage(glowSprite(shade(k, 0.4)), x - r * 0.85, y - r * 0.9, r * 1.2, r * 1.2); }
    else if (q.k === 'eclat') { c.globalAlpha = Math.min(1, a * 2.5); polygon(c, x, y, Math.max(1.2, s), 3 + (Math.round(q.rot * 10) % 3), q.rot + (1 - a) * 9); c.fillStyle = q.color; c.fill(); c.lineWidth = Math.max(0.7, s * 0.28); c.strokeStyle = INK; c.stroke(); }
    else if (q.k === 'bulle') { const r = s * (0.5 + (1 - a)); c.globalAlpha = Math.min(1, a * 2); circle(c, x, y, r); c.fillStyle = hex6(q.color) + '99'; c.fill(); c.lineWidth = Math.max(0.8, r * 0.2); c.strokeStyle = '#2f6a1a'; c.stroke(); circle(c, x - r * 0.3, y - r * 0.35, r * 0.25); c.fillStyle = '#ffffff'; c.fill(); }
    else { const r = s * (0.6 + a * 0.5), z = q.rot + (1 - a) * 5; c.globalAlpha = Math.min(1, a * 1.8); c.strokeStyle = q.color; c.lineWidth = Math.max(0.9, r * 0.24); c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 3; i++) { const b = z + i * 1.047; c.moveTo(x - Math.cos(b) * r, y - Math.sin(b) * r); c.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } c.stroke(); }
  }
  // 2. lumière (additif)
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (const q of S.particles) {
    const k = q.k; if (FX_MAT[k] && k !== 'lueur') continue;
    const a = clamp(q.life / q.max, 0, 1), x = q.x * TILE, y = q.y * TILE, s = q.size * TILE, col = hex6(q.color); c.globalAlpha = 1;
    if (k === 'lueur') { if (!FX.reduced && a > 0.55 && s > TILE * 0.7) { c.globalAlpha = a * 0.55; flare(c, x, y, Math.min(TILE * 0.8, s * 0.55) * a, col, q.x * 9, 6); } }
    else if (k === 'etoile') { glow(c, x, y, s * 1.7, col, a * 0.8); c.globalAlpha = Math.min(1, a * 2); star(c, x, y, s * (0.5 + a * 0.5)); c.fillStyle = col; c.fill(); }
    else if (k === 'ame') { const w = Math.sin(time * 9 + q.x * 7) * s * 0.35; c.globalAlpha = a * 0.75; glow(c, x + w, y, s * 1.8, col, 0.8); circle(c, x + w, y, s * 0.5); c.fillStyle = '#ffffff'; c.fill(); }
    else if (k === 'colonne') { upright(c, x, y); const h = TILE * 2.6 * (1.15 - a * 0.4), w = s * a, g = c.createLinearGradient(0, TILE * 0.2, 0, -h); g.addColorStop(0, col + 'dd'); g.addColorStop(0.5, col + '66'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.globalAlpha = a; c.fillRect(-w, -h, w * 2, h + TILE * 0.25); const g2 = c.createLinearGradient(0, TILE * 0.2, 0, -h); g2.addColorStop(0, 'rgba(255,255,255,0.9)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g2; c.fillRect(-w * 0.35, -h, w * 0.7, h + TILE * 0.25); c.restore(); }
    else {                                                                   // étincelle : trait de vitesse + point brillant
      const v = Math.hypot(q.vx, q.vy), l = Math.min(0.09, 0.05 * v) / (v || 1); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = Math.max(1, s * (0.5 + a * 0.7)); c.beginPath(); c.moveTo(x, y); c.lineTo(x - q.vx * l * TILE * 1.6, y - q.vy * l * TILE * 1.6); c.stroke();
      c.globalAlpha = a * 0.9; const r = s * 2.4; c.drawImage(etincelle(col), x - r, y - r, r * 2, r * 2);
    }
  }
  c.restore(); c.globalAlpha = 1;
}
