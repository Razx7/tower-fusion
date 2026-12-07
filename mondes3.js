'use strict';
/* =====================================================================
   MONDES 3 — Cité des Nuages, Cimetière et Cavernes de Cristal
   Chaque monde : scène (décor), boss (dessin) ; thème, château, musique
   sont déclarés dans render.js / chateaux.js / audio.js.
   ===================================================================== */

/* ---------- CITÉ DES NUAGES : îles flottantes, nuages, colonnes ---------- */
const CIEL = {
  init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.4 ? 'cloud' : q < 0.7 ? 'column' : 'islet'), motes: makeMotes(12, r) }; },
  ground(c, r) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7fc4f2'); g.addColorStop(1, '#cfeaff');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    softBlobs(c, r, 30, 'rgba(255,255,255,0.4)', 'rgba(90,150,210,0.2)');
    buildHints(c, 'rgba(255,255,255,0.25)');
    scatter(c, r, 120, (c, q) => { c.fillStyle = q < 0.6 ? 'rgba(255,255,255,0.55)' : 'rgba(255,230,140,0.7)'; if (q < 0.6) { circle(c, 0, 0, 2); c.fill(); circle(c, 3, 1, 1.5); c.fill(); } else { star(c, 0, 0, 2.6); c.fill(); } });
  },
  path(c, pts) {
    pathStroke(c, pts, TILE * 1.1, 'rgba(255,255,255,0.5)');
    pathStroke(c, pts, TILE * 0.98, INK);
    pathStroke(c, pts, TILE * 0.9, '#f2e3b8');
    pathStroke(c, pts, TILE * 0.76, '#fff6dc');
    for (let d = 0; d < PATH_LEN; d += 0.5) { const p = pathSide(d, 0); c.fillStyle = 'rgba(230,190,110,0.5)'; circle(c, p.x, p.y, 1.6); c.fill(); }
  },
  shadows(c) { propShadows(c, 0.25); },
  light(c) { vignette(c, 'rgba(40,90,170,0.35)', 0.35); },
  low(time) {
    drawSceneProps((c, p) => {
      if (p.kind === 'cloud') {
        const b = Math.sin(time * 0.8 + p.ph) * (FX.reduced ? 0 : 2);
        c.translate(0, b);
        for (const [x, y, rr] of [[-12, 4, 9], [-2, -4, 12], [10, 2, 10], [0, 6, 10]]) { circle(c, x, y, rr); c.fillStyle = '#fff'; c.fill(); }
        c.strokeStyle = 'rgba(70,120,190,0.55)'; c.lineWidth = 2; c.beginPath(); c.arc(-2, -4, 12, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      } else if (p.kind === 'column') {
        c.beginPath(); c.rect(-6, -14, 12, 30); inked(c, volume(c, -2, 0, 14, '#f4efe2', 0.35), 2);
        c.beginPath(); c.rect(-9, -19, 18, 6); inked(c, '#e6dcc4', 1.8); c.beginPath(); c.rect(-9, 15, 18, 5); inked(c, '#e6dcc4', 1.8);
        c.strokeStyle = 'rgba(150,130,90,0.5)'; c.lineWidth = 1; for (const x of [-2, 2]) { c.beginPath(); c.moveTo(x, -12); c.lineTo(x, 14); c.stroke(); }
      } else {
        const b = Math.sin(time * 0.9 + p.ph) * (FX.reduced ? 0 : 3);
        c.translate(0, b);
        c.beginPath(); c.moveTo(-20, -2); c.quadraticCurveTo(0, -12, 20, -2); c.lineTo(10, 8); c.lineTo(2, 20); c.lineTo(-6, 9); c.closePath(); inked(c, volume(c, -4, 4, 20, '#b09a78', 0.35), 2.2);
        c.beginPath(); c.ellipse(0, -3, 20, 6, 0, 0, 6.283); inked(c, volume(c, -4, -4, 14, '#7fd06a', 0.4), 2);
        c.beginPath(); c.arc(-6, -12, 5, 0, 6.283); inked(c, '#4aa84a', 1.6); c.beginPath(); c.arc(4, -14, 6, 0, 6.283); inked(c, '#5fc05a', 1.6);
      }
    }, time);
  },
  high(time, dt) {
    if (FX.reduced) return;
    for (const m of SCENE.motes) {
      moveMote(m, 0.35 * m.s, Math.sin(time * 0.7 + m.ph) * 0.03, dt);
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; circle(ctx, m.x * TILE, m.y * TILE, 2 + m.s); ctx.fill();
    }
  },
  ambient: false,
};

/* ---------- CIMETIÈRE : tombes, arbres morts, lune, brume ---------- */
const CRYPTE = {
  init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.4 ? 'tomb' : q < 0.62 ? 'cross' : q < 0.82 ? 'deadtree' : 'lantern'), motes: makeMotes(10, r) }; },
  ground(c, r) {
    const g = c.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, '#3a3552'); g.addColorStop(1, '#201d33');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    softBlobs(c, r, 26, 'rgba(120,110,170,0.18)', 'rgba(5,5,15,0.35)');
    buildHints(c, 'rgba(200,190,255,0.07)');
    scatter(c, r, 130, (c, q) => {
      if (q < 0.5) { c.strokeStyle = 'rgba(90,150,90,0.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 2); c.lineTo(-1.5, -3); c.moveTo(0, 2); c.lineTo(1.5, -2); c.stroke(); }
      else if (q < 0.8) { c.fillStyle = 'rgba(210,205,225,0.3)'; circle(c, 0, 0, 1.6); c.fill(); }
      else { c.fillStyle = 'rgba(180,170,210,0.35)'; c.beginPath(); c.ellipse(0, 0, 3, 1.4, 0, 0, 6.283); c.fill(); }
    });
  },
  path(c, pts) {
    pathStroke(c, pts, TILE * 1.08, 'rgba(160,140,230,0.25)');
    pathStroke(c, pts, TILE * 0.96, INK);
    pathStroke(c, pts, TILE * 0.88, '#6a6180');
    pathStroke(c, pts, TILE * 0.74, '#7d7396');
    for (let d = 0; d < PATH_LEN; d += 0.42) { const p = pathSide(d, ((d * 7 | 0) % 3 - 1) * 0.22); c.fillStyle = 'rgba(30,25,50,0.45)'; circle(c, p.x, p.y, 2.2); c.fill(); }
  },
  shadows(c) { propShadows(c, 0.5); },
  light(c) { vignette(c, 'rgba(10,5,30,0.62)', 0.45); },
  low(time) {
    drawSceneProps((c, p) => {
      if (p.kind === 'tomb') {
        c.beginPath(); c.moveTo(-10, 16); c.lineTo(-10, -4); c.arc(0, -4, 10, Math.PI, 0); c.lineTo(10, 16); c.closePath(); inked(c, volume(c, -3, 2, 16, '#9a97ac', 0.4), 2.2);
        c.strokeStyle = 'rgba(50,45,70,0.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 2); c.moveTo(-4, -4); c.lineTo(4, -4); c.stroke();
        c.fillStyle = 'rgba(80,140,80,0.7)'; c.beginPath(); c.ellipse(-6, 15, 6, 2.4, 0, 0, 6.283); c.fill();
      } else if (p.kind === 'cross') {
        c.beginPath(); c.rect(-3, -18, 6, 36); inked(c, '#8c8aa0', 2); c.beginPath(); c.rect(-10, -10, 20, 6); inked(c, '#9d9bb2', 2);
      } else if (p.kind === 'deadtree') {
        c.strokeStyle = INK; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 18); c.lineTo(0, -8); c.moveTo(0, 2); c.lineTo(-12, -10); c.moveTo(0, -4); c.lineTo(11, -16); c.stroke();
        c.strokeStyle = '#4a3f58'; c.lineWidth = 4.4; c.stroke();
      } else {
        const fl = FX.reduced ? 1 : 0.85 + Math.sin(time * 6 + p.ph) * 0.15;
        c.beginPath(); c.rect(-1.5, -6, 3, 24); inked(c, '#4a3f58', 1.6);
        c.beginPath(); c.rect(-6, -18, 12, 12); inked(c, '#3a3350', 2); c.fillStyle = 'rgba(140,255,170,' + (0.8 * fl) + ')'; circle(c, 0, -12, 3.6); c.fill();
        c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(120,255,160,' + (0.18 * fl) + ')'; circle(c, 0, -12, 15); c.fill(); c.restore();
      }
    }, time);
  },
  high(time, dt) {
    if (FX.reduced) return;
    for (const m of SCENE.motes) {            // âmes qui flottent
      moveMote(m, Math.sin(time * 0.6 + m.ph) * 0.04, -0.12 * m.s, dt);
      ctx.fillStyle = 'rgba(160,255,200,' + (0.25 + 0.2 * Math.sin(time * 2 + m.ph)) + ')'; circle(ctx, m.x * TILE, m.y * TILE, 2 + m.s * 1.5); ctx.fill();
    }
    ctx.fillStyle = 'rgba(180,170,230,' + (0.05 + Math.sin(time * 0.4) * 0.02) + ')'; ctx.fillRect(0, H * 0.55, W, H * 0.45);
  },
  ambient: false,
};

/* ---------- CAVERNES DE CRISTAL : amas lumineux, gemmes, lueurs ---------- */
const CRISTAL = {
  init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.5 ? 'cluster' : q < 0.8 ? 'geode' : 'stalag'), motes: makeMotes(14, r) }; },
  ground(c, r) {
    const g = c.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.7); g.addColorStop(0, '#2c4a7a'); g.addColorStop(1, '#101a38');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    softBlobs(c, r, 26, 'rgba(110,200,255,0.14)', 'rgba(5,8,25,0.4)');
    buildHints(c, 'rgba(150,220,255,0.09)');
    scatter(c, r, 150, (c, q) => {
      c.fillStyle = ['rgba(120,220,255,0.55)', 'rgba(220,150,255,0.5)', 'rgba(150,255,220,0.5)'][(q * 30 | 0) % 3];
      c.beginPath(); c.moveTo(0, -3.4); c.lineTo(2, 0); c.lineTo(0, 3.4); c.lineTo(-2, 0); c.closePath(); c.fill();
    });
  },
  path(c, pts) {
    pathStroke(c, pts, TILE * 1.1, 'rgba(120,220,255,0.3)');
    pathStroke(c, pts, TILE * 0.98, INK);
    pathStroke(c, pts, TILE * 0.9, '#4a5a9a');
    pathStroke(c, pts, TILE * 0.76, '#66789e');
    for (let d = 0; d < PATH_LEN; d += 0.55) { const p = pathSide(d, ((d * 5 | 0) % 2 ? 0.3 : -0.3)); c.fillStyle = '#bfeaff'; c.beginPath(); c.moveTo(p.x, p.y - 3); c.lineTo(p.x + 2, p.y); c.lineTo(p.x, p.y + 3); c.lineTo(p.x - 2, p.y); c.closePath(); c.fill(); }
  },
  shadows(c) { propShadows(c, 0.45); },
  light(c) { vignette(c, 'rgba(5,10,40,0.6)', 0.45); },
  low(time) {
    drawSceneProps((c, p) => {
      const cols = [['#5fd0ff', '#bff0ff'], ['#c070ff', '#ecc8ff'], ['#5fe8b0', '#c8ffe8']][(p.ph * 3 | 0) % 3];
      const glow = FX.reduced ? 1 : 0.75 + Math.sin(time * 2 + p.ph) * 0.25;
      if (p.kind === 'cluster') {
        for (const [x, h, w, a] of [[-9, 22, 7, -0.2], [0, 30, 9, 0], [9, 20, 7, 0.22]]) {
          c.save(); c.translate(x, 14); c.rotate(a);
          c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w / 2, -h * 0.7); c.lineTo(0, -h); c.lineTo(w / 2, -h * 0.7); c.lineTo(w / 2, 0); c.closePath(); inked(c, volume(c, -2, -h * 0.5, w, cols[0], 0.45), 2);
          c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(-w / 2 + 1.4, -h * 0.65, 1.8, h * 0.5); c.restore();
        }
      } else if (p.kind === 'geode') {
        c.beginPath(); c.ellipse(0, 6, 17, 12, 0, 0, 6.283); inked(c, volume(c, -4, 2, 16, '#6a6a86', 0.4), 2.2);
        c.beginPath(); c.ellipse(0, 4, 10, 6.4, 0, 0, 6.283); c.fillStyle = cols[1]; c.fill();
        c.fillStyle = cols[0]; for (const x of [-5, 0, 5]) { c.beginPath(); c.moveTo(x - 2, 6); c.lineTo(x, -3 - (x === 0 ? 3 : 0)); c.lineTo(x + 2, 6); c.closePath(); c.fill(); }
      } else {
        c.beginPath(); c.moveTo(-9, 18); c.lineTo(-3, -14); c.lineTo(2, -4); c.lineTo(5, -18); c.lineTo(10, 18); c.closePath(); inked(c, volume(c, -2, 0, 16, '#7a7a96', 0.4), 2.2);
      }
      if (p.kind !== 'stalag') { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = cols[0].replace('#', '#') + '00'; const g = c.createRadialGradient(0, 0, 2, 0, 0, 26); g.addColorStop(0, 'rgba(150,230,255,' + (0.3 * glow) + ')'); g.addColorStop(1, 'rgba(150,230,255,0)'); c.fillStyle = g; c.fillRect(-26, -26, 52, 52); c.restore(); }
    }, time);
  },
  high(time, dt) {
    if (FX.reduced) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const m of SCENE.motes) {
      moveMote(m, Math.sin(time * 0.5 + m.ph) * 0.03, -0.05 * m.s, dt);
      ctx.fillStyle = 'rgba(190,235,255,' + (0.3 + 0.3 * Math.sin(time * 3 + m.ph)) + ')'; circle(ctx, m.x * TILE, m.y * TILE, 1.4 + m.s); ctx.fill();
    }
    ctx.restore();
  },
  ambient: false,
};

Object.assign(SCENES, { sky: CIEL, crypt: CRYPTE, crystal: CRISTAL });

/* ---------- BOSS ---------- */
Object.assign(ENEMY_ART, {
  /* Griffon royal : corps de lion, ailes d'aigle déployées, bec doré */
  griffon(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, -bz2Bob(p, 0.07)); c.scale(f, 1);
    const flap = Math.sin(T * 4) * 0.28;
    for (const sd of [-1, 1]) {               // ailes
      c.save(); c.translate(-r * 0.1, -r * 0.2); c.rotate(sd * (0.5 + flap) - 1.1);
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * 0.4, -r * 1.5, r * 1.3, -r * 1.2); c.quadraticCurveTo(r * 1.0, -r * 0.7, r * 1.2, -r * 0.4); c.quadraticCurveTo(r * 0.8, -r * 0.3, r * 0.9, 0); c.quadraticCurveTo(r * 0.4, r * 0.1, 0, 0);
      inked(c, p.k(sd > 0 ? '#f4f0e0' : '#d8d0b8'), lw * 1.2); c.restore();
    }
    c.beginPath(); c.moveTo(-r * 0.8, r * 0.2); c.quadraticCurveTo(-r * 1.4, r * 0.5 + Math.sin(T * 3) * r * 0.1, -r * 1.3, -r * 0.1); c.lineWidth = r * 0.22; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke();
    for (const [x, ph] of [[-0.5, 0], [0.35, Math.PI]]) leg(c, p, x * r, r * 0.5, r * 0.45, ph, shade(col, -0.3));
    const body = () => { c.beginPath(); c.ellipse(-r * 0.15, r * 0.1, r * 0.95, r * 0.6, 0, 0, TAU); };
    bzBody(c, body, col, -r * 0.15, r * 0.1, r * 0.9, lw * 1.2);
    c.save(); c.translate(r * 0.7, -r * 0.35);   // tête d'aigle
    c.beginPath(); c.arc(0, 0, r * 0.45, 0, TAU); bzBody(c, () => { c.beginPath(); c.arc(0, 0, r * 0.45, 0, TAU); }, p.k('#fff6e0'), 0, 0, r * 0.45, lw);
    c.beginPath(); c.moveTo(r * 0.3, -r * 0.1); c.quadraticCurveTo(r * 0.8, -r * 0.05, r * 0.7, r * 0.3); c.quadraticCurveTo(r * 0.45, r * 0.1, r * 0.3, r * 0.15); c.closePath(); inked(c, p.k('#ffcb3d'), lw * 0.9);
    bz2Eye(c, p, r * 0.12, -r * 0.1, r * 0.13, '#e8a020', 1);
    c.beginPath(); c.moveTo(-r * 0.2, -r * 0.4); c.lineTo(-r * 0.1, -r * 0.8); c.lineTo(r * 0.05, -r * 0.45); c.lineTo(r * 0.2, -r * 0.8); c.lineTo(r * 0.28, -r * 0.4); c.closePath(); inked(c, '#ffd23f', lw * 0.8);
    c.restore(); c.restore();
  },
  /* Faucheuse : capuche sombre, crâne, faux spectrale */
  faucheuse(c, p) {
    const { r, f, lw } = p, T = bzT(p);
    c.save(); c.translate(0, -bz2Bob(p, 0.09) - r * 0.1); c.scale(f, 1);
    c.save(); c.translate(r * 0.9, -r * 0.1); c.rotate(-0.25 + Math.sin(T * 2) * 0.05);   // faux
    c.beginPath(); c.moveTo(0, r * 1.2); c.lineTo(0, -r * 1.3); c.lineWidth = r * 0.12; c.strokeStyle = INK; c.stroke(); c.lineWidth = r * 0.07; c.strokeStyle = '#6a5a48'; c.stroke();
    c.beginPath(); c.moveTo(0, -r * 1.3); c.quadraticCurveTo(r * 0.9, -r * 1.5, r * 1.1, -r * 0.7); c.quadraticCurveTo(r * 0.6, -r * 1.1, 0, -r * 1.05); c.closePath(); inked(c, p.k('#c8f0ff'), lw);
    c.restore();
    const robe = () => { c.beginPath(); c.moveTo(-r * 0.7, r * 0.9); for (let i = 0; i <= 6; i++) c.lineTo(-r * 0.7 + i * r * 0.233, r * 0.9 + (i % 2 ? r * 0.18 : 0) + Math.sin(T * 3 + i) * r * 0.05); c.quadraticCurveTo(r * 0.75, -r * 0.1, r * 0.3, -r * 0.7); c.lineTo(-r * 0.3, -r * 0.7); c.quadraticCurveTo(-r * 0.75, -r * 0.1, -r * 0.7, r * 0.9); c.closePath(); };
    bzBody(c, robe, p.k('#2a2440'), 0, 0, r * 0.9, lw * 1.2);
    c.beginPath(); c.arc(0, -r * 0.55, r * 0.5, 0, TAU); inked(c, p.k('#1a1530'), lw);
    c.beginPath(); c.ellipse(0, -r * 0.5, r * 0.3, r * 0.34, 0, 0, TAU); inked(c, p.k('#f1ecd8'), lw * 0.8);
    for (const sd of [-1, 1]) { c.fillStyle = '#8affc0'; circle(c, sd * r * 0.12, -r * 0.55, r * 0.09); c.fill(); }
    c.beginPath(); c.moveTo(-r * 0.05, -r * 0.4); c.lineTo(0, -r * 0.34); c.lineTo(r * 0.05, -r * 0.4); c.closePath(); c.fillStyle = INK; c.fill();
    c.strokeStyle = INK; c.lineWidth = lw * 0.6; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(i * r * 0.07, -r * 0.3); c.lineTo(i * r * 0.07, -r * 0.2); } c.stroke();
    c.restore();
  },
  /* Colosse de cristal : bloc taillé, éclats lumineux, cœur qui pulse */
  colosse(c, p) {
    const { r, f, lw } = p, T = bzT(p), pulse = 0.6 + Math.sin(T * 3) * 0.3;
    c.save(); c.translate(0, -bz2Bob(p, 0.04)); c.scale(f, 1);
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * r * 0.5, r * 0.3); c.lineTo(sx * r * 0.7, r * 0.95); c.lineTo(sx * r * 0.25, r * 0.95); c.closePath(); inked(c, p.k('#5a7ab8'), lw); }
    const body = () => { c.beginPath(); c.moveTo(-r * 0.7, r * 0.5); c.lineTo(-r * 0.95, -r * 0.1); c.lineTo(-r * 0.5, -r * 0.75); c.lineTo(r * 0.5, -r * 0.75); c.lineTo(r * 0.95, -r * 0.1); c.lineTo(r * 0.7, r * 0.5); c.closePath(); };
    bzBody(c, body, p.k('#6fb6f0'), 0, -r * 0.1, r * 0.9, lw * 1.2);
    c.save(); body(); c.clip(); c.fillStyle = 'rgba(255,255,255,0.28)'; c.beginPath(); c.moveTo(-r * 0.5, -r * 0.7); c.lineTo(-r * 0.1, -r * 0.7); c.lineTo(-r * 0.6, r * 0.5); c.lineTo(-r * 0.8, r * 0.5); c.closePath(); c.fill(); c.restore();
    for (const [x, h, a] of [[-0.6, 0.55, -0.3], [-0.15, 0.8, -0.05], [0.3, 0.65, 0.12], [0.7, 0.5, 0.35]]) {
      c.save(); c.translate(x * r, -r * 0.7); c.rotate(a); c.beginPath(); c.moveTo(-r * 0.12, 0); c.lineTo(0, -h * r); c.lineTo(r * 0.12, 0); c.closePath(); inked(c, p.k('#c8a0ff'), lw * 0.8); c.restore();
    }
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, -r * 0.05, 1, 0, -r * 0.05, r * 0.5); g.addColorStop(0, 'rgba(255,255,255,' + pulse + ')'); g.addColorStop(1, 'rgba(120,220,255,0)'); c.fillStyle = g; c.fillRect(-r * 0.6, -r * 0.6, r * 1.2, r * 1.2); c.restore();
    c.beginPath(); c.moveTo(0, -r * 0.28); c.lineTo(r * 0.14, -r * 0.05); c.lineTo(0, r * 0.18); c.lineTo(-r * 0.14, -r * 0.05); c.closePath(); inked(c, p.k('#e8ffff'), lw * 0.7);
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.2, -r * 0.55); c.lineTo(sd * r * 0.42, -r * 0.5); c.lineTo(sd * r * 0.3, -r * 0.42); c.closePath(); c.fillStyle = '#ff5a8a'; c.fill(); }
    c.restore();
  },
});
