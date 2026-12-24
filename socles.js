'use strict';

/* =====================================================================
   SOCLES : chaque tour a son propre petit bâtiment (brique, glace, basalte,
   rondins, marbre…). Les parois sont faites de vrais blocs posés sur un cylindre
   évasé. Le socle est dessiné une fois par taille puis gardé en image.
   Unités : 1 = 1/64 de case ; plateau en y = 0, pied vers y = 29.
   ===================================================================== */
const SOC = { R: 25, H: 12, K: 0.5 };
// c paroi, t plateau, j joints, n blocs par rangée, rows rangées, g lueur des joints, deco habillages
const SOCLES = {
  rapide:        { c: '#5f7fb0', t: '#8fa9cf', j: '#26304e', n: 5, rows: 1, deco: ['rivets', 'fentes'], g: '#5cc8ff' },
  explosive:     { c: '#b0583c', t: '#c98a68', j: '#4a2420', n: 7, rows: 3, deco: ['fer'] },
  ralentissante: { c: '#7fd0e6', t: '#d4f6ff', j: '#3a86b4', n: 5, rows: 2, v: 0.2, deco: ['neige', 'glacons'] },
  foudre:        { c: '#6a4fa8', t: '#a58ad8', j: '#2c1c58', n: 6, rows: 1, deco: ['cuivre', 'fentes'], g: '#d49bff' },
  sniper:        { c: '#cfae72', t: '#ecd7a4', j: '#7a5a30', n: 6, rows: 3, deco: ['creneaux'] },
  poison:        { c: '#6f8064', t: '#9db088', j: '#2f3a30', n: 6, rows: 3, deco: ['mousse', 'coulures'], g2: '#8cf05a' },
  flamme:        { c: '#4a3a42', t: '#6a5358', j: '#ff7a1a', n: 6, rows: 2, g: '#ff7a1a', deco: ['fer'] },
  totem:         { c: '#9a6638', t: '#c99a5e', j: '#4a2c18', n: 11, rows: 1, deco: ['cordes', 'peinture'] },
  seisme:        { c: '#8a7a68', t: '#b5a48c', j: '#3e342e', n: 4, rows: 2, v: 0.22, deco: ['mousse', 'fissures'] },
  laser:         { c: '#c4d2e6', t: '#eef5ff', j: '#4a6a94', n: 4, rows: 1, deco: ['fentes', 'rivets'], g: '#35e0ff' },
  eventail:      { c: '#7a2f52', t: '#b0608a', j: '#34122a', n: 9, rows: 1, deco: ['laque'] },
  gravite:       { c: '#3a2c6a', t: '#5a4a98', j: '#160e34', n: 5, rows: 2, v: 0.14, deco: ['runes'], g: '#a06aff' },
  mine:          { c: '#8a5c34', t: '#b58450', j: '#3e2614', n: 9, rows: 1, deco: ['fer', 'pepites'] },
  filet:         { c: '#7f8a4e', t: '#b3b878', j: '#38401e', n: 10, rows: 1, deco: ['cordes', 'filets'] },
  grele:         { c: '#8aa4c8', t: '#dcecff', j: '#40577e', n: 6, rows: 3, deco: ['neige', 'glacons'] },
  geyser:        { c: '#3c2c34', t: '#5c4248', j: '#ff5a1a', n: 5, rows: 3, v: 0.16, g: '#ff5a1a', deco: [] },
  goudron:       { c: '#50505e', t: '#74748a', j: '#1e1c2a', n: 7, rows: 1, deco: ['rivets', 'goudron'] },
  arcenciel:     { c: '#e4dcf4', t: '#ffffff', j: '#9a8ac0', n: 6, rows: 2, deco: ['arc', 'filetOr'] },
  carillon:      { c: '#e6d6b4', t: '#fff6de', j: '#a08250', n: 7, rows: 1, deco: ['colonnes', 'filetOr'] },
  ronces:        { c: '#5f4a32', t: '#7da04e', j: '#2a2016', n: 8, rows: 1, v: 0.2, deco: ['mousse', 'racines'] },
  chasseur:      { c: '#a87444', t: '#d0a468', j: '#4e3018', n: 1, rows: 4, deco: ['rondins', 'lierre'] },
};
function socleStyle(type) {
  if (SOCLES[type]) return SOCLES[type];
  const col = towerDef(type).color;               // hybrides : alliage indigo, joints lumineux à leur couleur, or
  return (SOCLES[type] = { c: '#4b3f92', t: '#7b6cc8', j: '#1c1444', n: 6, rows: 2, deco: ['runes', 'filetOr'], g: col, hyb: true });
}

const SOC_CACHE = new Map();
function socReset() { SOC_CACHE.clear(); VIGN.clear(); }

/* ---------- Vignettes : un petit décor vectoriel peint une fois, puis recopié ----------
   enImage(c, clé, hw, up, dn, peindre) : « peindre(b) » dessine autour de (0, 0) dans la boîte ±hw, up au-dessus, dn au-dessous.
   Même échelle et même clé = même image pour toutes les tours. Pour une animation, mettre l'étape dans la clé. */
const VIGN = new Map();
function enImage(c, cle, hw, up, dn, peindre) {
  const t = c.getTransform(), k = Math.max(0.25, Math.ceil(Math.hypot(t.a, t.b) * 8) / 8), id = cle + '|' + k;
  let cv = VIGN.get(id);
  if (!cv) {
    if (VIGN.size > 900) VIGN.clear();
    cv = document.createElement('canvas'); cv.width = Math.ceil(hw * 2 * k); cv.height = Math.ceil((up + dn) * k);
    const b = cv.getContext('2d'); b.scale(k, k); b.translate(hw, up); peindre(b); VIGN.set(id, cv);
  }
  c.drawImage(cv, -hw, -up, cv.width / k, cv.height / k);
}
const teinteArc = (time) => Math.floor(((time * 90 % 360) + 360) % 360 / 10);          // arc-en-ciel en 36 étapes (rainbow(étape / 9))
const socRnd = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
// Point de la paroi : a = angle (0 droite, π gauche, π/2 devant), v = hauteur (0 plateau, 1 pied)
function socPt(a, v) { const R = SOC.R + v * 2.6; return [Math.cos(a) * R, v * SOC.H + Math.sin(a) * R * SOC.K]; }
const socLight = (a) => 0.24 * Math.cos(a - 2.35) - 0.12;
function socBlock(c, a1, a2, v1, v2) {
  const n = Math.max(2, Math.ceil((a2 - a1) / 0.13));
  c.beginPath();
  for (let i = 0; i <= n; i++) { const q = socPt(a1 + (a2 - a1) * i / n, v1); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }
  for (let i = n; i >= 0; i--) { const q = socPt(a1 + (a2 - a1) * i / n, v2); c.lineTo(q[0], q[1]); }
  c.closePath();
}
function socBand(c, v, h, col, lw) {               // cerclage métallique autour de la paroi
  socBlock(c, 0, Math.PI, v, v + h);
  const g = c.createLinearGradient(-28, 0, 28, 0); g.addColorStop(0, shade(col, -0.1)); g.addColorStop(0.25, shade(col, 0.65)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.5));
  inked(c, g, lw || 1.1);
}

const SOC_DECO = {
  rivets(c) { for (let i = 0; i < 9; i++) { const q = socPt(0.18 + i * 0.35, i % 2 ? 0.14 : 0.14); c.fillStyle = INK; circle(c, q[0], q[1], 1.3); c.fill(); c.fillStyle = '#e8f0ff'; circle(c, q[0] - 0.3, q[1] - 0.3, 0.7); c.fill(); } },
  fentes(c, s) {                                    // bouches d'aération lumineuses
    for (let i = 0; i < 4; i++) { const a = 0.55 + i * 0.68; socBlock(c, a - 0.13, a + 0.13, 0.36, 0.72); inked(c, '#141028', 1.2); socBlock(c, a - 0.09, a + 0.09, 0.44, 0.64); c.fillStyle = shade(s.g, 0.25); c.fill(); const q = socPt(a, 0.54); glow(c, q[0], q[1], 7, s.g, 0.7); }
  },
  fer(c) { socBand(c, 0.02, 0.16, '#6b6478'); socBand(c, 0.8, 0.16, '#6b6478'); for (let i = 0; i < 8; i++) { const q = socPt(0.25 + i * 0.38, 0.1), z = socPt(0.25 + i * 0.38, 0.88); c.fillStyle = '#d8d4e4'; circle(c, q[0], q[1], 0.8); c.fill(); circle(c, z[0], z[1], 0.8); c.fill(); } },
  cuivre(c) { socBand(c, 0.0, 0.15, '#d8844a'); socBand(c, 0.82, 0.16, '#d8844a'); },
  filetOr(c) { socBand(c, 0.0, 0.12, '#f4b93a', 0.9); socBand(c, 0.87, 0.12, '#f4b93a', 0.9); },
  laque(c) { socBand(c, 0.0, 0.16, '#f0b848', 0.9); socBand(c, 0.84, 0.14, '#f0b848', 0.9); for (let i = 0; i < 5; i++) { const q = socPt(0.5 + i * 0.535, 0.5); c.fillStyle = '#ffd98a'; for (let k = 0; k < 5; k++) { circle(c, q[0] + Math.cos(k * 1.257) * 1.5, q[1] + Math.sin(k * 1.257) * 1.5, 1.05); c.fill(); } c.fillStyle = '#d0305a'; circle(c, q[0], q[1], 0.8); c.fill(); } },
  creneaux(c, s) { for (let i = 0; i < 7; i++) { const a = 0.22 + i * 0.45; socBlock(c, a - 0.13, a + 0.13, -0.2, 0.16); inked(c, shade(s.c, 0.22 + socLight(a)), 1.2); } },
  neige(c) {
    c.beginPath(); const q0 = socPt(0, 0); c.moveTo(q0[0] + 0.6, q0[1] - 1);
    for (let i = 0; i <= 9; i++) { const a = i * Math.PI / 9, q = socPt(a, 0.16 + socRnd(i + 5) * 0.34); const m = socPt(a - 0.17, 0.02); if (i) c.quadraticCurveTo(m[0], m[1] + 3, q[0], q[1]); else c.lineTo(q[0] + 0.6, q[1]); }
    for (let i = 9; i >= 0; i--) { const q = socPt(i * Math.PI / 9, -0.14); c.lineTo(q[0], q[1]); }
    c.closePath(); const g = c.createLinearGradient(-25, 0, 25, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#bcd8f4'); inked(c, g, 1.1);
  },
  glacons(c) { for (let i = 0; i < 8; i++) { const a = 0.3 + i * 0.37, q = socPt(a, 0.3), h = 4 + socRnd(i) * 6; c.beginPath(); c.moveTo(q[0] - 1.6, q[1]); c.lineTo(q[0] + 0.2, q[1] + h); c.lineTo(q[0] + 1.7, q[1]); c.closePath(); inked(c, '#d8f8ff', 0.9); c.fillStyle = '#ffffff'; c.fillRect(q[0] - 0.8, q[1], 0.8, h * 0.45); } },
  mousse(c) { for (let i = 0; i < 13; i++) { const a = 0.1 + i * 0.245, v = socRnd(i * 3) > 0.45 ? 0.04 : 0.9, q = socPt(a, v), r = 1.6 + socRnd(i) * 1.7; c.fillStyle = INK; c.beginPath(); c.ellipse(q[0], q[1], r + 1.4, r * 0.7 + 1, 0, 0, 6.283); c.fill(); } for (let i = 0; i < 13; i++) { const a = 0.1 + i * 0.245, v = socRnd(i * 3) > 0.45 ? 0.04 : 0.9, q = socPt(a, v), r = 1.6 + socRnd(i) * 1.7; c.fillStyle = shade('#6fb044', socLight(a) + 0.12); c.beginPath(); c.ellipse(q[0], q[1], r + 0.7, r * 0.7 + 0.4, 0, 0, 6.283); c.fill(); c.fillStyle = 'rgba(210,255,150,0.6)'; circle(c, q[0] - r * 0.4, q[1] - r * 0.3, r * 0.3); c.fill(); } },
  coulures(c, s) { for (let i = 0; i < 5; i++) { const a = 0.45 + i * 0.56, q = socPt(a, -0.06), h = 4 + socRnd(i + 9) * 9; c.beginPath(); c.moveTo(q[0] - 2.4, q[1]); c.lineTo(q[0] - 1.6, q[1] + h); c.quadraticCurveTo(q[0], q[1] + h + 3.4, q[0] + 1.6, q[1] + h); c.lineTo(q[0] + 2.4, q[1]); c.closePath(); inked(c, s.g2, 1); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(q[0] - 1.1, q[1] + 1, 0.9, h * 0.6); } },
  goudron(c) { SOC_DECO.coulures(c, { g2: '#262236' }); },
  cordes(c) { for (const v of [0.08, 0.74]) { socBand(c, v, 0.17, '#d8b276', 1); c.strokeStyle = 'rgba(90,56,24,0.8)'; c.lineWidth = 0.8; c.beginPath(); for (let i = 0; i < 26; i++) { const q = socPt(0.06 + i * 0.12, v), z = socPt(0.13 + i * 0.12, v + 0.17); c.moveTo(q[0], q[1]); c.lineTo(z[0], z[1]); } c.stroke(); } },
  peinture(c) { const cs = ['#e8443a', '#ffd23f', '#3fb0ff']; for (let i = 0; i < 7; i++) { const a = 0.35 + i * 0.405, q = socPt(a, 0.36), z = socPt(a + 0.12, 0.64), y = socPt(a - 0.12, 0.64); c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(z[0], z[1]); c.lineTo(y[0], y[1]); c.closePath(); inked(c, cs[i % 3], 0.8); } },
  fissures(c) { c.strokeStyle = 'rgba(30,20,20,0.75)'; c.lineWidth = 0.9; c.beginPath(); for (const a of [0.8, 1.7, 2.6]) { let q = socPt(a, 0.1); c.moveTo(q[0], q[1]); q = socPt(a + 0.1, 0.4); c.lineTo(q[0], q[1]); q = socPt(a - 0.05, 0.6); c.lineTo(q[0], q[1]); q = socPt(a + 0.08, 0.9); c.lineTo(q[0], q[1]); } c.stroke(); },
  runes(c, s) { for (let i = 0; i < 5; i++) { const a = 0.45 + i * 0.56, q = socPt(a, 0.5); glow(c, q[0], q[1], 6.5, s.g, 0.65); c.strokeStyle = shade(s.g, 0.6); c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(q[0], q[1] - 3); c.lineTo(q[0], q[1] + 3); if (i % 2) { c.moveTo(q[0] - 2, q[1] - 1); c.lineTo(q[0], q[1] - 3); c.lineTo(q[0] + 2, q[1] - 1); } else { c.moveTo(q[0] - 1.8, q[1] - 2); c.lineTo(q[0] + 1.8, q[1] + 1.5); } c.stroke(); } },
  pepites(c) { for (let i = 0; i < 6; i++) { const q = socPt(0.4 + i * 0.47, 0.35 + socRnd(i) * 0.3), r = 1.9 + socRnd(i + 2); polygon(c, q[0], q[1], r, 6, i); inked(c, '#ffc83a', 0.9); c.fillStyle = '#fff4b8'; circle(c, q[0] - r * 0.3, q[1] - r * 0.3, r * 0.35); c.fill(); } },
  filets(c) { c.strokeStyle = 'rgba(240,228,190,0.85)'; c.lineWidth = 0.7; c.beginPath(); for (let i = 0; i < 15; i++) { const a = 0.05 + i * 0.21; let q = socPt(a, 0.25), z = socPt(a + 0.21, 0.74); c.moveTo(q[0], q[1]); c.lineTo(z[0], z[1]); q = socPt(a + 0.21, 0.25); z = socPt(a, 0.74); c.moveTo(q[0], q[1]); c.lineTo(z[0], z[1]); } c.stroke(); },
  arc(c) { const cs = ['#ff5a6a', '#ffb03a', '#ffe95a', '#5ae08a', '#4ab4ff', '#a06aff']; cs.forEach((k, i) => { socBlock(c, 0, Math.PI, 0.3 + i * 0.075, 0.38 + i * 0.075); c.fillStyle = k; c.fill(); }); c.strokeStyle = INK; c.lineWidth = 0.8; socBlock(c, 0, Math.PI, 0.3, 0.755); c.stroke(); },
  colonnes(c, s) { for (let i = 0; i < 8; i++) { const a = 0.2 + i * 0.392; socBlock(c, a - 0.07, a + 0.07, 0.12, 0.88); inked(c, shade(s.c, 0.5 + socLight(a)), 0.9); } },
  racines(c) { c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a = 0.4 + i * 0.58, q = socPt(a, 0.2), z = socPt(a + 0.15 * (i % 2 ? 1 : -1), 1.12); for (const [w, k] of [[4, INK], [2.4, '#8a6a42']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[0] + 2, (q[1] + z[1]) / 2, z[0], z[1]); c.stroke(); } } },
  rondins(c) { for (const a of [0.34, 2.8]) for (let k = 0; k < 4; k++) { const q = socPt(a, 0.12 + k * 0.25); circle(c, q[0], q[1], 2.4); inked(c, '#e2ba80', 1); c.strokeStyle = '#a0703c'; c.lineWidth = 0.6; circle(c, q[0], q[1], 1.2); c.stroke(); } },
  lierre(c) { for (let i = 0; i < 12; i++) { const q = socPt(0.95 + i * 0.12, 0.05 + 0.3 * Math.abs(Math.sin(i * 1.3))); c.beginPath(); c.ellipse(q[0], q[1], 2.1, 1.4, i, 0, 6.283); inked(c, i % 2 ? '#5cae3e' : '#7ecb4e', 0.8); } },
};

function socPaint(c, type, level) {
  const s = socleStyle(type), v = s.v === undefined ? 0.1 : s.v, R = SOC.R, K = SOC.K;
  // pied : dalle large
  const foot = () => { c.beginPath(); c.ellipse(0, SOC.H + 1, R + 4.4, (R + 4.4) * K, 0, Math.PI, 0); c.lineTo(R + 4.4, SOC.H + 3.6); c.ellipse(0, SOC.H + 3.6, R + 4.4, (R + 4.4) * K, 0, 0, Math.PI); c.closePath(); };
  const fg = c.createLinearGradient(-R, 0, R, 0); fg.addColorStop(0, shade(s.c, 0.05)); fg.addColorStop(0.3, shade(s.c, 0.2)); fg.addColorStop(1, shade(s.c, -0.5));
  foot(); inked(c, fg, 2);
  c.beginPath(); c.ellipse(0, SOC.H + 1, R + 4.2, (R + 4.2) * K, 0, 0.1, Math.PI - 0.1); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 0.9; c.stroke();
  // paroi : fond des joints, puis blocs éclairés un à un
  socBlock(c, 0, Math.PI, 0, 1); c.fillStyle = s.j; c.fill();
  const rows = s.rows, n = s.n;
  for (let r = 0; r < rows; r++) for (let i = -1; i < n; i++) {
    const off = r % 2 ? 0.5 : 0, w = Math.PI / n, a1 = Math.max(0.01, (i + off) * w + 0.022), a2 = Math.min(Math.PI - 0.01, (i + 1 + off) * w - 0.022);
    if (a2 - a1 < 0.05) continue;
    const g1 = 0.5 / rows * 0.14, v1 = r / rows + g1, v2 = (r + 1) / rows - g1, am = (a1 + a2) / 2, base = shade(s.c, clampShade(socLight(am) + (socRnd(r * 17 + i * 3.3) - 0.5) * 2 * v));
    socBlock(c, a1, a2, v1, v2); c.fillStyle = base; c.fill();
    socBlock(c, a1, a2, v1, v1 + (v2 - v1) * 0.24); c.fillStyle = 'rgba(255,255,255,0.28)'; c.fill();   // arête éclairée
    socBlock(c, a1, a2, v2 - (v2 - v1) * 0.2, v2); c.fillStyle = 'rgba(20,8,50,0.28)'; c.fill();         // arête sombre
  }
  if (s.g && !s.deco.includes('fentes')) { c.save(); socBlock(c, 0, Math.PI, 0, 1); c.clip(); for (let i = 0; i < 5; i++) { const q = socPt(0.4 + i * 0.58, 0.55); glow(c, q[0], q[1], 9, s.g, 0.32); } c.restore(); }
  for (const d of s.deco) SOC_DECO[d](c, s);
  // ombre portée du plateau, ombre globale à droite, contour
  c.save(); socBlock(c, 0, Math.PI, -0.02, 1); c.clip();
  const sg = c.createLinearGradient(-R, 0, R + 4, 0); sg.addColorStop(0, 'rgba(255,240,200,0.14)'); sg.addColorStop(0.45, 'rgba(20,8,50,0)'); sg.addColorStop(1, 'rgba(20,8,50,0.5)');
  c.fillStyle = sg; c.fillRect(-32, -2, 64, 34); c.restore();
  socBlock(c, 0, Math.PI, 0, 1); c.lineWidth = 2; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  // plateau : rebord, dalles rayonnantes, centre
  c.beginPath(); c.ellipse(0, 0, R + 1.6, (R + 1.6) * K, 0, 0, 6.283);
  const tg = c.createLinearGradient(-R, -R * K, R, R * K); tg.addColorStop(0, shade(s.t, 0.5)); tg.addColorStop(0.5, s.t); tg.addColorStop(1, shade(s.t, -0.35)); inked(c, tg, 2);
  c.save(); c.scale(1, K);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6; c.beginPath(); c.arc(0, 0, R - 1.6, a + 0.03, a + Math.PI / 6 - 0.03); c.arc(0, 0, R * 0.62, a + Math.PI / 6 - 0.05, a + 0.05, true); c.closePath();
    c.fillStyle = shade(s.t, clampShade(-0.08 + (socRnd(i + 40) - 0.5) * 0.18 + 0.14 * Math.cos(a - 3.9))); c.fill(); c.strokeStyle = shade(s.t, -0.42); c.lineWidth = 0.9; c.stroke();
  }
  const cg = c.createRadialGradient(-5, -7, 1, 0, 0, R * 0.6); cg.addColorStop(0, shade(s.t, 0.12)); cg.addColorStop(1, shade(s.t, -0.38));
  circle(c, 0, 0, R * 0.58); c.fillStyle = cg; c.fill(); c.strokeStyle = shade(s.t, -0.5); c.lineWidth = 1.2; c.stroke();
  c.restore();
  // niveaux 3 et 4 : quatre bornes à gemme sur le rebord
  if (level >= 3) for (const a of [0.62, Math.PI - 0.62]) socBorne(c, Math.cos(a) * (R + 0.5), Math.sin(a) * (R + 0.5) * K, s.g || s.g2 || towerDef(type).color, level);
}
const clampShade = (v) => clamp(v, -0.9, 0.9);
function socBorne(c, x, y, col, level) {
  const h = level >= 4 ? 8 : 6;
  roundRect(c, x - 2.6, y - h, 5.2, h + 2, 1.4); const g = c.createLinearGradient(x - 3, 0, x + 3, 0); g.addColorStop(0, '#fff0b0'); g.addColorStop(0.45, '#f4b93a'); g.addColorStop(1, '#a86a18'); inked(c, g, 1.2);
  glow(c, x, y - h - 2, 8, col, 0.6);
  c.beginPath(); c.moveTo(x, y - h - 5.4); c.lineTo(x + 2.8, y - h - 1.8); c.lineTo(x, y - h + 1); c.lineTo(x - 2.8, y - h - 1.8); c.closePath(); inked(c, shade(col, 0.15), 1.1);
  c.beginPath(); c.moveTo(x, y - h - 4.4); c.lineTo(x - 1.8, y - h - 1.8); c.lineTo(x, y - h - 1.8); c.closePath(); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill();
}

const SOC_TRIM = ['#c98048', '#e4ecf8', '#ffcb3d'];
// Pose le socle (image en cache) puis l'anneau de niveau, seul élément animé
function drawSocle(c, type, level, u, time, fk) {
  const t = c.getTransform(), px = Math.ceil(Math.hypot(t.a, t.b) * u * 72 / 24) * 24, key = type + level + '|' + px;
  let cv = SOC_CACHE.get(key);
  if (!cv) {
    if (SOC_CACHE.size > 260) SOC_CACHE.clear();
    cv = document.createElement('canvas'); cv.width = Math.max(1, px); cv.height = Math.max(1, Math.ceil(px * 54 / 72));
    const b = cv.getContext('2d'); b.scale(px / 72, px / 72); b.translate(36, 20); socPaint(b, type, level); SOC_CACHE.set(key, cv);
  }
  c.drawImage(cv, -36 * u, -20 * u, 72 * u, 54 * u);
  const s = socleStyle(type), hot = level >= 4 || s.hyb, et = hot ? teinteArc(time) : -level;
  c.save(); c.scale(u, u);
  enImage(c, 'anneau' + et, 25, 25 * SOC.K, 25 * SOC.K, (b) => {
    b.scale(1, SOC.K);
    circle(b, 0, 0, 20.5); b.lineWidth = 4.6; b.strokeStyle = INK; b.stroke();
    b.lineWidth = 2.8; b.strokeStyle = hot ? rainbow(et / 9) : SOC_TRIM[level - 1]; b.stroke();
    b.beginPath(); b.arc(0, 0, 20.5, 3.3, 4.6); b.lineWidth = 1.1; b.strokeStyle = 'rgba(255,255,255,0.8)'; b.stroke();
  });
  c.restore();
  if (s.g && !FX.reduced) glow(c, 0, 4 * u, 27 * u, s.g, 0.13 + 0.05 * Math.sin(time * 2.4) + fk * 0.3);
}
// Étoiles de niveau sur un ruban sombre
function drawStars(c, u, n, y, r, hot, time) {
  const et = hot ? teinteArc(time) : -1, gap = r * 1.95;
  c.save(); c.translate(0, y * u); c.scale(u, u);
  enImage(c, 'etoiles' + n + ',' + r + ',' + et, gap * n / 2 + r + 1, r + 2, r + 2, (b) => peindreEtoiles(b, 1, n, 0, r, hot, et / 9));
  c.restore();
}
function peindreEtoiles(c, u, n, y, r, hot, time) {
  const gap = r * 1.95, w = gap * n + r * 0.9;
  roundRect(c, -w / 2 * u, (y - r * 0.8) * u, w * u, r * 1.6 * u, r * 0.8 * u); c.fillStyle = 'rgba(32,20,58,0.72)'; c.fill();
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * gap * u;
    star(c, x, y * u, r * u); c.fillStyle = hot ? rainbow(time, i * 40) : '#ffcb3d'; c.fill(); c.lineWidth = 1 * u; c.strokeStyle = INK; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.75)'; circle(c, x - r * 0.18 * u, (y - r * 0.22) * u, r * 0.2 * u); c.fill();
  }
}
