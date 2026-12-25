'use strict';
// Équilibrage : prix des tours ×1,4 (appliqué une fois, après le chargement de towers2.js / towers3.js)
if (!CONFIG.towerCostScaled) { CONFIG.towerCostScaled = true; for (const k in CONFIG.towers) CONFIG.towers[k].cost = Math.round(CONFIG.towers[k].cost * 1.4); }

/* =====================================================================
   INTERFACE : HUD, boutique de tours, sorts, écrans, saisie, démarrage
   ===================================================================== */
const $ = (id) => document.getElementById(id);
const GEM = '<i class="gem"></i>';
const TOWER_TYPES = Object.keys(CONFIG.towers);
const SPELL_IDS = Object.keys(CONFIG.spells);

const ICONS = {
  meteor: '<svg viewBox="0 0 32 32"><path d="M14 14 3 3M18 10 9 2M10 18 2 9" stroke="#ffb347" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="20" r="9" fill="#ff6a2a"/><circle cx="18" cy="18" r="5" fill="#ffd27a"/></svg>',
  freeze: '<svg viewBox="0 0 32 32"><path d="M16 3v26M5 9.5l22 13M27 9.5 5 22.5" stroke="#aef0ff" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="16" r="3.5" fill="#fff"/></svg>',
  goldrain: '<svg viewBox="0 0 32 32"><circle cx="12" cy="12" r="8" fill="#ffcb3d" stroke="#a87a10" stroke-width="2"/><circle cx="21" cy="21" r="8" fill="#ffd95e" stroke="#a87a10" stroke-width="2"/><path d="M21 17v8M18 21h6" stroke="#a87a10" stroke-width="2"/></svg>',
  hero: '<svg viewBox="0 0 32 32"><path d="M16 3 26 7v9c0 6-4 10-10 13C10 26 6 22 6 16V7z" fill="#ffd24a" stroke="#8a5a08" stroke-width="2"/><path d="M16 9v14M11 13h10" stroke="#5a3a05" stroke-width="3" stroke-linecap="round"/></svg>',
  heal: '<svg viewBox="0 0 32 32"><path d="M16 28C4 19 3 10 9 7c3-1.5 6 0 7 3 1-3 4-4.5 7-3 6 3 5 12-7 21z" fill="#ff5a7a" stroke="#8a1030" stroke-width="2"/><path d="M16 12v8M12 16h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
};

/* ---------- Messages ---------- */
let toastTimer = 0;
function toast(msg, kind) {
  if (msg.startsWith('Succès :')) SFX.play('achieve');
  const el = $('toast');
  el.textContent = msg;
  el.className = 'show ' + (kind || '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = ''; }, kind === 'gem' || kind === 'merge' ? 2000 : 1700);
}

/* ---------- HUD ---------- */
const audioOn = () => SAVE.audio.sfxOn || SAVE.audio.musicOn;
// Portraits d'ennemis du bandeau de vague : dessinés une fois avec drawEnemy puis mis en cache (image),
// donc insensibles à la perte de contexte canvas
const ENEMY_ICONS = {};
function enemyIcon(type) {
  if (ENEMY_ICONS[type]) return ENEMY_ICONS[type];
  const def = CONFIG.enemies[type], size = 52, dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cv = document.createElement('canvas'); cv.width = cv.height = Math.round(size * dpr);
  const c = cv.getContext('2d'), sb = ROT; ROT = false;
  try {
    c.scale(dpr, dpr); c.translate(size / 2, size / 2 + (def.flying ? 0 : 4));
    const sc = Math.min(1.6, (size * 0.42) / Math.max(10, def.radius * TILE)) * (def.boss ? 0.8 : 1);
    c.scale(sc, sc);
    drawEnemy(c, { type, def, x: 0, y: 0, dx: 1, dy: 0, dist: 1, wobble: 1, hitFlash: 0, frozenUntil: 0, slowUntil: 0, poisonUntil: 0, hp: def.hp, maxHp: def.hp, shield: 0, maxShield: 0, flying: def.flying, id: 1 }, 1.3);
  } catch (e) { /* portrait manquant : la pastille reste lisible sans */ } finally { ROT = sb; }
  return (ENEMY_ICONS[type] = cv.toDataURL());
}
// Bandeau central du bas : composition de la vague (portraits + effectifs réels), alertes utiles
// (volants, blindés, boss) et, pendant la vague, effectifs restants par type et jauge globale
function waveChips(n, label) {
  const groups = genWave(WORLD, n);
  let total = 0, fly = false, armored = false;
  const cards = groups.map((g) => {
    const d = CONFIG.enemies[g.type];
    let cnt = d.boss ? g.count : Math.ceil(g.count * (S && S.T ? S.T.count : 1));   // même calcul qu'au lancement de la vague
    if (!d.boss && label === 'En cours' && S && S.risk) cnt = Math.ceil(cnt * CONFIG.risk.count);
    total += cnt; fly = fly || !!d.flying; armored = armored || (d.armor || 0) >= 9;
    const tip = d.name + ' — ' + d.hp + ' PV de base, armure ' + (d.armor || 0) + ', vitesse ' + d.speed + (d.flying ? ', vole' : '');
    return '<div class="ec' + (d.boss ? ' boss' : '') + '" data-t="' + g.type + '" title="' + bxEsc(tip) + '"><img alt="" src="' + enemyIcon(g.type) + '"><b>' + cnt + '</b><small>' + bxEsc(d.name) + '</small>' + (d.flying ? '<u>✈</u>' : '') + '</div>';
  }).join('');
  const tags = (fly ? '<span class="wc tag" title="Des ennemis volent : seules les tours qui touchent l\'air les atteignent">✈ Volants</span>' : '') + (armored ? '<span class="wc tag" title="Armure élevée : privilégie les gros dégâts par tir">🛡 Blindés</span>' : '');
  return '<div class="wlab"><small>' + label + '</small><b>Vague ' + n + '</b><span>' + total + ' ennemis</span>' + tags + '</div><div class="ecs">' + cards + '</div>' + (label === 'En cours' ? '<div class="wbar"><i></i><span></span></div>' : '');
}
let waveMax = 0, waveMaxFor = 0, waveBarLast = '';
function tickWaveBar() {   // effectifs restants (par type et global), mis à jour légèrement à chaque image
  if (!S || S.demo || S.mode !== 'wave') { waveMax = 0; return; }
  const bar = document.querySelector('#next-wave .wbar'); if (!bar) return;
  const left = S.enemies.length + S.spawnQueue.length;
  if (waveMaxFor !== S.wave) { waveMaxFor = S.wave; waveMax = 0; }
  waveMax = Math.max(waveMax, left);
  const key = S.wave + ':' + left + '/' + waveMax; if (key === waveBarLast) return; waveBarLast = key;
  bar.firstChild.style.width = (waveMax ? Math.round((1 - left / waveMax) * 100) : 0) + '%';
  bar.lastChild.textContent = left + ' restant' + (left > 1 ? 's' : '');
  const by = {};
  for (const e of S.enemies) by[e.type] = (by[e.type] || 0) + 1;
  for (const q of S.spawnQueue) by[q.type] = (by[q.type] || 0) + 1;
  document.querySelectorAll('#next-wave .ec').forEach((el) => { const n = by[el.dataset.t] || 0; el.querySelector('b').textContent = n; el.classList.toggle('done', n === 0); });
}
// Texte du bouton de vague + texte fantôme (le plus long) : la taille du bouton ne change jamais
const fmtNum = (n) => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + ' M' : n >= 1e4 ? Math.round(n / 1000) + ' k' : n >= 1000 ? (n / 1000).toFixed(1) + ' k' : String(Math.round(n));
function setWaveBtn(t) { $('btn-wave').innerHTML = '<span>' + t + '</span><span class="ghost" aria-hidden="true">Lancer la vague 99 · risque ?</span>'; }
// Icône d'un bouton du HUD : remplacée seulement quand elle change (updateHud passe souvent)
function hudIco(id, nom) { const b = $(id); if (b.dataset.icone !== nom) { b.dataset.icone = nom; b.innerHTML = ico(nom); } }
function updateHud() {
  if (!S) return;
  $('gold').textContent = S.gold;
  $('lives').textContent = S.lives;
  $('wave').textContent = WORLD.waves === Infinity ? String(S.wave) : S.wave + '/' + WORLD.waves;
  $('gems').textContent = SAVE.gems;
  $('score').textContent = S.score;
  $('hud').style.setProperty('--wp', WORLD.waves === Infinity ? ((S.wave % 10) / 10).toFixed(3) : Math.min(1, S.wave / WORLD.waves).toFixed(3));
  const btn = $('btn-wave'), nw = $('next-wave');
  const next = S.wave + 1;
  if (S.mode === 'build') {
    btn.disabled = false;
    const boss = isBossWave(WORLD, next);
    setWaveBtn(boss ? 'Vague ' + next + ' · BOSS' : 'Lancer la vague ' + next + (riskAvailable(next) ? ' · risque ?' : ''));
    nw.innerHTML = waveChips(next, 'Prochaine vague'); nw.className = boss ? 'boss' : '';
    btn.classList.toggle('boss', boss);
    btn.classList.toggle('ready', !S.demo && !S.paused);
  } else {
    btn.classList.remove('boss', 'ready');
    btn.disabled = true;
    setWaveBtn(S.mode === 'wave' ? 'Vague ' + S.wave + (S.risk ? ' risquée' : '') + ' en cours…' : S.mode === 'menu' ? 'Lancer la vague 1' : 'Partie terminée');
    nw.innerHTML = S.mode === 'wave' && !S.demo ? waveChips(S.wave, 'En cours') : ''; nw.className = '';
  }
  const dpsOn = !S.demo && S.mode !== 'menu' && S.mode !== 'defeat' && S.mode !== 'victory';
  $('btn-dps').hidden = !dpsOn;
  if (dpsOn) {
    const D = totalDps(); $('btn-dps').querySelector('b').textContent = fmtNum(D.total);
    if (!$('dps-panel').hidden) $('dps-panel').innerHTML = '<h4>Dégâts par seconde</h4>' + Object.entries(D.by).sort((a, b) => b[1].dps - a[1].dps).map(([n, v]) => '<p><span>' + n + (v.n > 1 ? ' ×' + v.n : '') + '</span><b>' + fmtNum(v.dps) + '</b></p>').join('') + '<p class="tot"><span>Total</span><b>' + fmtNum(D.total) + ' /s</b></p><small>Tirs directs sur une cible, sans zones ni effets.</small>';
  } else $('dps-panel').hidden = true;
  $('btn-skip').hidden = !(S.mode === 'build' && !S.demo && canSkipWave());   // proposé seulement si la vague est gagnée d'avance
  $('btn-speed').textContent = '×' + S.speed;
  hudIco('btn-pause', S.paused ? 'lecture' : 'pause');
  $('btn-pause').setAttribute('aria-label', S.paused ? 'Reprendre' : 'Pause');
  $('btn-auto').setAttribute('aria-pressed', S.auto ? 'true' : 'false');
  hudIco('btn-sound', audioOn() ? 'son' : 'muet');
  $('btn-sound').setAttribute('aria-label', audioOn() ? 'Son : activé' : 'Son : coupé');
}

/* ---------- Boutique de tours ---------- */
const cards = {};
function drawIcon(cv, type, size, level) {
  cv.oncontextrestored = () => drawIcon(cv, type, size, level);   // icône effacée par le navigateur : on la redessine
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  cv.width = size * dpr; cv.height = size * dpr;
  const c = cv.getContext('2d');
  c.scale(dpr, dpr);
  drawTower(c, type, level || 1, size / 2, size / 2, size * 1.04, -Math.PI / 4, 0.4, 0, false);
}
let heroCard = null, repaintHeroCard = null;
function buildHeroCard(wrap) {
  const card = document.createElement('div');
  card.className = 'card hero-card';
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', 'Héros (gratuit, un seul)');
  card.title = 'Un héros déplaçable qui gagne des niveaux. Gratuit, un seul par partie.';
  const cv = document.createElement('canvas');
  const paintHero = () => {
    if (!S || S.demo) return;                       // carte cachée au menu
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.width = 56 * dpr; cv.height = 56 * dpr;
    const c = cv.getContext('2d'); c.scale(dpr, dpr);
    drawHero(c, 26, 33, 46, 1, -Math.PI / 4, 0.4, 0, 0, S && S.heroId);
    const nm = card.querySelector('.card-name'); if (nm) nm.textContent = heroDef(S && S.heroId).name;
    if (heroBtn) { const hd = heroDef(S && S.heroId); heroBtn.title = hd.ab.name + ' — ' + hd.ab.desc + ' (touche H)'; }
  };
  repaintHeroCard = paintHero;
  paintHero();
  cv.oncontextrestored = paintHero;
  card.appendChild(cv);
  const txt = document.createElement('div'); txt.className = 'card-text';
  txt.innerHTML = '<span class="card-name">Héros</span><span class="card-cost"><span>Gratuit</span></span>';
  card.appendChild(txt);
  const k = document.createElement('kbd'); k.textContent = 'H'; card.appendChild(k);
  card.addEventListener('pointerdown', (e) => {
    if (!canPlay() || S.hero) return;
    e.preventDefault(); hideInfo(); S.casting = null; refreshSpells(); SFX.play('click');
    drag = { kind: 'hero', fromShop: true, startX: e.clientX, startY: e.clientY, moved: false, touch: e.pointerType !== 'mouse', pointerId: e.pointerId };
  });
  wrap.appendChild(card);
  heroCard = card;
}
function buildShop() {
  const wrap = $('shop-cards');
  buildHeroCard(wrap);
  TOWER_TYPES.forEach((type, i) => {
    const def = CONFIG.towers[type];
    const card = document.createElement('div');
    card.className = 'card';
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', 'Tour ' + def.name + ', ' + def.cost + ' or');
    const l1 = def.levels[0];
    card.title = def.name + ' — ' + def.description + (l1.damage ? ' (dégâts ' + l1.damage + ', portée ' + l1.range + ')' : '');
    card.style.setProperty('--tc', def.color);
    const cv = document.createElement('canvas');
    card.appendChild(cv);
    const txt = document.createElement('div');
    txt.className = 'card-text';
    txt.innerHTML = '<span class="card-name"></span><span class="card-cost"><i class="coin"></i><span></span></span>';
    txt.querySelector('.card-name').textContent = def.name;
    txt.querySelector('.card-cost span').textContent = def.cost;
    card.appendChild(txt);
    if (i < 10) { const k = document.createElement('kbd'); k.textContent = (i + 1) % 10; card.appendChild(k); }
    card.addEventListener('pointerdown', (e) => onShopDown(e, type));
    wrap.appendChild(card);
    cards[type] = card;
  });
}
function refreshShop() {
  if (!S) return;
  if (heroCard) { heroCard.hidden = !!S.hero || S.demo; heroCard.classList.toggle('armed', S.armed === 'hero'); }
  for (const type of TOWER_TYPES) {
    const card = cards[type];
    card.hidden = !towerAllowed(type);
    const lack = CONFIG.towers[type].cost - S.gold;
    card.classList.toggle('poor', lack > 0);
    card.style.setProperty('--fill', Math.max(0, Math.min(1, S.gold / CONFIG.towers[type].cost)).toFixed(3));   // la carte se « remplit » d'or
    card.dataset.lack = lack > 0 ? '−' + lack : '';
    card.querySelector('.card-cost span').textContent = CONFIG.towers[type].cost;
    card.classList.toggle('armed', S.armed === type);
    if (!card.hidden && !S.demo && !card.dataset.peint) { card.dataset.peint = 1; drawIcon(card.querySelector('canvas'), type, 56); }      // icône dessinée à sa première apparition
  }
}

/* ---------- Sorts ---------- */
const spellBtns = {};
let heroBtn = null;
function buildSpells() {
  const wrap = $('spells');
  heroBtn = document.createElement('button');
  heroBtn.type = 'button'; heroBtn.className = 'spell hero'; heroBtn.hidden = true;
  heroBtn.setAttribute('aria-label', 'Capacité du héros');
  heroBtn.innerHTML = '<span class="ico">' + ICONS.hero + '</span><span class="n"></span><span class="cd"></span>';
  heroBtn.addEventListener('click', () => { SFX.play('click'); if (S && S.hero && S.hero.abCd > 0) toast('Capacité en recharge', 'warn'); else castHero(); });
  wrap.appendChild(heroBtn);
  for (const id of SPELL_IDS) {
    const sp = CONFIG.spells[id];
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'spell';
    b.title = sp.name + ' — ' + sp.desc;
    b.setAttribute('aria-label', sp.name);
    b.innerHTML = '<span class="ico">' + ICONS[id] + '</span><span class="n"></span><span class="cd"></span>';
    b.addEventListener('click', () => onSpell(id));
    wrap.appendChild(b);
    spellBtns[id] = b;
  }
}
function refreshSpells() {
  if (!S) return;
  if (heroBtn) { heroBtn.hidden = !S.hero; if (S.hero) heroBtn.querySelector('.n').textContent = S.hero.level; }
  for (const id of SPELL_IDS) {
    const b = spellBtns[id], n = SAVE.spells[id];
    b.querySelector('.n').textContent = n;
    b.classList.toggle('empty', n <= 0);
    b.classList.toggle('on', S.casting === id);
  }
}
function tickSpells() {
  if (!S) return;
  if (heroBtn && S.hero) heroBtn.querySelector('.cd').style.transform = 'scaleY(' + (S.hero.abCd / S.hero.st.abCd).toFixed(3) + ')';
  for (const id of SPELL_IDS) {
    const f = S.cd[id] / CONFIG.spells[id].cd;
    spellBtns[id].querySelector('.cd').style.transform = 'scaleY(' + f.toFixed(3) + ')';
  }
}
function onSpell(id) {
  if (!canPlay()) return;
  SFX.play('click');
  if (SAVE.spells[id] <= 0) { toast('Plus de charges : fais le plein dans la boutique', 'warn'); return; }
  if (S.cd[id] > 0) { toast('Sort en recharge', 'warn'); return; }
  if (CONFIG.spells[id].target) {
    S.casting = S.casting === id ? null : id;
    S.armed = null;
    if (S.casting) toast('Touche la carte pour lancer le ' + CONFIG.spells[id].name);
    refreshSpells(); refreshShop();
  } else castSpell(id);
}

/* ---------- Panneau d'infos d'une tour ---------- */
const MODE_LABEL = { first: 'première', strong: 'plus solide', close: 'plus proche' };
/* Titre du panneau : nom + étoiles de niveau */
function infoTitle(name, level, max) {
  const el = $('info-title');
  el.textContent = name;
  if (level) {
    const st = document.createElement('span'); st.className = 'lvl-stars';
    st.setAttribute('aria-label', 'niveau ' + level + ' sur ' + max);
    for (let n = 1; n <= max; n++) { const i = document.createElement('i'); if (n <= level) i.className = 'on'; st.appendChild(i); }
    el.appendChild(st);
  }
}
/* Statistiques en pastilles : [libellé, valeur, classe] */
function infoChips(list) {
  const box = $('info-stats');
  box.textContent = '';
  for (const [lbl, val, cls] of list) {
    const c = document.createElement('span'); c.className = 'chip' + (cls ? ' ' + cls : '');
    c.textContent = lbl + ' ';
    const b = document.createElement('b'); b.textContent = val; c.appendChild(b);
    box.appendChild(c);
  }
}
function infoIcon(paint) {
  const cv = $('info-icon');
  const draw = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 3), size = 56;
    cv.width = size * dpr; cv.height = size * dpr;
    const c = cv.getContext('2d'); c.scale(dpr, dpr);
    paint(c, size);
  };
  draw();
  cv.oncontextrestored = draw;
}
function showHeroInfo(h) {
  S.selected = h;
  const st = h.st, need = h.level < CONFIG.hero.maxLevel ? CONFIG.hero.xpToLevel[h.level - 1] : 0;
  const hd = heroDef(h.id);
  infoTitle(hd.name, h.level, CONFIG.hero.maxLevel);
  const chips = [['DPS', fmtNum(statDps(st)) + '/s'], ['Dégâts', Math.round(st.damage)], ['Coups/s', (1 / st.rate).toFixed(1)], ['Portée', st.range.toFixed(1)]];
  if (need) chips.push(['XP', h.xp + '/' + need, 'xp']);
  infoChips(chips);
  infoIcon((c, s) => drawHero(c, s * 0.47, s * 0.59, s * 0.76, h.level, -Math.PI / 4, 0.4, 0, 0, h.id));
  $('info-hint').textContent = hd.ab.name + ' : ' + hd.ab.desc + ' ' + Math.round(st.abDamage) + ' dégâts' + (hd.ab.kind === 'storm' ? '' : ', rayon ' + st.abRadius.toFixed(1)) + ', recharge ' + st.abCd.toFixed(0) + ' s. Passif : ' + hd.passive.desc + ' Glisse-le pour le déplacer.';
  $('btn-sell').hidden = true; $('btn-mode').hidden = true;
  $('tower-info').hidden = false;
}
function showInfo(t) {
  if (t.isHero) return showHeroInfo(t);
  $('btn-sell').hidden = false; $('btn-mode').hidden = false;
  S.selected = t;
  const def = towerDef(t.type), st = t.st;
  infoTitle(t.hybrid ? def.name + ' · hybride' : def.name, t.hybrid ? t.level - 2 : t.level, t.hybrid ? 3 : CONFIG.maxLevel);   // hybride : 1 à 3 étoiles
  const chips = [];
  const dps = statDps(st);   // estimation sur une cible : tirs + poison/zone
  if (dps > 0) chips.push(['DPS', Math.round(dps) + '/s']);
  if (st.damage) chips.push(['Dégâts', Math.round(st.damage)]);
  chips.push(['Tirs/s', (1 / st.rate).toFixed(1)], ['Portée', st.range.toFixed(1)]);
  if (st.splash) chips.push(['Zone', st.splash]);
  if (st.slow) chips.push(['Ralentit', Math.round(st.slow * 100) + ' %']);
  if (st.chain) chips.push(['Chaîne', st.chain]);
  if (st.crit) chips.push(['Critique', Math.round(st.crit * 100) + ' %']);
  if (st.dps) chips.push(['Poison', Math.round(st.dps) + '/s']);
  if (st.freeze) chips.push(['Fige', st.freeze + ' s']);
  if (st.freezeChance) chips.push(['Gel', Math.round(st.freezeChance * 100) + ' %']);
  if (st.aura) chips.push(['Bonus', '+' + Math.round(st.aura * 100) + ' %']);
  if (st.hits) chips.push(['Cibles', st.hits]);
  if (st.pull) chips.push(['Recul', st.pull]);
  if (st.bounty) chips.push(['Prime', st.bounty + ' or']);
  if (st.salvo) chips.push(['Rafale', '1/' + st.salvo]);
  if (st.aftershock) chips.push(['Écho', Math.round(st.aftershock * 100) + ' %']);
  if (st.stunTime) chips.push(['Choc', st.stunTime + ' s']);
  if (st.pierceLine) chips.push(['Perce', Math.round(st.pierceLine * 100) + ' %']);
  if (st.thunder) chips.push(['Tonnerre', '1/' + st.thunder]);
  if (st.cloud) chips.push(['Nuée', Math.round(st.cloud * 100) + ' %']);
  if (st.extraRays) chips.push(['Rayons', 1 + st.extraRays]);
  if (st.spread) chips.push(['Contagion', st.spread + ' c.']);
  infoChips(chips);
  infoIcon((c, s) => drawTower(c, t.type, t.level, s / 2, s / 2, s * 1.04, -Math.PI / 4, 0.4, 0, false));
  let hint = t.level < CONFIG.maxLevel
    ? 'Glisse-la sur une autre tour ' + def.name + ' niv. ' + t.level + ' pour fusionner.'
    : 'Ascension : niveau maximum atteint.';
  if (t.hybrid) hint = def.description + (t.level < 5 && def.stats5 ? ' Une autre ' + def.name + ' identique de même niveau la fait monter d\'une étoile.' : '');
  else if (t.level === 4) hint += ' Une autre tour niveau 4 identique la fait passer à 5 étoiles (Ascension).';
  else if (t.level >= 3) hint += ' Ou sur une autre tour de même niveau pour tenter une fusion hybride (voir Recettes).';
  $('info-hint').textContent = hint;
  $('btn-sell').innerHTML = 'Vendre <i class="coin"></i>+' + sellValue(t);
  btnText($('btn-mode'), 'cible', 'Cible : ' + MODE_LABEL[t.mode]);
  $('tower-info').hidden = false;
}
function hideInfo() {
  if (S) S.selected = null;
  $('tower-info').hidden = true;
}

/* =====================================================================
   ÉCRANS
   ===================================================================== */
const SCREEN_IDS = ['menu', 'worlds', 'shop', 'ach', 'recipes', 'cards', 'tier', 'heroes', 'risk', 'how', 'pause', 'end', 'audio', 'news'];
let currentScreen = 'menu';
function show(name) {
  const prev = currentScreen;
  currentScreen = name;
  if (prev && prev !== name && name !== 'end') SFX.play(name === 'menu' ? 'close' : name === 'recipes' || name === 'news' ? 'page' : 'open');
  SFX.duck(name === 'pause' ? 600 : 0, name === 'pause' ? 0.35 : 1);
  for (const id of SCREEN_IDS) $('screen-' + id).hidden = id !== name;
  document.querySelectorAll('.gem-count').forEach((el) => { el.textContent = SAVE.gems; });
  if (name === 'menu') refreshMenu();
  if (name === 'worlds') renderWorlds();
  if (name === 'shop') renderShop();
  if (name === 'ach') renderAch();
  if (name === 'recipes') renderRecipes();
  if (name === 'audio') renderAudio();
  if (name === 'news') renderNews();
}
/* ---------- Tutoriel jouable : guide la première fusion ---------- */
const TUTO_TEXT = [
  'Pose une tour <b>Gatling</b> : glisse-la depuis la boutique sur la case qui brille (ou touche la carte, puis la case).',
  'Pose une <b>deuxième Gatling</b> sur la case qui brille.',
  '<b>Fusion !</b> Glisse une Gatling sur l\'autre : deux tours identiques de même niveau donnent une tour plus forte.',
  'Bien ! Lance maintenant la <b>vague 1</b> avec le bouton orange.',
  'Bravo ! Tu sais jouer. Fusionne jusqu\'au <b>niveau 4</b>, essaie les <b>recettes</b> hybrides et prends un <b>gardien</b>.',
];
function tutoFreeTile(x, y) { return inGrid(x, y) && !isPath(x, y) && !isBlocked(x, y) && !S.grid[y][x]; }
function tutoPickTiles() {
  // cases proches du centre de la carte : le bandeau d'aide (en haut) ne les cache pas
  const near = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => isPath(x + dx, y + dy));
  const dist = (x, y) => Math.hypot(x - COLS / 2 + 0.5, y - ROWS / 2 + 0.5);
  const pairs = [], singles = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (!tutoFreeTile(x, y) || !near(x, y)) continue;
    singles.push([dist(x, y), [{ x, y }]]);
    if (x + 1 < COLS && tutoFreeTile(x + 1, y) && near(x + 1, y)) pairs.push([dist(x, y) + dist(x + 1, y), [{ x, y }, { x: x + 1, y }]]);
  }
  const list = pairs.length ? pairs : singles;
  list.sort((p, q) => p[0] - q[0]);
  return list.length ? list[0][1] : [];
}
function startTuto() {
  if (!S || S.demo) return;
  S.tuto = { step: -1, tiles: tutoPickTiles(), target: null };
  tutoSet(0);
}
function tutoSet(step) {
  const T = S.tuto;
  T.step = step;
  const gatlings = S.towers.filter((t) => t.type === 'rapide' && !t.isHero);
  T.target = null;
  if (step === 0) T.target = T.tiles[0] || null;
  if (step === 1) {
    const g = gatlings[0];
    const cand = g ? [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: g.x + dx, y: g.y + dy })).filter((p) => tutoFreeTile(p.x, p.y)) : [];
    T.target = cand[0] || (T.tiles[1] && tutoFreeTile(T.tiles[1].x, T.tiles[1].y) ? T.tiles[1] : null);
  }
  $('coach').hidden = false;
  $('coach-step').textContent = step < 4 ? 'Tutoriel · étape ' + (step + 1) + '/4' : 'Tutoriel terminé';
  $('coach-text').innerHTML = TUTO_TEXT[step];
  $('coach-ok').hidden = step < 4;
  $('coach-skip').hidden = step >= 4;
  if (step > 0) SFX.play('merge');
}
function endTuto() {
  if (S) S.tuto = null;
  SAVE.tuto = true; SAVE.seenHow = true; saveSoon();
  $('coach').hidden = true;
  $('btn-wave').classList.remove('tuto-pulse');
  if (cards.rapide) cards.rapide.classList.remove('tuto-pulse');
  refreshShop();
}
function tickTuto() {
  const T = S && S.tuto;
  if (!T) return;
  const gat = S.towers.filter((t) => t.type === 'rapide' && !t.isHero);
  if (T.step <= 1 && S.gold < 50) S.gold = 50;      // de quoi poser une Gatling
  if (T.step === 0 && gat.length >= 1) tutoSet(1);
  else if (T.step === 1) {
    if (gat.length >= 2) tutoSet(2);
    else if (T.target && !tutoFreeTile(T.target.x, T.target.y)) tutoSet(1);
  } else if (T.step === 2 && (S.mergesRun > 0 || S.towers.some((t) => t.level >= 2))) tutoSet(3);
  else if (T.step === 2 && gat.length < 2) tutoSet(gat.length ? 1 : 0);
  else if (T.step === 3 && S.wave >= 1) tutoSet(4);
  const pulse = (el, on) => el.classList.toggle('tuto-pulse', !!on);
  if (cards.rapide) pulse(cards.rapide, T.step <= 1 && S.armed !== 'rapide' && !drag);
  pulse($('btn-wave'), T.step === 3 && S.mode === 'build');
}

/* ---------- Choix de chemin (vague risquée) ---------- */
function requestWave() {
  if (!S || S.mode !== 'build' || S.paused) return;
  if (S.cardAt) { S.cardAt = 0; openCardChoice(); return; }   // choisir sa carte avant de relancer
  const n = S.wave + 1;
  if (!riskAvailable(n)) { startWave(); return; }
  const r = CONFIG.risk, rg = r.gold + r.goldPerWave * n;
  $('risk-info').innerHTML = '<b>Normale</b> : ' + waveSummary(WORLD, n, S.T ? S.T.count : 1) + '.<br><b>Risquée</b> : +' + Math.round((r.count - 1) * 100) + ' % d\'ennemis, +' + Math.round((r.hp - 1) * 100) + ' % de vie. Récompense : <b>+' + rg + ' or, +' + r.gems + ' gemmes</b> et score ×' + r.score + '.';
  S.paused = true; drag = null; updateHud(); show('risk');
}
function chooseWave(risky) { S.paused = false; hideScreens(); startWave(risky); }

/* ---------- Cartes bonus ---------- */
function tickCardOffer() {
  if (!S.cardAt || S.mode !== 'build' || S.paused || currentScreen || performance.now() < S.cardAt) return;
  S.cardAt = 0;
  openCardChoice();
}
function openCardChoice() {
  if (!S || S.demo || S.cardOffer) return;
  S.cardOffer = offerCards();
  S.rerolled = false;
  S.paused = true; drag = null; updateHud();
  SFX.play('gem');
  show('cards'); renderCards();
}
function renderCards() {
  const box = $('card-choices');
  box.innerHTML = '';
  for (const id of S.cardOffer) {
    const c = cardById(id), r = CONFIG.rarities[c.rarity], tg = CONFIG.tags[c.tag];
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'bcard ' + c.rarity;
    b.style.setProperty('--rc', r.color);
    const own = cardCount(id);
    b.innerHTML = '<span class="rar">' + r.name + '</span><span class="glyph">' + ico(tg.ico) + '</span><strong>' + c.name + '</strong><span class="fam">' + tg.name + '</span><span class="desc">' + c.desc + '</span>' + (own ? '<span class="own">Déjà ×' + own + '</span>' : '');
    b.addEventListener('click', () => {
      S.cardOffer = null; hideScreens(); S.paused = false;
      pickCard(id); updateHud();
    });
    box.appendChild(b);
  }
  const rr = $('btn-reroll');
  rr.textContent = S.rerolled ? 'Déjà relancé' : 'Relancer (' + CONFIG.rerollCost + ' gemmes)';
  rr.disabled = S.rerolled || SAVE.gems < CONFIG.rerollCost;
  const owned = $('card-owned');
  const syn = activeSynergies(S.cards).map((s) => '<li><b>' + ico(CONFIG.tags[s.tag].ico) + ' ' + CONFIG.tags[s.tag].name + '</b> : ' + s.tier.desc + '</li>').join('');
  const hints = Object.keys(CONFIG.synergies).filter((t) => tagCount(t) > 0).map((t) => {
    const nxt = CONFIG.synergies[t].find((x) => tagCount(t) < x.n);
    return nxt ? '<li class="soft">' + CONFIG.tags[t].name + ' ' + tagCount(t) + '/' + nxt.n + ' → ' + nxt.desc + '</li>' : '';
  }).join('');
  owned.innerHTML = S.cards.length
    ? '<p>Tes bonus : ' + S.cards.map((id) => cardById(id).name).join(', ') + '</p><ul>' + syn + hints + '</ul>'
    : '<p>Les bonus durent jusqu\'à la fin de la partie. Prends deux cartes de la même famille pour déclencher un combo !</p>';
}
function hideScreens() {
  if (currentScreen === 'pause') SFX.duck(0, 1);
  currentScreen = null;
  for (const id of SCREEN_IDS) $('screen-' + id).hidden = true;
}

function refreshMenu() {
  $('menu-gems').textContent = SAVE.gems;
  $('btn-daily').hidden = !dailyAvailable();
  const ch = dailyChallenge(todayKey()), cs = dailyState();
  $('btn-challenge').innerHTML = ico('epees') + '<b>Défi du jour · ' + CONFIG.worlds[ch.world].name + ' · ' + ch.rule.name + '</b><small>' + ch.rule.desc + (cs.won ? ' — réussi ✓' : ' — +' + DAILY_REWARD.base + ' gemmes et plus') + (cs.best ? ' · meilleur ' + cs.best : '') + '</small>';
  $('shop-badge').hidden = SAVE.gems < 8;
  btnText($('btn-sound2'), 'son', 'Audio');
  $('news-badge').hidden = !newsUnread();
  $('news-badge').textContent = newsUnread();
}
/* ---------- Fil d'actualité ---------- */
function newsUnread() {
  const i = NEWS.findIndex((n) => n.id === SAVE.newsSeen);
  return i < 0 ? NEWS.length : i;   // nombre d'entrées plus récentes que la dernière lue
}
function renderNews() {
  const seenIdx = NEWS.findIndex((n) => n.id === SAVE.newsSeen), fresh = seenIdx < 0 ? NEWS.length : seenIdx;
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  $('news-list').innerHTML = NEWS.map((n, i) => '<article class="news-item tag-' + esc(n.tag).replace(/[^a-z]/gi, '').toLowerCase() + (i < fresh ? ' fresh' : '') + '">'
    + '<header><span class="news-tag">' + esc(n.tag) + '</span><time>' + esc(n.date) + '</time>' + (i < fresh ? '<em>NOUVEAU</em>' : '') + '</header>'
    + '<h3>' + esc(n.title) + '</h3><ul>' + n.items.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul></article>').join('');
  SAVE.newsSeen = NEWS[0].id; saveSoon();   // tout est lu à l'ouverture (les « NOUVEAU » restent affichés cette fois)
}
function refreshSoundLabels() { btnText($('btn-sound3'), 'son', 'Réglages audio'); refreshMenu(); }

/* ---------- Choix du monde ---------- */
const THUMBS = [];
function makeThumb(i) {
  if (THUMBS[i]) return THUMBS[i];
  // la carte en cours est mise de côté puis remise telle quelle (sans la redessiner)
  const prev = { rot: ROT, idx: WORLD_IDX, L: { cols: COLS, rows: ROWS }, bg: bgCanvas, scene: SCENE, prairie: PRAIRIE, dec: DEC, amb: AMB, stage: $('stage').style.background };
  bgCanvas = null; ROT = false; applyLayout({ cols: BASE_COLS, rows: BASE_ROWS });   // les vignettes montrent la carte de base
  const cv = document.createElement('canvas');
  cv.width = 360; cv.height = 288;
  try {
    setWorld(i); buildBackground();
    const c = cv.getContext('2d');
    c.drawImage(bgCanvas, 0, 0, cv.width, cv.height);
    drawCastleThumb(c, i);
  } finally {
    if (bgCanvas) bgCanvas.width = 0;
    ROT = prev.rot; applyLayout(prev.L); setWorld(prev.idx);
    bgCanvas = prev.bg; SCENE = prev.scene; PRAIRIE = prev.prairie; DEC = prev.dec; AMB = prev.amb; $('stage').style.background = prev.stage;
  }
  THUMBS[i] = cv;
  return cv;
}
// Vignettes dessinées une par une, entre deux images : l'écran s'ouvre tout de suite
const THUMB_QUEUE = [];
function queueThumb(cv, i) {
  if (THUMBS[i]) { cv.getContext('2d').drawImage(THUMBS[i], 0, 0); return; }
  THUMB_QUEUE.push([cv, i]);
  if (THUMB_QUEUE.length === 1) setTimeout(function next() {
    const [c, k] = THUMB_QUEUE[0];
    if (c.isConnected) c.getContext('2d').drawImage(makeThumb(k), 0, 0);
    THUMB_QUEUE.shift(); if (THUMB_QUEUE.length) setTimeout(next, 12);
  }, 30);
}
function drawCastleThumb(c, i) {
  const k = 360 / W, e = PATH_PTS[PATH_PTS.length - 1];
  c.save(); c.scale(k, k);
  drawObstacles(c, 0); drawCastle(c, 0);
  c.restore();
  void e; void i;
}

function renderWorlds() {
  const grid = $('world-grid');
  grid.innerHTML = '';
  CONFIG.worlds.forEach((w, i) => {
    const rec = worldRec(w.id), locked = !worldUnlocked(i);
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.n = i + 1; b.className = 'world' + (locked ? ' locked' : '') + (rec.stars >= 3 ? ' perfect' : '');
    const cv = document.createElement('canvas'); cv.width = 360; cv.height = 288;
    queueThumb(cv, i);
    b.appendChild(cv);
    const body = document.createElement('div'); body.className = 'w-body';
    const stars = w.waves === Infinity ? '' : '<span class="w-stars">' + [1, 2, 3].map((n) => '<i class="' + (rec.stars >= n ? 'on' : '') + '"></i>').join('') + '</span>';
    body.innerHTML = '<h3></h3><p></p><div class="w-foot"><span class="w-best"></span>' + stars + '</div>' + (w.waves === Infinity ? '' : '<div class="w-tiers">' + CONFIG.tiers.slice(1).map((T, k) => '<i class="' + (tierCleared(w.id) > k + 1 ? 'on' : '') + '" style="--tc:' + T.color + '">' + T.name + '</i>').join('') + '</div>');
    body.querySelector('h3').textContent = w.name;
    body.querySelector('p').textContent = w.blurb;
    body.querySelector('.w-best').textContent = w.waves === Infinity
      ? (rec.best ? 'Record : vague ' + rec.best : 'Mode infini') + ' · ' + w.waves.toString().replace('Infinity', '∞')
      : (rec.best ? 'Record : ' + rec.best : w.waves + ' vagues');
    b.appendChild(body);
    b.addEventListener('click', () => {
      SFX.play('click');
      if (locked) { toast('Termine « ' + CONFIG.worlds[i - 1].name + ' » pour débloquer ce monde', 'warn'); return; }
      openTier(i);
    });
    grid.appendChild(b);
  });
}

// Choix de la difficulté d'un monde (Normal toujours ouvert ; Difficile et Cauchemar à débloquer)
function renderHeroes() {
  document.querySelectorAll('.gem-count').forEach((el) => { el.textContent = SAVE.gems; });
  const g = $('hero-grid'); g.innerHTML = '';
  CONFIG.heroes.forEach((d, n) => {
    const ok = heroUnlocked(d.id), sel = SAVE.hero === d.id;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hcard' + (sel ? ' on' : '') + (ok ? '' : ' locked');
    b.style.setProperty('--hc', d.color); b.style.setProperty('--n', n);
    b.innerHTML = '<span class="h-rib"></span><div class="h-stage"><canvas width="264" height="264" style="width:132px;height:132px"></canvas></div><b class="h-name"></b><small class="bl"></small>'
      + '<div class="h-skill"><i class="key">H</i><span><u class="abn"></u><em class="abd"></em></span></div>'
      + '<div class="h-skill pas"><i class="key">' + ico('score') + '</i><span><u>Passif</u><em class="pad"></em></span></div><span class="h-cta"></span>';
    b.querySelector('.h-rib').textContent = sel ? 'Équipé' : ok ? 'Libre' : 'Verrou';
    b.querySelector('.h-name').textContent = d.name;
    b.querySelector('.bl').textContent = d.blurb;
    b.querySelector('.abn').textContent = d.ab.name;
    b.querySelector('.abd').textContent = d.ab.desc;
    b.querySelector('.pad').textContent = d.passive.desc;
    const w = d.world ? CONFIG.worlds.find((x) => x.id === d.world) : null;
    b.querySelector('.h-cta').innerHTML = sel ? 'Choisi ✓' : ok ? 'Choisir' : d.cost + ' ' + GEM + (w ? ' <small>ou finir ' + w.name + '</small>' : '');
    const cv = b.querySelector('canvas'), c = cv.getContext('2d');
    c.scale(2, 2); drawHero(c, 62, 80, 98, ok ? 5 : 1, -Math.PI / 4, 0.4, 0, 0, d.id);
    if (!ok) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(10,12,24,0.55)'; c.fillRect(0, 0, 132, 132); c.globalCompositeOperation = 'source-over'; }
    b.addEventListener('click', () => {
      if (!ok) {
        if (buyHero(d.id)) { SFX.play('unlock'); toast(d.name + ' débloqué !', 'gem'); }
        else { SFX.play('error'); toast('Il te faut ' + d.cost + ' gemmes (ou finis ' + (w ? w.name : 'plus de mondes') + ')', 'warn'); return; }
      }
      SAVE.hero = d.id; saveSoon(); SFX.play('choix'); renderHeroes();
    });
    g.appendChild(b);
  });
}
const DECK_MAX = 6;
let prepWorld = 0, prepTier = 0;
function getDeck() {
  const own = TOWER_TYPES.filter((t) => towerUnlocked(t));
  let d = (Array.isArray(SAVE.deck) ? SAVE.deck : Object.values(SAVE.deck || {})).filter((t) => own.includes(t));
  d = d.filter((t, n) => d.indexOf(t) === n).slice(0, DECK_MAX);
  return d.length ? d : own.slice(0, DECK_MAX);
}
function openTier(i) {
  prepWorld = i; prepTier = 0;
  SAVE.deck = getDeck();
  renderPrep();
  show('tier');
}
function renderPrep() {
  document.querySelectorAll('.gem-count').forEach((el) => { el.textContent = SAVE.gems; });
  const w = CONFIG.worlds[prepWorld], i = prepWorld;
  $('tier-title').textContent = w.name;
  const tiersBox = $('prep-tiers'), list = $('tier-list');
  tiersBox.hidden = w.waves === Infinity; list.innerHTML = '';
  if (!tierUnlocked(i, prepTier)) prepTier = 0;
  CONFIG.tiers.forEach((T, t) => {
    const ok = tierUnlocked(i, t), done = tierCleared(w.id) > t;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tcard' + (ok ? '' : ' locked') + (prepTier === t ? ' on' : '');
    b.style.setProperty('--tc', T.color);
    const rel = (k) => String(Math.round(T[k] / CONFIG.tiers[0][k] * 100) / 100).replace('.', ','), N = CONFIG.tiers[0];
    const bonus = t ? 'par rapport au Normal : PV ×' + rel('hp') + ' · nombre ×' + rel('count') + ' · vitesse ×' + rel('speed') + ' · vies ' + Math.round(T.lives * 100) + ' % · gemmes ×' + T.gems : 'Difficulté de base : PV ×' + String(CONFIG.difficulty.hp).replace('.', ',') + ', ennemis ×' + String(CONFIG.difficulty.count).replace('.', ',') + ', boss ×' + String(CONFIG.difficulty.bossHp).replace('.', ',');
    b.innerHTML = '<span class="t-ico">' + (ok ? ico('crane').repeat(t + 1) : ico('cadenas')) + '</span><b></b><small></small>';
    b.querySelector('b').textContent = T.name + (done ? ' ✓' : '') + '';
    b.querySelector('small').textContent = ok ? bonus : 'Termine ' + CONFIG.tiers[t - 1].name;
    b.addEventListener('click', () => { SFX.play('click'); if (!ok) { toast('Termine d\'abord ' + CONFIG.tiers[t - 1].name, 'warn'); return; } prepTier = t; renderPrep(); });
    list.appendChild(b);
  });
  const hb = $('prep-heroes'); hb.innerHTML = '';
  for (const d of CONFIG.heroes) {
    if (!heroUnlocked(d.id)) continue;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hpick' + (SAVE.hero === d.id ? ' on' : '');
    b.style.setProperty('--hc', d.color);
    b.innerHTML = '<canvas width="144" height="144"></canvas><span></span>';
    b.querySelector('span').textContent = d.name;
    const hc = b.querySelector('canvas').getContext('2d'); hc.scale(2, 2);
    drawHero(hc, 34, 43, 53, 5, -Math.PI / 4, 0.4, 0, 0, d.id);
    b.addEventListener('click', () => { SAVE.hero = d.id; saveSoon(); SFX.play('choix'); renderPrep(); });
    hb.appendChild(b);
  }
  const db = $('prep-deck'); db.innerHTML = '';
  const deck = getDeck(); SAVE.deck = deck;
  $('deck-count').textContent = deck.length + ' / ' + DECK_MAX;
  for (const type of TOWER_TYPES) {
    if (!towerUnlocked(type)) continue;
    const def = CONFIG.towers[type], on = deck.includes(type);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'dtile' + (on ? ' on' : '');
    b.style.setProperty('--tc', def.color);
    b.innerHTML = '<canvas></canvas><b></b><small></small>';
    drawIcon(b.querySelector('canvas'), type, 48);
    b.querySelector('b').textContent = def.name;
    b.querySelector('small').textContent = def.cost + ' or';
    b.addEventListener('click', () => {
      const d = getDeck();
      if (on) { if (d.length <= 1) { toast('Garde au moins une tour', 'warn'); return; } SAVE.deck = d.filter((t) => t !== type); }
      else { if (d.length >= DECK_MAX) { SFX.play('error'); toast('Deck plein : ' + DECK_MAX + ' tours maximum', 'warn'); return; } SAVE.deck = d.concat(type); }
      saveSoon(); SFX.play(on ? 'retire' : 'choix'); renderPrep();
    });
    db.appendChild(b);
  }
}

/* ---------- Bazar royal (boutique permanente) ---------- */
let shopTab = 'up', shopFilter = 'all', shopFlash = null;
const chestLog = [];                       // derniers tirages du coffre (cette session)
const UP_ICON = { gold: '<i class="coin"></i>', lives: '<i class="heart"></i>', gems: GEM, power: ico('epees'), vision: ico('longuevue'), loot: ico('bourse'), sell: ico('balance') };
const UP_COL = { gold: '#ffcb3d', lives: '#ff5a6a', gems: '#5ee7ff', power: '#ff8a3d', vision: '#8f9bff', loot: '#5fe0a0', sell: '#c79bff' };
const bxEsc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PACK_MUL = 2.6;                      // un pack de 3 sorts coûte 2,6 × le prix à l'unité (−13 %)

function bxCard(cls, ac, ico, id) {
  const k = document.createElement('div'); k.className = 'bx-card ' + cls + (shopFlash === id ? ' flash' : ''); if (ac) k.style.setProperty('--ac', ac);
  k.innerHTML = '<div class="bx-ico">' + (ico || '') + '</div><div class="bx-body"><h4></h4><p></p></div><div class="bx-foot"></div>';
  return k;
}
function bxChips(host, chips) {
  const wrap = document.createElement('div'); wrap.className = 'chips';
  for (const [k, v] of chips) { const c = document.createElement('span'); c.className = 'chip'; c.innerHTML = k + ' <b></b>'; c.querySelector('b').textContent = v; wrap.appendChild(c); }
  host.appendChild(wrap);
}
function bxTrack(lv, max) { return '<div class="bx-track" aria-label="Niveau ' + lv + ' sur ' + max + '">' + Array.from({ length: max }, (_, n) => '<i class="' + (n < lv ? 'on' : '') + '"></i>').join('') + '</div>'; }
function bxBar(pct, label) { return '<div class="bx-prog"><div class="bar"><i style="width:' + Math.round(pct * 100) + '%"></i></div><span>' + bxEsc(label) + '</span></div>'; }
function fmtBonus(id, lv) {
  const u = CONFIG.upgrades[id], v = u.per * lv;
  return u.per < 1 ? '+' + Math.round(v * 100) + ' %' : '+' + v;
}
function buyButton(cost, disabled, onClick, label) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'buy' + (cost === 'MAX' ? ' max' : '');
  b.innerHTML = cost === 'MAX' ? 'MAX' : (label ? label + ' ' : '') + cost + ' ' + GEM;
  b.disabled = disabled;
  b.addEventListener('click', () => { if (!b.disabled) onClick(); });
  return b;
}
function shopBuy(cost, id, fn) { addGems(-cost); fn(); shopFlash = id; SFX.play('achat'); renderShop(); refreshMenu(); }

// Achats possibles par onglet (pastille sur l'onglet) et meilleure cible à viser (conseil du marchand)
function shopStats() {
  const g = SAVE.gems, n = { up: 0, towers: 0, spells: 0, chest: g >= CONFIG.chest.cost ? 1 : 0 }, goals = [];
  for (const id of Object.keys(CONFIG.upgrades)) {
    const u = CONFIG.upgrades[id], lv = upLevel(id); if (lv >= u.max) continue;
    if (g >= u.costs[lv]) n.up++;
    goals.push({ tab: 'up', name: u.name, cost: u.costs[lv] });
  }
  for (const t of TOWER_TYPES) {
    if (towerUnlocked(t)) continue;
    const def = CONFIG.towers[t]; if (g >= def.unlock) n.towers++;
    goals.push({ tab: 'towers', name: def.name, cost: def.unlock });
  }
  for (const id of SPELL_IDS) if (g >= CONFIG.spells[id].cost) n.spells++;
  goals.sort((a, b) => a.cost - b.cost);
  return { n, goal: goals[0] || null };
}
function shopTip(body, goal) {
  const tip = document.createElement('div'); tip.className = 'bx-tip';
  if (!goal) { tip.innerHTML = '<i>' + ico('couronne') + '</i><p><b>Le marchand est impressionné.</b> Tu as tout acheté : il ne reste que les sorts et le coffre.</p>'; body.appendChild(tip); return; }
  const miss = goal.cost - SAVE.gems, ok = miss <= 0;
  tip.classList.toggle('ok', ok);
  tip.innerHTML = '<i>' + ico(ok ? 'valide' : 'cible') + '</i><p></p>';
  tip.querySelector('p').innerHTML = ok ? 'Bon plan : tu peux t’offrir <b>' + bxEsc(goal.name) + '</b> pour ' + goal.cost + ' ' + GEM + '.' : 'Prochain achat : <b>' + bxEsc(goal.name) + '</b> — encore <b>' + miss + '</b> ' + GEM + ' à gagner.';
  if (goal.tab !== shopTab) {
    const go = document.createElement('button'); go.type = 'button'; go.className = 'small'; go.textContent = 'Voir';
    go.addEventListener('click', () => { shopTab = goal.tab; SFX.play('click'); renderShop(); });
    tip.appendChild(go);
  }
  body.appendChild(tip);
}
function shopHead(body, title, hint, prog) {
  const h = document.createElement('div'); h.className = 'bx-sec';
  h.innerHTML = '<div><h3></h3><span></span></div>' + (prog || '');
  h.querySelector('h3').textContent = title; h.querySelector('span').textContent = hint || '';
  body.appendChild(h);
}
function renderShopUp(body) {
  const ids = Object.keys(CONFIG.upgrades);
  const lvls = ids.reduce((n, id) => n + upLevel(id), 0), tot = ids.reduce((n, id) => n + CONFIG.upgrades[id].max, 0);
  shopHead(body, 'Améliorations permanentes', 'valables pour toutes les parties', bxBar(lvls / tot, lvls + ' / ' + tot + ' niveaux'));
  const list = document.createElement('div'); list.className = 'bx-list'; body.appendChild(list);
  for (const id of ids) {
    const u = CONFIG.upgrades[id], lv = upLevel(id), max = lv >= u.max, cost = u.costs[lv];
    const row = bxCard('bx-up' + (max ? ' done' : (SAVE.gems >= cost ? ' can' : '')), UP_COL[id] || '#8f9bff', UP_ICON[id] || ico('score'), 'up' + id);
    row.querySelector('h4').innerHTML = bxEsc(u.name) + ' <em>niv. ' + lv + ' / ' + u.max + '</em>';
    row.querySelector('p').textContent = u.desc;
    row.querySelector('.bx-body').insertAdjacentHTML('beforeend', bxTrack(lv, u.max) +
      '<div class="bx-cmp"><span><small>Actuel</small><b>' + (lv ? fmtBonus(id, lv) : '—') + '</b></span>' + (max ? '' : '<i>→</i><span class="nx"><small>Prochain</small><b>' + fmtBonus(id, lv + 1) + '</b></span>') + '</div>');
    row.querySelector('.bx-foot').appendChild(buyButton(max ? 'MAX' : cost, max || SAVE.gems < cost, () => shopBuy(cost, 'up' + id, () => { SAVE.up[id] = lv + 1; })));
    list.appendChild(row);
  }
}
// ---- Arsenal : étagère de tuiles + fiche détaillée (niveaux 1 à 5 prévisualisables, barres de caractéristiques)
let shopSel = null, shopLv = 0;
const TRAITS = {
  salvo: ['Rafale', (v) => '1 tir sur ' + v], splash: ['Zone', (v) => v + ' case' + (v > 1 ? 's' : '')], aftershock: ['Réplique', (v) => Math.round(v * 100) + ' %'],
  slow: ['Ralentit', (v) => Math.round(v * 100) + ' %'], freezeChance: ['Gel', (v) => Math.round(v * 100) + ' %'], chain: ['Chaîne', (v) => v + ' cibles'],
  stunTime: ['Paralysie', (v) => v + ' s'], crit: ['Critique', (v) => Math.round(v * 100) + ' %'], pierceLine: ['Perce', () => 'les alignés'],
  dps: ['Poison', (v) => v + ' / s'], dotTime: ['Durée', (v) => v + ' s'], spread: ['Propage', () => 'à la mort'],
};
function towerMax() {   // maxima de comparaison : toutes les tours, tous les niveaux
  const m = { dmg: 1, rate: 1, range: 1, aura: 0.01, income: 1 };
  for (const t of TOWER_TYPES) for (const l of CONFIG.towers[t].levels) {
    m.dps = Math.max(m.dps || 1, statDps(l));
    if (l.damage) { m.dmg = Math.max(m.dmg, l.damage); m.rate = Math.max(m.rate, 1 / l.rate); m.range = Math.max(m.range, l.range); }
    if (l.aura) m.aura = Math.max(m.aura, l.aura);
    if (l.income) m.income = Math.max(m.income, l.income);
  }
  return m;
}
function towerBars(l, M) {
  if (l.damage) return [['Dégâts', l.damage, l.damage / M.dmg, String(l.damage)], ['Cadence', 1 / l.rate, (1 / l.rate) / M.rate, (1 / l.rate).toFixed(1) + ' / s'], ['Portée', l.range, l.range / M.range, l.range + ' cases'], ['Dégâts / s', statDps(l), statDps(l) / M.dps, fmtNum(statDps(l))]];
  if (l.aura) return [['Bonus', l.aura, l.aura / M.aura, '+' + Math.round(l.aura * 100) + ' %']].concat(l.range ? [['Portée', l.range, l.range / M.range, l.range + ' cases']] : []);
  if (l.income) return [['Or / 6 s', l.income, l.income / M.income, String(l.income)]];
  return [];
}
function shopTowerRole(def) { const l = def.levels[0]; return l.damage ? 'Attaque' : l.aura ? 'Soutien' : 'Économie'; }
function renderShopTowers(body) {
  const owned = TOWER_TYPES.filter((t) => towerUnlocked(t)).length;
  shopHead(body, 'Arsenal', 'choisis une tour pour voir ses 5 niveaux', bxBar(owned / TOWER_TYPES.length, owned + ' / ' + TOWER_TYPES.length + ' tours'));
  const f = document.createElement('div'); f.className = 'bx-filter';
  for (const [k, l] of [['all', 'Toutes'], ['owned', 'Possédées'], ['locked', 'À débloquer']]) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pill' + (shopFilter === k ? ' on' : ''); b.textContent = l;
    b.addEventListener('click', () => { shopFilter = k; SFX.play('click'); renderShop(); }); f.appendChild(b);
  }
  body.appendChild(f);
  const list = TOWER_TYPES.filter((t) => shopFilter === 'all' || (shopFilter === 'owned') === towerUnlocked(t));
  if (!list.length) { body.insertAdjacentHTML('beforeend', '<p class="bx-empty">' + (shopFilter === 'locked' ? 'Tout est débloqué, bravo !' : 'Aucune tour possédée.') + '</p>'); return; }
  if (!shopSel || !list.includes(shopSel)) shopSel = list.find((t) => !towerUnlocked(t) && SAVE.gems >= CONFIG.towers[t].unlock) || list.find((t) => !towerUnlocked(t)) || list[0];
  const wrap = document.createElement('div'); wrap.className = 'bx-shelf'; body.appendChild(wrap);
  const tiles = document.createElement('div'); tiles.className = 'bx-tiles'; wrap.appendChild(tiles);
  for (const type of list) {
    const def = CONFIG.towers[type], have = towerUnlocked(type);
    const t = document.createElement('button'); t.type = 'button';
    t.className = 'bx-tile' + (have ? ' have' : (SAVE.gems >= def.unlock ? ' can' : ' lock')) + (type === shopSel ? ' sel' : '') + (shopFlash === 'tw' + type ? ' flash' : '');
    t.style.setProperty('--ac', def.color);
    t.innerHTML = '<canvas></canvas><b></b><span></span>';
    drawIcon(t.querySelector('canvas'), type, 56);
    t.querySelector('b').textContent = def.name;
    t.querySelector('span').innerHTML = have ? ico('valide') : (SAVE.gems >= def.unlock ? '' : ico('cadenas')) + def.unlock + ' ' + GEM;
    t.addEventListener('click', () => { shopSel = type; shopLv = 0; SFX.play('click'); renderShop(); });
    tiles.appendChild(t);
  }
  const type = shopSel, def = CONFIG.towers[type], have = towerUnlocked(type), M = towerMax();
  shopLv = Math.min(shopLv, def.levels.length - 1);
  const l = def.levels[shopLv];
  const d = document.createElement('div'); d.className = 'bx-detail'; d.style.setProperty('--ac', def.color);
  d.innerHTML = '<div class="bx-dhead"><div class="bx-big"><canvas></canvas></div><div><h4></h4><em></em><p></p></div></div>' +
    '<div class="bx-lvls" role="group" aria-label="Niveau de la tour"></div><div class="bx-bars"></div><div class="chips bx-traits"></div><div class="bx-dfoot"></div>';
  drawIcon(d.querySelector('canvas'), type, 120, shopLv + 1);
  d.querySelector('h4').textContent = def.name; d.querySelector('em').textContent = shopTowerRole(def) + ' · ' + def.cost + ' or en partie'; d.querySelector('p').textContent = def.description;
  const lv = d.querySelector('.bx-lvls');
  def.levels.forEach((_, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = i === shopLv ? 'on' : ''; b.innerHTML = '<canvas></canvas><small>Niv. ' + (i + 1) + '</small>';
    drawIcon(b.querySelector('canvas'), type, 34, i + 1);
    b.addEventListener('click', () => { shopLv = i; SFX.play('click'); renderShop(); }); lv.appendChild(b);
  });
  const prev = shopLv ? def.levels[shopLv - 1] : null, pb = prev ? towerBars(prev, M) : [];
  d.querySelector('.bx-bars').innerHTML = towerBars(l, M).map(([n, v, pct, txt], i) => {
    const up = pb[i] && v > pb[i][1] ? '<i class="up">▲</i>' : '';
    return '<div class="bx-bar"><span>' + n + '</span><div class="bar"><i style="width:' + Math.max(4, Math.min(100, Math.round(pct * 100))) + '%"></i></div><b>' + txt + up + '</b></div>';
  }).join('');
  const tr = d.querySelector('.bx-traits');
  for (const k of Object.keys(TRAITS)) if (l[k]) { const c = document.createElement('span'); c.className = 'chip'; c.innerHTML = TRAITS[k][0] + ' <b></b>'; c.querySelector('b').textContent = TRAITS[k][1](l[k]); tr.appendChild(c); }
  if (!tr.children.length) tr.hidden = true;
  const ft = d.querySelector('.bx-dfoot');
  if (have) ft.innerHTML = '<span class="owned">Dans ton arsenal ✓</span>';
  else ft.appendChild(buyButton(def.unlock, SAVE.gems < def.unlock, () => shopBuy(def.unlock, 'tw' + type, () => { SAVE.towers[type] = 1; SFX.play('unlock'); toast('Tour ' + def.name + ' débloquée !', 'merge'); }), 'Débloquer ·'));
  wrap.appendChild(d);
}
function renderShopSpells(body) {
  const stock = SPELL_IDS.reduce((n, id) => n + SAVE.spells[id], 0);
  shopHead(body, 'Sorts', 'consommés en partie, rechargés ici', '<div class="bx-prog"><span class="bx-stock">En réserve : <b>' + stock + '</b></span></div>');
  const grid = document.createElement('div'); grid.className = 'bx-grid'; body.appendChild(grid);
  for (const id of SPELL_IDS) {
    const sp = CONFIG.spells[id], pack = Math.round(sp.cost * PACK_MUL);
    const row = bxCard('bx-sp' + (SAVE.gems >= sp.cost ? ' can' : ''), sp.color || '#8f9bff', ICONS[id] + '<span class="stock">×' + SAVE.spells[id] + '</span>', 'sp' + id);
    row.querySelector('h4').textContent = sp.name;
    row.querySelector('p').textContent = sp.desc;
    bxChips(row.querySelector('.bx-body'), [['Recharge', sp.cd + ' s']]);
    const bx = row.querySelector('.bx-foot'); bx.classList.add('buys');
    bx.appendChild(buyButton(sp.cost, SAVE.gems < sp.cost, () => shopBuy(sp.cost, 'sp' + id, () => { SAVE.spells[id]++; }), '×1 ·'));
    const b3 = buyButton(pack, SAVE.gems < pack, () => shopBuy(pack, 'sp' + id, () => { SAVE.spells[id] += 3; toast('Pack de 3 ' + sp.name + ' !', 'merge'); }), '×3 ·');
    b3.insertAdjacentHTML('beforeend', '<em class="save">−' + Math.round((1 - PACK_MUL / 3) * 100) + ' %</em>');
    bx.appendChild(b3);
    grid.appendChild(row);
  }
}
function chestOdds() {
  const C = CONFIG.chest, pc = (p) => Math.round(p * 100) + ' %';
  return [['gems', 'Gemmes', C.small.min + ' à ' + C.small.max + ' ' + GEM, pc(C.small.p)],
    ['jackpot', 'Jackpot', C.jackpot.min + ' à ' + C.jackpot.max + ' ' + GEM, pc(C.jackpot.p)],
    ['spell', 'Sort', C.spellN + ' sorts au hasard', pc(1 - C.small.p - C.jackpot.p)]];
}
function chestLogHtml() {
  return chestLog.length ? chestLog.map((r) => '<li class="' + (r.big ? 'big' : '') + '">' + bxEsc(r.text) + '</li>').join('') : '<li class="none">Aucun tirage pour l’instant</li>';
}
function renderShopChest(body) {
  shopHead(body, 'Coffre mystère', 'un tirage au sort : gemmes, jackpot ou sorts');
  const box = document.createElement('div'); box.className = 'bx-chest';
  box.innerHTML = '<div class="bx-stage"><div class="rays"></div><div class="chest-box" role="button" tabindex="0" aria-label="Coffre mystère">' + coffreSvg() + '</div><div class="chest-res" id="chest-res">Tente ta chance !</div></div>' +
    '<div class="bx-side"><h4>Butin possible</h4><ul class="bx-odds">' + chestOdds().map(([k, n, d, p]) => '<li class="o-' + k + '"><b>' + n + '</b><span>' + d + '</span><em>' + p + '</em></li>').join('') + '</ul>' +
    '<h4>Derniers tirages</h4><ul class="bx-log" id="chest-log">' + chestLogHtml() + '</ul></div>';
  const go = buyButton(CONFIG.chest.cost, SAVE.gems < CONFIG.chest.cost, () => openChestUi(box), 'Ouvrir ·'); go.classList.add('big');
  box.querySelector('.bx-stage').appendChild(go);
  box.querySelector('.chest-box').addEventListener('click', () => { if (!go.disabled) go.click(); });
  body.appendChild(box);
}
function renderShop() {
  document.querySelectorAll('.gem-count').forEach((el) => { el.textContent = SAVE.gems; });
  const st = shopStats();
  document.querySelectorAll('#screen-shop .tab').forEach((t) => {
    t.classList.toggle('on', t.dataset.tab === shopTab);
    const n = st.n[t.dataset.tab], badge = t.querySelector('.tab-n'); badge.hidden = !n; badge.textContent = n; badge.title = n + ' achat(s) possible(s)';
  });
  const body = $('shop-body');
  body.innerHTML = '';
  if (shopTab !== 'chest') shopTip(body, st.goal);
  if (shopTab === 'up') renderShopUp(body);
  else if (shopTab === 'towers') renderShopTowers(body);
  else if (shopTab === 'spells') renderShopSpells(body);
  else renderShopChest(body);
  shopFlash = null;
}
function openChestUi(box) {
  const res = openChest();
  if (!res) return;
  const cb = box.querySelector('.chest-box'), out = box.querySelector('#chest-res');
  out.textContent = '…'; out.className = 'chest-res';
  cb.classList.remove('shake'); void cb.offsetWidth; cb.classList.add('shake');
  SFX.play('coffre');
  document.querySelectorAll('#screen-shop button').forEach((b) => { b.disabled = true; });
  setTimeout(() => {
    out.textContent = res.text; out.className = 'chest-res big';
    SFX.play(res.big ? 'jackpot' : 'gem');
    chestLog.unshift(res); chestLog.length = Math.min(chestLog.length, 5);
    const lg = box.querySelector('#chest-log'); if (lg) lg.innerHTML = chestLogHtml();
    document.querySelectorAll('.gem-count').forEach((el) => { el.textContent = SAVE.gems; });
    document.querySelectorAll('#screen-shop button').forEach((b) => { b.disabled = false; });
    const btn = box.querySelector('.buy'); if (btn) btn.disabled = SAVE.gems < CONFIG.chest.cost;
    const st = shopStats(); document.querySelectorAll('#screen-shop .tab').forEach((t) => { const n = st.n[t.dataset.tab], bd = t.querySelector('.tab-n'); bd.hidden = !n; bd.textContent = n; });
    refreshMenu();
  }, 700);
}

/* ---------- Succès ---------- */
let achFilter = 'all';
function renderAch() {
  const list = $('ach-list');
  list.innerHTML = '';
  const doneN = ACHIEVEMENTS.filter((a) => SAVE.ach[a.id]).length, won = ACHIEVEMENTS.filter((a) => SAVE.ach[a.id]).reduce((n, a) => n + a.gems, 0);
  const top = document.createElement('div'); top.className = 'v-top';
  top.innerHTML = '<div class="v-big"><b>' + doneN + '</b><small>/ ' + ACHIEVEMENTS.length + '</small></div><div class="v-meter"><span>Succès accomplis</span><div class="bar"><i style="width:' + (doneN / ACHIEVEMENTS.length * 100) + '%"></i></div></div><div class="v-won">+' + won + ' ' + GEM + '<small>gagnées</small></div>';
  list.appendChild(top);
  const f = document.createElement('div'); f.className = 'tabs v-filter';
  for (const [k, t] of [['all', 'Tous'], ['todo', 'En cours'], ['done', 'Accomplis']]) {
    const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'tab' + (achFilter === k ? ' on' : ''); bt.textContent = t;
    bt.addEventListener('click', () => { achFilter = k; SFX.play('click'); renderAch(); });
    f.appendChild(bt);
  }
  list.appendChild(f);
  const grid = document.createElement('div'); grid.className = 'v-grid medals';
  for (const a of ACHIEVEMENTS) {
    const done = !!SAVE.ach[a.id], cur = Math.min(a.prog(SAVE), a.goal), pc = Math.round(cur / a.goal * 100);
    if ((achFilter === 'todo' && done) || (achFilter === 'done' && !done)) continue;
    const m = document.createElement('div'); m.className = 'medal' + (done ? ' done' : '');
    m.style.setProperty('--p', pc);
    m.innerHTML = '<div class="m-ring"><div class="m-core"></div></div><h4></h4><p></p><span class="m-rw"></span>';
    m.querySelector('.m-core').innerHTML = done ? ico('coupe') : pc + '%';
    m.querySelector('h4').textContent = a.name;
    m.querySelector('p').textContent = a.desc + (done ? '' : ' (' + cur + '/' + a.goal + ')');
    m.querySelector('.m-rw').innerHTML = '+' + a.gems + ' ' + GEM;
    grid.appendChild(m);
  }
  list.appendChild(grid);
}
/* ---------- Grimoire des fusions : index à gauche, page de la recette à droite ---------- */
let recFilter = 'all', recSel = null, recStar = 0, recTower = null;
const HTRAITS = Object.assign({}, TRAITS, {
  freeze: ['Gel', (v) => v + ' s'], thunder: ['Tonnerre', (v) => 'tous les ' + v + ' tirs'], aura: ['Aura', (v) => '+' + Math.round(v * 100) + ' % cadence'],
  extraRays: ['Rayons', (v) => '+' + v], stun: ['Paralysie', (v) => v + ' s'], hits: ['Coups', (v) => v], cone: ['Cône', () => 'oui'], cloud: ['Nuage', () => 'se reforme'],
  slowTime: ['Ralenti', (v) => v + ' s'],
});
function hybridMax() {
  const m = { dmg: 1, rate: 1, range: 1, dps: 1 };
  for (const h of Object.values(CONFIG.hybrids)) for (const s of [h.stats3, h.stats, h.stats5]) if (s && s.damage) { m.dps = Math.max(m.dps, statDps(s)); m.dmg = Math.max(m.dmg, s.damage); m.rate = Math.max(m.rate, 1 / s.rate); m.range = Math.max(m.range, s.range); }
  return m;
}
function recipeReady(h) { return towerUnlocked(h.a) && towerUnlocked(h.b); }
function recOrb(type, size, level, cls) {
  const o = document.createElement('div'); o.className = 'gr-orb' + (cls ? ' ' + cls : ''); o.style.setProperty('--oc', (CONFIG.towers[type] || CONFIG.hybrids[type]).color);
  const cv = document.createElement('canvas'); o.appendChild(cv); drawIcon(cv, type, size, level); return o;
}
function renderRecipes() {
  const list = $('recipe-list');
  list.innerHTML = '';
  const ids = Object.keys(CONFIG.hybrids), H = CONFIG.hybrids;
  const known = ids.filter((id) => SAVE.recipes[id]).length, ready = ids.filter((id) => !SAVE.recipes[id] && recipeReady(H[id])).length;
  $('recipe-count').textContent = known + '/' + ids.length;
  const top = document.createElement('div'); top.className = 'gr-top';
  top.innerHTML = '<div class="gr-prog">' + bxBar(known / ids.length, known + ' / ' + ids.length + ' recettes') + '</div><p>' +
    (known === ids.length ? 'Grimoire complet : tu maîtrises toutes les fusions !' : 'Chaque première fusion rapporte <b>' + CONFIG.recipeGems + '</b> ' + GEM + '. ' + (ready ? '<b>' + ready + '</b> recette' + (ready > 1 ? 's' : '') + ' à ta portée : tu possèdes déjà les deux tours.' : 'Débloque de nouvelles tours au Bazar pour ouvrir d’autres pages.')) + '</p>';
  list.appendChild(top);
  const f = document.createElement('div'); f.className = 'bx-filter';
  for (const [k, t] of [['all', 'Toutes'], ['seen', 'Découvertes'], ['new', 'Mystères'], ['ready', 'À ma portée']]) {
    const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'pill' + (recFilter === k ? ' on' : ''); bt.textContent = t;
    bt.addEventListener('click', () => { recFilter = k; SFX.play('click'); renderRecipes(); });
    f.appendChild(bt);
  }
  list.appendChild(f);
  const ing = document.createElement('div'); ing.className = 'gr-ing'; ing.innerHTML = '<span>Ingrédient :</span>';
  for (const t of [...new Set(ids.flatMap((id) => [H[id].a, H[id].b]))]) {
    const b = document.createElement('button'); b.type = 'button'; b.className = recTower === t ? 'on' : ''; b.title = CONFIG.towers[t].name; b.style.setProperty('--oc', CONFIG.towers[t].color);
    b.innerHTML = '<canvas></canvas>'; drawIcon(b.querySelector('canvas'), t, 30, 3);
    b.addEventListener('click', () => { recTower = recTower === t ? null : t; SFX.play('click'); renderRecipes(); });
    ing.appendChild(b);
  }
  list.appendChild(ing);
  const vis = ids.filter((id) => {
    const h = H[id], seen = !!SAVE.recipes[id];
    if ((recFilter === 'seen' && !seen) || (recFilter === 'new' && seen) || (recFilter === 'ready' && (seen || !recipeReady(h)))) return false;
    return !recTower || h.a === recTower || h.b === recTower;
  });
  if (!vis.length) { list.insertAdjacentHTML('beforeend', '<p class="bx-empty">Aucune recette ne correspond à ce filtre.</p>'); return; }
  if (!recSel || !vis.includes(recSel)) { recSel = vis.find((id) => !SAVE.recipes[id] && recipeReady(H[id])) || vis[0]; recStar = 0; }
  const book = document.createElement('div'); book.className = 'gr-book'; list.appendChild(book);
  const idx = document.createElement('div'); idx.className = 'gr-index'; book.appendChild(idx);
  for (const id of vis) {
    const h = H[id], seen = !!SAVE.recipes[id], rdy = !seen && recipeReady(h);
    const r = document.createElement('button'); r.type = 'button'; r.className = 'gr-row' + (seen ? ' seen' : '') + (rdy ? ' rdy' : '') + (id === recSel ? ' sel' : '');
    r.style.setProperty('--ca', CONFIG.towers[h.a].color);
    r.appendChild(recOrb(h.a, 34, 3)); r.insertAdjacentHTML('beforeend', '<i>+</i>'); r.appendChild(recOrb(h.b, 34, 3)); r.insertAdjacentHTML('beforeend', '<i>⇒</i>');
    if (seen) r.appendChild(recOrb(id, 40, 4, 'res')); else r.insertAdjacentHTML('beforeend', '<div class="gr-orb res q">?</div>');
    r.insertAdjacentHTML('beforeend', '<span></span>');
    r.querySelector('span').textContent = seen ? h.name : (rdy ? 'À tenter !' : '???');
    r.addEventListener('click', () => { recSel = id; recStar = 0; SFX.play('page'); renderRecipes(); });
    idx.appendChild(r);
  }
  book.appendChild(renderRecipePage(recSel));
}
function renderRecipePage(id) {
  const h = CONFIG.hybrids[id], A = CONFIG.towers[h.a], B = CONFIG.towers[h.b], seen = !!SAVE.recipes[id];
  const pg = document.createElement('div'); pg.className = 'gr-page' + (seen ? ' seen' : ''); pg.style.setProperty('--hc', h.color);
  pg.innerHTML = '<div class="gr-head"><div class="gr-big"></div><div><h4></h4><em></em><p></p></div></div><div class="gr-eq"></div><div class="gr-stars"></div><div class="bx-bars"></div><div class="chips bx-traits"></div><div class="gr-tip"></div>';
  const big = pg.querySelector('.gr-big');
  if (seen) big.appendChild(recOrb(id, 96, 3 + recStar)); else big.textContent = '?';
  pg.querySelector('h4').textContent = seen ? h.name : 'Hybride mystère';
  const st = pg.querySelector('em'); st.textContent = seen ? 'Découvert ✓' : 'À découvrir · +' + CONFIG.recipeGems + ' gemmes';
  pg.querySelector('p').textContent = seen ? h.description : 'Tu connais les ingrédients, pas encore le résultat. Fusionne-les en partie pour le révéler.';
  const eq = pg.querySelector('.gr-eq');
  for (const [t, d] of [[h.a, A], [h.b, B]]) {
    const own = towerUnlocked(t), c = document.createElement('div'); c.className = 'gr-ingr' + (own ? ' own' : '');
    c.appendChild(recOrb(t, 56, 3)); c.insertAdjacentHTML('beforeend', '<b></b><small></small>');
    c.querySelector('b').textContent = d.name; c.querySelector('small').textContent = own ? 'Possédée ✓' : 'Bazar · ' + d.unlock + ' gemmes';
    eq.appendChild(c); if (t === h.a) eq.insertAdjacentHTML('beforeend', '<i>+</i>');
  }
  eq.insertAdjacentHTML('beforeend', '<i>⇒</i>');
  const res = document.createElement('div'); res.className = 'gr-ingr res' + (seen ? ' own' : '');
  if (seen) res.appendChild(recOrb(id, 56, 3 + recStar)); else res.insertAdjacentHTML('beforeend', '<div class="gr-orb res q">?</div>');
  res.insertAdjacentHTML('beforeend', '<b></b><small>Niveau 3 à 5 ★ requis</small>'); res.querySelector('b').textContent = seen ? h.name : '???';
  eq.appendChild(res);
  const stars = pg.querySelector('.gr-stars'), bars = pg.querySelector('.bx-bars'), tr = pg.querySelector('.bx-traits');
  if (seen) {
    [['stats3', 'Niveaux 3 + 3'], ['stats', 'Niveaux 4 + 4'], ['stats5', 'Niveaux 5 + 5']].forEach(([k, lab], i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = i === recStar ? 'on' : ''; b.innerHTML = '<span>' + '★'.repeat(i + 1) + '</span><small>' + lab + '</small>';
      b.addEventListener('click', () => { recStar = i; SFX.play('click'); renderRecipes(); }); stars.appendChild(b);
    });
    const S0 = [h.stats3 || h.stats, h.stats, h.stats5 || h.stats], s = S0[recStar], p = recStar ? S0[recStar - 1] : null, M = hybridMax();
    const rows = s.damage ? [['Dégâts', s.damage, s.damage / M.dmg, String(Math.round(s.damage))], ['Cadence', 1 / s.rate, (1 / s.rate) / M.rate, (1 / s.rate).toFixed(1) + ' / s'], ['Portée', s.range, s.range / M.range, (Math.round(s.range * 10) / 10) + ' cases'], ['Dégâts / s', statDps(s), statDps(s) / M.dps, fmtNum(statDps(s))]] : [];
    const prow = p && p.damage ? [p.damage, 1 / p.rate, p.range, statDps(p)] : [];
    bars.innerHTML = rows.map(([n, v, pct, txt], i) => '<div class="bx-bar"><span>' + n + '</span><div class="bar"><i style="width:' + Math.max(4, Math.min(100, Math.round(pct * 100))) + '%"></i></div><b>' + txt + (prow[i] && v > prow[i] ? '<i class="up">▲</i>' : '') + '</b></div>').join('');
    for (const k of Object.keys(HTRAITS)) if (s[k]) { const c = document.createElement('span'); c.className = 'chip'; c.innerHTML = HTRAITS[k][0] + ' <b></b>'; c.querySelector('b').textContent = HTRAITS[k][1](s[k]); tr.appendChild(c); }
    if (!tr.children.length) tr.hidden = true;
  } else { stars.hidden = true; bars.innerHTML = '<p class="gr-lock">' + ico('cadenas') + ' Caractéristiques et niveaux révélés à la première fusion.</p>'; tr.hidden = true; }
  pg.querySelector('.gr-tip').innerHTML = 'Comment faire : <b>glisse</b> une tour de niveau 3, 4 ou 5 sur une autre, de même niveau et de type différent. Le niveau de l’hybride (★1 à ★3) suit celui des ingrédients.';
  return pg;
}

/* ---------- Fin de partie ---------- */
function showEnd(r) {
  const title = $('end-title');
  title.textContent = r.daily && r.win ? 'Défi réussi !' : r.win ? 'Victoire !' : r.endless ? 'Fin de la partie' : 'Défaite…';
  title.className = r.win ? 'win' : 'lose'; $('screen-end').classList.toggle('gagne', !!r.win);
  document.querySelectorAll('#end-stars i').forEach((el, i) => { el.className = r.win && i < r.stars ? 'on' : ''; });
  $('end-stars').hidden = r.endless;
  $('end-text').textContent = r.win
    ? 'Le château a tenu ' + WORLD.waves + ' vagues avec ' + S.lives + ' vie' + (S.lives > 1 ? 's' : '') + ' restante' + (S.lives > 1 ? 's' : '') + '.'
    : r.endless ? 'Tu as survécu à ' + r.wavesDone + ' vague' + (r.wavesDone > 1 ? 's' : '') + ' dans le Vide.'
    : 'Les ennemis ont percé tes défenses à la vague ' + S.wave + '.';
  if (S.tier) $('end-text').textContent += ' (Mode ' + S.T.name + ')';
  $('end-score').textContent = r.score;
  $('end-gems').innerHTML = '+' + r.gemsRun + ' ' + GEM;
  $('end-bonus').innerHTML = '+' + r.gemsBonus + ' ' + GEM;
  $('end-bonus-li').hidden = !r.win;
  $('best-end').textContent = r.endless ? 'vague ' + r.best : r.best;
  $('new-record').hidden = !r.isRecord;
  const next = WORLD_IDX + 1;
  $('btn-next').hidden = !(r.win && !r.daily && next < CONFIG.worlds.length && worldUnlocked(next));
  setTimeout(() => {
    show('end');
    if (r.win) for (let i = 0; i < r.stars; i++) setTimeout(() => SFX.play('star'), 300 + i * 350);
  }, 700);
}

/* =====================================================================
   FLUX DE JEU
   ===================================================================== */
function applyMusic() {
  const menu = $('app').classList.contains('in-menu');
  SFX.music(SAVE.audio.musicOn, menu ? 'menu' : WORLD.theme);
  SFX.mood(menu ? 'menu' : 'build');
}
function refreshFxLabels() {
  const rd = FX.reduced, sh = !(SAVE.fx.shake === false);
  for (const id of ['btn-fx2', 'btn-fx3']) { btnText($(id), 'etincelles', 'Effets : ' + (rd ? 'réduits' : 'complets')); $(id).classList.toggle('off', rd); }
  for (const id of ['btn-shake2', 'btn-shake3']) { btnText($(id), 'secousse', 'Secousses : ' + (sh && !rd ? 'oui' : 'non')); $(id).disabled = rd; $(id).classList.toggle('off', !(sh && !rd)); }
}
function toggleFx() { SAVE.fx.reduced = !SAVE.fx.reduced; saveSoon(); SFX.play('click'); if (typeof buildBackground === 'function') buildBackground(); refreshFxLabels(); }
function toggleShake() { SAVE.fx.shake = SAVE.fx.shake === false; saveSoon(); SFX.play('click'); refreshFxLabels(); }
// Coupe ou rétablit tout le son d'un geste (bouton du HUD)
function cycleSound() {
  const on = !audioOn();
  SAVE.audio.musicOn = on; SAVE.audio.sfxOn = on;
  saveSoon(); SFX.ensure(); SFX.apply(); applyMusic(); SFX.play('click');
  updateHud(); refreshSoundLabels();
}
/* ---------- Réglages audio ---------- */
let audioFrom = 'menu';
const VOL_KEYS = ['master', 'music', 'sfx'];
function renderAudio() {
  for (const k of VOL_KEYS) { const r = $('vol-' + k); r.value = Math.round(SAVE.audio[k] * 100); r.nextElementSibling.textContent = r.value + ' %'; r.style.setProperty('--v', r.value + '%'); }
  btnText($('btn-music-on'), SAVE.audio.musicOn ? 'son' : 'muet', 'Musique : ' + (SAVE.audio.musicOn ? 'activée' : 'coupée'));
  btnText($('btn-sfx-on'), SAVE.audio.sfxOn ? 'son' : 'muet', 'Effets sonores : ' + (SAVE.audio.sfxOn ? 'activés' : 'coupés'));
  $('btn-music-on').classList.toggle('off', !SAVE.audio.musicOn); $('btn-sfx-on').classList.toggle('off', !SAVE.audio.sfxOn);
}
function openAudio() { audioFrom = currentScreen === 'pause' ? 'pause' : 'menu'; show('audio'); }
function initAudioUi() {
  for (const k of VOL_KEYS) {
    const r = $('vol-' + k);
    r.addEventListener('input', () => { SAVE.audio[k] = r.value / 100; r.nextElementSibling.textContent = r.value + ' %'; SFX.ensure(); SFX.apply(); saveSoon(); });
    r.addEventListener('change', () => { if (k !== 'music') SFX.play(k === 'sfx' ? 'coin' : 'click'); });
  }
  $('btn-music-on').addEventListener('click', () => { SAVE.audio.musicOn = !SAVE.audio.musicOn; saveSoon(); SFX.ensure(); SFX.apply(); applyMusic(); SFX.play('click'); renderAudio(); updateHud(); });
  $('btn-sfx-on').addEventListener('click', () => { SAVE.audio.sfxOn = !SAVE.audio.sfxOn; saveSoon(); SFX.ensure(); SFX.apply(); SFX.play('click'); renderAudio(); updateHud(); });
  $('btn-audio-back').addEventListener('click', () => { SFX.play('click'); show(audioFrom); });
  $('btn-sound2').addEventListener('click', () => { SFX.play('click'); openAudio(); });
  $('btn-sound3').addEventListener('click', () => { SFX.play('click'); openAudio(); });
  // Survol des éléments interactifs (souris uniquement : pas de survol au tactile)
  let lastHover = null;
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || !e.target.closest) return;
    const b = e.target.closest('button:not(:disabled), .card, .k, .hcard, .dtile, .tcard, .hpick, .medal, .world');
    if (b && b !== lastHover) SFX.play('hover');
    lastHover = b;
  }, { passive: true });
}

let CUR_TIER = 0;
function startRun(i, daily, forceTuto, tier) {
  if (!heroUnlocked(SAVE.hero)) SAVE.hero = 'knight';
  hideScreens();
  $('app').classList.remove('in-menu');
  CUR_TIER = daily ? 0 : (tier || 0);
  const tuto = !daily && i === 0 && (forceTuto || (!SAVE.tuto && !SAVE.seenHow));
  newGame(i, false, daily ? { daily, seed: daily.seed } : { tier: CUR_TIER });
  S.deck = (daily || tuto) ? null : getDeck(); refreshShop();
  if (tuto) S.T = CONFIG.neutralTier;                 // le tutoriel garde la difficulté d'origine
  if (CUR_TIER) toast('Mode ' + CONFIG.tiers[CUR_TIER].name + ' : ennemis plus nombreux et plus résistants', 'warn');
  const tb = $('tier-badge'); tb.hidden = !CUR_TIER; if (CUR_TIER) { tb.textContent = CONFIG.tiers[CUR_TIER].name; tb.style.background = CONFIG.tiers[CUR_TIER].color; }
  resize(); buildBackground();
  if (repaintHeroCard) repaintHeroCard();
  applyMusic();
  if (tuto) startTuto();
  else if (!SAVE.seenHow) { S.paused = true; show('how'); updateHud(); }
}

function toMenu() {
  S && (S.paused = false);
  const idx = S ? WORLD_IDX : 0;
  $('tier-badge').hidden = true;
  newGame(Math.min(idx, 3), true);
  resize(); buildBackground();
  $('app').classList.add('in-menu');
  applyMusic();
  show('menu');
}

function openPause() {
  if (!S || S.demo || (S.mode !== 'build' && S.mode !== 'wave')) return;
  if (currentScreen && currentScreen !== 'pause') return;     // un autre écran (aide, vague risquée…) est déjà ouvert
  S.paused = true; drag = null; updateHud(); show('pause'); refreshSoundLabels();
}
function closePause() { if (S) S.paused = false; hideScreens(); updateHud(); }

/* =====================================================================
   SOURIS & TACTILE
   ===================================================================== */
const DRAG_THRESHOLD = 6;
const TOUCH_LIFT = 0.85;

function toLogical(clientX, clientY, lift = 0) {
  const r = canvas.getBoundingClientRect();
  const vx = ((clientX - r.left) / r.width) * VW;
  const vy = ((clientY - r.top) / r.height) * VH - lift * TILE;
  const mx = ROT ? vy : vx, my = ROT ? H - vx : vy;
  return { x: mx / TILE, y: my / TILE, inside: clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom };
}

function onShopDown(e, type) {
  if (!canPlay() || (drag && drag.moved)) return;     // un autre doigt glisse déjà quelque chose
  e.preventDefault();
  hideInfo(); S.casting = null; refreshSpells();
  SFX.play('click');
  drag = { kind: 'shop', type, startX: e.clientX, startY: e.clientY, moved: false, touch: e.pointerType !== 'mouse', pointerId: e.pointerId };
}

function onCanvasDown(e) {
  if (!canPlay() || (drag && drag.moved)) return;
  e.preventDefault();
  const p = toLogical(e.clientX, e.clientY);
  if (S.casting) {
    if (p.inside && castSpell(S.casting, p.x, p.y)) S.casting = null;
    refreshSpells();
    return;
  }
  const tx = Math.floor(p.x), ty = Math.floor(p.y);
  if (!inGrid(tx, ty)) return;
  const t = S.grid[ty][tx];
  if (!t && isBlocked(tx, ty)) {                        // obstacle : deux touches pour le casser (évite les clics par erreur)
    const key = tx + ',' + ty, c = breakCost();
    if (S.breakAsk === key) {
      const r = breakBlock(tx, ty); S.breakAsk = null;
      if (r.ok) { SFX.play('casse', tx, ty); toast('Obstacle cassé (−' + r.cost + ' or) : la case est libre', 'merge'); updateHud(); refreshShop(); }
      else { SFX.play('error'); toast(r.reason || 'Impossible', 'warn'); }
    } else { S.breakAsk = key; toast('Casser cet obstacle ? Touche-le encore (' + c + ' or)', 'warn'); }
    return;
  }
  S.breakAsk = null;
  if (S.armed === 'hero') {
    if (applyDrop({ kind: 'hero' }, tx, ty)) S.armed = null;
    else if (t) { S.armed = null; showInfo(t); }
    refreshShop();
    return;
  }
  if (S.armed) {
    if (applyDrop({ kind: 'shop', type: S.armed }, tx, ty)) {
      if (S.gold < CONFIG.towers[S.armed].cost) S.armed = null;
    } else if (t) { S.armed = null; showInfo(t); }
    refreshShop();
    return;
  }
  if (t && t.isHero) drag = { kind: 'hero', tower: t, startX: e.clientX, startY: e.clientY, moved: false, touch: e.pointerType !== 'mouse', pointerId: e.pointerId };
  else if (t) drag = { kind: 'tower', tower: t, startX: e.clientX, startY: e.clientY, moved: false, touch: e.pointerType !== 'mouse', pointerId: e.pointerId };
  else hideInfo();
}

function onPointerMove(e) {
  if (S && S.casting) { const p = toLogical(e.clientX, e.clientY); S.cursor = p.inside ? p : null; }
  if (!drag || e.pointerId !== drag.pointerId) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > DRAG_THRESHOLD) {
    drag.moved = true; S.armed = null; hideInfo(); refreshShop();
  }
  if (drag.moved) {
    e.preventDefault();
    const p = toLogical(e.clientX, e.clientY, drag.touch ? TOUCH_LIFT : 0);
    drag.gx = p.x; drag.gy = p.y;
    drag.tx = Math.floor(p.x); drag.ty = Math.floor(p.y);
    drag.inside = p.inside;
  }
}

function onPointerUp(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  const d = drag;
  drag = null;
  if (!canPlay()) return;
  if (!d.moved) {
    if (d.kind === 'hero') {
      if (d.fromShop) { S.armed = S.armed === 'hero' ? null : 'hero'; if (S.armed) toast('Touche une case pour placer le gardien'); refreshShop(); }
      else { SFX.play('click'); showInfo(S.hero); }
    } else if (d.kind === 'shop') {
      const def = CONFIG.towers[d.type];
      S.armed = S.armed === d.type ? null : d.type;
      if (S.armed && S.gold < def.cost) { S.armed = null; toast('Pas assez d\'or', 'warn'); SFX.play('error'); }
      else if (S.armed) toast('Touche une case pour construire');
      refreshShop();
    } else { SFX.play('click'); showInfo(d.tower); }
    return;
  }
  if (d.inside) applyDrop(d, d.tx, d.ty);
}
function onPointerCancel(e) { if (drag && e.pointerId === drag.pointerId) drag = null; }

/* =====================================================================
   BOUCLE PRINCIPALE & DÉMARRAGE
   ===================================================================== */
let last = performance.now();
const STEP = 1 / 60;
let acc = 0;
// Téléphone un peu lent : propose automatiquement les effets réduits (une seule fois)
let slowMs = 0, slowN = 0, slowL = 0;
// Mesure la fluidité en partie. Sous ~33 images/s pendant 1,5 s, on allège d'un palier, du moins au plus visible :
// 1 = dessin moins fin, 2 = sans éclairage des modèles, 3 = dessin encore moins fin, puis « effets réduits » (une seule fois).
// Le palier est retenu 3 jours (SAVE.fx.palier) : la partie suivante démarre déjà fluide, puis l'appareil a une nouvelle chance.
const PALIERS_MS = 3 * 864e5;
function appliquerPalier() {
  const p = SAVE.fx.palier, dpr = window.devicePixelRatio || 1;
  RES_MAX = p >= 3 ? 1.2 : p >= 1 ? 1.5 : 2; LUM.ok = p < 2;
  if (dpr > 1.2) resize();
}
function watchPerf(dt) {
  if (SAVE.fx.reduced || document.hidden || !S || S.demo || S.paused || dt <= 0) return;
  slowMs += dt; slowN++; if (dt > 0.03) slowL++;
  if (slowMs < 1.5) return;
  const lent = slowL / slowN > 0.6, dpr = window.devicePixelRatio || 1;      // la majorité des images : un à-coup isolé ne compte pas
  slowMs = 0; slowN = slowL = 0;
  if (!lent) return;
  let p = SAVE.fx.palier + 1;
  if (p === 1 && dpr <= 1.5) p = 2;
  if (p === 3 && dpr <= 1.2) p = 4;
  if (p <= 3) { SAVE.fx.palier = p; SAVE.fx.palierA = Date.now(); saveSoon(); appliquerPalier(); }
  else if (!SAVE.fx.autoAsked) {
    SAVE.fx.autoAsked = true; SAVE.fx.reduced = true; saveSoon(); buildBackground(); refreshFxLabels();
    toast('Effets réduits activés pour fluidifier le jeu (modifiable dans Pause)', 'warn');
  }
}
// Une erreur dans une image ne doit jamais arrêter la boucle : on la signale et on continue
let frameErrors = 0;
function frame(now) {
  requestAnimationFrame(frame);
  try { step(now); } catch (e) {
    frameErrors++;
    if (frameErrors <= 3) { console.error(e); showError(e); }
    // L'image a pu s'arrêter entre save() et restore() : on remet le canvas à zéro (échelle comprise)
    try { canvas.width = canvas.width; resize(); } catch (e2) { /* rien */ }
  }
}
// Temps minimal entre deux images dessinées : pleine vitesse en partie, 30 images/s au menu,
// presque rien quand un écran couvre la carte (le téléphone chauffe moins)
function pauseDessin() { return !currentScreen ? 0 : currentScreen === 'menu' || currentScreen === 'end' ? 30 : 500; }
let dessinA = 0;
function step(now) {
  const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
  last = now;
  const couvert = pauseDessin();
  if (S && !S.paused && couvert < 500 && (S.mode === 'menu' || S.mode === 'build' || S.mode === 'wave' || S.mode === 'victory' || S.mode === 'defeat')) {
    acc += dt * S.speed;
    let n = 0;
    while (acc >= STEP && n++ < 16) { update(STEP); acc -= STEP; }
    if (n >= 16) acc = 0;
  }
  if (now - dessinA >= couvert) { dessinA = now; render(); }
  else return;
  if (currentScreen === 'menu') drawMenuMascots($('menu-mascots'), now / 1000);
  if (S && !S.demo) { tickSpells(); tickTuto(); tickCardOffer(); }
  tickWaveBar();
  watchPerf(dt);
}

// Onglet en arrière-plan : requestAnimationFrame s'arrête, la partie continue donc grâce à un minuteur
// (le navigateur le ralentit à ~1 s : on rattrape le temps écoulé, sans dessin)
setInterval(() => {
  if (!document.hidden || !S || S.paused) return;
  if (!(S.mode === 'build' || S.mode === 'wave')) return;
  const now = performance.now(), dt = Math.min(5, Math.max(0, (now - last) / 1000));
  last = now;
  let n = 0, t = dt * S.speed;
  while (t >= STEP && n++ < 1500) { update(STEP); t -= STEP; }
  acc = 0;
}, 250);

// Perte du contexte graphique : le navigateur efface les canvas et remet leur transformation à zéro.
// On recalcule la mise à l'échelle et on redessine le fond et les icônes de la boutique.
function recoverCanvases() {
  if (!S) return;
  SHADOW_SPRITE = null; lumReset(); socReset();   // petites images en cache (ombre, lueurs, socles) : à refaire elles aussi
  canvas.width = canvas.width;     // remet le contexte à zéro avant de réappliquer l'échelle
  resize(); buildBackground();
  const ctx2 = canvas.getContext('2d'); ctx2.globalAlpha = 1; ctx2.globalCompositeOperation = 'source-over';
  for (const cv of document.querySelectorAll('#shop-cards canvas')) if (cv.oncontextrestored) cv.oncontextrestored();
  THUMBS.length = 0;               // miniatures des mondes : regénérées à la prochaine ouverture
}

function init() {
  poserMatieres();
  { const tb = document.createElement('div'); tb.id = 'tier-badge'; tb.hidden = true; document.body.appendChild(tb); }
  if (TEST_MODE) { const b = document.createElement('div'); b.textContent = 'MODE TEST : tous les mondes débloqués'; b.style.cssText = 'position:fixed;left:50%;bottom:6px;transform:translateX(-50%);z-index:9999;padding:3px 12px;border-radius:12px;background:#ffcb3d;color:#4a2600;font:900 .72rem sans-serif;border:2px solid #2a1d3f;pointer-events:none'; document.body.appendChild(b); }
  buildShop();
  buildSpells();
  newGame(0, true);
  if (Date.now() - SAVE.fx.palierA > PALIERS_MS) SAVE.fx.palier = 0;
  if (SAVE.fx.palier) appliquerPalier();
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 200));
  if (window.ResizeObserver) new ResizeObserver(resize).observe($('stage'));

  canvas.addEventListener('pointerdown', onCanvasDown);
  window.addEventListener('pointermove', onPointerMove, { passive: false });
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerCancel);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  $('btn-go').addEventListener('click', () => { SFX.play('click'); show('worlds'); });
  $('btn-open-shop').addEventListener('click', () => { SFX.play('click'); show('shop'); });
  $('btn-open-heroes').addEventListener('click', () => { SFX.play('click'); renderHeroes(); show('heroes'); });
  $('btn-open-ach').addEventListener('click', () => { SFX.play('click'); show('ach'); });
  $('btn-open-recipes').addEventListener('click', () => { SFX.play('click'); show('recipes'); });
  $('btn-open-how').addEventListener('click', () => { SFX.play('click'); show('how'); });
  $('btn-news').addEventListener('click', () => { SFX.play('click'); show('news'); });
  $('btn-how-ok').addEventListener('click', () => {
    SAVE.seenHow = true; saveSoon(); SFX.play('click');
    if (S && !S.demo) { S.paused = false; hideScreens(); updateHud(); } else show('menu');
  });
  document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => { SFX.play('click'); show(currentScreen === 'tier' ? 'worlds' : 'menu'); }));
  document.querySelectorAll('#screen-shop .tab').forEach((t) => t.addEventListener('click', () => { shopTab = t.dataset.tab; SFX.play('click'); renderShop(); }));
  $('btn-daily').addEventListener('click', () => {
    const r = claimDaily();
    if (r) { SFX.play('gem'); toast('Cadeau du jour : +' + r.gems + ' gemmes (série ' + r.streak + ')', 'gem'); refreshMenu(); }
  });
  $('btn-challenge').addEventListener('click', () => {
    SFX.play('click'); const c = dailyChallenge(todayKey());
    startRun(c.world, c);
    toast('Défi du jour : ' + c.rule.name + ' — ' + c.rule.desc, 'warn');
  });
  $('coach-skip').addEventListener('click', () => { SFX.play('click'); endTuto(); });
  $('coach-ok').addEventListener('click', () => { SFX.play('click'); endTuto(); });
  $('btn-tuto').addEventListener('click', () => { SFX.play('click'); startRun(0, null, true); });
  const toggleFull = () => {
    SFX.play('click');
    const el = document.documentElement;
    if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
  };
  const fsOk = !!document.documentElement.requestFullscreen;
  for (const id of ['btn-full', 'btn-full3']) { $(id).addEventListener('click', toggleFull); if (!fsOk) $(id).hidden = true; }
  document.addEventListener('fullscreenchange', () => setTimeout(resize, 100));
  $('btn-fx2').addEventListener('click', toggleFx); $('btn-fx3').addEventListener('click', toggleFx);
  $('btn-shake2').addEventListener('click', toggleShake); $('btn-shake3').addEventListener('click', toggleShake);
  refreshFxLabels();
  $('btn-sound').addEventListener('click', cycleSound);
  initAudioUi();

  $('btn-dps').addEventListener('click', () => { const p = $('dps-panel'); p.hidden = !p.hidden; $('btn-dps').setAttribute('aria-expanded', String(!p.hidden)); updateHud(); });
  $('btn-skip').addEventListener('click', () => { if (skipWave()) { SFX.play('clear'); refreshShop(); } });
  $('btn-wave').addEventListener('click', () => { SFX.play('click'); requestWave(); });
  $('btn-risk-no').addEventListener('click', () => { SFX.play('click'); chooseWave(false); });
  $('btn-risk-yes').addEventListener('click', () => { SFX.play('click'); chooseWave(true); });
  $('btn-prep-go').addEventListener('click', () => { SFX.play('depart'); startRun(prepWorld, null, false, prepTier); });
  $('btn-risk-cancel').addEventListener('click', () => { SFX.play('click'); S.paused = false; hideScreens(); updateHud(); });
  $('btn-speed').addEventListener('click', () => { if (!S) return; S.speed = S.speed >= 5 ? 1 : S.speed + 1; SFX.play('click'); updateHud(); });
  $('btn-auto').addEventListener('click', () => { if (!S) return; S.auto = !S.auto; S.autoTimer = Math.min(S.autoTimer, 1); SFX.play('click'); updateHud(); });
  $('btn-pause').addEventListener('click', () => { if (S && S.cardOffer) return; SFX.play('click'); if (S && S.paused && currentScreen === 'pause') closePause(); else openPause(); });
  $('btn-reroll').addEventListener('click', () => {
    if (!S || !S.cardOffer || S.rerolled || SAVE.gems < CONFIG.rerollCost) return;
    SAVE.gems -= CONFIG.rerollCost; saveSoon();
    S.rerolled = true; S.cardOffer = offerCards();
    document.querySelectorAll('.gem-count').forEach((el) => { el.textContent = SAVE.gems; });
    SFX.play('click'); renderCards(); updateHud();
  });
  $('btn-resume').addEventListener('click', () => { SFX.play('click'); closePause(); });
  $('btn-restart').addEventListener('click', () => { SFX.play('click'); startRun(WORLD_IDX, S && S.daily, false, CUR_TIER); });
  $('btn-quit').addEventListener('click', () => {
    SFX.play('click');
    if (WORLD.waves === Infinity && S.wavesDone > 0) { S.paused = false; hideScreens(); endGame(false); } else toMenu();
  });

  $('btn-sell').addEventListener('click', () => { if (S && S.selected && canPlay()) sellTower(S.selected); });
  $('btn-mode').addEventListener('click', () => {
    const t = S && S.selected; if (!t) return;
    t.mode = t.mode === 'first' ? 'strong' : t.mode === 'strong' ? 'close' : 'first';
    SFX.play('click'); btnText($('btn-mode'), 'cible', 'Cible : ' + MODE_LABEL[t.mode]);
  });
  $('btn-close-info').addEventListener('click', hideInfo);

  $('btn-replay').addEventListener('click', () => startRun(WORLD_IDX, S && S.daily, false, CUR_TIER));
  $('btn-next').addEventListener('click', () => startRun(WORLD_IDX + 1));
  $('btn-end-shop').addEventListener('click', () => { toMenu(); show('shop'); });
  $('btn-end-menu').addEventListener('click', toMenu);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (currentScreen === 'pause') closePause();
      else if (currentScreen === 'risk') $('btn-risk-cancel').click();
      else if (currentScreen && currentScreen !== 'menu' && currentScreen !== 'end') show(S && !S.demo ? currentScreen : 'menu');
      else if (S) { S.armed = null; S.casting = null; refreshShop(); refreshSpells(); hideInfo(); }
      return;
    }
    if (!canPlay()) return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'enter') { e.preventDefault(); requestWave(); }
    else if (k === 'k') { if (skipWave()) { SFX.play('clear'); refreshShop(); } }
    else if (k === 'p') openPause();
    else if (k === 'f') $('btn-speed').click();
    else if (k === 'h') { if (S.hero) castHero(); else { S.armed = S.armed === 'hero' ? null : 'hero'; refreshShop(); } }
    else if (/^[0-9]$/.test(k)) {
      const type = TOWER_TYPES[(+k + 9) % 10];
      if (type && towerAllowed(type) && S.gold >= CONFIG.towers[type].cost) { S.armed = S.armed === type ? null : type; refreshShop(); }
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) recoverCanvases();     // au retour sur l'onglet, le navigateur a pu effacer les canvas
  });
  canvas.addEventListener('contextrestored', recoverCanvases);
  window.addEventListener('pageshow', (e) => { if (e.persisted) recoverCanvases(); });   // page ressortie du cache, pas au premier chargement
  window.addEventListener('pointerdown', function once() { applyMusic(); window.removeEventListener('pointerdown', once); });

  updateHud(); refreshShop(); refreshSpells();
  $('app').classList.add('in-menu');
  show('menu');
  requestAnimationFrame(frame);
  // Première image prête : l'écran d'ouverture s'efface, puis le jeu se range en mémoire pour les visites suivantes (sw.js)
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const d = $('demarrage'); if (d) { d.classList.add('fini'); setTimeout(() => d.remove(), 350); }
    if ('serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') setTimeout(() => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {}), 1500);
  }));
}

// Accès pour le débogage dans la console
window.TowerFusion = { CONFIG, SAVE: () => SAVE, get state() { return S; }, update, startWave, applyDrop, startRun, castSpell };

init();
