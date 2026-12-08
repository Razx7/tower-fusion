'use strict';

/* =====================================================================
   4 NOUVELLES TOURS : Prisme (rayon qui traverse), Carillon (onde sonore autour de lui),
   Ronces (buisson qui pique et ralentit), Chasseur (vise toujours le plus costaud).
   Chargé APRÈS towers2.js / hybrids3.js : ajoute aussi la « couche d'âme » commune à toutes les têtes de tours
   (respiration, rebond au tir, halo élémentaire, lucioles) — voir soulWrap().
   ===================================================================== */
Object.assign(CONFIG.towers, {
  arcenciel: {
    name: 'Prisme', cost: 95, color: '#ff8ad8', unlock: 80,
    description: 'Rayon qui traverse tous les ennemis alignés avec la cible.',
    levels: [
      { damage: 20,  rate: 1.3, range: 3.0, beamW: 0.3 },
      { damage: 46,  rate: 1.2, range: 3.3, beamW: 0.34 },
      { damage: 105, rate: 1.1, range: 3.6, beamW: 0.38 },
      { damage: 230, rate: 1.0, range: 4.0, beamW: 0.44 },
      { damage: 520, rate: 0.9, range: 4.5, beamW: 0.55, split: 2 },   // niveau 5 : deux rayons en plus, en éventail
    ],
  },
  carillon: {
    name: 'Carillon', cost: 85, color: '#ffd86b', unlock: 70,
    description: 'Onde sonore : touche et ralentit tous les ennemis autour de lui.',
    levels: [
      { damage: 9,   rate: 1.6, range: 1.9, slow: 0.25, slowTime: 1.0 },
      { damage: 20,  rate: 1.5, range: 2.1, slow: 0.32, slowTime: 1.2 },
      { damage: 46,  rate: 1.4, range: 2.3, slow: 0.4,  slowTime: 1.4 },
      { damage: 105, rate: 1.3, range: 2.6, slow: 0.5,  slowTime: 1.6 },
      { damage: 240, rate: 1.1, range: 3.0, slow: 0.6,  slowTime: 2.0, stunTime: 0.35 },   // niveau 5 : l'onde étourdit
    ],
  },
  ronces: {
    name: 'Ronces', cost: 70, color: '#4ab04a', unlock: 50,
    description: 'Fait pousser un buisson épineux : dégâts continus et léger ralentissement.',
    levels: [
      { damage: 8,   dps: 12,  rate: 1.9, range: 3.0, zoneR: 0.75, zoneT: 4.0, slow: 0.2 },
      { damage: 18,  dps: 28,  rate: 1.8, range: 3.2, zoneR: 0.85, zoneT: 4.5, slow: 0.25 },
      { damage: 40,  dps: 64,  rate: 1.7, range: 3.5, zoneR: 1.0,  zoneT: 5.0, slow: 0.3 },
      { damage: 90,  dps: 140, rate: 1.5, range: 3.8, zoneR: 1.15, zoneT: 5.5, slow: 0.36 },
      { damage: 200, dps: 320, rate: 1.3, range: 4.2, zoneR: 1.4,  zoneT: 6.5, slow: 0.45 },
    ],
  },
  chasseur: {
    name: 'Chasseur', cost: 110, color: '#c8884a', unlock: 90,
    description: 'Vise toujours l\'ennemi le plus costaud et lui retire une part de ses PV.',
    levels: [
      { damage: 30,  rate: 1.8, range: 3.4, pct: 0.04 },
      { damage: 70,  rate: 1.7, range: 3.7, pct: 0.05 },
      { damage: 150, rate: 1.6, range: 4.0, pct: 0.065 },
      { damage: 320, rate: 1.4, range: 4.4, pct: 0.085 },
      { damage: 700, rate: 1.2, range: 5.0, pct: 0.11, marked: 1.5 },   // niveau 5 : la cible est marquée, elle ralentit
    ],
  },
});

/* ---------- Tirs ---------- */
Object.assign(FIRE2, {
  arcenciel(t, target, st, cx, cy) {
    const tx = t.x + 0.5, ty = t.y + 0.5, base = Math.atan2(target.y - ty, target.x - tx);
    const angles = st.split ? [base, base - 0.32, base + 0.32] : [base], cols = ['#ff8ad8', '#8ae8ff', '#ffe58a'];
    angles.forEach((a, k) => {
      const dx = Math.cos(a), dy = Math.sin(a), L = st.range + 0.4;
      for (const e of S.enemies) {
        if (e.dead) continue;
        const px = e.x - tx, py = e.y - ty, along = px * dx + py * dy, off = Math.abs(px * dy - py * dx);
        if (along > 0 && along <= L && off <= st.beamW + (e.def && e.def.radius || 0.3)) { hurt(e, st.damage * (k ? 0.6 : 1)); burst(e.x, e.y, cols[k], 3, 1.4, 0.25); }
      }
      S.beams.push({ x1: cx, y1: cy, x2: tx + dx * L, y2: ty + dy * L, life: 0.18, max: 0.18, color: cols[k] });
    });
    SFX.play('rapide');
  },
  carillon(t, target, st) {
    const tx = t.x + 0.5, ty = t.y + 0.5;
    for (const e of inRange(t, st)) {
      hurt(e, st.damage); slowEnemy(e, st.slow, st.slowTime);
      if (st.stunTime && !e.dead) freezeEnemy(e, st.stunTime);
    }
    S.rings.push({ x: tx, y: ty, r: st.range, life: 0.35, max: 0.35, color: '#ffe08a' });
    S.rings.push({ x: tx, y: ty, r: st.range * 0.6, life: 0.25, max: 0.25, color: '#fff4c0' });
    SFX.play('ice');
  },
  ronces(t, target, st, cx, cy) { zoneShot(t, target, st, cx, cy, 'thorn'); },
  chasseur(t, target, st, cx, cy) {
    const tx = t.x + 0.5, ty = t.y + 0.5, pool = inRange(t, st);
    let prey = target, best = -1;
    for (const e of pool) { const w = e.hp + (e.shield || 0); if (w > best) { best = w; prey = e; } }
    hurt(prey, st.damage + prey.maxHp * st.pct);
    if (st.marked && !prey.dead) slowEnemy(prey, 0.3, st.marked);
    S.beams.push({ x1: cx, y1: cy, x2: prey.x, y2: prey.y, life: 0.12, max: 0.12, color: '#ffd9a0' });
    burst(prey.x, prey.y, '#ffb86a', 5, 1.8, 0.3); addText(prey.x, prey.y - 0.5, '◎', '#ffd9a0');
    SFX.play('rapide');
  },
});

/* ---------- Têtes : chacune a un caractère ---------- */
Object.assign(TOWER_HEADS, {
  /* Prisme : cristal facétieux qui réfracte la lumière, grands yeux, petite langue quand il tire */
  arcenciel(c, p) {
    const { u, level, time, fk, ph, col, angle } = p, oy = -17 * u + Math.sin(time * 2.4 + ph) * 1.2 * u, w = 13 * u, h = 17 * u;
    if (!FX.reduced) for (let i = 0; i < 3; i++) { const a = time * 1.6 + i * 2.09 + ph; c.save(); c.globalAlpha = 0.45; c.strokeStyle = ['#ff8ad8', '#8ae8ff', '#ffe58a'][i]; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(Math.cos(a) * 4 * u, oy + Math.sin(a) * 3 * u); c.lineTo(Math.cos(a) * 26 * u, oy + Math.sin(a) * 12 * u); c.stroke(); c.restore(); }
    c.beginPath(); c.moveTo(0, oy - h); c.lineTo(w, oy + h * 0.6); c.lineTo(-w, oy + h * 0.6); c.closePath();
    const g = c.createLinearGradient(-w, oy - h, w, oy + h); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, col); g.addColorStop(0.7, '#8ae8ff'); g.addColorStop(1, '#b58cff'); inked(c, g, 2.2 * u);
    c.beginPath(); c.moveTo(0, oy - h); c.lineTo(0, oy + h * 0.6); c.lineWidth = 1.2 * u; c.strokeStyle = 'rgba(255,255,255,0.7)'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-w * 0.32, oy - h * 0.1, 2 * u, 5 * u, -0.4, 0, 6.283); c.fill();
    toonEyes(c, u, 0, oy + 3 * u, 4.4 * u, 3.3 * u, angle, ph, time);
    if (fk > 0) { c.beginPath(); c.ellipse(0, oy + 10 * u, 2.2 * u, 2.8 * u * fk + 1 * u, 0, 0, 6.283); inked(c, '#ff6a8a', 1.2 * u); }
    else { c.strokeStyle = INK; c.lineWidth = 1.5 * u; c.beginPath(); c.arc(0, oy + 8 * u, 2.6 * u, 0.2, Math.PI - 0.2); c.stroke(); }
    if (level >= 4) crown(c, u, oy - h + 3 * u, 5 * u);
    if (level >= 4) orbitSparkles(c, u, time, 22 * u, oy);
  },
  /* Carillon : cloche rieuse, battant qui balance, notes de musique ; l'onde la fait vibrer */
  carillon(c, p) {
    const { u, level, time, fk, ph, col, angle } = p, oy = -14 * u, sw = Math.sin(time * 3 + ph) * 0.25 + fk * Math.sin(time * 60) * 0.4;
    c.save(); c.translate(0, oy - 16 * u); c.rotate(sw * 0.12); c.translate(0, 16 * u);
    c.beginPath(); c.moveTo(-14 * u, 12 * u); c.quadraticCurveTo(-15 * u, -4 * u, -9 * u, -12 * u); c.quadraticCurveTo(0, -20 * u, 9 * u, -12 * u); c.quadraticCurveTo(15 * u, -4 * u, 14 * u, 12 * u); c.quadraticCurveTo(0, 16 * u, -14 * u, 12 * u); c.closePath();
    inked(c, volume(c, 0, -2 * u, 15 * u, col, 0.55), 2.2 * u);
    c.strokeStyle = shade(col, -0.35); c.lineWidth = 2.2 * u; c.beginPath(); c.moveTo(-13 * u, 8 * u); c.quadraticCurveTo(0, 13 * u, 13 * u, 8 * u); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-7 * u, -7 * u, 2.5 * u, 6 * u, -0.3, 0, 6.283); c.fill();
    toonEyes(c, u, 0, -2 * u, 5 * u, 3.3 * u, angle, ph, time);
    c.fillStyle = '#7a1a30'; c.beginPath(); c.ellipse(0, 6 * u, 3.6 * u, (2.4 + fk * 2.6) * u, 0, 0, 6.283); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.3 * u; c.stroke();
    c.fillStyle = 'rgba(255,110,140,0.5)'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 9 * u, 3 * u, 2.6 * u, 1.7 * u, 0, 0, 6.283); c.fill(); }
    c.restore();
    c.beginPath(); c.moveTo(0, oy + 12 * u); c.lineTo(Math.sin(sw * 3) * 3 * u, oy + 17 * u); c.lineWidth = 2 * u; c.strokeStyle = INK; c.stroke(); circle(c, Math.sin(sw * 3) * 3 * u, oy + 18 * u, 2.6 * u); inked(c, '#8a6a2a', 1.3 * u);
    c.beginPath(); c.arc(0, oy - 20 * u, 3.4 * u, Math.PI, 0); c.lineWidth = 2 * u; c.strokeStyle = INK; c.stroke();
    if (!FX.reduced) for (let i = 0; i < 2 + (fk > 0 ? 2 : 0); i++) { const t = (time * 0.7 + i * 0.5 + ph) % 1; c.save(); c.globalAlpha = Math.sin(t * Math.PI); c.fillStyle = '#fff4c0'; c.strokeStyle = INK; c.lineWidth = 1 * u; const nx = (i % 2 ? 1 : -1) * (16 + t * 6) * u, ny = oy - 4 * u - t * 16 * u; circle(c, nx, ny, 2.4 * u); c.fill(); c.stroke(); c.beginPath(); c.moveTo(nx + 2.2 * u, ny); c.lineTo(nx + 2.2 * u, ny - 7 * u); c.stroke(); c.restore(); }
    if (level >= 4) crown(c, u, oy - 24 * u, 6 * u);
    if (level >= 4) orbitSparkles(c, u, time, 24 * u, oy - 4 * u);
  },
  /* Ronces : buisson timide à fleur, tiges qui ondulent, coccinelle qui se balade ; pousse des épines au tir */
  ronces(c, p) {
    const { u, level, time, fk, ph, col, angle } = p, oy = -11 * u;
    for (let i = 0; i < 5 + level; i++) {   // tiges épineuses
      const a = -Math.PI / 2 + (i - (4 + level) / 2) * 0.42, l = (17 + (i % 2) * 5 + fk * 5) * u, w = Math.sin(time * 2 + i + ph) * 3 * u;
      c.save(); c.translate(0, oy + 5 * u); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a) * l * 0.5 + w, Math.sin(a) * l * 0.5, Math.cos(a) * l + w * 1.5, Math.sin(a) * l);
      c.lineWidth = 4.4 * u; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 2.4 * u; c.strokeStyle = shade(col, i % 2 ? -0.1 : 0.1); c.stroke();
      const ex = Math.cos(a) * l + w * 1.5, ey = Math.sin(a) * l; c.beginPath(); c.moveTo(ex - 2 * u, ey + 1 * u); c.lineTo(ex + Math.cos(a) * 4 * u, ey + Math.sin(a) * 4 * u); c.lineTo(ex + 2 * u, ey + 1 * u); c.closePath(); inked(c, '#e8f0c0', 1 * u); c.restore();
    }
    c.beginPath(); c.ellipse(0, oy + 2 * u, 14 * u, 11 * u, 0, 0, 6.283); inked(c, volume(c, 0, oy + 2 * u, 14 * u, col, 0.55), 2.2 * u);
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(-5 * u, oy - 4 * u, 4 * u, 2 * u, -0.5, 0, 6.283); c.fill();
    toonEyes(c, u, 0, oy + 2 * u, 5 * u, 3.6 * u, angle, ph, time);
    c.fillStyle = 'rgba(255,110,140,0.5)'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 9 * u, oy + 6 * u, 2.6 * u, 1.7 * u, 0, 0, 6.283); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 1.5 * u; c.beginPath(); c.arc(0, oy + 8 * u, 2.4 * u, 0.3, Math.PI - 0.3); c.stroke();
    // fleur sur la tête qui s'ouvre au tir
    const fy = oy - 14 * u - fk * 2 * u; c.save(); c.translate(3 * u, fy); c.rotate(Math.sin(time * 2 + ph) * 0.12);
    for (let k = 0; k < 5; k++) { c.save(); c.rotate(k / 5 * 6.283); c.beginPath(); c.ellipse(0, -(3.4 + fk * 1.6) * u, 2.4 * u, (3.4 + fk * 1.2) * u, 0, 0, 6.283); inked(c, '#ff8ab0', 1 * u); c.restore(); }
    circle(c, 0, 0, 2.2 * u); inked(c, '#ffd23f', 1 * u); c.restore();
    { const a = time * 0.8 + ph, bx = Math.cos(a) * 11 * u, by = oy - 8 * u + Math.sin(a) * 3 * u; c.beginPath(); c.ellipse(bx, by, 2.8 * u, 2.2 * u, 0, Math.PI, 6.283); inked(c, '#e02a2a', 0.9 * u); circle(c, bx - 0.8 * u, by - 1 * u, 0.5 * u); c.fillStyle = INK; c.fill(); }
    if (level >= 4) crown(c, u, oy - 10 * u, 6 * u);
    if (level >= 4) orbitSparkles(c, u, time, 22 * u, oy);
  },
  /* Chasseur : faucon-éclaireur à capuchon et plume, longue-vue qui suit la cible, regard perçant */
  chasseur(c, p) {
    const { u, level, time, fk, ph, col, angle } = p, oy = -14 * u + Math.sin(time * 2 + ph) * 0.7 * u, r = 12 * u;
    for (const sd of [-1, 1]) { c.save(); c.translate(sd * 11 * u, oy + 3 * u); c.rotate(sd * (0.5 + Math.sin(time * 2.4 + ph) * 0.06 + fk * 0.5)); c.beginPath(); c.ellipse(0, 4 * u, 4 * u, 9 * u, 0, 0, 6.283); inked(c, shade(col, -0.2), 1.5 * u); c.restore(); }
    circle(c, 0, oy, r); inked(c, volume(c, 0, oy, r, col, 0.55), 2.2 * u);
    c.beginPath(); c.ellipse(0, oy + 5 * u, 7.5 * u, 6 * u, 0, 0, 6.283); inked(c, '#f4e6c8', 1.2 * u);
    c.save(); c.translate(0, oy + 5 * u); c.rotate(angle); c.beginPath(); c.moveTo(1 * u, -1.5 * u); c.lineTo(10 * u, 0); c.lineTo(1 * u, 3 * u); c.closePath(); c.restore();
    for (const sd of [-1, 1]) { const ex = sd * 5 * u; c.beginPath(); c.ellipse(ex, oy - 1 * u, 3.8 * u, 4.2 * u, 0, 0, 6.283); inked(c, '#fff', 1.2 * u); c.fillStyle = '#e0902a'; circle(c, ex + Math.cos(angle) * 1.4 * u, oy - 1 * u + Math.sin(angle) * 1.2 * u, 2.6 * u); c.fill(); c.fillStyle = INK; circle(c, ex + Math.cos(angle) * 1.6 * u, oy - 1 * u + Math.sin(angle) * 1.4 * u, 1.3 * u); c.fill();
      c.strokeStyle = INK; c.lineWidth = 2 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - sd * 4 * u, oy - 6.5 * u); c.lineTo(ex + sd * 3 * u, oy - 4.6 * u); c.stroke(); }
    c.beginPath(); c.moveTo(-2.4 * u, oy + 3 * u); c.lineTo(0, oy + 8 * u); c.lineTo(2.4 * u, oy + 3 * u); c.closePath(); inked(c, '#ffc83a', 1.2 * u);
    // capuchon vert + plume rouge
    c.beginPath(); c.arc(0, oy - 2 * u, r * 1.02, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(0, oy - 8 * u, -r, oy - 2 * u); c.closePath(); inked(c, '#4a7a4a', 1.8 * u);
    c.save(); c.translate(6 * u, oy - 11 * u); c.rotate(0.5 + Math.sin(time * 3 + ph) * 0.08); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-3 * u, -10 * u, 6 * u, -16 * u); c.quadraticCurveTo(7 * u, -7 * u, 2 * u, 1 * u); c.closePath(); inked(c, '#e0243a', 1.2 * u); c.restore();
    // longue-vue
    c.save(); c.translate(7 * u, oy + 9 * u); c.rotate(angle); const kick = -fk * 3 * u; roundRect(c, kick, -2.6 * u, (14 + level) * u, 5.2 * u, 2 * u); inked(c, '#8a6a3a', 1.4 * u); roundRect(c, kick + (12 + level) * u, -3.4 * u, 4 * u, 6.8 * u, 1.5 * u); inked(c, '#ffd24a', 1.2 * u);
    if (fk > 0) { c.fillStyle = 'rgba(255,230,160,' + fk + ')'; circle(c, kick + (18 + level) * u, 0, (3 + 4 * fk) * u); c.fill(); } c.restore();
    if (level >= 4) crown(c, u, oy - r * 0.95, 5.5 * u);
    if (level >= 4) orbitSparkles(c, u, time, 22 * u, oy);
  },
});

/* ---------- Zone « ronces » : dessinée avec les autres zones (voir drawZones) ---------- */
const _drawZones = drawZones;
drawZones = function (c, time) {
  _drawZones(c, time);
  for (const z of S.zones) {
    if (z.kind !== 'thorn') continue;
    const a = Math.min(1, z.life / 0.6), x = z.x * TILE, y = z.y * TILE, r = z.r * TILE;
    c.save(); c.globalAlpha = a;
    const g = c.createRadialGradient(x, y, r * 0.1, x, y, r); g.addColorStop(0, 'rgba(60,120,40,0.8)'); g.addColorStop(1, 'rgba(40,90,40,0.1)');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r, r * 0.75, 0, 0, 6.283); c.fill();
    c.strokeStyle = INK; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const ang = i / 9 * 6.283 + z.x, rr = r * (0.35 + (i % 3) * 0.22), px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr * 0.75, h = r * (0.28 + 0.1 * Math.sin(time * 3 + i)); c.lineWidth = 4; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 3, py - h * 0.5, px + (i % 2 ? 4 : -4), py - h); c.stroke(); c.strokeStyle = '#5ac84a'; c.lineWidth = 2.2; c.stroke(); c.strokeStyle = INK; }
    c.restore();
  }
};

/* ---------- Couche d'âme commune : toutes les têtes de tours respirent, rebondissent au tir et ont un halo ---------- */
function soulWrap(id) {
  const head = TOWER_HEADS[id];
  if (!head || head._soul) return;
  const w = function (c, p) {
    const { u, time, fk, ph, col, level } = p;
    if (!FX.reduced) {   // halo élémentaire, plus vif au tir et aux hauts niveaux
      const gl = c.createRadialGradient(0, -12 * u, 2 * u, 0, -12 * u, 30 * u), al = 0.16 + level * 0.025 + fk * 0.25 + Math.sin(time * 2.2 + ph) * 0.03;
      gl.addColorStop(0, col + Math.round(Math.max(0, Math.min(1, al)) * 255).toString(16).padStart(2, '0')); gl.addColorStop(1, col + '00');
      c.fillStyle = gl; circle(c, 0, -12 * u, 30 * u); c.fill();
    }
    c.save();
    const breath = Math.sin(time * 2 + ph) * 0.016, hop = fk * 0.07;       // respiration + petit rebond quand elle tire
    c.scale(1 + hop * 0.5 - breath * 0.5, 1 - hop * 0.4 + breath);
    c.translate(0, -fk * 2.4 * u);
    head(c, p);
    c.restore();
    if (!FX.reduced) for (let i = 0; i < 3; i++) {   // lucioles de la couleur de la tour
      const t = (time * 0.35 + i / 3 + ph * 0.1) % 1;
      c.save(); c.globalAlpha = Math.sin(t * Math.PI) * 0.85; c.fillStyle = shade(col, 0.45);
      circle(c, Math.sin(ph * 3 + i * 2.4 + t * 2) * 17 * u, -8 * u - t * 30 * u, (1.1 + (i % 2) * 0.5) * u); c.fill(); c.restore();
    }
  };
  w._soul = true; TOWER_HEADS[id] = w;
}
for (const id of Object.keys(TOWER_HEADS)) soulWrap(id);
