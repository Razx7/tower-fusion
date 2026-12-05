'use strict';
// Planche de modèles pour vérifier un visuel sans écrire de script jetable.
// Usage : node tools/sheet.js ennemis|boss|tours|TYPE,TYPE… [--etats] [--zoom N] [-o fichier.png]
//   ennemis / boss : tous les ennemis normaux / tous les boss ; tours : toutes les tours niveau 4.
//   --etats : 4 lignes (normal, touché, gelé, ralenti+poison+rage+bouclier). --zoom : agrandissement.
// Capture en résolution normale (1 px CSS = 1 px) pour rester légère à relire.
const { chromium } = require('playwright');
const path = require('path');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const what = a[0] || 'ennemis', states = a.includes('--etats'), zoom = +opt('--zoom', 0), out = opt('-o', 'planche.png');
(async () => {
  const b = await chromium.launch(), H = states ? 760 : 300;
  const p = await (await b.newContext({ viewport: { width: 1100, height: H } })).newPage();
  p.on('pageerror', e => console.log('ERREUR', e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await p.waitForTimeout(400);
  const msg = await p.evaluate(([what, states, zoom, H]) => {
    TowerFusion.startRun(0); document.querySelectorAll('.screen').forEach(s => s.hidden = true);
    const E = CONFIG.enemies, S = TowerFusion.state;
    const towers = what === 'tours', list = towers ? Object.keys(CONFIG.towers).concat(CONFIG.hybrids.map ? CONFIG.hybrids.map(h => h.id) : Object.keys(CONFIG.hybrids))
      : what === 'ennemis' ? Object.keys(E).filter(t => !E[t].boss) : what === 'boss' ? Object.keys(E).filter(t => E[t].boss) : what.split(',');
    const cv = document.createElement('canvas'); cv.width = 1100; cv.height = H;
    cv.style.cssText = 'position:fixed;inset:0;width:1100px;height:' + H + 'px;z-index:999;background:#7ab55c'; document.body.appendChild(cv);
    const c = cv.getContext('2d'); ROT = false;
    const cw = 1100 / list.length, rows = states ? [[1, 1, {}], [-1, 0.5, { hitFlash: 0.06 }], [1, 0.7, { frozenUntil: S.time + 1 }], [-1, 0.3, { slowUntil: S.time + 2, poisonUntil: S.time + 2, rage: true, shield: 10, maxShield: 20 }]] : [[1, 1, {}]];
    list.forEach((t, i) => {
      c.fillStyle = '#000'; c.font = 'bold 13px sans-serif'; c.fillText(towers ? t : (E[t] || { name: t }).name, i * cw + 6, 16);
      rows.forEach(([dx, hp, extra], k) => {
        const cy = states ? 110 + k * 180 : 170;
        if (towers) { drawTower(c, t, 4, i * cw + cw / 2, cy, Math.min(cw * 0.8, 150), 0.3, 1.3, 0, false, 0, i); return; }
        const def = E[t]; if (!def) return;
        const sc = zoom || (def.boss ? 1.5 : 2.2);
        const e = Object.assign({ type: t, def, x: 0, y: 0, dx, dy: 0, dist: 1 + k * 0.3, wobble: i, hitFlash: 0, frozenUntil: 0, slowUntil: 0, poisonUntil: 0, hp: def.hp * hp, maxHp: def.hp, shield: 0, maxShield: 0, flying: def.flying }, extra);
        c.save(); c.translate(i * cw + cw / 2, cy); c.scale(sc, sc); drawEnemy(c, e, 1.3 + k * 0.4); c.restore();
      });
    });
    return list.length + ' modèle(s)';
  }, [what, states, zoom, H]);
  await p.waitForTimeout(150); await p.screenshot({ path: out }); await b.close();
  console.log(msg + ' → ' + out);
})();
