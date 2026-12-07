'use strict';

/* =====================================================================
   DÉCORS 2 : Jungle, Plage, Cirque, Marécage, Savane
   Mêmes couches que worlds.js (init / ground / path / shadows / light / low / high).
   Les scènes sont ajoutées au registre SCENES en bas de fichier.
   ===================================================================== */
const sway = (time, p, a) => Math.sin(time * 1.6 + p.ph) * (FX.reduced ? 0 : a);


/* ---------- PONTON : chemin en planches (Plage, Marécage) ----------
   Un seul tracé continu : ombre, contour encré, longerons sur les bords, fond sombre entre les planches.
   Planches en travers, réparties pour tomber pile entre deux coudes ; chaque coude reçoit un palier
   (planches dans le sens de l'arrivée, cadre et poteaux) pour un raccord net. */
function deckStroke(c, pts, w, col, dx, dy, join) {
  c.strokeStyle = col; c.lineWidth = w; c.lineJoin = join || 'miter'; c.miterLimit = 4; c.lineCap = 'butt';
  c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + (dx || 0), y + (dy || 0)));
  if (EXTRA_PATH) EXTRA_PATH.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + (dx || 0), y + (dy || 0)));
  c.stroke();
}
function deckHash(n) { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); }
function boardwalk(c, pts, o) {
  const W = TILE * o.width, rail = o.rail, iw = W - rail * 2, hw = W / 2, nSeg = PATH_SEGS.length;
  deckStroke(c, pts, W + 9, o.shadow, 3, 6, 'round');
  deckStroke(c, pts, W + 5, INK);
  deckStroke(c, pts, W + 1.5, o.railCol);
  deckStroke(c, pts, iw, o.under);
  let k = 0;
  PATH_SEGS.forEach((s, i) => {
    const ax = s.a.x * TILE, ay = s.a.y * TILE, len = s.len * TILE;
    const s0 = i > 0 ? hw : 0, s1 = len - (i < nSeg - 1 ? hw : 0), m = Math.max(1, Math.round((s1 - s0) / o.pitch)), pitch = (s1 - s0) / m;
    c.save(); c.translate(ax, ay); c.rotate(Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x));
    for (let j = 0; j < m; j++, k++) {
      const x0 = s0 + j * pitch + 0.9, pw = pitch - 1.8, h = deckHash(k), pad = h < 0.25 ? 1.5 : 0;
      c.save(); c.translate(x0 + pw / 2, 0); c.rotate((deckHash(k + 50) - 0.5) * 0.035);
      c.beginPath(); roundRect(c, -pw / 2, -iw / 2 + pad, pw, iw - pad * 2, 2.4);
      inked(c, o.cols[(h * o.cols.length) | 0], 1);
      c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(-pw / 2 + 1.2, -iw / 2 + pad + 1.5, pw * 0.35, iw - pad * 2 - 3);   // reflet sur l'arête
      c.strokeStyle = 'rgba(50,25,5,0.3)'; c.lineWidth = 0.8; c.beginPath();                                                 // veine du bois
      c.moveTo(pw * 0.1, -iw * 0.3 + h * 3); c.lineTo(pw * 0.1, iw * 0.05 + h * 4); c.stroke();
      c.fillStyle = o.nail; for (const yy of [-iw / 2 + pad + 3.2, iw / 2 - pad - 3.2]) { c.beginPath(); c.arc(0, yy, 1.1, 0, 6.283); c.fill(); }
      if (o.moss && h > 0.62) { c.fillStyle = o.moss; c.beginPath(); c.ellipse(0, (h - 0.8) * iw * 2, pw * 0.5, 2.6 + h * 2, 0, 0, 6.283); c.fill(); }
      c.restore();
    }
    c.restore();
  });
  // paliers de coude
  PATH_SEGS.forEach((s, i) => {
    if (!i) return;
    const px = s.a.x * TILE, py = s.a.y * TILE, pr = PATH_SEGS[i - 1];
    const ang = Math.atan2(pr.b.y - pr.a.y, pr.b.x - pr.a.x), side = W - 1, n = 4, bh = side / n;
    c.save(); c.translate(px, py); c.rotate(ang);
    c.fillStyle = o.under; c.fillRect(-side / 2, -side / 2, side, side);
    for (let j = 0; j < n; j++) {   // planches parallèles à l'arrivée
      const y0 = -side / 2 + rail * 0.4 + j * (side - rail * 0.8) / n, ph = (side - rail * 0.8) / n - 1.6;
      c.beginPath(); roundRect(c, -side / 2 + rail * 0.4, y0 + 0.8, side - rail * 0.8, ph, 2.4);
      inked(c, o.cols[(deckHash(i * 7 + j) * o.cols.length) | 0], 1);
      c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(-side / 2 + rail * 0.4 + 2, y0 + 1.6, side - rail * 0.8 - 4, 1.8);
      c.fillStyle = o.nail; for (const xx of [-side / 2 + rail * 0.4 + 4, side / 2 - rail * 0.4 - 4]) { c.beginPath(); c.arc(xx, y0 + 0.8 + ph / 2, 1.1, 0, 6.283); c.fill(); }
    }
    c.strokeStyle = INK; c.lineWidth = 1.4; c.strokeRect(-side / 2, -side / 2, side, side);                // cadre du palier
    c.strokeStyle = o.railCol; c.lineWidth = rail * 0.6; c.strokeRect(-side / 2 + rail * 0.3, -side / 2 + rail * 0.3, side - rail * 0.6, side - rail * 0.6);
    for (const [qx, qy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {   // poteaux d'angle
      c.beginPath(); c.arc(qx * side / 2, qy * side / 2, rail * 0.95, 0, 6.283); inked(c, o.post, 1.4);
      c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.arc(qx * side / 2 - 0.8, qy * side / 2 - 0.8, rail * 0.4, 0, 6.283); c.fill();
    }
    c.restore();
  });
}

/* ---------- JUNGLE : lianes, ruines moussues, grandes fleurs ---------- */
// Évite que les planches de deux tronçons se croisent dans les coudes : on saute celles trop proches d'un coude…
function cornerGap(d, m) { for (const s of PATH_SEGS) if (s.start > 0 && Math.abs(d - s.start) < m) return true; return false; }
// …et on pose à la place un vrai plancher de coude : un carré de planches alignées sur le tronçon d'arrivée,
// ajustées bord à bord, avec clous et ombre portée, qui prolonge proprement les deux tronçons
function cornerPlanks(c, side, cols, nail, rad) {
  for (const s of PATH_SEGS) {
    if (!(s.start > 0)) continue;
    const q = pathPos(s.start + 0.001), n = 3, h = side / n;   // sens du tronçon qui repart : mêmes planches en travers que le reste
    c.save(); c.translate(q.x * TILE, q.y * TILE); c.rotate(Math.atan2(q.dy, q.dx));
    c.fillStyle = 'rgba(20,10,0,0.26)'; c.fillRect(-side / 2 - 1, -side / 2 + 2, side + 2, side + 1);
    for (let i = 0; i < n; i++) {
      const x = -side / 2 + i * h, cw = side;   // plank : h le long de la marche, cw en travers
      c.beginPath(); roundRect(c, x + 0.8, -cw / 2, h - 1.6, cw, rad); inked(c, cols[i % cols.length], 1);
      c.fillStyle = nail; for (const y of [-cw / 2 + 5, cw / 2 - 5]) { c.beginPath(); c.arc(x + h / 2, y, 1.1, 0, 6.283); c.fill(); }
      c.strokeStyle = 'rgba(60,30,5,0.28)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x + h * 0.5, -cw * 0.3); c.lineTo(x + h * 0.5, cw * 0.1); c.stroke();
    }
    c.restore();
  }
}

const JUNGLE = {
  init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.4 ? 'palm' : q < 0.7 ? 'ruin' : 'flower'), motes: makeMotes(18, r), rays: [r(), r(), r()] }; },
  ground(c, r) {
    const g = c.createLinearGradient(0, 0, W * 0.3, H);
    g.addColorStop(0, '#3f8a45'); g.addColorStop(1, '#245a34');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    softBlobs(c, r, 30, 'rgba(160,230,90,0.18)', 'rgba(5,40,20,0.3)');
    buildHints(c, 'rgba(255,255,255,0.06)');
    scatter(c, r, 190, (c, q) => {
      if (q < 0.4) {                 // fougère
        c.strokeStyle = '#7ad05a'; c.lineWidth = 1.6; c.lineCap = 'round';
        for (let j = -2; j <= 2; j++) { c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(j * 4, -4, j * 6, -9 + Math.abs(j) * 2); c.stroke(); }
      } else if (q < 0.65) { c.beginPath(); c.ellipse(0, 0, 6, 3.4, q * 6, 0, 6.283); inked(c, q < 0.5 ? '#2f7a3a' : '#4a9a48', 1.1); }
      else if (q < 0.8) { c.fillStyle = '#ff6fa0'; c.strokeStyle = INK; c.lineWidth = 1; for (let j = 0; j < 5; j++) { const a = j * 1.257; c.beginPath(); c.ellipse(Math.cos(a) * 2.8, Math.sin(a) * 2.8, 2.2, 1.5, a, 0, 6.283); c.fill(); c.stroke(); } c.fillStyle = '#ffe14a'; circle(c, 0, 0, 1.6); c.fill(); }
      else { c.beginPath(); c.ellipse(0, 0, 4, 3, 0, Math.PI, 0); inked(c, '#e8503a', 1.1); c.fillStyle = '#fff'; circle(c, -1.5, -1.6, 0.8); c.fill(); circle(c, 1.6, -1.2, 0.7); c.fill(); }   // champignon
    });
  },
  path(c, pts, r) {
    pathStroke(c, pts, TILE * 1.06, INK);
    pathStroke(c, pts, TILE * 0.96, '#6a4a2a');
    pathStroke(c, pts, TILE * 0.82, '#8a6a3c');
    for (let i = 0; i < 110; i++) {          // cailloux et racines
      const d = r() * PATH_LEN, p = pathSide(d, (r() - 0.5) * 0.6);
      if (r() < 0.6) { c.beginPath(); c.ellipse(p.x, p.y, 3 + r() * 3, 2 + r() * 2, r() * 3, 0, 6.283); inked(c, r() < 0.5 ? '#a98a58' : '#745a32', 1); }
      else { c.strokeStyle = '#4a3820'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x - 6, p.y); c.quadraticCurveTo(p.x, p.y + 4 * (r() - 0.5), p.x + 7, p.y + 2); c.stroke(); }
    }
  },
  shadows(c) { propShadows(c, 0.45); },
  light(c) { vignette(c, 'rgba(5,30,10,0.5)', 0.45); },
  low(time) {
    drawSceneProps((c, p) => {
      const s = sway(time, p, 0.03);
      if (p.kind === 'palm') {
        c.beginPath(); c.moveTo(-4, 18); c.quadraticCurveTo(-8 + s * 80, 0, s * 80, -16); c.lineTo(5 + s * 80, -16); c.quadraticCurveTo(0, 0, 5, 18); c.closePath(); inked(c, '#9a6a3a', 2);
        for (let i = 0; i < 6; i++) { const a = -Math.PI * 0.95 + i * 0.35 + s; c.save(); c.translate(s * 80 + 2, -16); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(16, -10, 32, 6); c.quadraticCurveTo(16, -2, 0, 3); c.closePath(); inked(c, i % 2 ? '#2f9a3a' : '#43b84a', 1.8); c.restore(); }
        c.fillStyle = '#7a4a22'; circle(c, s * 80 - 3, -13, 3); c.fill(); circle(c, s * 80 + 5, -12, 3); c.fill();
      } else if (p.kind === 'ruin') {
        c.beginPath(); c.rect(-14, -6, 28, 24); inked(c, volume(c, -4, 4, 20, '#9aa088', 0.3), 2.2);
        c.beginPath(); c.rect(-10, -26, 20, 22); inked(c, volume(c, -3, -16, 16, '#aab090', 0.3), 2.2);
        c.fillStyle = 'rgba(60,40,30,0.5)'; c.fillRect(-4, -20, 8, 4); c.fillRect(-4, -14, 8, 3);
        c.fillStyle = '#4cc24a'; c.beginPath(); c.ellipse(-8, -26, 8, 3.5, 0, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(10, -4, 6, 3, 0, 0, 6.283); c.fill();
        c.strokeStyle = '#2f9a3a'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(8, -26); c.quadraticCurveTo(14 + s * 40, -10, 9, 6); c.stroke();
      } else {
        c.beginPath(); c.moveTo(0, 18); c.quadraticCurveTo(-3, 4, 0, -8); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#3fa84a'; c.lineWidth = 2.6; c.stroke();
        for (let i = 0; i < 6; i++) { const a = i * 1.047 + s * 3; c.save(); c.translate(0, -10); c.rotate(a); c.beginPath(); c.ellipse(0, -11, 6.5, 12, 0, 0, 6.283); inked(c, i % 2 ? '#ff5a8a' : '#ff7aa8', 1.8); c.restore(); }
        circle(c, 0, -10, 6); inked(c, '#ffd23f', 1.8);
      }
    }, time);
  },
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
  ambient: true,
};

/* ---------- PLAGE : sable doré, flaques d'eau, parasols, palmiers ---------- */
const PLAGE = {
  init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.35 ? 'palm' : q < 0.65 ? 'parasol' : 'rock'), pools: [], motes: makeMotes(10, r) };
    for (let i = 0; i < 10; i++) { const x = r() * W, y = r() * H; if (sceneFree(x, y)) SCENE.pools.push({ x, y, rx: 20 + r() * 30, ry: 10 + r() * 14, ph: r() * 6 }); } },
  ground(c, r) {
    const g = c.createLinearGradient(0, 0, W * 0.2, H);
    g.addColorStop(0, '#f8e8b8'); g.addColorStop(1, '#ebca86');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    softBlobs(c, r, 20, 'rgba(255,250,220,0.35)', 'rgba(210,150,70,0.16)');
    for (const q of SCENE.pools) { c.beginPath(); c.ellipse(q.x, q.y, q.rx + 3, q.ry + 3, 0, 0, 6.283); c.fillStyle = 'rgba(255,255,255,0.65)'; c.fill(); c.beginPath(); c.ellipse(q.x, q.y, q.rx, q.ry, 0, 0, 6.283); inked(c, '#58c8e8', 1.4); }
    buildHints(c, 'rgba(255,255,255,0.1)');
    scatter(c, r, 190, (c, q) => {
      if (q < 0.35) { c.beginPath(); c.ellipse(0, 0, 4, 3.2, q * 8, 0, 6.283); inked(c, q < 0.15 ? '#ffb4c4' : '#fff3e0', 1.1); c.strokeStyle = 'rgba(160,80,80,0.4)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-2, 1); c.lineTo(0, -2); c.lineTo(2, 1); c.stroke(); }   // coquillage
      else if (q < 0.6) { c.fillStyle = 'rgba(190,140,70,0.35)'; circle(c, 0, 0, 1.4); c.fill(); circle(c, 4, 2, 1); c.fill(); }
      else if (q < 0.8) { c.beginPath(); for (let j = 0; j < 5; j++) { const a = j * 1.257 - 1.57; c.lineTo(Math.cos(a) * 5, Math.sin(a) * 5); c.lineTo(Math.cos(a + 0.63) * 2, Math.sin(a + 0.63) * 2); } c.closePath(); inked(c, '#ff8a4a', 1.1); }   // étoile de mer
      else { c.strokeStyle = '#6aa84a'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3, 0); c.lineTo(-4, -7); c.moveTo(0, 0); c.lineTo(1, -9); c.moveTo(3, 0); c.lineTo(5, -6); c.stroke(); }
    });
  },
  path(c, pts, r) {
    boardwalk(c, pts, { width: 0.86, rail: 4.5, pitch: TILE * 0.3, shadow: 'rgba(120,90,50,0.34)', railCol: '#8a5a30', under: '#4e3018', post: '#a06c3c', nail: '#4a2c12',
      cols: ['#e0b074', '#d09c60', '#e8bc80', '#c8905a'] });
  },
  shadows(c) { propShadows(c, 0.3); },
  light(c) { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,240,180,0.18)'); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); },
  low(time) {
    for (const q of SCENE.pools) {                  // scintillements sur l'eau
      const a = FX.reduced ? 0.6 : 0.4 + Math.sin(time * 2 + q.ph) * 0.4;
      ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; ctx.beginPath(); ctx.ellipse(q.x - q.rx * 0.3, q.y - q.ry * 0.2, q.rx * 0.25, 1.6, 0, 0, 6.283); ctx.fill();
    }
    drawSceneProps((c, p) => {
      const s = sway(time, p, 0.03);
      if (p.kind === 'palm') {
        c.beginPath(); c.moveTo(-4, 18); c.quadraticCurveTo(-9, 0, -2 + s * 80, -18); c.lineTo(4 + s * 80, -18); c.quadraticCurveTo(-1, 0, 5, 18); c.closePath(); inked(c, '#c89a5a', 2);
        for (let i = 0; i < 6; i++) { const a = -Math.PI * 0.95 + i * 0.35 + s; c.save(); c.translate(1 + s * 80, -18); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(16, -12, 34, 8); c.quadraticCurveTo(16, -3, 0, 3); c.closePath(); inked(c, i % 2 ? '#3aa84a' : '#58c85a', 1.8); c.restore(); }
        c.fillStyle = '#6a4a22'; circle(c, -3 + s * 80, -15, 3.2); c.fill(); circle(c, 5 + s * 80, -14, 3.2); c.fill();
      } else if (p.kind === 'parasol') {
        c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 18); c.lineTo(0, -14); c.stroke(); c.strokeStyle = '#f3e6c8'; c.lineWidth = 2.4; c.stroke();
        c.beginPath(); c.moveTo(-26, -8); c.quadraticCurveTo(0, -42, 26, -8); c.quadraticCurveTo(13, -12, 0, -8); c.quadraticCurveTo(-13, -12, -26, -8); c.closePath(); inked(c, '#ff5a6a', 2.2);
        c.save(); c.clip(); c.fillStyle = '#fff'; for (const x of [-18, -2, 14]) { c.beginPath(); c.moveTo(x, -42); c.lineTo(x + 8, -42); c.lineTo(x + 5, -6); c.lineTo(x - 5, -6); c.closePath(); c.fill(); } c.restore();
        c.beginPath(); c.ellipse(10, 14, 12, 4, 0.2, 0, 6.283); inked(c, '#3fa7ff', 1.6);
      } else {
        c.beginPath(); c.moveTo(-18, 16); c.quadraticCurveTo(-20, -2, -6, -10); c.quadraticCurveTo(10, -14, 18, 2); c.quadraticCurveTo(22, 12, 18, 16); c.closePath(); inked(c, volume(c, 0, 0, 22, '#b8b0a0', 0.3), 2.2);
        c.fillStyle = '#4aa84a'; c.beginPath(); c.ellipse(-6, -9, 6, 2.4, 0, 0, 6.283); c.fill();
        c.beginPath(); c.ellipse(16, 14, 6, 3, 0, 0, 6.283); inked(c, '#fff3e0', 1.2);
      }
    }, time);
  },
  high(time, dt) {
    if (FX.reduced) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(W * 0.1, -H * 0.1, 10, W * 0.1, -H * 0.1, W * 0.9); g.addColorStop(0, 'rgba(255,250,200,0.28)'); g.addColorStop(1, 'rgba(255,250,200,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  },
  ambient: true,
};

/* ---------- CIRQUE : arène sous chapiteau, tapis rouge, projecteurs ---------- */
const CIRQUE = {
  init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.3 ? 'drum' : q < 0.55 ? 'cannon' : q < 0.8 ? 'balloons' : 'tent'), motes: makeMotes(10, r) }; },
  ground(c, r) {
    c.fillStyle = '#6d3a86'; c.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    for (let i = 0; i < 24; i++) {            // secteurs du chapiteau
      c.fillStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(30,5,50,0.13)';
      c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, W, i * 0.2618, (i + 1) * 0.2618); c.closePath(); c.fill();
    }
    c.strokeStyle = 'rgba(255,210,100,0.22)'; c.lineWidth = 3; for (const k of [0.3, 0.55, 0.8]) { c.beginPath(); c.ellipse(cx, cy, W * k * 0.6, H * k * 0.6, 0, 0, 6.283); c.stroke(); }
    buildHints(c, 'rgba(255,255,255,0.07)');
    scatter(c, r, 160, (c, q) => {
      if (q < 0.5) { c.fillStyle = ['#ff5a6a', '#ffd23f', '#4aa8ff', '#6fe08a'][(q * 40 | 0) % 4]; c.save(); c.rotate(q * 20); c.fillRect(-2.6, -1.2, 5.2, 2.4); c.restore(); }   // confettis
      else if (q < 0.8) { c.fillStyle = 'rgba(240,200,120,0.35)'; circle(c, 0, 0, 1.4); c.fill(); circle(c, 4, 2, 1); c.fill(); }   // sciure
      else { c.fillStyle = '#ffd23f'; star(c, 0, 0, 3); c.fill(); }
    });
  },
  path(c, pts, r) {
    pathStroke(c, pts, TILE * 1.1, 'rgba(255,200,80,0.35)');
    pathStroke(c, pts, TILE * 0.98, INK);
    pathStroke(c, pts, TILE * 0.9, '#ffd23f');
    pathStroke(c, pts, TILE * 0.8, '#d02a3e');
    pathStroke(c, pts, TILE * 0.66, '#e8485a');
    for (let d = 0; d < PATH_LEN; d += 0.5) {  // clous dorés sur les bords
      for (const o of [-0.4, 0.4]) { const p = pathSide(d, o); c.fillStyle = '#ffe27a'; circle(c, p.x, p.y, 1.8); c.fill(); }
    }
  },
  shadows(c) { propShadows(c, 0.4); },
  light(c) { vignette(c, 'rgba(25,0,45,0.5)', 0.4); },
  low(time) {
    drawSceneProps((c, p) => {
      if (p.kind === 'drum') {
        c.beginPath(); c.moveTo(-18, -2); c.lineTo(-18, 14); c.quadraticCurveTo(0, 22, 18, 14); c.lineTo(18, -2); c.closePath(); inked(c, volume(c, -4, 6, 24, '#e8223a', 0.35), 2.2);
        c.beginPath(); c.ellipse(0, -2, 18, 8, 0, 0, 6.283); inked(c, '#fff3d0', 2.2);
        c.strokeStyle = '#ffd23f'; c.lineWidth = 1.6; c.beginPath(); for (let i = -3; i <= 3; i++) { c.moveTo(i * 5.5, 0); c.lineTo(i * 5.5 + (i % 2 ? 4 : -4), 15); } c.stroke();
      } else if (p.kind === 'cannon') {
        c.save(); c.rotate(-0.5); c.beginPath(); roundRect(c, -22, -9, 44, 18, 8); inked(c, bzMetalLite(c, '#3a4a6a'), 2.2); c.beginPath(); c.rect(18, -11, 6, 22); inked(c, '#ffd23f', 1.6); c.restore();
        circle(c, -4, 12, 10); inked(c, '#8a5a2a', 2); circle(c, -4, 12, 3.4); inked(c, '#ffd23f', 1.2);
      } else if (p.kind === 'balloons') {
        const b = Math.sin(time * 1.5 + p.ph) * (FX.reduced ? 0 : 2);
        for (const [x, y, cl] of [[-9, -14, '#ff5a6a'], [3, -22, '#ffd23f'], [11, -12, '#4aa8ff']]) {
          c.strokeStyle = 'rgba(42,29,63,0.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 16); c.quadraticCurveTo(x * 0.5, 0, x + b, y + 10); c.stroke();
          c.beginPath(); c.ellipse(x + b, y, 8, 10, 0, 0, 6.283); inked(c, volume(c, x - 2, y - 3, 10, cl, 0.5), 1.8);
        }
        c.beginPath(); c.rect(-5, 12, 10, 6); inked(c, '#8a5a2a', 1.6);
      } else {
        c.beginPath(); c.moveTo(-22, 16); c.lineTo(-22, -2); c.lineTo(0, -22); c.lineTo(22, -2); c.lineTo(22, 16); c.closePath(); inked(c, '#f5f5f5', 2.2);
        c.save(); c.clip(); c.fillStyle = '#e8223a'; for (let i = -3; i < 4; i += 2) { c.beginPath(); c.moveTo(i * 7 - 3.5, -24); c.lineTo(i * 7 + 3.5, -24); c.lineTo(i * 7 + 8, 18); c.lineTo(i * 7 + 1, 18); c.closePath(); c.fill(); } c.restore();
        c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-22, 16); c.lineTo(-22, -2); c.lineTo(0, -22); c.lineTo(22, -2); c.lineTo(22, 16); c.closePath(); c.stroke();
        c.beginPath(); c.moveTo(-6, 16); c.lineTo(0, 0); c.lineTo(6, 16); c.closePath(); inked(c, '#4a2a5a', 1.6);
        c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -22); c.lineTo(0, -30); c.stroke(); c.beginPath(); c.moveTo(0, -30); c.lineTo(9, -27); c.lineTo(0, -24); c.closePath(); inked(c, '#ffd23f', 1.4);
      }
    }, time);
  },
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
  ambient: true,
};
// Dégradé métallique simple pour les décors (évite de dépendre du bestiaire)
function bzMetalLite(c, col) { const g = c.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, shade(col, 0.5)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.35)); return g; }

/* ---------- MARÉCAGE : eaux troubles, nénuphars, arbres morts, brume ---------- */
const MARAIS = {
  init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.4 ? 'deadtree' : q < 0.7 ? 'shroom' : 'lily'), ponds: [], fog: [], motes: makeMotes(10, r) };
    for (let i = 0; i < 9; i++) { const x = r() * W, y = r() * H; if (sceneFree(x, y)) SCENE.ponds.push({ x, y, rx: 24 + r() * 34, ry: 12 + r() * 16, ph: r() * 6 }); }
    for (let i = 0; i < 6; i++) SCENE.fog.push({ x: r() * W, y: r() * H, s: 0.5 + r(), ph: r() * 6 }); },
  ground(c, r) {
    const g = c.createLinearGradient(0, 0, W * 0.3, H);
    g.addColorStop(0, '#4b5c3a'); g.addColorStop(1, '#2c3a28');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    softBlobs(c, r, 28, 'rgba(160,190,90,0.16)', 'rgba(10,20,10,0.32)');
    for (const q of SCENE.ponds) { c.beginPath(); c.ellipse(q.x, q.y, q.rx + 4, q.ry + 4, 0, 0, 6.283); c.fillStyle = 'rgba(30,40,20,0.8)'; c.fill(); c.beginPath(); c.ellipse(q.x, q.y, q.rx, q.ry, 0, 0, 6.283); inked(c, '#3f6a4a', 1.4); }
    buildHints(c, 'rgba(255,255,255,0.05)');
    scatter(c, r, 170, (c, q) => {
      if (q < 0.4) { c.strokeStyle = '#8aa04a'; c.lineWidth = 1.8; c.lineCap = 'round'; for (const x of [-3, 0, 3]) { c.beginPath(); c.moveTo(x, 2); c.lineTo(x * 1.5, -9 - Math.abs(x)); c.stroke(); } c.fillStyle = '#6a4a2a'; c.beginPath(); c.ellipse(0, -9, 1.8, 3.4, 0, 0, 6.283); c.fill(); }   // roseaux
      else if (q < 0.7) { c.beginPath(); c.ellipse(0, 0, 5, 3, q * 5, 0, 6.283); inked(c, '#5a7a3a', 1.1); }
      else { c.fillStyle = 'rgba(190,230,90,0.45)'; circle(c, 0, 0, 1.6); c.fill(); }
    });
  },
  path(c, pts, r) {
    boardwalk(c, pts, { width: 0.84, rail: 4.5, pitch: TILE * 0.3, shadow: 'rgba(10,20,10,0.4)', railCol: '#3e3120', under: '#1c140a', post: '#4a3a24', nail: '#1a1208',
      cols: ['#7d6a45', '#6e5d3c', '#887350', '#62523a'], moss: 'rgba(90,150,60,0.55)' });
  },
  shadows(c) { propShadows(c, 0.35); },
  light(c) { vignette(c, 'rgba(10,25,10,0.5)', 0.4); },
  low(time) {
    for (const q of SCENE.ponds) {
      if (FX.reduced) break;
      const t = (time * 0.4 + q.ph) % 1; ctx.strokeStyle = 'rgba(200,240,180,' + (0.5 - t * 0.5) + ')'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(q.x, q.y, q.rx * (0.3 + t * 0.6), q.ry * (0.3 + t * 0.6), 0, 0, 6.283); ctx.stroke();
    }
    drawSceneProps((c, p) => {
      const s = sway(time, p, 0.02);
      if (p.kind === 'deadtree') {
        c.beginPath(); c.moveTo(-6, 18); c.quadraticCurveTo(-4, 0, -8, -14); c.lineTo(-3, -16); c.quadraticCurveTo(0, -4, 6, 18); c.closePath(); inked(c, '#5a4636', 2.2);
        for (const [x, y, ex, ey] of [[-6, -10, -22, -22], [-4, -14, 4, -30], [-5, -6, 14, -16]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + ex) / 2, y - 8, ex, ey); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#6a5440'; c.stroke(); }
        c.strokeStyle = '#8ab04a'; c.lineWidth = 2; c.lineCap = 'round';   // mousse pendante
        for (const x of [-20, 12, 2]) { c.beginPath(); c.moveTo(x, -20); c.quadraticCurveTo(x + 2 + s * 60, -10, x + s * 80, -2); c.stroke(); }
      } else if (p.kind === 'shroom') {
        for (const [x, y, k, cl] of [[-8, 4, 1, '#c4601c'], [10, 8, 0.7, '#e8503a'], [0, -4, 1.3, '#b0e05a']]) {
          c.save(); c.translate(x, y); c.scale(k, k);
          c.beginPath(); roundRect(c, -3, 0, 6, 12, 2); inked(c, '#f3e6c8', 1.4);
          c.beginPath(); c.ellipse(0, 0, 12, 8, 0, Math.PI, 0); c.closePath(); inked(c, volume(c, -3, -3, 12, cl, 0.4), 1.8);
          c.fillStyle = 'rgba(255,255,255,0.85)'; circle(c, -4, -3, 1.6); c.fill(); circle(c, 4, -4, 1.3); c.fill();
          if (cl === '#b0e05a' && !FX.reduced) { bzGlowLite(c, 0, -2, 16, 0.25 + Math.sin(time * 2 + p.ph) * 0.1); }
          c.restore();
        }
      } else {
        c.beginPath(); c.ellipse(0, 6, 24, 11, 0, 0, 6.283); inked(c, '#2f5a4a', 1.8);
        for (const [x, y, k] of [[-9, 4, 1], [8, 8, 0.8], [2, -2, 0.7]]) { c.save(); c.translate(x, y); c.scale(k, k * 0.55); c.beginPath(); c.arc(0, 0, 10, 0.3, 6.0); c.lineTo(0, 0); c.closePath(); inked(c, '#4aa84a', 1.8); c.restore(); }
        c.beginPath(); c.arc(2, -4, 4, 0, 6.283); inked(c, '#ff9ad0', 1.4);
      }
    }, time);
  },
  high(time, dt) {
    if (FX.reduced) return;
    for (const f of SCENE.fog) {              // brume qui dérive
      f.x += (6 + f.s * 6) * dt; if (f.x > W + 140) f.x = -140;
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 140 * f.s + 40);
      g.addColorStop(0, 'rgba(200,225,190,' + (0.13 + Math.sin(time * 0.5 + f.ph) * 0.04) + ')'); g.addColorStop(1, 'rgba(200,225,190,0)');
      ctx.fillStyle = g; ctx.fillRect(f.x - 200, f.y - 200, 400, 400);
    }
  },
  ambient: true,
};
function bzGlowLite(c, x, y, rad, a) { const g = c.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, 'rgba(190,255,90,' + a + ')'); g.addColorStop(1, 'rgba(190,255,90,0)'); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }

/* ---------- SAVANE : herbes hautes dorées, baobabs, acacias, soleil rasant ---------- */
const SAVANE = {
  init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.35 ? 'baobab' : q < 0.7 ? 'acacia' : 'mound'), motes: makeMotes(22, r) }; },
  ground(c, r) {
    const g = c.createLinearGradient(0, 0, W * 0.4, H);
    g.addColorStop(0, '#e0c070'); g.addColorStop(1, '#bd9040');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    softBlobs(c, r, 26, 'rgba(255,230,150,0.3)', 'rgba(140,90,30,0.2)');
    buildHints(c, 'rgba(255,255,255,0.08)');
    scatter(c, r, 240, (c, q) => {
      if (q < 0.65) { c.strokeStyle = q < 0.3 ? '#a8a040' : '#8a8a30'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); for (const x of [-4, -1.5, 1.5, 4]) { c.moveTo(x * 0.6, 1); c.quadraticCurveTo(x, -5, x * 1.6, -9 - Math.abs(x)); } c.stroke(); }   // touffes
      else if (q < 0.85) { c.beginPath(); c.ellipse(0, 0, 3 + q * 3, 2 + q, q * 4, 0, 6.283); inked(c, '#c9a060', 1.1); }
      else { c.fillStyle = '#ffe14a'; for (let j = 0; j < 5; j++) { const a = j * 1.257; circle(c, Math.cos(a) * 2.4, Math.sin(a) * 2.4, 1.3); c.fill(); } c.fillStyle = '#c4601c'; circle(c, 0, 0, 1.2); c.fill(); }
    });
  },
  path(c, pts, r) {
    pathStroke(c, pts, TILE * 1.1, 'rgba(120,70,20,0.28)');
    pathStroke(c, pts, TILE * 0.98, INK);
    pathStroke(c, pts, TILE * 0.9, '#a8793a');
    pathStroke(c, pts, TILE * 0.76, '#c4915a');
    for (let i = 0; i < 130; i++) {            // ornières et cailloux
      const d = r() * PATH_LEN, p = pathSide(d, (r() - 0.5) * 0.6);
      if (r() < 0.5) { c.beginPath(); c.ellipse(p.x, p.y, 3 + r() * 3, 2 + r() * 1.6, r() * 3, 0, 6.283); inked(c, r() < 0.5 ? '#d8a870' : '#a87a48', 1); }
      else { c.strokeStyle = 'rgba(110,70,30,0.35)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(p.x - 7, p.y); c.lineTo(p.x + 7, p.y + 1); c.stroke(); }
    }
  },
  shadows(c) { propShadows(c, 0.35); },
  light(c) { const g = c.createLinearGradient(0, H, W, 0); g.addColorStop(0, 'rgba(255,170,60,0.2)'); g.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); vignette(c, 'rgba(90,50,10,0.35)', 0.55); },
  low(time) {
    drawSceneProps((c, p) => {
      const s = sway(time, p, 0.015);
      if (p.kind === 'baobab') {
        c.beginPath(); c.moveTo(-12, 18); c.quadraticCurveTo(-16, 0, -9, -12); c.lineTo(9, -12); c.quadraticCurveTo(16, 0, 12, 18); c.closePath(); inked(c, volume(c, -3, 2, 22, '#b08a5a', 0.3), 2.4);
        for (const [x, y] of [[-8, -12], [0, -16], [8, -12]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x * 1.6 + s * 60, y - 12); c.lineWidth = 4; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#a07a4a'; c.stroke(); }
        for (const [x, y, rr] of [[-14 + s * 60, -26, 9], [0 + s * 60, -32, 11], [14 + s * 60, -26, 9]]) { circle(c, x, y, rr); inked(c, volume(c, x, y, rr, '#6aa84a', 0.4), 1.8); }
      } else if (p.kind === 'acacia') {
        c.beginPath(); c.moveTo(-3, 18); c.quadraticCurveTo(2, 4, -2, -10); c.lineTo(3, -10); c.quadraticCurveTo(5, 4, 4, 18); c.closePath(); inked(c, '#7a5a34', 2);
        c.beginPath(); c.ellipse(s * 40, -16, 28, 8, 0, 0, 6.283); inked(c, volume(c, -6 + s * 40, -19, 28, '#5a9a3a', 0.4), 2.2);
        c.beginPath(); c.ellipse(-9 + s * 40, -22, 14, 5, 0, 0, 6.283); inked(c, '#6aae46', 1.6);
      } else {
        c.beginPath(); c.moveTo(-14, 18); c.quadraticCurveTo(-12, -2, -4, -14); c.quadraticCurveTo(0, -20, 4, -14); c.quadraticCurveTo(12, -2, 14, 18); c.closePath(); inked(c, volume(c, -3, 0, 20, '#c4916a', 0.3), 2.2);
        c.strokeStyle = 'rgba(90,50,20,0.4)'; c.lineWidth = 1.2; for (const y of [-4, 4, 11]) { c.beginPath(); c.moveTo(-9, y); c.quadraticCurveTo(0, y - 3, 9, y); c.stroke(); }
        c.beginPath(); c.ellipse(0, 18, 18, 4, 0, 0, 6.283); inked(c, '#b88050', 1.4);
      }
    }, time);
  },
  high(time, dt) {
    if (FX.reduced) return;
    for (const m of SCENE.motes) {            // poussière dorée portée par le vent
      moveMote(m, 0.5 * m.s, Math.sin(time + m.ph) * 0.05, dt);
      ctx.fillStyle = 'rgba(255,235,170,0.4)'; circle(ctx, m.x * TILE, m.y * TILE, 1 + m.s); ctx.fill();
    }
    const g = ctx.createLinearGradient(0, H, W, 0); g.addColorStop(0, 'rgba(255,190,80,' + (0.07 + Math.sin(time * 0.5) * 0.02) + ')'); g.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  },
  ambient: false,
};

Object.assign(SCENES, { jungle: JUNGLE, beach: PLAGE, circus: CIRQUE, swamp: MARAIS, savanna: SAVANE });
