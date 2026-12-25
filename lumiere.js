'use strict';

/* =====================================================================
   LUMIÈRE : passe d'éclairage commune à tous les modèles + lueurs en cache.
   relief() peint un modèle dans une image de travail, puis lui ajoute un liseré
   de lumière (haut gauche), une ombre propre (bas droite) et un dégradé global :
   tout le bestiaire et toutes les tours partagent ainsi la même lumière.
   Avec o.key (tour ou ennemi en jeu), l'image obtenue est gardée et recopiée à
   chaque trame ; elle n'est repeinte que ~15 à 30 fois par seconde, les plus en retard
   d'abord (LUM.budget repeints par trame au plus) et en lot (lumFlush) : le coût reste borné.
   L'éclairage seul est coupé si effets réduits ou si l'appareil rame.
   ===================================================================== */
const LUM = { a: null, w: 0, h: 0, ok: true, ema: 1 / 60, charge: 0, neufs: 0, glows: {}, tiles: new Map(), free: [], queue: [], budget: 0, now: 0 };

function lumReset() { LUM.a = LUM.b = LUM.s = LUM.m = null; LUM.w = LUM.h = 0; LUM.glows = {}; LUM.tiles.clear(); LUM.free.length = LUM.queue.length = 0; }
// Appelé à chaque trame : budget de repeints et recyclage des images inutilisées
// (si l'appareil rame, watchPerf, dans ui.js, met LUM.ok à false : l'éclairage est coupé)
function lumTick(dt) {
  if (dt > 0 && dt < 0.1) LUM.ema += (dt - LUM.ema) * 0.05;      // durée moyenne d'une image : moins de repeints si l'appareil peine
  LUM.charge = Math.max(0, Math.min(1, LUM.charge + (LUM.ema > 0.021 ? 0.02 : LUM.ema < 0.018 ? -0.01 : 0)));      // 0 = à l'aise, 1 = à la peine (en fondu)
  LUM.neufs = 0; LUM.now = performance.now() / 1000; LUM.budget = LUM.ema < 0.018 ? 10 : LUM.ema < 0.025 ? 7 : 5;
  if (LUM.tiles.size) for (const [k, t] of LUM.tiles) if (LUM.now - t.used > 1) { LUM.tiles.delete(k); if (LUM.free.length < 40) LUM.free.push(t); }
}
function lumOn() { return LUM.ok && !FX.reduced; }

// a : image de travail ; b : sa copie réduite ; s : silhouette franche (réduite) ; m : croissant (réduit)
function lumSize(w, h) {
  if (!LUM.a) {
    for (const n of ['a', 'b', 's', 'm']) { LUM[n] = document.createElement('canvas'); LUM[n + 'c'] = LUM[n].getContext('2d'); }
    LUM.w = LUM.h = 0;
  }
  if (w > LUM.w || h > LUM.h) {
    LUM.w = Math.max(LUM.w, Math.ceil(w / 64) * 64); LUM.h = Math.max(LUM.h, Math.ceil(h / 64) * 64);
    for (const n of ['a', 'b', 's', 'm']) { LUM[n].width = LUM.w; LUM[n].height = LUM.h; }
  }
}
// Copie de src dans dst selon un mode, limitée à la zone utile (sans découpe, ces modes balaient tout le canvas)
function lumOp(c, mode, src, sw, sh, dx, dy, w, h) {
  c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.globalCompositeOperation = mode; c.drawImage(src, 0, 0, sw, sh, dx, dy, w, h); c.restore();
}
// Prépare une fois ce que les deux croissants partagent, à l'échelle k (moitié sur les écrans fins : différence invisible)
function lumMasque(W, H, k) {
  const w = W * k, h = H * k;
  lumOp(LUM.bc, 'copy', LUM.a, W, H, 0, 0, w, h);
  lumOp(LUM.sc, 'copy', LUM.b, w, h, 0, 0, w, h);
  lumOp(LUM.sc, 'destination-in', LUM.b, w, h, 0, 0, w, h); lumOp(LUM.sc, 'destination-in', LUM.b, w, h, 0, 0, w, h);      // écarte les halos translucides
}
// Croissant de lumière ou d'ombre : silhouette moins elle-même décalée de (dx, dy)
function lumCrescent(W, H, dx, dy, color, mode, alpha, k) {
  const { ac, m, mc } = LUM, w = W * k, h = H * k;
  lumOp(mc, 'copy', LUM.s, w, h, 0, 0, w, h);
  lumOp(mc, 'destination-out', LUM.b, w, h, dx * k, dy * k, w, h);
  mc.globalCompositeOperation = 'source-atop'; mc.fillStyle = color; mc.fillRect(0, 0, w, h);
  ac.globalCompositeOperation = mode; ac.globalAlpha = alpha; ac.drawImage(m, 0, 0, w, h, 0, 0, W, H); ac.globalAlpha = 1;
}
// Boîte en pixels d'écran, relative à l'origine du modèle
function lumBox(t, hw, up, dn) {
  const X = [], Y = [];
  for (const [x, y] of [[-hw, -up], [hw, -up], [hw, dn], [-hw, dn]]) { X.push(t.a * x + t.c * y); Y.push(t.b * x + t.d * y); }
  const ox = Math.floor(Math.min(...X)), oy = Math.floor(Math.min(...Y));
  return { ox, oy, w: Math.ceil(Math.max(...X)) - ox, h: Math.ceil(Math.max(...Y)) - oy };
}
// Peint une liste de modèles dans l'image de travail (rangés côte à côte), puis les éclaire tous d'un coup :
// les copies entre canvas, coûteuses, sont les mêmes pour un modèle ou pour quinze
function lumPaint(list) {
  let x = 0, y = 0, row = 0, W = 0; const max = list.length > 1 ? 1000 : 1e9;
  if (list.length > 2) list.sort((p, q) => q.h - p.h);              // rangées de même hauteur : moins de vide à éclairer
  for (const j of list) { if (x + j.w > max) { x = 0; y += row; row = 0; } j.x = x; j.y = y; x += j.w; row = Math.max(row, j.h); W = Math.max(W, x); }
  W = (W + 1) & ~1; const H = (y + row + 1) & ~1; lumSize(W, H);
  const ac = LUM.ac, lit = lumOn();
  ac.setTransform(1, 0, 0, 1, 0, 0); ac.globalCompositeOperation = 'source-over'; ac.globalAlpha = 1; ac.clearRect(0, 0, W + 1, H + 1);
  let d = 1e9;
  for (const j of list) {
    const t = j.t; d = Math.min(d, Math.max(1, (j.o.d || 2) * Math.hypot(t.a, t.b)));
    ac.save(); ac.beginPath(); ac.rect(j.x, j.y, j.w, j.h); ac.clip(); ac.setTransform(t.a, t.b, t.c, t.d, j.x - j.ox, j.y - j.oy); j.paint(ac); ac.restore();
  }
  if (lit) {
    const k = d >= 2.2 ? 0.5 : 1;
    lumMasque(W, H, k);
    lumCrescent(W, H, -d, -d * 1.2, '#2a1060', 'multiply', 0.38, k);     // ombre propre
    lumCrescent(W, H, d * 0.9, d, '#fff6dc', 'overlay', 0.72, k);          // liseré de lumière
  }
  ac.globalCompositeOperation = 'source-atop';
  for (const j of list) {
    const o = j.o;
    if (lit) {
      const g = ac.createLinearGradient(j.x + j.w * 0.25, j.y, j.x + j.w * 0.75, j.y + j.h);
      g.addColorStop(0, 'rgba(255,248,220,0.15)'); g.addColorStop(0.45, 'rgba(255,248,220,0)'); g.addColorStop(1, 'rgba(30,8,80,0.18)');
      ac.fillStyle = g; ac.fillRect(j.x, j.y, j.w, j.h);
    }
    if (o.tintA > 0) { ac.globalAlpha = o.tintA; ac.fillStyle = o.tint; ac.fillRect(j.x, j.y, j.w, j.h); }
    if (o.hit > 0) { ac.globalAlpha = 0.42 * o.hit; ac.fillStyle = '#ffffff'; ac.fillRect(j.x, j.y, j.w, j.h); }
    ac.globalAlpha = 1;
  }
  ac.globalCompositeOperation = 'source-over';
}
// Range un modèle peint dans sa propre image (reprise d'une image libre si possible)
function lumStore(j) {
  const q = LUM.tiles.get(j.o.key) || LUM.free.pop() || { cv: document.createElement('canvas') };
  if (q.cv.width < j.w || q.cv.height < j.h) { q.cv.width = Math.ceil(j.w / 32) * 32; q.cv.height = Math.ceil(j.h / 32) * 32; }
  const qc = q.cv.getContext('2d'); qc.globalCompositeOperation = 'copy'; qc.drawImage(LUM.a, j.x, j.y, j.w, j.h, 0, 0, j.w, j.h);
  Object.assign(q, { ox: j.ox, oy: j.oy, w: j.w, h: j.h, t: j.t, sig: j.o.sig, used: LUM.now, at: LUM.now });
  LUM.tiles.set(j.o.key, q); return q;
}
// Repeint en une fois tous les modèles demandés pendant la trame (visibles à la trame suivante)
function lumFlush() {
  if (!LUM.queue.length) return;
  let list = LUM.queue; LUM.queue = [];
  if (list.length > LUM.budget) list = list.sort((a, b) => b.retard - a.retard).slice(0, LUM.budget);      // les plus en retard d'abord : personne n'est oublié
  for (const j of list) Object.assign(j, lumBox(j.t, j.hw, j.up, j.dn));
  lumPaint(list); for (const j of list) lumStore(j);
}
// Peint « paint(c) » avec l'éclairage commun. Boîte locale : ±hw en largeur, up au-dessus, dn au-dessous.
// o : { d (épaisseur du liseré, unités locales), hit (0..1 éclair blanc), tint, tintA,
//       key (objet ou texte : garde l'image), sig (repeint si elle change), age (durée de vie en s),
//       t (transformation « au repos » : l'image est peinte avec elle, puis étirée si le modèle s'écrase ou tourne),
//       fige (ne plus repeindre : ennemi qui meurt) }
function relief(c, hw, up, dn, paint, o) {
  o = o || {};
  const keep = o.key !== undefined && c === ctx;
  if (!keep && !lumOn()) { paint(c); return; }
  const now = c.getTransform(), t = o.t || now;
  let q = keep ? LUM.tiles.get(o.key) : null;
  if (q) {
    const retard = (LUM.now - q.at) / (o.age || 0.04) + (q.sig !== o.sig ? 1 : 0);
    if (!o.fige && retard > 1) LUM.queue.push({ hw, up, dn, t, paint, o, retard });
    q.used = LUM.now; lumBlit(c, q, now); return;
  }
  const j = Object.assign(lumBox(t, hw, up, dn), { t, paint, o });
  if (j.w < 6 || j.h < 6 || j.w > 1400 || j.h > 1400) { paint(c); return; }
  // Beaucoup de nouveaux modèles d'un coup (ouverture, début de partie) : dessinés sans éclairage cette fois, éclairés en lot juste après
  if (keep && !o.fige && ++LUM.neufs > 2) { LUM.queue.push({ hw, up, dn, t, paint, o, retard: 9 }); paint(c); return; }
  lumPaint([j]);
  lumBlit(c, keep ? lumStore(j) : { cv: LUM.a, ox: j.ox, oy: j.oy, w: j.w, h: j.h, t }, now);
}
// Recopie : au pixel près si l'échelle est celle de la peinture, sinon étirée avec la transformation courante
function lumBlit(c, q, t) {
  c.save();
  if (Math.abs(t.a - q.t.a) + Math.abs(t.b - q.t.b) + Math.abs(t.c - q.t.c) + Math.abs(t.d - q.t.d) < 0.012 * (Math.abs(q.t.a) + Math.abs(q.t.b))) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(q.cv, 0, 0, q.w, q.h, Math.round(t.e) + q.ox, Math.round(t.f) + q.oy, q.w, q.h);
  } else {
    const m = new DOMMatrix([q.t.a, q.t.b, q.t.c, q.t.d, 0, 0]).inverse(); c.transform(m.a, m.b, m.c, m.d, 0, 0);
    c.drawImage(q.cv, 0, 0, q.w, q.h, q.ox, q.oy, q.w, q.h);
  }
  c.restore();
}

/* ---------- Boîtes ajustées : [demi-largeur, dessus, dessous] ----------
   Place réellement occupée par chaque modèle, mesurée sur toutes ses poses (marge comprise). Éclairer et recopier du vide
   coûte cher sur téléphone. Un modèle absent (nouveau, boss) garde la grande boîte par défaut ; à compléter après un nouveau dessin. */
const BOITE_ENNEMI = {      // en rayons de l'ennemi
  normal: [1.7, 1.6, 1.5], rapide: [3.0, 2.1, 1.4], resistant: [1.7, 1.3, 1.2], volant: [2.5, 1.8, 1.1], regen: [1.7, 1.5, 1.2], bouclier: [1.9, 2.0, 1.8],
  diviseur: [1.4, 1.6, 0.9], essaim: [1.8, 1.8, 0.9], lapin: [1.5, 2.3, 1.1], abeille: [1.8, 2.1, 1.7], scorpion: [1.9, 2.1, 1.2], momie: [1.6, 1.7, 1.3],
  loup: [2.6, 1.7, 1.2], bonhomme: [1.8, 1.8, 1.8], salamandre: [3.0, 1.8, 1.8], magmoid: [1.8, 2.1, 1.8], spectre: [2.1, 2.3, 2.3], serpent: [2.3, 0.9, 1.2],
  tortue: [1.8, 1.5, 1.3], ballon: [1.8, 1.8, 1.9], feufollet: [2.9, 2.4, 2.3], vautour: [2.0, 1.5, 1.4], sanglier: [2.4, 1.2, 1.2], cactus: [1.8, 1.8, 1.8],
  pingouin: [1.9, 1.9, 1.2], diablotin: [1.8, 2.1, 1.8], cristal: [1.7, 1.8, 1.7], orbe: [2.1, 2.2, 2.2], guerisseur: [1.8, 2.7, 1.8], capitaine: [2.2, 2.3, 1.8],
  furie: [1.8, 2.2, 1.8], mastodonte: [2.1, 1.8, 1.8], farfadet: [2.0, 2.7, 1.8], mage: [1.8, 2.7, 1.8], chouette: [1.9, 1.8, 1.8], champignon: [1.8, 2.7, 1.8],
  ninja: [2.4, 1.8, 1.8], automate: [1.8, 2.3, 1.8], dragonnet: [1.9, 2.1, 1.8], gelee: [1.8, 1.8, 1.8], harpie: [1.9, 1.8, 1.2], nuage: [1.9, 2.0, 2.0],
  gargouille: [1.8, 1.8, 1.8], sylphe: [2.0, 1.8, 1.8], squelette: [1.8, 1.8, 1.3], zombie: [1.6, 1.7, 1.2], vampire: [1.8, 1.8, 1.8], citrouille: [1.8, 2.3, 1.8],
  mineur: [1.9, 1.8, 1.8], ver: [3.5, 1.8, 1.8], prisme: [2.4, 1.9, 1.8], araignee: [2.0, 1.4, 1.2], singe: [2.0, 1.8, 1.3], perroquet: [1.8, 1.4, 1.4],
  crabe: [1.9, 1.8, 1.2], mouette: [2.0, 2.0, 1.0], clown: [1.6, 2.2, 1.2], jongleur: [1.3, 2.5, 1.2], grenouille: [1.8, 1.6, 1.2], crapaud: [1.5, 1.5, 1.2],
  hyene: [1.9, 1.6, 1.2],
};
const BOITE_TOUR = {        // en unités de tour (tête seule)
  rapide: [46, 62, 30], ralentissante: [36, 52, 19], sniper: [46, 62, 30], flamme: [46, 62, 30], seisme: [46, 56, 20], eventail: [45, 49, 19],
  mine: [40, 55, 19], grele: [38, 56, 19], goudron: [34, 48, 19], carillon: [37, 55, 19], chasseur: [46, 50, 30], peste: [46, 57, 30],
  tesla: [46, 62, 22], poix: [46, 62, 30], prime: [46, 60, 30], singularite: [46, 62, 30], cryolaser: [46, 62, 30], zero: [46, 62, 30],
  cumulo: [46, 62, 30], volcan: [46, 62, 30], symphonie: [38, 48, 19], aurore: [46, 58, 30], mancenillier: [46, 62, 27], explosive: [46, 62, 30],
  foudre: [45, 62, 19], poison: [39, 53, 24], totem: [35, 62, 19], laser: [34, 48, 19], gravite: [46, 62, 30], filet: [46, 49, 30],
  geyser: [46, 62, 19], arcenciel: [46, 60, 30], ronces: [39, 48, 19], tempete: [46, 62, 29], rail: [46, 62, 30], napalm: [46, 59, 30],
  commandant: [45, 59, 30], cataclysme: [46, 61, 30], arcplasma: [46, 62, 30], serpent: [46, 62, 19], veuve: [37, 49, 19], blizzard: [46, 62, 23],
  courtcircuit: [42, 62, 19], rodeur: [44, 52, 30], tocsin: [46, 55, 30],
};

/* ---------- Lueurs : un halo par couleur, dessiné une fois puis recopié ---------- */
function glowSprite(color) {
  let s = LUM.glows[color];
  if (!s) {
    s = document.createElement('canvas'); s.width = s.height = 64;
    const c = s.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, shade(color, 0.45)); g.addColorStop(0.22, color + 'cc'); g.addColorStop(0.5, color + '4a'); g.addColorStop(1, color + '00');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    LUM.glows[color] = s;
  }
  return s;
}
// Halo additif de rayon r (couleur hex à 6 chiffres)
function glow(c, x, y, r, color, a) {
  if (r <= 0 || a * c.globalAlpha < 0.025) return;            // invisible : rien à peindre
  const ga = c.globalAlpha, op = c.globalCompositeOperation;
  c.globalAlpha = ga * Math.min(1, a); c.globalCompositeOperation = 'lighter';
  c.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2);
  c.globalAlpha = ga; c.globalCompositeOperation = op;
}
// Éclat à branches (impact, bouche de canon, scintillement)
function flare(c, x, y, r, color, rot, n) {
  n = n || 4;
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.globalCompositeOperation = 'lighter';
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, q = i % 2 ? r * 0.16 : (i % 4 ? r * 0.65 : r); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  c.closePath(); c.fillStyle = color; c.fill();
  c.scale(0.5, 0.5); c.fillStyle = '#ffffff'; c.fill();
  c.restore();
}
