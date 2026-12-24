// Banc d'essai audio : rend chaque bruitage et chaque musique hors ligne (OfflineAudioContext, sans carte son)
// et mesure crête, niveau moyen, sonie (LUFS), valeurs invalides, coupure en fin de rendu. Usage : node tools/audio-test.js [--musique-seule | --bruitages-seuls]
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
  const fmt = (n, r) => `${n.padEnd(14)} crête ${db(r.peak).padStart(6)} dB  moy ${db(r.rms).padStart(6)} dB  ${r.lufs.toFixed(1).padStart(6)} LUFS  queue ${r.tail.toFixed(2)}s/${r.seconds}s  pas max ${r.maxStep.toFixed(3)}`;
  const list = await p.evaluate(() => SFX.list());
  let bad = 0;
  const check = (n, r, kind) => {
    const probs = [];
    if (r.nan) probs.push('valeurs invalides');
    if (r.peak > 0.98) probs.push('saturation');
    if (r.peak < 0.0005) probs.push('inaudible');
    if (kind === 'sfx' && r.tail > r.seconds - 0.05) probs.push('coupé en fin de rendu');
    if (kind === 'sfx' && r.maxStep > 0.9) probs.push('clic');
    if (kind === 'music' && (r.lufs < (n.endsWith('calm') ? -38 : -34) || r.lufs > -22)) probs.push('musique mal équilibrée');
    bad += probs.length ? 1 : 0;
    return (probs.length ? '✗ ' : '✓ ') + fmt(n, r) + (probs.length ? '  ← ' + probs.join(', ') : '');
  };
  // Travaux répartis sur 4 pages : [catégorie, nom, secondes, ambiance]
  const jobs = [];
  if (!process.argv.includes('--musique-seule')) for (const n of list.sfx) jobs.push(['sfx', n, n === 'win' || n === 'lose' ? 8 : 5]);
  if (!process.argv.includes('--bruitages-seuls')) {
    for (const t of list.themes) jobs.push(['music', t, 20, t === 'menu' ? 'menu' : t === 'boss' ? 'boss' : 'battle']);
    for (const m of ['calm', 'build', 'risque']) jobs.push(['music', 'grass', 15, m]);
  }
  const lignes = [], file = jobs.map((j, i) => [i, j]);
  const page = async () => { const q = await b.newPage(); q.on('pageerror', (e) => errs.push(e.message)); await q.goto(p.url()); await q.waitForTimeout(300); return q; };
  await Promise.all([p, await page(), await page(), await page()].map(async (q) => {
    while (file.length) { const [i, [k, n, s, m]] = file.shift(); lignes[i] = check(n + (m ? '/' + m : ''), await q.evaluate(([k, n, s, m]) => SFX.render(k, n, s, { mood: m }), [k, n, s, m]), k); }
  }));
  console.log(lignes.join('\n'));
  console.log(errs.length ? 'ERREURS PAGE : ' + errs.join(' | ') : 'aucune erreur de page');
  console.log(bad ? bad + ' problème(s)' : 'OK');
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
