'use strict';
// Équilibrage : un bot achète, place et fusionne des tours sur chaque monde
// (bureau puis mobile) et affiche une ligne par monde. Usage : node tools/bot.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const TIER = +process.env.BOT_TIER || 0;                       // BOT_TIER=0|1|2 : difficulté testée ; BOT_FAST=1 : bureau seulement
  for (const vp of process.env.BOT_FAST ? [{width:1100,height:760}] : [{width:1100,height:760},{width:390,height:800}]) {
  const ctx = await b.newContext({viewport: vp});
  await ctx.addInitScript((t) => { window.__TIER = t; }, TIER);
  await ctx.addInitScript(() => localStorage.setItem('towerFusion.save.v2', JSON.stringify({gems:5000, tuto:true, seenHow:true,
    towers:{rapide:1,explosive:1,ralentissante:1,electrique:1,laser:1,poison:1,sniper:1,feu:1},
    up:{}, worlds:Object.fromEntries(['prairie','desert','glacier','volcan','jungle','plage','cirque','marais','savane','ciel','crypte','cristal'].map(k=>[k,{stars:3,best:1}]))})));
  const p = await ctx.newPage();
  p.on('pageerror', e => { errs.push(e.message); console.log('PAGEERROR', e.message, e.stack.split('\n').slice(0,5).join(' | ')); });
  await p.goto('file://' + require('path').resolve(__dirname, '..', 'index.html'));
  await p.waitForTimeout(500);
  const n = await p.evaluate(()=>TowerFusion.CONFIG.worlds.length);
  for (let w = 0; w < n; w++) {
    const res = await p.evaluate(async (w) => {
      const TF = TowerFusion; const C = TF.CONFIG;
      try {
      TF.startRun(w, null, false, window.__TIER || 0);
      document.querySelectorAll('.screen').forEach(s=>s.hidden=true);
      let S = TF.state; S.paused=false;
      const types = Object.keys(C.towers).filter(t => TowerFusion.SAVE().towers[t] && !(S.rules.ban||[]).includes?.(t));
      let steps = 0;
      while ((S.mode==='build'||S.mode==='wave') && steps < 400000) {
        S = TF.state;
        if (S.cardOffer && S.cardOffer.length) { pickCard(S.cardOffer[0]); S.cardOffer=null; document.querySelectorAll('.screen').forEach(s=>s.hidden=true); S.paused=false; }
        if (!S.hero && steps===0) { /* place hero */ }
        if (steps % 30 === 0) {
          // buy
          for (let k=0;k<3;k++){
            const ty = types[(steps/30+k)%types.length|0];
            if (S.gold < C.towers[ty].cost) continue;
            // find free cell adjacent to path
            let done=false;
            for (let y=0;y<S.grid.length && !done;y++) for (let x=0;x<S.grid[0].length && !done;x++) {
              if (S.grid[y][x]) continue;
              if (TF.applyDrop({kind:'shop',type:ty}, x, y)) done=true;
            }
          }
          // merge
          const ts = S.towers.filter(t=>!t.isHero);
          outer: for (const a of ts) for (const c of ts) if (a!==c && S.towers.includes(a) && S.towers.includes(c) && a.type===c.type && a.level===c.level && a.level<4) { TF.applyDrop({kind:'tower',tower:a}, c.x, c.y); break outer; }
          // hybrids
          outer2: for (const a of ts) for (const c of ts) if (a!==c && a.type!==c.type && a.level===3 && c.level===3 && findRecipe(a.type,c.type) && S.towers.includes(a)&&S.towers.includes(c)) { TF.applyDrop({kind:'tower',tower:a}, c.x, c.y); break outer2; }
          if (S.mode==='build') TF.startWave(S.wave%3===2);
          if (steps % 600 === 0) { try { TF.castSpell('meteor', 5, 4); } catch(e){ throw e; } }
        }
        S.paused = false;
        TF.update(1/60); steps++;
        if (steps % 2000 === 0) { render(); await new Promise(r=>setTimeout(r,0)); }
      }
      return `world ${w} ${C.worlds[w].id}: mode=${S.mode} wave=${S.wave} lives=${S.lives} towers=${S.towers.length} steps=${steps}`;
      } catch (e) { return 'ERR world '+w+': '+e.message+' '+e.stack.split('\n').slice(0,4).join(' | '); }
    }, w);
    console.log(vp.width, res);
  }
  await ctx.close();
  }
  console.log('errors', errs.length);
  await b.close();
})();
