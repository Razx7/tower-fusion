'use strict';

/* =====================================================================
   11 NOUVELLES TOURS : Lance-flammes, Totem (soutien), Séisme, Laser, Éventail,
   Gravité, Mine d'or (économie), Filet, Grêle, Geyser et Goudron (zones).
   Chaque tour a 5 niveaux ; le tir est géré par FIRE2 (appelé depuis fire()),
   le soutien / l'économie par towerSupport(), les zones au sol par S.zones.
   ===================================================================== */
Object.assign(CONFIG.towers, {
  flamme: {
    name: 'Lance-flammes', cost: 75, color: '#ff7a1a', unlock: 40,
    description: 'Cône de feu à courte portée : brûle tout ce qui est devant.',
    levels: [
      { damage: 4,  dps: 8,   rate: 0.25, range: 1.7, cone: 0.45 },
      { damage: 9,  dps: 18,  rate: 0.25, range: 1.9, cone: 0.5 },
      { damage: 20, dps: 40,  rate: 0.25, range: 2.1, cone: 0.55 },
      { damage: 60, dps: 120, rate: 0.25, range: 2.4, cone: 0.62 },
      { damage: 100, dps: 200, rate: 0.25, range: 2.8, cone: 3.2 },   // niveau 5 : nova, brûle dans toutes les directions
    ],
  },
  totem: {
    name: 'Totem', cost: 90, color: '#b9873e', unlock: 60,
    description: 'Ne tire pas : les tours proches tirent plus vite.',
    levels: [
      { aura: 0.15, rate: 1, range: 1.6 },
      { aura: 0.22, rate: 1, range: 1.8 },
      { aura: 0.30, rate: 1, range: 2.0 },
      { aura: 0.40, rate: 1, range: 2.3 },
      { aura: 0.55, rate: 1, range: 2.8 },
    ],
  },
  seisme: {
    name: 'Séisme', cost: 85, color: '#a7855a', unlock: 50,
    description: 'Frappe le sol : blesse et ralentit tous les ennemis autour.',
    levels: [
      { damage: 30,  rate: 1.8, range: 1.5, slow: 0.3, slowTime: 1.2 },
      { damage: 55,  rate: 1.6, range: 1.7, slow: 0.4, slowTime: 1.5 },
      { damage: 125, rate: 1.4, range: 1.9, slow: 0.5, slowTime: 1.8 },
      { damage: 170, rate: 1.2, range: 2.2, slow: 0.6, slowTime: 2.0 },
      { damage: 260, rate: 1.0, range: 2.6, slow: 0.7, slowTime: 2.4, stun: 0.6 },
    ],
  },
  laser: {
    name: 'Laser', cost: 110, color: '#35e0ff', unlock: 70,
    description: 'Rayon continu : plus il reste sur la même cible, plus il brûle.',
    levels: [
      { damage: 4,  rate: 0.12, range: 2.8, ramp: 0.06, rampMax: 20 },
      { damage: 10, rate: 0.12, range: 3.1, ramp: 0.07, rampMax: 24 },
      { damage: 22, rate: 0.12, range: 3.4, ramp: 0.08, rampMax: 28 },
      { damage: 55, rate: 0.12, range: 3.8, ramp: 0.09, rampMax: 32 },
      { damage: 240, rate: 0.12, range: 4.4, ramp: 0.12, rampMax: 40 },
    ],
  },
  eventail: {
    name: 'Éventail', cost: 95, color: '#c9a8ff', unlock: 60,
    description: 'Lance des shurikens sur plusieurs ennemis à la fois.',
    levels: [
      { damage: 12,  rate: 0.8,  range: 2.6, hits: 2 },
      { damage: 28,  rate: 0.72, range: 2.8, hits: 3 },
      { damage: 62,  rate: 0.64, range: 3.0, hits: 3 },
      { damage: 140, rate: 0.56, range: 3.3, hits: 4 },
      { damage: 330, rate: 0.5,  range: 3.6, hits: 6 },
    ],
  },
  gravite: {
    name: 'Gravité', cost: 100, color: '#8a5aff', unlock: 80,
    description: 'Aspire les ennemis en arrière sur le chemin.',
    levels: [
      { damage: 10,  rate: 2.0, range: 2.4, pull: 0.35 },
      { damage: 24,  rate: 1.9, range: 2.6, pull: 0.5 },
      { damage: 55,  rate: 1.8, range: 2.9, pull: 0.7 },
      { damage: 120, rate: 1.6, range: 3.2, pull: 0.95 },
      { damage: 380, rate: 1.4, range: 3.6, pull: 1.4 },
    ],
  },
  mine: {
    name: 'Mine d\'or', cost: 120, color: '#ffcb3d', unlock: 90,
    description: 'Ne tire pas : produit de l\'or toutes les 12 secondes, uniquement pendant une vague.',
    levels: [
      { income: 3,  every: 12, rate: 1, range: 1.2 },
      { income: 5,  every: 12, rate: 1, range: 1.2 },
      { income: 10, every: 12, rate: 1, range: 1.2 },
      { income: 20, every: 12, rate: 1, range: 1.2 },
      { income: 60, every: 12, rate: 1, range: 1.2 },
    ],
  },
  filet: {
    name: 'Filet', cost: 70, color: '#8fc66a', unlock: 40,
    description: 'Immobilise un ennemi sous un filet.',
    levels: [
      { damage: 22,  rate: 2.2, range: 2.8, freeze: 0.6 },
      { damage: 70,  rate: 2.0, range: 3.0, freeze: 0.8 },
      { damage: 190, rate: 1.8, range: 3.2, freeze: 1.0 },
      { damage: 420, rate: 1.6, range: 3.4, freeze: 1.3 },
      { damage: 400, rate: 1.4, range: 3.6, freeze: 1.6, netR: 1.3 },   // niveau 5 : le filet couvre une zone
    ],
  },
  grele: {
    name: 'Grêle', cost: 105, color: '#9fd8ff', unlock: 70,
    description: 'Fait pleuvoir la grêle sur plusieurs ennemis au hasard.',
    levels: [
      { damage: 11,  rate: 1.1, range: 3.0, hits: 3 },
      { damage: 20,  rate: 1.0, range: 3.2, hits: 4 },
      { damage: 44,  rate: 0.9, range: 3.4, hits: 5 },
      { damage: 95,  rate: 0.8, range: 3.7, hits: 7 },
      { damage: 220, rate: 0.7, range: 4.0, hits: 10, slow: 0.4, slowTime: 1.5 },
    ],
  },
  geyser: {
    name: 'Geyser', cost: 95, color: '#ff5a2a', unlock: 60,
    description: 'Fait jaillir de la lave : une flaque brûlante au sol.',
    levels: [
      { damage: 14,  dps: 16,  rate: 1.8, range: 3.0, zoneR: 0.7,  zoneT: 3.0 },
      { damage: 32,  dps: 36,  rate: 1.6, range: 3.2, zoneR: 0.8,  zoneT: 3.5 },
      { damage: 70,  dps: 80,  rate: 1.4, range: 3.5, zoneR: 0.9,  zoneT: 4.0 },
      { damage: 150, dps: 170, rate: 1.2, range: 3.8, zoneR: 1.05, zoneT: 4.5 },
      { damage: 340, dps: 400, rate: 1.0, range: 4.2, zoneR: 1.3,  zoneT: 5.0 },
    ],
  },
  goudron: {
    name: 'Goudron', cost: 65, color: '#4a4660', unlock: 30,
    description: 'Étale une mare de goudron qui ralentit beaucoup.',
    levels: [
      { damage: 6,   dps: 4,   rate: 2.0, range: 3.0, zoneR: 0.8,  zoneT: 4.0, slow: 0.4 },
      { damage: 14,  dps: 10,  rate: 1.9, range: 3.2, zoneR: 0.9,  zoneT: 4.5, slow: 0.5 },
      { damage: 30,  dps: 24,  rate: 1.8, range: 3.4, zoneR: 1.05, zoneT: 5.0, slow: 0.6 },
      { damage: 50,  dps: 35,  rate: 1.6, range: 3.7, zoneR: 1.2,  zoneT: 5.5, slow: 0.72 },
      { damage: 150, dps: 130, rate: 1.4, range: 4.0, zoneR: 1.5,  zoneT: 6.5, slow: 0.85 },
    ],
  },
});

/* ---------- Tirs ---------- */
const angDiff = (a, b) => Math.abs(((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
function inRange(t, st) { const cx = t.x + 0.5, cy = t.y + 0.5, r2 = st.range * st.range; return S.enemies.filter((e) => !e.dead && dist2(cx, cy, e.x, e.y) <= r2); }
function slowEnemy(e, amt, secs) { if (e.slowUntil <= S.time || amt >= e.slowAmt) { e.slowAmt = amt; e.slowUntil = S.time + secs; } }

const FIRE2 = {
  flamme(t, target, st, cx, cy) {
    const base = Math.atan2(target.y - (t.y + 0.5), target.x - (t.x + 0.5));
    for (const e of inRange(t, st)) {
      if (angDiff(Math.atan2(e.y - (t.y + 0.5), e.x - (t.x + 0.5)), base) > st.cone) continue;
      hurt(e, st.damage); poison(e, st.dps, 2.2);
    }
    const n = FX.reduced ? 3 : 7;
    for (let i = 0; i < n; i++) {
      const a = base + (Math.random() - 0.5) * Math.min(1.2, st.cone * 2), v = 2.4 + Math.random() * 2.6 * (st.range / 2);
      S.particles.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.4, max: 0.4, color: i % 2 ? '#ffb02e' : '#ff5a1a', size: 0.2, k: 'feu' });
    }
    if (st.cone > 3) S.rings.push({ x: t.x + 0.5, y: t.y + 0.5, r: st.range, life: 0.25, max: 0.25, color: '#ff8a2a' });
    SFX.play('flamme', cx, cy);
  },
  seisme(t, target, st) {
    const cx = t.x + 0.5, cy = t.y + 0.5;
    for (const e of inRange(t, st)) { hurt(e, st.damage); slowEnemy(e, st.slow, st.slowTime); if (st.stun) freezeEnemy(e, st.stun); }
    S.rings.push({ x: cx, y: cy, r: st.range, life: 0.4, max: 0.4, color: '#c9a070' });
    S.rings.push({ x: cx, y: cy, r: st.range * 0.6, life: 0.3, max: 0.3, color: '#ffffff' });
    fxPoussiere(cx, cy, st.range * 0.7); S.shake = Math.max(S.shake, 0.06 + t.level * 0.03); SFX.play('seisme', cx, cy);
  },
  laser(t, target, st, cx, cy) {
    if (t.lzTarget !== target) { t.lzTarget = target; t.lzN = 0; }
    t.lzN = Math.min(st.rampMax, (t.lzN || 0) + 1);
    hurt(target, st.damage * (1 + st.ramp * t.lzN), { pierce: true });
    S.beams.push({ x1: cx, y1: cy, x2: target.x, y2: target.y, life: 0.1, max: 0.1, color: t.lzN > st.rampMax * 0.7 ? '#ff8aff' : '#7ff3ff', k: 'laser' });
    if (t.lzN % 5 === 1) { burst(target.x, target.y, '#7ff3ff', 3, 1.4, 0.2); SFX.play('laser', cx, cy); }
  },
  eventail(t, target, st, cx, cy) {
    const list = inRange(t, st).sort((a, b) => b.prog - a.prog).slice(0, st.hits);
    for (const e of list) {
      hurt(e, st.damage);
      S.beams.push({ x1: cx, y1: cy, x2: e.x, y2: e.y, life: 0.2, max: 0.2, color: '#e0d0ff', k: 'shuriken' });
      burst(e.x, e.y, '#c9a8ff', 4, 1.6, 0.25);
    }
    SFX.play('eventail', cx, cy);
  },
  gravite(t, target, st) {
    const cx = t.x + 0.5, cy = t.y + 0.5;
    for (const e of inRange(t, st)) {
      hurt(e, st.damage);
      if (e.dead) continue;
      if (S.time >= (e.pullImmune || 0)) {   // l'ennemi résiste un moment : sinon les tirs rapides le clouent sur place
        e.dist = Math.max(0, e.dist - Math.min(st.pull, 0.7) * (e.def.boss ? 0.4 : 1)); placeEnemy(e);
        e.pullImmune = S.time + 1.5;
      }
      burst(e.x, e.y, '#b58cff', 3, 1.2, 0.3);
    }
    S.rings.push({ x: cx, y: cy, r: st.range, life: 0.45, max: 0.45, color: '#8a5aff' });
    S.rings.push({ x: cx, y: cy, r: st.range * 0.5, life: 0.3, max: 0.3, color: '#d0b0ff' });
    SFX.play('gravite', cx, cy);
  },
  filet(t, target, st, cx, cy) {
    const list = st.netR ? S.enemies.filter((e) => !e.dead && dist2(target.x, target.y, e.x, e.y) <= st.netR * st.netR) : [target];
    for (const e of list) { hurt(e, st.damage); freezeEnemy(e, st.freeze); burst(e.x, e.y, '#d8f0b0', 4, 1.4, 0.3); }
    S.beams.push({ x1: cx, y1: cy, x2: target.x, y2: target.y, life: 0.26, max: 0.26, color: '#cfe8a0', k: 'filet' });
    S.rings.push({ x: target.x, y: target.y, r: st.netR || 0.5, life: 0.35, max: 0.35, color: '#b8e07a' });
    SFX.play('filet', cx, cy);
  },
  grele(t, target, st) {
    const pool = inRange(t, st);
    for (let i = 0; i < st.hits && pool.length; i++) {
      const e = pool[Math.floor(Math.random() * pool.length)];
      hurt(e, st.damage);
      if (st.slow) slowEnemy(e, st.slow, st.slowTime);
      S.beams.push({ x1: e.x + 0.15, y1: e.y - 1.4, x2: e.x, y2: e.y, life: 0.2, max: 0.2, color: '#e8f8ff', k: 'grele' });
      burst(e.x, e.y, '#d8f4ff', 3, 1.4, 0.25);
    }
    SFX.play('grele', target.x, target.y);
  },
  geyser(t, target, st, cx, cy) { zoneShot(t, target, st, cx, cy, 'lava'); },
  goudron(t, target, st, cx, cy) { zoneShot(t, target, st, cx, cy, 'tar'); },
};
// Rayon d'une tache au sol (goudron, lave, ronces, poix…) : au plus la largeur du chemin (diamètre ≈ 1 case)
const ZONE_MAX = 0.5;
const zoneRadius = (st) => Math.min(st.zoneR, ZONE_MAX);
function zoneShot(t, target, st, cx, cy, kind) {
  const zr = zoneRadius(st), r2 = zr * zr;
  for (const e of S.enemies) if (!e.dead && dist2(target.x, target.y, e.x, e.y) <= r2) hurt(e, st.damage);
  S.zones.push({ x: target.x, y: target.y, r: zr, life: st.zoneT, max: st.zoneT, dps: st.dps, slow: st.slow || 0, kind });
  if (S.zones.length > 60) S.zones.shift();
  S.beams.push({ x1: cx, y1: cy, x2: target.x, y2: target.y, life: 0.24, max: 0.24, color: kind === 'lava' ? '#ff9a3a' : kind === 'thorn' ? '#6ad04a' : '#8a84b0', k: 'jet' });
  burst(target.x, target.y, kind === 'lava' ? '#ff6a2a' : '#4a4660', 8, 2, 0.4);
  SFX.play(kind === 'lava' ? 'lave' : kind === 'thorn' ? 'ronces' : 'goudron', target.x, target.y);
}

// Soutien et économie : appelé à la place du tir
function towerSupport(t, st, dt) {
  if (st.income) {
    if (S.mode !== 'wave') return;                 // la mine ne produit (et ne charge) rien hors vague
    t.inc = (t.inc || 0) + dt;
    if (t.inc >= st.every) {
      t.inc -= st.every; t.flash = 0.1;
      if (!S.demo) {
        const g = Math.round(st.income * (1 + mod('loot')) * (1 + mod('mine.income')));
        S.gold += g; S.score += 0;
        addText(t.x + 0.5, t.y, '+' + g, '#ffcb3d'); burst(t.x + 0.5, t.y + 0.4, '#ffd24a', 6, 1.6, 0.4); SFX.play('coin', t.x, t.y);
      }
    }
  }
}
// Bonus de cadence des totems, recalculé à chaque image
function updateAuras() {
  for (const o of S.towers) o.aura = 0;
  for (const s of S.towers) {
    if (!s.st.aura) continue;
    const cx = s.x + 0.5, cy = s.y + 0.5, r2 = s.st.range * s.st.range;
    for (const o of S.towers) if (o !== s && dist2(cx, cy, o.x + 0.5, o.y + 0.5) <= r2) o.aura = Math.max(o.aura, s.st.aura);
  }
}
// Zones au sol (lave, goudron)
function updateZones(dt) {
  for (const z of S.zones) {
    z.life -= dt;
    const r2 = z.r * z.r;
    for (const e of S.enemies) {
      if (e.dead || dist2(z.x, z.y, e.x, e.y) > r2) continue;
      if (z.dps) hurt(e, z.dps * dt, { dot: true });
      if (z.slow && !e.dead) slowEnemy(e, z.slow, 0.3);
    }
  }
  S.zones = S.zones.filter((z) => z.life > 0);
}
// Les têtes de ces tours sont dans tetes.js, leurs socles dans socles.js.
