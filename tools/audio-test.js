// Banc d'essai audio : rend chaque bruitage et chaque musique hors ligne (OfflineAudioContext, sans carte son)
// et mesure crête, niveau moyen, valeurs invalides, coupure en fin de rendu. Usage : node tools/audio-test.js [--musique-seule]
const path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await p.waitForTimeout(600);
  const db = (v) => (v > 0 ? (20 * Math.log10(v)).toFixed(1) : '-inf');
  const fmt = (n, r) => `${n.padEnd(14)} crête ${db(r.peak).padStart(6)} dB  moy ${db(r.rms).padStart(6)} dB  queue ${r.tail.toFixed(2)}s/${r.seconds}s  pas max ${r.maxStep.toFixed(3)}`;
  const list = await p.evaluate(() => SFX.list());
  let bad = 0;
  const check = (n, r, kind) => {
    const probs = [];
    if (r.nan) probs.push('valeurs invalides');
    if (r.peak > 0.98) probs.push('saturation');
    if (r.peak < 0.02) probs.push('inaudible');
    if (kind === 'sfx' && r.tail > r.seconds - 0.05) probs.push('coupé en fin de rendu');
    if (kind === 'sfx' && r.maxStep > 0.9) probs.push('clic');
    console.log((probs.length ? '✗ ' : '✓ ') + fmt(n, r) + (probs.length ? '  ← ' + probs.join(', ') : ''));
    if (probs.length) bad++;
  };
  if (!process.argv.includes('--musique-seule')) {
    console.log('— Bruitages (' + list.sfx.length + ')');
    for (const n of list.sfx) {
      const sec = n === 'win' || n === 'lose' ? 8 : 3;
      check(n, await p.evaluate(([n, s]) => SFX.render('sfx', n, s), [n, sec]), 'sfx');
    }
  }
  console.log('— Musiques (45 s, ambiance combat)');
  for (const t of list.themes) check(t, await p.evaluate(([t]) => SFX.render('music', t, 45, { mood: t === 'menu' ? 'menu' : 'battle' }), [t]), 'music');
  console.log('— Ambiances (thème prairie, 30 s)');
  for (const m of ['calm', 'build', 'battle', 'boss']) check('grass/' + m, await p.evaluate(([m]) => SFX.render('music', 'grass', 30, { mood: m }), [m]), 'music');
  console.log(errs.length ? 'ERREURS PAGE : ' + errs.join(' | ') : 'aucune erreur de page');
  console.log(bad ? bad + ' problème(s)' : 'OK');
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
