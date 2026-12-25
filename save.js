'use strict';

/* =====================================================================
   SAUVEGARDE (localStorage) : gemmes, améliorations, progression, succès
   ===================================================================== */
const SAVE_KEY = 'towerFusion.save.v2';
const OLD_BEST_KEY = 'towerFusion.bestScore';
let SAVE = null;

function defaultSave() {
  return {
    gems: 25,
    up: {},
    towers: { rapide: 1, explosive: 1, ralentissante: 1 },
    spells: { meteor: 2, freeze: 1, goldrain: 0, heal: 0 },
    worlds: {},
    stats: { kills: 0, merges: 0, wins: 0, bosses: 0, games: 0, lvl4: 0, lvl5: 0, ascTypes: {}, max5: 0, l5early: 0, l5night: 0, hero5: 0, hero5Types: {}, casts: 0, hyb3: 0, hyb5: 0 },
    ach: {},
    hero: 'knight',    // héros choisi
    newsSeen: '',      // id de la dernière actualité lue (pastille « non lu » du menu)
    deck: [],          // tours choisies pour jouer (6 au maximum ; vide = les premières possédées)
    heroes: {},        // héros achetés avec des gemmes
    recipes: {},       // recettes hybrides découvertes
    daily: { last: '', streak: 0, ch: null },   // ch : défi du jour { key, best, won }
    sound: 2,          // ancien réglage (2 = tout, 1 = bruitages, 0 = muet), gardé pour migrer les anciennes sauvegardes
    audio: { master: 0.8, music: 0.7, sfx: 0.9, musicOn: true, sfxOn: true },   // réglages audio
    fx: { reduced: false, shake: true, autoAsked: false, palier: 0, palierA: 0 },   // effets visuels
    seenHow: false,
    tuto: false,       // tutoriel terminé ou passé
  };
}

function loadSave() {
  const d = defaultSave();
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { raw = null; }
  SAVE = d;
  if (raw && typeof raw === 'object') {
    for (const k of Object.keys(d)) {
      if (raw[k] === undefined) continue;
      SAVE[k] = (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) ? Object.assign({}, d[k], raw[k]) : raw[k];
    }
    if (raw.audio === undefined && typeof raw.sound === 'number') { SAVE.audio.sfxOn = raw.sound >= 1; SAVE.audio.musicOn = raw.sound >= 2; }   // migration de l'ancien réglage
  } else {
    // Migration : ancien meilleur score
    try {
      const old = parseInt(localStorage.getItem(OLD_BEST_KEY), 10);
      if (old) SAVE.worlds.prairie = { stars: 0, best: old };
    } catch (e) { /* rien */ }
  }
}

let saveTimer = 0;
function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 250); }
function saveNow() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* stockage indisponible */ }
}

const upLevel = (id) => SAVE.up[id] || 0;
const upBonus = (id) => upLevel(id) * CONFIG.upgrades[id].per;
const worldRec = (id) => SAVE.worlds[id] || (SAVE.worlds[id] = { stars: 0, best: 0 });
function addGems(n) { SAVE.gems = Math.max(0, SAVE.gems + n); saveSoon(); }
// Mode test : ouvrir index.html?test débloque tous les mondes (la sauvegarde n'est pas modifiée)
const TEST_MODE = /[?&]test(=1|=true)?(&|$)/.test(location.search);
// Niveaux de difficulté finis : 0 aucun, 1 Normal, 2 Difficile, 3 Cauchemar (anciennes sauvegardes : Normal fini si une étoile)
function tierCleared(id) { const r = SAVE.worlds[id] || {}; return r.tier || (r.stars > 0 ? 1 : 0); }
function tierUnlocked(i, t) {
  const w = CONFIG.worlds[i];
  if (!worldUnlocked(i) || (t > 0 && w.waves === Infinity)) return false;
  return TEST_MODE || t === 0 || tierCleared(w.id) >= t;
}
// Le mode infini (Le Vide) est ouvert d'emblée ; les autres mondes se débloquent à la chaîne
function worldUnlocked(i) { return TEST_MODE || i === 0 || CONFIG.worlds[i].waves === Infinity || worldRec(CONFIG.worlds[i - 1].id).stars > 0; }
function towerUnlocked(type) { return !!SAVE.towers[type]; }
// Le mode infini (Le Vide) ne donne pas d'étoiles : on l'exclut, même si une ancienne sauvegarde en contient une
const starWorlds = () => CONFIG.worlds.filter((w) => w.waves !== Infinity);
function totalStars(sv) { sv = sv || SAVE; return starWorlds().reduce((a, w) => a + ((sv.worlds[w.id] || {}).stars || 0), 0); }

// Renvoie la liste des succès qui viennent d'être débloqués
function checkAchievements() {
  const fresh = [];
  for (const a of ACHIEVEMENTS) {
    if (!SAVE.ach[a.id] && a.prog(SAVE) >= a.goal) {
      SAVE.ach[a.id] = true;
      SAVE.gems += a.gems;
      fresh.push(a);
    }
  }
  if (fresh.length) saveSoon();
  return fresh;
}

// Défi du jour : état de la journée en cours
function dailyState() {
  const key = todayKey();
  if (!SAVE.daily.ch || SAVE.daily.ch.key !== key) SAVE.daily.ch = { key, best: 0, won: false };
  return SAVE.daily.ch;
}

// Cadeau quotidien
function todayKey() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function dailyAvailable() { return SAVE.daily.last !== todayKey(); }
function claimDaily() {
  if (!dailyAvailable()) return null;
  const y = new Date(Date.now() - 86400000);
  const yKey = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
  SAVE.daily.streak = SAVE.daily.last === yKey ? Math.min(SAVE.daily.streak + 1, 6) : 1;
  SAVE.daily.last = todayKey();
  const gems = 8 + SAVE.daily.streak * 4;
  SAVE.gems += gems;
  SAVE.spells.meteor += SAVE.daily.streak >= 3 ? 1 : 0;
  saveNow();
  return { gems, streak: SAVE.daily.streak };
}

// Coffre mystère : renvoie la description de la récompense
function openChest() {
  if (SAVE.gems < CONFIG.chest.cost) return null;
  SAVE.gems -= CONFIG.chest.cost;
  const r = Math.random(), C = CONFIG.chest, span = (o) => o.min + Math.floor(Math.random() * (o.max - o.min + 1));
  let res;
  if (r < C.small.p) { const g = span(C.small); SAVE.gems += g; res = { kind: 'gems', n: g, text: '+' + g + ' gemmes' }; }
  else if (r < C.small.p + C.jackpot.p) { const g = span(C.jackpot); SAVE.gems += g; res = { kind: 'gems', n: g, text: 'JACKPOT ! +' + g + ' gemmes', big: true }; }
  else {
    const keys = Object.keys(CONFIG.spells);
    const k = keys[Math.floor(Math.random() * keys.length)];
    const n = k === 'heal' ? C.healN : C.spellN;
    SAVE.spells[k] += n;
    res = { kind: 'spell', spell: k, n, text: '+' + n + ' × ' + CONFIG.spells[k].name };
  }
  saveNow();
  return res;
}

loadSave();
