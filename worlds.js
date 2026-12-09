'use strict';

/* =====================================================================
   DÉCORS DES MONDES (style cartoon : contours encre, ombres douces)
   Chaque monde est une « scène » avec les mêmes couches que la Prairie :
     init(r)          : prépare les obstacles et particules (graine du monde)
     ground(c, r)     : sol (mis en cache dans bgCanvas)
     path(c, pts, r)  : chemin (mis en cache)
     shadows(c)       : ombres des obstacles (mises en cache)
     light(c)         : éclairage d'ensemble (mis en cache)
     low(time)        : décor animé sous les tours et les ennemis
     high(time, dt)   : effets au-dessus de tout (neige, braises, lumière…)
   La Prairie (scenery.js) est branchée ici aussi.
   ===================================================================== */
let SCENE = null;     // état animé du monde courant

const sceneFree = (x, y) => prairieFree(x, y);
function scenePropsFrom(r, pick) {
  const out = [];
  for (const key of BLOCKS_ALL) {   // tous les obstacles d'origine (même suite aléatoire), seuls ceux qui restent sont gardés
    const [bx, by] = key.split(',').map(Number);
    const o = { x: bx + 0.5, y: by + 0.5, ph: r() * 6, kind: pick(r()), sz: 0.9 + r() * 0.2, seed: r() };
    if (BLOCKS.has(key)) out.push(o);
  }
  return out;
}
let EXTRA_PATH = null;   // branche de la 2e entrée, tracée avec le chemin principal
function pathStroke(c, pts, w, col, dx, dy) {
  c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'butt';
  c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + (dx || 0), y + (dy || 0)));
  if (EXTRA_PATH) EXTRA_PATH.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + (dx || 0), y + (dy || 0)));
  c.stroke();
}
// Point le long du chemin, décalé sur le côté (off en cases, + = à droite du sens de marche)
function pathSide(d, off) { const p = pathPos(d); return { x: (p.x - p.dy * off) * TILE, y: (p.y + p.dx * off) * TILE, dx: p.dx, dy: p.dy }; }
// Semis d'éléments sur les cases libres
function scatter(c, r, n, draw) {
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * H;
    if (!sceneFree(x, y)) continue;
    upright(c, x, y); draw(c, r()); c.restore();
  }
}
// Même couleur, opacité 0 : un dégradé vers « rgba(0,0,0,0) » passerait par du gris
const transp = (col) => col.replace(/rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)/, 'rgba($1,$2,$3,0)');
function softBlobs(c, r, n, light, dark) {
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * H, rr = 50 + r() * 90, l = r() < 0.5;
    const g = c.createRadialGradient(x, y, 0, x, y, rr), col = l ? light : dark;
    g.addColorStop(0, col); g.addColorStop(1, transp(col));
    c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
}
function buildHints(c, col) {   // cases constructibles : léger pavé
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (isPath(x, y) || isBlocked(x, y)) continue;
    c.fillStyle = col; roundRect(c, x * TILE + 4, y * TILE + 4, TILE - 8, TILE - 8, 12); c.fill();
  }
}
function vignette(c, col, inner) {
  const vg = c.createRadialGradient(W / 2, H / 2, H * (inner || 0.5), W / 2, H / 2, W * 0.78);
  vg.addColorStop(0, transp(col)); vg.addColorStop(1, col);
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
}
function propShadows(c, a) {
  for (const p of SCENE.props) { upright(c, p.x * TILE, p.y * TILE); softShadow(c, 7, 17, 26 * p.sz, 9.5 * p.sz, a); c.restore(); }
}
function drawSceneProps(fn, time) {
  for (const p of SCENE.props) { upright(ctx, p.x * TILE, p.y * TILE); ctx.save(); ctx.scale(p.sz, p.sz); fn(ctx, p, time); ctx.restore(); ctx.restore(); }
}
// Particules qui bouclent sur la carte
function makeMotes(n, r) { const a = []; for (let i = 0; i < n; i++) a.push({ x: r() * COLS, y: r() * ROWS, s: 0.5 + r(), ph: r() * 6 }); return a; }
function moveMote(m, vx, vy, dt) {
  m.x += vx * dt; m.y += vy * dt;
  if (m.x > COLS + 0.5) m.x = -0.5; if (m.x < -0.5) m.x = COLS + 0.5;
  if (m.y > ROWS + 0.5) m.y = -0.5; if (m.y < -0.5) m.y = ROWS + 0.5;
}

/* =====================================================================
   DÉSERT : dunes dorées, ancienne route de terre cuite, cactus fleuris
   ===================================================================== */
const DESERT = {
  init(r) {
    SCENE = { props: scenePropsFrom(r, (q) => q < 0.5 ? 'cactus' : q < 0.8 ? 'mesa' : 'pillar'), motes: makeMotes(26, r), weed: { x: -1, y: 1 + r() * (ROWS - 2), t: r() * 10 }, bird: { ph: r() * 6 } };
  },
  ground(c, r) {
    const g = c.createLinearGradient(0, 0, W * 0.5, H);
    g.addColorStop(0, '#f6d891'); g.addColorStop(1, '#e0a95e');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    softBlobs(c, r, 26, 'rgba(255,240,190,0.28)', 'rgba(190,110,40,0.16)');
    // ondulations des dunes
    c.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const x = r() * W, y = r() * H, len = 30 + r() * 60;
      c.strokeStyle = r() < 0.5 ? 'rgba(190,120,50,0.28)' : 'rgba(255,246,210,0.45)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + len * 0.3, y - 5, x + len * 0.6, y + 5, x + len, y); c.stroke();
    }
    buildHints(c, 'rgba(255,255,255,0.08)');
    scatter(c, r, 200, (c, q) => {
      if (q < 0.45) { c.beginPath(); c.ellipse(0, 0, 3 + q * 4, 2 + q * 2, 0, 0, 6.283); inked(c, q < 0.2 ? '#d29a5c' : '#c78a4c', 1.1); }
      else if (q < 0.75) {           // herbe sèche
        c.strokeStyle = '#a99245'; c.lineWidth = 1.6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-3, 0); c.lineTo(-5, -6); c.moveTo(0, 0); c.lineTo(0, -8); c.moveTo(3, 0); c.lineTo(5, -6); c.stroke();
      } else if (q < 0.85) {         // petite fleur du désert
        c.fillStyle = '#ff7aa8'; c.strokeStyle = INK; c.lineWidth = 1;
        for (let j = 0; j < 5; j++) { const a = j * 1.257; c.beginPath(); c.ellipse(Math.cos(a) * 2.6, Math.sin(a) * 2.6, 2, 1.4, a, 0, 6.283); c.fill(); c.stroke(); }
        c.fillStyle = '#ffd24a'; circle(c, 0, 0, 1.5); c.fill();
      } else {                       // coquillage / os blanchi
        c.beginPath(); c.ellipse(0, 0, 5, 2, 0.4, 0, 6.283); inked(c, '#fbf1dc', 1.1);
      }
    });
  },
  path(c, pts, r) {
    pathStroke(c, pts, TILE * 1.0, 'rgba(140,70,20,0.3)', 3, 5);
    pathStroke(c, pts, TILE * 0.96, INK);
    pathStroke(c, pts, TILE * 0.88, '#9c5a2c');
    pathStroke(c, pts, TILE * 0.8, '#d98d52');
    // dalles anciennes, en quinconce
    let row = 0;
    for (let d = 0.12; d < PATH_LEN; d += 0.36, row++) {
      for (const off of row % 2 ? [-0.2, 0.2] : [-0.3, 0, 0.3]) {
        if (Math.abs(off) > 0.31) continue;
        const p = pathSide(d, off), w = (row % 2 ? 0.36 : 0.26) * TILE, h = 0.3 * TILE;
        c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(p.dy, p.dx));
        roundRect(c, -h / 2, -w / 2, h, w, 4);
        const t = r(); inked(c, t < 0.3 ? '#e9a56a' : t < 0.7 ? '#efb27a' : '#e09a5c', 1.1);
        if (r() < 0.25) { c.strokeStyle = 'rgba(120,60,20,0.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-h * 0.3, -w * 0.2); c.lineTo(h * 0.1, w * 0.1); c.stroke(); }
        c.restore();
      }
    }
    for (let i = 0; i < 70; i++) {                     // sable qui recouvre les bords
      const d = r() * PATH_LEN, side = r() < 0.5 ? -1 : 1, p = pathSide(d, side * (0.38 + r() * 0.1));
      c.fillStyle = 'rgba(246,216,145,0.85)'; c.beginPath(); c.ellipse(p.x, p.y, 6 + r() * 8, 3 + r() * 3, r() * 3, 0, 6.283); c.fill();
    }
  },
  shadows(c) { propShadows(c, 0.3); },
  light(c) {
    const g = c.createRadialGradient(W, 0, 10, W, 0, W * 0.9);
    g.addColorStop(0, 'rgba(255,236,170,0.35)'); g.addColorStop(1, 'rgba(255,236,170,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    vignette(c, 'rgba(120,50,10,0.3)');
  },
  low(time) {
    drawSceneProps((c, p) => {
      const sw = FX.reduced ? 0 : Math.sin(time * 1.2 + p.ph) * 0.04;
      if (p.kind === 'cactus') {
        c.rotate(sw);
        const arm = (sx, y0, h) => { c.beginPath(); c.moveTo(sx * 5, y0); c.lineTo(sx * 13, y0); c.quadraticCurveTo(sx * 17, y0, sx * 17, y0 - 4); c.lineTo(sx * 17, y0 - h); c.arc(sx * 13.5, y0 - h, 3.5, 0, Math.PI, true); c.lineTo(sx * 10, y0 - 6); c.lineTo(sx * 5, y0 - 6); c.closePath(); inked(c, '#4fae4a', 2); };
        arm(-1, 2, 14); if (p.seed > 0.3) arm(1, -6, 12);
        roundRect(c, -7, -24, 14, 44, 7); inked(c, volume(c, 0, -6, 18, '#58b852', 0.35, -0.25), 2.2);
        c.strokeStyle = 'rgba(30,90,40,0.45)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-2.5, -19); c.lineTo(-2.5, 16); c.moveTo(2.5, -19); c.lineTo(2.5, 16); c.stroke();
        c.fillStyle = '#fff6d8'; for (const [ax, ay] of [[-5, -12], [5, -4], [-4, 6], [4, 12]]) { c.fillRect(ax - 0.6, ay - 0.6, 1.2, 1.2); }
        if (p.seed > 0.45) {         // fleur au sommet
          c.fillStyle = '#ff6a9a'; c.strokeStyle = INK; c.lineWidth = 1.1;
          for (let j = 0; j < 5; j++) { const a = j * 1.257 + time * 0.3; c.beginPath(); c.ellipse(Math.cos(a) * 3.4, -26 + Math.sin(a) * 3.4, 2.8, 1.8, a, 0, 6.283); c.fill(); c.stroke(); }
          c.fillStyle = '#ffd24a'; circle(c, 0, -26, 2); c.fill(); c.stroke();
        }
      } else if (p.kind === 'mesa') {
        c.beginPath(); c.moveTo(-24, 16); c.lineTo(-19, -8); c.lineTo(-10, -16); c.lineTo(12, -16); c.lineTo(20, -6); c.lineTo(24, 16); c.closePath();
        inked(c, volume(c, 0, 0, 26, '#d77a42', 0.35, -0.3), 2.4);
        c.strokeStyle = 'rgba(120,40,20,0.45)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(-21, 0); c.lineTo(22, 0); c.moveTo(-23, 9); c.lineTo(23, 9); c.stroke();
        c.beginPath(); c.moveTo(-10, -16); c.lineTo(12, -16); c.lineTo(9, -12); c.lineTo(-8, -12); c.closePath(); c.fillStyle = 'rgba(255,220,170,0.6)'; c.fill();
      } else {                        // colonne en ruine
        roundRect(c, -11, 10, 22, 8, 2); inked(c, '#e8c891', 1.8);
        c.beginPath(); c.moveTo(-8, 10); c.lineTo(-8, -14); c.lineTo(-2, -18); c.lineTo(3, -12); c.lineTo(8, -16); c.lineTo(8, 10); c.closePath();
        inked(c, volume(c, 0, -2, 16, '#f0d6a0', 0.3, -0.3), 2);
        c.strokeStyle = 'rgba(150,100,50,0.45)'; c.lineWidth = 1.3; for (const xx of [-4, 0, 4]) { c.beginPath(); c.moveTo(xx, 8); c.lineTo(xx, -12); c.stroke(); }
        c.beginPath(); c.ellipse(16, 14, 7, 4, 0.3, 0, 6.283); inked(c, '#e8c891', 1.6);   // morceau tombé
      }
    }, time);
    if (FX.reduced) return;
    // virevoltant qui traverse la carte de temps en temps
    const wd = SCENE.weed, cyc = (time * 0.12 + wd.t) % 1, wx = -1 + cyc * (COLS + 2);
    const wy = wd.y + Math.abs(Math.sin(time * 4)) * -0.25;
    upright(ctx, wx * TILE, wy * TILE);
    softShadow(ctx, 0, 12 - wy * 0, 11, 4, 0.25);
    ctx.rotate(time * 5); ctx.strokeStyle = '#a07a3a'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(0, 0, 9 - (i % 3) * 2, i * 0.9, i * 0.9 + 3.6); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2; circle(ctx, 0, 0, 10); ctx.stroke();
    ctx.restore();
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
};

/* =====================================================================
   GLACIER : neige poudreuse, lacs gelés, sapins, aurore boréale
   ===================================================================== */
const GLACIER = {
  init(r) {
    SCENE = { props: scenePropsFrom(r, (q) => q < 0.55 ? 'pine' : q < 0.85 ? 'crystal' : 'snowman'), motes: makeMotes(60, r), glints: [] };
    for (let i = 0; i < 14; i++) { const x = r() * W, y = r() * H; if (sceneFree(x, y)) SCENE.glints.push({ x, y, ph: r() * 6 }); }
  },
  ground(c, r) {
    const g = c.createLinearGradient(0, 0, W * 0.4, H);
    g.addColorStop(0, '#f7fcff'); g.addColorStop(1, '#cfe3f4');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    softBlobs(c, r, 30, 'rgba(255,255,255,0.55)', 'rgba(120,175,230,0.12)');
    // lacs gelés
    for (let i = 0; i < 6; i++) {
      const x = r() * W, y = r() * H;
      if (!sceneFree(x, y)) continue;
      const rx = 20 + r() * 18, ry = rx * 0.55;
      c.save(); c.translate(x, y);
      c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 6.283); inked(c, (() => { const lg = c.createLinearGradient(-rx, -ry, rx, ry); lg.addColorStop(0, '#d4f0ff'); lg.addColorStop(1, '#8cc7ef'); return lg; })(), 1.6);
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-rx * 0.5, -ry * 0.2); c.lineTo(-rx * 0.15, -ry * 0.5); c.moveTo(-rx * 0.2, ry * 0.1); c.lineTo(rx * 0.05, -ry * 0.15); c.stroke();
      c.restore();
    }
    buildHints(c, 'rgba(120,170,220,0.09)');
    scatter(c, r, 170, (c, q) => {
      if (q < 0.5) {                 // congère
        c.beginPath(); c.ellipse(0, 0, 7 + q * 6, 3.5, 0, Math.PI, 0); c.closePath(); c.fillStyle = '#ffffff'; c.fill();
        c.strokeStyle = 'rgba(120,170,220,0.6)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, 0, 7 + q * 6, 3.5, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      } else if (q < 0.75) {         // caillou enneigé
        c.beginPath(); c.ellipse(0, 0, 5, 3.4, 0, 0, 6.283); inked(c, '#9fb3c8', 1.1);
        c.beginPath(); c.ellipse(0, -1.5, 4.2, 1.8, 0, Math.PI, 0); c.fillStyle = '#fff'; c.fill();
      } else if (q < 0.88) {         // brindille
        c.strokeStyle = '#6a5a5a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-5, 1); c.lineTo(5, -2); c.moveTo(1, -1); c.lineTo(3, -5); c.stroke();
      } else {                       // traces de lapin
        c.fillStyle = 'rgba(110,150,200,0.45)'; for (const [tx, ty] of [[-4, 0], [-1, -1], [3, 2], [6, 1]]) { c.beginPath(); c.ellipse(tx, ty, 1.4, 2, 0, 0, 6.283); c.fill(); }
      }
    });
  },
  path(c, pts, r) {
    pathStroke(c, pts, TILE * 1.0, 'rgba(60,110,170,0.25)', 3, 5);
    pathStroke(c, pts, TILE * 0.96, INK);
    pathStroke(c, pts, TILE * 0.88, '#7da6cf');
    pathStroke(c, pts, TILE * 0.8, '#bcd7ee');
    pathStroke(c, pts, TILE * 0.56, '#d6e8f6');
    c.setLineDash([16, 10]);
    for (const off of [-0.16, 0.16]) {                // ornières de traîneau
      c.strokeStyle = 'rgba(110,150,200,0.45)'; c.lineWidth = 2;
      c.beginPath(); for (let d = 0; d <= PATH_LEN; d += 0.25) { const p = pathSide(d, off); c[d ? 'lineTo' : 'moveTo'](p.x, p.y); } c.stroke();
    }
    c.setLineDash([]);
    for (let d = 0.3; d < PATH_LEN; d += 0.45) {      // empreintes de pas
      const p = pathSide(d, (Math.floor(d / 0.45) % 2 ? -0.06 : 0.06)), a = Math.atan2(p.dy, p.dx);
      c.fillStyle = 'rgba(100,140,190,0.35)'; c.beginPath(); c.ellipse(p.x, p.y, 3.2, 1.8, a, 0, 6.283); c.fill();
    }
    for (let i = 0; i < 90; i++) {                    // bourrelets de neige sur les bords
      const d = r() * PATH_LEN, side = r() < 0.5 ? -1 : 1, p = pathSide(d, side * (0.44 + r() * 0.05));
      c.beginPath(); c.ellipse(p.x, p.y, 5 + r() * 6, 3 + r() * 2, 0, 0, 6.283); c.fillStyle = '#ffffff'; c.fill();
    }
  },
  shadows(c) { propShadows(c, 0.22); },
  light(c) {
    const g = c.createLinearGradient(0, 0, 0, H * 0.5);
    g.addColorStop(0, 'rgba(160,255,220,0.16)'); g.addColorStop(1, 'rgba(160,255,220,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    vignette(c, 'rgba(60,120,200,0.2)');
  },
  low(time) {
    drawSceneProps((c, p) => {
      const sw = FX.reduced ? 0 : Math.sin(time * 1.1 + p.ph);
      if (p.kind === 'pine') {
        roundRect(c, -4, 6, 8, 12, 3); inked(c, '#7a5232', 1.8);
        for (let i = 0; i < 3; i++) {
          const y = 8 - i * 11, w = 22 - i * 5, s = sw * (1 + i) * 0.8;
          c.beginPath(); c.moveTo(-w, y); c.lineTo(s, y - 18); c.lineTo(w, y); c.quadraticCurveTo(0, y + 4, -w, y); inked(c, volume(c, 0, y - 6, w, '#2f8a63', 0.3, -0.3), 2);
          c.beginPath(); c.moveTo(-w * 0.62, y - 6); c.lineTo(s, y - 18); c.lineTo(w * 0.62, y - 6); c.quadraticCurveTo(w * 0.3, y - 3, 0, y - 6); c.quadraticCurveTo(-w * 0.3, y - 3, -w * 0.62, y - 6); c.fillStyle = '#ffffff'; c.fill();
        }
      } else if (p.kind === 'crystal') {
        for (const [ox, h, w, tilt] of [[-11, 24, 7, -0.25], [12, 20, 6, 0.3], [1, 36, 9, 0.05]]) {
          c.save(); c.translate(ox, 14); c.rotate(tilt);
          c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h * 0.7); c.lineTo(0, -h); c.lineTo(w, -h * 0.7); c.lineTo(w, 0); c.closePath();
          const lg = c.createLinearGradient(-w, 0, w, 0); lg.addColorStop(0, '#e6f8ff'); lg.addColorStop(0.5, '#9fd8fb'); lg.addColorStop(1, '#5aa6e0'); inked(c, lg, 1.8);
          c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.moveTo(-w * 0.6, -h * 0.65); c.lineTo(0, -h * 0.95); c.lineTo(-w * 0.1, -h * 0.4); c.closePath(); c.fill();
          c.restore();
        }
        const tw = Math.max(0, Math.sin(time * 2 + p.ph));
        if (tw > 0.85 && !FX.reduced) { c.fillStyle = '#fff'; star(c, 3, -20, 5 * (tw - 0.85) * 6); c.fill(); }
      } else {                        // bonhomme de neige
        circle(c, 0, 8, 13); inked(c, volume(c, 0, 8, 13, '#ffffff', 0.1, -0.12), 2);
        circle(c, 0, -10, 9.5); inked(c, volume(c, 0, -10, 9.5, '#ffffff', 0.1, -0.12), 2);
        c.fillStyle = INK; circle(c, -3.5, -12, 1.5); c.fill(); circle(c, 3.5, -12, 1.5); c.fill();
        c.beginPath(); c.moveTo(0, -9); c.lineTo(9, -7.5); c.lineTo(0, -7); c.closePath(); inked(c, '#ff8a2a', 1);
        c.strokeStyle = '#e8505b'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, -2); c.quadraticCurveTo(0, 1, 8, -2); c.stroke();
        c.beginPath(); c.moveTo(6, -1); c.lineTo(9 + sw * 2, 8); c.stroke();
        roundRect(c, -7, -26, 14, 8, 2); inked(c, '#3a3550', 1.6); roundRect(c, -10, -19, 20, 3, 1.5); inked(c, '#3a3550', 1.4);
        c.fillStyle = INK; for (const yy of [2, 8, 14]) { circle(c, 0, yy, 1.4); c.fill(); }
      }
    }, time);
    if (FX.reduced) return;
    for (const g of SCENE.glints) {                   // reflets sur la neige
      const a = Math.max(0, Math.sin(time * 1.7 + g.ph));
      if (a > 0.8) { ctx.fillStyle = 'rgba(255,255,255,' + (a - 0.8) * 5 + ')'; star(ctx, g.x, g.y, 4); ctx.fill(); }
    }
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
};

/* =====================================================================
   VOLCAN : basalte fissuré, coulées qui pulsent, cheminées fumantes
   ===================================================================== */
const VOLCAN = {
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
  ground(c, r) {
    const g = c.createLinearGradient(0, 0, W * 0.4, H);
    g.addColorStop(0, '#5a4448'); g.addColorStop(1, '#32252a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    softBlobs(c, r, 26, 'rgba(255,120,60,0.1)', 'rgba(10,0,5,0.25)');
    // dalles de basalte
    c.strokeStyle = 'rgba(15,5,10,0.35)'; c.lineWidth = 1.6;
    for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H; polygon(c, x, y, 14 + r() * 14, 6, r()); c.stroke(); }
    // lit sombre des fissures (la lueur est animée dans low)
    for (const k of SCENE.cracks) { c.strokeStyle = '#1a0d0f'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); k.pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); }
    buildHints(c, 'rgba(255,255,255,0.05)');
    scatter(c, r, 150, (c, q) => {
      if (q < 0.55) { c.beginPath(); c.ellipse(0, 0, 3 + q * 5, 2 + q * 3, q * 3, 0, 6.283); inked(c, q < 0.3 ? '#4a3a40' : '#5e4c52', 1.1); }
      else if (q < 0.8) { c.fillStyle = 'rgba(255,140,60,0.5)'; circle(c, 0, 0, 1.6); c.fill(); }
      else { c.strokeStyle = 'rgba(20,10,12,0.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-1, -2); c.lineTo(3, 2); c.lineTo(7, 0); c.stroke(); }
    });
  },
  path(c, pts, r) {
    pathStroke(c, pts, TILE * 1.14, 'rgba(255,90,20,0.3)');
    pathStroke(c, pts, TILE * 1.04, 'rgba(255,140,40,0.55)');
    pathStroke(c, pts, TILE * 0.96, INK);
    pathStroke(c, pts, TILE * 0.88, '#2a1d21');
    pathStroke(c, pts, TILE * 0.8, '#6b585e');
    for (let i = 0; i < 150; i++) {                   // pavés
      const d = r() * PATH_LEN, p = pathSide(d, (r() - 0.5) * 0.64);
      c.beginPath(); c.ellipse(p.x, p.y, 4 + r() * 4, 3 + r() * 2.5, r() * 3, 0, 6.283); inked(c, r() < 0.5 ? '#7a666c' : '#8a757b', 1.1);
    }
  },
  shadows(c) { propShadows(c, 0.4); },
  light(c) {
    const g = c.createLinearGradient(0, H, 0, H * 0.4);
    g.addColorStop(0, 'rgba(255,80,20,0.18)'); g.addColorStop(1, 'rgba(255,80,20,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    vignette(c, 'rgba(10,0,0,0.45)');
  },
  low(time) {
    const red = FX.reduced;
    for (const k of SCENE.cracks) {                   // fissures de lave qui pulsent
      const a = red ? 0.8 : 0.55 + Math.sin(time * 1.6 + k.ph) * 0.35;
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath(); k.pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
      if (!red) { ctx.strokeStyle = 'rgba(255,90,20,' + a * 0.35 + ')'; ctx.lineWidth = 7; ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,' + Math.round(150 + a * 80) + ',60,' + a + ')'; ctx.lineWidth = 2.2; ctx.stroke();
    }
    drawSceneProps((c, p) => {
      if (p.kind === 'vent') {
        c.beginPath(); c.moveTo(-24, 16); c.lineTo(-9, -12); c.lineTo(9, -12); c.lineTo(24, 16); c.closePath();
        inked(c, volume(c, 0, 0, 26, '#6a565c', 0.3, -0.35), 2.4);
        c.beginPath(); c.ellipse(0, -12, 9, 3.5, 0, 0, 6.283); inked(c, '#ff7a2a', 1.8);
        c.fillStyle = 'rgba(255,230,120,0.8)'; c.beginPath(); c.ellipse(-2, -12.5, 4, 1.4, 0, 0, 6.283); c.fill();
        c.strokeStyle = '#ff6a1a'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-4, -10); c.quadraticCurveTo(-9, 0, -7, 12); c.stroke();
        if (!red) for (let i = 0; i < 3; i++) {     // fumée
          const t = (time * 0.35 + i / 3 + p.ph) % 1;
          c.fillStyle = 'rgba(70,60,66,' + (0.5 * (1 - t)) + ')'; circle(c, Math.sin(t * 5 + p.ph) * 6, -18 - t * 40, 5 + t * 9); c.fill();
        }
      } else if (p.kind === 'boulder') {
        c.beginPath(); c.moveTo(-22, 16); c.quadraticCurveTo(-25, -6, -8, -15); c.quadraticCurveTo(10, -22, 21, -5); c.quadraticCurveTo(26, 8, 22, 16); c.closePath();
        inked(c, volume(c, 0, 0, 24, '#5a464c', 0.3, -0.35), 2.4);
        const a = red ? 0.9 : 0.6 + Math.sin(time * 2 + p.ph) * 0.35;
        c.strokeStyle = 'rgba(255,' + Math.round(120 + a * 90) + ',40,' + a + ')'; c.lineWidth = 2.4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-8, -12); c.lineTo(-3, -2); c.lineTo(-9, 8); c.moveTo(8, -9); c.lineTo(11, 3); c.lineTo(6, 12); c.stroke();
      } else {                        // pics d'obsidienne
        for (const [ox, h, w] of [[-11, 22, 7], [11, 18, 6], [0, 34, 9]]) {
          c.beginPath(); c.moveTo(ox - w, 16); c.lineTo(ox - w * 0.3, 16 - h); c.lineTo(ox + w, 16); c.closePath();
          const lg = c.createLinearGradient(ox - w, 0, ox + w, 0); lg.addColorStop(0, '#4a3a66'); lg.addColorStop(0.5, '#1e1628'); lg.addColorStop(1, '#0c0812'); inked(c, lg, 1.8);
          c.strokeStyle = 'rgba(200,170,255,0.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(ox - w * 0.55, 12); c.lineTo(ox - w * 0.3, 18 - h); c.stroke();
        }
      }
    }, time);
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
};

/* =====================================================================
   LE VIDE : nébuleuses, pont de cristal à runes, îlots flottants
   ===================================================================== */
const VIDE = {
  init(r) {
    SCENE = { props: scenePropsFrom(r, (q) => q < 0.45 ? 'crystal' : q < 0.75 ? 'obelisk' : 'islet'), motes: makeMotes(40, r), stars: [], shoot: { t: r() * 10 } };
    for (let i = 0; i < 60; i++) SCENE.stars.push({ x: r() * W, y: r() * H, ph: r() * 6, s: 0.6 + r() * 1.4 });
  },
  ground(c, r) {
    const g = c.createLinearGradient(0, 0, W * 0.5, H);
    g.addColorStop(0, '#2e1d63'); g.addColorStop(1, '#130b33');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) {                     // nébuleuses
      const x = r() * W, y = r() * H, rr = 90 + r() * 140;
      const col = ['255,100,200', '100,160,255', '170,110,255'][i % 3];
      const ng = c.createRadialGradient(x, y, 0, x, y, rr);
      ng.addColorStop(0, 'rgba(' + col + ',0.22)'); ng.addColorStop(1, 'rgba(' + col + ',0)');
      c.fillStyle = ng; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    for (let i = 0; i < 260; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.2 + r() * 0.6) + ')'; circle(c, r() * W, r() * H, 0.5 + r() * 1.1); c.fill(); }
    // îlots de pierre flottante sous les cases constructibles
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (isPath(x, y) || isBlocked(x, y)) continue;
      c.fillStyle = 'rgba(120,90,200,0.14)'; roundRect(c, x * TILE + 4, y * TILE + 4, TILE - 8, TILE - 8, 12); c.fill();
      c.strokeStyle = 'rgba(190,160,255,0.16)'; c.lineWidth = 1.2; c.stroke();
    }
  },
  path(c, pts, r) {
    pathStroke(c, pts, TILE * 1.2, 'rgba(150,100,255,0.22)');
    pathStroke(c, pts, TILE * 1.06, 'rgba(190,150,255,0.35)');
    pathStroke(c, pts, TILE * 0.96, INK);
    pathStroke(c, pts, TILE * 0.88, '#5a3fb0');
    pathStroke(c, pts, TILE * 0.8, '#8a70e0');
    pathStroke(c, pts, TILE * 0.5, '#a58cf0');
    for (let d = 0.25; d < PATH_LEN; d += 0.5) {      // joints du pont
      const a = pathSide(d, -0.4), b = pathSide(d, 0.4);
      c.strokeStyle = 'rgba(60,30,140,0.5)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    }
    for (let d = 0.5; d < PATH_LEN; d += 1) {         // runes gravées
      const p = pathSide(d, 0); c.save(); c.translate(p.x, p.y); c.rotate(Math.floor(r() * 4) * Math.PI / 2);
      c.strokeStyle = 'rgba(240,220,255,0.55)'; c.fillStyle = 'rgba(240,220,255,0.55)'; c.lineWidth = 1.6; c.lineCap = 'round';
      const k = Math.floor(r() * 3);
      if (k === 0) { circle(c, 0, 0, 4.5); c.stroke(); c.beginPath(); c.moveTo(0, -7); c.lineTo(0, 7); c.stroke(); }
      else if (k === 1) { c.beginPath(); c.moveTo(0, -6); c.lineTo(5, 0); c.lineTo(0, 6); c.lineTo(-5, 0); c.closePath(); c.stroke(); circle(c, 0, 0, 1.4); c.fill(); }
      else { c.beginPath(); c.moveTo(-5, -4); c.lineTo(5, -4); c.moveTo(0, -4); c.lineTo(0, 5); c.moveTo(-4, 5); c.lineTo(4, 5); c.stroke(); }
      c.restore();
    }
  },
  shadows(c) { for (const p of SCENE.props) { upright(c, p.x * TILE, p.y * TILE); softShadow(c, 4, 18, 22 * p.sz, 8 * p.sz, 0.35); c.restore(); } },
  light(c) { vignette(c, 'rgba(5,0,20,0.5)', 0.45); },
  low(time) {
    const red = FX.reduced;
    drawSceneProps((c, p) => {
      const bob = red ? 0 : Math.sin(time * 1.6 + p.ph) * 4;
      if (p.kind === 'crystal') {
        c.translate(0, bob - 4);
        if (!red) { const gg = c.createRadialGradient(0, -6, 2, 0, -6, 30); gg.addColorStop(0, 'rgba(220,150,255,0.35)'); gg.addColorStop(1, 'rgba(220,150,255,0)'); c.fillStyle = gg; circle(c, 0, -6, 30); c.fill(); }
        for (const [ox, h, w, col] of [[-10, 22, 7, '#b58cff'], [10, 18, 6, '#8a6cff'], [0, 32, 9, '#e0b0ff']]) {
          c.beginPath(); c.moveTo(ox, 12); c.lineTo(ox - w, 0); c.lineTo(ox, -h); c.lineTo(ox + w, 0); c.closePath();
          const lg = c.createLinearGradient(ox - w, -h, ox + w, 12); lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.4, col); lg.addColorStop(1, shade(col, -0.4)); inked(c, lg, 1.8);
          c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.moveTo(ox, -h); c.lineTo(ox - w * 0.6, -1); c.lineTo(ox - w * 0.1, -1); c.closePath(); c.fill();
        }
      } else if (p.kind === 'obelisk') {
        c.beginPath(); c.moveTo(-10, 16); c.lineTo(-7, -20); c.lineTo(0, -28); c.lineTo(7, -20); c.lineTo(10, 16); c.closePath();
        inked(c, volume(c, 0, -4, 22, '#4a3d78', 0.3, -0.35), 2.2);
        const a = red ? 0.9 : 0.55 + Math.sin(time * 2.4 + p.ph) * 0.4;
        c.strokeStyle = 'rgba(255,140,240,' + a + ')'; c.lineWidth = 2; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-3, -14); c.lineTo(0, -8); c.lineTo(3, -14); c.moveTo(0, -4); c.lineTo(0, 6); c.moveTo(-3, 2); c.lineTo(3, 2); c.stroke();
        if (!red) { c.fillStyle = 'rgba(255,140,240,' + a * 0.25 + ')'; circle(c, 0, -6, 14); c.fill(); }
      } else {                        // îlot flottant avec herbe violette
        c.translate(0, bob - 6);
        c.beginPath(); c.moveTo(-20, 0); c.quadraticCurveTo(-14, 12, -4, 22); c.lineTo(0, 26); c.lineTo(6, 18); c.quadraticCurveTo(16, 10, 20, 0); c.closePath();
        inked(c, volume(c, 0, 8, 20, '#5a4a7a', 0.25, -0.35), 2.2);
        c.beginPath(); c.ellipse(0, 0, 20, 6, 0, 0, 6.283); inked(c, '#b47cff', 2);
        c.strokeStyle = '#e0b8ff'; c.lineWidth = 1.6; c.lineCap = 'round';
        for (const xx of [-12, -5, 3, 11]) { c.beginPath(); c.moveTo(xx, -1); c.lineTo(xx + 1 + Math.sin(time * 2 + xx) * 1.5, -7); c.stroke(); }
      }
    }, time);
    if (red) return;
    for (const s of SCENE.stars) {                    // étoiles qui scintillent
      const a = Math.max(0, Math.sin(time * 1.3 + s.ph));
      if (a > 0.6) { ctx.fillStyle = 'rgba(255,255,255,' + (a - 0.6) * 2.5 + ')'; star(ctx, s.x, s.y, 1.5 + s.s * 1.6); ctx.fill(); }
    }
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
};

/* ---------- Prairie (scenery.js) branchée sur le même modèle ---------- */
const PRAIRIE_SCENE = {
  init(r) { prairieInit(r); SCENE = null; },
  ground(c, r) { prairieGround(c, r); },
  path(c, pts, r) { prairiePath(c, pts, r); },
  shadows(c) { prairieShadows(c); },
  light(c) { prairieLight(c); },
  low(time) { drawPrairieLow(time); },
  high(time, dt) { drawPrairieHigh(time, dt); },
  ambient: true,       // garde les feuilles qui volent (drawAmbient)
};

const SCENES = { grass: PRAIRIE_SCENE, sand: DESERT, ice: GLACIER, lava: VOLCAN, void: VIDE };

/* =====================================================================
   ENTRÉE ET CHÂTEAU (cartoon, aux couleurs du monde)
   ===================================================================== */
// Entrée des ennemis : grotte (ou portail pour le Vide), dessinée dans le fond
function drawEntrance(c, th, id, from) {
  const s = from || PATH_PTS[0];
  upright(c, 0, s.y * TILE);
  if (id === 'void') {
    c.beginPath(); c.ellipse(4, 0, TILE * 0.36, TILE * 0.56, 0, 0, 6.283); inked(c, '#2a1650', 3);
  } else if (id === 'sky') {                 // portail de nuages : arche dorée sur un tourbillon
    for (const [ox, oy, rr] of [[4, -TILE * 0.5, 14], [12, -TILE * 0.25, 12], [14, 0, 11], [12, TILE * 0.25, 12], [4, TILE * 0.5, 14]]) { circle(c, ox, oy, rr); c.fillStyle = '#fff'; c.fill(); }
    c.beginPath(); c.ellipse(0, 0, TILE * 0.3, TILE * 0.44, 0, -Math.PI / 2, Math.PI / 2); c.closePath(); inked(c, '#4a7ac0', 2);
    const sg = c.createRadialGradient(-4, 0, 2, -4, 0, TILE * 0.4); sg.addColorStop(0, '#fff'); sg.addColorStop(1, 'rgba(120,170,240,0)'); c.fillStyle = sg; c.fill();
    c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, TILE * 0.33, TILE * 0.47, 0, -Math.PI / 2, Math.PI / 2); c.stroke();
  } else if (id === 'crypt') {                // porte de mausolée : arche de pierre, crâne, torches vertes
    c.beginPath(); c.moveTo(0, -TILE * 0.56); c.lineTo(14, -TILE * 0.56); c.lineTo(18, TILE * 0.56); c.lineTo(0, TILE * 0.56); c.closePath(); inked(c, volume(c, 8, 0, 30, '#6e6a86', 0.3), 2.2);
    c.beginPath(); c.ellipse(-2, 0, TILE * 0.3, TILE * 0.42, 0, -Math.PI / 2, Math.PI / 2); c.closePath(); inked(c, '#07050f', 2);
    c.fillStyle = '#e8e2cc'; c.beginPath(); c.ellipse(10, -TILE * 0.46, 7, 6, 0, 0, 6.283); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#1a1428'; circle(c, 8, -TILE * 0.47, 1.6); c.fill(); circle(c, 12, -TILE * 0.47, 1.6); c.fill();
    for (const oy of [-TILE * 0.3, TILE * 0.3]) { c.fillStyle = 'rgba(120,255,170,0.9)'; c.beginPath(); c.ellipse(11, oy, 3, 5, 0, 0, 6.283); c.fill(); }
  } else if (id === 'crystal') {              // bouche de caverne bordée de cristaux
    c.beginPath(); c.ellipse(-2, 0, TILE * 0.3, TILE * 0.44, 0, -Math.PI / 2, Math.PI / 2); c.closePath(); inked(c, '#050a1c', 2);
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + i * Math.PI / 6, x = Math.cos(a) * TILE * 0.36 + 4, y = Math.sin(a) * TILE * 0.52, h = 14 + (i % 3) * 5; c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2 - Math.PI / 2); c.beginPath(); c.moveTo(-4, 4); c.lineTo(0, -h); c.lineTo(4, 4); c.closePath(); inked(c, volume(c, 0, -h / 2, 8, ['#6fd0ff', '#c070ff', '#5fe8b0'][i % 3], 0.5), 1.6); c.restore(); }
  } else {
    const rock = { ice: '#a9c3db', sand: '#c98a4e', lava: '#4a3a40', jungle: '#7d8a68', beach: '#c9a46a', circus: '#a03a5a', swamp: '#5a5a3a', savanna: '#b8854a', sky: '#e8e4f0', crypt: '#5a5670', crystal: '#4a6a9a' }[id] || '#8f97a6';
    for (const [ox, oy, rr] of [[2, -TILE * 0.5, 13], [10, -TILE * 0.28, 11], [12, 0, 10], [10, TILE * 0.28, 11], [2, TILE * 0.5, 13]]) {
      circle(c, ox, oy, rr); inked(c, volume(c, ox, oy, rr, rock, 0.3, -0.3), 2);
    }
    if (id === 'ice') for (const oy of [-TILE * 0.5, TILE * 0.5]) { c.beginPath(); c.ellipse(2, oy - 8, 10, 4, 0, Math.PI, 0); c.fillStyle = '#fff'; c.fill(); }
    c.beginPath(); c.ellipse(-2, 0, TILE * 0.3, TILE * 0.42, 0, -Math.PI / 2, Math.PI / 2); c.closePath(); inked(c, th.cave, 2);
    const cg = c.createRadialGradient(-6, 0, 2, -6, 0, TILE * 0.38);
    cg.addColorStop(0, '#000'); cg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = cg; c.beginPath(); c.ellipse(-2, 0, TILE * 0.28, TILE * 0.4, 0, -Math.PI / 2, Math.PI / 2); c.fill();
  }
  c.restore();
}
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

/* =====================================================================
   CHÂTEAUX (pièces communes) : un par monde, au bout du chemin. Ils tremblent quand un ennemi
   passe et se fissurent quand il reste peu de vies.
   ===================================================================== */
// Les dessins des châteaux (un par thème) sont dans chateaux.js

// Pièces communes des châteaux
function castleWall(c, x, y, w, h, col) {
  c.beginPath(); c.rect(x, y, w, h);
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, shade(col, 0.2)); g.addColorStop(0.65, col); g.addColorStop(1, shade(col, -0.22));
  inked(c, g, 2);
}
function castleTower(c, x, y, w, h, col) {
  castleWall(c, x - w / 2, y, w, h, col);
  c.beginPath(); c.rect(x - w / 2 - 2, y - 2, w + 4, 5); inked(c, shade(col, 0.1), 1.6);
}
function castleBricks(c, x, y, w, h) {
  c.strokeStyle = 'rgba(42,29,63,0.22)'; c.lineWidth = 1;
  for (let yy = y + 7, row = 0; yy < y + h; yy += 7, row++) {
    c.beginPath(); c.moveTo(x + 1, yy); c.lineTo(x + w - 1, yy); c.stroke();
    for (let xx = x + (row % 2 ? 5 : 10); xx < x + w; xx += 10) { c.beginPath(); c.moveTo(xx, yy - 7); c.lineTo(xx, yy); c.stroke(); }
  }
}
function castleCrenels(c, x, y, w, n, col) {
  const cw = (w - (n - 1) * 3) / n;
  for (let i = 0; i < n; i++) { c.beginPath(); c.rect(x + i * (cw + 3), y, cw, 7); inked(c, col, 1.6); }
}
function castleCone(c, x, y, w, h, col) {
  c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * 0.15, y - h * 0.5, x, y - h); c.quadraticCurveTo(x + w * 0.15, y - h * 0.5, x + w / 2, y); c.closePath();
  inked(c, volume(c, x - 2, y - h * 0.4, w * 0.5, col, 0.35, -0.3), 2);
  c.strokeStyle = 'rgba(42,29,63,0.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - w * 0.3, y - 3); c.lineTo(x + w * 0.3, y - 3); c.stroke();
}
function castleWindow(c, x, y, w, h, lit, arch, col) {
  c.beginPath(); c.moveTo(x - w / 2, y + h / 2); c.lineTo(x - w / 2, y - h / 2 + w / 2); c.arc(x, y - h / 2 + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, y + h / 2); c.closePath();
  inked(c, lit ? (col || '#ffd78a') : '#2b3040', 1.3);
  if (arch) { c.strokeStyle = '#ffcb3d'; c.lineWidth = 1; c.beginPath(); c.arc(x, y - h / 2 + w / 2, w / 2 + 1.6, Math.PI, 0); c.stroke(); }
}
function castleDoor(c, x, yb, w, h, col, arch) {
  c.beginPath(); c.moveTo(x - w / 2, yb); c.lineTo(x - w / 2, yb - h + w / 2);
  if (arch) c.quadraticCurveTo(x - w / 2, yb - h - 4, x, yb - h - 6), c.quadraticCurveTo(x + w / 2, yb - h - 4, x + w / 2, yb - h + w / 2);
  else c.arc(x, yb - h + w / 2, w / 2, Math.PI, 0);
  c.lineTo(x + w / 2, yb); c.closePath(); inked(c, col, 2);
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, yb - h + 2); c.lineTo(x, yb); c.moveTo(x - w / 2 + 1, yb - h * 0.35); c.lineTo(x + w / 2 - 1, yb - h * 0.35); c.stroke();
  c.fillStyle = '#ffcb3d'; circle(c, x + w * 0.22, yb - h * 0.5, 1.5); c.fill();
}
function castleFlag(c, x, y, pole, col, t, small) {
  const top = y - pole - (small ? 0 : 0);
  if (pole) { c.strokeStyle = INK; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, top); c.stroke(); }
  const w = Math.sin(t * 4 + x) * 2.5, L = small ? 13 : 20;
  c.beginPath(); c.moveTo(x + 1, top); c.quadraticCurveTo(x + L * 0.5, top + w, x + L, top + 6); c.quadraticCurveTo(x + L * 0.5, top + 11 - w, x + 1, top + 12); c.closePath(); inked(c, col, 1.6);
  c.fillStyle = 'rgba(255,255,255,0.8)'; star(c, x + L * 0.42, top + 6, small ? 2.2 : 3); c.fill();
}
// Fissures et fumée quand le château est abîmé (ratio = vies restantes / vies de départ)
function castleDamage(c, ratio, t) {
  if (ratio > 0.66) return;
  c.strokeStyle = INK; c.lineWidth = 1.6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-14, -20); c.lineTo(-9, -12); c.lineTo(-12, -5); c.lineTo(-7, 2);
  if (ratio <= 0.33) { c.moveTo(12, -18); c.lineTo(8, -9); c.lineTo(13, -2); c.moveTo(-25, -10); c.lineTo(-29, 0); }
  c.stroke();
  if (ratio <= 0.33 && !FX.reduced) for (let i = 0; i < 3; i++) {
    const p = (t * 0.5 + i * 0.33) % 1;
    c.fillStyle = 'rgba(70,60,80,' + (0.55 - p * 0.55) + ')'; circle(c, 10 + Math.sin(i * 2 + t) * 4, -30 - p * 34, 4 + p * 7); c.fill();
  }
}

function drawCastle(c, time) {
  const e = PATH_PTS[PATH_PTS.length - 1], id = WORLD.theme;
  const hitK = S && S.castleHitAt != null ? clamp(1 - (S.time - S.castleHitAt) / 0.45, 0, 1) : 0;
  const ratio = S && S.maxLives && !S.demo ? S.lives / S.maxLives : 1;
  upright(c, W - TILE * 0.5, e.y * TILE);
  softShadow(c, 4, 26, 44, 12, 0.4);
  c.save();
  c.translate(-9, 24); c.scale(0.84, 0.84); c.translate(0, -24);   // un peu plus petit et décalé : le château tient dans la carte
  if (hitK > 0) { c.translate(Math.sin(time * 70) * 2.5 * hitK, 24); c.scale(1 + 0.05 * hitK, 1 - 0.07 * hitK); c.translate(0, -24); }
  (CASTLE_ART[id] || CASTLE_ART.grass)(c, time, hitK);
  castleDamage(c, ratio, time);
  c.restore();
  c.restore();
}
