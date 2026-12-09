'use strict';

/* =====================================================================
   DÉCORS « Prairie » : sol et chemin dessinés une fois (fond mis en cache),
   puis plusieurs plans animés par-dessus :
     1. herbes qui ondulent et arbres qui se balancent (sous les tours)
     2. ombres de nuages, rayons de soleil, papillons, pétales (au-dessus de tout)
   Lumière : soleil du matin venant du haut à gauche.
   ===================================================================== */
let PRAIRIE = null;

function prairieFree(x, y) { const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE); return !isPath(tx, ty) && !isBlocked(tx, ty); }

function prairieInit(r) {
  PRAIRIE = { props: [], tufts: [], flies: [], clouds: [] };
  for (const key of BLOCKS_ALL) {
    const [bx, by] = key.split(',').map(Number), q = r();
    const o = { x: bx + 0.5, y: by + 0.5, ph: r() * 6, kind: q < 0.6 ? 'tree' : q < 0.82 ? 'rock' : 'bush', sz: 0.92 + r() * 0.2 };
    if (BLOCKS.has(key)) PRAIRIE.props.push(o);
  }
  for (let i = 0; i < 34; i++) {
    const x = r() * W, y = r() * H;
    if (prairieFree(x, y)) PRAIRIE.tufts.push({ x: x / TILE, y: y / TILE, ph: r() * 6, h: 7 + r() * 5 });
  }
  const cols = ['#ffd24a', '#ff8fb8', '#8fd0ff', '#ffffff'];
  for (let i = 0; i < 5; i++) PRAIRIE.flies.push({ cx: 1 + r() * (COLS - 2), cy: 1 + r() * (ROWS - 2), ph: r() * 6, sp: 0.6 + r() * 0.6, col: cols[i % 4] });
  for (let i = 0; i < 3; i++) PRAIRIE.clouds.push({ x: r() * (COLS + 4) - 2, y: r() * ROWS, rx: 2.4 + r() * 1.6, sp: 0.18 + r() * 0.12 });
}

// ---- Plan 0 : sol (mis en cache) ----
function prairieGround(c, r) {
  const g = c.createLinearGradient(0, 0, W * 0.4, H);
  g.addColorStop(0, '#8ad45f'); g.addColorStop(1, '#5fae4a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,0.045)';                     // bandes de tonte
  for (let x = 0; x < COLS; x += 2) c.fillRect(x * TILE, 0, TILE, H);
  for (let i = 0; i < 30; i++) {                                // grandes taches douces
    const x = r() * W, y = r() * H, rr = 50 + r() * 90, light = r() < 0.5;
    const rg = c.createRadialGradient(x, y, 0, x, y, rr);
    const col = light ? 'rgba(220,255,150,0.2)' : 'rgba(30,110,60,0.17)';
    rg.addColorStop(0, col); rg.addColorStop(1, transp(col));
    c.fillStyle = rg; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  // Cases constructibles : très léger pavé pour guider le joueur
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (isPath(x, y) || isBlocked(x, y)) continue;
    c.fillStyle = 'rgba(255,255,255,0.06)'; roundRect(c, x * TILE + 4, y * TILE + 4, TILE - 8, TILE - 8, 12); c.fill();
  }
  const petals = ['#ffffff', '#ffd6e8', '#fff1a8', '#cfe6ff'];
  for (let i = 0; i < 260; i++) {
    const x = r() * W, y = r() * H;
    if (!prairieFree(x, y)) continue;
    const q = r();
    upright(c, x, y);
    if (q < 0.55) {                                             // touffe d'herbe
      c.strokeStyle = r() < 0.5 ? '#3f8f3f' : '#4aa24a'; c.lineWidth = 1.8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(-4, -4, -5, -7); c.moveTo(0, 0); c.lineTo(0, -9); c.moveTo(3, 0); c.quadraticCurveTo(4, -3, 6, -6); c.stroke();
    } else if (q < 0.8) {                                       // pâquerette
      const pc = petals[Math.floor(r() * 4)];
      c.strokeStyle = INK; c.lineWidth = 1; c.fillStyle = pc;
      for (let j = 0; j < 6; j++) { const a = (j / 6) * 6.283; c.beginPath(); c.ellipse(Math.cos(a) * 3.2, Math.sin(a) * 3.2, 2.4, 1.6, a, 0, 6.283); c.fill(); c.stroke(); }
      c.fillStyle = '#ffb92e'; circle(c, 0, 0, 1.9); c.fill(); c.stroke();
    } else if (q < 0.9) {                                       // petit caillou
      c.beginPath(); c.ellipse(0, 0, 5.5, 3.6, 0, 0, 6.283); inked(c, '#b9c0cc', 1.4);
      c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-1.5, -1.2, 2.4, 1.2, -0.3, 0, 6.283); c.fill();
    } else if (q < 0.95) {                                      // champignon
      c.beginPath(); roundRect(c, -1.8, -3, 3.6, 6, 1.5); inked(c, '#fff1d8', 1.2);
      c.beginPath(); c.ellipse(0, -4, 6, 4, 0, Math.PI, 0); c.closePath(); inked(c, '#ff5a5a', 1.4);
      c.fillStyle = '#fff'; circle(c, -2, -5.5, 1); c.fill(); circle(c, 2, -5, 0.9); c.fill();
    } else {                                                    // tulipe
      c.strokeStyle = '#2f7a35'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, 2); c.lineTo(0, -5); c.stroke();
      c.beginPath(); c.moveTo(-3.5, -5); c.lineTo(-3.5, -9); c.lineTo(-1, -7); c.lineTo(0, -10); c.lineTo(1, -7); c.lineTo(3.5, -9); c.lineTo(3.5, -5); c.quadraticCurveTo(0, -2, -3.5, -5); inked(c, '#ff6aa0', 1.2);
    }
    c.restore();
  }
}

// ---- Chemin : bord encré, terre, galets, franges d'herbe ----
function prairiePath(c, pts, r) {
  const stroke = (w, col, dx, dy) => {
    c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'butt';
    c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + (dx || 0), y + (dy || 0))); c.stroke();
  };
  stroke(TILE * 1.0, 'rgba(20,70,40,0.35)', 3, 5);              // ombre portée
  stroke(TILE * 0.96, INK);
  stroke(TILE * 0.88, '#b3763f');
  stroke(TILE * 0.8, '#e7bd80');
  stroke(TILE * 0.5, '#f1cf98');
  c.setLineDash([2, 13]); stroke(TILE * 0.14, 'rgba(160,100,50,0.4)', 0, 0); c.setLineDash([]);
  for (let i = 0; i < 80; i++) {                                // galets
    const d = r() * PATH_LEN, p = pathPos(d), off = (r() - 0.5) * 0.66;
    const px = (p.x - p.dy * off) * TILE, py = (p.y + p.dx * off) * TILE;
    upright(c, px, py);
    c.beginPath(); c.ellipse(0, 0, 2 + r() * 2.4, 1.5 + r() * 1.4, r(), 0, 6.283); inked(c, r() < 0.5 ? '#d7a96a' : '#c99455', 1);
    c.restore();
  }
  for (let i = 0; i < 150; i++) {                               // franges d'herbe sur les bords
    const d = r() * PATH_LEN, p = pathPos(d), side = r() < 0.5 ? -1 : 1, off = side * (0.47 + r() * 0.03);
    const px = (p.x - p.dy * off) * TILE, py = (p.y + p.dx * off) * TILE;
    upright(c, px, py);
    c.strokeStyle = '#3f8f3f'; c.lineWidth = 2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-3, 1); c.lineTo(-4, -5); c.moveTo(0, 1); c.lineTo(1, -7); c.moveTo(3, 1); c.lineTo(5, -4); c.stroke();
    c.restore();
  }
}

// Ombres des obstacles (fixes) : les obstacles eux-mêmes bougent, voir drawPrairieLow
function prairieShadows(c) {
  for (const p of PRAIRIE.props) {
    upright(c, p.x * TILE, p.y * TILE);
    softShadow(c, 7, 17, 27 * p.sz, 10 * p.sz, 0.34);
    c.restore();
  }
}
// Éclairage du matin, mis en cache avec le fond
function prairieLight(c) {
  const g = c.createRadialGradient(0, 0, 10, 0, 0, W * 0.9);
  g.addColorStop(0, 'rgba(255,244,190,0.3)'); g.addColorStop(1, 'rgba(255,244,190,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const vg = c.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, W * 0.78);
  vg.addColorStop(0, 'rgba(10,50,40,0)'); vg.addColorStop(1, 'rgba(10,50,40,0.34)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
}

// ---- Obstacles animés ----
function drawPrairieProp(c, p, time) {
  const sw = FX.reduced ? 0 : Math.sin(time * 1.3 + p.ph);
  c.save(); c.scale(p.sz, p.sz);
  if (p.kind === 'tree') {
    roundRect(c, -5, 0, 10, 20, 4); inked(c, (() => { const g = c.createLinearGradient(-5, 0, 5, 0); g.addColorStop(0, '#9a6a3c'); g.addColorStop(1, '#6a4526'); return g; })(), 2);
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(1, 4); c.lineTo(1, 15); c.stroke();
    const lobes = [[-14, 1, 15], [14, 2, 15], [0, -7, 22], [-6, -19, 14], [9, -17, 13]];
    for (const [ox, oy, rr] of lobes) {
      const sx = ox + sw * 2.4 * (1 - oy / 30), sy = oy + Math.abs(sw) * 0.6;
      circle(c, sx, sy, rr); inked(c, volume(c, sx, sy, rr, '#46a653', 0.45, -0.25), 2.2);
    }
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.ellipse(-6 + sw * 2, -15, 7, 3.5, -0.5, 0, 6.283); c.fill();
    if (p.ph > 3) { c.fillStyle = '#ff5a5a'; for (const [ax, ay] of [[-9, -2], [8, -10], [3, 4]]) { circle(c, ax + sw * 2, ay, 2.6); c.fill(); c.lineWidth = 1; c.strokeStyle = INK; c.stroke(); } }
  } else if (p.kind === 'rock') {
    c.beginPath(); c.moveTo(-22, 16); c.quadraticCurveTo(-24, -6, -8, -14); c.quadraticCurveTo(8, -22, 20, -6); c.quadraticCurveTo(26, 8, 22, 16); c.closePath();
    inked(c, volume(c, 0, 0, 24, '#b4bcc9', 0.4, -0.3), 2.4);
    c.fillStyle = '#6fbf5a'; c.beginPath(); c.ellipse(-4, -12, 11, 4, -0.15, Math.PI, 0); c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = 'rgba(40,40,70,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(6, -6); c.lineTo(10, 4); c.lineTo(5, 10); c.stroke();
  } else {
    for (const [ox, oy, rr] of [[-11, 6, 13], [11, 7, 12], [0, -3, 16]]) {
      const sx = ox + sw * 1.2; circle(c, sx, oy, rr); inked(c, volume(c, sx, oy, rr, '#4cb35a', 0.45, -0.25), 2);
    }
    c.fillStyle = '#ff4f7a'; for (const [bx, by] of [[-8, 2], [6, -6], [10, 8], [-1, 8]]) { circle(c, bx + sw * 1.2, by, 2.4); c.fill(); c.lineWidth = 1; c.strokeStyle = INK; c.stroke(); }
  }
  c.restore();
}

// ---- Plan 1 : sous les tours et les ennemis ----
function drawPrairieLow(time) {
  if (!PRAIRIE) return;
  if (!FX.reduced) {
    for (const t of PRAIRIE.tufts) {                            // herbes qui ondulent
      upright(ctx, t.x * TILE, t.y * TILE);
      const b = Math.sin(time * 2 + t.ph + t.x * 0.7) * 3;
      ctx.strokeStyle = '#2f7f3a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(-3 + b * 0.4, -t.h * 0.5, -4 + b, -t.h);
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(b * 0.5, -t.h * 0.6, b * 1.2, -t.h * 1.2);
      ctx.moveTo(3, 0); ctx.quadraticCurveTo(3 + b * 0.4, -t.h * 0.5, 4 + b, -t.h * 0.9); ctx.stroke();
      ctx.restore();
    }
  }
  for (const p of PRAIRIE.props) { upright(ctx, p.x * TILE, p.y * TILE); drawPrairieProp(ctx, p, time); ctx.restore(); }
}

// ---- Plan 2 : au-dessus de tout (lumière, nuages, papillons) ----
function drawPrairieHigh(time, dt) {
  if (!PRAIRIE || FX.reduced) return;
  for (const cl of PRAIRIE.clouds) {                            // ombres de nuages
    cl.x += cl.sp * dt; if (cl.x - cl.rx > COLS) cl.x = -cl.rx * 1.5;
    softShadow(ctx, cl.x * TILE, cl.y * TILE, cl.rx * TILE, cl.rx * TILE * 0.5, 0.2);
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
