'use strict';

/* =====================================================================
   HÉROS : 14 personnages jouables (un seul par partie, choisi avant de jouer).
   Chacun a une attaque, une capacité active (touche H), un passif, un dessin
   et 5 niveaux d'expérience (les niveaux sont dérivés des valeurs de base).
   ===================================================================== */
const HERO_SCALE = {
  range: [1, 1.08, 1.16, 1.25, 1.4], damage: [1, 1.6, 2.5, 3.9, 5.9], rate: [1, 0.93, 0.86, 0.79, 0.71],
  abDamage: [1, 1.7, 2.7, 4.2, 6.4], abRadius: [1, 1.1, 1.2, 1.35, 1.5], abCd: [1, 0.94, 0.88, 0.8, 0.7], abEff: [1, 1.2, 1.5, 1.8, 2.3],
};
// base : valeurs du niveau 1. atk : kind single|splash|chain, st burn|slow|chill|poison. ab : kind zone|storm, st freeze|slow|burn|poison, extra heal|gold|buff
CONFIG.heroes = [
  { id: 'knight', name: 'Chevalier', color: '#ffd24a', cost: 0, blurb: 'Le gardien du royaume. Solide et équilibré.',
    atk: { kind: 'single', color: '#fff2c0' }, ab: { name: 'Onde de choc', desc: 'Frappe tous les ennemis autour de lui.', kind: 'zone', st: 'freeze', color: '#ffd24a' },
    passive: { desc: 'Aucun passif : le plus simple à prendre en main.', mods: {} },
    look: { body: '#6a7388', trim: '#e0334a', hat: 'knight', weapon: 'sword' } },
  { id: 'archer', name: 'Archère', color: '#7be07b', cost: 40, world: 'prairie', blurb: 'Pluie de flèches sur toute la carte.',
    base: { range: 3.0, damage: 12, rate: 0.55, abDamage: 90, abRadius: 3, abCd: 14, abEff: 2 },
    atk: { kind: 'single', color: '#d8ffc0' }, ab: { name: 'Pluie de flèches', desc: 'Tire sur plusieurs ennemis, où qu\'ils soient.', kind: 'storm', color: '#7be07b' },
    passive: { desc: 'Les tours ont +8 % de portée.', mods: { range: 0.08 } },
    look: { body: '#3f8f4a', trim: '#8a5a1a', hat: 'hood', weapon: 'bow' } },
  { id: 'mage', name: 'Mage', color: '#b07bff', cost: 60, world: 'desert', blurb: 'Boules d\'énergie qui éclatent.',
    base: { range: 2.4, damage: 14, rate: 0.85, abDamage: 150, abRadius: 2.4, abCd: 15, abEff: 1.5 },
    atk: { kind: 'splash', color: '#e0c8ff' }, ab: { name: 'Nova arcanique', desc: 'Explosion magique qui fige les ennemis.', kind: 'zone', st: 'freeze', color: '#b07bff' },
    passive: { desc: 'Capacité du héros : −12 % de recharge.', mods: { heroCd: 0.12 } },
    look: { body: '#5a3fa0', trim: '#ffd24a', hat: 'wizard', weapon: 'staff' } },
  { id: 'engineer', name: 'Ingénieur', color: '#ffb347', cost: 60, world: 'glacier', blurb: 'Surcharge toutes tes tours.',
    base: { range: 2.0, damage: 14, rate: 0.7, abDamage: 70, abRadius: 2, abCd: 18, abEff: 2 },
    atk: { kind: 'single', color: '#ffe0a0' }, ab: { name: 'Surcharge', desc: 'Les tours tirent bien plus vite pendant quelques secondes.', kind: 'zone', extra: 'buff', color: '#ffb347' },
    passive: { desc: 'Les tours tirent 6 % plus vite.', mods: { rate: 0.06 } },
    look: { body: '#c9741a', trim: '#8fd0ff', hat: 'cap', weapon: 'wrench' } },
  { id: 'pyro', name: 'Pyromane', color: '#ff6a2a', cost: 90, world: 'volcan', blurb: 'Le feu qui ronge tout.',
    base: { range: 2.1, damage: 12, rate: 0.6, abDamage: 130, abRadius: 2.2, abCd: 14, abEff: 1 },
    atk: { kind: 'single', st: 'burn', color: '#ffb060' }, ab: { name: 'Brasier', desc: 'Embrase tous les ennemis proches.', kind: 'zone', st: 'burn', color: '#ff6a2a' },
    passive: { desc: 'Les tours font +6 % de dégâts.', mods: { dmg: 0.06 } },
    look: { body: '#b8321a', trim: '#ffd24a', hat: 'flame', weapon: 'torch' } },
  { id: 'hydro', name: 'Marin', color: '#3aa0ff', cost: 100, world: 'plage', blurb: 'Les vagues freinent les ennemis.',
    base: { range: 2.2, damage: 12, rate: 0.7, abDamage: 100, abRadius: 2.4, abCd: 13, abEff: 1.4 },
    atk: { kind: 'single', st: 'slow', color: '#9fd8ff' }, ab: { name: 'Raz-de-marée', desc: 'Vague géante : dégâts et gros ralentissement.', kind: 'zone', st: 'slow', color: '#3aa0ff' },
    passive: { desc: 'Le héros gagne 25 % d\'expérience en plus.', mods: { heroXp: 0.25 } },
    look: { body: '#1f5fa8', trim: '#ffffff', hat: 'cap2', weapon: 'trident' } },
  { id: 'cryo', name: 'Glacière', color: '#8fe8ff', cost: 110, blurb: 'Gèle tout ce qui bouge.',
    base: { range: 2.2, damage: 11, rate: 0.75, abDamage: 90, abRadius: 2.3, abCd: 15, abEff: 1.6 },
    atk: { kind: 'single', st: 'chill', color: '#d8f8ff' }, ab: { name: 'Blizzard', desc: 'Gèle les ennemis autour d\'elle.', kind: 'zone', st: 'freeze', color: '#8fe8ff' },
    passive: { desc: 'Les tours tirent 4 % plus vite et ont +4 % de portée.', mods: { rate: 0.04, range: 0.04 } },
    look: { body: '#4a8fb8', trim: '#ffffff', hat: 'ice', weapon: 'crystal' } },
  { id: 'storm', name: 'Tempête', color: '#ffe84a', cost: 140, blurb: 'La foudre saute d\'ennemi en ennemi.',
    base: { range: 2.3, damage: 11, rate: 0.6, abDamage: 110, abRadius: 3, abCd: 16, abEff: 2 },
    atk: { kind: 'chain', color: '#fff8a0' }, ab: { name: 'Orage', desc: 'Foudroie plusieurs ennemis au hasard.', kind: 'storm', color: '#ffe84a' },
    passive: { desc: 'Les tours tirent 7 % plus vite.', mods: { rate: 0.07 } },
    look: { body: '#3a3f8a', trim: '#ffe84a', hat: 'spiky', weapon: 'orb' } },
  { id: 'druid', name: 'Druide', color: '#58c46a', cost: 100, world: 'jungle', blurb: 'Poison végétal et soins.',
    base: { range: 2.1, damage: 10, rate: 0.7, abDamage: 90, abRadius: 2.4, abCd: 17, abEff: 1 },
    atk: { kind: 'single', st: 'poison', color: '#b8f0a0' }, ab: { name: 'Floraison', desc: 'Empoisonne les ennemis proches et rend des vies.', kind: 'zone', st: 'poison', extra: 'heal', color: '#58c46a' },
    passive: { desc: 'Les tours rapportent +8 % d\'or.', mods: { loot: 0.08 } },
    look: { body: '#4a7a30', trim: '#e0b84a', hat: 'leaf', weapon: 'vine' } },
  { id: 'golem', name: 'Golem', color: '#b08a5a', cost: 120, world: 'savane', blurb: 'Lent mais dévastateur.',
    base: { range: 1.8, damage: 22, rate: 1.0, abDamage: 160, abRadius: 2.2, abCd: 16, abEff: 1.2 },
    atk: { kind: 'splash', color: '#d8b888' }, ab: { name: 'Séisme', desc: 'Secoue la terre : gros dégâts et étourdissement.', kind: 'zone', st: 'freeze', color: '#b08a5a' },
    passive: { desc: 'Le héros fait +25 % de dégâts.', mods: { hero: 0.25 } },
    look: { body: '#8a6a40', trim: '#58c46a', hat: 'horn', weapon: 'hammer', stone: true } },
  { id: 'ninja', name: 'Ombre', color: '#8a6aff', cost: 120, world: 'cirque', blurb: 'Rapide et mortelle.',
    base: { range: 2.0, damage: 9, rate: 0.32, abDamage: 80, abRadius: 3, abCd: 13, abEff: 3 },
    atk: { kind: 'single', color: '#d0c0ff' }, ab: { name: 'Danse des lames', desc: 'Frappe de nombreux ennemis en un éclair.', kind: 'storm', color: '#8a6aff' },
    passive: { desc: 'Les tours rapportent +10 % d\'or.', mods: { loot: 0.1 } },
    look: { body: '#2a2540', trim: '#8a6aff', hat: 'band', weapon: 'dagger' } },
  { id: 'paladin', name: 'Lumière', color: '#fff0a0', cost: 150, blurb: 'Protège le royaume.',
    base: { range: 2.1, damage: 15, rate: 0.7, abDamage: 120, abRadius: 2.5, abCd: 18, abEff: 2 },
    atk: { kind: 'single', color: '#fffbe0' }, ab: { name: 'Jugement', desc: 'Éclat sacré : blesse les ennemis et rend des vies.', kind: 'zone', extra: 'heal', color: '#fff0a0' },
    passive: { desc: 'Régénération : le château récupère des vies au fil du temps.', mods: { regen: 0.02 } },
    look: { body: '#f0e6c0', trim: '#ffd24a', hat: 'halo', weapon: 'mace' } },
  { id: 'pirate', name: 'Pirate', color: '#e0a030', cost: 130, world: 'plage', blurb: 'L\'or avant tout.',
    base: { range: 2.1, damage: 15, rate: 0.65, abDamage: 100, abRadius: 2.2, abCd: 16, abEff: 1 },
    atk: { kind: 'single', color: '#ffe8a0' }, ab: { name: 'Butin', desc: 'Salve de canon et pluie d\'or.', kind: 'zone', extra: 'gold', color: '#e0a030' },
    passive: { desc: 'Les ennemis rapportent +12 % d\'or.', mods: { loot: 0.12 } },
    look: { body: '#7a2a2a', trim: '#e0a030', hat: 'pirate', weapon: 'cutlass' } },
  { id: 'wind', name: 'Sage du vent', color: '#aef0d0', cost: 130, blurb: 'Tornades qui balaient la route.',
    base: { range: 2.2, damage: 11, rate: 0.6, abDamage: 100, abRadius: 2.8, abCd: 14, abEff: 1.6 },
    atk: { kind: 'splash', st: 'chill', color: '#e0fff0' }, ab: { name: 'Tornade', desc: 'Grande zone : dégâts et ralentissement.', kind: 'zone', st: 'slow', color: '#aef0d0' },
    passive: { desc: 'Les tours ont +6 % de portée.', mods: { range: 0.06 } },
    look: { body: '#3a9a8a', trim: '#ffffff', hat: 'feather', weapon: 'fan' } },
];
for (const h of CONFIG.heroes) {
  if (h.id === 'knight') { h.levels = CONFIG.hero.levels.map((l) => Object.assign({ abEff: l.abFreeze }, l)); continue; }
  h.levels = [0, 1, 2, 3, 4].map((i) => {
    const o = {}; for (const k in h.base) o[k] = +(h.base[k] * HERO_SCALE[k][i]).toFixed(2);
    o.abRadius = Math.min(o.abRadius, 4.2); return o;
  });
}
const heroDef = (id) => CONFIG.heroes.find((h) => h.id === id) || CONFIG.heroes[0];
const curHeroId = () => (S && S.heroId) || (SAVE && SAVE.hero) || 'knight';
function heroUnlocked(id) {
  const d = heroDef(id);
  return !d.cost || TEST_MODE || !!SAVE.heroes[id] || (d.world && tierCleared(d.world) >= 1);
}
function buyHero(id) {
  const d = heroDef(id);
  if (heroUnlocked(id) || SAVE.gems < d.cost) return false;
  SAVE.gems -= d.cost; SAVE.heroes[id] = true; saveSoon(); return true;
}

/* ---------- Dessin ---------- */
function drawHeroFigure(c, x, y, s, level, angle, time, flash, lvFx, id) {
  const d = heroDef(id || curHeroId());
  if (HERO_ART[d.id]) return hgFrame(c, x, y, s, level, angle, time, flash, lvFx, d, HERO_ART[d.id]);
  const L = d.look, col = d.color, bob = Math.sin(time * 3) * s * 0.012, OUT = '#2b2433';
  c.fillStyle = 'rgba(' + hexRgb(col) + ',' + (0.14 + level * 0.04 + Math.sin(time * 3) * 0.04) + ')';
  c.beginPath(); c.ellipse(x, y + s * 0.2, s * (0.4 + level * 0.025), s * 0.17, 0, 0, 6.283); c.fill();
  if (lvFx > 0) { c.strokeStyle = 'rgba(255,240,150,' + lvFx + ')'; c.lineWidth = 3; circle(c, x, y, s * (0.9 - lvFx * 0.35)); c.stroke(); }
  c.save(); c.translate(x, y + bob);
  c.lineWidth = s * 0.02; c.strokeStyle = OUT; c.lineJoin = 'round';
  const sway = Math.sin(time * 4) * s * 0.02;
  // arme (vers la cible)
  c.save(); c.rotate(angle);
  const hot = flash > 0, W = s * (0.34 + level * 0.02);
  c.lineCap = 'round';
  const glow = (r, cc) => { c.fillStyle = cc || d.atk.color; if (hot) { c.shadowColor = col; c.shadowBlur = 12; } circle(c, W + s * 0.1, 0, r); c.fill(); c.shadowBlur = 0; c.stroke(); };
  const shaft = (a, b, w, cc) => { c.strokeStyle = cc; c.lineWidth = w; c.beginPath(); c.moveTo(a, 0); c.lineTo(b, 0); c.stroke(); c.strokeStyle = OUT; c.lineWidth = s * 0.02; };
  switch (L.weapon) {
    case 'sword': shaft(s * 0.12, s * (0.46 + level * 0.02), s * 0.06, hot ? '#fff5b4' : '#dfe6f3'); shaft(s * 0.12, s * 0.12 + 0.1, s * 0.12, '#8a5a1a'); break;
    case 'bow': c.strokeStyle = '#8a5a1a'; c.lineWidth = s * 0.05; c.beginPath(); c.arc(s * 0.16, 0, s * 0.26, -1.2, 1.2); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = s * 0.015; c.beginPath(); c.moveTo(s * 0.16 + Math.cos(1.2) * s * 0.26, Math.sin(1.2) * s * 0.26); c.lineTo(s * (hot ? 0.06 : 0.14), 0); c.lineTo(s * 0.16 + Math.cos(1.2) * s * 0.26, -Math.sin(1.2) * s * 0.26); c.stroke(); if (!hot) shaft(s * 0.14, s * 0.42, s * 0.02, '#e8d8a8'); break;
    case 'staff': shaft(s * 0.05, W, s * 0.05, '#7a4a20'); glow(s * 0.08); break;
    case 'wrench': shaft(s * 0.1, W, s * 0.06, '#9aa6bf'); glow(s * 0.08, '#c8d0e0'); break;
    case 'torch': shaft(s * 0.08, W, s * 0.05, '#7a4a20'); c.fillStyle = hot ? '#fff0a0' : '#ff8a2a'; c.beginPath(); c.moveTo(W, -s * 0.08); c.quadraticCurveTo(W + s * 0.2 + Math.sin(time * 12) * s * 0.03, 0, W, s * 0.08); c.quadraticCurveTo(W + s * 0.04, 0, W, -s * 0.08); c.fill(); c.stroke(); break;
    case 'trident': shaft(s * 0.05, W, s * 0.045, '#d8c080'); c.strokeStyle = '#9fd8ff'; c.lineWidth = s * 0.04; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(W, k * s * 0.08); c.lineTo(W + s * 0.12, k * s * 0.08); c.stroke(); } break;
    case 'crystal': shaft(s * 0.05, W, s * 0.04, '#6a8aa0'); c.fillStyle = '#d8f8ff'; c.beginPath(); c.moveTo(W + s * 0.2, 0); c.lineTo(W, -s * 0.09); c.lineTo(W - s * 0.02, 0); c.lineTo(W, s * 0.09); c.closePath(); c.fill(); c.strokeStyle = OUT; c.stroke(); break;
    case 'orb': glow(s * (0.1 + (hot ? 0.04 : 0)), '#fff8a0'); break;
    case 'vine': shaft(s * 0.05, W, s * 0.045, '#4a7a30'); glow(s * 0.08, '#e8a0d0'); break;
    case 'hammer': shaft(s * 0.05, W, s * 0.06, '#7a4a20'); c.fillStyle = '#9a8a78'; c.fillRect(W - s * 0.06, -s * 0.12, s * 0.2, s * 0.24); c.strokeRect(W - s * 0.06, -s * 0.12, s * 0.2, s * 0.24); break;
    case 'dagger': shaft(s * 0.1, s * 0.4, s * 0.04, hot ? '#fff' : '#c8c0e0'); shaft(s * 0.1, s * 0.1 + 0.1, s * 0.09, '#3a2a50'); break;
    case 'mace': shaft(s * 0.05, W - s * 0.04, s * 0.05, '#b8902a'); glow(s * 0.09, '#ffe27a'); break;
    case 'cutlass': c.strokeStyle = hot ? '#fff' : '#dfe6f3'; c.lineWidth = s * 0.055; c.beginPath(); c.moveTo(s * 0.12, 0); c.quadraticCurveTo(s * 0.34, -s * 0.1, s * 0.46, s * 0.02); c.stroke(); shaft(s * 0.1, s * 0.1 + 0.1, s * 0.08, '#e0a030'); break;
    case 'fan': c.fillStyle = '#e0fff0'; c.beginPath(); c.moveTo(s * 0.1, 0); c.arc(s * 0.1, 0, s * 0.3, -0.7, 0.7); c.closePath(); c.fill(); c.strokeStyle = OUT; c.stroke(); break;
  }
  c.restore();
  // corps
  c.fillStyle = radial(c, 0, 0, s * 0.32, shade(L.body, 0.35), shade(L.body, -0.25), -s * 0.06, -s * 0.06);
  c.beginPath();
  if (L.stone) { c.moveTo(-s * 0.26, -s * 0.06); c.lineTo(s * 0.26, -s * 0.06); c.lineTo(s * 0.3, s * 0.3); c.lineTo(-s * 0.3, s * 0.3); c.closePath(); }
  else { c.moveTo(-s * 0.17, -s * 0.06); c.lineTo(s * 0.17, -s * 0.06); c.lineTo(s * 0.27 + sway, s * 0.32); c.lineTo(-s * 0.27 - sway, s * 0.32); c.closePath(); }
  c.fill(); c.stroke();
  c.fillStyle = L.trim; c.fillRect(-s * 0.18, s * 0.08, s * 0.36, s * 0.05);
  c.fillStyle = col; circle(c, 0, s * 0.1, s * 0.045); c.fill();
  // tête
  c.fillStyle = L.stone ? '#a08060' : (L.hat === 'ice' ? '#d8f4ff' : '#ffd9b0');
  circle(c, 0, -s * 0.2, s * 0.15); c.fill(); c.stroke();
  c.fillStyle = OUT; circle(c, -s * 0.05, -s * 0.2, s * 0.02); c.fill(); circle(c, s * 0.05, -s * 0.2, s * 0.02); c.fill();
  const tip = (path, fill) => { c.fillStyle = fill; c.beginPath(); path(); c.closePath(); c.fill(); c.stroke(); };
  switch (L.hat) {
    case 'knight': tip(() => { c.arc(0, -s * 0.22, s * 0.16, Math.PI, 0); c.lineTo(s * 0.16, -s * 0.18); c.lineTo(-s * 0.16, -s * 0.18); }, '#c8d0e0'); tip(() => { c.moveTo(0, -s * 0.36); c.quadraticCurveTo(s * 0.18, -s * 0.46 + Math.sin(time * 5) * s * 0.02, s * 0.14, -s * 0.26); c.lineTo(0, -s * 0.3); }, '#e0334a'); break;
    case 'hood': tip(() => { c.moveTo(-s * 0.18, -s * 0.12); c.quadraticCurveTo(-s * 0.2, -s * 0.4, 0, -s * 0.38); c.quadraticCurveTo(s * 0.2, -s * 0.4, s * 0.18, -s * 0.12); c.lineTo(s * 0.12, -s * 0.28); c.lineTo(-s * 0.12, -s * 0.28); }, L.body); break;
    case 'wizard': tip(() => { c.moveTo(-s * 0.2, -s * 0.28); c.lineTo(s * 0.2, -s * 0.28); c.lineTo(s * 0.04, -s * 0.52 + Math.sin(time * 4) * s * 0.01); }, L.body); c.fillStyle = L.trim; c.fillRect(-s * 0.19, -s * 0.31, s * 0.38, s * 0.04); break;
    case 'cap': tip(() => { c.arc(0, -s * 0.23, s * 0.16, Math.PI, 0); c.lineTo(s * 0.2, -s * 0.2); c.lineTo(-s * 0.16, -s * 0.2); }, '#e8a030'); c.fillStyle = L.trim; circle(c, -s * 0.06, -s * 0.28, s * 0.045); c.fill(); circle(c, s * 0.06, -s * 0.28, s * 0.045); c.fill(); break;
    case 'cap2': tip(() => { c.arc(0, -s * 0.23, s * 0.16, Math.PI, 0); c.lineTo(s * 0.2, -s * 0.2); c.lineTo(-s * 0.16, -s * 0.2); }, '#ffffff'); c.fillStyle = '#1f5fa8'; c.fillRect(-s * 0.16, -s * 0.27, s * 0.32, s * 0.035); break;
    case 'flame': for (let i = -2; i <= 2; i++) tip(() => { c.moveTo(i * s * 0.06 - s * 0.05, -s * 0.3); c.quadraticCurveTo(i * s * 0.06, -s * (0.5 + (i & 1 ? 0 : 0.05)) + Math.sin(time * 9 + i) * s * 0.03, i * s * 0.06 + s * 0.05, -s * 0.3); }, i & 1 ? '#ffd24a' : '#ff6a2a'); break;
    case 'ice': for (let i = -2; i <= 2; i++) tip(() => { c.moveTo(i * s * 0.06 - s * 0.03, -s * 0.31); c.lineTo(i * s * 0.07, -s * (0.44 + (2 - Math.abs(i)) * 0.03)); c.lineTo(i * s * 0.06 + s * 0.03, -s * 0.31); }, '#e8fbff'); break;
    case 'spiky': for (let i = -2; i <= 2; i++) tip(() => { c.moveTo(i * s * 0.06 - s * 0.04, -s * 0.3); c.lineTo(i * s * 0.09, -s * (0.46 + (i & 1 ? 0.04 : 0))); c.lineTo(i * s * 0.06 + s * 0.04, -s * 0.3); }, '#ffe84a'); break;
    case 'leaf': for (let i = -1; i <= 1; i++) tip(() => { c.ellipse(i * s * 0.09, -s * 0.33 - Math.abs(i) * -s * 0.02, s * 0.05, s * 0.09, i * 0.5, 0, 6.283); }, '#58c46a'); break;
    case 'horn': tip(() => { c.moveTo(-s * 0.15, -s * 0.28); c.lineTo(-s * 0.22, -s * 0.44); c.lineTo(-s * 0.06, -s * 0.34); }, '#e8e0c8'); tip(() => { c.moveTo(s * 0.15, -s * 0.28); c.lineTo(s * 0.22, -s * 0.44); c.lineTo(s * 0.06, -s * 0.34); }, '#e8e0c8'); break;
    case 'band': tip(() => { c.rect(-s * 0.16, -s * 0.27, s * 0.32, s * 0.06); }, L.body); tip(() => { c.rect(-s * 0.16, -s * 0.18, s * 0.32, s * 0.09); }, L.body); c.fillStyle = L.trim; c.fillRect(-s * 0.07, -s * 0.215, s * 0.14, s * 0.02); break;
    case 'halo': c.strokeStyle = '#ffd24a'; c.lineWidth = s * 0.035; c.beginPath(); c.ellipse(0, -s * 0.4 + Math.sin(time * 3) * s * 0.01, s * 0.13, s * 0.04, 0, 0, 6.283); c.stroke(); tip(() => { c.arc(0, -s * 0.22, s * 0.16, Math.PI, 0); c.lineTo(s * 0.16, -s * 0.24); c.lineTo(-s * 0.16, -s * 0.24); }, '#fff4c0'); break;
    case 'pirate': tip(() => { c.moveTo(-s * 0.24, -s * 0.24); c.lineTo(0, -s * 0.44); c.lineTo(s * 0.24, -s * 0.24); c.quadraticCurveTo(0, -s * 0.18, -s * 0.24, -s * 0.24); }, '#2a2030'); c.fillStyle = '#fff'; circle(c, 0, -s * 0.31, s * 0.03); c.fill(); break;
    case 'feather': for (let i = 0; i < 3; i++) tip(() => { c.ellipse(s * (0.08 + i * 0.05), -s * (0.36 - i * 0.03), s * 0.03, s * 0.1, 0.5 + i * 0.3 + Math.sin(time * 3 + i) * 0.05, 0, 6.283); }, i === 1 ? '#ffffff' : '#aef0d0'); break;
  }
  c.restore();
  if (level >= 3) { c.save(); c.globalAlpha = 0.5 + Math.sin(time * 4) * 0.2; c.fillStyle = col; for (let i = 0; i < level - 2; i++) { const a = time * 1.6 + i * 3.14; circle(c, x + Math.cos(a) * s * 0.4, y - s * 0.05 + Math.sin(a) * s * 0.16, s * 0.04); c.fill(); } c.restore(); }
  for (let i = 0; i < level; i++) {
    c.fillStyle = '#ffcb3d'; c.strokeStyle = '#5a4008'; c.lineWidth = s * 0.015;
    star(c, x + (i - (level - 1) / 2) * s * 0.13, y + s * 0.42, s * 0.06); c.fill(); c.stroke();
  }
}
function hexRgb(h) { return parseInt(h.slice(1, 3), 16) + ',' + parseInt(h.slice(3, 5), 16) + ',' + parseInt(h.slice(5, 7), 16); }

/* ---------- Effets d'attaque et de capacité ---------- */
function heroStatus(e, kind, dmg, eff, colorOut) {
  if (e.dead) return;
  if (kind === 'burn') poison(e, dmg * 0.35, 3);
  else if (kind === 'poison') poison(e, dmg * 0.25, 5);
  else if (kind === 'slow') { e.slowAmt = Math.max(e.slowAmt, 0.5); e.slowUntil = Math.max(e.slowUntil, S.time + eff * 2); }
  else if (kind === 'chill') { if (e.slowUntil <= S.time || e.slowAmt < 0.3) { e.slowAmt = 0.3; e.slowUntil = S.time + 1.5; } }
  else if (kind === 'freeze') freezeEnemy(e, eff);
}
