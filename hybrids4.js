'use strict';

/* =====================================================================
   HYBRIDES 4 : cinq hybrides des tours de towers3.js, chacune avec son tir
   Symphonie (Prisme + Carillon), Rôdeur (Ronces + Chasseur), Aurore (Prisme + Glace),
   Tocsin (Carillon + Mortier), Mancenillier (Ronces + Venin).
   Chargé après towers3.js. Têtes dessinées dans tetes2.js.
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
    S.beams.push({ x1: cx, y1: cy, x2: tx + dx * L, y2: ty + dy * L, life: 0.18, max: 0.18, color: cols[k], k: 'arc' });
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
    SFX.play('prisme', cx, cy);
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
    SFX.play('prisme', cx, cy);
  },
  tocsin(t, target, st, cx, cy) {
    const hit = nearTarget(target.x, target.y, st.splash);
    for (const e of hit) { hurt(e, st.damage); slowEnemy(e, st.slow, st.slowTime); if (st.stunTime && !e.dead) freezeEnemy(e, st.stunTime); }
    S.rings.push({ x: target.x, y: target.y, r: st.splash, life: 0.3, max: 0.3, color: '#ffb070' });
    S.beams.push({ x1: cx, y1: cy, x2: target.x, y2: target.y, life: 0.1, max: 0.1, color: '#ffd0a0' });
    fxExplosion(target.x, target.y, st.splash, '#ff9a3a');
    for (const e of ringPulse(t, st, 0.6)) hurt(e, st.damage * st.pulse);
    SFX.play('cloche', cx, cy);
  },
  mancenillier(t, target, st, cx, cy) {
    zoneShot(t, target, st, cx, cy, 'thorn');
    for (const e of nearTarget(target.x, target.y, zoneRadius(st))) { poison(e, st.pdps, st.dotTime); if (st.spread) e.spread = st.spread; }
    burst(target.x, target.y, '#7fe05a', 6, 1.6, 0.4);
  },
});

// Équilibrage : −25 % de dégâts au niveau max des hybrides (★★★), une fois toutes les recettes chargées
for (const h of Object.values(CONFIG.hybrids)) {
  if (!h.stats5) continue;
  for (const k of ['damage', 'dps', 'crush', 'quake']) if (h.stats5[k]) h.stats5[k] = Math.round(h.stats5[k] * 0.75 * 10) / 10;
}
