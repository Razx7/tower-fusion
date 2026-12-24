'use strict';
/* =====================================================================
   BRUITAGES : chaque son est une petite scène jouée avec les instruments (INSTR),
   du bruit filtré et des oscillateurs. BRUITS(k) rend { nom: (t) => … }.
   k.osc / k.bruit : synthèse ; k.note(instrument, midi, t, durée, force, options) ;
   k.frappe(percussion, t, force, options) ; k.ac(i, base) : i-ième note de l'accord joué
   en ce moment par la musique (fusions, pièces et gemmes sonnent toujours juste avec elle).
   Volume de chaque son : BRUITS_NIVEAU (réglé avec node tools/audio-test.js).
   ===================================================================== */
function BRUITS(k) {
  const { osc, bruit, note, frappe, ac, rnd, jit, pick } = k;
  const arpege = (t, inst, n, base, pas, dur, v, o) => { for (let i = 0; i < n; i++) note(inst, ac(i, base), t + i * pas, dur, v * (0.8 + 0.2 * i / n), o); };
  const cailloux = (t, n, sec, v, f) => { for (let i = 0; i < n; i++) bruit(t + Math.random() * sec, rnd(0.02, 0.06), v * rnd(0.3, 1), { type: 'bandpass', f: rnd(f * 0.6, f * 1.6), q: 3 }); };
  const eclair = (t, sec, v) => { let x = 0; while (x < sec) { const d = rnd(0.008, 0.035); bruit(t + x, d * 1.6, v * rnd(0.4, 1) * (1 - x / sec * 0.6), { type: 'bandpass', f: rnd(1800, 7000), q: 1.4 }); x += d; } };
  const souffle = (t, d, v, f, to, q, a) => bruit(t, d, v, { type: 'bandpass', f, to, q: q || 1, a: a || d * 0.4 });
  const lame = (t, v) => { bruit(t, 0.12, v * 0.5, { type: 'bandpass', f: 3500, to: 9000, q: 2, a: 0.04 }); for (const f of [2310, 3720, 5180, 7350]) osc(t + 0.05, rnd(0.18, 0.4), v * 0.16, { f: jit(f), send: 0.3 }); };
  const boum = (t, v, grave) => { osc(t, 0.5, v, { f: jit(grave * 2.4), to: grave }); bruit(t, 0.55, v * 0.9, { type: 'lowpass', f: 2200, to: 90 }); bruit(t, 0.05, v * 0.5, { type: 'highpass', f: 1500 }); cailloux(t + 0.08, 7, 0.4, v * 0.3, 900); };

  return {
    /* --- Interface : bois, papier et métal --- */
    click: (t) => { frappe('bois', t, 0.5, { rate: rnd(0.92, 1.06) }); note('marimba', 84, t, 0.1, 0.16); },
    hover: (t) => frappe('bois', t, 0.2, { rate: rnd(1.5, 1.62) }),
    open: (t) => { souffle(t, 0.22, 0.12, 700, 3200, 1); frappe('bois', t + 0.13, 0.4, { rate: 0.7 }); note('harpe', ac(0, 67), t + 0.1, 0.5, 0.2); note('harpe', ac(2, 67), t + 0.16, 0.6, 0.2); },
    close: (t) => { souffle(t, 0.18, 0.1, 2600, 600, 1); frappe('bois', t + 0.11, 0.45, { rate: 0.6 }); note('harpe', ac(1, 60), t + 0.06, 0.4, 0.18); },
    error: (t) => { note('basson', 46, t, 0.1, 0.5); note('basson', 45, t + 0.15, 0.2, 0.5); frappe('bois', t, 0.4, { rate: 0.45 }); },
    page: (t) => { bruit(t, 0.2, 0.22, { type: 'bandpass', f: 1800, to: 5200, q: 0.8, a: 0.08 }); bruit(t + 0.16, 0.09, 0.2, { type: 'bandpass', f: 3800, to: 1500, q: 0.8 }); },
    choix: (t) => { note('kalimba', ac(1, 72), t, 0.4, 0.4); note('kalimba', ac(3, 72), t + 0.07, 0.5, 0.4); frappe('bois', t, 0.3, { rate: 1.2 }); },
    retire: (t) => { note('kalimba', ac(2, 67), t, 0.3, 0.35); note('kalimba', ac(0, 67), t + 0.07, 0.3, 0.35); },
    depart: (t) => { frappe('grosse', t, 0.8); [0, 2, 3].forEach((i, n) => note('cor', ac(i, 55), t + n * 0.14, n === 2 ? 0.7 : 0.12, 0.6, { send: 0.5 })); frappe('enfle', t + 0.02, 0.25, { rate: 2 }); },

    /* --- Construction et argent --- */
    place: (t) => { frappe('taiko', t, 0.45, { rate: rnd(1.5, 1.65) }); bruit(t, 0.14, 0.3, { type: 'lowpass', f: 1800, to: 250 }); cailloux(t + 0.04, 5, 0.16, 0.2, 1400); frappe('bois', t + 0.02, 0.35, { rate: 0.55 }); },
    casse: (t) => { boum(t, 0.4, 60); cailloux(t, 16, 0.45, 0.5, 1300); frappe('bois', t, 0.6, { rate: 0.4 }); },
    coin: (t) => { const m = ac(rnd(0, 1) > 0.5 ? 2 : 1, 84); piece(t, 0.5, m); piece(t + 0.07, 0.6, m + 5); },
    vente: (t) => { for (let i = 0; i < 5; i++) piece(t + i * 0.055 + rnd(0, 0.015), rnd(0.35, 0.6), 88 + pick([0, 3, 5, 7, 10])); frappe('tambourin', t + 0.02, 0.35); frappe('taiko', t, 0.25, { rate: 1.6 }); },
    achat: (t) => { frappe('chaine', t, 0.3, { rate: 1.6 }); note('glockenspiel', ac(2, 79), t + 0.06, 1, 0.45); note('glockenspiel', ac(4, 79), t + 0.15, 1.2, 0.5); for (let i = 0; i < 3; i++) piece(t + 0.02 + i * 0.05, 0.35, 91 + i * 2); },
    gem: (t) => { [2, 3, 4].forEach((i, n) => { note('celesta', ac(i, 79), t + n * 0.06, 0.9, 0.42, { send: 0.6 }); }); osc(t + 0.12, 0.5, 0.05, { f: 5200, to: 6100, send: 0.6 }); },

    /* --- Fusions : arpèges dans l'accord de la musique --- */
    merge: (t) => { souffle(t, 0.2, 0.18, 600, 4200, 1.2); arpege(t + 0.05, 'harpe', 5, 67, 0.045, 0.8, 0.45, { send: 0.4 }); note('celesta', ac(5, 67), t + 0.3, 1.1, 0.45, { send: 0.5 }); frappe('taiko', t + 0.02, 0.3, { rate: 1.4 }); },
    merge4: (t) => { souffle(t, 0.35, 0.25, 400, 6000, 1); arpege(t + 0.05, 'harpe', 9, 60, 0.04, 1, 0.42, { send: 0.4 }); [0, 1, 2, 3].forEach((i) => note('cuivres', ac(i, 58), t + 0.4, 0.55, 0.3, { send: 0.5 })); frappe('crash', t + 0.4, 0.3); note('timbale', ac(0, 38), t + 0.4, 1, 0.7); arpege(t + 0.45, 'glockenspiel', 4, 84, 0.06, 1.2, 0.3, { send: 0.6 }); },
    hybrid: (t) => { osc(t, 0.5, 0.1, { type: 'sawtooth', f: 90, to: 720, lp: 500, lpTo: 4500, send: 0.4 }); osc(t, 0.5, 0.08, { type: 'sawtooth', f: 720, to: 180, lp: 3000, send: 0.4 }); boum(t + 0.46, 0.35, 45); [0, 1, 2, 4].forEach((i) => note('choeur', ac(i, 60), t + 0.42, 0.9, 0.42, { a: 0.05, send: 0.6 })); arpege(t + 0.5, 'celesta', 7, 79, 0.05, 1, 0.35, { send: 0.6 }); frappe('crash', t + 0.46, 0.25, { rate: 1.15 }); },
    levelup: (t) => { [0, 1, 2].forEach((i, n) => note('trompette', ac(i, 64), t + n * 0.09, 0.09, 0.5, { send: 0.4 })); note('trompette', ac(3, 64), t + 0.27, 0.45, 0.6, { send: 0.5 }); [0, 2].forEach((i) => note('cor', ac(i, 57), t + 0.27, 0.45, 0.4, { send: 0.5 })); note('glockenspiel', ac(4, 76), t + 0.3, 1.2, 0.35, { send: 0.5 }); },
    combo: (t) => { arpege(t, 'xylophone', 6, 72, 0.045, 0.3, 0.45); note('glockenspiel', ac(6, 72), t + 0.28, 1, 0.4, { send: 0.5 }); frappe('tambourin', t + 0.28, 0.4); },

    /* --- Tirs des tours : brefs et discrets --- */
    rapide: (t) => { bruit(t, 0.035, 0.5, { type: 'bandpass', f: jit(2600), to: 900, q: 0.8 }); osc(t, 0.05, 0.4, { f: jit(320), to: 90 }); bruit(t + 0.02, 0.05, 0.12, { type: 'highpass', f: 5000 }); },
    canon: (t) => { for (let i = 0; i < 3; i++) { bruit(t + i * 0.05, 0.04, 0.4, { type: 'bandpass', f: jit(2000), to: 700, q: 0.8 }); osc(t + i * 0.05, 0.06, 0.4, { f: jit(240), to: 70 }); } },
    mortier: (t) => { osc(t, 0.16, 0.6, { f: jit(210), to: 62 }); bruit(t, 0.1, 0.35, { type: 'lowpass', f: 1300, to: 200 }); souffle(t + 0.05, 0.3, 0.08, 900, 2200, 3); },
    boom: (t) => boum(t, 0.55, rnd(42, 52)),
    ice: (t) => { for (const f of [3050, 4630, 6170]) osc(t + rnd(0, 0.03), rnd(0.12, 0.28), 0.12, { f: jit(f), send: 0.5 }); bruit(t, 0.1, 0.16, { type: 'highpass', f: 6500 }); osc(t, 0.12, 0.12, { f: jit(1500), to: 2400, send: 0.4 }); },
    zap: (t) => { eclair(t, 0.16, 0.5); osc(t, 0.13, 0.18, { type: 'sawtooth', f: jit(1300), to: 130, lp: 4200 }); osc(t, 0.16, 0.14, { type: 'square', f: 100, lp: 900 }); },
    snipe: (t) => { bruit(t, 0.03, 0.9, { type: 'highpass', f: 1800 }); bruit(t, 0.28, 0.6, { type: 'lowpass', f: 4800, to: 260, send: 0.5 }); osc(t, 0.12, 0.5, { f: 230, to: 55 }); souffle(t + 0.02, 0.16, 0.12, 6000, 1500, 4, 0.01); },
    poison: (t) => { for (let i = 0; i < 4; i++) { const f = rnd(260, 620); osc(t + i * rnd(0.03, 0.05), 0.07, 0.3, { f, to: f * rnd(1.7, 2.4) }); } bruit(t, 0.12, 0.12, { type: 'bandpass', f: 900, to: 400, q: 2 }); },
    flamme: (t) => { bruit(t, 0.3, 0.45, { type: 'bandpass', f: jit(520), to: 1500, q: 0.7, a: 0.05 }); bruit(t, 0.3, 0.18, { type: 'highpass', f: 3500, a: 0.04 }); cailloux(t + 0.05, 4, 0.2, 0.25, 3000); },
    seisme: (t) => { frappe('taiko', t, 0.9, { rate: rnd(0.68, 0.76) }); cailloux(t + 0.05, 8, 0.4, 0.35, 700); bruit(t, 0.5, 0.35, { type: 'lowpass', f: 240, to: 70, a: 0.03 }); },
    laser: (t) => { osc(t, 0.16, 0.16, { type: 'sawtooth', f: jit(1760), to: 880, lp: 3600, lpTo: 1200 }); osc(t, 0.16, 0.16, { f: jit(2640), to: 1320, send: 0.3 }); },
    eventail: (t) => { for (let i = 0; i < 3; i++) { souffle(t + i * 0.035, 0.09, 0.4, jit(2400), 6500, 2.5); osc(t + 0.03 + i * 0.035, 0.12, 0.05, { f: jit(5400) }); } },
    gravite: (t) => { osc(t, 0.45, 0.4, { f: jit(170), to: 48, a: 0.08 }); osc(t, 0.45, 0.12, { type: 'triangle', f: 640, to: 160, a: 0.12, send: 0.6 }); souffle(t, 0.4, 0.2, 1400, 260, 2); },
    filet: (t) => { souffle(t, 0.16, 0.4, 900, 2800, 1.5); frappe('claque', t + 0.12, 0.3, { rate: 0.8 }); for (let i = 0; i < 4; i++) bruit(t + 0.13 + i * 0.02, 0.02, 0.2, { type: 'bandpass', f: rnd(1200, 2600), q: 4 }); },
    grele: (t) => { for (let i = 0; i < 6; i++) { const x = t + i * 0.03 + rnd(0, 0.02); osc(x, 0.06, 0.18, { f: rnd(2400, 5200), send: 0.3 }); bruit(x, 0.02, 0.25, { type: 'highpass', f: 4000 }); } },
    lave: (t) => { osc(t, 0.3, 0.45, { f: jit(130), to: 50 }); bruit(t, 0.4, 0.4, { type: 'lowpass', f: 1400, to: 160 }); for (let i = 0; i < 3; i++) { const f = rnd(110, 230); osc(t + 0.12 + i * 0.08, 0.09, 0.3, { f, to: f * 1.9 }); } },
    goudron: (t) => { for (let i = 0; i < 3; i++) { const f = rnd(90, 170); osc(t + i * 0.07, 0.11, 0.45, { f, to: f * 1.6 }); } bruit(t, 0.16, 0.35, { type: 'lowpass', f: 700, to: 200 }); },
    ronces: (t) => { for (let i = 0; i < 6; i++) bruit(t + i * 0.022, 0.03, 0.4 * rnd(0.5, 1), { type: 'bandpass', f: rnd(1400, 3800), q: 3 }); osc(t, 0.1, 0.25, { type: 'triangle', f: jit(300), to: 520 }); },
    prisme: (t) => { [0, 2, 4].forEach((i) => osc(t + i * 0.012, 0.3, 0.14, { f: k.hz(ac(i, 79)), send: 0.6 })); souffle(t, 0.2, 0.1, 3000, 8000, 2); },
    cloche: (t) => { note('cloche', ac(pick([0, 2]), 67), t, 0.9, 0.6, { send: 0.5 }); },
    chasseur: (t) => { note('pizz', 45 + pick([0, 2]), t, 0.2, 0.8); souffle(t + 0.02, 0.18, 0.3, 4200, 1200, 3, 0.02); frappe('bois', t + 0.13, 0.4, { rate: 0.6 }); },
    crocs: (t) => { bruit(t, 0.14, 0.4, { type: 'highpass', f: 4500, a: 0.05 }); frappe('claque', t + 0.09, 0.5, { rate: 1.3 }); osc(t + 0.09, 0.08, 0.2, { f: 420, to: 180 }); },
    impact: (t) => frappe('ton', t, 0.4, { rate: rnd(1.2, 1.5) }),

    /* --- Héros --- */
    epee: (t) => lame(t, 0.6),
    arc: (t) => { note('pizz', 57, t, 0.12, 0.7); souffle(t + 0.01, 0.14, 0.3, 5200, 1800, 3, 0.02); },
    magie: (t) => { osc(t, 0.2, 0.2, { type: 'triangle', f: jit(700), to: 1600, send: 0.6 }); osc(t + 0.05, 0.25, 0.12, { f: k.hz(ac(3, 79)), send: 0.6 }); souffle(t, 0.18, 0.12, 1500, 5000, 2); },
    masse: (t) => { frappe('taiko', t, 0.6, { rate: 1.2 }); frappe('enclume', t, 0.16, { rate: 0.7 }); cailloux(t + 0.02, 4, 0.12, 0.2, 1200); },
    eau: (t) => { souffle(t, 0.22, 0.3, 700, 2200, 1); for (let i = 0; i < 3; i++) { const f = rnd(500, 1100); osc(t + i * 0.04, 0.06, 0.16, { f, to: f * 1.8 }); } },
    fusil: (t) => { bruit(t, 0.03, 0.8, { type: 'highpass', f: 1200 }); bruit(t, 0.16, 0.5, { type: 'lowpass', f: 3000, to: 300 }); osc(t, 0.1, 0.4, { f: 200, to: 60 }); },
    pouvoir: (t) => { souffle(t, 0.4, 0.3, 300, 3800, 1); boum(t + 0.3, 0.5, 46); [0, 2, 3].forEach((i) => note('cuivres', ac(i, 57), t + 0.3, 0.5, 0.4, { send: 0.5 })); note('timbale', ac(0, 38), t + 0.3, 1, 0.8); frappe('crash', t + 0.3, 0.3); },

    /* --- Ennemis vaincus : un bruit par famille --- */
    pop: (t) => { const f = jit(230); osc(t, 0.09, 0.5, { f, to: f * 2.8 }); bruit(t, 0.05, 0.3, { type: 'bandpass', f: 1500, q: 1 }); osc(t + 0.05, 0.06, 0.2, { f: f * 3, to: f * 4.4 }); },
    mortPierre: (t) => { cailloux(t, 9, 0.22, 0.6, 1100); osc(t, 0.12, 0.4, { f: jit(150), to: 60 }); },
    mortMetal: (t) => { frappe('enclume', t, 0.4, { rate: rnd(1.2, 1.5) }); cailloux(t, 5, 0.15, 0.35, 2600); },
    mortOs: (t) => { for (let i = 0; i < 5; i++) note('xylophone', pick([72, 74, 77, 79, 81]) - i * 2, t + i * 0.035, 0.12, 0.5); },
    mortSpectre: (t) => { osc(t, 0.35, 0.3, { f: jit(780), to: 240, a: 0.05, send: 0.8 }); souffle(t, 0.3, 0.2, 1800, 500, 3); },
    mortBete: (t) => { osc(t, 0.12, 0.35, { type: 'triangle', f: jit(620), to: 260 }); osc(t, 0.14, 0.16, { type: 'sawtooth', f: jit(310), to: 130, lp: 1400 }); bruit(t + 0.05, 0.08, 0.25, { type: 'lowpass', f: 900 }); },
    mortAile: (t) => { for (let i = 0; i < 3; i++) souffle(t + i * 0.045, 0.06, 0.4, 900, 1800, 1.2); osc(t, 0.13, 0.25, { f: jit(1300), to: 620 }); },
    mortBoss: (t) => { boum(t, 0.7, 36); boum(t + 0.35, 0.5, 42); frappe('gong', t, 0.7); osc(t, 1.1, 0.25, { type: 'sawtooth', f: 130, to: 34, lp: 700 }); frappe('crash', t + 0.02, 0.45); arpege(t + 0.5, 'glockenspiel', 6, 76, 0.07, 1.4, 0.3, { send: 0.6 }); cailloux(t + 0.1, 18, 0.9, 0.5, 900); },

    /* --- Combat --- */
    hurt: (t) => { frappe('grosse', t, 0.9, { rate: 1.1 }); bruit(t, 0.2, 0.4, { type: 'lowpass', f: 900, to: 150 }); cailloux(t + 0.03, 8, 0.25, 0.4, 900); note('cloche', 58, t, 0.9, 0.42); note('cloche', 59, t, 0.8, 0.22); },
    wave: (t) => { [[0, 0, 0.13], [0.16, 2, 0.13], [0.32, 3, 0.62]].forEach(([d, i, l]) => { note('cor', ac(i, 55), t + d, l, 0.62, { send: 0.5 }); note('cor', ac(i, 43), t + d, l, 0.35, { send: 0.4 }); }); frappe('taiko', t, 0.45); frappe('taiko', t + 0.32, 0.65); },
    clear: (t) => { [0, 1, 2].forEach((i, n) => note('trompette', ac(i, 67), t + n * 0.1, 0.1, 0.42, { send: 0.5 })); [2, 3, 4].forEach((i) => note('cuivres', ac(i, 60), t + 0.3, 0.55, 0.3, { send: 0.5 })); note('timbale', ac(0, 38), t + 0.3, 1, 0.6); arpege(t + 0.32, 'harpe', 5, 72, 0.05, 1, 0.3, { send: 0.5 }); },
    boss: (t) => { frappe('gong', t, 0.8); [0, 0.34, 0.68].forEach((d, n) => { note('tuba', 38 - n, t + d, 0.28, 0.7); note('cuivres', 50 - n, t + d, 0.28, 0.55, { send: 0.4 }); note('cuivres', 56 - n, t + d, 0.28, 0.4, { send: 0.4 }); frappe('taiko', t + d, 0.8); }); [38, 45, 50, 56].forEach((m) => note('choeur', m, t + 1.02, 0.9, 0.5, { a: 0.05, send: 0.6 })); frappe('taiko', t + 1.02, 1, { rate: 0.8 }); frappe('crash', t + 1.02, 0.35); },

    /* --- Sorts --- */
    spell: (t) => { souffle(t, 0.5, 0.3, 500, 5200, 1); arpege(t + 0.05, 'celesta', 8, 72, 0.045, 0.8, 0.32, { send: 0.6 }); [0, 2].forEach((i) => note('choeur', ac(i, 65), t + 0.25, 0.4, 0.35, { a: 0.08, send: 0.6 })); },
    meteore: (t) => { osc(t, 0.75, 0.28, { f: 2100, to: 220, a: 0.1, send: 0.4 }); bruit(t, 0.75, 0.35, { type: 'bandpass', f: 3200, to: 300, q: 1.2, a: 0.4 }); bruit(t, 0.7, 0.25, { type: 'lowpass', f: 300, to: 900, a: 0.5 }); },
    impactMeteore: (t) => { boum(t, 0.95, 32); frappe('taiko', t, 1, { rate: 0.6 }); frappe('crash', t, 0.4, { rate: 0.8 }); cailloux(t + 0.1, 22, 0.9, 0.6, 700); },
    gel: (t) => { bruit(t, 0.9, 0.22, { type: 'highpass', f: 4200, a: 0.25, send: 0.5 }); [0, 1, 2, 3, 4, 5].forEach((i) => note('glockenspiel', ac(5 - i, 84), t + i * 0.05, 1.2, 0.32, { send: 0.7 })); [0, 2].forEach((i) => note('verre', ac(i, 72), t, 0.9, 0.5, { a: 0.1, send: 0.7 })); for (let i = 0; i < 5; i++) osc(t + 0.35 + rnd(0, 0.3), 0.12, 0.08, { f: rnd(3500, 7000), send: 0.5 }); },
    pluieor: (t) => { for (let i = 0; i < 14; i++) piece(t + i * 0.055 + rnd(0, 0.03), rnd(0.25, 0.55), 86 + pick([0, 2, 4, 7, 9, 12])); arpege(t, 'harpe', 8, 64, 0.06, 1, 0.4, { send: 0.4 }); },
    soin: (t) => { [0, 1, 2, 3].forEach((i) => note('choeur', ac(i, 62), t + i * 0.08, 0.8, 0.4, { a: 0.15, send: 0.7 })); arpege(t + 0.1, 'harpe', 7, 67, 0.07, 1.2, 0.4, { send: 0.5 }); note('celesta', ac(7, 67), t + 0.62, 1.2, 0.35, { send: 0.6 }); },

    /* --- Récompenses --- */
    unlock: (t) => { frappe('chaine', t, 0.5, { rate: 1.3 }); frappe('enclume', t + 0.12, 0.2, { rate: 1.8 }); [0, 2, 3].forEach((i, n) => note('trompette', ac(i, 67), t + 0.2 + n * 0.1, n === 2 ? 0.5 : 0.09, 0.45, { send: 0.5 })); arpege(t + 0.42, 'glockenspiel', 4, 79, 0.06, 1.2, 0.32, { send: 0.6 }); },
    achieve: (t) => { [0, 1, 2, 3].forEach((i, n) => note('trompette', ac(i, 64), t + n * 0.09, n === 3 ? 0.6 : 0.08, 0.45, { send: 0.5 })); [0, 1, 2].forEach((i) => note('cor', ac(i, 57), t + 0.27, 0.6, 0.35, { send: 0.5 })); frappe('crash', t + 0.27, 0.2); arpege(t + 0.32, 'glockenspiel', 6, 79, 0.055, 1.3, 0.34, { send: 0.6 }); note('timbale', ac(0, 38), t + 0.27, 1, 0.6); },
    coffre: (t) => { bruit(t, 0.35, 0.14, { type: 'bandpass', f: 380, to: 900, q: 6, a: 0.05 }); frappe('chaine', t + 0.05, 0.4); frappe('bois', t + 0.4, 0.6, { rate: 0.42 }); for (let i = 0; i < 8; i++) note('pizz', 48 + i * 2, t + 0.08 + i * 0.075, 0.1, 0.3 + i * 0.05); },
    jackpot: (t) => { for (let i = 0; i < 12; i++) piece(t + i * 0.07, rnd(0.35, 0.6), 86 + pick([0, 4, 7, 12])); arpege(t, 'xylophone', 8, 67, 0.06, 0.3, 0.42); [0, 1, 2, 3].forEach((i) => note('cuivres', ac(i, 60), t + 0.5, 0.8, 0.32, { send: 0.5 })); frappe('crash', t + 0.5, 0.3); arpege(t + 0.55, 'glockenspiel', 5, 84, 0.07, 1.3, 0.35, { send: 0.6 }); },
    star: (t) => { note('glockenspiel', 79, t, 1.4, 0.5, { send: 0.6 }); note('glockenspiel', 86, t + 0.09, 1.6, 0.55, { send: 0.6 }); note('harpe', 67, t, 0.8, 0.35, { send: 0.4 }); frappe('triangle', t + 0.09, 0.2); },
    // Fanfare de victoire : le motif « Fusion » aux trompettes, cors, timbales et chœur (sol majeur)
    win: (t) => {
      frappe('enfle', t, 0.3, { rate: 3 });
      [[0, 67, 0.16], [0.18, 71, 0.16], [0.36, 74, 0.5], [0.96, 76, 0.16], [1.14, 74, 0.16], [1.32, 76, 0.16], [1.5, 78, 0.44], [2.02, 79, 0.2], [2.26, 83, 1.9]].forEach(([d, m, l]) => { note('trompette', m, t + 0.3 + d, l, 0.55, { send: 0.5 }); note('cor', m - 12, t + 0.3 + d, l, 0.45, { send: 0.5 }); });
      [[0.36, [43, 55, 62, 67], 0.55], [0.96, [48, 60, 64, 67], 0.5], [1.5, [50, 57, 62, 66], 0.7], [2.26, [43, 55, 62, 67, 71], 2]].forEach(([d, ch, l]) => { ch.forEach((m) => note('cuivres', m, t + 0.3 + d, l, 0.3, { send: 0.5 })); note('timbale', ch[0], t + 0.3 + d, 1.2, 0.8); });
      [67, 71, 74, 79].forEach((m) => note('choeur', m, t + 2.56, 2, 0.42, { a: 0.08, send: 0.6 }));
      frappe('crash', t + 0.66, 0.3); frappe('crash', t + 2.56, 0.45); for (let i = 0; i < 8; i++) note('timbale', 38, t + 2.1 + i * 0.055, 0.4, 0.2 + i * 0.05);
      [79, 83, 86, 91, 95, 98].forEach((m, i) => note('glockenspiel', m, t + 2.66 + i * 0.09, 1.6, 0.35, { send: 0.6 })); arpeges(t + 2.6);
      function arpeges(x) { [55, 59, 62, 67, 71, 74, 79, 83].forEach((m, i) => note('harpe', m, x + i * 0.05, 1.6, 0.4, { send: 0.5 })); }
    },
    // Défaite : violoncelle et cordes qui descendent, un glas
    lose: (t) => {
      [[0, 62, 0.5], [0.6, 60, 0.5], [1.2, 58, 0.5], [1.8, 57, 0.7], [2.6, 50, 2]].forEach(([d, m, l]) => note('violoncelle', m, t + d, l, 0.75, { send: 0.5 }));
      [[0, [50, 57, 65]], [1.2, [43, 55, 62]], [1.8, [45, 57, 61]], [2.6, [38, 50, 57, 65]]].forEach(([d, ch], i) => ch.forEach((m) => note('cordes', m, t + d, i === 3 ? 2 : i === 1 ? 0.5 : i ? 0.7 : 1.1, 0.4, { send: 0.5 })));
      note('cloche', 50, t + 2.6, 2.6, 0.55, { send: 0.6 }); frappe('grosse', t + 2.6, 0.8); note('cloche', 50, t + 3.9, 1.5, 0.25, { send: 0.6 });
    },
  };
  // Pièce de monnaie : petite lame de métal qui tinte
  function piece(t, v, m) { const f = k.hz(m) * rnd(0.995, 1.005); osc(t, 0.28, v * 0.22, { f, send: 0.25 }); osc(t, 0.18, v * 0.15, { f: f * 1.52, send: 0.2 }); osc(t, 0.07, v * 0.12, { f: f * 2.71 }); bruit(t, 0.012, v * 0.3, { type: 'highpass', f: 6000 }); }
}

/* Bruit d'un ennemi vaincu, selon sa famille (les autres font « pop ») */
const MORTS = {};
for (const [son, types] of Object.entries({
  mortPierre: 'resistant magmoid tortue mastodonte ver mineur gargouille cristal prisme araignee', mortMetal: 'bouclier automate capitaine',
  mortOs: 'squelette momie zombie', mortSpectre: 'spectre feufollet orbe sylphe mage nuage vampire',
  mortBete: 'lapin loup sanglier scorpion salamandre serpent regen furie diablotin pingouin dragonnet farfadet ninja', mortAile: 'volant abeille vautour chouette harpie',
})) for (const x of types.split(' ')) MORTS[x] = son;
/* Bruit d'attaque de chaque héros */
const SON_HEROS = { knight: 'epee', archer: 'arc', mage: 'magie', engineer: 'fusil', pyro: 'flamme', hydro: 'eau', cryo: 'ice', storm: 'zap', druid: 'magie', golem: 'masse', ninja: 'epee', paladin: 'masse', pirate: 'fusil', wind: 'eventail' };

/* ---------- Ambiance de chaque monde : fond continu très léger + éclats au hasard ---------- */
// fond : [type de filtre, fréquence, q, volume, profondeur du va-et-vient, période en s] ; eclats : [secondes min, max, (k, t) => …]
const AMBIANCES = {
  grass:   { fond: ['bandpass', 520, 0.6, 0.05, 0.6, 7], eclats: [2.5, 7, (k, t) => k.oiseau(t, 3200, 5)] },
  sand:    { fond: ['bandpass', 420, 0.9, 0.09, 0.85, 9], eclats: [6, 14, (k, t) => k.vent(t, 700)] },
  ice:     { fond: ['bandpass', 900, 1.6, 0.06, 0.85, 8], eclats: [5, 12, (k, t) => k.cristal(t)] },
  lava:    { fond: ['lowpass', 170, 0.7, 0.3, 0.5, 5], eclats: [0.8, 2.6, (k, t) => k.bulle(t, 90)] },
  jungle:  { fond: ['bandpass', 5200, 3, 0.03, 0.4, 3], eclats: [1.8, 5, (k, t) => k.oiseau(t, k.rnd(1300, 2600), 3)] },
  beach:   { fond: ['lowpass', 900, 0.4, 0.2, 0.95, 8], eclats: [6, 14, (k, t) => k.mouette(t)] },
  circus:  { fond: ['bandpass', 750, 0.7, 0.05, 0.6, 5], eclats: [7, 15, (k, t) => k.oiseau(t, 2400, 2)] },
  swamp:   { fond: ['bandpass', 4300, 5, 0.03, 0.5, 2], eclats: [1.5, 4, (k, t) => k.grenouille(t)] },
  savanna: { fond: ['bandpass', 5800, 7, 0.028, 0.6, 1.6], eclats: [4, 10, (k, t) => k.oiseau(t, 1900, 4)] },
  sky:     { fond: ['bandpass', 640, 0.7, 0.1, 0.8, 9], eclats: [5, 11, (k, t) => k.cristal(t)] },
  crypt:   { fond: ['bandpass', 330, 2.2, 0.12, 0.9, 10], eclats: [6, 14, (k, t) => k.hibou(t)] },
  crystal: { fond: ['bandpass', 1400, 3, 0.03, 0.7, 7], eclats: [2.5, 6, (k, t) => k.goutte(t)] },
  void:    { fond: ['lowpass', 110, 1, 0.35, 0.7, 12], eclats: [7, 15, (k, t) => k.vent(t, 260)] },
};
function ECLATS(k) {
  const { osc, bruit, rnd } = k, p = () => rnd(-0.8, 0.8);
  return {
    rnd,
    oiseau(t, f, n) { const pan = p(), m = 1 + Math.floor(rnd(1, n)); for (let i = 0; i < m; i++) { const x = f * rnd(0.85, 1.25); osc(t + i * rnd(0.09, 0.15), rnd(0.05, 0.11), 0.022, { f: x, to: x * rnd(0.75, 1.4), a: 0.015, pan, send: 0.4 }); } },
    vent(t, f) { bruit(t, 3, 0.05, { type: 'bandpass', f, to: f * 1.7, q: 5, a: 1.4 }); },
    cristal(t) { const pan = p(); for (let i = 0; i < 3; i++) osc(t + i * 0.12, 1, 0.012, { f: rnd(2400, 5200), pan, send: 0.9 }); },
    bulle(t, f) { const x = f * rnd(0.8, 1.6); osc(t, 0.13, 0.09, { f: x, to: x * 2, pan: p() }); if (Math.random() < 0.4) bruit(t, 0.05, 0.03, { type: 'bandpass', f: 2600, q: 2 }); },
    mouette(t) { const pan = p(); for (let i = 0; i < 3; i++) osc(t + i * 0.28, 0.24, 0.02, { type: 'triangle', f: 1500, to: 980, a: 0.05, pan, send: 0.5 }); },
    grenouille(t) { const pan = p(), f = rnd(130, 210); for (let i = 0; i < 6; i++) osc(t + i * 0.035, 0.03, 0.05, { type: 'sawtooth', f, lp: 1100, pan }); },
    hibou(t) { const pan = p(); osc(t, 0.3, 0.035, { f: 390, to: 370, a: 0.06, pan, send: 0.8 }); osc(t + 0.45, 0.6, 0.035, { f: 385, to: 350, a: 0.08, pan, send: 0.8 }); },
    goutte(t) { const f = rnd(900, 1900); osc(t, 0.09, 0.04, { f, to: f * 1.7, pan: p(), send: 0.9 }); },
  };
}

/* ---------- Équilibre des volumes (mesuré avec node tools/audio-test.js) ---------- */
const GAIN_MUSIQUE = 0.27;
const BRUITS_NIVEAU = {
  click: 0.258, hover: 1.17, open: 0.202, close: 0.195, error: 0.324, page: 0.482, choix: 0.173, retire: 0.125, depart: 0.327, place: 0.581, casse: 0.478, coin: 0.589, vente: 0.43, achat: 0.336,
  gem: 0.253, merge: 0.256, merge4: 0.263, hybrid: 0.277, levelup: 0.351, combo: 0.255, rapide: 0.185, canon: 0.0491, mortier: 0.214, boom: 0.186, ice: 0.172, zap: 0.175, snipe: 0.2, poison: 0.126,
  flamme: 0.124, seisme: 0.104, laser: 0.24, eventail: 0.142, gravite: 0.0693, filet: 0.159, grele: 0.0798, lave: 0.105, goudron: 0.0797, ronces: 0.268, prisme: 0.112, cloche: 0.078, chasseur: 0.0713, crocs: 0.0754,
  impact: 0.273, epee: 0.0872, arc: 0.1, magie: 0.172, masse: 0.0943, eau: 0.19, fusil: 0.272, pouvoir: 0.179, pop: 0.15, mortPierre: 0.227, mortMetal: 0.136, mortOs: 0.035, mortSpectre: 0.0726, mortBete: 0.252,
  mortAile: 0.191, mortBoss: 0.282, hurt: 0.269, wave: 0.239, clear: 0.226, boss: 0.277, spell: 0.219, meteore: 0.31, impactMeteore: 0.427, gel: 0.246, pluieor: 0.311, soin: 0.232, unlock: 0.41, achieve: 0.294,
  coffre: 0.23, jackpot: 0.389, star: 0.337, win: 0.171, lose: 0.294,
};
