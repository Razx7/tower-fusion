'use strict';
/* =====================================================================
   SON : moteur audio (WebAudio), aucun fichier : le jeu reste un simple index.html en file://.
   - instruments.js : les instruments (échantillons calculés) ; partitions.js : les morceaux ;
     bruitages.js : les bruitages et les ambiances de chaque monde.
   - moteur(ac)  : graphe audio (bus, réverbérations, limiteur), séquenceur, bruitages.
                   Il marche aussi sur un OfflineAudioContext, ce qui permet de tester le rendu.
   - SFX         : interface du jeu (play, music, mood, apply, ensure…).
   Réglages : SAVE.audio = { master, music, sfx, musicOn, sfxOn }.
   ===================================================================== */
const SFX = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // Niveau de chaque couche selon le moment du jeu ; fort : motifs « combat » ; vit : vitesse
  const COUCHES = ['nappe', 'basse', 'accomp', 'lead', 'second', 'perc', 'bat', 'choc'];
  const MOODS = {
    calm:   { nappe: 1.1,  basse: 0.7, accomp: 0.8, lead: 0,    second: 0,    perc: 0,   bat: 0, choc: 0, vit: 0.94 },
    menu:   { nappe: 0.95, basse: 0.9, accomp: 1,   lead: 1,    second: 0.7,  perc: 1,   bat: 0, choc: 0, vit: 1 },
    build:  { nappe: 0.95, basse: 0.8, accomp: 0.9, lead: 0.72, second: 0,    perc: 0.9, bat: 0, choc: 0, vit: 0.95 },
    battle: { nappe: 0.8,  basse: 1,   accomp: 1,   lead: 1,    second: 0.75, perc: 0.8, bat: 1, choc: 0, vit: 1, fort: 1 },
    risque: { nappe: 0.9,  basse: 1.1, accomp: 1.05, lead: 1.05, second: 0.85, perc: 0.8, bat: 1.1, choc: 0.7, vit: 1.05, fort: 1 },
    boss:   { nappe: 0.95, basse: 1.05, accomp: 1.05, lead: 1.1, second: 0.9, perc: 0.8, bat: 1.05, choc: 0.8, vit: 1, fort: 1 },
  };
  const COTE = { accomp: -0.28, lead: 0.06, second: 0.34, perc: 0.3, choc: -0.12 };              // place dans l'espace stéréo
  const REVERB = { nappe: 0.5, basse: 0.06, accomp: 0.3, lead: 0.42, second: 0.5, perc: 0.3, bat: 0.14, choc: 0.22 };
  // Volume de chaque percussion dans la musique
  const V_PERC = { kick: 0.62, caisse: 0.34, chh: 0.1, oh: 0.1, tom: 0.42, taiko: 0.62, grosse: 0.45, djembe: 0.55, ton: 0.34, claque: 0.24, conga: 0.34, doum: 0.6, tek: 0.24, bodhran: 0.5, tambourin: 0.17, maracas: 0.15,
    grelots: 0.14, triangle: 0.1, sagattes: 0.12, crash: 0.16, enfle: 0.14, gong: 0.26, bois: 0.2, claves: 0.12, agogo: 0.12, guiro: 0.14, enclume: 0.16, chaine: 0.12, cloche: 0.4, timbale: 0.6 };
  const COUP = { X: 1, x: 0.72, o: 0.42 };

  /* ---------- Moteur ---------- */
  function moteur(ac, leger) {                            // leger : sans réverbération (préparation avant le premier geste)
    const SR = ac.sampleRate;
    const out = ac.createGain(); out.gain.value = 0.9;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 4; comp.attack.value = 0.006; comp.release.value = 0.2;
    const lim = ac.createDynamicsCompressor();          // limiteur de sécurité : pas de saturation même quand tout joue
    lim.threshold.value = -5; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.09;
    out.connect(comp); comp.connect(lim); lim.connect(ac.destination);
    const master = ac.createGain(); master.connect(out);
    const sfxBus = ac.createGain(), musicBus = ac.createGain();
    sfxBus.connect(master); musicBus.connect(master);
    const ambBus = ac.createGain(); ambBus.gain.value = 1; ambBus.connect(sfxBus);

    const noiseBuf = ac.createBuffer(1, SR * 2, SR);
    { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    // Réverbération : quelques échos proches puis une traîne qui s'assombrit, différente à gauche et à droite
    const salle = (sec, puiss, sombre) => {
      const len = leger ? 2 : Math.floor(SR * sec), ir = ac.createBuffer(2, len, SR);
      for (let c = 0; c < 2; c++) {
        const d = ir.getChannelData(c); let y = 0;
        for (let i = 0; i < len; i++) { const x = i / len, kk = 0.75 * Math.pow(1 - x, sombre) + 0.04; y += kk * ((Math.random() * 2 - 1) - y); d[i] = y * Math.pow(1 - x, puiss) * Math.min(1, i / (SR * 0.012)); }
        for (let e = 0; e < 7; e++) { const i = Math.floor(SR * (0.009 + 0.011 * e + 0.004 * Math.random())); if (i < len) d[i] += (e % 2 ? -1 : 1) * 0.5 * Math.pow(0.75, e); }
      }
      return ir;
    };
    const musDuck = ac.createGain(), grave = ac.createBiquadFilter(); grave.type = 'highpass'; grave.frequency.value = 36; musDuck.connect(grave); grave.connect(musicBus);          // baisse temporaire de la musique (pause, jingles)
    const envoi = (ret, niveau, ir) => { const v = ac.createConvolver(); v.buffer = ir; const r = ac.createGain(); r.gain.value = niveau; v.connect(r); r.connect(ret); const s = ac.createGain(); s.connect(v); return s; };
    sfxBus.__send = envoi(sfxBus, 0.5, salle(1.1, 2.4, 1.2));
    ambBus.__send = sfxBus.__send;
    const musSend = envoi(musDuck, 0.62, salle(2.3, 2.6, 1.6));

    /* --- briques --- */
    function sortie(g, bus, o) {
      let fin = g;
      if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(p); fin = p; }
      fin.connect(bus);
      if (o.send && bus.__send) { const s = ac.createGain(); s.gain.value = o.send; fin.connect(s); s.connect(bus.__send); }
    }
    function env(g, t, peak, a, dur) {                                    // attaque a, extinction exponentielle à t+dur
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + Math.max(0.002, Math.min(a, dur * 0.8)));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    }
    // Oscillateur : o = { type, f, to (fréquence finale), a, lp, lpTo, send, pan }
    function osc(t, dur, vol, bus, o) {
      const s = ac.createOscillator(), g = ac.createGain();
      s.type = o.type || 'sine'; s.frequency.setValueAtTime(o.f, t);
      if (o.to) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + dur);
      env(g, t, vol, o.a || 0.004, dur);
      if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(o.lp, t); if (o.lpTo) f.frequency.exponentialRampToValueAtTime(Math.max(40, o.lpTo), t + dur); s.connect(f); f.connect(g); } else s.connect(g);
      sortie(g, bus, o); s.start(t); s.stop(t + dur + 0.05);
    }
    // Bruit filtré : o = { type, f, to, q, a, send, pan }
    function bruit(t, dur, vol, bus, o) {
      const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      const f = ac.createBiquadFilter(); f.type = o.type || 'lowpass'; f.Q.value = o.q || 0.7;
      f.frequency.setValueAtTime(Math.min(SR * 0.45, o.f), t); if (o.to) f.frequency.exponentialRampToValueAtTime(Math.max(40, Math.min(SR * 0.45, o.to)), t + dur);
      const g = ac.createGain(); env(g, t, vol, o.a || 0.003, dur);
      s.connect(f); f.connect(g); sortie(g, bus, o); s.start(t, Math.random() * 1.8); s.stop(t + dur + 0.05);
    }
    // Note d'un instrument : o = { send, pan, a, r, de (hauteur de départ : glissé) }
    function note(inst, midi, t, dur, vel, bus, o) {
      const F = INSTR.fiche(inst), s0 = INSTR.son(inst, midi), s = ac.createBufferSource(), g = ac.createGain(); o = o || {};
      const rate = INSTR.hz(midi) / s0.f0, v = vel * F.vol;
      s.buffer = s0.buf;
      if (o.de && F.glisse && o.de !== midi) { s.playbackRate.setValueAtTime(rate * Math.pow(2, (o.de - midi) / 12), t); s.playbackRate.exponentialRampToValueAtTime(rate, t + 0.05 * F.glisse); } else s.playbackRate.setValueAtTime(rate, t);
      let fin;
      if (s0.boucle) {
        const a = Math.min(o.a || F.a, Math.max(0.01, dur * 0.6)), r = o.r || F.r;
        s.loop = true; fin = t + dur + r * 1.6;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a);
        if (dur > 0.5) g.gain.linearRampToValueAtTime(v * 0.82, t + Math.max(a + 0.01, dur));          // le son tenu respire
        g.gain.setTargetAtTime(0, t + Math.max(a, dur), r / 3);
        if (F.vib && dur > 0.28) {
          const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = rnd(4.9, 5.7); const p = rate * (Math.pow(2, F.vib / 1200) - 1);
          lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + 0.14); lg.gain.linearRampToValueAtTime(p, t + Math.min(dur, 0.55));
          l.connect(lg); lg.connect(s.playbackRate); l.start(t); l.stop(fin);
        }
        if (F.chiff) bruit(t, 0.06, v * F.chiff * 0.35, bus, { type: 'bandpass', f: INSTR.hz(midi) * 2.5, q: 1.2 });
      } else {
        g.gain.setValueAtTime(v, t); fin = Math.min(t + s0.buf.duration / rate, t + dur + 0.6);
        g.gain.setTargetAtTime(0, t + dur, 0.12);
      }
      if (F.ouvre) {                                                          // cuivres : le timbre s'ouvre avec le souffle
        const f = ac.createBiquadFilter(), h = INSTR.hz(midi), haut = Math.min(9000, h * 5 * F.ouvre * (0.6 + vel * 0.7) + 500); f.type = 'lowpass'; f.Q.value = 0.6;
        f.frequency.setValueAtTime(h * 1.5 + 200, t); f.frequency.linearRampToValueAtTime(haut, t + 0.07); f.frequency.linearRampToValueAtTime(haut * 0.6, t + Math.max(0.1, dur)); s.connect(f); f.connect(g);
      } else s.connect(g);
      sortie(g, bus, o);
      s.start(t, s0.boucle ? Math.random() * s0.buf.duration : 0); s.stop(fin);
    }
    function frappe(nom, t, vel, bus, o) {
      if (!vel) return; o = o || {};
      const s = ac.createBufferSource(), g = ac.createGain(), b = INSTR.son(nom, 0).buf, r = o.rate || 1;
      s.buffer = b; s.playbackRate.value = r; g.gain.value = vel; s.connect(g); sortie(g, bus, o); s.start(t); s.stop(t + b.duration / r + 0.02);
    }

    /* ---------- Séquenceur ---------- */
    let accords = [[-1, partAccord('G')]];                                    // accords joués, avec leur heure : les bruitages s'accordent dessus
    const accordA = (t) => { let c = accords[0][1]; for (const [x, a] of accords) if (x <= t + 0.03) c = a; return c; };
    const cache = {};
    function lire(id) { if (!cache[id]) { const P = PARTITIONS[id]; cache[id] = { P, A: partTheme(P.A), B: partTheme(P.B) }; } return cache[id]; }
    // n-ième note de l'accord en montant depuis `bas`
    function degre(a, n, bas) { const L = []; for (let m = bas; L.length < a.pcs.length; m++) if (a.pcs.includes(m % 12)) L.push(m); return L[n % L.length] + 12 * Math.floor(n / L.length); }
    // Seconde voix : la note de l'accord placée 3 à 9 demi-tons sous la mélodie
    function sousVoix(a, m) { for (let d = 3; d < 10; d++) if (a.pcs.includes((m - d) % 12)) return m - d; return m - 12; }
    // Voix de la nappe : la position de l'accord la plus proche de la précédente
    function voisins(a, avant) {
      let best = null, bd = 1e9;
      for (let inv = 0; inv < a.pcs.length; inv++) for (let o = 4; o < 6; o++) {
        const v = []; let m = 12 * o + a.pcs[inv]; if (m < 50 || m > 63) continue;
        for (let i = 0; i < Math.min(3, a.pcs.length); i++) { while (m % 12 !== a.pcs[(inv + i) % a.pcs.length]) m++; v.push(m); }
        const d = avant ? v.reduce((s, x, i) => s + Math.abs(x - avant[i]), 0) : Math.abs(v[1] - 60);
        if (d < bd) { bd = d; best = v; }
      }
      return best || [degre(a, 0, 52), degre(a, 1, 52), degre(a, 2, 52)];
    }

    // Une session = un morceau en cours, avec ses couches. `sec` : répétition à vide (liste les échantillons nécessaires)
    function session(id, moodId, sec) {
      const T = lire(id), P = T.P, mix = (c) => Math.pow(10, ((P.mix && P.mix[c]) || 0) / 20), S = { id, mood: moodId, veut: null, pas: 0, mes: 0, part: 0, next: ac.currentTime + 0.06, voix: null, der: 0, couche: {}, mort: false };
      if (!sec) {
        S.bus = ac.createGain(); const vol = ac.createGain(); vol.gain.value = mix('tout'); S.bus.connect(vol); vol.connect(musDuck);
        for (const c of COUCHES) {
          const g = S.couche[c] = ac.createGain(), w = ac.createGain(); g.gain.value = MOODS[moodId][c] * mix(c); w.gain.value = REVERB[c];
          let f = g; if (COTE[c] && ac.createStereoPanner) { f = ac.createStereoPanner(); f.pan.value = COTE[c]; g.connect(f); }
          f.connect(S.bus); g.connect(w); w.connect(musSend);
        }
      }
      const N = (c, inst, m, t, d, v, o) => { if (sec) sec(inst, m); else if (S.solo ? S.solo === c : MOODS[S.mood][c] > 0) note(inst, m, Math.max(ac.currentTime, t), d, v, S.couche[c], o); };
      const D = (c, nom, t, v, o) => { if (sec) { if (nom !== 'timbale' && nom !== 'cloche') sec(nom, 0); } else if (S.solo ? S.solo === c : MOODS[S.mood][c] > 0) frappe(nom, Math.max(ac.currentTime, t), v, S.couche[c], o); };
      const accordDe = (th, mes, pas) => { const a = th.acc[mes]; return a[a.length > 1 && pas >= P.pas / 2 ? 1 : 0]; };
      function change(t) {                                                      // nouvelle ambiance, calée sur la musique
        const m = S.veut, M = MOODS[m], avant = S.mood, fort = !!M.fort && !MOODS[avant].fort; S.veut = null; S.mood = m;
        for (const c of COUCHES) S.couche[c].gain.setTargetAtTime(M[c] * mix(c), t, M[c] > MOODS[avant][c] ? 0.03 : 0.35);
        if (fort) { S.part = (S.part + 1) % P.forme.length; if (P.forme[S.part] === 'P') S.part = (S.part + 1) % P.forme.length; S.mes = 0; S.pas = 0; D('bat', 'crash', t, 0.22); D('bat', 'taiko', t, 0.7); }   // la vague part : on attaque une nouvelle phrase
      }
      function perc(groupe, couche, pas, t, sd, coupe) {
        for (const nom in groupe) {
          const v = COUP[groupe[nom][pas]]; if (!v || (coupe && (nom === 'caisse' || nom === 'tom'))) continue;
          const f = v * V_PERC[nom] * rnd(0.9, 1.08), o = { rate: rnd(0.985, 1.015) };
          if (nom === 'timbale') { const a = accordDe(T[P.forme[S.part].toUpperCase() === 'B' ? 'B' : 'A'], S.mes, pas); N(couche, 'timbale', degre(a, 0, 36) + (pas % P.temps ? 7 : 0), t, sd * 4, f); }
          else if (nom === 'cloche') N(couche, 'cloche', degre(accordDe(T.A, S.mes, pas), 0, 55), t, sd * P.pas, f);
          else D(couche, nom, t, f, o);
        }
      }
      S.un = () => {                                                             // joue un pas
        const M = MOODS[S.mood], sd = 60 / (P.bpm * M.vit) / P.temps, t = S.next + (P.swing && S.pas % 2 ? sd * P.swing : 0), pas = S.pas;
        if (S.veut && !sec && (pas === 0 || pas === P.pas / 2)) { change(t); if (S.pas !== pas) return; }
        const F = P.forme[S.part], th = T[F.toUpperCase() === 'B' ? 'B' : 'A'], a = accordDe(th, S.mes, pas), bis = F === F.toLowerCase(), pont = F === 'P', fort = !!M.fort;
        const chg = pas === 0 || (pas === P.pas / 2 && th.acc[S.mes].length > 1), dur = sd * (th.acc[S.mes].length > 1 ? P.pas / 2 : P.pas), hum = () => rnd(-0.006, 0.006);
        if (chg) {
          if (!sec) { accords.push([t, a]); if (accords.length > 8) accords.shift(); }
          S.voix = voisins(a, S.voix); S.voix.forEach((m) => N('nappe', P.nappe.i, m, t, dur * 0.96, 0.3 * P.nappe.v));
        }
        // Basse
        const pb = fort ? P.basse.f : P.basse.c, cb = pb[pas];
        if (cb !== '.') { let n = 1; while (pas + n < P.pas && pb[pas + n] === '.') n++; const r = degre({ pcs: [a.r] }, 0, 33); N('basse', P.basse.i, r + (cb === '5' ? 7 : cb === '8' ? 12 : cb === '3' ? a.iv[1] : 0), t, Math.min(sd * n * 0.92, 1.6), (pas === 0 ? 0.62 : 0.52) * P.basse.v); }
        // Accompagnement
        const ca = (fort || pont ? P.accomp.f : P.accomp.c)[pas], I = P.accomp;
        if (ca === '*' || ca === 'v') { const tenu = INSTR.fiche(I.i).a !== undefined, L = [0, 1, 2, 3].map((n) => degre(a, n, I.bas)); if (ca === 'v') L.reverse(); L.slice(0, tenu ? 3 : 4).forEach((m, n) => N('accomp', I.i, m, t + (tenu ? 0 : n * 0.011), sd * (tenu ? 1.3 : 3), 0.3 * I.v * (ca === '*' ? 1 : 0.7))); }
        else if (ca !== '.') N('accomp', I.i, degre(a, +ca, I.bas), t + hum(), INSTR.fiche(I.i).a !== undefined ? sd * 0.8 : sd * 4, 0.42 * I.v * (pas % P.temps === 0 ? 1.1 : 0.88) * rnd(0.9, 1.08));
        // Mélodie, seconde voix et pont
        const k = bis ? 1 : 0;
        if (!pont) for (const [p, m, l] of th.mel[S.mes]) if (p === pas) {
          const mi = m + 12 * P.oct[k], d = sd * l * 0.94, v = 0.44 * P.vl[k] * (pas === 0 ? 1.08 : pas % P.temps === 0 ? 1 : 0.9) * rnd(0.94, 1.06), av = S.der && d > 0.2 ? S.der : 0;
          N('lead', P.lead[k], mi, t + hum(), d, v, { de: av }); S.der = mi;
          if (bis || l >= 4) { const f2 = INSTR.fiche(P.second), tenu = f2.a !== undefined; let h = sousVoix(a, m); if (!tenu && !bis) h += 12; while (h > 86) h -= 12; N('second', P.second, h, t + hum(), tenu ? d : Math.max(d, 0.4), 0.26 * (bis ? 1 : 0.8)); }
        }
        if (pont && pas % (P.pas / 2) === 0) N(pas ? 'second' : 'lead', pas ? P.second : P.lead[S.mes >> 2 & 1], degre(a, pas ? 4 : 3, 60) + (pas ? 0 : 12 * P.oct[S.mes >> 2 & 1]), t, sd * P.pas * 0.45, 0.3);
        // Percussions ; dernière mesure d'une phrase : relance de batterie
        const relance = S.mes === 7 && pas >= P.pas - P.temps && fort;
        perc(P.perc, 'perc', pas, t, sd); perc(P.bat, 'bat', pas, t, sd, relance); perc(P.choc, 'choc', pas, t, sd, relance);
        if (relance) { D('bat', pas % 2 ? 'caisse' : 'tom', t, 0.2 + 0.05 * (pas - P.pas + P.temps), { rate: 1.25 - 0.05 * (pas - P.pas + P.temps) }); }
        if (fort && S.mes === 0 && pas === 0 && S.part % 2 === 0) D('bat', 'crash', t, V_PERC.crash);
        S.next += sd; S.pas++;
        if (S.pas >= P.pas) { S.pas = 0; if (++S.mes >= 8) { S.mes = 0; S.part = (S.part + 1) % P.forme.length; } }
      };
      S.fill = (fin) => { while (S.next < fin) S.un(); };
      S.setMood = (m) => { if (MOODS[m] && m !== S.mood) S.veut = m; else S.veut = null; };
      return S;
    }
    // Échantillons nécessaires à un morceau : [[instrument, midi], …] sans doublon
    function besoins(id) {
      const vus = new Map(), s = session(id, 'boss', (i, m) => { const c = INSTR.cle(i, m); if (!vus.has(c)) vus.set(c, [i, m]); });
      const P = PARTITIONS[id]; for (const m of ['build', 'boss']) { s.mood = m; s.part = s.mes = s.pas = 0; for (let n = 0; n < P.forme.length * 8 * P.pas; n++) { s.un(); if (m === 'build' && n === 2 * P.pas) vus.debut = vus.size; } }   // debut : de quoi jouer les 2 premières mesures
      for (const n of ['crash', 'taiko', 'tom', 'caisse']) vus.set(n, [n, 0]);
      return vus;
    }

    /* ---------- Bruitages et ambiances ---------- */
    let B = sfxBus, pos = 0;
    const o2 = (o) => (pos ? Object.assign({}, o, { pan: (o && o.pan || 0) + pos }) : o || {});
    const kit = {
      rnd, pick, jit: (f) => f * rnd(0.96, 1.04), hz: INSTR.hz,
      osc: (t, d, v, o) => osc(t, d, v, B, o2(o)), bruit: (t, d, v, o) => bruit(t, d, v, B, o2(o)),
      note: (i, m, t, d, v, o) => note(i, m, t, d, v, B, o2(Object.assign({ send: 0.15 }, o))), frappe: (n, t, v, o) => frappe(n, t, v, B, o2(o)),
      ac: (i, bas) => degre(kit.accord, i, bas), accord: accords[0][1],
    };
    const DEF = BRUITS(kit), sounds = {};
    for (const nom of Object.keys(DEF)) sounds[nom] = (t, pan) => {
      const g = ac.createGain(), w = ac.createGain(); g.gain.value = w.gain.value = BRUITS_NIVEAU[nom] || 1;
      g.connect(sfxBus); w.connect(sfxBus.__send); g.__send = w;
      B = g; pos = pan || 0; kit.accord = accordA(t); try { DEF[nom](t); } finally { B = sfxBus; pos = 0; }
    };
    // Fond sonore d'un monde : bruit filtré qui va et vient ; rend { stop, eclat }
    function ambiance(id) {
      const A = AMBIANCES[id]; if (!A) return null;
      const g = ac.createGain(), t = ac.currentTime, [type, f, q, v, prof, per] = A.fond; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 2.5); g.connect(ambBus); g.__send = sfxBus.__send;
      const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), va = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
      s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; va.gain.value = v * (1 - prof / 2); l.frequency.value = 1 / per; lg.gain.value = v * prof / 2;
      s.connect(fl); fl.connect(va); va.connect(g); l.connect(lg); lg.connect(va.gain); s.start(); l.start();
      const E = ECLATS({ rnd, osc: (tt, d, vv, o) => osc(tt, d, vv, g, o), bruit: (tt, d, vv, o) => bruit(tt, d, vv, g, o) });
      return { id, eclat: () => A.eclats[2](E, ac.currentTime + 0.05), attente: () => rnd(A.eclats[0], A.eclats[1]), stop() { const n = ac.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, 0.4); s.stop(n + 2.5); l.stop(n + 2.5); setTimeout(() => g.disconnect(), 3000); } };
    }
    return { SR, master, sfxBus, musicBus, musDuck, ambBus, session, besoins, sounds, ambiance };
  }

  /* ---------- Interface avec le jeu ---------- */
  let ac = null, E = null, ses = null, curTheme = null, curMood = 'build', timer = 0, wantTheme = 'menu', wantOn = false, essai = 0;
  let amb = null, eclatA = 0;
  const lastPlay = {}, recent = [], pops = [], cles = {};
  const A = () => (typeof SAVE !== 'undefined' && SAVE && SAVE.audio) || { master: 0.8, music: 0.7, sfx: 0.9, musicOn: true, sfxOn: true };
  // Sons permis pendant la démonstration du menu ; sons jamais écartés par la limite de polyphonie
  const liste = (s) => Object.fromEntries(s.split(' ').map((x) => [x, 1]));
  const UI_SOUNDS = liste('click hover open close error page choix retire depart coin gem achat merge unlock achieve star jackpot coffre win lose spell');
  const IMPORTANT = liste('win lose boss mortBoss merge4 hybrid achieve jackpot levelup hurt wave clear pouvoir impactMeteore meteore gel soin pluieor');
  const curve = (v) => Math.pow(Math.max(0, Math.min(1, v)), 1.8);

  function ensure() {
    if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ac = new AC({ latencyHint: 'interactive' }); E = moteur(ac); apply(); } catch (e) { ac = null; E = null; return false; }
    return true;
  }
  // Applique les réglages (volumes et interrupteurs)
  function apply() {
    if (!ac) return;
    const a = A(), t = ac.currentTime;
    E.sfxBus.gain.setTargetAtTime(a.sfxOn ? curve(a.sfx) : 0, t, 0.03);
    E.musicBus.gain.setTargetAtTime(a.musicOn ? curve(a.music) * GAIN_MUSIQUE : 0, t, 0.05);
    E.master.gain.setTargetAtTime(curve(a.master), t, 0.03);
    if (!a.musicOn) stopMusic(); else if (wantOn) music(true, wantTheme);
    ambiance();
  }
  // Place à l'écran (−0,45 à 0,45) d'un point de la carte, en cases
  function place(x, y) {
    if (typeof x !== 'number' || typeof W === 'undefined') return 0;
    const v = typeof ROT !== 'undefined' && ROT ? 1 - (y || 0) * TILE / H : x * TILE / W;
    return Math.max(-0.45, Math.min(0.45, (v - 0.5) * 0.9));
  }
  function play(name, x, y) {
    const a = A();
    if (!a.sfxOn || a.master <= 0 || a.sfx <= 0 || !ensure() || !E.sounds[name]) return;
    if (typeof S !== 'undefined' && S && S.demo && !UI_SOUNDS[name]) return;      // le menu animé reste silencieux
    const now = performance.now();
    if (lastPlay[name] && now - lastPlay[name] < (name === 'hover' ? 70 : IMPORTANT[name] ? 45 : 60)) return;
    lastPlay[name] = now;
    while (recent.length && now - recent[0] > 120) recent.shift();                  // limite de polyphonie : au plus 10 sons / 120 ms
    if (recent.length >= 10 && !IMPORTANT[name]) return;
    recent.push(now);
    try { E.sounds[name](ac.currentTime + 0.005, place(x, y)); } catch (e) { /* un son raté ne doit jamais bloquer le jeu */ }
    if (name === 'pop' || name.startsWith('mort')) combo(now);
    if (name === 'win' || name === 'lose') { setMood('calm'); duck(5.5, 0.0001); }
  }
  function combo(now) {                                  // beaucoup d'ennemis détruits en peu de temps
    pops.push(now); while (pops.length && now - pops[0] > 900) pops.shift();
    if (pops.length >= 7 && now - (lastPlay.combo || 0) > 3000) { pops.length = 0; play('combo'); }
  }
  // Baisse temporaire de la musique (jingles, pause)
  function duck(sec, level) {
    if (!ac || !E) return;
    const g = E.musDuck.gain, t = ac.currentTime;
    g.cancelScheduledValues(t); g.setTargetAtTime(level, t, 0.15);
    if (level < 1) g.setTargetAtTime(1, t + sec, 0.8);
  }
  function tick() {
    if (!ac) return;
    if (ses) ses.fill(ac.currentTime + 0.5);
    if (amb && ac.currentTime > eclatA) { amb.eclat(); eclatA = ac.currentTime + amb.attente(); }
  }
  // Un boss a son propre morceau ; tout le reste se joue dans le thème du monde
  const morceau = () => (curMood === 'boss' ? 'boss' : wantTheme);
  function setMood(m) {
    curMood = m;
    if (!wantOn || !ac || !curTheme) return;
    if (morceau() !== curTheme) startMusic(morceau()); else if (ses && ses.id === curTheme) ses.setMood(m);
  }
  // Prépare les instruments par petits bouts (le jeu ne saccade pas), puis enchaîne en fondu
  function startMusic(theme) {
    if (!ensure()) return;
    const moi = ++essai; curTheme = theme;
    if (!cles[theme]) cles[theme] = E.besoins(theme);
    const tous = [...cles[theme].values()], debut = theme === 'boss' ? tous.length : cles[theme].debut || tous.length;
    let n = 0, parti = false; const appel = performance.now();
    (function suite() {
      if (moi !== essai) return;
      const t0 = performance.now(), part = parti ? 5 : t0 - appel > 400 ? 30 : 9;      // appareil lent : de plus grosses bouchées
      while (n < tous.length && performance.now() - t0 < part) { const [i, m] = tous[n++]; INSTR.son(i, m); }
      if (n < tous.length) setTimeout(suite, parti ? 30 : 0);
      if (parti || n < debut) return;
      parti = true;
      couper(0.18);
      for (const k of Object.keys(cles)) if (k !== theme && k !== wantTheme && (k !== 'boss' || theme === 'menu')) { INSTR.oublier([...cles[k].keys()].filter((c) => !cles[theme].has(c) && !(cles[wantTheme] && cles[wantTheme].has(c)))); delete cles[k]; }
      ses = E.session(theme, theme === 'menu' ? 'menu' : curMood === 'menu' ? 'build' : curMood);
      ses.bus.gain.value = 0.0001; ses.bus.gain.setTargetAtTime(1, ac.currentTime, theme === 'boss' ? 0.04 : 0.25);
      ses.fill(ac.currentTime + 0.5);
      if (!timer) timer = setInterval(tick, 100);
    })();
  }
  function couper(tau) {
    if (!ses) return;
    const old = ses, t = ac.currentTime; ses = null;
    old.bus.gain.cancelScheduledValues(t); old.bus.gain.setTargetAtTime(0.0001, t, tau);
    setTimeout(() => { try { old.bus.disconnect(); } catch (e) { /* déjà détaché */ } }, 2500);   // libère tout le sous-graphe
  }
  function stopMusic() { essai++; if (ac) couper(0.3); curTheme = null; }
  function ambiance() {
    if (!ac) return;
    const id = A().sfxOn && wantTheme !== 'menu' ? wantTheme : null;
    if ((amb && amb.id) === id) return;
    if (amb) amb.stop();
    amb = id ? E.ambiance(id) : null; eclatA = ac.currentTime + 1.5;
    if (amb && !timer) timer = setInterval(tick, 100);
  }
  // music(true, 'lava') : lance (ou change) la musique ; music(false) : coupe en douceur
  function music(on, theme) {
    wantOn = !!on; if (theme) wantTheme = PARTITIONS[theme] ? theme : 'grass';
    ambiance();
    const a = A();
    if (!on || !a.musicOn) { stopMusic(); return; }
    if (!ensure()) return;
    if (theme && curMood === 'boss' && curTheme !== 'boss') curMood = 'build';
    if (curTheme !== morceau()) startMusic(morceau());
  }
  function mood(m) { if (MOODS[m]) setMood(m); }
  // Dès l'ouverture, avant tout geste : prépare les instruments du menu et ceux des clics, un par un
  function prechauffe() {
    const a = A(); if (ac || typeof OfflineAudioContext === 'undefined') return;
    let l; try { cles.menu = moteur(new OfflineAudioContext(2, 1, 44100), true).besoins('menu'); l = a.musicOn ? [...cles.menu.values()] : []; } catch (e) { return; }
    if (a.sfxOn) l.unshift(['bois', 0], ['marimba', 84], ['harpe', 67], ['harpe', 74]);
    (function suite() { const x = l.shift(); if (!x) return; INSTR.son(x[0], x[1]); setTimeout(suite, 25); })();
  }
  // Onglet caché : tout se tait et l'appareil se repose
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); });

  /* ---------- Banc d'essai hors ligne (tools/audio-test.js) : rend un son ou la musique sans carte son ---------- */
  // Sonie (LUFS, pondération K) : maximum glissant sur 0,4 s pour un bruitage, moyenne filtrée pour une musique
  function sonie(buf, max) {
    const sr = buf.sampleRate, w = Math.floor(sr * 0.4), pas = w >> 1, z = [];
    for (let c = 0; c < buf.numberOfChannels; c++) {
      let d = buf.getChannelData(c);
      for (const k of [[1.5309, -2.6509, 1.1691, -1.6636, 0.7125], [1, -2, 1, -1.98913, 0.98916]]) { const y = new Float32Array(d.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < d.length; i++) { const v = k[0] * d[i] + k[1] * x1 + k[2] * x2 - k[3] * y1 - k[4] * y2; x2 = x1; x1 = d[i]; y2 = y1; y1 = v; y[i] = v; } d = y; }
      z.push(d);
    }
    let L = []; for (let i = 0; i + w <= z[0].length; i += pas) { let s = 0; for (const d of z) for (let j = i; j < i + w; j++) s += d[j] * d[j]; L.push(s / w); }
    const lu = (v) => -0.691 + 10 * Math.log10(v + 1e-12), moy = (a) => a.reduce((x, v) => x + v, 0) / (a.length || 1);
    if (max) return lu(Math.max(...L));
    L = L.filter((v) => lu(v) > -70); const m = lu(moy(L)); return lu(moy(L.filter((v) => lu(v) > m - 10)));
  }
  async function render(kind, name, seconds, opt) {
    const sr = 44100, oc = new OfflineAudioContext(2, Math.ceil(sr * seconds), sr), e = moteur(oc); opt = opt || {};
    e.master.gain.value = 1; e.sfxBus.gain.value = 1; e.musicBus.gain.value = GAIN_MUSIQUE;
    if (kind === 'sfx') e.sounds[name](0.01);
    else { const s = e.session(name, opt.mood || 'battle'); s.next = 0.01; s.part = opt.part || 0; if (opt.solo) { s.solo = opt.solo; for (const k of COUCHES) s.couche[k].gain.value = k === opt.solo ? s.couche[k].gain.value / (MOODS[s.mood][k] || 1) : 0; } s.fill(seconds); }
    const buf = await oc.startRendering(), d = buf.getChannelData(0), n = d.length;
    let peak = 0, sum = 0, maxStep = 0, last = 0, nan = 0, peakAt = 0;
    for (let i = 0; i < n; i++) { const v = d[i]; if (v !== v) nan++; const a = Math.abs(v); if (a > peak) { peak = a; peakAt = i / sr; } sum += v * v; const s = Math.abs(v - (i ? d[i - 1] : 0)); if (s > maxStep) maxStep = s; if (a > 0.0005) last = i; }
    const r = { peak, peakAt, rms: Math.sqrt(sum / n), maxStep, nan, tail: last / sr, seconds, head: Math.abs(d[n - 1]), lufs: sonie(buf, kind === 'sfx') };
    if (opt.brut) r.brut = [0, 1].map((c) => buf.getChannelData(c));
    return r;
  }

  const list = () => ({ sfx: Object.keys(moteur(new OfflineAudioContext(2, 1, 44100)).sounds), themes: Object.keys(PARTITIONS) });
  const state = () => ({ ctx: ac ? ac.state : 'none', theme: curTheme, mood: ses ? ses.veut || ses.mood : null, playing: !!ses, ambiance: amb ? amb.id : null, memoire: INSTR.taille() });
  return { play, music, mood, prechauffe, apply, ensure, duck, render, list, state };
})();

// Les navigateurs exigent un geste de l'utilisateur avant de jouer du son : on prépare l'audio au premier appui
window.addEventListener('load', () => { setTimeout(SFX.prechauffe, 600); });
window.addEventListener('pointerdown', () => { SFX.ensure(); }, { passive: true });
window.addEventListener('keydown', () => { SFX.ensure(); }, { passive: true });
