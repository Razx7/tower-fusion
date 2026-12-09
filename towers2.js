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
      S.particles.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.4, max: 0.4, color: i % 2 ? '#ffd24a' : '#ff6a1a', size: 0.09 });
    }
    if (st.cone > 3) S.rings.push({ x: t.x + 0.5, y: t.y + 0.5, r: st.range, life: 0.25, max: 0.25, color: '#ff8a2a' });
    SFX.play('poison');
  },
  seisme(t, target, st) {
    const cx = t.x + 0.5, cy = t.y + 0.5;
    for (const e of inRange(t, st)) { hurt(e, st.damage); slowEnemy(e, st.slow, st.slowTime); if (st.stun) freezeEnemy(e, st.stun); }
    S.rings.push({ x: cx, y: cy, r: st.range, life: 0.4, max: 0.4, color: '#c9a070' });
    S.rings.push({ x: cx, y: cy, r: st.range * 0.6, life: 0.3, max: 0.3, color: '#ffffff' });
    burst(cx, cy, '#a7855a', 12, 2.6, 0.5); S.shake = Math.max(S.shake, 0.06 + t.level * 0.03); SFX.play('boom');
  },
  laser(t, target, st, cx, cy) {
    if (t.lzTarget !== target) { t.lzTarget = target; t.lzN = 0; }
    t.lzN = Math.min(st.rampMax, (t.lzN || 0) + 1);
    hurt(target, st.damage * (1 + st.ramp * t.lzN), { pierce: true });
    S.beams.push({ x1: cx, y1: cy, x2: target.x, y2: target.y, life: 0.1, max: 0.1, color: t.lzN > st.rampMax * 0.7 ? '#ff8aff' : '#7ff3ff' });
    if (t.lzN % 5 === 1) { burst(target.x, target.y, '#7ff3ff', 3, 1.4, 0.2); SFX.play('rapide'); }
  },
  eventail(t, target, st, cx, cy) {
    const list = inRange(t, st).sort((a, b) => b.prog - a.prog).slice(0, st.hits);
    for (const e of list) {
      hurt(e, st.damage);
      S.beams.push({ x1: cx, y1: cy, x2: e.x, y2: e.y, life: 0.14, max: 0.14, color: '#e0d0ff' });
      burst(e.x, e.y, '#c9a8ff', 4, 1.6, 0.25);
    }
    SFX.play('rapide');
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
    SFX.play('spell');
  },
  filet(t, target, st, cx, cy) {
    const list = st.netR ? S.enemies.filter((e) => !e.dead && dist2(target.x, target.y, e.x, e.y) <= st.netR * st.netR) : [target];
    for (const e of list) { hurt(e, st.damage); freezeEnemy(e, st.freeze); burst(e.x, e.y, '#d8f0b0', 4, 1.4, 0.3); }
    S.beams.push({ x1: cx, y1: cy, x2: target.x, y2: target.y, life: 0.18, max: 0.18, color: '#cfe8a0' });
    S.rings.push({ x: target.x, y: target.y, r: st.netR || 0.5, life: 0.35, max: 0.35, color: '#b8e07a' });
    SFX.play('ice');
  },
  grele(t, target, st) {
    const pool = inRange(t, st);
    for (let i = 0; i < st.hits && pool.length; i++) {
      const e = pool[Math.floor(Math.random() * pool.length)];
      hurt(e, st.damage);
      if (st.slow) slowEnemy(e, st.slow, st.slowTime);
      S.beams.push({ x1: e.x + 0.15, y1: e.y - 1.4, x2: e.x, y2: e.y, life: 0.2, max: 0.2, color: '#e8f8ff' });
      burst(e.x, e.y, '#d8f4ff', 3, 1.4, 0.25);
    }
    SFX.play('ice');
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
  S.beams.push({ x1: cx, y1: cy, x2: target.x, y2: target.y, life: 0.14, max: 0.14, color: kind === 'lava' ? '#ff9a3a' : '#8a84b0' });
  burst(target.x, target.y, kind === 'lava' ? '#ff6a2a' : '#4a4660', 8, 2, 0.4);
  SFX.play(kind === 'lava' ? 'boom' : 'poison');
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
        addText(t.x + 0.5, t.y, '+' + g, '#ffcb3d'); burst(t.x + 0.5, t.y + 0.4, '#ffd24a', 6, 1.6, 0.4); SFX.play('coin');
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
function drawZones(c, time) {
  for (const z of S.zones) {
    const a = Math.min(1, z.life / 0.6), x = z.x * TILE, y = z.y * TILE, r = z.r * TILE;
    c.save(); c.globalAlpha = a * 0.9;
    const g = c.createRadialGradient(x, y, r * 0.1, x, y, r);
    if (z.kind === 'lava') { g.addColorStop(0, '#fff2a0'); g.addColorStop(0.45, '#ff8a2a'); g.addColorStop(1, 'rgba(160,30,10,0.2)'); }
    else { g.addColorStop(0, '#2a2640'); g.addColorStop(0.7, '#4a4660'); g.addColorStop(1, 'rgba(40,36,60,0.15)'); }
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r, r * 0.75, 0, 0, 6.283); c.fill();
    if (!FX.reduced) for (let i = 0; i < 4; i++) {
      const p = (time * 0.8 + i * 0.27 + z.x) % 1, bx = x + Math.sin(i * 5.3 + z.y) * r * 0.5, by = y + Math.cos(i * 3.1) * r * 0.3;
      c.globalAlpha = a * (1 - p);
      if (z.kind === 'lava') { c.fillStyle = '#ffd24a'; circle(c, bx, by - p * r * 0.6, 2.2 + p * 2); c.fill(); }
      else { c.strokeStyle = '#8a84b0'; c.lineWidth = 1.5; circle(c, bx, by - p * r * 0.3, 2 + p * 4); c.stroke(); }
    }
    c.restore();
  }
}

/* ---------- Dessin des têtes ---------- */
// Corps rond et yeux : base commune des nouveaux personnages-tours
function t2Body(c, p, oy, r, col, mood) {
  const { u, level, time, ph, angle } = p;
  circle(c, 0, oy, r); inked(c, volume(c, 0, oy, r, col, 0.55), 2.2 * u);
  c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-r * 0.4, oy - r * 0.5, r * 0.3, r * 0.16, -0.7, 0, 6.283); c.fill();
  if (level >= 4) crown(c, u, oy - r * 0.8, 6 * u);
  toonEyes(c, u, 0, oy + 0.5 * u, r * 0.4, r * 0.27, angle, ph, time);
  c.strokeStyle = INK; c.lineWidth = 1.5 * u; c.beginPath(); c.arc(0, oy + r * 0.5, r * 0.2, 0.3, Math.PI - 0.3); c.stroke();
}
Object.assign(TOWER_HEADS, {
  flamme(c, p) {
    const { u, level, time, fk, ph, col, angle } = p, oy = -14 * u, r = 11 * u;
    for (const sd of [-1, 1]) { roundRect(c, sd * 9 * u - 3 * u, oy - 6 * u, 6 * u, 15 * u, 3 * u); inked(c, '#c0392b', 1.5 * u); }
    t2Body(c, p, oy, r, col);
    c.save(); c.translate(0, oy + 3 * u); c.rotate(angle);
    roundRect(c, 5 * u, -3 * u, (11 + level) * u, 6 * u, 2 * u); inked(c, '#5a5a66', 1.6 * u);
    const L = (fk > 0 ? 9 + level * 4 : 4 + Math.sin(time * 14 + ph)) * u, x0 = (16 + level) * u;
    const g = c.createLinearGradient(x0, 0, x0 + L, 0); g.addColorStop(0, '#fff2a0'); g.addColorStop(0.5, '#ff8a2a'); g.addColorStop(1, 'rgba(255,60,20,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x0, -3.5 * u); c.quadraticCurveTo(x0 + L * 0.7, -5 * u * (fk > 0 ? 2 : 0.6), x0 + L, 0); c.quadraticCurveTo(x0 + L * 0.7, 5 * u * (fk > 0 ? 2 : 0.6), x0, 3.5 * u); c.closePath(); c.fill();
    c.restore();
    if (level >= 4) orbitSparkles(c, u, time, 22 * u, oy);
  },
  totem(c, p) {
    const { u, level, time, fk, ph, col, trim } = p, blocks = 2 + (level >= 3 ? 1 : 0) + (level >= 5 ? 1 : 0);
    const pulse = (time * 0.6 + ph) % 1;
    c.save(); c.strokeStyle = 'rgba(255,220,120,' + (0.6 * (1 - pulse)) + ')'; c.lineWidth = 2 * u; c.beginPath(); c.ellipse(0, 4 * u, (10 + pulse * 26) * u, (10 + pulse * 26) * u * 0.38, 0, 0, 6.283); c.stroke(); c.restore();
    for (let i = 0; i < blocks; i++) {
      const y = -4 * u - i * 12 * u, w = (13 - i * 0.8) * u;
      roundRect(c, -w, y - 12 * u, w * 2, 12 * u, 3 * u); inked(c, i % 2 ? shade(col, 0.15) : shade(col, -0.1), 1.8 * u);
      c.fillStyle = i % 2 ? '#e0334a' : '#3fa7ff'; c.fillRect(-w + 2 * u, y - 7 * u, w * 2 - 4 * u, 2 * u);
    }
    const ty = -4 * u - (blocks - 1) * 12 * u - 6 * u;
    toonEyes(c, u, 0, ty, 4.6 * u, 3 * u, p.angle, ph, time);
    c.fillStyle = INK; c.beginPath(); c.ellipse(0, ty + 6 * u, 3.4 * u, 2.2 * u + fk * 2 * u, 0, 0, 6.283); c.fill();
    const top = ty - 12 * u;
    for (let i = -1; i <= 1; i++) { c.save(); c.translate(i * 6 * u, top + 4 * u); c.rotate(i * 0.35); c.beginPath(); c.ellipse(0, -5 * u, 2.6 * u, 7.5 * u, 0, 0, 6.283); inked(c, ['#e0334a', '#ffd24a', '#3fa7ff'][i + 1], 1.3 * u); c.restore(); }
    if (level >= 4) orbitSparkles(c, u, time, 22 * u, ty);
  },
  seisme(c, p) {
    const { u, level, time, fk, ph, col } = p, oy = -11 * u, r = 12.5 * u;
    c.strokeStyle = INK; c.lineWidth = 1.5 * u; c.beginPath(); c.moveTo(-14 * u, 3 * u); c.lineTo(-8 * u, 8 * u); c.lineTo(-10 * u, 12 * u); c.moveTo(13 * u, 4 * u); c.lineTo(8 * u, 9 * u); c.stroke();
    for (const sd of [-1, 1]) { circle(c, sd * 15 * u, oy + 8 * u + (fk > 0 ? 4 * u : 0), 6 * u); inked(c, volume(c, sd * 15 * u, oy + 8 * u, 6 * u, shade(col, -0.1)), 1.8 * u); }
    t2Body(c, p, oy, r, col);
    // marteau
    c.save(); c.translate(11 * u, oy - 6 * u); c.rotate(fk > 0 ? 0.9 : -0.7 + Math.sin(time * 2 + ph) * 0.05);
    roundRect(c, -1.8 * u, -16 * u, 3.6 * u, 18 * u, 1.5 * u); inked(c, '#7a4a20', 1.4 * u);
    roundRect(c, -7 * u, -24 * u, 14 * u, 9 * u, 2 * u); inked(c, '#8a8a96', 1.6 * u); c.restore();
    if (level >= 4) orbitSparkles(c, u, time, 22 * u, oy);
  },
  laser(c, p) {
    const { u, level, time, fk, ph, col, angle } = p, oy = -16 * u, r = 12 * u;
    roundRect(c, -5 * u, oy, 10 * u, 18 * u, 3 * u); inked(c, '#5a6a8a', 1.6 * u);
    for (let i = 0; i < Math.min(level, 4); i++) { c.save(); c.translate(0, oy + 2 * u); c.scale(1, 0.34); c.rotate(time * (1 + i * 0.4)); c.strokeStyle = i % 2 ? '#7ff3ff' : '#fff'; c.lineWidth = 1.8 * u; circle(c, 0, 0, (14 + i * 3) * u); c.stroke(); c.restore(); }
    circle(c, 0, oy - 2 * u, r); inked(c, volume(c, 0, oy - 2 * u, r, '#6a7a9a', 0.5), 2.2 * u);
    const lx = Math.cos(angle) * 3.5 * u, ly = oy - 2 * u + Math.sin(angle) * 3 * u;
    if (!FX.reduced) { const gg = c.createRadialGradient(lx, ly, 1, lx, ly, 14 * u); gg.addColorStop(0, 'rgba(127,243,255,' + (fk > 0 ? 0.9 : 0.4) + ')'); gg.addColorStop(1, 'rgba(127,243,255,0)'); c.fillStyle = gg; circle(c, lx, ly, 14 * u); c.fill(); }
    circle(c, lx, ly, 6.5 * u); inked(c, '#e8ffff', 1.6 * u); c.fillStyle = col; circle(c, lx + Math.cos(angle) * 1.5 * u, ly + Math.sin(angle) * 1.5 * u, 3.4 * u); c.fill();
    c.fillStyle = '#fff'; circle(c, lx - 1.5 * u, ly - 1.8 * u, 1.3 * u); c.fill();
    if (level >= 4) crown(c, u, oy - r, 6 * u);
  },
  eventail(c, p) {
    const { u, level, time, fk, ph, col } = p, oy = -13 * u, r = 11 * u;
    t2Body(c, p, oy, r, col);
    c.fillStyle = '#2a2040'; c.fillRect(-r * 0.95, oy - r * 0.55, r * 1.9, 3 * u); c.fillStyle = '#ffd24a'; c.fillRect(-2 * u, oy - r * 0.55, 4 * u, 3 * u);
    const n = 2 + Math.min(level, 4);
    for (let i = 0; i < n; i++) {
      const a = time * (fk > 0 ? 6 : 2) + i * (6.283 / n), x = Math.cos(a) * 20 * u, y = oy + Math.sin(a) * 8 * u + 2 * u;
      c.save(); c.translate(x, y); c.rotate(time * 5 + i); c.beginPath();
      for (let k = 0; k < 4; k++) { const q = k * 1.571; c.lineTo(Math.cos(q) * 5.5 * u, Math.sin(q) * 5.5 * u); c.lineTo(Math.cos(q + 0.785) * 1.8 * u, Math.sin(q + 0.785) * 1.8 * u); }
      c.closePath(); inked(c, '#dfe6f7', 1.2 * u); c.restore();
    }
  },
  gravite(c, p) {
    const { u, level, time, fk, ph, col } = p, oy = -14 * u, r = 11 * u;
    const gg = c.createRadialGradient(0, oy, r * 0.4, 0, oy, r * 2.6); gg.addColorStop(0, 'rgba(138,90,255,' + (fk > 0 ? 0.7 : 0.4) + ')'); gg.addColorStop(1, 'rgba(138,90,255,0)'); c.fillStyle = gg; circle(c, 0, oy, r * 2.6); c.fill();
    for (let i = 0; i < 2 + (level >= 3 ? 1 : 0); i++) { c.save(); c.translate(0, oy); c.rotate(time * (0.8 + i * 0.5) + i); c.scale(1, 0.32); c.strokeStyle = i % 2 ? '#d0b0ff' : '#8a5aff'; c.lineWidth = 2.2 * u; circle(c, 0, 0, (16 + i * 4) * u); c.stroke(); c.restore(); }
    t2Body(c, p, oy, r, '#3a2a70');
    for (let i = 0; i < 4; i++) { const a = -time * 2 + i * 1.57, d = (24 - ((time * 8 + i * 6) % 14)) * u; c.fillStyle = '#d0b0ff'; circle(c, Math.cos(a) * d, oy + Math.sin(a) * d * 0.4, 1.4 * u); c.fill(); }
  },
  mine(c, p) {
    const { u, level, time, fk, ph, col } = p, oy = -12 * u, r = 11.5 * u;
    for (let i = 0; i < 2 + Math.min(level, 3); i++) { c.beginPath(); c.ellipse(-16 * u + (i % 2) * 2 * u, 5 * u - i * 3.6 * u, 6 * u, 2.4 * u, 0, 0, 6.283); inked(c, '#ffcb3d', 1.3 * u); }
    t2Body(c, p, oy, r, col);
    c.beginPath(); c.arc(0, oy - r * 0.3, r * 0.95, Math.PI, 0); c.lineTo(r * 1.2, oy - r * 0.25); c.lineTo(-r * 1.2, oy - r * 0.25); c.closePath(); inked(c, '#e8a020', 1.8 * u);
    c.fillStyle = '#fff6b0'; circle(c, 0, oy - r * 0.75, 3 * u); c.fill();
    if (fk > 0) for (let i = 0; i < 4; i++) { c.fillStyle = '#ffe27a'; circle(c, (i - 1.5) * 7 * u, oy - r - fk * 10 * u - (i % 2) * 4 * u, 2.6 * u); c.fill(); }
    if (level >= 4) orbitSparkles(c, u, time, 22 * u, oy);
  },
  filet(c, p) {
    const { u, level, time, fk, ph, col, angle } = p, oy = -13 * u, r = 11 * u;
    t2Body(c, p, oy, r, col);
    c.save(); c.translate(0, oy + 3 * u); c.rotate(angle);
    c.beginPath(); c.moveTo(6 * u, -4 * u); c.lineTo(20 * u, -9 * u); c.lineTo(20 * u, 9 * u); c.lineTo(6 * u, 4 * u); c.closePath(); inked(c, '#6a7a4a', 1.6 * u);
    c.strokeStyle = 'rgba(255,255,230,0.9)'; c.lineWidth = 1 * u; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(20 * u, (i - 1) * 6 * u); c.lineTo(20 * u + (fk > 0 ? 8 : 2) * u, (i - 1) * 9 * u); c.stroke(); }
    c.restore();
    if (level >= 4) orbitSparkles(c, u, time, 22 * u, oy);
  },
  grele(c, p) {
    const { u, level, time, fk, ph, col } = p, oy = -22 * u;
    for (let i = 0; i < 3 + level; i++) { const q = (time * 1.4 + i * 0.37 + ph) % 1; c.fillStyle = 'rgba(232,248,255,' + (1 - q) + ')'; circle(c, (i % 3 - 1) * 8 * u + Math.sin(i * 3) * 3 * u, oy + 8 * u + q * 26 * u, 2 * u); c.fill(); }
    for (const [x, y, rr] of [[-9, 2, 8], [9, 2, 8], [0, -3, 10.5], [-3, 5, 8]]) { circle(c, x * u, oy + y * u, rr * u); }
    c.fillStyle = '#c8d8ee'; c.fill();
    for (const [x, y, rr] of [[-9, 2, 8], [9, 2, 8], [0, -3, 10.5]]) { c.beginPath(); c.arc(x * u, oy + y * u, rr * u, 0, 6.283); c.lineWidth = 2 * u; c.strokeStyle = INK; c.stroke(); }
    c.fillStyle = '#e8f2ff'; for (const [x, y, rr] of [[-9, 2, 7], [9, 2, 7], [0, -3, 9.5], [-3, 5, 7]]) { circle(c, x * u, oy + y * u, rr * u); c.fill(); }
    toonEyes(c, u, 0, oy + 1 * u, 4.4 * u, 2.9 * u, p.angle, ph, time);
    c.strokeStyle = INK; c.lineWidth = 1.5 * u; c.beginPath(); c.arc(0, oy + 5 * u, 2.4 * u, 0.3, Math.PI - 0.3); c.stroke();
    if (fk > 0) { c.strokeStyle = '#fff'; c.lineWidth = 1.6 * u; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 8 * u, oy + 10 * u); c.lineTo(i * 8 * u - 2 * u, oy + 22 * u); c.stroke(); } }
    if (level >= 4) crown(c, u, oy - 10 * u, 6 * u);
  },
  geyser(c, p) {
    const { u, level, time, fk, ph, col } = p;
    c.beginPath(); c.moveTo(-16 * u, 4 * u); c.lineTo(-7 * u, -16 * u); c.lineTo(7 * u, -16 * u); c.lineTo(16 * u, 4 * u); c.closePath(); inked(c, hgConeFill(c, u), 2 * u);
    c.beginPath(); c.ellipse(0, -16 * u, 8 * u, 3 * u, 0, 0, 6.283); inked(c, '#ff8a2a', 1.6 * u);
    const jet = (fk > 0 ? 18 : 6 + Math.sin(time * 5 + ph) * 2) * u;
    const g = c.createLinearGradient(0, -16 * u, 0, -16 * u - jet); g.addColorStop(0, '#fff2a0'); g.addColorStop(0.5, '#ff7a1a'); g.addColorStop(1, 'rgba(255,60,20,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(-5 * u, -16 * u); c.quadraticCurveTo(0, -16 * u - jet * 1.2, 5 * u, -16 * u); c.fill();
    toonEyes(c, u, 0, -7 * u, 4.4 * u, 3 * u, p.angle, ph, time);
    c.strokeStyle = INK; c.lineWidth = 1.5 * u; c.beginPath(); c.arc(0, -2 * u, 2.4 * u, 0.3, Math.PI - 0.3); c.stroke();
    if (level >= 4) crown(c, u, -16 * u - jet * 0.4, 6 * u);
  },
  goudron(c, p) {
    const { u, level, time, fk, ph, col } = p, oy = -9 * u;
    c.beginPath(); c.ellipse(0, 2 * u, 20 * u, 7 * u, 0, 0, 6.283); inked(c, '#2e2a44', 1.8 * u);
    const sq = fk > 0 ? 1.15 : 1 + Math.sin(time * 3 + ph) * 0.05;
    c.save(); c.translate(0, 2 * u); c.scale(1 / sq, sq); c.translate(0, -2 * u);
    c.beginPath(); c.moveTo(-13 * u, 2 * u); c.quadraticCurveTo(-12 * u, oy - 8 * u, 0, oy - 9 * u); c.quadraticCurveTo(12 * u, oy - 8 * u, 13 * u, 2 * u); c.closePath(); inked(c, volume(c, 0, oy, 14 * u, '#4a4660', 0.35), 2.2 * u);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-5 * u, oy - 4 * u, 3 * u, 1.6 * u, -0.6, 0, 6.283); c.fill();
    toonEyes(c, u, 0, oy + 1 * u, 4.6 * u, 3 * u, p.angle, ph, time);
    c.restore();
    for (let i = 0; i < 2 + level; i++) { const q = (time * 0.7 + i * 0.4 + ph) % 1; c.strokeStyle = 'rgba(160,150,200,' + (1 - q) + ')'; c.lineWidth = 1.4 * u; circle(c, (i % 3 - 1) * 9 * u, 1 * u - q * 8 * u, (1.5 + q * 2.5) * u); c.stroke(); }
    if (level >= 4) crown(c, u, oy - 9 * u, 6 * u);
  },
});
function hgConeFill(c, u) { const g = c.createLinearGradient(0, -16 * u, 0, 4 * u); g.addColorStop(0, '#7a4a3a'); g.addColorStop(1, '#3a2a2a'); return g; }
Object.assign(ASC_COLORS, { flamme: '#ff7a1a', totem: '#ffd24a', seisme: '#c9a070', laser: '#35e0ff', eventail: '#c9a8ff', gravite: '#8a5aff', mine: '#ffcb3d', filet: '#8fc66a', grele: '#9fd8ff', geyser: '#ff5a2a', goudron: '#8a84b0' });
