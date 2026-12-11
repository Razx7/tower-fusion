'use strict';

/* =====================================================================
   HYBRIDES 4 : cinq hybrides des tours de towers3.js, chacune avec son tir et sa tête sur mesure
   Symphonie (Prisme + Carillon), Rôdeur (Ronces + Chasseur), Aurore (Prisme + Glace),
   Tocsin (Carillon + Mortier), Mancenillier (Ronces + Venin).
   Chargé après towers3.js. Même socle violet, halo des deux couleurs d'origine, étincelles, couronne niveau 4+.
   ===================================================================== */
Object.assign(CONFIG.hybrids, {
  symphonie: {
    name: 'Symphonie', a: 'arcenciel', b: 'carillon', color: '#ffb0f0', shoot: 'symphonie',
    description: 'Rayon qui traverse les ennemis alignés, puis onde sonore qui ralentit tout autour.',
    stats:  { damage: 300, rate: 1.0, range: 3.8, beamW: 0.4, pulse: 0.5, slow: 0.4, slowTime: 1.4 },
    stats5: { damage: 700, rate: 0.85, range: 4.4, beamW: 0.5, pulse: 0.6, slow: 0.55, slowTime: 2.0, split: 2, stunTime: 0.4 },   // niveau 5 : trois rayons, l'onde étourdit
  },
  rodeur: {
    name: 'Rôdeur', a: 'ronces', b: 'chasseur', color: '#8ab04a', shoot: 'rodeur',
    description: 'Traque le plus costaud : lui retire des PV et fait pousser un buisson épineux sous ses pieds.',
    stats:  { damage: 90, rate: 1.5, range: 4.2, pct: 0.07, zoneR: 0.9, zoneT: 4.0, dps: 90, slow: 0.3 },
    stats5: { damage: 220, rate: 1.3, range: 4.8, pct: 0.12, zoneR: 1.25, zoneT: 5.5, dps: 240, slow: 0.45 },
  },
  aurore: {
    name: 'Aurore', a: 'arcenciel', b: 'ralentissante', color: '#8ae8ff', shoot: 'aurore',
    description: 'Rayon de glace qui traverse les ennemis alignés et ralentit tous ceux qu\'il touche.',
    stats:  { damage: 260, rate: 1.1, range: 4.0, beamW: 0.4, slow: 0.7, slowTime: 2.5 },
    stats5: { damage: 620, rate: 0.95, range: 4.6, beamW: 0.5, slow: 0.88, slowTime: 3.5, split: 2, freezeChance: 0.25 },   // niveau 5 : trois rayons, parfois gelés
  },
  tocsin: {
    name: 'Tocsin', a: 'carillon', b: 'explosive', color: '#ff9a5a', shoot: 'tocsin',
    description: 'Obus sonore : explosion qui ralentit tout ce qu\'elle touche, plus une onde autour de la tour.',
    stats:  { damage: 380, rate: 1.3, range: 3.4, splash: 1.5, slow: 0.5, slowTime: 1.5, pulse: 0.3 },
    stats5: { damage: 900, rate: 1.1, range: 3.9, splash: 2.0, slow: 0.65, slowTime: 2.0, pulse: 0.4, stunTime: 0.5 },
  },
  mancenillier: {
    name: 'Mancenillier', a: 'ronces', b: 'poison', color: '#6adf6a', shoot: 'mancenillier',
    description: 'Buisson vénéneux : épines + poison puissant sur tous ceux qui y passent.',
    stats:  { damage: 90, dps: 160, rate: 1.3, range: 3.8, zoneR: 1.2, zoneT: 5.0, slow: 0.3, pdps: 70, dotTime: 4 },
    stats5: { damage: 220, dps: 380, rate: 1.1, range: 4.3, zoneR: 1.6, zoneT: 6.5, slow: 0.45, pdps: 170, dotTime: 6, spread: 1.6 },
  },
});
const NEW_HYBRIDS4 = ['symphonie', 'rodeur', 'aurore', 'tocsin', 'mancenillier'];
for (const id of NEW_HYBRIDS4) { const h = CONFIG.hybrids[id]; h.stats3 = makeStats3(h.stats); ASC_ORBIT[id] = h.a; ASC_COLORS[id] = h.color; }
{ const a = ACHIEVEMENTS.find((x) => x.id === 'rec19'), n = Object.keys(CONFIG.hybrids).length; if (a) { a.goal = n; a.desc = 'Découvrir les ' + n + ' recettes hybrides'; } }

/* ---------- Tirs ---------- */
// Ennemis touchés par le(s) rayon(s) qui part(ent) de la tour vers la cible : [{ list, k, a }]
function beamLines(t, target, st, cx, cy) {
  const tx = t.x + 0.5, ty = t.y + 0.5, base = Math.atan2(target.y - ty, target.x - tx), cols = ['#ff8ad8', '#8ae8ff', '#ffe58a'];
  return (st.split ? [base, base - 0.32, base + 0.32] : [base]).map((a, k) => {
    const dx = Math.cos(a), dy = Math.sin(a), L = st.range + 0.4, list = [];
    for (const e of S.enemies) {
      if (e.dead) continue;
      const px = e.x - tx, py = e.y - ty, along = px * dx + py * dy, off = Math.abs(px * dy - py * dx);
      if (along > 0 && along <= L && off <= st.beamW + ((e.def && e.def.radius) || 0.3)) list.push(e);
    }
    S.beams.push({ x1: cx, y1: cy, x2: tx + dx * L, y2: ty + dy * L, life: 0.18, max: 0.18, color: cols[k] });
    return { list, k, a };
  });
}
function ringPulse(t, st, scale) {
  const tx = t.x + 0.5, ty = t.y + 0.5, r = st.range * scale;
  S.rings.push({ x: tx, y: ty, r, life: 0.35, max: 0.35, color: '#ffe08a' }); S.rings.push({ x: tx, y: ty, r: r * 0.6, life: 0.25, max: 0.25, color: '#fff4c0' });
  return nearTarget(tx, ty, r);
}
Object.assign(FIRE2H, {
  symphonie(t, target, st, cx, cy) {
    for (const { list, k } of beamLines(t, target, st, cx, cy)) for (const e of list) { hurt(e, st.damage * (k ? 0.6 : 1)); burst(e.x, e.y, '#ffb0f0', 3, 1.4, 0.25); }
    for (const e of ringPulse(t, st, 0.65)) { hurt(e, st.damage * st.pulse); slowEnemy(e, st.slow, st.slowTime); if (st.stunTime && !e.dead) freezeEnemy(e, st.stunTime); }
    SFX.play('rapide');
  },
  rodeur(t, target, st, cx, cy) {
    let prey = target, best = -1;
    for (const e of inRange(t, st)) { const w = e.hp + (e.shield || 0); if (w > best) { best = w; prey = e; } }
    hurt(prey, prey.maxHp * st.pct);
    zoneShot(t, prey, st, cx, cy, 'thorn');
    addText(prey.x, prey.y - 0.5, '◎', '#d8f0a0');
  },
  aurore(t, target, st, cx, cy) {
    for (const { list } of beamLines(t, target, st, cx, cy)) for (const e of list) {
      hurt(e, st.damage); slowEnemy(e, st.slow, st.slowTime); burst(e.x, e.y, '#bff4ff', 3, 1.4, 0.25);
      if (st.freezeChance && !e.dead && Math.random() < st.freezeChance) freezeEnemy(e, 1.2);
    }
    SFX.play('ice');
  },
  tocsin(t, target, st, cx, cy) {
    const hit = nearTarget(target.x, target.y, st.splash);
    for (const e of hit) { hurt(e, st.damage); slowEnemy(e, st.slow, st.slowTime); if (st.stunTime && !e.dead) freezeEnemy(e, st.stunTime); }
    S.rings.push({ x: target.x, y: target.y, r: st.splash, life: 0.3, max: 0.3, color: '#ffb070' });
    S.beams.push({ x1: cx, y1: cy, x2: target.x, y2: target.y, life: 0.1, max: 0.1, color: '#ffd0a0' });
    burst(target.x, target.y, '#ff9a5a', 8, 2, 0.4);
    for (const e of ringPulse(t, st, 0.6)) hurt(e, st.damage * st.pulse);
    SFX.play('boom');
  },
  mancenillier(t, target, st, cx, cy) {
    zoneShot(t, target, st, cx, cy, 'thorn');
    for (const e of nearTarget(target.x, target.y, zoneRadius(st))) { poison(e, st.pdps, st.dotTime); if (st.spread) e.spread = st.spread; }
    burst(target.x, target.y, '#7fe05a', 6, 1.6, 0.4);
  },
});

/* ---------- Têtes ---------- */
const H4 = {
  /* Symphonie : prisme-chef d'orchestre dans une cloche : baguette, notes arc-en-ciel, regard inspiré */
  symphonie(c, p) {
    const { u, time, ph, fk, angle, level } = p, by = -15 * u;
    c.beginPath(); c.moveTo(-14 * u, by + 13 * u); c.quadraticCurveTo(-15 * u, by - 3 * u, -8 * u, by - 10 * u); c.quadraticCurveTo(0, by - 18 * u, 8 * u, by - 10 * u); c.quadraticCurveTo(15 * u, by - 3 * u, 14 * u, by + 13 * u); c.quadraticCurveTo(0, by + 17 * u, -14 * u, by + 13 * u); c.closePath();
    const g = c.createLinearGradient(-14 * u, by - 14 * u, 14 * u, by + 14 * u); g.addColorStop(0, '#fff'); g.addColorStop(0.4, '#ffd86b'); g.addColorStop(0.7, '#ff8ad8'); g.addColorStop(1, '#8ae8ff'); inked(c, g, 2.2 * u);
    c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.ellipse(-7 * u, by - 5 * u, 2.4 * u, 6 * u, -0.3, 0, 6.283); c.fill();
    c.beginPath(); c.moveTo(0, by - 19 * u); c.lineTo(5 * u, by - 12 * u); c.lineTo(-5 * u, by - 12 * u); c.closePath(); inked(c, '#8ae8ff', 1.5 * u);   // pointe de prisme au sommet
    H3_EYES(c, p, 0, by, 5 * u, 3.4 * u);
    c.fillStyle = '#7a1a30'; c.beginPath(); c.ellipse(0, by + 8 * u, 3 * u, (1.8 + fk * 2.4) * u, 0, 0, 6.283); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2 * u; c.stroke();
    c.save(); c.translate(13 * u, by + 4 * u); c.rotate(-0.9 + Math.sin(time * 4 + ph) * 0.35 + fk * 0.6);   // baguette de chef
    c.beginPath(); c.moveTo(0, 0); c.lineTo(17 * u, 0); c.lineWidth = 2.6 * u; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 1.2 * u; c.strokeStyle = '#fff'; c.stroke(); circle(c, 0, 0, 2.6 * u); inked(c, '#ffd86b', 1 * u); c.restore();
    if (!FX.reduced) for (let i = 0; i < 4; i++) { const q = h3Fall(time * 0.7 + ph, i); c.save(); c.globalAlpha = Math.sin(q * Math.PI); c.fillStyle = ['#ff8ad8', '#8ae8ff', '#ffe58a', '#b8ffb0'][i]; c.strokeStyle = INK; c.lineWidth = 1 * u; const nx = (i % 2 ? 1 : -1) * (17 + q * 7) * u, ny = by - 4 * u - q * 24 * u; circle(c, nx, ny, 2.4 * u); c.fill(); c.stroke(); c.beginPath(); c.moveTo(nx + 2.2 * u, ny); c.lineTo(nx + 2.2 * u, ny - 7 * u); c.stroke(); c.restore(); }
  },
  /* Rôdeur : chasseur-buisson, capuchon de feuilles, arc de ronces, yeux perçants */
  rodeur(c, p) {
    const { u, time, ph, fk, angle } = p, by = -13 * u;
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.45, l = (15 + (i % 2) * 5) * u, w = Math.sin(time * 2 + i + ph) * 2.6 * u; c.save(); c.translate(0, by + 6 * u); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a) * l * 0.5 + w, Math.sin(a) * l * 0.5, Math.cos(a) * l + w, Math.sin(a) * l); c.lineWidth = 4.2 * u; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 2.2 * u; c.strokeStyle = i % 2 ? '#4ab04a' : '#6ad04a'; c.stroke(); c.restore(); }
    c.beginPath(); c.ellipse(0, by + 2 * u, 13 * u, 11 * u, 0, 0, 6.283); inked(c, volume(c, 0, by + 2 * u, 13 * u, '#4a8a3a', 0.55), 2.2 * u);
    c.beginPath(); c.arc(0, by - 1 * u, 13.4 * u, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(0, by - 6 * u, -13.4 * u, by - 1 * u); c.closePath(); inked(c, '#3a6a2a', 1.8 * u);   // capuchon
    for (const sd of [-1, 1]) { const ex = sd * 5 * u; c.beginPath(); c.ellipse(ex, by + 2 * u, 3.8 * u, 4.2 * u, 0, 0, 6.283); inked(c, '#fff', 1.2 * u); c.fillStyle = '#e0902a'; circle(c, ex + Math.cos(angle) * 1.4 * u, by + 2 * u + Math.sin(angle) * 1.2 * u, 2.6 * u); c.fill(); c.fillStyle = INK; circle(c, ex + Math.cos(angle) * 1.6 * u, by + 2 * u + Math.sin(angle) * 1.4 * u, 1.3 * u); c.fill(); c.strokeStyle = INK; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(ex - sd * 4 * u, by - 3 * u); c.lineTo(ex + sd * 3 * u, by - 1.4 * u); c.stroke(); }
    c.fillStyle = 'rgba(255,110,140,0.5)'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 9 * u, by + 8 * u, 2.6 * u, 1.7 * u, 0, 0, 6.283); c.fill(); }
    c.save(); c.translate(0, by + 4 * u); c.rotate(angle); const k = -fk * 3 * u;   // arc de ronces
    c.beginPath(); c.arc(8 * u + k, 0, 9 * u, -1.2, 1.2); c.lineWidth = 3.4 * u; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.8 * u; c.strokeStyle = '#6a4a2a'; c.stroke();
    c.beginPath(); c.moveTo(8 * u + k + Math.cos(-1.2) * 9 * u, Math.sin(-1.2) * 9 * u); c.lineTo(k + 4 * u, 0); c.lineTo(8 * u + k + Math.cos(1.2) * 9 * u, Math.sin(1.2) * 9 * u); c.lineWidth = 1 * u; c.strokeStyle = '#f4e6c8'; c.stroke();
    if (fk > 0) { c.fillStyle = 'rgba(200,255,140,' + fk + ')'; circle(c, 19 * u, 0, (3 + 4 * fk) * u); c.fill(); } c.restore();
    c.save(); c.translate(7 * u, by - 12 * u); c.rotate(0.4 + Math.sin(time * 3 + ph) * 0.1); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-3 * u, -10 * u, 6 * u, -15 * u); c.quadraticCurveTo(7 * u, -7 * u, 2 * u, 1 * u); c.closePath(); inked(c, '#ff8a3a', 1.2 * u); c.restore();
  },
  /* Aurore : cristal de glace polaire, ruban d'aurore boréale ondulant, nez rougi, bonnet de neige */
  aurore(c, p) {
    const { u, time, ph, fk, angle } = p, by = -17 * u, w = 12 * u, h = 17 * u;
    if (!FX.reduced) for (let i = 0; i < 3; i++) { c.save(); c.globalAlpha = 0.5; c.beginPath(); for (let k = 0; k <= 12; k++) { const x = -24 * u + k * 4 * u, y = by - 14 * u - i * 5 * u + Math.sin(time * 1.8 + k * 0.7 + i + ph) * 4 * u; c[k ? 'lineTo' : 'moveTo'](x, y); } c.lineWidth = 4 * u; c.strokeStyle = ['#8affc8', '#8ae8ff', '#c8a8ff'][i]; c.lineCap = 'round'; c.stroke(); c.restore(); }
    c.beginPath(); c.moveTo(0, by - h); c.lineTo(w, by + h * 0.5); c.lineTo(0, by + h * 0.8); c.lineTo(-w, by + h * 0.5); c.closePath();
    const g = c.createLinearGradient(-w, by - h, w, by + h); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#8ae8ff'); g.addColorStop(1, '#8a9aff'); inked(c, g, 2.2 * u);
    c.beginPath(); c.moveTo(0, by - h); c.lineTo(0, by + h * 0.8); c.lineWidth = 1.1 * u; c.strokeStyle = 'rgba(255,255,255,0.75)'; c.stroke();
    H3_EYES(c, p, 0, by + 1 * u, 4.4 * u, 3.3 * u);
    circle(c, 0, by + 6 * u, 1.9 * u); c.fillStyle = '#ff8aa0'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2 * u; c.beginPath(); c.arc(0, by + 8.5 * u, 2.4 * u, 0.2, Math.PI - 0.2); c.stroke();
    c.beginPath(); c.moveTo(-8 * u, by - 9 * u); c.quadraticCurveTo(0, by - 22 * u, 8 * u, by - 9 * u); c.closePath(); inked(c, '#ff5a7a', 1.5 * u); circle(c, 0, by - 19.5 * u, 2.6 * u); inked(c, '#fff', 1 * u);   // bonnet à pompon
    c.save(); c.translate(0, by + 1 * u); c.rotate(angle); const k = -fk * 3 * u; roundRect(c, 8 * u + k, -2.4 * u, 11 * u, 4.8 * u, 2 * u); inked(c, '#bff4ff', 1.3 * u); if (fk > 0) { c.fillStyle = 'rgba(180,240,255,' + fk + ')'; circle(c, 22 * u + k, 0, (3 + 4 * fk) * u); c.fill(); } c.restore();
  },
  /* Tocsin : cloche-mortier d'alarme, bonnet de veilleur de nuit, mèche, onde de choc visible, yeux écarquillés */
  tocsin(c, p) {
    const { u, time, ph, fk, angle } = p, by = -14 * u, sw = Math.sin(time * 3.4 + ph) * 0.2 + fk * Math.sin(time * 50) * 0.5;
    c.save(); c.translate(0, by - 14 * u); c.rotate(sw * 0.1); c.translate(0, 14 * u);
    c.beginPath(); c.moveTo(-15 * u, 12 * u); c.quadraticCurveTo(-16 * u, -4 * u, -9 * u, -11 * u); c.quadraticCurveTo(0, -18 * u, 9 * u, -11 * u); c.quadraticCurveTo(16 * u, -4 * u, 15 * u, 12 * u); c.quadraticCurveTo(0, 16 * u, -15 * u, 12 * u); c.closePath();
    inked(c, volume(c, 0, -2 * u, 16 * u, '#c87a3a', 0.55), 2.2 * u);
    for (const y of [-4, 3]) { c.strokeStyle = '#6a4a2a'; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(-14 * u, y * u); c.quadraticCurveTo(0, (y + 4) * u, 14 * u, y * u); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-8 * u, -6 * u, 2.4 * u, 5 * u, -0.3, 0, 6.283); c.fill();
    toonEyes(c, u, 0, -2 * u, 5.4 * u, 3.8 * u, angle, ph, time, 'angry');
    c.fillStyle = '#5a1020'; c.beginPath(); c.ellipse(0, 7 * u, 4 * u, (2.4 + fk * 3) * u, 0, 0, 6.283); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.3 * u; c.stroke();
    c.restore();
    c.beginPath(); c.moveTo(-10 * u, by - 22 * u); c.quadraticCurveTo(0, by - 38 * u, 10 * u, by - 22 * u); c.closePath(); inked(c, '#3a4a8a', 1.5 * u); circle(c, 8 * u, by - 30 * u, 2.4 * u); inked(c, '#ffd86b', 1 * u);   // bonnet de veilleur
    const fx = -9 * u, fy = by - 18 * u; c.strokeStyle = INK; c.lineWidth = 2.2 * u; c.beginPath(); c.moveTo(fx, fy + 2 * u); c.quadraticCurveTo(fx - 4 * u, fy - 4 * u, fx - 7 * u, fy - 5 * u); c.stroke(); c.strokeStyle = '#c9a26a'; c.lineWidth = 1 * u; c.stroke();
    c.fillStyle = '#ffd84a'; star(c, fx - 7 * u, fy - 6 * u, (2.6 + Math.sin(time * 20 + ph) * 0.8) * u); c.fill();
    c.save(); c.translate(0, by + 8 * u); c.rotate(angle); const k = -fk * 4 * u; roundRect(c, 5 * u + k, -4 * u, 15 * u, 8 * u, 2.5 * u); inked(c, '#5a4a44', 1.6 * u); roundRect(c, 17 * u + k, -5.4 * u, 4.4 * u, 10.8 * u, 2 * u); inked(c, '#ffd86b', 1.3 * u);
    if (fk > 0) { c.fillStyle = 'rgba(255,200,120,' + fk + ')'; circle(c, 24 * u + k, 0, (4 + 5 * fk) * u); c.fill(); } c.restore();
    if (!FX.reduced && fk > 0) for (let i = 0; i < 2; i++) { c.strokeStyle = 'rgba(255,230,160,' + fk * (1 - i * 0.4) + ')'; c.lineWidth = 2 * u; c.beginPath(); c.arc(0, by, (22 + i * 6 + (1 - fk) * 8) * u, -2.6, -0.5); c.stroke(); }
  },
  /* Mancenillier : arbre-buisson vénéneux à fruits verts, baies qui brillent, gouttes de venin, sourire en coin */
  mancenillier(c, p) {
    const { u, time, ph, fk, angle } = p, by = -12 * u;
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.4, l = (16 + (i % 2) * 6 + fk * 4) * u, w = Math.sin(time * 2.2 + i + ph) * 3 * u; c.save(); c.translate(0, by + 6 * u); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a) * l * 0.5 + w, Math.sin(a) * l * 0.5, Math.cos(a) * l + w * 1.4, Math.sin(a) * l); c.lineWidth = 4.4 * u; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 2.4 * u; c.strokeStyle = i % 2 ? '#2a8a3a' : '#3aa84a'; c.stroke();
      const ex = Math.cos(a) * l + w * 1.4, ey = Math.sin(a) * l; circle(c, ex, ey, 2.6 * u); inked(c, i % 2 ? '#b8ff6a' : '#d8ff9a', 1 * u); bzGlow(c, ex, ey, 6 * u, '#b8ff6a', 0.5); c.restore(); }
    c.beginPath(); c.ellipse(0, by + 3 * u, 14 * u, 11 * u, 0, 0, 6.283); inked(c, volume(c, 0, by + 3 * u, 14 * u, '#3a8a4a', 0.55), 2.2 * u);
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-5 * u, by - 3 * u, 4 * u, 2 * u, -0.5, 0, 6.283); c.fill();
    toonEyes(c, u, 0, by + 2 * u, 5 * u, 3.6 * u, angle, ph, time, 'angry');
    c.strokeStyle = INK; c.lineWidth = 1.6 * u; c.beginPath(); c.moveTo(-3 * u, by + 9 * u); c.quadraticCurveTo(1 * u, by + 12 * u, 6 * u, by + 8 * u); c.stroke();
    c.fillStyle = '#d8ffb0'; c.beginPath(); c.moveTo(3 * u, by + 9.4 * u); c.lineTo(4.4 * u, by + 12.4 * u); c.lineTo(5.6 * u, by + 8.6 * u); c.closePath(); c.fill();   // petite dent
    for (let i = 0; i < 3; i++) { const q = h3Fall(time * 0.8 + ph, i), x = (-8 + i * 8) * u; c.beginPath(); c.moveTo(x, by + 13 * u); c.quadraticCurveTo(x - 2 * u, by + (18 + q * 9) * u, x, by + (20 + q * 9) * u); c.quadraticCurveTo(x + 2 * u, by + (18 + q * 9) * u, x, by + 13 * u); inked(c, '#8aff5a', 1.1 * u); }
    c.save(); c.translate(0, by - 2 * u); c.rotate(angle); const k = -fk * 3 * u; roundRect(c, 7 * u + k, -2.6 * u, 12 * u, 5.2 * u, 2 * u); inked(c, '#4a3a2a', 1.4 * u); if (fk > 0) { c.fillStyle = 'rgba(160,255,100,' + fk + ')'; circle(c, 22 * u + k, 0, (3 + 4 * fk) * u); c.fill(); } c.restore();
  },
};
for (const id of NEW_HYBRIDS4) {
  const hy = CONFIG.hybrids[id], ca = towerDef(hy.a).color, cb = towerDef(hy.b).color, draw = H4[id];
  TOWER_HEADS[id] = (c, p) => {
    const { u, time, ph, fk } = p, br = Math.sin(time * 2.2 + ph), pulse = 0.5 + Math.sin(time * 3 + ph) * 0.2;
    if (!FX.reduced) {
      const g = c.createRadialGradient(0, -14 * u, 3 * u, 0, -14 * u, 34 * u); g.addColorStop(0, ca + Math.round(pulse * 90).toString(16).padStart(2, '0')); g.addColorStop(0.55, cb + '22'); g.addColorStop(1, cb + '00');
      c.fillStyle = g; circle(c, 0, -14 * u, 34 * u); c.fill();
    }
    c.save();
    c.translate(0, Math.sin(time * 2.6 + ph) * 1.4 * u - fk * 2 * u);
    c.scale(1 + br * 0.012 + 0.07 * fk, 1 - br * 0.012 - 0.09 * fk);
    draw(c, p);
    c.restore();
    if (!FX.reduced) for (let i = 0; i < 4; i++) { const q = (time * 0.6 + i / 4 + ph) % 1; c.globalAlpha = 1 - q; c.fillStyle = i % 2 ? ca : cb; star(c, Math.sin(i * 2.4 + ph) * 18 * u, -8 * u - q * 36 * u, (2.2 + (1 - q) * 1.4) * u); c.fill(); c.globalAlpha = 1; }
    if (p.level >= 4) crown(c, u, -40 * u, 6 * u);
  };
}

// Équilibrage : −25 % de dégâts au niveau max des hybrides (★★★), une fois toutes les recettes chargées
for (const h of Object.values(CONFIG.hybrids)) {
  if (!h.stats5) continue;
  for (const k of ['damage', 'dps', 'crush', 'quake']) if (h.stats5[k]) h.stats5[k] = Math.round(h.stats5[k] * 0.75 * 10) / 10;
}
