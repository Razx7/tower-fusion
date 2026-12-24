'use strict';

/* =====================================================================
   DÉCORS : sols, chemins et entrées des 13 mondes, peints une seule fois dans
   le fond (bgCanvas, échelle 2) : on peut donc y mettre beaucoup de détails.
   DECO[thème] = { sol(c, r), chemin(c, r), bord(c, r), lumiere(c), vie(c, time) }
     sol     : terrain sur toute la carte      chemin  : matière de la route
     bord    : ce qui pousse / dépasse le long de la route
     lumiere : éclairage d'ensemble            vie     : animation au sol (chaque trame)
   Obstacles : obstacles.js. Châteaux : chateaux.js. Animations au-dessus : mondes.js, ambiance.js.
   Unités : pixels de carte (TILE = 64). r = générateur aléatoire du monde.
   ===================================================================== */
let DEC = null;                                   // géométrie du chemin courant (segments en pixels)

function decInit() {
  const px = (P) => P.map((p) => [p.x * TILE, p.y * TILE]), L = [px(PATH_PTS)]; if (BRANCH_PTS.length) L.push(px(BRANCH_PTS));
  DEC = { lignes: L, segs: [] }; for (const P of L) for (let i = 1; i < P.length; i++) DEC.segs.push([P[i - 1][0], P[i - 1][1], P[i][0], P[i][1]]);
}
// Distance d'un point à l'axe du chemin
function decDist(x, y) {
  let m = 1e9; for (const [ax, ay, bx, by] of DEC.segs) { const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return m;
}
// Points du bord de la route (à « off » pixels de l'axe), tous les « pas » pixels : fn(x, y, nx, ny, i), n = normale vers l'extérieur
function decBord(off, pas, fn) {
  let i = 0; const ok = (x, y) => decDist(x, y) > off - 0.8 && x > -20 && x < W + 20 && y > -20 && y < H + 20;
  for (const [ax, ay, bx, by] of DEC.segs) { const L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L; for (const s of [-1, 1]) for (let d = pas / 2; d < L; d += pas) { const x = ax + ux * d - uy * off * s, y = ay + uy * d + ux * off * s; if (ok(x, y)) fn(x, y, -uy * s, ux * s, i++); } }
  for (const P of DEC.lignes) for (let k = 1; k < P.length - 1; k++) for (let a = 0; a < 6.283; a += pas / off) { const x = P[k][0] + Math.cos(a) * off, y = P[k][1] + Math.sin(a) * off; if (ok(x, y)) fn(x, y, Math.cos(a), Math.sin(a), i++); }
}
function decTrace(c, w, col, dx, dy) {            // ruban le long du chemin
  c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'butt'; c.beginPath();
  for (const P of DEC.lignes) P.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + (dx || 0), y + (dy || 0))); c.stroke();
}
function decToile() { const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const k = cv.getContext('2d'); k.scale(2, 2); return [cv, k]; }
// Route de largeur w : « peindre » dessine librement, la matière est découpée au ruban.
// o.creux : la route s'enfonce (ombre intérieure) ; o.haut : elle dépasse (tranche visible de o.haut pixels, couleur o.tranche)
function decRoute(c, w, peindre, o) {
  o = o || {}; const [cv, k] = decToile();
  if (o.haut) { decTrace(c, w + 5, 'rgba(20,8,40,0.32)', 5, o.haut + 7); decTrace(c, w + 3.4, INK, 0, o.haut); decTrace(c, w, o.tranche, 0, o.haut); decTrace(c, w + 3.4, INK); }
  else { decTrace(c, w + 7, 'rgba(255,255,255,0.13)', -1.5, -2); decTrace(c, w + 4, o.encre || INK); }
  decTrace(k, w, '#000'); k.globalCompositeOperation = 'source-atop'; peindre(k);
  const [sh, s] = decToile(), a = o.haut ? -1 : 1;             // ombre et lumière de tranche
  for (const [col, dx, dy] of [[o.ombre || 'rgba(30,12,40,0.42)', 5 * a, 7 * a], [o.eclat || 'rgba(255,250,225,0.3)', -3.4 * a, -4 * a]]) { s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, W, H); s.fillStyle = col; s.fillRect(0, 0, W, H); s.globalCompositeOperation = 'destination-out'; decTrace(s, w, '#000', dx, dy); k.drawImage(sh, 0, 0, W, H); }
  c.drawImage(cv, 0, 0, W, H); cv.width = sh.width = 0;
}

/* ---------- Textures ---------- */
const decH = (x, y, k) => { const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
function decGrad(c, ...st) { const g = c.createLinearGradient(0, 0, W * 0.55, H); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); c.fillStyle = g; c.fillRect(0, 0, W, H); }
// Grandes nappes douces de couleur
function decNappes(c, r, n, cols, rmin, rmax) { for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, q = rmin + r() * (rmax - rmin), col = cols[Math.floor(r() * cols.length)], g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, col); g.addColorStop(1, transp(col)); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); } }
// Pavés irréguliers : grille de coins déplacés, un bloc bombé par maille. zone(x, y) limite la surface
function decPaves(c, tx, ty, cols, o) {
  o = o || {}; const j = o.jeu === undefined ? 0.26 : o.jeu, gap = o.joint === undefined ? 1.7 : o.joint, z = o.zone || ((x, y) => decDist(x, y) < TILE * 0.72), K = o.k || 1;
  for (let iy = -1; iy < H / ty + 1; iy++) for (let ix = -1; ix < W / tx + 1; ix++) {
    const off = iy % 2 && o.quinconce !== false ? 0.5 : 0, cx = (ix + 0.5 + off) * tx, cy = (iy + 0.5) * ty; if (!z(cx, cy)) continue;
    const V = (i, n) => [(ix + i + off + (decH(ix + i, iy, K + n) - 0.5) * j) * tx, (iy + n + (decH(ix + i, iy + n, K + 5) - 0.5) * j) * ty], Q = [V(0, 0), V(1, 0), V(1, 1), V(0, 1)];
    const mx = (Q[0][0] + Q[1][0] + Q[2][0] + Q[3][0]) / 4, my = (Q[0][1] + Q[1][1] + Q[2][1] + Q[3][1]) / 4, S = (q, d) => q.map(([x, y]) => { const l = Math.hypot(x - mx, y - my) || 1; return [x + (mx - x) / l * d, y + (my - y) / l * d]; }), rond = o.rond === undefined ? 3 : o.rond;
    const forme = (q, dx, dy) => { c.beginPath(); for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = Math.min(0.45, rond / l); c[i ? 'lineTo' : 'moveTo'](a[0] + (b[0] - a[0]) * t + dx, a[1] + (b[1] - a[1]) * t + dy); c.lineTo(b[0] - (b[0] - a[0]) * t + dx, b[1] - (b[1] - a[1]) * t + dy); const n = q[(i + 2) % 4], l2 = Math.hypot(n[0] - b[0], n[1] - b[1]) || 1, t2 = Math.min(0.45, rond / l2); c.quadraticCurveTo(b[0] + dx, b[1] + dy, b[0] + (n[0] - b[0]) * t2 + dx, b[1] + (n[1] - b[1]) * t2 + dy); } c.closePath(); };
    const col = shade(cols[Math.floor(decH(ix, iy, K + 9) * cols.length)], (decH(ix, iy, K + 13) - 0.5) * 0.16), q1 = S(Q, gap);
    forme(q1, 0, 1.6); c.fillStyle = shade(col, -0.42); c.fill(); forme(q1, 0, 0); c.fillStyle = col; c.fill(); forme(S(Q, gap + 2.2), -0.5, -0.8); c.fillStyle = shade(col, 0.17); c.fill();
    if (decH(ix, iy, K + 21) < (o.fente || 0.14)) { c.strokeStyle = shade(col, -0.4); c.lineWidth = 1; c.beginPath(); c.moveTo(mx - tx * 0.2, my - ty * 0.24); c.lineTo(mx - tx * 0.02, my); c.lineTo(mx + tx * 0.16, my + ty * 0.24); c.stroke(); }
    if (o.plus) o.plus(c, mx, my, ix, iy, col);
  }
}
// Planches en travers de la marche, avec poteaux aux virages
function decPlanches(c, cols, o) {
  o = o || {}; const w = TILE * 0.88, lat = (x, y, vert, l, h, i) => { const col = shade(cols[Math.floor(decH(i, 3, o.k || 1) * cols.length)], (decH(i, 5, 2) - 0.5) * 0.2), m = (decH(i, 7, 4) - 0.5) * 3; c.save(); c.translate(x, y); if (vert) c.rotate(Math.PI / 2); roundRect(c, -l / 2, -h / 2 + m, l, h, 1.6); c.fillStyle = shade(col, -0.45); c.fill(); roundRect(c, -l / 2 + 0.5, -h / 2 + m, l - 1.4, h - 0.6, 1.4); c.fillStyle = tkLin(c, -l / 2, 0, l / 2, 0, shade(col, 0.24), col, shade(col, -0.18)); c.fill(); c.strokeStyle = shade(col, -0.34); c.lineWidth = 0.8; c.beginPath(); for (const q of [-0.22, 0.12]) { c.moveTo(l * q, -h / 2 + 4 + m); c.quadraticCurveTo(l * q + 1.5, m, l * q, h / 2 - 5 + m); } if (decH(i, 9, 1) > 0.7) { c.moveTo(1, m + 6); c.arc(0, m + 6, 1.6, 0, 6.3); } c.stroke(); c.fillStyle = 'rgba(30,14,20,0.75)'; for (const q of [-1, 1]) { circle(c, 0, q * (h / 2 - 5) + m, 1.2); c.fill(); } c.restore(); };
  let i = 0; for (const [ax, ay, bx, by] of DEC.segs) { const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, vert = Math.abs(uy) > 0.5; for (let d = -w / 2; d < L + w / 2; d += 10.4) lat(ax + ux * (d + 5), ay + uy * (d + 5), vert, 9.6, w + 2, i++); }
}
// Terre battue : nappes, ornières, cailloux
function decTerre(c, r, base, clair, sombre, o) {
  o = o || {}; c.fillStyle = base; c.fillRect(0, 0, W, H); c.globalAlpha = 0.16; for (const q of [0.76, 0.7, 0.64, 0.58, 0.52, 0.46, 0.4]) decTrace(c, TILE * q, clair); c.globalAlpha = 0.42; for (let i = 0; i < 4200; i++) { const x = r() * W, y = r() * H; if (decDist(x, y) > 34) continue; c.fillStyle = r() < 0.5 ? clair : sombre; c.beginPath(); c.ellipse(x, y, 3 + r() * 9, 1.6 + r() * 4, r() * 3, 0, 6.283); c.fill(); } c.globalAlpha = 1;
  if (o.ornieres !== false) { c.lineCap = 'round'; for (let d = 0; d < PATH_LEN; d += 0.16) for (const k of [-0.17, 0.17]) { if (r() < 0.25) continue; const p = pathSide(d, k + (r() - 0.5) * 0.05); c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(p.dy, p.dx) + (r() - 0.5) * 0.3); c.globalAlpha = 0.22 + r() * 0.2; c.fillStyle = sombre; c.beginPath(); c.ellipse(0, 0, 5 + r() * 5, 1.6 + r() * 1.6, 0, 0, 6.283); c.fill(); c.restore(); } }
  for (let i = 0; i < (o.cailloux || 420); i++) { const x = r() * W, y = r() * H; if (decDist(x, y) > 27) continue; decCaillou(c, x, y, 1.4 + r() * 2.6, r() < 0.5 ? shade(clair, 0.15) : shade(sombre, 0.12)); }
}
function decCaillou(c, x, y, s, col) { c.fillStyle = 'rgba(20,8,30,0.35)'; c.beginPath(); c.ellipse(x + s * 0.3, y + s * 0.45, s * 1.15, s * 0.8, 0, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(x, y, s * 1.15, s * 0.82, 0.2, 0, 6.283); c.fillStyle = col; c.fill(); c.lineWidth = 0.9; c.strokeStyle = 'rgba(42,29,63,0.75)'; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(x - s * 0.35, y - s * 0.28, s * 0.42, s * 0.2, -0.3, 0, 6.283); c.fill(); }
// Milliers de brins courts, tracés par couleur
function decBrins(c, r, n, cols, h, o) { o = o || {}; for (const col of cols) { c.strokeStyle = col; c.lineWidth = o.w || 1.3; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < n / cols.length; i++) { const x = r() * W, y = r() * H; if (decDist(x, y) < TILE * 0.5) continue; const q = h * (0.5 + r() * 0.8), b = (r() - 0.5) * 4, p = ROT ? [q, b] : [b, -q]; c.moveTo(x, y); c.lineTo(x + p[0], y + p[1]); } c.stroke(); } }
// Cases constructibles : damier très léger avec un liseré de lumière
function decCases(c, a, b, lis) { for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { if (isPath(x, y) || isBlocked(x, y)) continue; roundRect(c, x * TILE + 3, y * TILE + 3, TILE - 6, TILE - 6, 11); c.fillStyle = (x + y) % 2 ? a : b; c.fill(); if (lis) { c.strokeStyle = lis; c.lineWidth = 1; c.stroke(); } } }
// Sème des éléments debout, en bouquets, hors route et obstacles : fn(c, q aléatoire, r)
function decSeme(c, r, bouquets, par, fn, o) {
  o = o || {}; const L = []; for (let i = 0; i < bouquets; i++) { const x0 = r() * W, y0 = r() * H, n = 1 + Math.floor(r() * par); for (let j = 0; j < n; j++) { const x = x0 + (r() - 0.5) * 46, y = y0 + (r() - 0.5) * 38; if (decDist(x, y) < TILE * (o.min || 0.58) || !sceneFree(x, y)) continue; L.push([x, y, r()]); } }
  L.sort((a, b) => (ROT ? b[0] - a[0] : a[1] - b[1])); for (const [x, y, q] of L) { upright(c, x, y); fn(c, q, r); c.restore(); }
}
// Le long de la route : éléments debout, un tirage par point
function decLisiere(c, r, off, pas, chance, fn) { const L = []; decBord(off, pas, (x, y, nx, ny) => { if (r() < chance) L.push([x + nx * r() * 3, y + ny * r() * 3, nx, ny, r()]); }); L.sort((a, b) => (ROT ? b[0] - a[0] : a[1] - b[1])); for (const [x, y, nx, ny, q] of L) { upright(c, x, y); fn(c, q, nx, ny, r); c.restore(); } }
// Mare aux bords irréguliers : rive, eau en dégradé, reflets
function decMare(c, x, y, rx, ry, k, sd) {
  const f = (q) => { c.beginPath(); for (let i = 0; i <= 20; i++) { const a = (i % 20) / 20 * 6.283, z = q * (1 + 0.09 * Math.sin(a * 3 + sd) + 0.05 * Math.sin(a * 5 + sd * 2)); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * z, y + Math.sin(a) * ry * z); } c.closePath(); };
  f(1.24); c.fillStyle = k.halo; c.fill(); f(1.09); c.fillStyle = k.rive; c.fill(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(42,29,63,0.55)'; f(1); const g = c.createLinearGradient(x, y - ry, x, y + ry); g.addColorStop(0, shade(k.eau, -0.35)); g.addColorStop(0.4, k.eau); g.addColorStop(1, shade(k.eau, 0.35)); c.fillStyle = g; c.fill(); c.stroke();
  c.save(); f(0.97); c.clip(); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.5; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const yy = y - ry * 0.3 + i * ry * 0.32, xx = x + Math.sin(i * 2.3 + sd) * rx * 0.35; c.beginPath(); c.moveTo(xx - rx * 0.22, yy); c.quadraticCurveTo(xx, yy - 2.4, xx + rx * 0.22, yy); c.stroke(); } c.restore();
}

/* ---------- Petite flore et petits objets ---------- */
function dHerbe(c, col, h, n) { c.lineCap = 'round'; for (const [k, w] of [[INK, 3.2], [col, 1.7]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); for (let i = 0; i < n; i++) { const t = i / (n - 1) - 0.5; c.moveTo(t * 6, 0); c.quadraticCurveTo(t * 8, -h * 0.5, t * h * 1.3, -h * (1 - Math.abs(t) * 0.6)); } c.stroke(); } }
function dFleur(c, col, s, tige, coeur) { if (tige) { c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -tige); c.stroke(); c.strokeStyle = '#4aa844'; c.lineWidth = 1.4; c.stroke(); } const y = -(tige || 0); for (let i = 0; i < 6; i++) { const a = i * 1.047; tkEl(c, Math.cos(a) * s, y + Math.sin(a) * s * 0.85, s * 0.72, s * 0.5, a); inked(c, col, 0.9); } circle(c, 0, y, s * 0.55); inked(c, coeur || '#ffc52e', 0.9); }
function dChampi(c, col, s) { roundRect(c, -s * 0.28, -s * 0.8, s * 0.56, s * 0.9, s * 0.2); inked(c, '#fff0d8', 1); c.beginPath(); c.moveTo(-s, -s * 0.7); c.quadraticCurveTo(-s * 0.8, -s * 1.8, 0, -s * 1.8); c.quadraticCurveTo(s * 0.8, -s * 1.8, s, -s * 0.7); c.quadraticCurveTo(0, -s * 0.4, -s, -s * 0.7); c.closePath(); inked(c, volume(c, 0, -s, s, col), 1.2); c.fillStyle = 'rgba(255,255,255,0.9)'; circle(c, -s * 0.35, -s * 1.2, s * 0.17); c.fill(); circle(c, s * 0.3, -s * 1.1, s * 0.14); c.fill(); }
function dRoche(c, s, col, dessus) { c.fillStyle = 'rgba(20,8,40,0.3)'; tkEl(c, s * 0.25, s * 0.12, s * 1.15, s * 0.42); c.fill(); tkPath(c, [[-s, 0], [-s * 0.8, -s * 0.62], [-s * 0.2, -s * 0.98], [s * 0.5, -s * 0.78], [s, -s * 0.12], [s * 0.8, s * 0.22], [-s * 0.7, s * 0.24]]); inked(c, volume(c, 0, -s * 0.3, s, col, 0.45, -0.35), 1.4); c.fillStyle = 'rgba(255,255,255,0.32)'; tkPath(c, [[-s * 0.72, -s * 0.52], [-s * 0.18, -s * 0.86], [s * 0.05, -s * 0.5], [-s * 0.5, -s * 0.2]]); c.fill(); if (dessus) { c.beginPath(); c.moveTo(-s * 0.84, -s * 0.5); c.quadraticCurveTo(-s * 0.3, -s * 1.3, s * 0.56, -s * 0.72); c.quadraticCurveTo(s * 0.2, -s * 0.5, 0, -s * 0.68); c.quadraticCurveTo(-s * 0.4, -s * 0.34, -s * 0.84, -s * 0.5); c.closePath(); inked(c, dessus, 1.1); } }
function dFougere(c, col, s) { for (const a of [-1, -0.5, 0, 0.5, 1]) { c.save(); c.rotate(a * 0.95); c.beginPath(); c.moveTo(-s * 0.09, 0); c.bezierCurveTo(-s * 0.32, -s * 0.4, -s * 0.16, -s * 0.8, 0, -s * (1.1 - Math.abs(a) * 0.2)); c.bezierCurveTo(s * 0.16, -s * 0.8, s * 0.32, -s * 0.4, s * 0.09, 0); c.closePath(); inked(c, shade(col, a * -0.16), 1.1); c.strokeStyle = shade(col, 0.4); c.lineWidth = 0.9; c.beginPath(); c.moveTo(0, -1); c.lineTo(0, -s * 0.85); c.stroke(); c.restore(); } }
function dEclat(c, h, w, rot, col, halo) { if (halo) glow(c, 0, -h * 0.5, h * 0.9, halo, 0.5); c.save(); c.rotate(rot); tkPath(c, [[-w, 0], [-w * 0.85, -h * 0.7], [0, -h], [w * 0.85, -h * 0.64], [w, 0], [0, w * 0.5]]); inked(c, tkLin(c, -w, 0, w, 0, shade(col, 0.65), col, shade(col, -0.4)), 1.2); c.fillStyle = 'rgba(255,255,255,0.65)'; tkPath(c, [[-w * 0.65, -1], [-w * 0.6, -h * 0.66], [-w * 0.05, -h * 0.9], [-w * 0.18, -1]]); c.fill(); c.restore(); }
function dCrane(c, s) { tkEl(c, 0, -s * 0.8, s, s * 0.86); inked(c, volume(c, 0, -s, s, '#f0e6cc', 0.5), 1.2); roundRect(c, -s * 0.5, -s * 0.3, s, s * 0.5, s * 0.14); inked(c, '#e4d8b8', 1.1); c.fillStyle = INK; tkEl(c, -s * 0.38, -s * 0.76, s * 0.26, s * 0.3); c.fill(); tkEl(c, s * 0.38, -s * 0.76, s * 0.26, s * 0.3); c.fill(); }
function dEtoileMer(c, s, col) { c.save(); c.rotate(0.3); star(c, 0, 0, s); c.lineWidth = 2; inked(c, volume(c, 0, 0, s, col), 1.3); c.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 5; i++) { circle(c, Math.cos(i * 1.257 - 1.57) * s * 0.45, Math.sin(i * 1.257 - 1.57) * s * 0.45, s * 0.09); c.fill(); } c.restore(); }
function dCoquille(c, s, col) { c.beginPath(); c.moveTo(0, s * 0.5); for (let i = 0; i <= 5; i++) { const a = -2.75 + i * 0.47; c.quadraticCurveTo(Math.cos(a - 0.23) * s * 1.25, Math.sin(a - 0.23) * s * 1.15, Math.cos(a) * s, Math.sin(a) * s * 0.9); } c.closePath(); inked(c, volume(c, 0, -s * 0.3, s, col, 0.7), 1.1); c.strokeStyle = 'rgba(120,60,60,0.5)'; c.lineWidth = 0.8; c.beginPath(); for (let i = 0; i < 4; i++) { const a = -2.5 + i * 0.6; c.moveTo(0, s * 0.4); c.lineTo(Math.cos(a) * s * 0.86, Math.sin(a) * s * 0.76); } c.stroke(); }
const decHalo = (c, x, y, rr, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, col); g.addColorStop(1, transp(col)); c.globalAlpha = a === undefined ? 1 : a; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1; };
const decRayons = (c, col, x0, y0, n) => { c.save(); c.translate(x0, y0); for (let i = 0; i < n; i++) { const a = 0.25 + i * (1.1 / n), L = W * 1.3; const g = c.createLinearGradient(0, 0, Math.cos(a) * L * 0.7, Math.sin(a) * L * 0.7); g.addColorStop(0, col); g.addColorStop(1, transp(col)); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * L, Math.sin(a) * L); c.lineTo(Math.cos(a + 0.055 + (i % 2) * 0.03) * L, Math.sin(a + 0.055 + (i % 2) * 0.03) * L); c.closePath(); c.fill(); } c.restore(); };

/* =====================================================================
   LES 13 MONDES
   ===================================================================== */
const DECO = {
  /* ---- Prairie : pré fleuri, chemin de terre bordé de pierres ---- */
  grass: {
    sol(c, r) {
      decGrad(c, '#93d964', '#6fc252', '#4c9f47'); decNappes(c, r, 40, ['rgba(214,255,140,0.32)', 'rgba(36,118,62,0.26)', 'rgba(150,222,96,0.3)'], 60, 190);
      decBrins(c, r, 5200, ['#5fb04a', '#8fdc62', '#3f8f42', '#a8ea78'], 7); decCases(c, 'rgba(255,255,255,0.09)', 'rgba(20,90,40,0.07)', 'rgba(255,255,255,0.1)');
      decSeme(c, r, 90, 5, (k, q) => { if (q < 0.34) dHerbe(k, q < 0.17 ? '#4da646' : '#7fce55', 9 + q * 8, 4); else if (q < 0.5) dFleur(k, '#ffffff', 2.7, 5); else if (q < 0.62) dFleur(k, '#ff8fbf', 2.7, 6, '#fff2a0'); else if (q < 0.74) dFleur(k, '#8fb8ff', 2.5, 5, '#ffffff'); else if (q < 0.84) dFleur(k, '#ffd84a', 2.6, 5, '#ff9a2e'); else if (q < 0.91) dRoche(k, 5 + q * 3, '#aeb8c8', '#74bf50'); else if (q < 0.96) dChampi(k, '#f04a4a', 5); else dFougere(k, '#4fae48', 12); });
    },
    chemin(c, r) { decRoute(c, TILE * 0.88, (k) => { decTerre(k, r, '#c98f56', '#e8bd83', '#a8703f'); }, { encre: '#5a3a2a' }); },
    bord(c, r) { decLisiere(c, r, TILE * 0.47, 11, 0.42, (k, q) => { k.scale(0.8, 0.8); dRoche(k, 5.4 + q * 4.6, q < 0.5 ? '#c4ccd8' : '#a8b0c2', q > 0.78 ? '#74bf50' : null); }); decLisiere(c, r, TILE * 0.5, 7, 0.62, (k, q) => { if (q < 0.86) dHerbe(k, q < 0.4 ? '#4fa845' : '#83d458', 8 + q * 6, 4); else dFleur(k, q < 0.93 ? '#ffffff' : '#ffb0d4', 2.6, 6); }); },
    lumiere(c) { decHalo(c, 0, 0, W * 0.9, 'rgba(255,246,180,0.42)'); decRayons(c, 'rgba(255,250,200,0.12)', -40, -60, 5); vignette(c, 'rgba(8,56,50,0.36)'); },
  },

  /* ---- Désert : dunes, route de terre cuite ensablée ---- */
  sand: {
    sol(c, r) {
      decGrad(c, '#fbe0a0', '#f0c272', '#d99a52'); decNappes(c, r, 30, ['rgba(255,244,200,0.4)', 'rgba(196,112,44,0.2)'], 80, 220);
      for (let i = 0; i < 16; i++) { const x = r() * W, y = r() * H, L = 130 + r() * 200, h = 16 + r() * 18; c.beginPath(); c.moveTo(x - L / 2, y); c.bezierCurveTo(x - L * 0.2, y - h * 1.6, x + L * 0.1, y - h * 1.2, x + L / 2, y + h * 0.4); c.bezierCurveTo(x + L * 0.15, y - h * 0.1, x - L * 0.1, y + h * 0.5, x - L / 2, y); const g = c.createLinearGradient(x, y - h, x, y + h * 0.5); g.addColorStop(0, 'rgba(255,248,214,0.6)'); g.addColorStop(1, 'rgba(190,112,46,0.28)'); c.fillStyle = g; c.fill(); }
      c.lineCap = 'round'; for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H, L = 18 + r() * 44; c.strokeStyle = i % 2 ? 'rgba(176,104,40,0.3)' : 'rgba(255,250,220,0.6)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + L * 0.3, y - 4, x + L * 0.6, y + 4, x + L, y); c.stroke(); }
      decCases(c, 'rgba(255,255,255,0.12)', 'rgba(160,80,20,0.05)', 'rgba(255,255,255,0.13)');
      decSeme(c, r, 46, 4, (k, q) => { if (q < 0.4) dRoche(k, 4.4 + q * 8, q < 0.2 ? '#d09258' : '#b87844'); else if (q < 0.66) dHerbe(k, '#b8a04c', 10, 4); else if (q < 0.76) { k.scale(0.9, 0.9); dCrane(k, 5); } else if (q < 0.9) { for (const [x, h] of [[-4, 8], [4, 7], [0, 11]]) { roundRect(k, x - 2.4, -h, 4.8, h, 2.4); inked(k, '#5ab85a', 1.1); } k.save(); k.translate(0, -11); dFleur(k, '#ff7aa8', 1.8); k.restore(); } else { hrTrait(k, 1.6, '#f4e8cc', () => { k.moveTo(-6, 0); k.lineTo(6, -3); }); circle(k, -6, 0, 1.8); inked(k, '#f4e8cc', 0.9); circle(k, 6, -3, 1.8); inked(k, '#f4e8cc', 0.9); } });
    },
    chemin(c, r) { decRoute(c, TILE * 0.86, (k) => { k.fillStyle = '#8a4a26'; k.fillRect(0, 0, W, H); decPaves(k, 21, 17, ['#e89a5e', '#d9834a', '#f2b07a', '#cf7844'], { jeu: 0.13, fente: 0.26, plus: (z, x, y, ix, iy, col) => { if (decH(ix, iy, 40) > 0.93) { z.strokeStyle = shade(col, -0.42); z.lineWidth = 1.3; z.beginPath(); z.arc(x, y, 4, 0, 4.6); z.arc(x, y, 1.8, 4.6, 8); z.stroke(); } } }); for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H, d = decDist(x, y); if (d > 34 || d < 14) continue; k.fillStyle = 'rgba(248,214,142,' + (0.35 + r() * 0.5) + ')'; k.beginPath(); k.ellipse(x, y, 5 + r() * 11, 2.6 + r() * 4, r() * 3, 0, 6.283); k.fill(); } }, { encre: '#6a3418' }); },
    bord(c, r) { decLisiere(c, r, TILE * 0.465, 17, 0.8, (k, q) => { const w = 6 + q * 3, h = 7 + q * 4; roundRect(k, -w / 2 - 1, -h + 3, w + 2, h, 2); inked(k, tkLin(k, -w / 2, 0, w / 2, 0, '#ffd49a', '#d98e52', '#9a5228'), 1.3); k.fillStyle = 'rgba(255,240,200,0.6)'; k.fillRect(-w / 2 + 1, -h + 4, w - 2, 1.8); }); decLisiere(c, r, TILE * 0.54, 13, 0.34, (k, q) => { k.fillStyle = 'rgba(250,220,150,0.95)'; tkEl(k, 0, 0, 10 + q * 9, 4 + q * 3); k.fill(); k.strokeStyle = 'rgba(180,110,46,0.4)'; k.lineWidth = 1; k.beginPath(); k.ellipse(0, 0, 10 + q * 9, 4 + q * 3, 0, 0.2, 2.9); k.stroke(); }); },
    lumiere(c) { decHalo(c, W, 0, W * 0.95, 'rgba(255,240,176,0.5)'); vignette(c, 'rgba(132,48,8,0.34)'); },
  },

  /* ---- Glacier : neige épaisse, glace vive, congères ---- */
  ice: {
    sol(c, r) {
      decGrad(c, '#f4fbff', '#d2e8fa', '#a2c8ec'); decNappes(c, r, 34, ['rgba(255,255,255,0.7)', 'rgba(110,170,226,0.28)', 'rgba(190,224,250,0.5)'], 60, 180);
      for (let i = 0; i < 9; i++) { const x = r() * W, y = r() * H; if (decDist(x, y) < 70 || !sceneFree(x, y)) continue; const rx = 30 + r() * 34, ry = 15 + r() * 14; decMare(c, x, y, rx, ry, { halo: 'rgba(255,255,255,0.75)', rive: '#ffffff', eau: '#7fc4f0' }, i); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - rx * 0.6, y - ry * 0.2); c.lineTo(x - rx * 0.1, y + ry * 0.1); c.lineTo(x + rx * 0.2, y - ry * 0.4); c.moveTo(x - rx * 0.1, y + ry * 0.1); c.lineTo(x + rx * 0.3, y + ry * 0.5); c.stroke(); }
      for (let i = 0; i < 30; i++) { const x = r() * W, y = r() * H, L = 50 + r() * 90; c.beginPath(); c.moveTo(x - L / 2, y); c.quadraticCurveTo(x, y - 16 - r() * 10, x + L / 2, y); c.quadraticCurveTo(x, y + 6, x - L / 2, y); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fill(); c.strokeStyle = 'rgba(120,170,220,0.4)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x - L / 2, y); c.quadraticCurveTo(x, y + 6, x + L / 2, y); c.stroke(); }
      decCases(c, 'rgba(255,255,255,0.22)', 'rgba(70,130,200,0.06)', 'rgba(255,255,255,0.3)');
      decSeme(c, r, 44, 4, (k, q) => { if (q < 0.4) dRoche(k, 4.6 + q * 8, '#8fa6c4', '#ffffff'); else if (q < 0.7) { dEclat(k, 8 + q * 8, 2.4, -0.3, '#8ad4ff'); dEclat(k, 11 + q * 6, 2.8, 0.18, '#aee6ff'); } else if (q < 0.86) { dHerbe(k, '#a8c4dc', 9, 3); } else { k.fillStyle = 'rgba(80,130,190,0.35)'; for (let i = 0; i < 4; i++) { tkEl(k, i * 7 - 10, (i % 2) * 4, 2, 3); k.fill(); } } });
    },
    chemin(c, r) { decRoute(c, TILE * 0.86, (k) => { k.fillStyle = '#5f9cd0'; k.fillRect(0, 0, W, H); decPaves(k, 27, 22, ['#a9d6f4', '#8fc6ee', '#c4e6fa', '#9accf0'], { jeu: 0.34, rond: 2, joint: 1.3, fente: 0.4 }); decTrace(k, TILE * 0.3, 'rgba(255,255,255,0.22)', -5, -6); for (let i = 0; i < 300; i++) { const x = r() * W, y = r() * H, d = decDist(x, y); if (d > 34 || d < 17) continue; k.fillStyle = 'rgba(255,255,255,0.8)'; k.beginPath(); k.ellipse(x, y, 4 + r() * 9, 2.4 + r() * 4, 0, 0, 6.283); k.fill(); } }, { encre: '#34558c', ombre: 'rgba(20,60,130,0.4)' }); },
    bord(c, r) { const N = []; decBord(TILE * 0.5, 7, (x, y, nx, ny) => N.push([x + nx * r() * 5, y + ny * r() * 5, 5 + r() * 9])); for (const [x, y, q] of N) { tkEl(c, x, y + 2, q + 2.6, q * 0.62 + 2.4); c.fillStyle = 'rgba(70,120,190,0.55)'; c.fill(); } for (const [x, y, q] of N) { tkEl(c, x, y, q + 1.4, q * 0.62 + 1); c.fillStyle = tkLin(c, x, y - q * 0.6, x, y + q * 0.7, '#ffffff', '#ffffff', '#bcd9f2'); c.fill(); } decLisiere(c, r, TILE * 0.53, 40, 0.4, (k, q) => { dEclat(k, 11 + q * 9, 3, -0.25, '#7fd0ff'); dEclat(k, 8 + q * 7, 2.4, 0.35, '#b4ecff'); }); },
    lumiere(c) { const g = c.createLinearGradient(0, 0, 0, H * 0.6); g.addColorStop(0, 'rgba(140,255,216,0.2)'); g.addColorStop(1, 'rgba(140,255,216,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); vignette(c, 'rgba(40,96,190,0.3)'); },
  },

  /* ---- Volcan : basalte, rivières de lave, dalles aux joints ardents ---- */
  lava: {
    sol(c, r) {
      decGrad(c, '#5a3a3e', '#43282e', '#2a171e'); decPaves(c, 58, 50, ['#4a3036', '#54383c', '#3f282e'], { jeu: 0.36, joint: 2.6, rond: 5, fente: 0.4, zone: () => true, k: 3 }); decNappes(c, r, 26, ['rgba(255,96,30,0.2)', 'rgba(14,4,10,0.4)', 'rgba(120,60,60,0.24)'], 70, 200);
      // rivières et lacs de lave
      for (let i = 0; i < 9; i++) { let x = r() * W, y = r() * H, a = r() * 6; const P = [[x, y]]; for (let j = 0; j < 9; j++) { a += (r() - 0.5) * 1.2; x += Math.cos(a) * 22; y += Math.sin(a) * 18; P.push([x, y]); } const t = (w, k) => { c.strokeStyle = k; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); P.forEach((q, n) => c[n ? 'lineTo' : 'moveTo'](q[0], q[1])); c.stroke(); }; c.globalAlpha = 0.3; t(24, '#ff5a1a'); c.globalAlpha = 1; t(11, '#1c0a10'); t(7.4, '#f2481a'); t(4.4, '#ff9a2a'); t(1.6, '#fff0a0'); }
      for (let i = 0; i < 7; i++) { const x = r() * W, y = r() * H; if (decDist(x, y) < 76 || !sceneFree(x, y)) continue; glow(c, x, y, 70, '#ff5a1a', 0.5); decMare(c, x, y, 20 + r() * 16, 11 + r() * 9, { halo: 'rgba(28,8,12,0.75)', rive: '#5a2a26', eau: '#ff7a1e' }, i); }
      decCases(c, 'rgba(255,190,140,0.07)', 'rgba(0,0,0,0.12)', 'rgba(255,170,120,0.09)');
      decSeme(c, r, 40, 4, (k, q) => { if (q < 0.5) dRoche(k, 5 + q * 7, '#5c4650'); else if (q < 0.78) { dEclat(k, 12 + q * 6, 3, -0.2, '#3a2a48'); dEclat(k, 8 + q * 5, 2.6, 0.3, '#4c3860'); } else if (q < 0.9) { dRoche(k, 7, '#5c4650'); glow(k, 0, -3, 10, '#ff6a1a', 0.7); hrTrait(k, 0.8, '#ffb04a', () => { k.moveTo(-2, -5); k.lineTo(0, -2); k.lineTo(-1, 1); }); } else dCrane(k, 5); });
    },
    chemin(c, r) { decRoute(c, TILE * 0.86, (k) => { k.fillStyle = '#ff6a1a'; k.fillRect(0, 0, W, H); decTrace(k, TILE * 0.5, '#ffb03a'); decPaves(k, 24, 21, ['#6c5a66', '#5c4a58', '#7a6672', '#544250'], { jeu: 0.24, joint: 1.9, rond: 4, fente: 0.2 }); for (let i = 0; i < 80; i++) { const x = r() * W, y = r() * H; if (decDist(x, y) < 26) glow(k, x, y, 13, '#ff7a1a', 0.28); } }, { encre: '#1a0a12', ombre: 'rgba(12,2,8,0.6)', eclat: 'rgba(255,140,60,0.35)' }); },
    bord(c, r) { decLisiere(c, r, TILE * 0.485, 13, 0.85, (k, q) => { k.scale(0.9, 0.9); dRoche(k, 5 + q * 5, q < 0.5 ? '#4e3a44' : '#5e4852'); if (q > 0.72) { glow(k, 0, 0, 11, '#ff6a1a', 0.6); } }); decLisiere(c, r, TILE * 0.55, 46, 0.45, (k, q) => { dEclat(k, 15 + q * 9, 3.6, -0.25, '#33243e'); dEclat(k, 11 + q * 6, 3, 0.3, '#46345a'); }); },
    lumiere(c) { decHalo(c, W * 0.4, H * 1.1, W * 0.8, 'rgba(255,92,24,0.32)'); vignette(c, 'rgba(12,0,6,0.55)'); },
    vie(c, t) { for (const k of SCENE.cracks) { const a = 0.45 + Math.sin(t * 1.6 + k.ph) * 0.35; for (let i = 1; i < k.pts.length; i += 2) glow(c, k.pts[i][0], k.pts[i][1], 16, '#ff7a1a', a * 0.5); } },
  },

  /* ---- Jungle : sous-bois dense, dalles moussues, racines ---- */
  jungle: {
    sol(c, r) {
      decGrad(c, '#3f9a48', '#2a7a3e', '#175034'); decNappes(c, r, 40, ['rgba(130,220,80,0.26)', 'rgba(4,46,28,0.36)', 'rgba(60,150,70,0.3)'], 60, 190); decBrins(c, r, 4600, ['#2f8a3e', '#5fc04e', '#1f6a34', '#8ade5a'], 8, { w: 1.5 });
      for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * H; c.save(); c.translate(x, y); c.rotate(r() * 6); c.globalAlpha = 0.35; tkEl(c, 0, 0, 15 + r() * 10, 6); c.fillStyle = r() < 0.5 ? '#0f4a2c' : '#4fae4a'; c.fill(); c.restore(); } decCases(c, 'rgba(255,255,180,0.07)', 'rgba(0,40,20,0.12)', 'rgba(220,255,160,0.09)');
      decSeme(c, r, 90, 5, (k, q) => { if (q < 0.36) dFougere(k, q < 0.18 ? '#3fa84a' : '#6fce4e', 11 + q * 14); else if (q < 0.56) dHerbe(k, '#5fc850', 11, 5); else if (q < 0.68) dFleur(k, '#ff5a9a', 3.4, 8, '#ffe06a'); else if (q < 0.76) dFleur(k, '#c07aff', 3.2, 7, '#ffffff'); else if (q < 0.88) dRoche(k, 5 + q * 4, '#7f8f78', '#5fb84a'); else dChampi(k, q < 0.94 ? '#4ab8ff' : '#ff8a3a', 6); });
    },
    chemin(c, r) { decRoute(c, TILE * 0.88, (k) => { decTerre(k, r, '#6a4c2e', '#866240', '#4a3420', { ornieres: false, cailloux: 160 }); decPaves(k, 25, 22, ['#a8a890', '#949680', '#b8b89c'], { jeu: 0.3, joint: 3.4, rond: 7, fente: 0.34, plus: (z, x, y, ix, iy) => { const h = decH(ix, iy, 31); if (h > 0.55) { z.fillStyle = '#6fb84a'; z.beginPath(); z.ellipse(x + (h - 0.7) * 14, y - 5 + h * 6, 4 + h * 5, 2.6 + h * 2, h * 3, 0, 6.283); z.fill(); z.fillStyle = 'rgba(190,240,120,0.6)'; z.beginPath(); z.ellipse(x + (h - 0.7) * 14 - 1, y - 6 + h * 6, 2 + h * 2, 1.4, h * 3, 0, 6.283); z.fill(); } } }); }, { encre: '#2c2016' }); },
    bord(c, r) { decLisiere(c, r, TILE * 0.49, 58, 0.5, (k, q, nx) => { for (const [w, col] of [[7, INK], [4.4, '#7a5636'], [1.2, '#b08a5a']]) { k.strokeStyle = col; k.lineWidth = w; k.lineCap = 'round'; k.beginPath(); k.moveTo(-16, 4); k.bezierCurveTo(-8, -9, 4, 8, 17 * (nx < 0 ? -1 : 1), -3); k.stroke(); } }); decLisiere(c, r, TILE * 0.5, 9, 0.66, (k, q) => { if (q < 0.5) dFougere(k, q < 0.25 ? '#46b04c' : '#79d452', 10 + q * 8); else if (q < 0.9) dHerbe(k, '#5cc44e', 12, 5); else dFleur(k, '#ff6aa8', 3.2, 6); }); },
    lumiere(c) { decRayons(c, 'rgba(236,255,170,0.15)', W * 0.12, -60, 6); vignette(c, 'rgba(0,30,20,0.55)'); },
  },

  /* ---- Plage : sable clair, lagons, ponton de bois ---- */
  beach: {
    sol(c, r) {
      decGrad(c, '#fff2c4', '#fbe0a0', '#f0c67e'); decNappes(c, r, 30, ['rgba(255,255,236,0.55)', 'rgba(214,150,80,0.2)'], 70, 200);
      const m = (y0, s) => { for (const [d, k] of [[30, 'rgba(255,255,255,0.0)'], [24, '#ecd49a'], [17, '#ffffff'], [13, '#8ae4ee'], [6, '#4cc4e6'], [-4, '#2aa0d8']]) { c.fillStyle = k; c.beginPath(); c.moveTo(-10, y0 + s * d); for (let x = -10; x <= W + 10; x += 12) c.lineTo(x, y0 - s * -d + Math.sin(x * 0.028 + s) * 6 + Math.sin(x * 0.071) * 2.4); c.lineTo(W + 10, y0 - s * 60); c.lineTo(-10, y0 - s * 60); c.closePath(); if (d < 30) c.fill(); } }; if (!ROT) { m(-4, 1); m(H + 4, -1); }
      for (let i = 0; i < 240; i++) { const x = r() * W, y = r() * H, L = 14 + r() * 34; c.strokeStyle = i % 2 ? 'rgba(200,138,72,0.26)' : 'rgba(255,255,255,0.6)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L / 2, y - 4, x + L, y); c.stroke(); } for (const q of SCENE.pools) if (decDist(q.x, q.y) > 74) decMare(c, q.x, q.y, q.rx, q.ry, { halo: 'rgba(226,186,116,0.55)', rive: '#fffbe8', eau: '#3fc0e4' }, q.ph); decCases(c, 'rgba(255,255,255,0.16)', 'rgba(190,120,50,0.05)', 'rgba(255,255,255,0.2)');
      decSeme(c, r, 50, 4, (k, q) => { if (q < 0.22) dCoquille(k, 4.6, q < 0.11 ? '#ffc4d4' : '#fff0dc'); else if (q < 0.4) dEtoileMer(k, 6, q < 0.3 ? '#ff7a5a' : '#ffb04a'); else if (q < 0.66) dHerbe(k, '#8abf5a', 11, 5); else if (q < 0.88) dRoche(k, 4.4 + q * 4, '#c0b6a4'); else { circle(k, 0, -5, 5.4); inked(k, '#ffffff', 1.3); k.save(); circle(k, 0, -5, 5); k.clip(); k.fillStyle = '#ff5a6a'; tkPath(k, [[0, -5], [-6, -12], [1, -12]]); k.fill(); k.fillStyle = '#4ab4ff'; tkPath(k, [[0, -5], [7, -5], [4, 2]]); k.fill(); k.restore(); } });
    },
    chemin(c, r) { decRoute(c, TILE * 0.88, (k) => { k.fillStyle = '#5e3a22'; k.fillRect(0, 0, W, H); decPlanches(k, ['#dba268', '#cb8f56', '#e8b67c', '#bf8450']); }, { haut: 6, tranche: '#7a4c2c', ombre: 'rgba(60,24,10,0.3)' }); void r; },
    bord(c) { decPoteaux(c, '#b87a48', '#f6e6bc', 32); },
    lumiere(c) { decHalo(c, W * 0.85, 0, W * 0.8, 'rgba(255,255,226,0.55)'); vignette(c, 'rgba(20,120,170,0.24)'); },
    vie(c, t) { for (const q of SCENE.pools) { if (decDist(q.x, q.y) <= 74) continue; const a = 0.35 + Math.sin(t * 2 + q.ph) * 0.3; flare(c, q.x + Math.sin(q.ph * 3) * q.rx * 0.4, q.y - q.ry * 0.2, 7 * a + 1, '#ffffff', 0.3, 4); } },
  },

  /* ---- Cirque : piste étoilée, tapis rouge et ampoules ---- */
  circus: {
    sol(c, r) {
      decGrad(c, '#7c3fb4', '#5a2a94', '#38186a'); c.save(); c.translate(W / 2, H / 2); for (let i = 0; i < 28; i++) { c.rotate(6.283 / 28); if (i % 2) { c.fillStyle = 'rgba(255,150,220,0.12)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, -W * 0.112); c.lineTo(W, W * 0.112); c.closePath(); c.fill(); } } c.scale(1, 0.72); for (const [q, w, k] of [[0.5, 15, 'rgba(255,208,90,0.32)'], [0.46, 3, 'rgba(255,240,190,0.4)'], [0.3, 7, 'rgba(255,208,90,0.22)']]) { circle(c, 0, 0, W * q); c.strokeStyle = k; c.lineWidth = w; c.stroke(); } c.restore();
      decNappes(c, r, 20, ['rgba(255,140,220,0.16)', 'rgba(24,6,64,0.32)'], 80, 190); decCases(c, 'rgba(255,220,255,0.1)', 'rgba(20,0,60,0.12)', 'rgba(255,220,255,0.14)');
      decSeme(c, r, 80, 6, (k, q) => { const cs = ['#ffd23f', '#ff5a8a', '#4ab4ff', '#5ae08a', '#ffffff'], col = cs[Math.floor(q * 25) % 5]; if (q < 0.7) { k.rotate(q * 40); if (q < 0.4) { roundRect(k, -2.6, -1.2, 5.2, 2.4, 0.8); inked(k, col, 0.7); } else { k.strokeStyle = col; k.lineWidth = 1.8; k.lineCap = 'round'; k.beginPath(); k.moveTo(-6, 0); k.quadraticCurveTo(-3, -6, 0, 0); k.quadraticCurveTo(3, 6, 6, 0); k.stroke(); } } else if (q < 0.86) { star(k, 0, 0, 3.4 + q * 2); inked(k, col, 0.9); } else if (q < 0.94) { tkPath(k, [[-5, -9], [5, -9], [3.6, 0], [-3.6, 0]]); inked(k, '#ffffff', 1.1); k.fillStyle = '#e8344e'; k.fillRect(-3.4, -8.4, 2, 8); k.fillRect(1, -8.4, 2, 8); for (const [x, y] of [[-3, -10], [0, -11.4], [3, -10], [-1, -9.4]]) { circle(k, x, y, 2.2); inked(k, '#fff2c0', 0.8); } } else { circle(k, 0, -4, 4.6); inked(k, volume(k, 0, -4, 4.6, col), 1.2); } });
    },
    chemin(c, r) { decRoute(c, TILE * 0.88, (k) => { k.fillStyle = '#f2b632'; k.fillRect(0, 0, W, H); decTrace(k, TILE * 0.8, '#8a1430'); decTrace(k, TILE * 0.76, '#d4264a'); decTrace(k, TILE * 0.5, '#e63c5c'); k.globalAlpha = 0.5; for (let i = 0; i < 1500; i++) { const x = r() * W, y = r() * H; if (decDist(x, y) > 26) continue; k.fillStyle = r() < 0.5 ? '#ff7a90' : '#a81a3a'; k.fillRect(x, y, 2.4, 1); } k.globalAlpha = 1; for (let d = 0.5; d < PATH_LEN; d += 1) { const p = pathSide(d, 0); star(k, p.x, p.y, 7.4); k.fillStyle = '#a81a3a'; k.fill(); star(k, p.x - 0.6, p.y - 1, 6); k.fillStyle = '#ffd24a'; k.fill(); } decTrace(k, TILE * 0.66, 'rgba(0,0,0,0)'); }, { haut: 4, tranche: '#7a1230', ombre: 'rgba(60,0,30,0.3)' }); },
    bord(c) { decBord(TILE * 0.455, 15, (x, y, nx, ny, i) => { const col = ['#fff2b0', '#ffd24a', '#ff9ac0', '#9ae4ff'][i % 4]; glow(c, x, y, 13, i % 4 < 2 ? '#ffc24a' : col, 0.75); circle(c, x, y, 2.9); inked(c, col, 1.2); circle(c, x - 0.8, y - 0.9, 0.9); c.fillStyle = '#fff'; c.fill(); }); },
    lumiere(c) { for (const [x, k] of [[0.18, 'rgba(255,230,150,0.2)'], [0.5, 'rgba(255,170,230,0.18)'], [0.82, 'rgba(150,210,255,0.18)']]) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, k); g.addColorStop(1, transp(k)); c.fillStyle = g; c.beginPath(); c.moveTo(W * x - 14, -10); c.lineTo(W * x + 14, -10); c.lineTo(W * x + 130, H); c.lineTo(W * x - 130, H); c.closePath(); c.fill(); } vignette(c, 'rgba(20,0,50,0.5)'); },
  },

  /* ---- Marécage : eaux vertes, vieille passerelle moussue ---- */
  swamp: {
    sol(c, r) {
      decGrad(c, '#5e7444', '#42593a', '#26382c'); decNappes(c, r, 36, ['rgba(150,180,80,0.24)', 'rgba(10,24,18,0.42)', 'rgba(70,110,70,0.3)'], 60, 180); decBrins(c, r, 3000, ['#5f7a3e', '#87a24c', '#3a5432'], 8);
      for (const q of SCENE.ponds) decMare(c, q.x, q.y, q.rx * 1.12, q.ry * 1.12, { halo: 'rgba(22,34,20,0.5)', rive: '#6a6a3c', eau: '#4c8a64' }, q.ph); for (const q of SCENE.ponds) for (let i = 0; i < 4; i++) { const a = q.ph + i * 1.7, x = q.x + Math.cos(a) * q.rx * 0.6, y = q.y + Math.sin(a) * q.ry * 0.55, s = 4 + (i % 2) * 2.4; c.beginPath(); c.ellipse(x, y, s, s * 0.6, 0, a, a + 5.6); c.lineTo(x, y); c.closePath(); inked(c, i % 2 ? '#6fb84e' : '#8fd05a', 1); if (i === 1) { c.save(); c.translate(x, y - 2); dFleur(c, '#ffc0e0', 2.4); c.restore(); } }
      decCases(c, 'rgba(230,255,170,0.07)', 'rgba(0,16,10,0.12)', 'rgba(230,255,170,0.08)');
      decSeme(c, r, 64, 5, (k, q) => { if (q < 0.4) dHerbe(k, q < 0.2 ? '#7f9a46' : '#a0b458', 12 + q * 10, 5); else if (q < 0.62) { for (const x of [-4, 0, 4]) { hrTrait(k, 1.3, '#7a9a46', () => { k.moveTo(x, 0); k.quadraticCurveTo(x * 1.2, -9, x * 1.4, -17 + Math.abs(x)); }); roundRect(k, x * 1.4 - 1.9, -21 + Math.abs(x), 3.8, 8, 1.9); inked(k, '#8a5a34', 1); } } else if (q < 0.78) dRoche(k, 5 + q * 4, '#6f7a62', '#7fa84a'); else if (q < 0.92) { glow(k, 0, -6, 12, '#a6ff6a', 0.4); dChampi(k, '#b4d84a', 6); } else dCrane(k, 5); });
    },
    chemin(c, r) { decRoute(c, TILE * 0.86, (k) => { k.fillStyle = '#231c16'; k.fillRect(0, 0, W, H); decPlanches(k, ['#8a7454', '#786448', '#9a8460', '#6a5840'], { k: 4 }); for (let i = 0; i < 320; i++) { const x = r() * W, y = r() * H; if (decDist(x, y) > 28) continue; k.fillStyle = r() < 0.5 ? 'rgba(110,150,60,0.8)' : 'rgba(150,190,80,0.7)'; k.beginPath(); k.ellipse(x, y, 2 + r() * 6, 1.4 + r() * 2.6, r() * 3, 0, 6.283); k.fill(); } }, { haut: 6, tranche: '#3c3022', ombre: 'rgba(10,10,6,0.36)' }); },
    bord(c, r) { decPoteaux(c, '#7a6446', '#8a7a4a', 40, '#7fa84a'); decLisiere(c, r, TILE * 0.55, 17, 0.5, (k, q) => dHerbe(k, q < 0.5 ? '#8aa44c' : '#6a8440', 11 + q * 8, 5)); },
    lumiere(c) { decHalo(c, W * 0.7, H * 0.2, W * 0.5, 'rgba(210,255,150,0.16)'); vignette(c, 'rgba(6,20,16,0.6)', 0.42); },
    vie(c, t) { for (const q of SCENE.ponds) { const k = (t * 0.4 + q.ph) % 1; c.strokeStyle = 'rgba(220,255,200,' + (0.5 - k * 0.5) + ')'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(q.x, q.y, q.rx * (0.25 + k * 0.6), q.ry * (0.25 + k * 0.6), 0, 0, 6.283); c.stroke(); } },
  },

  /* ---- Savane : herbes d'or, piste de terre rouge craquelée ---- */
  savanna: {
    sol(c, r) {
      decGrad(c, '#f4cc72', '#dfa650', '#b87838'); decNappes(c, r, 34, ['rgba(255,236,150,0.36)', 'rgba(140,70,24,0.24)', 'rgba(170,170,70,0.24)'], 70, 200); decBrins(c, r, 5600, ['#c89638', '#f0cc68', '#a87a2e', '#d8b84a'], 9, { w: 1.4 }); decCases(c, 'rgba(255,255,220,0.1)', 'rgba(110,50,10,0.07)', 'rgba(255,250,210,0.12)');
      decSeme(c, r, 90, 5, (k, q) => { if (q < 0.52) dHerbe(k, ['#e0b440', '#c89430', '#f4d468'][Math.floor(q * 6) % 3], 13 + q * 12, 6); else if (q < 0.7) dRoche(k, 5 + q * 5, '#c0844e'); else if (q < 0.82) dFleur(k, '#ff8a4a', 2.8, 7, '#ffe27a'); else if (q < 0.93) { dHerbe(k, '#8a9a3e', 9, 4); } else { k.scale(1.1, 1.1); dCrane(k, 5); for (const s of [-1, 1]) hrTrait(k, 1.4, '#f4ecd4', () => { k.moveTo(s * 4, -6); k.quadraticCurveTo(s * 10, -7, s * 10, -13); }); } });
    },
    chemin(c, r) { decRoute(c, TILE * 0.88, (k) => { k.fillStyle = '#8a4224'; k.fillRect(0, 0, W, H); decPaves(k, 23, 20, ['#cc7a48', '#c06c3c', '#d88a56'], { jeu: 0.42, joint: 1.1, rond: 3, fente: 0.2 }); decTrace(k, TILE * 0.36, 'rgba(240,170,110,0.32)'); for (let i = 0; i < 240; i++) { const x = r() * W, y = r() * H; if (decDist(x, y) < 27) decCaillou(k, x, y, 1.2 + r() * 2, r() < 0.5 ? '#eab082' : '#a85a34'); } }, { encre: '#5a2816' }); },
    bord(c, r) { decLisiere(c, r, TILE * 0.49, 8, 0.72, (k, q) => { if (q < 0.9) dHerbe(k, ['#e8c050', '#cc9834', '#f6da74'][Math.floor(q * 9) % 3], 11 + q * 9, 5); else dRoche(k, 6, '#b87c4a'); }); },
    lumiere(c) { decHalo(c, W, H * 0.1, W * 0.9, 'rgba(255,224,130,0.5)'); vignette(c, 'rgba(120,34,6,0.38)'); },
  },

  /* ---- Cité des Nuages : mer de nuages, voie de marbre et d'or ---- */
  sky: {
    sol(c, r) {
      const g = c.createLinearGradient(0, 0, W * 0.2, H); g.addColorStop(0, '#5fb0f0'); g.addColorStop(0.5, '#9ad4fa'); g.addColorStop(1, '#ffe6d8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const nuage = (x, y, s, a) => { const L = [[-1.5, 0.15, 0.55], [-0.8, -0.2, 0.75], [0, -0.45, 0.95], [0.85, -0.2, 0.78], [1.6, 0.15, 0.52], [0, 0.25, 1], [-0.8, 0.25, 0.7], [0.8, 0.25, 0.7]]; c.globalAlpha = a; c.fillStyle = '#8ab8e8'; for (const [dx, dy, q] of L) { circle(c, x + dx * s, y + dy * s + s * 0.16, q * s); c.fill(); } for (const [dx, dy, q] of L) { circle(c, x + dx * s, y + dy * s, q * s); c.fillStyle = tkLin(c, 0, y - s, 0, y + s, '#ffffff', '#ffffff', '#dcecfc'); c.fill(); } c.globalAlpha = 1; };
      for (let i = 0; i < 22; i++) nuage(r() * W, r() * H, 26 + r() * 40, 0.3 + r() * 0.3); for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H; if (decDist(x, y) > 60) nuage(x, y, 11 + r() * 13, 0.85); } decCases(c, 'rgba(255,255,255,0.3)', 'rgba(255,255,255,0.16)', 'rgba(255,255,255,0.5)');
      decSeme(c, r, 26, 3, (k, q) => { if (q < 0.5) { star(k, 0, -2, 4 + q * 4); inked(k, '#ffe27a', 1); } else { k.save(); k.rotate(-0.6 + q); tkEl(k, 0, 0, 8, 2.8); inked(k, '#ffffff', 1.1); k.strokeStyle = '#8ab0dc'; k.lineWidth = 0.9; k.beginPath(); k.moveTo(-7, 0); k.lineTo(8, 0); k.stroke(); k.restore(); } });
    },
    chemin(c, r) { decRoute(c, TILE * 0.88, (k) => { k.fillStyle = '#d8a83c'; k.fillRect(0, 0, W, H); decTrace(k, TILE * 0.78, '#b8a47c'); decPavesDans(k, TILE * 0.72, (t) => decPaves(t, 32, 32, ['#fff8ec', '#f4ead6', '#fffdf6'], { jeu: 0.02, joint: 1, rond: 1.6, quinconce: false, fente: 0.2, plus: (z, x, y, ix, iy) => { if ((ix + iy) % 2) { tkPath(z, [[x, y - 6], [x + 6, y], [x, y + 6], [x - 6, y]]); z.fillStyle = '#e8bc4a'; z.fill(); tkPath(z, [[x, y - 3], [x + 3, y], [x, y + 3], [x - 3, y]]); z.fillStyle = '#fff4cc'; z.fill(); } } })); void r; }, { haut: 8, tranche: '#c4b08a', ombre: 'rgba(120,90,40,0.2)' }); },
    bord(c, r) { const N = []; decBord(TILE * 0.53, 26, (x, y) => { if (r() < 0.55) N.push([x, y + 8, 7 + r() * 6]); }); for (const [x, y, q] of N) { c.fillStyle = 'rgba(110,160,220,0.6)'; for (const [dx, k] of [[-0.9, 0.7], [0, 1], [0.9, 0.7]]) { circle(c, x + dx * q, y + 2.4, q * k); c.fill(); } } for (const [x, y, q] of N) { c.fillStyle = '#ffffff'; for (const [dx, k] of [[-0.9, 0.7], [0, 1], [0.9, 0.7]]) { circle(c, x + dx * q, y, q * k); c.fill(); } } decBord(TILE * 0.445, 64, (x, y) => { upright(c, x, y); roundRect(c, -3, -13, 6, 14, 1.6); inked(c, tkLin(c, -3, 0, 3, 0, '#ffffff', '#e8dcc0', '#b0a078'), 1.2); circle(c, 0, -15, 3.6); inked(c, volume(c, 0, -15, 3.6, '#ffc93a'), 1.2); c.restore(); }); },
    lumiere(c) { decRayons(c, 'rgba(255,250,214,0.3)', -30, -50, 6); vignette(c, 'rgba(70,120,210,0.22)'); },
  },

  /* ---- Cimetière : terre brune, pavés moussus, grilles ---- */
  crypt: {
    sol(c, r) {
      decGrad(c, '#585076', '#403a5c', '#272340'); decNappes(c, r, 36, ['rgba(120,140,170,0.2)', 'rgba(10,6,24,0.42)', 'rgba(90,120,100,0.2)'], 60, 190); decBrins(c, r, 3600, ['#5c6a70', '#7a8a84', '#3e4656'], 8); decCases(c, 'rgba(220,210,255,0.08)', 'rgba(0,0,20,0.14)', 'rgba(220,210,255,0.09)');
      decSeme(c, r, 70, 4, (k, q) => { if (q < 0.36) dHerbe(k, q < 0.18 ? '#7a8c84' : '#5e6e72', 11 + q * 9, 5); else if (q < 0.52) dRoche(k, 5 + q * 5, '#7a7694', '#6a8a70'); else if (q < 0.64) dCrane(k, 5.4); else if (q < 0.76) { hrTrait(k, 1.8, '#ece4d0', () => { k.moveTo(-7, 0); k.lineTo(6, -3); }); for (const [x, y] of [[-7, -1.4], [-7, 1.4], [6, -4.4], [6, -1.6]]) { circle(k, x, y, 1.6); inked(k, '#ece4d0', 0.8); } } else if (q < 0.9) { glow(k, 0, -9, 12, '#ffb84a', 0.6); roundRect(k, -2.4, -8, 4.8, 8, 1.2); inked(k, '#f4ecd8', 1); tkFlamme(k, 0, -8, 6, 0, 1, '#ff8a2a', '#ffd24a', '#fff6c0'); } else { glow(k, 0, -6, 11, '#7affc0', 0.4); dChampi(k, '#7ac8b0', 5.6); } });
    },
    chemin(c, r) { decRoute(c, TILE * 0.86, (k) => { k.fillStyle = '#2c2842'; k.fillRect(0, 0, W, H); decPaves(k, 18, 16, ['#8e88ac', '#7c7698', '#a09abc', '#6e6888'], { jeu: 0.24, rond: 5, fente: 0.22, plus: (z, x, y, ix, iy) => { if (decH(ix, iy, 33) > 0.84) { z.fillStyle = 'rgba(110,150,110,0.7)'; z.beginPath(); z.ellipse(x, y + 3, 6, 3, 0.4, 0, 6.283); z.fill(); } } }); void r; }, { encre: '#15112a', ombre: 'rgba(8,2,24,0.55)' }); },
    bord(c, r) { decLisiere(c, r, TILE * 0.5, 10.5, 0.62, (k, q) => { if (q < 0.55) { hrTrait(k, 1.5, '#6a6684', () => { k.moveTo(0, 2); k.lineTo(0, -12); k.moveTo(-5, -7); k.lineTo(5, -7); }); tkPath(k, [[-2.2, -11], [0, -16], [2.2, -11]]); inked(k, '#8a86a8', 1); } else if (q < 0.9) dHerbe(k, '#6e8078', 10, 4); else dCrane(k, 4.4); }); },
    lumiere(c) { decHalo(c, W * 0.12, H * 0.08, W * 0.6, 'rgba(190,210,255,0.3)'); vignette(c, 'rgba(6,0,24,0.6)', 0.42); },
  },

  /* ---- Cavernes de Cristal : roche bleue, veines et gemmes lumineuses ---- */
  crystal: {
    sol(c, r) {
      decGrad(c, '#2f5a8c', '#1f3f70', '#122450'); decPaves(c, 66, 56, ['#27497c', '#2e5488', '#213f6e'], { jeu: 0.4, joint: 2.2, rond: 7, fente: 0.4, zone: () => true, k: 6 }); decNappes(c, r, 30, ['rgba(90,220,255,0.2)', 'rgba(180,100,255,0.18)', 'rgba(4,8,36,0.4)'], 70, 200);
      for (let i = 0; i < 20; i++) { let x = r() * W, y = r() * H, a = r() * 6; const col = ['#5ae0ff', '#c08aff', '#6affd0'][i % 3], P = [[x, y]]; for (let j = 0; j < 5; j++) { a += (r() - 0.5) * 1.6; x += Math.cos(a) * 20; y += Math.sin(a) * 16; P.push([x, y]); } for (const [w, k, al] of [[9, col, 0.2], [3, col, 0.65], [1.1, '#ffffff', 0.9]]) { c.globalAlpha = al; c.strokeStyle = k; c.lineWidth = w; c.lineJoin = 'miter'; c.beginPath(); P.forEach((q, n) => c[n ? 'lineTo' : 'moveTo'](q[0], q[1])); c.stroke(); } c.globalAlpha = 1; }
      decCases(c, 'rgba(170,230,255,0.08)', 'rgba(0,0,30,0.13)', 'rgba(170,230,255,0.11)');
      decSeme(c, r, 66, 4, (k, q) => { const col = ['#5ad8ff', '#c07aff', '#5affc8', '#ff8ae0'][Math.floor(q * 40) % 4]; if (q < 0.6) { dEclat(k, 10 + q * 12, 2.8, -0.3, col, col); dEclat(k, 13 + q * 10, 3, 0.12, col); if (q > 0.3) dEclat(k, 8, 2.2, 0.6, col); } else if (q < 0.82) dRoche(k, 5 + q * 5, '#48689c'); else { glow(k, 0, -7, 14, '#5ae0ff', 0.55); dChampi(k, '#4ac8ff', 6.4); } });
    },
    chemin(c, r) { decRoute(c, TILE * 0.86, (k) => { k.fillStyle = '#4ad4ff'; k.fillRect(0, 0, W, H); decPaves(k, 25, 21, ['#6484bc', '#5674ac', '#7494ca', '#4c689e'], { jeu: 0.3, joint: 1.3, rond: 3, fente: 0.16, plus: (z, x, y, ix, iy) => { if (decH(ix, iy, 37) > 0.88) { const col = ['#5ae8ff', '#d09aff', '#7affd8'][(ix + iy) % 3 < 0 ? 0 : (ix + iy) % 3]; glow(z, x, y, 13, col, 0.7); tkPath(z, [[x, y - 5], [x + 4, y], [x, y + 5], [x - 4, y]]); z.fillStyle = col; z.fill(); z.fillStyle = '#ffffff'; tkPath(z, [[x, y - 4], [x - 3, y], [x, y]]); z.fill(); } } }); void r; }, { encre: '#0a1638', ombre: 'rgba(4,8,44,0.55)', eclat: 'rgba(150,240,255,0.35)' }); },
    bord(c, r) { decLisiere(c, r, TILE * 0.495, 15, 0.7, (k, q) => { const col = ['#5ad8ff', '#b47aff', '#5affc8'][Math.floor(q * 30) % 3]; if (q < 0.45) dRoche(k, 6 + q * 6, '#42609a'); else { dEclat(k, 9 + q * 11, 2.8, -0.24, col, col); dEclat(k, 7 + q * 7, 2.3, 0.36, col); } }); },
    lumiere(c) { for (const x of [0.25, 0.65]) decHalo(c, W * x, 0, H * 0.7, 'rgba(120,220,255,0.24)'); vignette(c, 'rgba(2,4,34,0.58)', 0.42); },
  },

  /* ---- Le Vide : nébuleuse, dalles de pierre runique suspendues ---- */
  void: {
    sol(c, r) {
      decGrad(c, '#3a1e78', '#1e1052', '#0a0628'); decNappes(c, r, 34, ['rgba(170,80,255,0.26)', 'rgba(60,110,255,0.22)', 'rgba(255,90,200,0.18)', 'rgba(4,0,20,0.5)'], 80, 240);
      c.save(); c.translate(W * 0.62, H * 0.42); c.scale(1, 0.5); for (let a = 0; a < 26; a += 0.05) { const q = a * 11; c.fillStyle = 'rgba(' + (200 + (a * 7) % 55) + ',' + (140 + (a * 11) % 80) + ',255,' + 0.22 * (1 - a / 26) + ')'; for (const s of [0, 3.14]) { circle(c, Math.cos(a * 0.42 + s) * q + (r() - 0.5) * 26, Math.sin(a * 0.42 + s) * q + (r() - 0.5) * 26, 2 + r() * 5); c.fill(); } } c.restore();
      for (let i = 0; i < 520; i++) { const x = r() * W, y = r() * H, s = r(); c.globalAlpha = 0.35 + s * 0.65; c.fillStyle = ['#ffffff', '#ffd0ff', '#b0d0ff'][i % 3]; if (s > 0.94) { flare(c, x, y, 7, '#e8d0ff', 0.4, 4); } else { circle(c, x, y, 0.5 + s * 1.1); c.fill(); } } c.globalAlpha = 1; decCases(c, 'rgba(200,150,255,0.11)', 'rgba(120,90,255,0.06)', 'rgba(210,170,255,0.2)');
      decSeme(c, r, 40, 3, (k, q) => { if (q < 0.5) { k.rotate(q * 9); polygon(k, 0, 0, 4 + q * 5, 5 + Math.floor(q * 6) % 3, q * 7); inked(k, volume(k, 0, 0, 6, '#6a4fae', 0.5), 1.2); } else { const col = q < 0.75 ? '#d08aff' : '#7a9aff'; dEclat(k, 10 + q * 7, 2.7, -0.2, col, col); dEclat(k, 7 + q * 5, 2.2, 0.35, col); } });
    },
    chemin(c, r) { decTrace(c, TILE * 1.08, 'rgba(180,100,255,0.16)'); decTrace(c, TILE * 0.98, 'rgba(210,140,255,0.2)'); decRoute(c, TILE * 0.86, (k) => { k.fillStyle = '#e09aff'; k.fillRect(0, 0, W, H); decPaves(k, 32, 32, ['#7a5cc8', '#6a4cb8', '#8a6cd8'], { jeu: 0.06, joint: 1.6, rond: 3, quinconce: false, fente: 0.26, plus: (z, x, y, ix, iy) => { const h = decH(ix, iy, 41); if (h < 0.45) return; glow(z, x, y, 14, '#f0a0ff', 0.5); z.strokeStyle = '#ffe0ff'; z.lineWidth = 1.7; z.lineCap = 'round'; z.beginPath(); if (h < 0.6) { z.arc(x, y, 5, 0, 6.283); z.moveTo(x, y - 7); z.lineTo(x, y + 7); } else if (h < 0.74) { z.moveTo(x - 5, y + 5); z.lineTo(x, y - 6); z.lineTo(x + 5, y + 5); z.moveTo(x - 3, y + 1); z.lineTo(x + 3, y + 1); } else if (h < 0.88) { z.moveTo(x - 5, y - 5); z.lineTo(x + 5, y + 5); z.moveTo(x + 5, y - 5); z.lineTo(x - 5, y + 5); z.moveTo(x, y - 7); z.lineTo(x, y + 7); } else { z.rect(x - 4, y - 4, 8, 8); z.moveTo(x + 1.6, y); z.arc(x, y, 1.6, 0, 6.283); } z.stroke(); } }); void r; }, { haut: 9, tranche: '#3c2784', ombre: 'rgba(20,0,60,0.34)', eclat: 'rgba(255,220,255,0.4)' }); },
    bord(c, r) { decLisiere(c, r, TILE * 0.56, 22, 0.6, (k, q) => { k.translate(0, 9); k.globalAlpha = 0.95; polygon(k, 0, 0, 3 + q * 5, 5, q * 9); inked(k, volume(k, 0, 0, 7, '#5a409c', 0.5), 1.2); if (q > 0.8) glow(k, 0, 0, 12, '#d08aff', 0.6); }); },
    lumiere(c) { vignette(c, 'rgba(4,0,24,0.55)', 0.45); },
  },
};
// Peint « fn » seulement dans un ruban plus étroit (le liseré déjà peint reste visible autour)
function decPavesDans(k, w, fn) { const [cv, t] = decToile(); decTrace(t, w, '#000'); t.globalCompositeOperation = 'source-atop'; fn(t); k.drawImage(cv, 0, 0, W, H); cv.width = 0; }
// Poteaux et corde le long d'un ponton
function decPoteaux(c, bois, corde, pas, mousse) {
  const P = []; for (const [ax, ay, bx, by] of DEC.segs) { const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L; for (const s of [-1, 1]) { const Q = []; for (let d = 0; d <= L + 0.1; d += pas) { const x = ax + ux * d - uy * TILE * 0.46 * s, y = ay + uy * d + ux * TILE * 0.46 * s; if (decDist(x, y) > TILE * 0.45) Q.push([x, y]); else Q.push(null); } P.push(Q); } }
  const up = ROT ? [11, 0] : [0, -11];
  for (const Q of P) for (let i = 1; i < Q.length; i++) if (Q[i] && Q[i - 1]) { const [a, b] = [Q[i - 1], Q[i]]; for (const [w, k] of [[3.4, INK], [1.8, corde]]) { c.strokeStyle = k; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0] + up[0], a[1] + up[1]); c.quadraticCurveTo((a[0] + b[0]) / 2 + up[0] * 0.35, (a[1] + b[1]) / 2 + up[1] * 0.35, b[0] + up[0], b[1] + up[1]); c.stroke(); } }
  for (const Q of P) for (const q of Q) if (q) { upright(c, q[0], q[1]); roundRect(c, -3, -14, 6, 18, 1.6); inked(c, tkLin(c, -3, 0, 3, 0, shade(bois, 0.35), bois, shade(bois, -0.4)), 1.3); tkEl(c, 0, -13.6, 3, 1.4); inked(c, mousse || shade(bois, 0.45), 1); c.restore(); }
}

/* ---------- Entrées des ennemis (bord gauche), dans le sens de la route ---------- */
const ENTREES = {
  grass: ['#a4adbe', '#69b84a'], sand: ['#e0a062', '#f6d48e'], ice: ['#a8d4f2', '#ffffff'], lava: ['#5a4650', '#ff7a1a'], jungle: ['#8a967c', '#5cb848'], beach: ['#c8a274', '#fff0c8'], circus: ['#e0364e', '#ffd24a'],
  swamp: ['#6a5a42', '#8ab04c'], savanna: ['#cf8a4c', '#f0c860'], sky: ['#fff4d8', '#ffd24a'], crypt: ['#7a7598', '#7affb0'], crystal: ['#5274b4', '#6ae8ff'], void: ['#6a4cba', '#e09aff'],
};
function drawEntrance(c, th, id, from) {
  const s = from || PATH_PTS[0], [col, deco] = ENTREES[id] || ENTREES.grass, R = TILE * 0.62;
  c.save(); c.translate(0, s.y * TILE);
  c.fillStyle = 'rgba(16,4,34,0.4)'; tkEl(c, 8, 6, 40, R + 10); c.fill();
  // gouffre
  tkEl(c, -4, 0, 30, R * 0.84); const g = c.createRadialGradient(-6, 0, 3, 0, 0, 40); const lueur = { lava: '#ff6a1a', sky: '#8ad4ff', crypt: '#3aa878', crystal: '#3aa0e8', void: '#c04aff', ice: '#4a8ad0' }[id]; g.addColorStop(0, id === 'sky' ? '#ffffff' : lueur ? shade(lueur, -0.2) : '#04020a'); g.addColorStop(0.55, lueur ? shade(lueur, -0.6) : '#0c0714'); g.addColorStop(1, id === 'sky' ? '#4a90d8' : '#160e22'); c.fillStyle = g; c.fill(); if (lueur) glow(c, 2, 0, 40, lueur, 0.7);
  // arche : blocs rayonnants
  const N = 9; for (let i = 0; i < N; i++) { const a1 = -1.72 + i * 3.44 / N, a2 = a1 + 3.44 / N - 0.03, q = i % 2 ? 1.12 : 1.04, P = (a, k) => [Math.cos(a) * 30 * k - 3, Math.sin(a) * R * 0.84 * k], cle = i === 4; const A = P(a1, 0.98), B = P(a2, 0.98), C = P(a2, q + (cle ? 0.5 : 0.36)), D = P(a1, q + (cle ? 0.5 : 0.36)), cc = id === 'circus' && i % 2 ? '#fff6e4' : shade(col, (decH(i, 1, 3) - 0.5) * 0.22 + 0.1 - i * 0.035); tkPath(c, [A, B, C, D]); inked(c, tkLin(c, A[0], A[1], C[0], C[1], shade(cc, -0.3), cc, shade(cc, 0.28)), 1.9); }
  // parure de l'arche, propre au monde
  for (let i = 0; i < 7; i++) { const a = -1.5 + i * 0.5, x = Math.cos(a) * 43 - 3, y = Math.sin(a) * R * 1.12; c.save(); c.translate(x, y); if (ROT) c.rotate(-Math.PI / 2);
    if (id === 'grass' || id === 'jungle' || id === 'swamp') { if (i % 2) dFougere(c, deco, 11); else { tkEl(c, 0, 0, 7, 4); inked(c, deco, 1.1); } if (i === 3 && id !== 'swamp') dFleur(c, '#ff8fbf', 3); } else if (id === 'ice') { tkEl(c, 0, -2, 9, 4.6); c.fillStyle = '#ffffff'; c.fill(); if (i % 2) dEclat(c, 14, 3, a * 0.4, '#8ad8ff'); } else if (id === 'lava') { dEclat(c, 13 + (i % 2) * 6, 3.4, a * 0.6, '#3a2a40'); glow(c, 0, 0, 12, '#ff6a1a', 0.5); } else if (id === 'crystal' || id === 'void') { const k = i % 2 ? deco : id === 'void' ? '#8a9aff' : '#c08aff'; dEclat(c, 15 + (i % 2) * 7, 3.6, a * 0.6, k, k); } else if (id === 'crypt') { if (i % 2) dCrane(c, 5.4); else { glow(c, 0, -6, 14, deco, 0.8); tkFlamme(c, 0, 0, 12, 0, i, '#2fae74', '#7affb0', '#eafff2'); } } else if (id === 'circus' || id === 'sky') { glow(c, 0, 0, 13, '#ffd24a', 0.7); if (i === 3) { star(c, 0, 0, 10); inked(c, deco, 1.4); } else { circle(c, 0, 0, 4); inked(c, '#fff2b0', 1.2); } } else if (id === 'beach') { if (i % 2) dCoquille(c, 6, '#ffc8d4'); else dEtoileMer(c, 7, '#ff8a5a'); } else { if (i % 2) dHerbe(c, deco, 13, 5); else dRoche(c, 6, shade(col, 0.1)); } c.restore(); }
  c.restore();
}

/* ---------- Branchement : les scènes (mondes.js) reçoivent leur décor ---------- */
for (const th of Object.keys(DECO)) {
  const D = DECO[th], sc = SCENES[th], init0 = sc.init;
  sc.init = function (r) { decInit(); init0.call(sc, r); SCENE = SCENE || {}; const kinds = OBSTACLES_MONDE[th]; SCENE.props = scenePropsFrom(rng(WORLD.seed * 31 + 7), (q) => kinds[Math.floor(q * kinds.length) % kinds.length]); SCENE.props.sort((a, b) => (ROT ? b.x - a.x : a.y - b.y)); };
  sc.ground = (c, r) => D.sol(c, r);
  sc.path = (c, pts, r) => { D.chemin(c, r); D.bord(c, r); };
  sc.shadows = (c) => { for (const p of SCENE.props) { upright(c, p.x * TILE, p.y * TILE); softShadow(c, 6, 18, 31 * p.sz, 13 * p.sz, 0.5); c.restore(); } };
  sc.light = (c) => D.lumiere(c);
  sc.low = (time) => { if (D.vie && !FX.reduced) { ctx.save(); D.vie(ctx, time); ctx.restore(); } drawObstacles(ctx, time); };
}
