'use strict';

/* =====================================================================
   SON : musique composée et bruitages synthétisés en code (WebAudio).
   Aucun fichier audio : le jeu reste un simple index.html ouvrable en file://.
   - engine(ac)  : construit le graphe audio (bus, réverbération, écho, compresseur),
                   les voix (pad, basse, arpège, mélodie, batterie) et tous les bruitages.
                   Il marche aussi sur un OfflineAudioContext, ce qui permet de tester le rendu.
   - SFX         : interface du jeu (play, music, mood, apply, ensure…).
   Réglages : SAVE.audio = { master, music, sfx, musicOn, sfxOn }.
   ===================================================================== */
const SFX = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ---------- Univers musicaux : un par monde + le menu ---------- */
  // root : tonique (Hz) ; scale : demi-tons ; prog : degrés des 4 accords (répétés) ; bpm ; style de batterie
  const THEMES = {
    menu:    { bpm: 90,  root: 196, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 5, 3, 4], kit: 'soft' },
    grass:   { bpm: 108, root: 196, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 4, 5, 3], kit: 'pop' },
    sand:    { bpm: 100, root: 175, scale: [0, 1, 4, 5, 7, 8, 10], prog: [0, 1, 0, 6], kit: 'tribal' },
    ice:     { bpm: 96,  root: 262, scale: [0, 2, 3, 5, 7, 9, 10], prog: [0, 3, 0, 4], kit: 'soft' },
    lava:    { bpm: 122, root: 147, scale: [0, 1, 3, 5, 7, 8, 10], prog: [0, 1, 5, 6], kit: 'heavy' },
    jungle:  { bpm: 112, root: 185, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 6, 4], kit: 'tribal' },
    beach:   { bpm: 116, root: 220, scale: [0, 2, 4, 5, 7, 9, 10], prog: [0, 6, 3, 0], kit: 'pop' },
    circus:  { bpm: 126, root: 233, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 3, 4, 0], kit: 'pop' },
    swamp:   { bpm: 88,  root: 131, scale: [0, 2, 3, 5, 7, 8, 11], prog: [0, 5, 3, 4], kit: 'heavy' },
    savanna: { bpm: 104, root: 165, scale: [0, 2, 3, 5, 7, 9, 10], prog: [0, 6, 5, 6], kit: 'tribal' },
    sky:     { bpm: 118, root: 247, scale: [0, 2, 4, 7, 9],        prog: [0, 3, 4, 5], kit: 'pop' },
    crypt:   { bpm: 84,  root: 123, scale: [0, 2, 3, 5, 7, 8, 11], prog: [0, 5, 2, 4], kit: 'heavy' },
    crystal: { bpm: 92,  root: 220, scale: [0, 2, 4, 6, 7, 11],    prog: [0, 4, 1, 3], kit: 'soft' },
    void:    { bpm: 100, root: 165, scale: [0, 2, 4, 6, 8, 10],    prog: [0, 2, 4, 1], kit: 'soft' },
  };
  // Intensité : niveau de chaque couche (pad, basse, arpège, mélodie, batterie)
  const MOODS = {
    calm:   { pad: 1.0, bass: 0.55, arp: 0.5, lead: 0.0, drums: 0.0, arp16: 0 },
    menu:   { pad: 0.9, bass: 0.7,  arp: 0.8, lead: 0.7, drums: 0.35, arp16: 0 },
    build:  { pad: 1.0, bass: 0.85, arp: 0.9, lead: 0.55, drums: 0.0, arp16: 0 },
    battle: { pad: 0.8, bass: 1.0,  arp: 1.0, lead: 1.0, drums: 1.0, arp16: 0 },
    boss:   { pad: 1.0, bass: 1.1,  arp: 1.1, lead: 1.1, drums: 1.35, arp16: 1 },
  };

  /* Mélodie « Fusion » : [pas (16e), degré de gamme, durée en 16e], 8 mesures. Phrase A = thème, B = réponse. */
  const MEL_A = [
    [[0, 0, 3], [3, 2, 1], [4, 4, 4], [10, 2, 2], [12, 4, 3]],
    [[0, 5, 4], [4, 4, 2], [6, 2, 2], [8, 3, 6]],
    [[0, 2, 3], [3, 4, 1], [4, 6, 4], [10, 5, 2], [12, 4, 3]],
    [[0, 4, 6], [8, 2, 2], [10, 3, 2], [12, 4, 4]],
    [[0, 0, 3], [3, 2, 1], [4, 4, 4], [10, 6, 2], [12, 7, 3]],
    [[0, 8, 4], [4, 7, 2], [6, 5, 2], [8, 6, 6]],
    [[0, 4, 3], [3, 5, 1], [4, 6, 4], [10, 4, 2], [12, 2, 3]],
    [[0, 0, 12]],
  ];
  const MEL_B = [
    [[0, 4, 2], [2, 4, 2], [4, 5, 2], [6, 4, 2], [8, 2, 4], [12, 3, 2], [14, 2, 2]],
    [[0, 3, 2], [2, 3, 2], [4, 4, 2], [6, 3, 2], [8, 1, 4], [12, 2, 4]],
    [[0, 2, 2], [2, 4, 2], [4, 6, 2], [6, 4, 2], [8, 7, 4], [12, 6, 2], [14, 4, 2]],
    [[0, 5, 4], [4, 4, 2], [6, 3, 2], [8, 4, 8]],
    MEL_A[4], MEL_A[5], MEL_A[6], MEL_A[7],
  ];
  const PHRASES = [MEL_A, MEL_B, MEL_A, MEL_B];

  /* ---------- Moteur ---------- */
  function engine(ac) {
    const SR = ac.sampleRate;
    const out = ac.createGain(); out.gain.value = 0.9;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.22;
    const lim = ac.createDynamicsCompressor();          // limiteur de sécurité : pas de saturation même quand tout joue
    lim.threshold.value = -5; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.09;
    out.connect(comp); comp.connect(lim); lim.connect(ac.destination);
    const master = ac.createGain(); master.connect(out);
    const sfxBus = ac.createGain(), musicBus = ac.createGain();
    sfxBus.connect(master); musicBus.connect(master);

    // Bruit blanc (1 s) et réponse impulsionnelle de réverbération (1,7 s, stéréo)
    const noiseBuf = ac.createBuffer(1, SR, SR);
    { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    let ir;
    { const len = Math.floor(SR * 1.7); ir = ac.createBuffer(2, len, SR);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); } }
    // Deux réverbérations : celle des effets revient dans le bus des effets, celle de la musique dans le bus musique
    const musDuck = ac.createGain(); musDuck.connect(musicBus);          // baisse temporaire de la musique (pause, jingles)
    const mkVerb = (ret, level) => { const v = ac.createConvolver(); v.buffer = ir; const r = ac.createGain(); r.gain.value = level; v.connect(r); r.connect(ret); const send = ac.createGain(); send.connect(v); return send; };
    sfxBus.__send = mkVerb(sfxBus, 0.4);
    const musSend = mkVerb(musDuck, 0.55);

    /* --- briques --- */
    // Enveloppe : attaque a, extinction exponentielle à t+dur
    function env(g, t, peak, a, dur) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + Math.max(0.002, a));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    }
    // Oscillateur : o = { type, f, to (fréquence finale), det (cents), a, lp (coupe-bas), lpTo, q, send, pan }
    function osc(t, dur, vol, bus, o) {
      const s = ac.createOscillator(), g = ac.createGain();
      s.type = o.type || 'sine';
      s.frequency.setValueAtTime(o.f, t);
      if (o.to) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + dur);
      if (o.det) s.detune.value = o.det;
      env(g, t, vol, o.a || 0.008, dur);
      let node = s;
      if (o.lp) {
        const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = o.q || 0.7;
        f.frequency.setValueAtTime(o.lp, t); if (o.lpTo) f.frequency.exponentialRampToValueAtTime(Math.max(40, o.lpTo), t + dur);
        s.connect(f); node = f;
      }
      node.connect(g);
      let end = g;
      if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = o.pan; g.connect(p); end = p; }
      end.connect(bus);
      if (o.send && bus.__send) { const sg = ac.createGain(); sg.gain.value = o.send; end.connect(sg); sg.connect(bus.__send); }
      s.start(t); s.stop(t + dur + 0.05);
    }
    // Bruit filtré : o = { type, f, to, q, a }
    function noise(t, dur, vol, bus, o) {
      const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = dur > 0.9;
      const f = ac.createBiquadFilter(); f.type = o.type || 'lowpass'; f.Q.value = o.q || 0.8;
      f.frequency.setValueAtTime(o.f, t); if (o.to) f.frequency.exponentialRampToValueAtTime(Math.max(40, o.to), t + dur);
      const g = ac.createGain(); env(g, t, vol, o.a || 0.004, dur);
      s.connect(f); f.connect(g); g.connect(bus);
      if (o.send && bus.__send) { const sg = ac.createGain(); sg.gain.value = o.send; g.connect(sg); sg.connect(bus.__send); }
      s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
    }
    const note = (deg, scale, root, oct) => {
      const n = scale.length, o = Math.floor(deg / n), d = ((deg % n) + n) % n;
      return root * Math.pow(2, (scale[d] + 12 * (o + (oct || 0))) / 12);
    };

    /* --- voix musicales (le dernier paramètre est le bus de destination) --- */
    const V = {
      pluck(f, t, dur, vol, b) {
        osc(t, dur, vol, b, { type: 'triangle', f, lp: 3600, lpTo: 900, send: 0.25 });
        osc(t, dur * 0.6, vol * 0.45, b, { type: 'sine', f: f * 2, send: 0.25 });
      },
      bell(f, t, vol, b) {
        osc(t, 1.5, vol, b, { type: 'sine', f, send: 0.6 });
        osc(t, 0.9, vol * 0.35, b, { type: 'sine', f: f * 2.76, send: 0.6 });
        osc(t, 0.4, vol * 0.18, b, { type: 'sine', f: f * 5.4, send: 0.6 });
      },
      lead(f, t, dur, vol, b) {
        osc(t, dur + 0.25, vol, b, { type: 'triangle', f, a: 0.012, lp: 2600, lpTo: 1300, send: 0.5 });
        osc(t, dur + 0.25, vol * 0.5, b, { type: 'sawtooth', f, det: 7, a: 0.02, lp: 1800, lpTo: 900, send: 0.4 });
        osc(t + 0.01, 0.6, vol * 0.25, b, { type: 'sine', f: f * 2, a: 0.01, send: 0.6 });
      },
      pad(freqs, t, dur, vol, b) {
        for (const f of freqs) for (const det of [-7, 7]) {
          const s = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter();
          s.type = 'sawtooth'; s.frequency.value = f; s.detune.value = det;
          lp.type = 'lowpass'; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(1100, t + dur * 0.6); lp.frequency.linearRampToValueAtTime(600, t + dur);
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.7, dur * 0.35)); g.gain.setTargetAtTime(0.0001, t + dur * 0.85, 0.18);
          s.connect(lp); lp.connect(g); g.connect(b);
          if (b.__send) { const sg = ac.createGain(); sg.gain.value = 0.5; g.connect(sg); sg.connect(b.__send); }
          s.start(t); s.stop(t + dur + 1.2);
        }
      },
      bass(f, t, dur, vol, b) {
        osc(t, dur, vol, b, { type: 'sine', f, a: 0.006 });
        osc(t, dur, vol * 0.6, b, { type: 'triangle', f: f * 2, a: 0.006, lp: 700, lpTo: 300 });
      },
      kick(t, vol, b) { osc(t, 0.28, vol, b, { type: 'sine', f: 150, to: 42, a: 0.002 }); noise(t, 0.025, vol * 0.1, b, { type: 'bandpass', f: 1800, q: 0.8 }); },
      snare(t, vol, b) { noise(t, 0.2, vol, b, { type: 'bandpass', f: 1900, q: 0.6, send: 0.25 }); osc(t, 0.12, vol * 0.5, b, { type: 'triangle', f: 210, to: 140, a: 0.002 }); },
      hat(t, vol, b, open) { noise(t, open ? 0.2 : 0.05, vol, b, { type: 'highpass', f: 7000, q: 0.5 }); },
      tom(t, f, vol, b) { osc(t, 0.3, vol, b, { type: 'sine', f, to: f * 0.55, a: 0.003, send: 0.2 }); },
      shaker(t, vol, b) { noise(t, 0.07, vol, b, { type: 'bandpass', f: 6500, q: 1.2 }); },
    };

    /* ---------- Séquenceur : une session = une instance de musique avec ses couches ---------- */
    function session(themeId, moodId) {
      const bus = ac.createGain(); bus.gain.value = 1; bus.connect(musDuck);
      const layer = {}, wet = {};
      for (const k of ['pad', 'bass', 'arp', 'lead', 'drums']) {
        layer[k] = ac.createGain(); layer[k].gain.value = 0; layer[k].connect(bus);
        wet[k] = ac.createGain(); wet[k].gain.value = 0; wet[k].connect(musSend); layer[k].__send = wet[k];   // la réverbération suit le niveau de la couche
      }
      const S = { bus, layer, theme: THEMES[themeId] || THEMES.grass, mood: moodId || 'build', step: 0, bar: 0, phrase: 0, next: ac.currentTime + 0.06, dead: false };
      S.setMood = (m, fast) => {
        if (!MOODS[m]) return;
        S.mood = m;
        for (const k of Object.keys(layer)) { layer[k].gain.setTargetAtTime(MOODS[m][k], ac.currentTime, fast ? 0.05 : 0.6); wet[k].gain.setTargetAtTime(MOODS[m][k], ac.currentTime, fast ? 0.05 : 0.6); }
      };
      S.setMood(S.mood, true);
      // Programme tous les pas jusqu'à l'instant `until`
      S.fill = (until) => {
        const th = S.theme, spb = 60 / th.bpm, sd = spb / 4, sc = th.scale, root = th.root, mood = MOODS[S.mood];
        while (S.next < until) {
          const t = S.next, st = S.step, bar = S.bar, cd = th.prog[bar % 4];
          const chord = [cd, cd + 2, cd + 4, cd + 7];
          if (st === 0) {
            const fr = [note(chord[0], sc, root, -1), note(chord[1], sc, root, 0), note(chord[2], sc, root, 0)];
            V.pad(fr, t, sd * 16, 0.05, layer.pad);
          }
          // Basse
          const bassPat = S.mood === 'battle' || S.mood === 'boss' ? [[0, 0], [3, 0], [6, 4], [8, 0], [11, 0], [14, 4]] : [[0, 0], [8, 4]];
          for (const [bs, tone] of bassPat) if (bs === st) V.bass(note(chord[0] + (tone ? 4 : 0), sc, root, -2), t, sd * (bs === 0 ? 5 : 3), 0.22, layer.bass);
          // Arpège (notes de l'accord)
          const arpNotes = [chord[0], chord[1], chord[2], chord[3], chord[2], chord[1], chord[2], chord[1]];
          if (mood.arp16 ? true : st % 2 === 0) {
            const i = mood.arp16 ? st % 8 : (st / 2) % 8;
            if (Math.random() > 0.06) V.pluck(note(arpNotes[i], sc, root, 1), t, sd * 2.2, 0.05 * rnd(0.8, 1.15), layer.arp);
          }
          // Mélodie
          const mel = PHRASES[S.phrase % 4][bar % 8], lift = S.phrase % 4 === 3 ? sc.length : 0;
          for (const [ms, md, ml] of mel) if (ms === st) {
            let d = md + lift;
            if (ms === 0 || ms === 8) {            // temps forts : on se pose sur une note de l'accord
              let best = d, bd = 99;
              for (const c of [chord[0], chord[1], chord[2], chord[0] + sc.length, chord[1] + sc.length]) { const dist = Math.abs(c - d); if (dist < bd) { bd = dist; best = c; } }
              d = best;
            }
            const f = note(d, sc, root, 1);
            if (Math.random() < 0.08 && ml > 1) V.lead(note(d - 1, sc, root, 1), t, sd * 0.9, 0.06, layer.lead);   // petite note d'agrément
            V.lead(f, t + (Math.random() < 0.08 ? sd * 0.5 : 0), sd * ml * 0.92, 0.1 * rnd(0.9, 1.1), layer.lead);
            if (S.mood === 'menu' || S.mood === 'calm') V.bell(f * 2, t, 0.035, layer.lead);
          }
          // Batterie
          drums(S, st, bar, t, sd, th.kit);
          S.next += sd; S.step++;
          if (S.step >= 16) { S.step = 0; S.bar++; if (S.bar >= 8) { S.bar = 0; S.phrase++; } }
        }
      };
      return S;
    }
    function drums(S, st, bar, t, sd, kit) {
      const L = S.layer.drums, boss = S.mood === 'boss', fill = bar === 7 && st >= 12;
      if (S.mood === 'menu') { if (st % 2 === 0) V.shaker(t, st % 4 === 0 ? 0.05 : 0.03, L); return; }
      const K = kit === 'heavy' ? 1.15 : 1, vol = (n) => n * rnd(0.92, 1.05);
      if (st === 0 || st === 8 || (boss && (st === 4 || st === 12)) || (st === 10 && bar % 2 === 1)) V.kick(t, vol(0.34 * K), L);
      if (st === 4 || st === 12) V.snare(t, vol(0.15), L);
      if (boss && st === 15 && !fill) V.snare(t, 0.07, L);
      if (kit === 'tribal') { if (st === 6 || st === 14) V.tom(t, st === 6 ? 180 : 140, vol(0.16), L); }
      if (boss ? true : st % 2 === 0) V.hat(t, (st % 4 === 2 ? 0.05 : 0.03) * rnd(0.8, 1.1), L, st === 14 && !boss);
      if (fill && st % 2 === 0) V.tom(t, 220 - (st - 12) * 22, 0.25, L);
    }

    /* ---------- Bruitages ---------- */
    let B = sfxBus;
    const jit = (f) => f * rnd(0.97, 1.03);
    const SOUNDS = {
      click:  (t) => { const f = jit(780); osc(t, 0.07, 0.07, B, { type: 'triangle', f, to: f * 1.35 }); osc(t, 0.04, 0.03, B, { type: 'square', f: f * 2, lp: 3000 }); },
      hover:  (t) => osc(t, 0.05, 0.025, B, { type: 'sine', f: jit(1150), to: 1350 }),
      open:   (t) => { const f = jit(520); osc(t, 0.16, 0.07, B, { type: 'triangle', f, to: f * 1.8 }); noise(t, 0.14, 0.04, B, { type: 'bandpass', f: 1200, to: 3200, q: 1 }); },
      close:  (t) => { const f = jit(640); osc(t, 0.13, 0.06, B, { type: 'triangle', f, to: f * 0.6 }); },
      error:  (t) => { osc(t, 0.16, 0.08, B, { type: 'square', f: 170, to: 120, lp: 1200 }); osc(t + 0.09, 0.16, 0.08, B, { type: 'square', f: 150, to: 100, lp: 1200 }); },
      place:  (t) => { osc(t, 0.14, 0.2, B, { type: 'sine', f: jit(190), to: 90 }); noise(t, 0.09, 0.14, B, { type: 'lowpass', f: 1400, to: 300 }); osc(t + 0.03, 0.1, 0.05, B, { type: 'triangle', f: 600, to: 400 }); },
      coin:   (t) => { const f = jit(1318); osc(t, 0.09, 0.06, B, { type: 'square', f, lp: 5000 }); osc(t + 0.065, 0.2, 0.06, B, { type: 'square', f: f * 1.5, lp: 5000, send: 0.3 }); },
      gem:    (t) => { [1568, 2093, 2637].forEach((f, i) => osc(t + i * 0.07, 0.35, 0.07, B, { type: 'sine', f: jit(f), send: 0.5 })); },
      pop:    (t) => { const f = jit(560); osc(t, 0.09, 0.09, B, { type: 'triangle', f, to: f * 1.9 }); noise(t, 0.04, 0.05, B, { type: 'highpass', f: 3000 }); },
      combo:  (t) => { [784, 988, 1175, 1568].forEach((f, i) => { osc(t + i * 0.055, 0.3, 0.08, B, { type: 'triangle', f, send: 0.5 }); }); noise(t + 0.2, 0.3, 0.05, B, { type: 'highpass', f: 6000 }); },
      rapide: (t) => { const f = jit(1000); osc(t, 0.06, 0.05, B, { type: 'square', f, to: f * 0.5, lp: 4200 }); noise(t, 0.03, 0.03, B, { type: 'highpass', f: 5000 }); },
      boom:   (t) => { noise(t, 0.4, 0.3, B, { type: 'lowpass', f: 1200, to: 120 }); osc(t, 0.35, 0.32, B, { type: 'sine', f: jit(120), to: 45 }); osc(t, 0.12, 0.08, B, { type: 'sawtooth', f: 300, to: 80, lp: 900 }); },
      ice:    (t) => { const f = jit(1700); osc(t, 0.18, 0.06, B, { type: 'sine', f, to: f * 1.4, send: 0.5 }); osc(t + 0.03, 0.14, 0.04, B, { type: 'triangle', f: f * 1.5, send: 0.5 }); noise(t, 0.08, 0.03, B, { type: 'highpass', f: 7000 }); },
      zap:    (t) => { noise(t, 0.16, 0.14, B, { type: 'bandpass', f: 5000, to: 1500, q: 1.5 }); osc(t, 0.14, 0.07, B, { type: 'sawtooth', f: jit(700), to: 160, lp: 3500 }); },
      snipe:  (t) => { noise(t, 0.22, 0.28, B, { type: 'lowpass', f: 5000, to: 400 }); osc(t, 0.25, 0.14, B, { type: 'sawtooth', f: jit(300), to: 90, lp: 1800 }); osc(t + 0.05, 0.4, 0.04, B, { type: 'sine', f: 1200, to: 900, send: 0.6 }); },
      poison: (t) => { const f = jit(300); osc(t, 0.2, 0.09, B, { type: 'sine', f, to: f * 1.9 }); osc(t + 0.06, 0.14, 0.06, B, { type: 'sine', f: f * 1.4, to: f * 2.4 }); noise(t, 0.12, 0.03, B, { type: 'bandpass', f: 900, q: 2 }); },
      hurt:   (t) => { osc(t, 0.35, 0.18, B, { type: 'sawtooth', f: 210, to: 80, lp: 1200 }); osc(t, 0.3, 0.12, B, { type: 'sine', f: 90, to: 50 }); noise(t, 0.12, 0.1, B, { type: 'lowpass', f: 800 }); },
      spell:  (t) => { osc(t, 0.6, 0.1, B, { type: 'sawtooth', f: 260, to: 1100, lp: 1800, lpTo: 4000, send: 0.5 }); noise(t, 0.55, 0.1, B, { type: 'bandpass', f: 900, to: 5000, q: 1, send: 0.4 }); osc(t + 0.4, 0.5, 0.06, B, { type: 'sine', f: 1568, send: 0.8 }); },
      wave:   (t) => { [330, 392, 494].forEach((f, i) => { osc(t + i * 0.1, 0.4, 0.07, B, { type: 'sawtooth', f, lp: 1500, a: 0.02, send: 0.3 }); }); osc(t, 0.5, 0.1, B, { type: 'sine', f: 82, to: 70 }); },
      clear:  (t) => { [523, 659, 784].forEach((f, i) => osc(t + i * 0.09, 0.45, 0.07, B, { type: 'triangle', f, send: 0.5 })); osc(t, 0.4, 0.08, B, { type: 'sine', f: 131 }); },
      boss:   (t) => { osc(t, 1.4, 0.26, B, { type: 'sawtooth', f: 65, to: 52, lp: 500, a: 0.05 }); osc(t + 0.05, 1.3, 0.14, B, { type: 'square', f: 69, to: 55, lp: 420, a: 0.05 }); noise(t, 1.1, 0.16, B, { type: 'lowpass', f: 300, to: 1200, a: 0.3 }); V.tom(t + 0.7, 100, 0.3, B); V.tom(t + 0.95, 80, 0.34, B); },
      merge:  (t) => { [523, 659, 784, 1047].forEach((f, i) => osc(t + i * 0.065, 0.28, 0.09, B, { type: 'triangle', f: jit(f), send: 0.4 })); noise(t, 0.12, 0.04, B, { type: 'highpass', f: 6000 }); },
      merge4: (t) => { [392, 523, 659, 784, 1047, 1318].forEach((f, i) => { osc(t + i * 0.06, 0.4, 0.09, B, { type: 'triangle', f, send: 0.5 }); osc(t + i * 0.06, 0.3, 0.04, B, { type: 'sawtooth', f, lp: 2500 }); }); noise(t + 0.3, 0.7, 0.07, B, { type: 'highpass', f: 5000, send: 0.4 }); osc(t, 0.5, 0.2, B, { type: 'sine', f: 98, to: 70 }); },
      hybrid: (t) => { [330, 392, 494, 659, 784, 988, 1319].forEach((f, i) => { osc(t + i * 0.05, 0.5, 0.08, B, { type: 'triangle', f, send: 0.5 }); osc(t + i * 0.05, 0.35, 0.04, B, { type: 'square', f: f * 2, lp: 3500 }); }); osc(t, 0.6, 0.22, B, { type: 'sine', f: 110, to: 55 }); noise(t + 0.2, 0.9, 0.08, B, { type: 'bandpass', f: 3000, to: 9000, q: 0.8, send: 0.5 }); },
      levelup:(t) => { [659, 784, 988, 1319].forEach((f, i) => osc(t + i * 0.07, 0.35, 0.08, B, { type: 'sine', f, send: 0.5 })); osc(t + 0.28, 0.5, 0.05, B, { type: 'triangle', f: 2637, send: 0.7 }); },
      unlock: (t) => { [523, 784, 1047].forEach((f, i) => osc(t + i * 0.1, 0.5, 0.08, B, { type: 'triangle', f, send: 0.6 })); noise(t + 0.2, 0.5, 0.05, B, { type: 'highpass', f: 6500, send: 0.5 }); },
      achieve:(t) => { [784, 1047, 1319, 1568].forEach((f, i) => { osc(t + i * 0.09, 0.6, 0.08, B, { type: 'triangle', f, send: 0.6 }); V.bell(f * 2, t + i * 0.09, 0.03, B); }); },
      jackpot:(t) => { for (let i = 0; i < 8; i++) { osc(t + i * 0.06, 0.4, 0.07, B, { type: 'square', f: 1047 * Math.pow(1.122, i), lp: 5000, send: 0.4 }); } V.bell(2093, t + 0.5, 0.06, B); V.bell(2637, t + 0.6, 0.05, B); },
      star:   (t) => { osc(t, 0.3, 0.1, B, { type: 'triangle', f: 880, send: 0.5 }); osc(t + 0.1, 0.45, 0.1, B, { type: 'triangle', f: 1320, send: 0.6 }); },
      /* Jingles de fin de partie (durent ~5 s ; la musique passe en « calme » pendant ce temps) */
      win: (t) => {
        const r = 392, n = (s) => r * Math.pow(2, s / 12);
        [[0, 0, 0.18], [0.16, 4, 0.18], [0.32, 7, 0.18], [0.48, 12, 0.5], [1.05, 11, 0.2], [1.25, 12, 0.2], [1.45, 14, 0.45], [2.0, 16, 0.25], [2.3, 19, 1.7]].forEach(([d, s, len]) => {
          osc(t + d, len + 0.25, 0.1, B, { type: 'sawtooth', f: n(s), lp: 2600, lpTo: 1400, a: 0.015, send: 0.5 });
          osc(t + d, len + 0.25, 0.07, B, { type: 'triangle', f: n(s) * 2, a: 0.015, send: 0.6 });
        });
        [[0, [0, 4, 7]], [1.05, [5, 9, 12]], [2.0, [7, 11, 14]], [2.3, [0, 4, 7, 12]]].forEach(([d, ch]) => ch.forEach((s) => osc(t + d, 2.2, 0.05, B, { type: 'sawtooth', f: n(s - 12), lp: 1100, a: 0.05, send: 0.5 })));
        for (let i = 0; i < 10; i++) V.tom(t + i * 0.045, 110, 0.05 + i * 0.02, B);
        noise(t + 2.3, 2.2, 0.1, B, { type: 'highpass', f: 6000, a: 0.02, send: 0.6 });
        [2093, 2637, 3136, 3951].forEach((f, i) => V.bell(f, t + 2.4 + i * 0.12, 0.03, B));
      },
      lose: (t) => {
        const r = 330, n = (s) => r * Math.pow(2, s / 12);
        [[0, 7, 0.5], [0.55, 5, 0.5], [1.1, 3, 0.5], [1.65, 0, 1.8]].forEach(([d, s, len]) => {
          osc(t + d, len + 0.3, 0.1, B, { type: 'sawtooth', f: n(s), to: n(s) * 0.96, lp: 1200, lpTo: 600, a: 0.03, send: 0.5 });
          osc(t + d, len + 0.3, 0.07, B, { type: 'triangle', f: n(s - 12), a: 0.03 });
        });
        [0, 3, 7].forEach((s) => osc(t + 1.65, 2.6, 0.05, B, { type: 'sawtooth', f: n(s - 24), lp: 500, a: 0.1, send: 0.5 }));
        V.tom(t + 1.65, 70, 0.35, B); noise(t + 1.65, 1.4, 0.07, B, { type: 'lowpass', f: 600, to: 120, a: 0.1 });
      },
    };
    // Gain d'équilibrage de chaque bruitage (mesuré avec tools/audio-test.js) : chaque son a sa propre porte, envoi de réverbération compris
    const GAIN = { click: 2.8, hover: 4, open: 3.5, close: 3.5, rapide: 0.8, pop: 0.8, ice: 0.96, zap: 0.8, poison: 0.72, snipe: 0.4, coin: 2.0, place: 2.0, error: 1.5, boom: 0.48, spell: 1.5, hurt: 1.5, gem: 1.5,
      wave: 1.4, clear: 1.4, merge: 1.6, combo: 1.5, star: 1.6, levelup: 1.5, boss: 0.75, merge4: 0.95, hybrid: 0.9, win: 0.8, lose: 0.75, jackpot: 1.1 };
    const sounds = {};
    for (const name of Object.keys(SOUNDS)) sounds[name] = (t) => {
      const g = ac.createGain(), w = ac.createGain(); g.gain.value = w.gain.value = GAIN[name] || 1;
      g.connect(sfxBus); w.connect(sfxBus.__send); g.__send = w;
      B = g; try { SOUNDS[name](t); } finally { B = sfxBus; }
    };
    return { SR, master, sfxBus, musicBus, musDuck, session, sounds, voices: V };
  }

  /* ---------- Interface avec le jeu ---------- */
  let ac = null, E = null, ses = null, curTheme = null, curMood = 'build', timer = 0, wantTheme = 'menu', wantOn = false;
  let quiet = 0;                         // fin (en s d'horloge audio) de la mise en sourdine pendant un jingle
  const lastPlay = {}, recent = [], pops = [];
  const A = () => (typeof SAVE !== 'undefined' && SAVE && SAVE.audio) || { master: 0.8, music: 0.7, sfx: 0.9, musicOn: true, sfxOn: true };
  const UI_SOUNDS = { click: 1, hover: 1, open: 1, close: 1, error: 1, coin: 1, gem: 1, merge: 1, unlock: 1, achieve: 1, star: 1, jackpot: 1, win: 1, lose: 1, spell: 1 };
  const IMPORTANT = { win: 1, lose: 1, boss: 1, merge4: 1, hybrid: 1, achieve: 1, jackpot: 1, levelup: 1, hurt: 1, wave: 1, clear: 1 };
  const curve = (v) => Math.pow(Math.max(0, Math.min(1, v)), 1.8);

  function ensure() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ac = new AC({ latencyHint: 'interactive' }); E = engine(ac); apply(); } catch (e) { ac = null; E = null; return false; }
    return true;
  }
  // Applique les réglages (volumes et interrupteurs)
  function apply() {
    if (!ac) return;
    const a = A(), t = ac.currentTime;
    E.sfxBus.gain.setTargetAtTime(a.sfxOn ? curve(a.sfx) : 0, t, 0.03);
    E.musicBus.gain.setTargetAtTime(a.musicOn ? curve(a.music) * 0.27 : 0, t, 0.05);
    E.master.gain.setTargetAtTime(curve(a.master), t, 0.03);
    if (!a.musicOn) stopMusic(); else if (wantOn) music(true, wantTheme);
  }
  function play(name) {
    const a = A();
    if (!a.sfxOn || a.master <= 0 || a.sfx <= 0 || !ensure() || !E.sounds[name]) return;
    if (typeof S !== 'undefined' && S && S.demo && !UI_SOUNDS[name]) return;      // le menu animé reste silencieux
    const now = performance.now();
    if (lastPlay[name] && now - lastPlay[name] < (name === 'hover' ? 70 : 45)) return;
    lastPlay[name] = now;
    while (recent.length && now - recent[0] > 120) recent.shift();                  // limite de polyphonie : au plus 14 sons / 120 ms
    if (recent.length >= 14 && !IMPORTANT[name]) return;
    recent.push(now);
    try { E.sounds[name](ac.currentTime + 0.005); } catch (e) { /* un son raté ne doit jamais bloquer le jeu */ }
    if (name === 'pop') combo(now);
    if (name === 'win' || name === 'lose') { setMood('calm'); duck(5.5, 0.3); }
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
  function setMood(m) { curMood = m; if (ses) ses.setMood(m); }
  function tick() { if (ses && ac) ses.fill(ac.currentTime + 0.5); }
  function startMusic(theme) {
    if (!ensure()) return;
    stopMusic(true);
    curTheme = theme;
    ses = E.session(theme, theme === 'menu' ? 'menu' : curMood === 'menu' ? 'build' : curMood);
    ses.bus.gain.value = 0.0001; ses.bus.gain.setTargetAtTime(1, ac.currentTime, 0.25);
    ses.fill(ac.currentTime + 0.5);
    timer = setInterval(tick, 100);
  }
  function stopMusic(fast) {
    if (timer) { clearInterval(timer); timer = 0; }
    if (ses) {
      const old = ses, t = ac.currentTime;
      old.dead = true; old.bus.gain.cancelScheduledValues(t); old.bus.gain.setTargetAtTime(0.0001, t, fast ? 0.12 : 0.3);
      setTimeout(() => { try { old.bus.disconnect(); } catch (e) { /* déjà détaché */ } }, 2500);   // libère tout le sous-graphe
      ses = null;
    }
    curTheme = null;
  }
  // music(true, 'lava') : lance (ou change) la musique ; music(false) : coupe en douceur
  function music(on, theme) {
    wantOn = !!on; if (theme) wantTheme = THEMES[theme] ? theme : 'grass';
    const a = A();
    if (!on || !a.musicOn) { if (ses) stopMusic(); return; }
    if (!ensure()) return;
    if (!ses || curTheme !== wantTheme) startMusic(wantTheme);
  }
  function mood(m) { if (MOODS[m]) setMood(m); }

  /* ---------- Banc d'essai hors ligne (tools/audio-test.js) : rend un son ou la musique sans carte son ---------- */
  async function render(kind, name, seconds, opt) {
    const sr = 44100, oc = new OfflineAudioContext(2, Math.ceil(sr * seconds), sr), e = engine(oc);
    e.master.gain.value = 1; e.sfxBus.gain.value = 1; e.musicBus.gain.value = 0.27;
    if (kind === 'sfx') e.sounds[name](0.01);
    else { const s = e.session(name, (opt && opt.mood) || 'battle'); s.next = 0.01;
      if (opt && opt.solo) for (const k of Object.keys(s.layer)) { const v = k === opt.solo ? 1 : 0; s.layer[k].gain.cancelScheduledValues(0); s.layer[k].gain.value = v; }
      s.fill(seconds); }
    const buf = await oc.startRendering(), d = buf.getChannelData(0), n = d.length;
    let peak = 0, sum = 0, maxStep = 0, last = 0, nan = 0, peakAt = 0;
    for (let i = 0; i < n; i++) { const v = d[i]; if (v !== v) nan++; const a = Math.abs(v); if (a > peak) { peak = a; peakAt = i / sr; } sum += v * v; const s = Math.abs(v - (i ? d[i - 1] : 0)); if (s > maxStep) maxStep = s; if (a > 0.0005) last = i; }
    return { peak, peakAt, rms: Math.sqrt(sum / n), maxStep, nan, tail: last / sr, seconds, head: Math.abs(d[n - 1]) };
  }

  const list = () => ({ sfx: Object.keys(engine(new OfflineAudioContext(1, 1, 44100)).sounds), themes: Object.keys(THEMES) });
  const state = () => ({ ctx: ac ? ac.state : 'none', theme: curTheme, mood: ses ? ses.mood : null, playing: !!ses });
  return { play, music, mood, apply, ensure, duck, render, list, state };
})();

// Les navigateurs exigent un geste de l'utilisateur avant de jouer du son : on prépare l'audio au premier appui
window.addEventListener('pointerdown', () => { SFX.ensure(); }, { passive: true });
window.addEventListener('keydown', () => { SFX.ensure(); }, { passive: true });
