'use strict';

/* =====================================================================
   MONDES : état animé de chaque monde et ce qui passe AU-DESSUS du jeu.
   Une scène = { init(r), ground, path, shadows, light, low(time), high(time, dt) }.
   Ici : init (particules, mares, fissures…) et high (neige, braises, rayons, brume…).
   Le reste (sol, chemin, entrée, obstacles) est branché par decors.js.
   ===================================================================== */
let SCENE = null;     // état animé du monde courant
let PRAIRIE = null;

const sceneFree = (x, y) => { const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE); return !isPath(tx, ty) && !isBlocked(tx, ty); };
function scenePropsFrom(r, pick) {
  const out = [];
  for (const key of BLOCKS_ALL) {   // tous les obstacles d'origine (même suite aléatoire), seuls ceux qui restent sont gardés
    const [bx, by] = key.split(',').map(Number);
    const o = { x: bx + 0.5, y: by + 0.5, ph: r() * 6, kind: pick(r()), sz: 0.9 + r() * 0.2, seed: r() };
    if (BLOCKS.has(key)) out.push(o);
  }
  return out;
}
// Même couleur, opacité 0 : un dégradé vers « rgba(0,0,0,0) » passerait par du gris
const transp = (col) => col.replace(/rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)/, 'rgba($1,$2,$3,0)');
function vignette(c, col, inner) {
  const vg = c.createRadialGradient(W / 2, H / 2, H * (inner || 0.5), W / 2, H / 2, W * 0.78);
  vg.addColorStop(0, transp(col)); vg.addColorStop(1, col);
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
}
// Point le long du chemin, décalé sur le côté (off en cases, + = à droite du sens de marche)
function pathSide(d, off) { const p = pathPos(d); return { x: (p.x - p.dy * off) * TILE, y: (p.y + p.dx * off) * TILE, dx: p.dx, dy: p.dy }; }
// Particules qui bouclent sur la carte
function makeMotes(n, r) { const a = []; for (let i = 0; i < n; i++) a.push({ x: r() * COLS, y: r() * ROWS, s: 0.5 + r(), ph: r() * 6 }); return a; }
function moveMote(m, vx, vy, dt) {
  m.x += vx * dt; m.y += vy * dt;
  if (m.x > COLS + 0.5) m.x = -0.5; if (m.x < -0.5) m.x = COLS + 0.5;
  if (m.y > ROWS + 0.5) m.y = -0.5; if (m.y < -0.5) m.y = ROWS + 0.5;
}

function prairieInit(r) {
  PRAIRIE = { flies: [], clouds: [] };
  const cols = ['#ffd24a', '#ff8fb8', '#8fd0ff', '#ffffff'];
  for (let i = 0; i < 5; i++) PRAIRIE.flies.push({ cx: 1 + r() * (COLS - 2), cy: 1 + r() * (ROWS - 2), ph: r() * 6, sp: 0.6 + r() * 0.6, col: cols[i % 4] });
  for (let i = 0; i < 3; i++) PRAIRIE.clouds.push({ x: r() * (COLS + 4) - 2, y: r() * ROWS, rx: 2.4 + r() * 1.6, sp: 0.18 + r() * 0.12 });
}
function drawPrairieHigh(time, dt) {
  if (!PRAIRIE || FX.reduced) return;
  for (const cl of PRAIRIE.clouds) {                            // ombres de nuages
    cl.x += cl.sp * dt; if (cl.x - cl.rx > COLS) cl.x = -cl.rx * 1.5;
    if (LUM.charge < 1) softShadow(ctx, cl.x * TILE, cl.y * TILE, cl.rx * TILE, cl.rx * TILE * 0.5, 0.2 * (1 - LUM.charge));      // s'effacent si l'appareil peine
  }
  const pulse = 0.7 + Math.sin(time * 0.6) * 0.3;                // rayons de soleil
  for (let i = 0; i < 3; i++) {
    const x0 = (i * 3.2 + 0.5) * TILE, w = TILE * (0.8 + i * 0.25);
    const g = ctx.createLinearGradient(x0, 0, x0 + H * 0.5, H);
    g.addColorStop(0, 'rgba(255,246,190,' + 0.13 * pulse + ')'); g.addColorStop(1, 'rgba(255,246,190,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + w, 0); ctx.lineTo(x0 + w + H * 0.5, H); ctx.lineTo(x0 + H * 0.5, H); ctx.closePath(); ctx.fill();
  }
  for (const f of PRAIRIE.flies) {                              // papillons
    const x = f.cx + Math.sin(time * 0.5 * f.sp + f.ph) * 1.7, y = f.cy + Math.sin(time * 0.8 * f.sp + f.ph * 2) * 1.1;
    const w = Math.abs(Math.sin(time * 13 + f.ph));
    upright(ctx, x * TILE, y * TILE - 10);
    ctx.fillStyle = f.col; ctx.strokeStyle = INK; ctx.lineWidth = 1;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 3.2 * w, 0, 3.6 * w + 0.6, 4.4, sd * 0.4, 0, 6.283); ctx.fill(); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(0, 4); ctx.stroke();
    ctx.restore();
  }
}

const SCENES = {
  grass: { init(r) { prairieInit(r); SCENE = null; }, high(time, dt) { drawPrairieHigh(time, dt); }, ambient: true },   // ambient : feuilles qui volent (drawAmbient)

  /* ---- Désert ---- */
  sand: {
    init(r) {
      SCENE = { props: scenePropsFrom(r, (q) => q < 0.5 ? 'cactus' : q < 0.8 ? 'mesa' : 'pillar'), motes: makeMotes(26, r), weed: { x: -1, y: 1 + r() * (ROWS - 2), t: r() * 10 }, bird: { ph: r() * 6 } };
    },
    high(time, dt) {
      if (FX.reduced) return;
      // ombre d'un vautour qui tourne
      const b = SCENE.bird, bx = COLS * 0.5 + Math.cos(time * 0.25 + b.ph) * COLS * 0.32, by = ROWS * 0.5 + Math.sin(time * 0.25 + b.ph) * ROWS * 0.3;
      ctx.save(); ctx.translate(bx * TILE, by * TILE); ctx.rotate(time * 0.25 + b.ph + Math.PI / 2);
      ctx.fillStyle = 'rgba(80,40,10,0.16)'; const f = Math.sin(time * 3) * 3;
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(-18, -4 + f, -30, 2); ctx.quadraticCurveTo(-14, 2, 0, 8); ctx.quadraticCurveTo(14, 2, 30, 2); ctx.quadraticCurveTo(18, -4 + f, 0, -6); ctx.fill();
      ctx.restore();
      // rafales de sable
      for (const m of SCENE.motes) {
        moveMote(m, 1.1 * m.s, 0.05 + Math.sin(time + m.ph) * 0.05, dt);
        ctx.strokeStyle = 'rgba(255,240,200,' + (0.25 + m.s * 0.15) + ')'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(m.x * TILE, m.y * TILE); ctx.quadraticCurveTo(m.x * TILE - 8, m.y * TILE - 2, m.x * TILE - 14 - m.s * 8, m.y * TILE); ctx.stroke();
      }
      // chaleur : légère lueur qui respire
      ctx.fillStyle = 'rgba(255,200,120,' + (0.04 + Math.sin(time * 0.8) * 0.02) + ')'; ctx.fillRect(0, 0, W, H);
    },
  },

  /* ---- Glacier ---- */
  ice: {
    init(r) {
      SCENE = { props: scenePropsFrom(r, (q) => q < 0.55 ? 'pine' : q < 0.85 ? 'crystal' : 'snowman'), motes: makeMotes(60, r), glints: [] };
      for (let i = 0; i < 14; i++) { const x = r() * W, y = r() * H; if (sceneFree(x, y)) SCENE.glints.push({ x, y, ph: r() * 6 }); }
    },
    high(time, dt) {
      if (FX.reduced) return;
      // aurore boréale
      for (let k = 0; k < 2; k++) {
        ctx.beginPath(); ctx.moveTo(0, 0);
        for (let x = 0; x <= W; x += TILE / 2) ctx.lineTo(x, TILE * (0.6 + k * 0.4) + Math.sin(x / 90 + time * 0.5 + k * 2) * 16);
        ctx.lineTo(W, 0); ctx.closePath();
        const g = ctx.createLinearGradient(0, 0, 0, TILE * 1.4);
        g.addColorStop(0, k ? 'rgba(190,140,255,0.16)' : 'rgba(120,255,200,0.2)'); g.addColorStop(1, 'rgba(120,255,200,0)');
        ctx.fillStyle = g; ctx.fill();
      }
      // flocons
      for (const m of SCENE.motes) {
        moveMote(m, Math.sin(time * 0.8 + m.ph) * 0.18, 0.35 * m.s, dt);
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; circle(ctx, m.x * TILE, m.y * TILE, 1.2 + m.s * 1.3); ctx.fill();
      }
    },
  },

  /* ---- Volcan ---- */
  lava: {
    init(r) {
      SCENE = { props: scenePropsFrom(r, (q) => q < 0.4 ? 'vent' : q < 0.75 ? 'boulder' : 'obsidian'), motes: makeMotes(36, r), cracks: [] };
      for (let i = 0; i < 26; i++) {
        let x = r() * W, y = r() * H;
        if (!sceneFree(x, y)) continue;
        const pts = [[x, y]];
        for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 34; y += (r() - 0.5) * 34; pts.push([x, y]); }
        SCENE.cracks.push({ pts, ph: r() * 6 });
      }
    },
    high(time, dt) {
      if (FX.reduced) return;
      for (const m of SCENE.motes) {                    // braises et cendres
        moveMote(m, Math.sin(time * 1.5 + m.ph) * 0.15, -0.45 * m.s, dt);
        if (m.s > 1.2) { ctx.fillStyle = 'rgba(90,80,85,0.5)'; circle(ctx, m.x * TILE, m.y * TILE, 1.6); ctx.fill(); continue; }
        const a = 0.5 + Math.sin(time * 6 + m.ph) * 0.4;
        ctx.fillStyle = 'rgba(255,' + Math.round(130 + m.s * 70) + ',40,' + a + ')'; circle(ctx, m.x * TILE, m.y * TILE, 1.4 + m.s); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,60,10,' + (0.04 + Math.sin(time * 0.9) * 0.03) + ')'; ctx.fillRect(0, 0, W, H);
    },
  },

  /* ---- Le Vide ---- */
  void: {
    init(r) {
      SCENE = { props: scenePropsFrom(r, (q) => q < 0.45 ? 'crystal' : q < 0.75 ? 'obelisk' : 'islet'), motes: makeMotes(40, r), stars: [], shoot: { t: r() * 10 } };
      for (let i = 0; i < 60; i++) SCENE.stars.push({ x: r() * W, y: r() * H, ph: r() * 6, s: 0.6 + r() * 1.4 });
    },
    high(time, dt) {
      if (FX.reduced) return;
      for (const m of SCENE.motes) {                    // poussière d'étoiles
        moveMote(m, Math.sin(time * 0.7 + m.ph) * 0.12, -0.12 * m.s, dt);
        ctx.fillStyle = 'rgba(220,180,255,' + (0.35 + Math.sin(time * 3 + m.ph) * 0.3) + ')'; polygon(ctx, m.x * TILE, m.y * TILE, 1.4 + m.s, 4, time + m.ph); ctx.fill();
      }
      const sh = SCENE.shoot, t = (time * 0.13 + sh.t) % 1;   // étoile filante
      if (t < 0.12) {
        const k = t / 0.12, x0 = W * (0.2 + (Math.floor(time * 0.13 + sh.t) * 0.37 % 0.6)), y0 = H * 0.05;
        const x = x0 + k * W * 0.35, y = y0 + k * H * 0.4;
        const g = ctx.createLinearGradient(x - 60, y - 70, x, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,240,255,0.9)');
        ctx.strokeStyle = g; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 60, y - 70); ctx.lineTo(x, y); ctx.stroke();
      }
    },
  },

  /* ---- Jungle ---- */
  jungle: {
    init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.4 ? 'palm' : q < 0.7 ? 'ruin' : 'flower'), motes: makeMotes(18, r), rays: [r(), r(), r()] }; },
    high(time, dt) {
      if (FX.reduced) return;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      SCENE.rays.forEach((q, i) => {            // rayons de soleil à travers les feuilles
        const x = (q * W * 0.8 + i * 150) % W, a = 0.05 + Math.sin(time * 0.6 + i) * 0.025;
        const g = ctx.createLinearGradient(x, 0, x + 120, H); g.addColorStop(0, 'rgba(255,240,170,' + a * 2 + ')'); g.addColorStop(1, 'rgba(255,240,170,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 70, 0); ctx.lineTo(x + 230, H); ctx.lineTo(x + 100, H); ctx.closePath(); ctx.fill();
      });
      ctx.restore();
    },
  },

  /* ---- Plage ---- */
  beach: {
    init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.35 ? 'palm' : q < 0.65 ? 'parasol' : 'rock'), pools: [], motes: makeMotes(10, r) };
      for (let i = 0; i < 10; i++) { const x = r() * W, y = r() * H; if (sceneFree(x, y)) SCENE.pools.push({ x, y, rx: 20 + r() * 30, ry: 10 + r() * 14, ph: r() * 6 }); } },
    high(time, dt) {
      if (FX.reduced) return;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(W * 0.1, -H * 0.1, 10, W * 0.1, -H * 0.1, W * 0.9); g.addColorStop(0, 'rgba(255,250,200,0.28)'); g.addColorStop(1, 'rgba(255,250,200,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    },
  },

  /* ---- Cirque ---- */
  circus: {
    init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.3 ? 'drum' : q < 0.55 ? 'cannon' : q < 0.8 ? 'balloons' : 'tent'), motes: makeMotes(10, r) }; },
    high(time, dt) {
      if (FX.reduced) return;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {             // projecteurs qui balaient la piste
        const a = Math.sin(time * 0.7 + i * 2.1) * 0.5, x = W * (0.2 + i * 0.3), tx = x + Math.sin(time * 0.7 + i * 2.1) * 120;
        const g = ctx.createLinearGradient(x, 0, tx, H); g.addColorStop(0, ['rgba(255,230,140,0.22)', 'rgba(150,220,255,0.2)', 'rgba(255,150,200,0.2)'][i]); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 6, 0); ctx.lineTo(x + 6, 0); ctx.lineTo(tx + 70, H); ctx.lineTo(tx - 70, H); ctx.closePath(); ctx.fill(); void a;
      }
      ctx.restore();
    },
  },

  /* ---- Marécage ---- */
  swamp: {
    init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.4 ? 'deadtree' : q < 0.7 ? 'shroom' : 'lily'), ponds: [], fog: [], motes: makeMotes(10, r) };
      for (let i = 0; i < 9; i++) { const x = r() * W, y = r() * H; if (sceneFree(x, y)) SCENE.ponds.push({ x, y, rx: 24 + r() * 34, ry: 12 + r() * 16, ph: r() * 6 }); }
      for (let i = 0; i < 6; i++) SCENE.fog.push({ x: r() * W, y: r() * H, s: 0.5 + r(), ph: r() * 6 }); },
    high(time, dt) {
      if (FX.reduced) return;
      for (const f of SCENE.fog) {              // brume qui dérive
        f.x += (6 + f.s * 6) * dt; if (f.x > W + 140) f.x = -140;
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 140 * f.s + 40);
        g.addColorStop(0, 'rgba(200,225,190,' + (0.13 + Math.sin(time * 0.5 + f.ph) * 0.04) + ')'); g.addColorStop(1, 'rgba(200,225,190,0)');
        ctx.fillStyle = g; ctx.fillRect(f.x - 200, f.y - 200, 400, 400);
      }
    },
  },

  /* ---- Savane ---- */
  savanna: {
    init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.35 ? 'baobab' : q < 0.7 ? 'acacia' : 'mound'), motes: makeMotes(22, r) }; },
    high(time, dt) {
      if (FX.reduced) return;
      for (const m of SCENE.motes) {            // poussière dorée portée par le vent
        moveMote(m, 0.5 * m.s, Math.sin(time + m.ph) * 0.05, dt);
        ctx.fillStyle = 'rgba(255,235,170,0.4)'; circle(ctx, m.x * TILE, m.y * TILE, 1 + m.s); ctx.fill();
      }
      const g = ctx.createLinearGradient(0, H, W, 0); g.addColorStop(0, 'rgba(255,190,80,' + (0.07 + Math.sin(time * 0.5) * 0.02) + ')'); g.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    },
  },

  /* ---- Cité des Nuages ---- */
  sky: {
    init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.3 ? 'cloud' : q < 0.5 ? 'column' : q < 0.75 ? 'islet' : 'banner'), motes: makeMotes(12, r) }; },
    high(time, dt) {
      if (FX.reduced) return;
      // nuages d'altitude qui défilent, ombres douces
      for (let i = 0; i < 4; i++) {
        const x = ((time * (8 + i * 3) + i * W * 0.37) % (W + 240)) - 120, y = H * (0.15 + i * 0.22);
        ctx.fillStyle = 'rgba(255,255,255,0.4)'; for (const [dx, dy, rr] of [[-26, 4, 18], [0, -6, 24], [26, 3, 19], [8, 8, 18]]) { circle(ctx, x + dx, y + dy, rr); ctx.fill(); }
      }
      // oiseaux lointains
      for (let i = 0; i < 3; i++) { const x = ((time * 30 + i * 260) % (W + 80)) - 40, y = H * (0.2 + i * 0.25) + Math.sin(time * 1.5 + i) * 14, f = Math.sin(time * 9 + i) * 3;
        ctx.strokeStyle = 'rgba(60,80,120,0.7)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 7, y - f); ctx.quadraticCurveTo(x - 3, y - 4 + f, x, y); ctx.quadraticCurveTo(x + 3, y - 4 + f, x + 7, y - f); ctx.stroke(); }
      for (const m of SCENE.motes) {
        moveMote(m, 0.35 * m.s, Math.sin(time * 0.7 + m.ph) * 0.03, dt);
        ctx.fillStyle = 'rgba(255,255,255,0.7)'; circle(ctx, m.x * TILE, m.y * TILE, 2 + m.s); ctx.fill();
      }
    },
  },

  /* ---- Cimetière ---- */
  crypt: {
    init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.28 ? 'tomb' : q < 0.44 ? 'cross' : q < 0.6 ? 'deadtree' : q < 0.78 ? 'lantern' : q < 0.9 ? 'skulls' : 'grave'), motes: makeMotes(10, r) }; },
    high(time, dt) {
      if (FX.reduced) return;
      for (const m of SCENE.motes) {            // âmes qui flottent
        moveMote(m, Math.sin(time * 0.6 + m.ph) * 0.04, -0.12 * m.s, dt);
        ctx.fillStyle = 'rgba(160,255,200,' + (0.25 + 0.2 * Math.sin(time * 2 + m.ph)) + ')'; circle(ctx, m.x * TILE, m.y * TILE, 2 + m.s * 1.5); ctx.fill();
      }
      for (let i = 0; i < 3; i++) {             // bancs de brume qui dérivent
        const x = ((time * (6 + i * 4) + i * W * 0.5) % (W + 400)) - 200, y = H * (0.3 + i * 0.28);
        const g = ctx.createRadialGradient(x, y, 10, x, y, 200); g.addColorStop(0, 'rgba(190,180,240,0.2)'); g.addColorStop(1, 'rgba(190,180,240,0)'); ctx.fillStyle = g; ctx.fillRect(x - 200, y - 120, 400, 240);
      }
      for (let i = 0; i < 3; i++) {             // chauves-souris
        const t = time * (0.18 + i * 0.05) + i * 2.3, x = ((t * W * 0.5) % (W + 100)) - 50, y = H * (0.2 + 0.2 * i) + Math.sin(t * 9) * 26, fl = Math.sin(time * 14 + i) * 4;
        ctx.fillStyle = 'rgba(12,8,24,0.85)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 7, y - 7 - fl, x - 14, y - 1); ctx.quadraticCurveTo(x - 8, y + 1, x - 5, y + 3); ctx.quadraticCurveTo(x, y + 1, x + 5, y + 3); ctx.quadraticCurveTo(x + 8, y + 1, x + 14, y - 1); ctx.quadraticCurveTo(x + 7, y - 7 - fl, x, y); ctx.fill();
      }
      const cyc = time % 11;                    // éclair lointain
      if (cyc > 10.6) { ctx.fillStyle = 'rgba(210,220,255,' + (0.22 * (1 - Math.abs(cyc - 10.8) / 0.2 > 0 ? 1 - Math.abs(cyc - 10.8) / 0.2 : 0)) + ')'; ctx.fillRect(0, 0, W, H); }
    },
  },

  /* ---- Cavernes de Cristal ---- */
  crystal: {
    init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.5 ? 'cluster' : q < 0.8 ? 'geode' : 'stalag'), motes: makeMotes(14, r) }; },
    high(time, dt) {
      if (FX.reduced) return;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {             // faisceaux de lumière tombant du plafond
        const x = W * (0.12 + i * 0.26) + Math.sin(time * 0.3 + i) * 20, g = ctx.createLinearGradient(x, 0, x + 40, H);
        g.addColorStop(0, 'rgba(160,230,255,' + (0.14 + 0.04 * Math.sin(time + i)) + ')'); g.addColorStop(1, 'rgba(160,230,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 16, 0); ctx.lineTo(x + 16, 0); ctx.lineTo(x + 90, H); ctx.lineTo(x - 30, H); ctx.closePath(); ctx.fill();
      }
      for (let d = ((time * 1.4) % 1.6); d < PATH_LEN; d += 1.6) {   // éclats de lumière qui courent le long du chemin
        const q = pathSide(d, 0); ctx.fillStyle = 'rgba(190,240,255,0.55)'; circle(ctx, q.x, q.y, 3.2); ctx.fill();
      }
      for (const m of SCENE.motes) {
        moveMote(m, Math.sin(time * 0.5 + m.ph) * 0.03, -0.05 * m.s, dt);
        ctx.fillStyle = 'rgba(190,235,255,' + (0.3 + 0.3 * Math.sin(time * 3 + m.ph)) + ')'; circle(ctx, m.x * TILE, m.y * TILE, 1.4 + m.s); ctx.fill();
      }
      ctx.restore();
      for (let i = 0; i < 3; i++) {             // gouttes qui tombent des stalactites et ondulent
        const t = (time * 0.7 + i * 0.37) % 1, x = W * (0.2 + i * 0.3), y0 = H * (0.2 + i * 0.2), y = y0 + t * t * 90;
        ctx.fillStyle = 'rgba(200,240,255,0.8)'; if (t < 0.9) { ctx.beginPath(); ctx.ellipse(x, y, 1.6, 2.6, 0, 0, 6.283); ctx.fill(); }
        else { ctx.strokeStyle = 'rgba(200,240,255,' + (1 - (t - 0.9) * 10) + ')'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, y0 + 90, (t - 0.9) * 90, (t - 0.9) * 36, 0, 0, 6.283); ctx.stroke(); }
      }
    },
  },
};

// Portail du Vide : tourbillon animé
function drawVoidPortal(time) {
  const s = PATH_PTS[0];
  upright(ctx, 0, s.y * TILE);
  const rx = TILE * 0.3, ry = TILE * 0.5;
  for (let i = 0; i < 4; i++) {
    const k = 1 - i * 0.22;
    ctx.beginPath(); ctx.ellipse(4, 0, rx * k, ry * k, 0, 0, 6.283);
    ctx.fillStyle = ['#7a3cff', '#b45cff', '#ff7be8', '#ffffff'][i]; ctx.globalAlpha = 0.85; ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (!FX.reduced) {
    ctx.strokeStyle = 'rgba(255,220,255,0.8)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a = time * 3 + i * 2.1; ctx.beginPath(); ctx.ellipse(4, 0, rx * 0.8, ry * 0.8, 0, a, a + 1.4); ctx.stroke(); }
  }
  ctx.restore();
}
