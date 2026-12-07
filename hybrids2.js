'use strict';

/* =====================================================================
   15 NOUVELLES TOURS HYBRIDES (recettes avec les tours de towers2.js)
   Toutes les hybrides (anciennes et nouvelles) existent maintenant en
   3 étoiles (stats3, générées), 4 étoiles (stats) et 5 étoiles (stats5) :
   deux tours différentes de même niveau 3, 4 ou 5 donnent une hybride de ce niveau.
   ===================================================================== */
Object.assign(CONFIG.hybrids, {
  napalm: {
    name: 'Napalm', a: 'flamme', b: 'poison', color: '#ff9a2a', shoot: 'napalm',
    description: 'Cône de feu empoisonné qui laisse des flaques enflammées.',
    stats:  { damage: 60,  dps: 110, rate: 0.25, range: 2.6, cone: 0.6, zoneR: 0.8, zoneT: 3.5 },
    stats5: { damage: 140, dps: 260, rate: 0.25, range: 3.0, cone: 3.2, zoneR: 1.1, zoneT: 4.5 },
  },
  poix: {
    name: 'Poix ardente', a: 'flamme', b: 'goudron', color: '#d9541a', shoot: 'poix',
    description: 'Flaque de poix en feu : brûle et ralentit fortement.',
    stats:  { damage: 70,  dps: 95,  rate: 1.3, range: 3.6, zoneR: 1.2, zoneT: 4.5, slow: 0.6 },
    stats5: { damage: 110, dps: 150, rate: 1.1, range: 4.0, zoneR: 1.5, zoneT: 5.5, slow: 0.8 },
  },
  commandant: {
    name: 'Commandant', a: 'totem', b: 'rapide', color: '#d8a24a', shoot: 'command',
    description: 'Mitraille une cible et fait tirer plus vite les tours proches.',
    stats:  { damage: 100, rate: 0.16, range: 3.4, aura: 0.3 },
    stats5: { damage: 260, rate: 0.12, range: 3.9, aura: 0.5 },
  },
  prime: {
    name: 'Chasseur de primes', a: 'mine', b: 'sniper', color: '#e8c030', shoot: 'bounty',
    description: 'Tir de précision critique : chaque tir rapporte de l\'or.',
    stats:  { damage: 560, rate: 1.4, range: 6.0, crit: 0.25, bounty: 5 },
    stats5: { damage: 1500, rate: 1.2, range: 7.2, crit: 0.4, bounty: 14, pierceLine: 0.5 },
  },
  cataclysme: {
    name: 'Cataclysme', a: 'seisme', b: 'explosive', color: '#d0703a', shoot: 'cataclysm',
    description: 'Secousse suivie d\'explosions sur tous les ennemis proches.',
    stats:  { damage: 160, rate: 1.1, range: 2.4, slow: 0.5, slowTime: 2.0, quake: 0.8 },
    stats5: { damage: 190, rate: 0.9, range: 3.0, slow: 0.7, slowTime: 2.6, quake: 0.9, stun: 0.8 },
  },
  singularite: {
    name: 'Singularité', a: 'seisme', b: 'gravite', color: '#7a4ad0', shoot: 'singularity',
    description: 'Aspire les ennemis en arrière puis les écrase.',
    stats:  { damage: 90,  rate: 1.5, range: 3.2, pull: 1.0, crush: 1.2 },
    stats5: { damage: 300, rate: 1.2, range: 3.8, pull: 1.8, crush: 1.7 },
  },
  arcplasma: {
    name: 'Arc plasma', a: 'laser', b: 'foudre', color: '#6ad8ff', shoot: 'arcplasma',
    description: 'Éclair en chaîne qui monte en puissance sur la même cible.',
    stats:  { damage: 80, rate: 0.22, range: 3.6, chain: 4, chainRange: 1.7, ramp: 0.08, rampMax: 30 },
    stats5: { damage: 200, rate: 0.18, range: 4.2, chain: 8, chainRange: 2.0, ramp: 0.12, rampMax: 40 },
  },
  cryolaser: {
    name: 'Cryo-laser', a: 'laser', b: 'ralentissante', color: '#8af0ff', shoot: 'cryolaser',
    description: 'Rayon glacé : ralentit de plus en plus puis fige la cible.',
    stats:  { damage: 80, rate: 0.12, range: 3.6, ramp: 0.07, rampMax: 24, slow: 0.5, slowTime: 0.6 },
    stats5: { damage: 260, rate: 0.12, range: 4.2, ramp: 0.1, rampMax: 30, slow: 0.85, slowTime: 0.8, freezeMax: 1.0 },
  },
  serpent: {
    name: 'Serpent', a: 'eventail', b: 'poison', color: '#8fe05a', shoot: 'serpent',
    description: 'Fléchettes empoisonnées sur plusieurs ennemis.',
    stats:  { damage: 75,  dps: 85,  rate: 0.6, range: 3.3, hits: 4, dotTime: 4 },
    stats5: { damage: 185, dps: 215, rate: 0.5, range: 3.8, hits: 7, dotTime: 6, spread: 1.6 },
  },
  zero: {
    name: 'Zéro absolu', a: 'gravite', b: 'ralentissante', color: '#a8e8ff', shoot: 'zero',
    description: 'Aspire, ralentit et gèle brièvement tous les ennemis de la zone.',
    stats:  { damage: 100, rate: 1.4, range: 3.2, pull: 0.15, freeze: 0.25, slow: 0.45, slowTime: 1.5 },     // équilibré : les ennemis avancent encore (~1/3 de leur vitesse)
    stats5: { damage: 270, rate: 1.1, range: 3.8, pull: 0.2, freeze: 0.3, slow: 0.45, slowTime: 1.5 },
  },
  veuve: {
    name: 'Veuve noire', a: 'filet', b: 'poison', color: '#9a5ad0', shoot: 'veuve',
    description: 'Filet empoisonné : immobilise et ronge la cible.',
    stats:  { damage: 90,  dps: 90,  rate: 1.4, range: 3.4, freeze: 1.2, dotTime: 5, netR: 0.9 },
    stats5: { damage: 210, dps: 220, rate: 1.2, range: 3.9, freeze: 1.8, dotTime: 6, netR: 1.4, spread: 1.6 },
  },
  cumulo: {
    name: 'Cumulonimbus', a: 'grele', b: 'foudre', color: '#9fb8ff', shoot: 'cumulo',
    description: 'Foudre qui tombe sur plusieurs ennemis et rebondit.',
    stats:  { damage: 100, rate: 0.8, range: 3.6, hits: 5 },
    stats5: { damage: 260, rate: 0.65, range: 4.2, hits: 9 },
  },
  blizzard: {
    name: 'Blizzard', a: 'grele', b: 'ralentissante', color: '#bfeaff', shoot: 'blizzard',
    description: 'Grêle glacée : dégâts, ralentissement et gel au hasard.',
    stats:  { damage: 88,  rate: 0.8, range: 3.6, hits: 6, slow: 0.6, slowTime: 2.0, freezeChance: 0.15 },
    stats5: { damage: 215, rate: 0.65, range: 4.1, hits: 10, slow: 0.85, slowTime: 2.5, freezeChance: 0.3 },
  },
  volcan: {
    name: 'Volcan', a: 'geyser', b: 'explosive', color: '#ff4a1a', shoot: 'volcano',
    description: 'Éruption : explosion puis flaque de lave brûlante.',
    stats:  { damage: 220, dps: 130, rate: 1.4, range: 3.8, zoneR: 1.2, zoneT: 4.0, splash: 1.3 },
    stats5: { damage: 520, dps: 320, rate: 1.1, range: 4.4, zoneR: 1.6, zoneT: 5.5, splash: 1.8, aftershock: 0.6 },
  },
  courtcircuit: {
    name: 'Court-circuit', a: 'goudron', b: 'foudre', color: '#7a8ad8', shoot: 'shortcircuit',
    description: 'Mare de goudron électrifiée qui lance des éclairs.',
    stats:  { damage: 70, dps: 45, rate: 1.0, range: 3.6, zoneR: 1.1, zoneT: 5.0, slow: 0.7, chain: 4, chainRange: 1.6 },
    stats5: { damage: 170, dps: 120, rate: 0.85, range: 4.1, zoneR: 1.5, zoneT: 6.5, slow: 0.85, chain: 8, chainRange: 2.0 },
  },
});

// Niveau 3 : dérivé du niveau 4, en plus faible (toutes les hybrides)
function makeStats3(s) {
  const o = Object.assign({}, s);
  for (const k of ['damage', 'dps', 'bounty', 'crush', 'quake']) if (s[k]) o[k] = Math.round(s[k] * 0.42 * 10) / 10;
  o.range = +(s.range * 0.88).toFixed(2); o.rate = +(s.rate * 1.2).toFixed(2);
  if (s.chain) o.chain = Math.max(2, s.chain - 2);
  if (s.hits) o.hits = Math.max(2, Math.round(s.hits * 0.6));
  for (const k of ['splash', 'zoneR', 'pull', 'freeze', 'aura', 'netR', 'cone']) if (s[k]) o[k] = +(s[k] * 0.82).toFixed(2);
  if (s.crit) o.crit = s.crit * 0.7;
  if (s.width) o.width = s.width * 0.85;
  return o;
}
for (const id of Object.keys(CONFIG.hybrids)) CONFIG.hybrids[id].stats3 = makeStats3(CONFIG.hybrids[id].stats);
const NEW_HYBRIDS = ['napalm', 'poix', 'commandant', 'prime', 'cataclysme', 'singularite', 'arcplasma', 'cryolaser', 'serpent', 'zero', 'veuve', 'cumulo', 'blizzard', 'volcan', 'courtcircuit'];
const OLD_HYBRIDS = ['tempete', 'peste', 'rail', 'tesla'];
for (const id of NEW_HYBRIDS) { const h = CONFIG.hybrids[id]; ASC_ORBIT[id] = h.a; ASC_COLORS[id] = h.color; }

/* ---------- Tirs ---------- */
function hurtAll(list, dmg, o) { for (const e of list) hurt(e, dmg, o); }
function nearTarget(x, y, r) { const r2 = r * r; return S.enemies.filter((e) => !e.dead && dist2(x, y, e.x, e.y) <= r2); }
const FIRE2H = {
  napalm(t, target, st, cx, cy) {
    FIRE2.flamme(t, target, st, cx, cy);
    if ((t.shots = (t.shots || 0) + 1) % 3 === 0) zoneShot(t, target, st, cx, cy, 'lava');
  },
  poix(t, target, st, cx, cy) { zoneShot(t, target, st, cx, cy, 'lava'); },
  command(t, target, st, cx, cy) {
    hurt(target, st.damage);
    S.beams.push({ x1: cx, y1: cy, x2: target.x, y2: target.y, life: 0.08, max: 0.08, color: '#ffe0a0' });
    burst(target.x, target.y, '#ffd890', 2, 1.4, 0.2);
    if ((t.shots = (t.shots || 0) + 1) % 4 === 0) SFX.play('rapide');
  },
  bounty(t, target, st, cx, cy) {
    fireSniper(t, target, st, cx, cy);
    if (!S.demo) { const g = Math.round(st.bounty * (1 + mod('loot'))); S.gold += g; addText(target.x, target.y - 0.5, '+' + g, '#ffcb3d'); }
  },
  cataclysm(t, target, st) {
    FIRE2.seisme(t, target, st);
    const list = inRange(t, st);
    S.delayed.push({ t: 0.4, fn: () => { for (const e of list) if (!e.dead) { hurt(e, st.damage * st.quake); burst(e.x, e.y, '#ff9a3a', 8, 2.4, 0.4); S.rings.push({ x: e.x, y: e.y, r: 0.6, life: 0.3, max: 0.3, color: '#ffb36a' }); } SFX.play('boom'); } });
  },
  singularity(t, target, st) {
    FIRE2.gravite(t, target, st);
    const list = inRange(t, st);
    S.delayed.push({ t: 0.35, fn: () => { for (const e of list) if (!e.dead) { hurt(e, st.damage * st.crush); burst(e.x, e.y, '#9a6aff', 6, 2, 0.4); } S.rings.push({ x: t.x + 0.5, y: t.y + 0.5, r: st.range * 0.5, life: 0.3, max: 0.3, color: '#ffffff' }); } });
  },
  arcplasma(t, target, st, cx, cy) {
    if (t.lzTarget !== target) { t.lzTarget = target; t.lzN = 0; }
    t.lzN = Math.min(st.rampMax, (t.lzN || 0) + 1);
    fireLightning(t, target, Object.assign({}, st, { damage: st.damage * (1 + st.ramp * t.lzN) }), cx, cy, undefined, '#7fe0ff');
  },
  cryolaser(t, target, st, cx, cy) {
    if (t.lzTarget !== target) { t.lzTarget = target; t.lzN = 0; }
    t.lzN = Math.min(st.rampMax, (t.lzN || 0) + 1);
    hurt(target, st.damage * (1 + st.ramp * t.lzN), { pierce: true });
    slowEnemy(target, Math.min(0.92, st.slow * (0.5 + t.lzN / st.rampMax)), st.slowTime);
    if (st.freezeMax && t.lzN >= st.rampMax && t.lzN % 10 === 0) freezeEnemy(target, st.freezeMax);
    S.beams.push({ x1: cx, y1: cy, x2: target.x, y2: target.y, life: 0.1, max: 0.1, color: '#aef4ff' });
    if (t.lzN % 6 === 1) { burst(target.x, target.y, '#bff7ff', 3, 1.4, 0.25); SFX.play('ice'); }
  },
  serpent(t, target, st, cx, cy) {
    for (const e of inRange(t, st).sort((a, b) => b.prog - a.prog).slice(0, st.hits)) {
      hurt(e, st.damage); poison(e, st.dps, st.dotTime); if (st.spread) e.spread = st.spread;
      S.beams.push({ x1: cx, y1: cy, x2: e.x, y2: e.y, life: 0.14, max: 0.14, color: '#a8f06a' }); burst(e.x, e.y, '#8be85e', 4, 1.6, 0.3);
    }
    SFX.play('poison');
  },
  zero(t, target, st) {
    FIRE2.gravite(t, target, st);
    for (const e of inRange(t, st)) { freezeEnemy(e, st.freeze); slowEnemy(e, st.slow, st.slowTime); burst(e.x, e.y, '#d8f8ff', 4, 1.4, 0.3); }
  },
  veuve(t, target, st, cx, cy) {
    for (const e of nearTarget(target.x, target.y, st.netR)) { hurt(e, st.damage); freezeEnemy(e, st.freeze); poison(e, st.dps, st.dotTime); if (st.spread) e.spread = st.spread; burst(e.x, e.y, '#c8a0ff', 4, 1.4, 0.3); }
    S.beams.push({ x1: cx, y1: cy, x2: target.x, y2: target.y, life: 0.18, max: 0.18, color: '#d8c0ff' });
    S.rings.push({ x: target.x, y: target.y, r: st.netR, life: 0.4, max: 0.4, color: '#b890f0' });
    SFX.play('ice');
  },
  cumulo(t, target, st) {
    const pool = inRange(t, st);
    for (let i = 0; i < st.hits && pool.length; i++) {
      const e = pool[Math.floor(Math.random() * pool.length)];
      hurt(e, st.damage);
      const nx = pool.find((o) => o !== e && !o.dead && dist2(e.x, e.y, o.x, o.y) < 1.7);
      S.bolts.push({ pts: nx ? [e.x + 0.2, e.y - 1.6, e.x, e.y, nx.x, nx.y] : [e.x + 0.2, e.y - 1.6, e.x, e.y], life: 0.22, max: 0.22, color: '#d0e0ff', w: 3 });
      if (nx) hurt(nx, st.damage * 0.6);
      burst(e.x, e.y, '#d0e0ff', 4, 1.6, 0.25);
    }
    SFX.play('zap');
  },
  blizzard(t, target, st) {
    const pool = inRange(t, st);
    for (let i = 0; i < st.hits && pool.length; i++) {
      const e = pool[Math.floor(Math.random() * pool.length)];
      hurt(e, st.damage); slowEnemy(e, st.slow, st.slowTime);
      if (Math.random() < st.freezeChance) freezeEnemy(e, 1);
      S.beams.push({ x1: e.x - 0.2, y1: e.y - 1.5, x2: e.x, y2: e.y, life: 0.22, max: 0.22, color: '#f0fbff' }); burst(e.x, e.y, '#d8f4ff', 3, 1.4, 0.25);
    }
    SFX.play('ice');
  },
  volcano(t, target, st, cx, cy) {
    zoneShot(t, target, st, cx, cy, 'lava');
    const px = target.x, py = target.y;
    hurtAll(nearTarget(px, py, st.splash), st.damage);
    S.rings.push({ x: px, y: py, r: st.splash, life: 0.4, max: 0.4, color: '#ffb36a' }); S.shake = Math.max(S.shake, 0.12);
    if (st.aftershock) S.delayed.push({ t: 0.6, fn: () => { hurtAll(nearTarget(px, py, st.splash), st.damage * st.aftershock); burst(px, py, '#ff8a2a', 12, 3, 0.5); S.rings.push({ x: px, y: py, r: st.splash, life: 0.35, max: 0.35, color: '#ff9a3a' }); SFX.play('boom'); } });
  },
  shortcircuit(t, target, st, cx, cy) {
    zoneShot(t, target, st, cx, cy, 'tar');
    fireLightning(t, target, Object.assign({}, st, { damage: st.damage * 0.8 }), cx, cy, undefined, '#9fb0ff');
  },
};

/* ---------- Dessin : une hybride fusionne les têtes de ses deux tours ---------- */
function gunHead(c, p) {   // petit canon rotatif (Gatling) pour les composites
  const { u, angle, time, fk } = p;
  c.save(); c.translate(0, -10 * u); c.rotate(angle);
  for (let i = -1; i <= 1; i++) { roundRect(c, 4 * u, (i * 3.4 - 1.4) * u, 15 * u, 2.8 * u, 1.2 * u); inked(c, i ? '#8a98b4' : '#aab8d4', 1.1 * u); }
  circle(c, 0, 0, 7 * u); inked(c, volume(c, 0, 0, 7 * u, '#4a8fe0'), 1.8 * u);
  if (fk > 0) { c.fillStyle = '#fff2a0'; circle(c, 21 * u, 0, 3.2 * u); c.fill(); }
  c.restore();
}
function hybridHead(a, b) {
  return (c, p) => {
    const ca = towerDef(a).color, cb = towerDef(b).color, headA = TOWER_HEADS[a] || gunHead, headB = TOWER_HEADS[b] || gunHead;
    const pulse = 0.5 + Math.sin(p.time * 3 + p.ph) * 0.2;
    if (!FX.reduced) { const g = c.createRadialGradient(0, -12 * p.u, 2 * p.u, 0, -12 * p.u, 30 * p.u); g.addColorStop(0, 'rgba(255,255,255,' + pulse * 0.5 + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; circle(c, 0, -12 * p.u, 30 * p.u); c.fill(); }
    c.save(); c.translate(10 * p.u, -4 * p.u); headB(c, Object.assign({}, p, { u: p.u * 0.62, level: Math.min(p.level, 3), col: cb, ph: p.ph + 1 })); c.restore();
    c.save(); c.translate(-6 * p.u, 2 * p.u); headA(c, Object.assign({}, p, { u: p.u * 0.8, level: Math.min(p.level, 3), col: ca })); c.restore();
    for (let i = 0; i < 3; i++) { const q = (p.time * 0.7 + i / 3 + p.ph) % 1; c.fillStyle = i % 2 ? ca : cb; c.globalAlpha = 1 - q; star(c, Math.sin(i * 2.4 + p.ph) * 14 * p.u, -26 * p.u - q * 14 * p.u, 2.6 * p.u); c.fill(); c.globalAlpha = 1; }
    if (p.level >= 4) crown(c, p.u, -40 * p.u, 6 * p.u);
  };
}
for (const id of NEW_HYBRIDS) TOWER_HEADS[id] = hybridHead(CONFIG.hybrids[id].a, CONFIG.hybrids[id].b);

// Animation commune : respiration, flottement, écrasement à chaque tir (nouvelles tours et nouvelles hybrides)
for (const id of ['flamme', 'totem', 'seisme', 'laser', 'eventail', 'gravite', 'mine', 'filet', 'grele', 'geyser', 'goudron'].concat(NEW_HYBRIDS)) {
  const head = TOWER_HEADS[id];
  const floaty = ['laser', 'eventail', 'gravite', 'grele'].includes(id) || NEW_HYBRIDS.includes(id);
  TOWER_HEADS[id] = (c, p) => {
    const k = p.fk, br = Math.sin(p.time * 2.2 + p.ph);
    c.save();
    c.translate(0, (floaty ? Math.sin(p.time * 2.6 + p.ph) * 1.4 * p.u : 0) - k * 1.5 * p.u);
    c.scale(1 + br * 0.012 + 0.07 * k, 1 - br * 0.012 - 0.09 * k);
    head(c, p);
    c.restore();
  };
}
