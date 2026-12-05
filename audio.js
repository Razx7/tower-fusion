'use strict';

/* =====================================================================
   SON : bruitages et petite musique générés en code (aucun fichier audio)
   ===================================================================== */
const SFX = (() => {
  let ac = null, master = null, musicBus = null, noiseBuf = null;
  const lastPlay = {};
  let musicTimer = 0, nextNote = 0, step = 0, scale = [0, 2, 4, 7, 9], root = 220, musicOn = false;

  function ensure() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
      musicBus = ac.createGain(); musicBus.gain.value = 0.16; musicBus.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ac = null; return false; }
    return true;
  }

  function tone(freq, dur, type = 'sine', vol = 0.2, slide = 0, delay = 0, bus = master) {
    const t = ac.currentTime + delay;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol = 0.2, freq = 1200, delay = 0) {
    const t = ac.currentTime + delay;
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(100, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t); s.stop(t + dur + 0.05);
  }

  const SOUNDS = {
    rapide:  () => tone(900, 0.06, 'square', 0.05, -500),
    boom:    () => { noise(0.35, 0.35, 900); tone(110, 0.3, 'sine', 0.3, -70); },
    ice:     () => { tone(1400, 0.15, 'sine', 0.08, 500); tone(2100, 0.1, 'triangle', 0.04, 0, 0.03); },
    zap:     () => { noise(0.12, 0.18, 6000); tone(600, 0.12, 'sawtooth', 0.07, -450); },
    snipe:   () => { noise(0.2, 0.3, 4000); tone(260, 0.25, 'sawtooth', 0.12, -200); },
    poison:  () => { tone(300, 0.18, 'sine', 0.1, 250); tone(420, 0.12, 'sine', 0.06, 200, 0.05); },
    pop:     () => tone(520, 0.08, 'triangle', 0.1, 260),
    coin:    () => { tone(1200, 0.07, 'square', 0.05); tone(1600, 0.12, 'square', 0.05, 0, 0.06); },
    gem:     () => { tone(1500, 0.1, 'sine', 0.12); tone(2000, 0.12, 'sine', 0.1, 0, 0.07); tone(2600, 0.2, 'sine', 0.1, 0, 0.14); },
    place:   () => { tone(180, 0.1, 'triangle', 0.2, -60); noise(0.08, 0.1, 800); },
    merge:   () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.14, 0, i * 0.07)); },
    merge4:  () => { [392, 523, 659, 784, 1047, 1318].forEach((f, i) => tone(f, 0.25, 'triangle', 0.15, 0, i * 0.07)); noise(0.5, 0.15, 5000, 0.3); },
    wave:    () => { tone(330, 0.2, 'sawtooth', 0.1); tone(440, 0.3, 'sawtooth', 0.1, 0, 0.15); },
    boss:    () => { tone(70, 0.9, 'sawtooth', 0.3, -20); tone(75, 0.9, 'square', 0.15, -20, 0.1); noise(0.6, 0.2, 400); },
    hurt:    () => { tone(200, 0.3, 'sawtooth', 0.2, -120); },
    spell:   () => { tone(300, 0.5, 'sawtooth', 0.12, 700); noise(0.5, 0.15, 3000); },
    click:   () => tone(700, 0.04, 'square', 0.06),
    error:   () => tone(160, 0.12, 'square', 0.08, -40),
    win:     () => { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.3, 'triangle', 0.16, 0, i * 0.13)); },
    lose:    () => { [392, 349, 311, 262].forEach((f, i) => tone(f, 0.4, 'sawtooth', 0.12, 0, i * 0.2)); },
    star:    () => { tone(880, 0.2, 'triangle', 0.15); tone(1320, 0.3, 'triangle', 0.15, 0, 0.1); },
  };

  function play(name) {
    if (!SAVE || SAVE.sound < 1 || !ensure()) return;
    const now = performance.now();
    if (lastPlay[name] && now - lastPlay[name] < 45) return;
    lastPlay[name] = now;
    try { SOUNDS[name](); } catch (e) { /* ignore */ }
  }

  // Musique : arpège pentatonique lent, différent selon le monde
  const MUSIC = {
    grass: { root: 196, scale: [0, 2, 4, 7, 9, 12] },
    sand:  { root: 175, scale: [0, 1, 4, 5, 7, 8, 11] },
    ice:   { root: 262, scale: [0, 2, 3, 7, 9, 12] },
    lava:  { root: 147, scale: [0, 1, 3, 6, 7, 10] },
    jungle:  { root: 185, scale: [0, 2, 3, 7, 8, 12] },
    beach:   { root: 220, scale: [0, 2, 4, 5, 7, 9, 12] },
    circus:  { root: 233, scale: [0, 4, 7, 9, 12, 16] },
    swamp:   { root: 131, scale: [0, 1, 5, 6, 8, 12] },
    savanna: { root: 165, scale: [0, 2, 5, 7, 9, 12] },
    void:  { root: 165, scale: [0, 3, 5, 6, 10, 12] },
  };
  function scheduler() {
    if (!ac || !musicOn || !SAVE || SAVE.sound < 2) return;
    while (nextNote < ac.currentTime + 0.4) {
      const bar = Math.floor(step / 8) % 4, pos = step % 8;
      const base = [0, 3, 5, 2][bar];
      if (pos % 2 === 0 || Math.random() < 0.25) {
        const deg = (base + [0, 2, 4, 2, 5, 3, 4, 1][pos]) % scale.length;
        tone(root * Math.pow(2, scale[deg] / 12), 0.5, 'triangle', 0.5, 0, nextNote - ac.currentTime, musicBus);
      }
      if (pos === 0) tone(root / 2 * Math.pow(2, scale[base % scale.length] / 12), 1.6, 'sine', 0.7, 0, nextNote - ac.currentTime, musicBus);
      nextNote += 0.3; step++;
    }
  }
  function music(on, theme) {
    if (theme && MUSIC[theme]) { scale = MUSIC[theme].scale; root = MUSIC[theme].root; }
    musicOn = on;
    if (!on) { clearInterval(musicTimer); musicTimer = 0; return; }
    if (!ensure()) return;
    if (!musicTimer) { nextNote = ac.currentTime + 0.1; musicTimer = setInterval(scheduler, 120); }
  }
  return { play, music, ensure };
})();

// Les navigateurs exigent un geste de l'utilisateur avant de jouer du son
window.addEventListener('pointerdown', () => { if (SAVE && SAVE.sound > 0) SFX.ensure(); }, { once: false, passive: true });
