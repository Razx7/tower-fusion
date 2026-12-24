'use strict';
/* =====================================================================
   INSTRUMENTS : échantillons calculés en code (aucun fichier audio).
   - 'corde'   cordes pincées (Karplus-Strong) : harpe, luth, oud, ukulélé, pizzicato, basse…
   - 'lame'    percussions à hauteur (synthèse modale) : marimba, célesta, cloches, steel-drum…
   - 'souffle' son tenu d'un soliste (spectre harmonique + souffle), bouclé : flûtes, anches, cuivres, violon
   - 'masse'   ensemble (spectre élargi, stéréo), bouclé : cordes, chœur, orgue, accordéon, nappes
   - PERCU     percussions sans hauteur : batterie, taiko, darbouka, djembé, cymbales…
   INSTR.son(nom, midi) rend { buf, f0, boucle } ; tout est mis en mémoire (une hauteur tous les 4 demi-tons).
   ===================================================================== */
const INSTR = (() => {
  const SR = 32000, PI2 = Math.PI * 2;
  let graine = 7;
  const al = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };          // hasard reproductible
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const chute = (t60) => Math.pow(10, -3 / (Math.max(0.004, t60) * SR));                              // facteur par échantillon

  function crete(d, but) { let p = 0; for (let i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i])); if (p > 0) for (let i = 0; i < d.length; i++) d[i] *= but / p; return d; }
  function finDouce(d, sec) { const n = Math.min(d.length, Math.floor(sec * SR)); for (let i = 0; i < n; i++) d[d.length - 1 - i] *= i / n; return d; }
  // Résonance (caisse de l'instrument) ajoutée au son
  function resonance(d, f, q, g) {
    const w = PI2 * f / SR, a = Math.sin(w) / (2 * q), a0 = 1 + a, b = a / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - a) / a0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < d.length; i++) { const x = d[i], y = b * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] = x + y * g; }
  }
  function passeBas(d, f) { const k = 1 - Math.exp(-PI2 * f / SR); let y = 0; for (let i = 0; i < d.length; i++) { y += k * (d[i] - y); d[i] = y; } return d; }
  function passeHaut(d, f) { const k = 1 - Math.exp(-PI2 * f / SR); let y = 0; for (let i = 0; i < d.length; i++) { y += k * (d[i] - y); d[i] -= y; } return d; }

  /* ---------- Cordes pincées ---------- */
  // t60 : durée ; dur : dureté de l'attaque (Hz) ; amorti 0…0,5 (0,5 = mat) ; pos : endroit du pincement ; choeur : cordes doublées (cents)
  function corde(f, o) {
    const n = Math.floor(SR * Math.min(3.2, o.t60 * 0.8 + 0.25)), une = (ff) => {
      const N = Math.max(4, Math.floor(SR / ff - o.amorti)), frac = SR / ff - o.amorti - N, y = new Float32Array(n);
      const ex = new Float32Array(N); for (let i = 0; i < N; i++) ex[i] = al() * 2 - 1;
      passeBas(ex, o.dur); let moy = 0; for (const v of ex) moy += v / N; for (let i = 0; i < N; i++) ex[i] -= moy;
      const pk = Math.max(1, Math.floor(N * o.pos)), rho = Math.pow(10, -3 / (o.t60 * Math.pow(220 / Math.max(110, ff), 0.35) * ff));
      for (let i = 0; i < N; i++) y[i] = ex[i] - 0.9 * ex[(i + N - pk) % N];
      // retard fractionnaire (allpass du 1er ordre) : la note est juste
      const c = (1 - frac) / (1 + frac), s = o.amorti; let px = 0, py = 0;
      for (let i = N; i < n; i++) { const a = y[i - N], b = i - N - 1 >= 0 ? y[i - N - 1] : 0, x = rho * ((1 - s) * a + s * b); py = c * x + px - c * py; px = x; y[i] = py; }
      return y;
    };
    const d = une(f);
    if (o.choeur) { const e = une(f * Math.pow(2, o.choeur / 1200)), r = Math.floor(SR * 0.009); for (let i = r; i < n; i++) d[i] += e[i - r] * 0.8; }
    for (const [ff, q, g] of o.caisse || []) resonance(d, ff, q, g);
    passeHaut(d, 40);
    return { data: [finDouce(crete(d, 0.9), 0.05)], f0: f, boucle: false };
  }

  /* ---------- Lames et cloches ---------- */
  function lame(f, o) {
    const n = Math.floor(SR * o.duree), d = new Float32Array(n);
    for (const [r, a, t] of o.part) {
      const ff = f * r; if (ff > SR * 0.44) continue;
      const w = PI2 * ff / SR, k = chute(t * Math.pow(440 / Math.max(200, f), 0.4)), c = 2 * Math.cos(w) * k, k2 = k * k;
      let y1 = 0, y2 = -Math.sin(w) * a / k; y1 = 0;
      for (let i = 0; i < n; i++) { const y = c * y1 - k2 * y2; y2 = y1; y1 = y; d[i] += y; }
    }
    if (o.choc) { let e = o.choc; const k = chute(0.02); const b = new Float32Array(Math.floor(SR * 0.05)); for (let i = 0; i < b.length; i++) { b[i] = (al() * 2 - 1) * e; e *= k; } passeBas(b, o.chocF || 3000); for (let i = 0; i < b.length; i++) d[i] += b[i]; }
    for (const [ff, q, g] of o.caisse || []) resonance(d, ff, q, g);
    return { data: [finDouce(crete(d, 0.9), 0.06)], f0: f, boucle: false };
  }

  /* ---------- Sons tenus : spectre dessiné puis FFT inverse, donc boucle parfaite ---------- */
  function fftInv(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const h = len >> 1, cs = new Float32Array(h), sn = new Float32Array(h);
      for (let k = 0; k < h; k++) { cs[k] = Math.cos(PI2 * k / len); sn[k] = Math.sin(PI2 * k / len); }
      for (let i = 0; i < n; i += len) for (let k = 0; k < h; k++) {
        const a = i + k, b = a + h, xr = re[b] * cs[k] - im[b] * sn[k], xi = re[b] * sn[k] + im[b] * cs[k];
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
  }
  const formant = (f, F) => { let g = 0.06; for (const [ff, bw, a] of F) { const x = (f - ff) / bw; g += a / (1 + x * x); } return g; };
  // harm(n) : force de l'harmonique n ; larg : largeur en cents ; souffle : part de bruit ; formants : timbre de voix ou de caisse
  function spectre(f, o) {
    const stereo = !!o.stereo, N = stereo ? 65536 : 32768, re = new Float32Array(N), im = new Float32Array(N), pas = SR / N;
    const base = Math.max(1, Math.round(f / pas)), f0 = stereo ? f : base * pas, A = [new Float32Array(N / 2), new Float32Array(N / 2)];
    for (let h = 1; h * f0 < Math.min(o.haut || 11000, SR * 0.45); h++) {
      let a = typeof o.harm === 'function' ? o.harm(h) : o.harm[h - 1] || 0; if (!a) continue;
      if (o.formants) a *= formant(h * f0, o.formants);
      for (const dec of o.anches || [0]) {
        const c = h * f0 * Math.pow(2, dec / 1200) / pas;
        if (!o.larg) { const k = Math.round(c); if (k < N / 2) A[0][k] += a; continue; }
        const sg = Math.max(0.6, c * (Math.pow(2, o.larg / 1200) - 1) * 0.5), i0 = Math.max(1, Math.floor(c - 3 * sg)), i1 = Math.min(N / 2 - 1, Math.ceil(c + 3 * sg));
        for (let k = i0; k <= i1; k++) { const x = (k - c) / sg, v = a * Math.exp(-0.5 * x * x) / Math.sqrt(sg); A[0][k] += v; A[1][k] += v; }
      }
    }
    if (o.souffle) for (let k = Math.floor(200 / pas); k < N / 2 - 1; k++) { const ff = k * pas; A[0][k] += o.souffle * 0.0032 * (o.souffleF ? 1 / (1 + Math.pow((ff - o.souffleF) / (o.souffleF * 0.6), 2)) : 1) * al(); if (stereo) A[1][k] += o.souffle * 0.0032 * al(); }
    for (let k = 1; k < N / 2; k++) {
      const p = al() * PI2, q = al() * PI2, ar = A[0][k] * Math.cos(p), ai = A[0][k] * Math.sin(p), br = stereo ? A[1][k] * Math.cos(q) : 0, bi = stereo ? A[1][k] * Math.sin(q) : 0;
      re[k] = ar - bi; im[k] = ai + br; re[N - k] = ar + bi; im[N - k] = br - ai;
    }
    fftInv(re, im);
    const data = stereo ? [re, im] : [re];
    let s = 0; for (const d of data) for (let i = 0; i < N; i++) s += d[i] * d[i]; s = Math.sqrt(s / (N * data.length)) || 1;
    for (const d of data) for (let i = 0; i < N; i++) d[i] *= 0.2 / s;                                   // même force pour tous les sons tenus
    return { data, f0, boucle: true };
  }

  /* ---------- Fiches ---------- */
  const scie = (p) => (n) => Math.pow(n, -p), AH = [[720, 130, 1], [1150, 160, 0.6], [2700, 260, 0.28], [3400, 300, 0.16]], OH = [[430, 110, 1], [820, 140, 0.45], [2600, 260, 0.1]];
  const VIOLON = [[300, 120, 0.7], [480, 160, 0.9], [1050, 350, 0.7], [2600, 900, 0.75], [4200, 1200, 0.2]];
  const BOIS = [[105, 5, 0.9], [210, 5, 0.7], [420, 6, 0.35]];
  const FICHES = {
    harpe:     { g: 'corde', t60: 2.8, dur: 2600, amorti: 0.22, pos: 0.42, caisse: [[180, 4, 0.5]], vol: 0.85 },
    luth:      { g: 'corde', t60: 1.5, dur: 4200, amorti: 0.24, pos: 0.16, choeur: 5, caisse: BOIS, vol: 0.7 },
    oud:       { g: 'corde', t60: 1.0, dur: 3000, amorti: 0.32, pos: 0.12, choeur: 7, caisse: [[140, 4, 1], [310, 5, 0.6]], vol: 0.85 },
    ukulele:   { g: 'corde', t60: 0.75, dur: 2600, amorti: 0.32, pos: 0.25, caisse: [[380, 4, 0.9], [620, 5, 0.4]], vol: 0.75 },
    pizz:      { g: 'corde', t60: 0.42, dur: 1700, amorti: 0.42, pos: 0.3, caisse: [[280, 3, 0.9], [480, 4, 0.5]], vol: 0.95 },
    contrebasse: { g: 'corde', t60: 1.3, dur: 900, amorti: 0.45, pos: 0.3, caisse: [[90, 3, 0.9], [190, 4, 0.5]], vol: 1.1 },
    basse:     { g: 'corde', t60: 2.4, dur: 1300, amorti: 0.35, pos: 0.2, vol: 1 },
    marimba:   { g: 'lame', duree: 1.3, part: [[1, 1, 1], [3.93, 0.22, 0.22], [9.6, 0.07, 0.07]], choc: 0.25, chocF: 1200, vol: 0.9 },
    xylophone: { g: 'lame', duree: 0.7, part: [[1, 1, 0.4], [3, 0.45, 0.18], [6.2, 0.2, 0.08]], choc: 0.35, chocF: 4000, vol: 0.6 },
    kalimba:   { g: 'lame', duree: 1.4, part: [[1, 1, 1], [2.01, 0.06, 0.5], [5.4, 0.2, 0.14], [8.9, 0.08, 0.06]], choc: 0.18, chocF: 2000, caisse: [[320, 4, 0.5]], vol: 0.85 },
    celesta:   { g: 'lame', duree: 1.8, part: [[1, 1, 1.5], [2.003, 0.1, 0.8], [4.05, 0.2, 0.4], [8.1, 0.05, 0.12]], choc: 0.08, chocF: 3000, vol: 0.6 },
    glockenspiel: { g: 'lame', duree: 2.2, part: [[1, 1, 2.2], [2.76, 0.3, 1], [5.4, 0.16, 0.45], [8.93, 0.06, 0.2]], choc: 0.12, chocF: 6000, vol: 0.45 },
    boite:     { g: 'lame', duree: 1.6, part: [[1, 1, 1.4], [2.0, 0.35, 0.7], [3.01, 0.12, 0.5], [6.27, 0.22, 0.25], [9.5, 0.06, 0.1]], choc: 0.12, chocF: 5000, vol: 0.55 },
    vibraphone:{ g: 'lame', duree: 2.4, part: [[1, 1, 2.4], [4, 0.2, 0.7], [10, 0.05, 0.15]], choc: 0.05, vol: 0.75 },
    steel:     { g: 'lame', duree: 1.3, part: [[1, 1, 0.9], [1.004, 0.5, 0.8], [2.002, 0.75, 0.6], [2.99, 0.38, 0.4], [4.02, 0.22, 0.28], [5.1, 0.1, 0.18]], choc: 0.15, chocF: 2500, vol: 0.6 },
    cloche:    { g: 'lame', duree: 3.4, part: [[0.5, 0.35, 3.6], [1, 1, 3], [1.19, 0.5, 2.2], [1.5, 0.35, 1.8], [2, 0.6, 1.7], [2.52, 0.25, 1.1], [3.01, 0.22, 0.9], [4.1, 0.15, 0.5]], choc: 0.1, chocF: 5000, vol: 0.6 },
    timbale:   { g: 'lame', duree: 1.5, part: [[1, 1, 1.1], [1.5, 0.55, 0.8], [1.99, 0.3, 0.55], [2.44, 0.2, 0.4], [0.85, 0.35, 0.16]], choc: 0.8, chocF: 420, vol: 1.1 },
    flute:     { g: 'souffle', harm: [1, 0.42, 0.16, 0.07, 0.03], souffle: 0.5, souffleF: 2600, a: 0.05, r: 0.12, vib: 14, chiff: 0.35, vol: 0.62 },
    sifflet:   { g: 'souffle', harm: [1, 0.22, 0.28, 0.06, 0.04], souffle: 0.7, souffleF: 4200, a: 0.02, r: 0.06, vib: 9, chiff: 0.5, vol: 0.42 },
    pan:       { g: 'souffle', harm: [1, 0.07, 0.22, 0.03, 0.05], souffle: 1.6, souffleF: 1900, a: 0.03, r: 0.14, vib: 10, chiff: 0.9, vol: 0.62 },
    ocarina:   { g: 'souffle', harm: [1, 0.1, 0.06], souffle: 0.6, souffleF: 1800, a: 0.04, r: 0.12, vib: 16, chiff: 0.3, vol: 0.6 },
    hautbois:  { g: 'souffle', harm: scie(0.55), formants: [[1150, 380, 1], [2700, 600, 0.35], [500, 300, 0.4]], souffle: 0.12, a: 0.04, r: 0.1, vib: 12, vol: 0.5 },
    clarinette:{ g: 'souffle', harm: [1, 0.05, 0.62, 0.06, 0.4, 0.05, 0.24, 0.06, 0.12, 0.05, 0.06], souffle: 0.2, a: 0.045, r: 0.1, vib: 4, vol: 0.55 },
    basson:    { g: 'souffle', harm: scie(0.5), formants: [[480, 160, 1], [1200, 300, 0.3]], souffle: 0.15, a: 0.05, r: 0.1, vib: 7, vol: 0.62 },
    duduk:     { g: 'souffle', harm: scie(0.7), formants: [[520, 200, 1], [1000, 300, 0.55], [2200, 600, 0.12]], souffle: 0.45, souffleF: 1500, a: 0.09, r: 0.18, vib: 22, glisse: 1, vol: 0.62 },
    violon:    { g: 'souffle', harm: scie(0.85), formants: VIOLON, souffle: 0.2, souffleF: 3000, a: 0.07, r: 0.14, vib: 18, haut: 9000, vol: 0.5 },
    violoncelle: { g: 'souffle', harm: scie(0.9), formants: [[250, 120, 1], [420, 160, 0.8], [900, 350, 0.5], [2100, 700, 0.3]], souffle: 0.15, a: 0.09, r: 0.18, vib: 15, vol: 0.65 },
    cor:       { g: 'souffle', harm: [1, 0.85, 0.5, 0.32, 0.18, 0.1, 0.06, 0.03], a: 0.07, r: 0.16, vib: 5, ouvre: 1, vol: 0.62 },
    trompette: { g: 'souffle', harm: [0.75, 1, 0.95, 0.8, 0.62, 0.46, 0.33, 0.23, 0.15, 0.1, 0.06], a: 0.03, r: 0.1, vib: 8, ouvre: 1.6, vol: 0.45 },
    tuba:      { g: 'souffle', harm: [1, 0.9, 0.55, 0.32, 0.18, 0.09, 0.05], a: 0.035, r: 0.08, ouvre: 1, vol: 0.85 },
    theremine: { g: 'souffle', harm: [1, 0.3, 0.1, 0.04], a: 0.12, r: 0.3, vib: 32, glisse: 2, vol: 0.5 },
    verre:     { g: 'masse', harm: [1, 0.25, 0.08, 0.03], larg: 9, stereo: true, a: 0.35, r: 0.9, vol: 0.5 },
    cordes:    { g: 'masse', harm: scie(1.05), formants: [[320, 260, 0.8], [900, 600, 0.7], [2600, 1400, 0.45]], larg: 34, haut: 8000, stereo: true, a: 0.28, r: 0.45, vol: 0.62 },
    staccato:  { g: 'masse', harm: scie(0.9), formants: VIOLON, larg: 26, haut: 9000, stereo: true, a: 0.018, r: 0.07, vol: 0.62 },
    choeur:    { g: 'masse', harm: scie(0.75), formants: AH, larg: 42, haut: 6000, stereo: true, souffle: 0.15, a: 0.3, r: 0.55, vol: 0.7 },
    voix:      { g: 'masse', harm: scie(0.85), formants: OH, larg: 36, haut: 5000, stereo: true, a: 0.14, r: 0.35, vol: 0.85 },
    orgue:     { g: 'masse', harm: [1, 0.85, 0.5, 0.62, 0.08, 0.32, 0.03, 0.42, 0, 0.08, 0, 0.16, 0, 0, 0, 0.18], larg: 5, haut: 8000, stereo: true, a: 0.03, r: 0.14, vol: 0.5 },
    accordeon: { g: 'masse', harm: scie(0.72), formants: [[700, 500, 0.8], [1800, 900, 0.7], [3200, 1200, 0.3]], anches: [-7, 7], larg: 2, haut: 8000, stereo: true, a: 0.025, r: 0.06, vol: 0.42 },
    cuivres:   { g: 'masse', harm: [0.9, 1, 0.8, 0.6, 0.42, 0.3, 0.2, 0.13, 0.08, 0.05], larg: 20, stereo: true, a: 0.04, r: 0.12, ouvre: 1.4, vol: 0.62 },
    nappe:     { g: 'masse', harm: (n) => (n % 2 ? 1 : 0.35) * Math.pow(n, -1.5), larg: 55, haut: 5000, stereo: true, a: 0.7, r: 1.2, vol: 0.62 },
  };

  /* ---------- Percussions sans hauteur ---------- */
  const tampon = (s) => new Float32Array(Math.floor(SR * s));
  const bruit = (n) => { const d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = al() * 2 - 1; return d; };
  const ajoute = (d, x, g, off) => { const o = Math.floor((off || 0) * SR); for (let i = 0; i < x.length && i + o < d.length; i++) d[i + o] += x[i] * g; return d; };
  // peau frappée : fréquence qui retombe de f1 à f0, chute t, harmoniques de membrane
  function peau(s, f0, f1, tch, t, modes) {
    const d = tampon(s), n = d.length;
    for (const [r, a, k] of modes || [[1, 1, 1]]) { let ph = 0; const e = chute(t * k), gl = chute(tch); let amp = a, df = f1 - f0; for (let i = 0; i < n; i++) { ph += PI2 * (f0 + df) * r / SR; d[i] += Math.sin(ph) * amp * Math.min(1, i / 20); amp *= e; df *= gl; } }
    return d;
  }
  function souf(s, t, haut, bas, att) { const d = bruit(Math.floor(SR * s)), e = chute(t); if (haut) passeHaut(d, haut); if (haut) passeHaut(d, haut); if (bas) passeBas(d, bas); let a = 1; const na = Math.max(8, (att || 0) * SR); for (let i = 0; i < d.length; i++) { d[i] *= a * Math.min(1, i / na); if (i > na) a *= e; } return d; }
  function metal(s, fr, t) { const d = tampon(s); for (const f of fr) { const e = chute(t * (0.5 + al() * 0.7)), p = al() * 6, w = PI2 * f / SR; let a = 0.5 + al() * 0.5; for (let i = 0; i < d.length; i++) { d[i] += Math.sin(p + i * w) * a; a *= e; } } return d; }
  const inharm = (n, a, b) => Array.from({ length: n }, () => a * Math.pow(b / a, al()));
  const MEMB = [[1, 1, 1], [1.59, 0.45, 0.55], [2.14, 0.25, 0.4], [2.65, 0.14, 0.3]];
  const PERCU = {
    kick: () => ajoute(ajoute(peau(0.4, 48, 170, 0.06, 0.34), souf(0.02, 0.012, 0, 4000), 0.5), peau(0.4, 48, 50, 0.05, 0.3), 0.3),
    caisse: () => ajoute(ajoute(peau(0.35, 185, 240, 0.05, 0.13, MEMB), souf(0.32, 0.2, 700, 9000), 0.75), souf(0.03, 0.012, 1500, 0), 0.5),
    chh: () => ajoute(metal(0.09, inharm(9, 4200, 12500), 0.05), souf(0.09, 0.05, 6500, 0), 1.6),
    oh: () => ajoute(metal(0.45, inharm(12, 3800, 12500), 0.36), souf(0.45, 0.34, 6000, 0), 1.6),
    tom: () => ajoute(peau(0.6, 95, 135, 0.09, 0.45, MEMB), souf(0.03, 0.02, 0, 1800), 0.5),
    taiko: () => ajoute(ajoute(peau(1.1, 58, 92, 0.12, 0.85, [[1, 1, 1], [1.59, 0.5, 0.5], [2.3, 0.3, 0.3], [3.2, 0.12, 0.2]]), souf(0.06, 0.05, 0, 900), 1.1), souf(0.012, 0.008, 1200, 6000), 0.35),
    grosse: () => ajoute(peau(1.2, 43, 62, 0.1, 1, [[1, 1, 1], [1.7, 0.35, 0.5]]), souf(0.08, 0.07, 0, 500), 0.8),
    djembe: () => ajoute(peau(0.5, 72, 100, 0.05, 0.36, [[1, 1, 1], [1.8, 0.25, 0.4]]), souf(0.03, 0.02, 0, 1500), 0.4),
    ton: () => ajoute(peau(0.35, 240, 262, 0.03, 0.17, MEMB), souf(0.02, 0.012, 400, 5000), 0.35),
    claque: () => ajoute(peau(0.2, 390, 430, 0.02, 0.07, [[1, 1, 1], [1.7, 0.8, 0.8], [2.6, 0.6, 0.6]]), souf(0.12, 0.06, 1300, 9000), 1.1),
    conga: () => ajoute(peau(0.45, 196, 210, 0.03, 0.27, MEMB), souf(0.018, 0.01, 500, 5000), 0.3),
    doum: () => ajoute(peau(0.55, 82, 104, 0.05, 0.42, [[1, 1, 1], [2.1, 0.2, 0.35]]), souf(0.02, 0.015, 0, 2500), 0.35),
    tek: () => ajoute(peau(0.14, 520, 560, 0.02, 0.05, [[1, 1, 1], [1.6, 0.8, 0.7], [2.9, 0.5, 0.5]]), souf(0.07, 0.03, 2500, 12000), 1),
    bodhran: () => ajoute(peau(0.45, 88, 116, 0.07, 0.3, MEMB), souf(0.03, 0.02, 0, 1200), 0.6),
    tambourin: () => ajoute(ajoute(metal(0.28, inharm(10, 4500, 13000), 0.16), souf(0.28, 0.12, 5000, 0), 1.2), souf(0.02, 0.012, 300, 3000), 1.5),
    maracas: () => souf(0.1, 0.05, 5200, 12000, 0.012),
    grelots: () => { const d = tampon(0.4); for (let k = 0; k < 7; k++) ajoute(d, metal(0.2, inharm(4, 5200, 10500), 0.12), 0.5 + al() * 0.5, al() * 0.09); return d; },
    triangle: () => metal(1.4, [2480, 4120, 5730, 7690, 9930, 11800], 1.2),
    sagattes: () => metal(0.7, [3150, 3182, 5420, 7980, 8020, 11200], 0.55),
    crash: () => ajoute(metal(1.9, inharm(26, 900, 12500), 1.5), souf(1.9, 1.1, 3500, 0), 5),
    enfle: () => { const d = ajoute(metal(1.6, inharm(20, 1200, 12000), 6), souf(1.6, 20, 3000, 0), 4); for (let i = 0; i < d.length; i++) { const x = i / d.length; d[i] *= x < 0.86 ? Math.pow(x / 0.86, 2.6) : (1 - x) / 0.14; } return d; },
    gong: () => { const d = metal(3, [82, 131, 164, 203, 247, 311, 368, 452, 560, 701, 870, 1130, 1490], 2.8); return ajoute(d, souf(0.2, 0.12, 0, 400), 3); },
    bois: () => ajoute(peau(0.13, 880, 900, 0.02, 0.055, [[1, 1, 1], [2.4, 0.5, 0.5]]), souf(0.01, 0.006, 1000, 0), 0.4),
    claves: () => peau(0.16, 2450, 2460, 0.02, 0.07, [[1, 1, 1], [1.02, 0.3, 1]]),
    agogo: () => metal(0.35, [840, 1262, 2310, 3350, 4470], 0.22),
    guiro: () => { const d = tampon(0.26); for (let k = 0; k < 13; k++) ajoute(d, souf(0.016, 0.007, 1800, 7000), 0.5 + k / 26, k * 0.016); return d; },
    enclume: () => ajoute(metal(0.9, [1130, 1720, 2590, 3480, 4910, 6740, 8890], 0.6), souf(0.02, 0.01, 2000, 0), 3),
    chaine: () => { const d = tampon(0.4); for (let k = 0; k < 9; k++) ajoute(d, metal(0.12, inharm(4, 2200, 8200), 0.07), 0.3 + al() * 0.7, al() * 0.24); return d; },
  };

  /* ---------- Mémoire ---------- */
  const memo = new Map();
  function tamponAudio(data) {
    let b; try { b = new AudioBuffer({ length: data[0].length, numberOfChannels: data.length, sampleRate: SR }); } catch (e) { b = new OfflineAudioContext(data.length, data[0].length, SR).createBuffer(data.length, data[0].length, SR); }
    data.forEach((d, i) => b.getChannelData(i).set(d)); return b;
  }
  const pasDe = { corde: 4, lame: 5, souffle: 5, masse: 7 };
  function cle(nom, midi) { const f = FICHES[nom]; if (!f) return nom; const p = pasDe[f.g]; return nom + ':' + Math.round(midi / p) * p; }
  function son(nom, midi) {
    const k = cle(nom, midi); let s = memo.get(k); if (s) return s;
    graine = 7 + k.length * 131 + (midi | 0) * 17;
    const F = FICHES[nom];
    if (!F) s = { data: [finDouce(crete(PERCU[nom](), 0.9), 0.02)], f0: 0, boucle: false };
    else { const f = hz(+k.split(':')[1]); s = F.g === 'corde' ? corde(f, F) : F.g === 'lame' ? lame(f, F) : spectre(f, F); }
    s = { buf: tamponAudio(s.data), f0: s.f0, boucle: s.boucle }; memo.set(k, s); return s;
  }
  // Un monde quitté ne garde pas ses instruments en mémoire
  function oublier(cles) { for (const k of cles) memo.delete(k); }
  const taille = () => { let n = 0; for (const s of memo.values()) n += s.buf.length * s.buf.numberOfChannels * 4; return n; };
  return { son, cle, pret: (nom, midi) => memo.has(cle(nom, midi)), oublier, taille, fiche: (n) => FICHES[n], hz, noms: () => ({ instruments: Object.keys(FICHES), percussions: Object.keys(PERCU) }) };
})();
