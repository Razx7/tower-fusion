'use strict';
/* =====================================================================
   PARTITIONS : une composition par monde, une pour le menu et une pour les boss.
   pas    : nombre de pas (doubles croches) par mesure ; temps : pas par temps ; bpm : temps par minute ; swing : retard des pas impairs
   A, B   : deux thèmes de 8 mesures. acc = accords (« C,D » : deux dans la mesure) ; mel = « note.durée » en pas, r = silence
   forme  : A/a, B/b = thèmes (minuscule : l'autre soliste, doublé en harmonie) ; P = pont sans mélodie
   lead   : [soliste 1, soliste 2] ; oct : décalage d'octave de chacun ; vl : leurs volumes
   accomp : { i: instrument, bas: note la plus grave, c: motif au calme, f: motif au combat, v }
            motif : 0-9 = note de l'accord (de bas en haut), * = accord plaqué, v = accord léger, . = rien
   basse  : { i, c, f, v } : R fondamentale, 5 quinte, 8 octave, 3 tierce
   nappe  : { i, v } : accords tenus ; second : instrument qui double au combat (contrechant)
   perc   : léger, toujours présent ; bat : batterie du combat ; choc : couche des vagues risquées et des boss
            motif : X fort, x normal, o doux
   Plusieurs thèmes (Volcan, Glacier, Jungle, boss…) partent du même motif montant do-mi-sol, chacun dans sa couleur.
   ===================================================================== */
const PARTITIONS = {
  menu: { mix: { nappe: -0.2, basse: -1.3, accomp: 1.6, lead: 7.9, second: 9.6, perc: 13.8, bat: 14.8, tout: -7.5 }, bpm: 88, pas: 16, temps: 4, forme: 'AaBbPa', lead: ['flute', 'cor'], oct: [0, -1], vl: [1, 1.05],
    A: { acc: 'G D Em C G D C,D G', mel: 'd5.4 g5.6 a5.2 b5.4|a5.6 g5.2 f#5.4 d5.4|e5.4 g5.6 a5.2 b5.4|g5.12 e5.4|d5.4 g5.6 a5.2 b5.4|d6.6 c6.2 a5.4 f#5.4|g5.4 e5.4 f#5.4 a5.4|g5.12 r.4' },
    B: { acc: 'Em Bm C G Am Em C D', mel: 'b5.4 g5.2 a5.2 b5.4 e6.4|d6.6 b5.2 f#5.8|e5.4 g5.2 a5.2 g5.4 c6.4|b5.8 d5.8|c6.4 a5.2 b5.2 c6.4 e6.4|b5.4 g5.4 e5.8|e5.4 g5.4 c6.4 b5.2 g5.2|a5.12 d5.4' },
    accomp: { i: 'harpe', bas: 50, c: '0.1.2.3.4.3.2.1.', f: '0.1.2.3.4.3.2.1.', v: 0.9 }, basse: { i: 'contrebasse', c: 'R.......5.......', f: 'R.....R.5.......', v: 0.8 },
    nappe: { i: 'cordes', v: 1 }, second: 'glockenspiel', perc: { triangle: 'o...............', maracas: '..o...o...o...o.' }, bat: {}, choc: {} },

  // Prairie : gigue de village, sifflet et violon
  grass: { mix: { nappe: 2.2, basse: -6.1, accomp: -0.9, lead: 10.7, second: 7.9, perc: 15.3, bat: 1.8, choc: 2.2, tout: -6.6 }, bpm: 108, pas: 12, temps: 6, forme: 'AaBbAaPB', lead: ['sifflet', 'violon'], oct: [0, 0], vl: [1, 0.95],
    A: { acc: 'D G D A D G A D', mel: 'f#5.2 d5.2 f#5.2 a5.4 f#5.2|g5.2 f#5.2 g5.2 b5.4 g5.2|a5.2 f#5.2 d5.2 f#5.4 d5.2|e5.2 f#5.2 e5.2 a4.4 c#5.2|f#5.2 d5.2 f#5.2 a5.4 d6.2|b5.2 a5.2 b5.2 g5.4 b5.2|a5.2 g5.2 e5.2 c#5.4 e5.2|d5.6 d5.4 r.2' },
    B: { acc: 'Bm G D A Bm G A D', mel: 'b5.4 f#5.2 d5.2 f#5.2 b5.2|b5.4 g5.2 d5.2 g5.2 b5.2|a5.4 f#5.2 d5.2 f#5.2 a5.2|e5.6 a5.4 g5.2|f#5.4 b5.2 d6.2 c#6.2 b5.2|g5.4 b5.2 d6.4 b5.2|c#6.2 b5.2 a5.2 g5.2 f#5.2 e5.2|d5.8 r.4' },
    accomp: { i: 'luth', bas: 50, c: '0.2.3.1.2.3.', f: '*.v.v.*.v.v.', v: 0.85 }, basse: { i: 'contrebasse', c: 'R.....5.....', f: 'R...R.5...5.', v: 0.9 },
    nappe: { i: 'cordes', v: 0.6 }, second: 'accordeon', perc: { maracas: 'o.....o.....' }, bat: { bodhran: 'X.o.x.X.o.x.', tambourin: '......x.....', bois: '..o...o.o...' }, choc: { grosse: 'X.....x.....', caisse: 'o.oo.oo.oo.o' } },

  // Désert : mode hijaz, oud et duduk, darbouka maqsoum
  sand: { mix: { nappe: 1.5, basse: -5.2, accomp: 2.2, lead: 6.7, second: 8.6, perc: 10.7, bat: -3, choc: -1.3, tout: -4.5 }, bpm: 96, pas: 16, temps: 4, forme: 'AaBbAPb', lead: ['duduk', 'oud'], oct: [0, 0], vl: [1.05, 1.25],
    A: { acc: 'D D Eb D Gm Eb Cm D', mel: 'a4.3 bb4.1 a4.2 g4.2 f#4.6 g4.2|a4.4 d5.4 c5.2 bb4.2 a4.4|bb4.3 c5.1 bb4.2 a4.2 g4.4 eb4.4|f#4.3 g4.1 f#4.2 eb4.2 d4.8|d5.3 eb5.1 d5.2 c5.2 bb4.4 g4.4|g4.2 bb4.2 eb5.4 d5.2 c5.2 bb4.4|c5.3 d5.1 c5.2 bb4.2 g4.4 eb4.4|f#4.2 g4.2 eb4.2 f#4.2 d4.8' },
    B: { acc: 'Gm Cm D Eb Gm Cm Eb D', mel: 'g5.6 f#5.2 g5.4 d5.4|eb5.3 f5.1 eb5.2 d5.2 c5.8|d5.2 eb5.2 f#5.4 a5.4 f#5.4|g5.4 eb5.4 bb4.8|bb4.2 c5.2 d5.4 g5.4 d5.4|eb5.4 c5.4 g4.8|bb4.3 a4.1 bb4.2 c5.2 eb5.4 c5.2 bb4.2|a4.2 bb4.2 a4.2 g4.2 f#4.4 d4.4' },
    accomp: { i: 'oud', bas: 45, c: '0..1..2...3..1..', f: '0.21..2.0.2131..', v: 0.75 }, basse: { i: 'contrebasse', c: 'R.......R.......', f: 'R..R..5.R...5...', v: 0.9 },
    nappe: { i: 'cordes', v: 0.55 }, second: 'violon', perc: { sagattes: '....o.......o...', tek: '..o...o.....o...' }, bat: { doum: 'X.......X.......', tek: '..x...xo..o.x.oo', tambourin: '....x.......x...' }, choc: { taiko: 'X.....x.X...x...', claque: '..o.o.o...o.o.oo' } },

  // Glacier : valse au célesta, verre et grelots
  ice: { mix: { nappe: -2.6, basse: -0.4, accomp: -1.3, lead: 2.2, second: 6.5, perc: 12.2, bat: 6.3, choc: -1.2, tout: -4 }, bpm: 104, pas: 12, temps: 4, forme: 'AaBbPaB', lead: ['celesta', 'violon'], oct: [0, 0], vl: [1.35, 0.95],
    A: { acc: 'Em D C Bm Em G Am B', mel: 'e5.4 g5.4 b5.4|a5.8 f#5.4|g5.4 e5.4 c5.4|d5.8 f#5.4|e5.4 g5.4 b5.4|d6.8 b5.4|c6.4 a5.4 e5.4|f#5.8 b4.4' },
    B: { acc: 'C G Am Em C D B Em', mel: 'g5.6 a5.2 g5.4|b5.8 d5.4|c6.6 b5.2 a5.4|g5.8 e5.4|e5.4 g5.4 c6.4|d6.6 c6.2 a5.4|b5.4 f#5.4 d#5.4|e5.12' },
    accomp: { i: 'harpe', bas: 52, c: '0...2...3...', f: '0.1.2.3.4.2.', v: 0.8 }, basse: { i: 'pizz', c: 'R...........', f: 'R.......5...', v: 1 },
    nappe: { i: 'verre', v: 1.1 }, second: 'glockenspiel', perc: { grelots: 'o...o...o...' }, bat: { grosse: 'x...........', caisse: '....o...o.o.', grelots: 'x.o.x.o.x.o.', triangle: 'o...........' }, choc: { taiko: 'X.....x.x...', chh: 'x.xxx.xxx.xx' } },

  // Volcan : cuivres, taikos et enclumes
  lava: { mix: { nappe: 0.7, basse: 0, accomp: 5.6, lead: 4.4, second: 6, perc: -0.5, bat: -1.6, choc: -3.7, tout: -6.9 }, bpm: 126, pas: 16, temps: 4, forme: 'AaBbPAb', lead: ['cuivres', 'violoncelle'], oct: [-1, -1], vl: [0.95, 1.2],
    A: { acc: 'Cm Cm Db Cm Ab Bb Db G', mel: 'c5.6 eb5.2 g5.6 f5.2|eb5.4 d5.2 eb5.2 c5.8|db5.6 f5.2 ab5.6 g5.2|g5.12 eb5.4|ab5.6 g5.2 eb5.4 c5.4|f5.6 eb5.2 d5.4 bb4.4|db5.4 f5.4 ab5.4 f5.4|g5.4 d5.4 b4.8' },
    B: { acc: 'Fm Cm Db Ab Fm Db G G', mel: 'c6.6 ab5.2 f5.8|g5.6 eb5.2 c5.8|f5.4 ab5.4 db6.8|c6.6 ab5.2 eb5.8|f5.3 g5.3 ab5.2 c6.8|db6.6 c6.2 ab5.8|b5.6 g5.2 d5.4 g5.4|g5.8 r.8' },
    accomp: { i: 'staccato', bas: 48, c: '0...0...1...0...', f: '0.00200.0.001020', v: 0.7 }, basse: { i: 'tuba', c: 'R...............', f: 'R..R..R.R..R..5.', v: 0.75 },
    nappe: { i: 'choeur', v: 0.6 }, second: 'cor', perc: { taiko: 'o.........o.....', chaine: '........o.......' }, bat: { taiko: 'X..x..x.X..x....', enclume: '....x.......x...', kick: 'x.......x.x.....', caisse: '....x..o.o..x..o' }, choc: { timbale: 'X...X...X...X.xx', crash: 'x...............', chh: 'x.x.x.x.x.x.x.xx' } },

  // Jungle : marimba, flûte de Pan et djembés, rythme en 3-3-2
  jungle: { mix: { nappe: 0.9, basse: -5.1, accomp: -1, lead: 7.6, second: 6.4, perc: 10.1, bat: 1.5, choc: -1.2, tout: -6.6 }, bpm: 114, pas: 16, temps: 4, forme: 'AaBbPaB', lead: ['pan', 'marimba'], oct: [0, 0], vl: [1.05, 1.15],
    A: { acc: 'Gm Gm F Gm Eb F Dm Gm', mel: 'g5.3 bb5.3 d6.2 r.2 c6.2 bb5.4|g5.3 f5.3 g5.2 r.2 d5.6|f5.3 a5.3 c6.2 r.2 bb5.2 a5.4|g5.3 bb5.3 g5.10|g5.3 bb5.3 eb6.2 r.2 d6.2 bb5.4|c6.3 a5.3 f5.2 r.2 g5.2 a5.4|a5.3 f5.3 d5.2 r.2 f5.6|g5.10 r.6' },
    B: { acc: 'Bb F Gm Dm Eb Bb F Gm', mel: 'd6.6 bb5.2 f5.8|c6.6 a5.2 f5.8|bb5.3 a5.3 g5.2 d5.8|f5.3 a5.3 d6.10|bb5.3 g5.3 eb5.2 g5.8|f5.3 bb5.3 d6.10|c6.3 bb5.3 a5.2 f5.8|g5.12 r.4' },
    accomp: { i: 'marimba', bas: 55, c: '0..2..1.0..2..1.', f: '0.120.130.120.31', v: 0.7 }, basse: { i: 'contrebasse', c: 'R.....R.....5...', f: 'R..R..R.R..5..8.', v: 0.9 },
    nappe: { i: 'voix', v: 0.5 }, second: 'kalimba', perc: { maracas: 'x.o.x.o.x.o.x.o.', bois: 'o.....o.....o...' }, bat: { djembe: 'X.....x.X.....x.', ton: '...x.....x..x...', claque: '....x.......x..o', agogo: 'x..o..x...o.x...' }, choc: { taiko: 'X..x..x.X..x..x.', conga: '.oo.oo.o.oo.oo.o' } },

  // Plage : calypso, steel-drum et ukulélé à contretemps
  beach: { mix: { nappe: 6.3, basse: -4.5, accomp: 5.7, lead: 7.7, second: 4.2, perc: 9.1, bat: 1.3, choc: 4, tout: -5.2 }, bpm: 104, pas: 16, temps: 4, forme: 'AaBbPAb', lead: ['steel', 'ocarina'], oct: [0, 0], vl: [1.15, 1],
    A: { acc: 'F Bb C F F Bb C F', mel: 'a5.3 c6.3 a5.2 f5.4 r.2 g5.2|bb5.3 d6.3 bb5.2 f5.6 r.2|g5.3 c6.3 bb5.2 g5.4 e5.4|f5.3 a5.3 c6.8 r.2|a5.3 c6.3 f6.4 d6.2 c6.4|d6.3 bb5.3 f5.2 bb5.4 d6.4|c6.3 bb5.3 g5.2 e5.4 g5.4|f5.10 r.6' },
    B: { acc: 'Dm Gm C F Dm Gm C F', mel: 'd6.4 a5.4 f5.4 a5.4|bb5.4 g5.2 a5.2 bb5.8|c6.4 g5.4 e5.4 g5.4|a5.4 f5.2 g5.2 a5.8|f6.4 d6.4 a5.4 d6.4|d6.3 bb5.3 g5.10|e5.3 g5.3 bb5.2 c6.4 e6.4|f6.8 r.8' },
    accomp: { i: 'ukulele', bas: 60, c: '....*.......*...', f: '..*.v.*...*.v.*.', v: 0.85 }, basse: { i: 'basse', c: 'R.......5.......', f: 'R.....R.5..5..8.', v: 0.95 },
    nappe: { i: 'accordeon', v: 0.28 }, second: 'marimba', perc: { maracas: 'x.ox.ox.x.ox.ox.' }, bat: { kick: 'x.....x.x.....x.', caisse: '......o.......o.', conga: '..x..xx...x..xx.', claves: 'x..x..x...x.x...' }, choc: { tom: 'X..x..x.X..x..xx', oh: '..x...x...x...x.' } },

  // Cirque : polka foraine, orgue de barbarie, tuba et xylophone
  circus: { mix: { nappe: 5, basse: -1.8, accomp: 13.5, lead: 6.5, second: 9.2, perc: 13.8, bat: 0.7, choc: 2.9, tout: -6 }, bpm: 132, pas: 16, temps: 4, forme: 'AaBbAPb', lead: ['accordeon', 'xylophone'], oct: [0, 0], vl: [1.1, 1.35],
    A: { acc: 'C C G7 G7 G7 G7 C C', mel: 'g5.2 f#5.2 g5.2 a5.2 g5.2 e5.2 c5.4|e5.2 d#5.2 e5.2 f5.2 e5.2 c5.2 g4.4|d5.2 c#5.2 d5.2 e5.2 d5.2 b4.2 g4.4|g5.2 f5.2 d5.2 b4.2 g4.8|f5.2 e5.2 f5.2 g5.2 f5.2 d5.2 b4.4|d5.2 c#5.2 d5.2 e5.2 d5.2 b4.2 g4.4|g5.2 f#5.2 g5.2 a5.2 g5.2 c6.2 e6.4|c6.4 g5.4 c6.4 r.4' },
    B: { acc: 'F C G7 C F C D7 G7', mel: 'a5.4 f5.2 a5.2 c6.4 a5.4|g5.4 e5.2 g5.2 c6.4 g5.4|f5.4 d5.2 f5.2 b5.4 g5.4|e5.4 g5.4 c6.8|a5.4 f5.2 a5.2 c6.4 f6.4|e6.4 c6.2 b5.2 c6.4 g5.4|f#5.4 a5.2 g5.2 f#5.4 d5.4|g5.4 d5.4 b4.4 r.4' },
    accomp: { i: 'accordeon', bas: 55, c: '....v.......v...', f: '..*...*...*...*.', v: 0.42 }, basse: { i: 'tuba', c: 'R.......5.......', f: 'R...5...R...5...', v: 0.85 },
    nappe: { i: 'orgue', v: 0.25 }, second: 'glockenspiel', perc: { tambourin: '....o.......o...' }, bat: { grosse: 'X...x...X...x...', caisse: '..x...x...x.x.xx', bois: 'x.x...x.x.x...x.' }, choc: { crash: 'x.......x.......', chh: 'x.x.x.x.x.x.x.x.', tom: '........x.x.xxxx' } },

  // Marécage : 6/8 traînant, basson et clarinette
  swamp: { mix: { nappe: -0.7, basse: -5.2, accomp: 3.5, lead: 5.6, second: 2.5, perc: 16, bat: 0.3, choc: -0.7, tout: -5 }, bpm: 60, pas: 12, temps: 6, forme: 'AaBbPAb', lead: ['basson', 'clarinette'], oct: [-1, 0], vl: [1.25, 1.05],
    A: { acc: 'Dm Dm Gm A Dm Bb A7 Dm', mel: 'd5.4 f5.2 a5.4 f5.2|d5.4 c#5.2 d5.6|g5.4 f5.2 g5.4 bb5.2|a5.6 e5.4 c#5.2|d5.4 f5.2 a5.4 d6.2|d6.4 bb5.2 f5.6|g5.4 e5.2 c#5.4 e5.2|d5.10 r.2' },
    B: { acc: 'Gm Dm A Dm Gm Dm E A', mel: 'bb5.4 a5.2 g5.4 d5.2|a5.4 g5.2 f5.4 d5.2|a5.4 g5.2 e5.4 c#5.2|f5.4 e5.2 d5.6|bb5.4 d6.2 g5.6|f5.4 a5.2 d6.6|b5.4 g#5.2 e5.4 g#5.2|a5.10 r.2' },
    accomp: { i: 'pizz', bas: 50, c: '0...2.1...2.', f: '0.2.1.3.2.1.', v: 0.9 }, basse: { i: 'contrebasse', c: 'R.....5.....', f: 'R...5.R...3.', v: 1 },
    nappe: { i: 'voix', v: 0.55 }, second: 'vibraphone', perc: { guiro: 'o.....o.....', bois: '....o.......' }, bat: { djembe: 'X.....x...x.', guiro: 'x...o.x...o.', tek: '..o...o.x...', bois: 'o.....o..o..' }, choc: { taiko: 'X...x.X...x.', chaine: 'x.....x.....' } },

  // Savane : kalimba, chœur grave et shékéré
  savanna: { mix: { nappe: 0.2, basse: -4.1, accomp: -1.3, lead: 7.4, second: 4.1, perc: 10.7, bat: 1.2, choc: -0.2, tout: -6.6 }, bpm: 102, pas: 16, temps: 4, forme: 'AaBbPaB', lead: ['ocarina', 'voix'], oct: [0, 0], vl: [1.05, 1],
    A: { acc: 'Am F C G Am F G Am', mel: 'a4.4 c5.4 e5.6 d5.2|c5.6 d5.2 c5.4 a4.4|g4.4 c5.4 e5.6 g5.2|d5.12 b4.4|a4.4 c5.4 e5.6 g5.2|a5.6 g5.2 f5.4 c5.4|d5.4 g5.4 d5.4 b4.4|a4.12 r.4' },
    B: { acc: 'F C G Am F C G G', mel: 'a5.8 g5.2 a5.2 c6.4|g5.8 e5.8|d5.4 g5.4 b5.6 a5.2|a5.8 e5.8|c6.6 a5.2 f5.8|g5.6 e5.2 c5.8|b4.4 d5.4 g5.8|d5.8 r.8' },
    accomp: { i: 'kalimba', bas: 57, c: '0..1..2..3..2..1', f: '0.13.120.13.1203', v: 0.85 }, basse: { i: 'contrebasse', c: 'R.....R.........', f: 'R..R..5.R.....8.', v: 0.95 },
    nappe: { i: 'voix', v: 0.7 }, second: 'marimba', perc: { maracas: 'x..x..x..x..x..x' }, bat: { djembe: 'X..x....X..x..x.', ton: '......x.....x.xx', claque: '....x......x....', agogo: 'x.x.xx.x.x.x.xx.' }, choc: { taiko: 'X.....x.X.x.....', tom: '..x.x.....x.x.xx' } },

  // Ciel : harpe, cordes lumineuses et glockenspiel
  sky: { mix: { nappe: -0.5, basse: -2.8, accomp: -1.9, lead: 6.5, second: 7.5, perc: 12.5, bat: 0.4, choc: -4, tout: -5.5 }, bpm: 118, pas: 16, temps: 4, forme: 'AaBbPaB', lead: ['flute', 'violon'], oct: [0, 0], vl: [1, 1],
    A: { acc: 'A E F#m D A E D,E A', mel: 'e5.4 a5.4 c#6.6 b5.2|b5.6 a5.2 g#5.4 e5.4|f#5.4 a5.4 c#6.6 e6.2|d6.8 a5.4 f#5.4|e5.4 a5.4 c#6.6 d6.2|e6.6 d6.2 b5.4 g#5.4|f#5.4 d5.4 g#5.4 b5.4|a5.12 r.4' },
    B: { acc: 'D A Bm F#m D A Bm E', mel: 'f#6.6 e6.2 d6.4 a5.4|e6.6 d6.2 c#6.4 a5.4|d6.4 b5.2 c#6.2 d6.4 f#6.4|c#6.8 a5.4 f#5.4|f#5.4 a5.4 d6.6 c#6.2|c#6.4 a5.4 e5.8|b5.4 d6.4 f#6.4 d6.4|e6.12 r.4' },
    accomp: { i: 'harpe', bas: 52, c: '0.1.2.3.4.3.2.1.', f: '0123432101234321', v: 0.72 }, basse: { i: 'basse', c: 'R.......5.......', f: 'R...R...5...8...', v: 0.8 },
    nappe: { i: 'cordes', v: 0.95 }, second: 'glockenspiel', perc: { triangle: 'o.......o.......' }, bat: { kick: 'X.......x.x.....', caisse: '....x.......x..o', chh: 'x.o.x.o.x.o.x.o.', tambourin: '....o.......o...' }, choc: { timbale: 'X.....x.X...x.xx', crash: 'x...............' } },

  // Cimetière : valse macabre, orgue, chœur et cloches
  crypt: { mix: { nappe: 2.2, basse: -2.6, accomp: 5.2, lead: 9.8, second: 6.9, perc: 6, bat: 6.2, choc: -0.7, tout: -8.9 }, bpm: 92, pas: 12, temps: 4, forme: 'AaBbPAb', lead: ['violon', 'orgue'], oct: [0, 0], vl: [1.05, 0.95],
    A: { acc: 'Cm Fm G Cm Ab Fm G7 G', mel: 'g5.4 eb5.4 c5.4|ab5.6 g5.2 f5.4|g5.4 d5.4 b4.4|c5.8 eb5.4|c6.4 ab5.4 eb5.4|f5.6 g5.2 ab5.4|g5.4 f5.4 d5.4|b4.8 g4.4' },
    B: { acc: 'Cm G Ab Eb Fm Cm D7 G', mel: 'c6.6 b5.2 c6.4|d6.8 b5.4|c6.6 bb5.2 ab5.4|g5.8 eb5.4|ab5.4 f5.4 c5.4|g5.4 eb5.4 c5.4|f#5.4 a5.4 c6.4|b5.8 g5.4' },
    accomp: { i: 'pizz', bas: 51, c: '....*...*...', f: '0...*.1.*.2.', v: 0.8 }, basse: { i: 'contrebasse', c: 'R...........', f: 'R.......5...', v: 1 },
    nappe: { i: 'choeur', v: 0.7 }, second: 'celesta', perc: { cloche: 'o...........', bois: '....o...o...' }, bat: { grosse: 'X...........', bois: '....x.o.x.oo', caisse: '....o...o...', chaine: '........o...' }, choc: { timbale: 'X...x...x.x.', gong: 'x...........' } },

  // Cristal : boîte à musique en mode lydien, verre et harpe
  crystal: { mix: { nappe: -3.8, basse: -1.6, accomp: -1.7, lead: 4.4, second: 1.7, perc: 12.1, bat: 3.7, choc: -1, tout: -4.3 }, bpm: 94, pas: 16, temps: 4, forme: 'AaBbPaB', lead: ['boite', 'flute'], oct: [0, 0], vl: [1.4, 0.95],
    A: { acc: 'G A Bm G Em A D D', mel: 'd6.3 b5.3 g5.2 b5.8|c#6.3 a5.3 e5.2 a5.8|d6.3 b5.3 f#5.2 d6.4 f#6.4|d6.6 b5.2 g5.8|b5.3 g5.3 e5.2 g5.4 b5.4|a5.3 c#6.3 e6.10|f#6.3 d6.3 a5.2 f#5.8|a5.12 r.4' },
    B: { acc: 'Bm F#m G D Em Bm G A', mel: 'f#6.6 e6.2 d6.4 b5.4|c#6.6 b5.2 a5.4 f#5.4|b5.4 d6.4 g6.6 f#6.2|f#6.8 d6.4 a5.4|e6.4 b5.4 g5.4 b5.4|d6.4 b5.4 f#5.8|g5.4 b5.4 d6.4 b5.4|c#6.8 e6.8' },
    accomp: { i: 'harpe', bas: 55, c: '0..1..2..3..2..1', f: '0.213.420.213.42', v: 0.75 }, basse: { i: 'basse', c: 'R...............', f: 'R.....R...5.....', v: 0.8 },
    nappe: { i: 'verre', v: 1.2 }, second: 'vibraphone', perc: { triangle: 'o.....o.........' }, bat: { kick: 'x.........x.....', claves: '....o.......o..o', chh: 'o.oxo.oxo.oxo.ox', grelots: '....x.......x...' }, choc: { taiko: 'X.....x...X.x...', crash: 'x...............' } },

  // Le Vide : accords sans gravité, thérémine et nappes
  void: { mix: { nappe: -0.5, basse: -4, accomp: 6.1, lead: 9.2, second: 2.7, bat: 2.1, choc: -0.6, tout: -5.8 }, bpm: 86, pas: 16, temps: 4, forme: 'AaPBbP', lead: ['theremine', 'vibraphone'], oct: [0, 0], vl: [0.95, 1.3],
    A: { acc: 'Em Cm G Ebm Em Cm F B', mel: 'b5.8 g5.4 e5.4|c6.6 b5.2 g5.4 eb5.4|d6.8 b5.4 g5.4|bb5.6 ab5.2 gb5.8|e5.4 g5.4 b5.4 e6.4|eb6.6 d6.2 c6.4 g5.4|c6.8 a5.4 f5.4|f#5.8 d#5.8' },
    B: { acc: 'Am Em F C Am Em F B', mel: 'e6.8 c6.4 a5.4|b5.8 g5.8|a5.6 b5.2 c6.4 f5.4|g5.8 e5.8|a5.4 c6.4 e6.6 d6.2|b5.12 g5.4|a5.4 c6.4 f6.8|d#6.8 b5.8' },
    accomp: { i: 'boite', bas: 60, c: '0.....2.....1...', f: '0..2.31..2.0.3..', v: 0.6 }, basse: { i: 'basse', c: 'R...............', f: 'R..R....R..R..8.', v: 0.95 },
    nappe: { i: 'nappe', v: 1.15 }, second: 'choeur', perc: { enfle: '................' }, bat: { kick: 'X..x......x.....', chh: 'o.o.o.o.o.o.o.oo', claves: '......o.......o.', tom: '............x.x.' }, choc: { taiko: 'X..x..x.X..x..x.', gong: 'x...............' } },

  // Boss : chœur, cuivres, timbales et ostinato de cordes
  boss: { mix: { nappe: 1, basse: -0.6, accomp: 3.4, lead: 1.8, second: 5.4, bat: -6, choc: 12, tout: -4.3 }, bpm: 144, pas: 16, temps: 4, forme: 'AaBbAb', lead: ['cuivres', 'choeur'], oct: [-1, 0], vl: [1, 1.15],
    A: { acc: 'Dm Dm Bb C Dm Gm A A7', mel: 'd5.4 f5.4 a5.6 bb5.2|a5.8 f5.4 d5.4|bb5.4 d6.4 f6.6 e6.2|e6.8 c6.4 g5.4|a5.4 d6.4 f6.6 e6.2|d6.6 bb5.2 g5.4 bb5.4|a5.4 c#6.4 e6.4 c#6.4|a5.12 r.4' },
    B: { acc: 'F C Gm Dm Bb F E A7', mel: 'c6.6 a5.2 f5.4 a5.4|g5.6 e5.2 c5.4 e5.4|bb5.6 a5.2 g5.4 d5.4|f5.6 a5.2 d6.8|d6.4 bb5.4 f5.4 d5.4|c6.4 a5.4 f5.8|e5.4 g#5.4 b5.4 e6.4|c#6.8 a5.8' },
    accomp: { i: 'staccato', bas: 50, c: '0.00200.0.002010', f: '0.00200.0.002010', v: 0.85 }, basse: { i: 'tuba', c: 'R..R..R.R..R..R.', f: 'R..R..R.R..R..5.', v: 0.7 },
    nappe: { i: 'choeur', v: 0.6 }, second: 'trompette', perc: {}, bat: { taiko: 'X..x..x.X.x.x...', timbale: 'X.......X.....xx', caisse: '....x..o....x.oo', kick: 'x.....x.x.......' }, choc: { crash: 'x...............', chh: 'x.xxx.xxx.xxx.xx', enclume: '....x.......x...' } },
};

/* ---------- Lecture des partitions ---------- */
const PART_TONS = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const PART_ACC = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus4: [0, 5, 7], dim: [0, 3, 6] };
function partNote(s) { const m = /^([a-g])([#b]?)(\d)$/.exec(s); return 12 * (+m[3] + 1) + PART_TONS[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
function partAccord(s) { const m = /^([A-G])([#b]?)(.*)$/.exec(s); const r = (PART_TONS[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12; return { nom: s, r, iv: PART_ACC[m[3]], pcs: PART_ACC[m[3]].map((i) => (r + i) % 12) }; }
// Rend { acc: [mesure → [accord, accord?]], mel: [mesure → [pas, midi, durée]] }
function partTheme(T) {
  return { acc: T.acc.split(' ').map((b) => b.split(',').map(partAccord)), mel: T.mel.split('|').map((b) => { let p = 0; const out = []; for (const x of b.split(' ')) { const [n, l] = x.split('.'); if (n !== 'r') out.push([p, partNote(n), +l]); p += +l; } out.total = p; return out; }) };
}
