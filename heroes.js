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
function drawHeroFigure(c, x, y, s, level, angle, time, flash, lvFx, id) {   // personnages : heroart.js
  const d = heroDef(id || curHeroId());
  hrCadre(c, x, y, s, level, angle, time, flash || 0, lvFx || 0, d, HERO_ART[d.id]);
}

/* ---------- Effets d'attaque et de capacité ---------- */
function heroStatus(e, kind, dmg, eff, colorOut) {
  if (e.dead) return;
  if (kind === 'burn') poison(e, dmg * 0.35, 3);
  else if (kind === 'poison') poison(e, dmg * 0.25, 5);
  else if (kind === 'slow') { e.slowAmt = Math.max(e.slowAmt, 0.5); e.slowUntil = Math.max(e.slowUntil, S.time + eff * 2); }
  else if (kind === 'chill') { if (e.slowUntil <= S.time || e.slowAmt < 0.3) { e.slowAmt = 0.3; e.slowUntil = S.time + 1.5; } }
  else if (kind === 'freeze') freezeEnemy(e, eff);
}
