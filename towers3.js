'use strict';

/* =====================================================================
   4 NOUVELLES TOURS : Prisme (rayon qui traverse), Carillon (onde sonore autour de lui),
   Ronces (buisson qui pique et ralentit), Chasseur (vise toujours le plus costaud).
   Têtes : tetes.js ; socles : socles.js ; zones au sol : effets.js.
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
      S.beams.push({ x1: cx, y1: cy, x2: tx + dx * L, y2: ty + dy * L, life: 0.18, max: 0.18, color: cols[k], k: 'arc' });
    });
    SFX.play('prisme', cx, cy);
  },
  carillon(t, target, st) {
    const tx = t.x + 0.5, ty = t.y + 0.5;
    for (const e of inRange(t, st)) {
      hurt(e, st.damage); slowEnemy(e, st.slow, st.slowTime);
      if (st.stunTime && !e.dead) freezeEnemy(e, st.stunTime);
    }
    S.rings.push({ x: tx, y: ty, r: st.range, life: 0.35, max: 0.35, color: '#ffe08a' });
    S.rings.push({ x: tx, y: ty, r: st.range * 0.6, life: 0.25, max: 0.25, color: '#fff4c0' });
    SFX.play('cloche', tx, ty);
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
    SFX.play('chasseur', cx, cy);
  },
});
