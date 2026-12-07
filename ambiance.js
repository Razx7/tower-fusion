'use strict';
/* =====================================================================
   AMBIANCE — une âme pour chaque monde.
   Couche ajoutée AUX scènes existantes (sans les réécrire) :
   - fond (mis en cache) : détails de sol et lumière propres au monde ;
   - éclairage : étalonnage chaud / froid par-dessus ;
   - animation : vie qui passe (papillons, aurores, bulles de lave, lucioles, étoiles filantes…).
   Les animations sont coupées avec « Effets réduits ».
   ===================================================================== */
const AMBI = { key: '', pts: [] };
function ambPts() {
  const k = WORLD.id + ':' + W + ':' + H;
  if (AMBI.key !== k) { AMBI.key = k; const r = rng(WORLD.seed * 57 + 11); AMBI.pts = Array.from({ length: 40 }, () => ({ x: r(), y: r(), s: r(), ph: r() * 6.283 })); }
  return AMBI.pts;
}
const ambBlob = (c, x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.283); c.fill(); };
function ambGlow(c, x, y, rad, rgb, a) { const g = c.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
function ambBird(c, x, y, s, fl, col) { c.strokeStyle = col; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s, y - fl); c.quadraticCurveTo(x - s * 0.4, y - s * 0.5 + fl, x, y); c.quadraticCurveTo(x + s * 0.4, y - s * 0.5 + fl, x + s, y - fl); c.stroke(); }
function ambCrack(c, r, n, col, w, step) { for (let i = 0; i < n; i++) { let x = r() * W, y = r() * H; c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * step; y += (r() - 0.5) * step; c.lineTo(x, y); } c.stroke(); } }

/* ---------- Fond (statique, mis en cache) ---------- */
const AMBI_GROUND = {
  grass(c, r) { ambGlow(c, W * 0.1, H * 0.05, W * 0.6, '255,240,170', 0.28); for (let i = 0; i < 6; i++) ambBlob(c, r() * W, r() * H, 60 + r() * 80, 30 + r() * 40, 'rgba(30,90,30,0.07)'); },
  sand(c, r) { c.lineWidth = 2; for (let i = 0; i < 18; i++) { const x = r() * W, y = r() * H, w = 60 + r() * 120; c.strokeStyle = 'rgba(150,100,40,0.2)'; c.beginPath(); c.ellipse(x, y, w, w * 0.18, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.strokeStyle = 'rgba(255,240,200,0.22)'; c.beginPath(); c.ellipse(x, y - 4, w, w * 0.18, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } ambGlow(c, W * 0.85, H * 0.1, W * 0.5, '255,230,150', 0.3); },
  ice(c, r) { ambCrack(c, r, 9, 'rgba(120,180,230,0.35)', 2, 80); ambCrack(c, r, 9, 'rgba(255,255,255,0.45)', 1, 80); for (let i = 0; i < 8; i++) ambBlob(c, r() * W, r() * H, 40 + r() * 70, 14 + r() * 20, 'rgba(255,255,255,0.35)'); ambGlow(c, W * 0.5, H * 0.1, W * 0.6, '170,230,255', 0.22); },
  lava(c, r) { c.save(); c.shadowColor = '#ff6a1a'; c.shadowBlur = 14; ambCrack(c, r, 10, 'rgba(255,110,30,0.65)', 3.2, 90); c.shadowBlur = 0; ambCrack(c, r, 10, 'rgba(255,220,120,0.55)', 1.2, 90); c.restore(); for (let i = 0; i < 7; i++) ambBlob(c, r() * W, r() * H, 40 + r() * 60, 20 + r() * 25, 'rgba(0,0,0,0.18)'); },
  jungle(c, r) { for (let i = 0; i < 12; i++) ambBlob(c, r() * W, r() * H, 50 + r() * 80, 30 + r() * 40, 'rgba(5,40,15,0.2)'); for (let i = 0; i < 60; i++) { c.save(); c.translate(r() * W, r() * H); c.rotate(r() * 6); c.fillStyle = ['rgba(120,180,60,0.4)', 'rgba(200,170,60,0.35)', 'rgba(70,130,50,0.4)'][i % 3]; c.beginPath(); c.ellipse(0, 0, 7, 3, 0, 0, 6.283); c.fill(); c.restore(); } },
  beach(c, r) { for (let i = 0; i < 8; i++) ambBlob(c, r() * W, r() * H, 60 + r() * 90, 20 + r() * 30, 'rgba(150,110,50,0.11)'); for (let i = 0; i < 26; i++) { c.save(); c.translate(r() * W, r() * H); c.rotate(r() * 6); c.fillStyle = ['#ffd0c0', '#fff0e0', '#ffb8a0'][i % 3]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 4, 0, Math.PI); c.fill(); c.restore(); } ambGlow(c, W * 0.9, H * 0.05, W * 0.6, '255,235,160', 0.3); },
  circus(c, r) { c.strokeStyle = 'rgba(255,220,120,0.14)'; c.lineWidth = 6; c.beginPath(); c.ellipse(W / 2, H / 2, W * 0.42, H * 0.4, 0, 0, 6.283); c.stroke(); for (let i = 0; i < 14; i++) ambBlob(c, r() * W, r() * H, 20 + r() * 40, 8 + r() * 14, 'rgba(255,230,170,0.1)'); },
  swamp(c, r) { for (let i = 0; i < 12; i++) ambBlob(c, r() * W, r() * H, 40 + r() * 70, 14 + r() * 22, 'rgba(110,140,50,0.2)'); for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * H; c.strokeStyle = 'rgba(40,70,25,0.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 4, y - 12 - r() * 8); c.stroke(); c.fillStyle = '#5a3a20'; c.fillRect(x - 1.5, y - 20 - r() * 4, 3, 7); } },
  savanna(c, r) { for (let i = 0; i < 160; i++) { const x = r() * W, y = r() * H; c.strokeStyle = ['rgba(150,110,40,0.55)', 'rgba(210,170,70,0.6)', 'rgba(110,130,50,0.5)'][i % 3]; c.lineWidth = 1.4; c.beginPath(); for (const d of [-3, 0, 3]) { c.moveTo(x, y); c.lineTo(x + d, y - 7 - r() * 4); } c.stroke(); } ambGlow(c, W * 0.9, H * 0.08, W * 0.7, '255,200,100', 0.28); },
  void(c, r) { for (let i = 0; i < 5; i++) { const x = r() * W, y = r() * H; ambGlow(c, x, y, 120 + r() * 120, ['150,80,255', '60,120,255', '255,90,200'][i % 3], 0.16); } for (let i = 0; i < 80; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.2 + r() * 0.5) + ')'; circle(c, r() * W, r() * H, 0.6 + r() * 1.2); c.fill(); } },
  sky(c, r) { ambGlow(c, W * 0.1, 0, W * 0.8, '255,240,190', 0.3); },
  crypt(c, r) { for (let i = 0; i < 10; i++) ambBlob(c, r() * W, r() * H, 50 + r() * 70, 22 + r() * 30, 'rgba(0,0,10,0.22)'); },
  crystal(c, r) { for (let i = 0; i < 6; i++) ambGlow(c, r() * W, r() * H, 90 + r() * 90, ['100,200,255', '190,110,255', '110,255,200'][i % 3], 0.12); },
};
/* ---------- Étalonnage (par-dessus la scène) ---------- */
const AMBI_GRADE = {
  grass: ['rgba(255,235,160,0.10)', 'rgba(20,50,90,0.10)'], sand: ['rgba(255,200,110,0.14)', 'rgba(110,50,10,0.14)'],
  ice: ['rgba(200,235,255,0.12)', 'rgba(20,60,120,0.12)'], lava: ['rgba(255,90,30,0.10)', 'rgba(20,0,0,0.30)'],
  jungle: ['rgba(255,240,150,0.08)', 'rgba(0,30,10,0.26)'], beach: ['rgba(255,230,160,0.12)', 'rgba(20,100,150,0.08)'],
  circus: ['rgba(255,170,220,0.08)', 'rgba(30,0,60,0.22)'], swamp: ['rgba(180,220,90,0.06)', 'rgba(0,20,10,0.30)'],
  savanna: ['rgba(255,190,90,0.14)', 'rgba(90,30,0,0.14)'], void: ['rgba(160,100,255,0.08)', 'rgba(0,0,20,0.25)'],
};
/* ---------- Animation ---------- */
const AMBI_HIGH = {
  grass(t, dt) {
    const P = ambPts();
    for (let i = 0; i < 3; i++) ambBlob(ctx, ((t * 9 + i * W * 0.42) % (W + 360)) - 180, H * (0.2 + i * 0.3) + Math.sin(t * 0.2 + i) * 20, 140, 54, 'rgba(10,50,10,0.07)');
    for (let i = 0; i < 4; i++) { const p = P[i], x = p.x * W + Math.sin(t * 0.6 + p.ph) * 70, y = p.y * H + Math.sin(t * 1.3 + p.ph) * 34, f = Math.abs(Math.sin(t * 13 + p.ph)) * 5 + 1.5, col = ['#ffd23f', '#ff8ac8', '#ffffff', '#8ad0ff'][i];
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x - 3, y, f, 3.4, -0.4, 0, 6.283); ctx.ellipse(x + 3, y, f, 3.4, 0.4, 0, 6.283); ctx.fill(); ctx.fillStyle = '#3a2a1a'; ctx.fillRect(x - 0.6, y - 2.4, 1.2, 4.8); }
    for (let i = 0; i < 8; i++) { const p = P[8 + i], y = ((t * 16 + p.s * H) % (H + 20)) - 10, x = p.x * W + Math.sin(t * 0.9 + p.ph) * 26; ctx.save(); ctx.translate(x, y); ctx.rotate(t + p.ph); ctx.fillStyle = 'rgba(255,170,200,0.75)'; ctx.beginPath(); ctx.ellipse(0, 0, 4, 2, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
    for (let i = 0; i < 2; i++) ambBird(ctx, ((t * 40 + i * 330) % (W + 80)) - 40, H * (0.1 + i * 0.12) + Math.sin(t + i) * 8, 7, Math.sin(t * 8 + i) * 3, 'rgba(40,50,70,0.55)');
  },
  sand(t) {
    ctx.strokeStyle = 'rgba(255,245,210,0.08)'; ctx.lineWidth = 7;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); for (let x = 0; x <= W; x += 20) { const y = H * (0.12 + i * 0.19) + Math.sin(x * 0.02 + t * 1.4 + i) * 7; ctx[x ? 'lineTo' : 'moveTo'](x, y); } ctx.stroke(); }
    const tx = (t * 38) % (W + 120) - 60, ty = H * 0.82 - Math.abs(Math.sin(t * 3)) * 16;
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(t * 4); ctx.strokeStyle = 'rgba(110,70,30,0.8)'; ctx.lineWidth = 1.6; for (let k = 0; k < 6; k++) { ctx.rotate(1.047); ctx.beginPath(); ctx.arc(0, 0, 9, 0.3, 2.6); ctx.stroke(); } ctx.restore();
    for (let i = 0; i < 2; i++) { const a = t * 0.35 + i * 3.14, x = W * 0.5 + Math.cos(a) * W * 0.32, y = H * 0.5 + Math.sin(a) * H * 0.3; ctx.fillStyle = 'rgba(40,20,0,0.13)'; ctx.beginPath(); ctx.ellipse(x, y, 20, 7, 0, 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,0,0.15)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 24, y - 3); ctx.lineTo(x, y); ctx.lineTo(x + 24, y - 3); ctx.stroke(); }
  },
  ice(t) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ['120,255,200', '90,200,255', '190,130,255'].forEach((rgb, i) => { const g = ctx.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(0.5, 'rgba(' + rgb + ',' + (0.14 + 0.05 * Math.sin(t + i)) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); for (let x = 0; x <= W; x += 24) ctx.lineTo(x, 20 + i * 26 + Math.sin(x * 0.012 + t * 0.7 + i * 2) * 26); for (let x = W; x >= 0; x -= 24) ctx.lineTo(x, 110 + i * 26 + Math.sin(x * 0.012 + t * 0.7 + i * 2) * 26); ctx.closePath(); ctx.fill(); });
    ctx.restore();
    const P = ambPts(); for (let i = 0; i < 12; i++) { const p = P[i], a = Math.sin(t * 2 + p.ph * 3); if (a > 0.85) { ctx.fillStyle = 'rgba(255,255,255,' + (a - 0.85) * 6 + ')'; star(ctx, p.x * W, p.y * H, 4 + (a - 0.85) * 20); ctx.fill(); } }
  },
  lava(t) {
    const P = ambPts();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) ambGlow(ctx, P[i].x * W, P[i].y * H, 130, '255,100,20', 0.09 + 0.05 * Math.sin(t * 1.6 + P[i].ph)); ctx.restore();
    for (let i = 0; i < 7; i++) { const p = P[10 + i], q = (t * 0.45 + p.ph) % 1, x = p.x * W, y = p.y * H; if (q < 0.8) { ctx.strokeStyle = 'rgba(255,170,50,' + (0.6 - q * 0.5) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 3 + q * 11, 0, 6.283); ctx.stroke(); } else { ctx.fillStyle = 'rgba(255,230,120,' + (1 - q) * 5 + ')'; ctx.beginPath(); ctx.arc(x, y - (q - 0.8) * 60, 3, 0, 6.283); ctx.fill(); } }
    for (let i = 0; i < 4; i++) { const p = P[20 + i], q = (t * 0.12 + p.s) % 1; ctx.fillStyle = 'rgba(60,50,55,' + (0.14 * (1 - q)) + ')'; ctx.beginPath(); ctx.arc(p.x * W + Math.sin(t + i) * 12, p.y * H - q * 130, 16 + q * 28, 0, 6.283); ctx.fill(); }
  },
  jungle(t) {
    const P = ambPts(); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const x = W * (0.1 + i * 0.26) + Math.sin(t * 0.3 + i) * 24, g = ctx.createLinearGradient(x, 0, x + 90, H); g.addColorStop(0, 'rgba(255,245,170,' + (0.1 + 0.04 * Math.sin(t * 0.8 + i)) + ')'); g.addColorStop(1, 'rgba(255,245,170,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 14, 0); ctx.lineTo(x + 14, 0); ctx.lineTo(x + 120, H); ctx.lineTo(x - 20, H); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    for (let i = 0; i < 14; i++) { const p = P[i], x = (p.x * W + t * 6 * (0.4 + p.s)) % W, y = p.y * H + Math.sin(t + p.ph) * 14; ctx.fillStyle = 'rgba(255,255,200,' + (0.25 + 0.25 * Math.sin(t * 2 + p.ph)) + ')'; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 6.283); ctx.fill(); }
    for (let i = 0; i < 2; i++) { const x = ((t * 52 + i * 400) % (W + 100)) - 50, y = H * (0.14 + i * 0.3) + Math.sin(t * 2 + i) * 10, f = Math.sin(t * 12 + i) * 5; ctx.strokeStyle = ['#e8402e', '#2fb6c9'][i]; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 9, y - f); ctx.quadraticCurveTo(x - 3, y - 6 + f, x, y); ctx.quadraticCurveTo(x + 3, y - 6 + f, x + 9, y - f); ctx.stroke(); }
  },
  beach(t) {
    const P = ambPts();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let x = 0; x <= W; x += 16) { const y = (k ? 6 : H - 6) + Math.sin(x * 0.03 + t * 1.8 + k * 2) * 4 + Math.sin(t * 0.9 + k) * 3; ctx[x ? 'lineTo' : 'moveTo'](x, y); } ctx.stroke(); }
    ctx.fillStyle = 'rgba(80,190,220,0.18)'; ctx.fillRect(0, 0, W, 8 + Math.sin(t * 0.9 + 1) * 3 + 6); ctx.fillRect(0, H - 14 - Math.sin(t * 0.9) * 3, W, 14 + Math.sin(t * 0.9) * 3);
    for (let i = 0; i < 12; i++) { const p = P[i], a = Math.sin(t * 3 + p.ph * 4); if (a > 0.8) { ctx.fillStyle = 'rgba(255,255,255,' + (a - 0.8) * 4 + ')'; star(ctx, p.x * W, p.y * H, 3.4); ctx.fill(); } }
    for (let i = 0; i < 3; i++) { const x = ((t * 36 + i * 300) % (W + 90)) - 45, y = H * (0.2 + i * 0.25) + Math.sin(t * 1.4 + i) * 12; ambBird(ctx, x, y, 8, Math.sin(t * 7 + i) * 3, 'rgba(255,255,255,0.85)'); ctx.fillStyle = 'rgba(0,0,0,0.1)'; ctx.beginPath(); ctx.ellipse(x + 12, y + 26, 9, 3, 0, 0, 6.283); ctx.fill(); }
  },
  circus(t) {
    const P = ambPts();
    ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,230,160,0.7)'; ctx.beginPath(); for (let x = 0; x <= W; x += 20) { const y = 6 + Math.sin(x * 0.02) * 5; ctx[x ? 'lineTo' : 'moveTo'](x, y); } ctx.stroke();
    for (let x = 10, i = 0; x < W; x += 28, i++) { const y = 6 + Math.sin(x * 0.02) * 5, sw = Math.sin(t * 2 + i) * 2; ctx.fillStyle = ['#ff5a6a', '#ffd23f', '#4aa8ff', '#6fe08a'][i % 4]; ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.lineTo(x + sw, y + 15); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); }
    for (let i = 0; i < 3; i++) { const p = P[i], q = (t * 0.06 + p.s) % 1, x = p.x * W + Math.sin(t + p.ph) * 18, y = H * (1.1 - q * 1.3); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.lineTo(x, y + 34); ctx.stroke(); ctx.fillStyle = ['rgba(255,90,106,0.85)', 'rgba(255,210,63,0.85)', 'rgba(74,168,255,0.85)'][i]; ctx.beginPath(); ctx.ellipse(x, y, 9, 11, 0, 0, 6.283); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke(); }
    for (let i = 0; i < 16; i++) { const p = P[10 + i], a = Math.sin(t * 3 + p.ph * 4); if (a > 0.7) { ctx.fillStyle = 'rgba(255,240,170,' + (a - 0.7) * 3 + ')'; star(ctx, p.x * W, p.y * H, 3.6); ctx.fill(); } }
  },
  swamp(t) {
    const P = ambPts();
    for (let i = 0; i < 3; i++) { const x = ((t * (5 + i * 2) + i * W * 0.4) % (W + 400)) - 200, y = H * (0.25 + i * 0.28), g = ctx.createRadialGradient(x, y, 10, x, y, 190); g.addColorStop(0, 'rgba(180,210,140,0.16)'); g.addColorStop(1, 'rgba(180,210,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - 190, y - 100, 380, 200); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 12; i++) { const p = P[i], a = 0.5 + 0.5 * Math.sin(t * 1.7 + p.ph * 3), x = p.x * W + Math.sin(t * 0.6 + p.ph) * 30, y = p.y * H + Math.cos(t * 0.5 + p.ph) * 18; ambGlow(ctx, x, y, 16, '210,255,90', 0.5 * a); ctx.fillStyle = 'rgba(255,255,190,' + a + ')'; ctx.beginPath(); ctx.arc(x, y, 1.7, 0, 6.283); ctx.fill(); }
    ctx.restore();
    for (let i = 0; i < 5; i++) { const p = P[20 + i], q = (t * 0.4 + p.ph) % 1; ctx.strokeStyle = 'rgba(200,240,170,' + (0.5 * (1 - q)) + ')'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(p.x * W, p.y * H - q * 18, 2 + q * 3, 0, 6.283); ctx.stroke(); }
  },
  savanna(t) {
    const P = ambPts();
    ctx.strokeStyle = 'rgba(255,230,170,0.09)'; ctx.lineWidth = 8; for (let i = 0; i < 4; i++) { ctx.beginPath(); for (let x = 0; x <= W; x += 20) { const y = H * (0.2 + i * 0.22) + Math.sin(x * 0.022 + t * 1.6 + i) * 6; ctx[x ? 'lineTo' : 'moveTo'](x, y); } ctx.stroke(); }
    for (let i = 0; i < 5; i++) { const x = ((t * 14 + i * 46) % (W + 160)) - 80, y = H * 0.07 + (i % 2) * 8, h = Math.sin(t * 9 + i) * 2; ctx.fillStyle = 'rgba(60,35,10,0.5)'; ctx.beginPath(); ctx.ellipse(x, y, 8, 3.6, 0, 0, 6.283); ctx.fill(); ctx.fillRect(x + 6, y - 6, 2, 6); ctx.strokeStyle = 'rgba(60,35,10,0.5)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - 4, y + 2); ctx.lineTo(x - 5 + h, y + 8); ctx.moveTo(x + 4, y + 2); ctx.lineTo(x + 5 - h, y + 8); ctx.stroke(); ctx.fillStyle = 'rgba(210,170,90,0.2)'; ctx.beginPath(); ctx.arc(x - 12, y + 7, 5, 0, 6.283); ctx.fill(); }
    for (let i = 0; i < 2; i++) ambBird(ctx, ((t * 30 + i * 400) % (W + 80)) - 40, H * (0.15 + i * 0.35) + Math.sin(t + i) * 10, 7, Math.sin(t * 8 + i) * 3, 'rgba(60,35,10,0.5)');
    for (let i = 0; i < 10; i++) { const p = P[i], x = (p.x * W + t * 20 * (0.5 + p.s)) % W, y = H * 0.9 - p.s * 20 + Math.sin(t + p.ph) * 4; ctx.fillStyle = 'rgba(230,190,110,0.25)'; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 6.283); ctx.fill(); }
  },
  void(t) {
    const P = ambPts();
    for (let i = 0; i < 30; i++) { const p = P[i], a = 0.4 + 0.6 * Math.sin(t * 1.5 + p.ph * 3); ctx.fillStyle = 'rgba(255,255,255,' + 0.5 * a + ')'; ctx.beginPath(); ctx.arc((p.x * W + t * 3 * p.s) % W, p.y * H, 0.7 + p.s * 1.1, 0, 6.283); ctx.fill(); }
    const c0 = (t * 0.13) % 1; if (c0 < 0.18) { const q = c0 / 0.18, x = W * (0.9 - q * 0.6), y = H * (0.05 + q * 0.4); const g = ctx.createLinearGradient(x, y, x + 80, y - 40); g.addColorStop(0, 'rgba(255,255,255,' + (1 - q) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.strokeStyle = g; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 80, y - 40); ctx.stroke(); }
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(t * 0.08); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(170,110,255,0.14)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, Math.min(W, H) * 0.42, 0, 6.283); ctx.stroke(); ctx.setLineDash([6, 12]); ctx.beginPath(); ctx.arc(0, 0, Math.min(W, H) * 0.34, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 8; i++) { ctx.rotate(0.785); ctx.fillStyle = 'rgba(190,140,255,0.2)'; ctx.fillRect(Math.min(W, H) * 0.4, -3, 10, 6); } ctx.restore();
    for (let i = 0; i < 5; i++) { const p = P[30 + i], x = p.x * W + Math.sin(t * 0.5 + p.ph) * 30, y = p.y * H + Math.cos(t * 0.6 + p.ph) * 22; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.8 + p.ph); ctx.fillStyle = 'rgba(160,110,255,0.35)'; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(5, 0); ctx.lineTo(0, 8); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
  },
};

// Branchement : on enveloppe les scènes existantes (aucune n'est réécrite)
for (const th of Object.keys(SCENES)) {
  const sc = SCENES[th], g0 = sc.ground, l0 = sc.light, h0 = sc.high;
  if (AMBI_GROUND[th]) sc.ground = function (c, r) { g0.call(sc, c, r); AMBI_GROUND[th](c, rng(WORLD.seed * 71 + 3)); };
  if (AMBI_GRADE[th]) sc.light = function (c) {
    l0.call(sc, c); const [hi, lo] = AMBI_GRADE[th];
    const g = c.createLinearGradient(0, 0, W * 0.6, H); g.addColorStop(0, hi); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, lo); c.fillStyle = g; c.fillRect(0, 0, W, H);
  };
  if (AMBI_HIGH[th]) sc.high = function (time, dt) { if (h0) h0.call(sc, time, dt); if (!FX.reduced) { ctx.save(); AMBI_HIGH[th](time, dt); ctx.restore(); } };
}
