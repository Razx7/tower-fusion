'use strict';
// Planche de modèles pour vérifier un visuel sans écrire de script jetable.
// Usage : node tools/sheet.js ennemis|boss|tours|TYPE,TYPE… [--etats] [--zoom N] [-o fichier.png]
//   ennemis / boss : tous les ennemis normaux / tous les boss ; tours : toutes les tours niveau 4.
//   TYPE,TYPE : ennemis ou tours au choix (un type inconnu arrête le script avec une erreur).
//   Sans -o, l'image va dans le dossier temporaire du système (jamais dans le dépôt).
//   Grille de 8 colonnes (6 avec --zoom).
//   --etats : 4 lignes (normal, touché, gelé, ralenti+poison+rage+bouclier). --zoom : agrandissement.
// Capture en résolution normale (1 px CSS = 1 px) pour rester légère à relire.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const os = require('os');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const what = a.find((x, i) => !x.startsWith('-') && !['--zoom', '-o'].includes(a[i - 1])) || 'ennemis';
const states = a.includes('--etats'), zoom = +opt('--zoom', 0);
const out = path.resolve(opt('-o', path.join(os.tmpdir(), 'tower-fusion', 'planche-' + what.replace(/[^\w,-]/g, '_') + '.png')));
(async () => {
  const b = await chromium.launch(), H = 2400;
  const p = await (await b.newContext({ viewport: { width: 1100, height: H } })).newPage();
  p.on('pageerror', e => console.log('ERREUR', e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await p.waitForTimeout(400);
  const res = await p.evaluate(([what, states, zoom, H]) => {
    TowerFusion.startRun(0); document.querySelectorAll('.screen').forEach(s => s.hidden = true);
    const E = CONFIG.enemies, S = TowerFusion.state;
    const allTowers = Object.keys(CONFIG.towers).concat(CONFIG.hybrids.map ? CONFIG.hybrids.map(h => h.id) : Object.keys(CONFIG.hybrids));
    const list = what === 'tours' ? allTowers : what === 'ennemis' ? Object.keys(E).filter(t => !E[t].boss)
      : what === 'boss' ? Object.keys(E).filter(t => E[t].boss) : what.split(',').filter(Boolean);
    const bad = list.filter(t => !E[t] && !allTowers.includes(t));
    if (bad.length || !list.length) return { err: 'type inconnu : ' + (bad.join(', ') || '(vide)') + '\nEnnemis : ' + Object.keys(E).join(', ') + '\nTours : ' + allTowers.join(', ') };
    const cv = document.createElement('canvas'); cv.width = 1100; cv.height = H;
    cv.style.cssText = 'position:fixed;inset:0;width:1100px;height:' + H + 'px;z-index:999;background:#7ab55c'; document.body.appendChild(cv);
    const c = cv.getContext('2d'); ROT = false;
    const cols = states ? list.length : Math.min(list.length, zoom ? 6 : 8), cw = 1100 / cols, ch = states ? 760 : Math.max(150, Math.min(300, cw * 1.25)), rows = states ? [[1, 1, {}], [-1, 0.5, { hitFlash: 0.06 }], [1, 0.7, { frozenUntil: S.time + 1 }], [-1, 0.3, { slowUntil: S.time + 2, poisonUntil: S.time + 2, rage: true, shield: 10, maxShield: 20 }]] : [[1, 1, {}]];
    list.forEach((t, i) => {
      c.fillStyle = '#000'; c.font = 'bold 13px sans-serif'; const isTower = t => what === 'tours' || !E[t];
      const gx = (i % cols) * cw, gy = Math.floor(i / cols) * ch;
      c.fillText(isTower(t) ? t : E[t].name, gx + 6, gy + 16);
      rows.forEach(([dx, hp, extra], k) => {
        const cy = states ? 110 + k * 180 : gy + ch * 0.6;
        if (isTower(t)) { drawTower(c, t, 4, gx + cw / 2, cy, Math.min(cw * 0.8, 150), 0.3, 1.3, 0, false, 0, i); return; }
        const def = E[t];
        const sc = zoom || (def.boss ? (states ? 1.5 : 0.95) : states ? 2.2 : 1.6);
        const e = Object.assign({ type: t, def, x: 0, y: 0, dx, dy: 0, dist: 1 + k * 0.3, wobble: i, hitFlash: 0, frozenUntil: 0, slowUntil: 0, poisonUntil: 0, hp: def.hp * hp, maxHp: def.hp, shield: 0, maxShield: 0, flying: def.flying }, extra);
        c.save(); c.translate(gx + cw / 2, cy); c.scale(sc, sc); drawEnemy(c, e, 1.3 + k * 0.4); c.restore();
      });
    });
    return { msg: list.length + ' modèle(s)', h: Math.ceil(states ? 760 : Math.ceil(list.length / cols) * ch) };
  }, [what, states, zoom, H]);
  if (res.err) { await b.close(); console.error('ERREUR ' + res.err); process.exit(1); }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await p.waitForTimeout(150); await p.screenshot({ path: out, clip: { x: 0, y: 0, width: 1100, height: Math.min(H, res.h) } }); await b.close();
  console.log(res.msg + ' → ' + out);
})();
