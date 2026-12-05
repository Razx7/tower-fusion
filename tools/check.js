'use strict';
// Vérification rapide : charge le jeu (bureau + mobile), lance une partie, joue 20 s
// et signale toute erreur. Sortie courte. Usage : node tools/check.js [--shots DIR]
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const i = process.argv.indexOf('--shots');
const SHOTS = i > 0 ? process.argv[i + 1] : null;
(async () => {
  const b = await chromium.launch();
  let errs = 0;
  for (const [name, vp] of [['bureau', { width: 1100, height: 760 }], ['mobile', { width: 390, height: 800 }]]) {
    const ctx = await b.newContext({ viewport: vp });
    const p = await ctx.newPage();
    p.on('pageerror', e => { errs++; console.log(`[${name}] ERREUR`, e.message); });
    p.on('console', m => { if (m.type() === 'error') { errs++; console.log(`[${name}] console`, m.text()); } });
    await p.goto(URL);
    await p.waitForTimeout(600);
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `menu-${name}.png`) });
    const r = await p.evaluate(() => {
      const TF = window.TowerFusion;
      if (!TF) return 'window.TowerFusion absent';
      TF.startRun(0);
      document.querySelectorAll('.screen').forEach(s => s.hidden = true);
      const S = TF.state; S.paused = false; S.tuto = null;
      TF.startWave();
      for (let k = 0; k < 1200; k++) { TF.state.paused = false; TF.update(1 / 60); }
      return `mode=${TF.state.mode} vague=${TF.state.wave} vies=${TF.state.lives}`;
    });
    await p.waitForTimeout(300);
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `jeu-${name}.png`) });
    console.log(`[${name}] ${r}`);
    await ctx.close();
  }
  await b.close();
  console.log(errs ? `ÉCHEC : ${errs} erreur(s)` : 'OK : aucune erreur');
  process.exit(errs ? 1 : 0);
})();
