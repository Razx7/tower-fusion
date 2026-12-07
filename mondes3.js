'use strict';
/* =====================================================================
   MONDES 3 — Cité des Nuages, Cimetière et Cavernes de Cristal
   Chaque monde : scène (décor), boss (dessin) ; thème, château, musique
   sont déclarés dans render.js / chateaux.js / audio.js.
   ===================================================================== */

/* ---------- CITÉ DES NUAGES : îles flottantes, nuages, colonnes ---------- */
const CIEL = {
  init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.3 ? 'cloud' : q < 0.5 ? 'column' : q < 0.75 ? 'islet' : 'banner'), motes: makeMotes(12, r) }; },
  ground(c, r) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7fc4f2'); g.addColorStop(1, '#cfeaff');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    softBlobs(c, r, 30, 'rgba(255,255,255,0.4)', 'rgba(90,150,210,0.2)');
    // mer de nuages sur les bords, rayons du soleil qui tombent du coin haut-gauche
    for (const [x, y, rr] of [[0.05, 0.95, 0.35], [0.5, 1.05, 0.4], [0.95, 0.98, 0.33], [0.02, 0.05, 0.22], [1.0, 0.04, 0.2]]) { const g2 = c.createRadialGradient(x * W, y * H, 0, x * W, y * H, rr * W); g2.addColorStop(0, 'rgba(255,255,255,0.85)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g2; c.fillRect(0, 0, W, H); }
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,240,180,0.07)'; c.beginPath(); c.moveTo(-20, -20); c.lineTo(W * (0.15 + i * 0.16), H + 20); c.lineTo(W * (0.15 + i * 0.16) + 70, H + 20); c.lineTo(10, -20); c.closePath(); c.fill(); } c.restore();
    buildHints(c, 'rgba(255,255,255,0.25)');
    scatter(c, r, 120, (c, q) => { c.fillStyle = q < 0.6 ? 'rgba(255,255,255,0.55)' : 'rgba(255,230,140,0.7)'; if (q < 0.6) { circle(c, 0, 0, 2); c.fill(); circle(c, 3, 1, 1.5); c.fill(); } else { star(c, 0, 0, 2.6); c.fill(); } });
  },
  path(c, pts) {
    pathStroke(c, pts, TILE * 1.1, 'rgba(255,255,255,0.5)');
    pathStroke(c, pts, TILE * 0.98, INK);
    pathStroke(c, pts, TILE * 0.9, '#f2e3b8');
    pathStroke(c, pts, TILE * 0.76, '#fff6dc');
    for (let d = 0; d < PATH_LEN; d += 0.5) { const p = pathSide(d, 0); c.fillStyle = 'rgba(230,190,110,0.5)'; circle(c, p.x, p.y, 1.6); c.fill(); }
    for (let d = 0.4; d < PATH_LEN; d += 1) {           // dalles dorées gravées de runes
      const p = pathSide(d, 0); c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(p.dy, p.dx));
      c.strokeStyle = 'rgba(214,160,50,0.65)'; c.lineWidth = 1.6; c.strokeRect(-9, -9, 18, 18); c.beginPath(); c.moveTo(-3, -4); c.lineTo(3, 0); c.lineTo(-3, 4); c.stroke(); c.restore();
    }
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
      } else if (p.kind === 'banner') {
        const w = Math.sin(time * 2 + p.ph) * (FX.reduced ? 0 : 3);
        c.beginPath(); c.rect(-1.6, -26, 3.2, 44); inked(c, '#d8cdb0', 1.6); circle(c, 0, -27, 3.4); inked(c, '#ffd23f', 1.4);
        c.beginPath(); c.moveTo(1.6, -24); c.quadraticCurveTo(14, -22 + w, 24 + w, -16); c.lineTo(18 + w, -10); c.lineTo(24 + w, -4); c.quadraticCurveTo(14, -8 + w, 1.6, -6); c.closePath(); inked(c, volume(c, 10, -14, 14, '#4aa8ff', 0.4), 1.8);
        c.fillStyle = '#ffd23f'; star(c, 9, -14, 3); c.fill();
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
  ambient: false,
};

/* ---------- CIMETIÈRE : tombes, arbres morts, lune, brume ---------- */
const CRYPTE = {
  init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.28 ? 'tomb' : q < 0.44 ? 'cross' : q < 0.6 ? 'deadtree' : q < 0.78 ? 'lantern' : q < 0.9 ? 'skulls' : 'grave'), motes: makeMotes(10, r) }; },
  ground(c, r) {
    const g = c.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, '#3a3552'); g.addColorStop(1, '#201d33');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    softBlobs(c, r, 26, 'rgba(120,110,170,0.18)', 'rgba(5,5,15,0.35)');
    // pleine lune : halo et disque dans le coin haut-gauche, cratères
    const mg = c.createRadialGradient(W * 0.1, H * 0.08, 5, W * 0.1, H * 0.08, W * 0.4); mg.addColorStop(0, 'rgba(210,220,255,0.4)'); mg.addColorStop(1, 'rgba(210,220,255,0)'); c.fillStyle = mg; c.fillRect(0, 0, W, H);
    c.beginPath(); c.arc(W * 0.1, H * 0.08, 30, 0, 6.283); c.fillStyle = '#eef0ff'; c.fill(); c.fillStyle = 'rgba(150,155,200,0.45)'; for (const [x, y, rr] of [[-9, -6, 7], [8, 5, 9], [-3, 12, 4]]) { circle(c, W * 0.1 + x, H * 0.08 + y, rr); c.fill(); }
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
      } else if (p.kind === 'skulls') {
        for (const [x, y, s] of [[-7, 8, 8], [6, 9, 7], [0, 0, 8]]) { c.beginPath(); c.ellipse(x, y, s, s * 0.9, 0, 0, 6.283); inked(c, volume(c, x - 2, y - 2, s, '#e8e2cc', 0.45), 1.6); c.fillStyle = '#1a1428'; circle(c, x - s * 0.35, y, s * 0.2); c.fill(); circle(c, x + s * 0.35, y, s * 0.2); c.fill(); }
        c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, 16); c.lineTo(14, 12); c.stroke(); c.strokeStyle = '#efe8d0'; c.lineWidth = 2; c.stroke();
      } else if (p.kind === 'grave') {
        c.beginPath(); c.ellipse(0, 6, 17, 9, 0, 0, 6.283); inked(c, '#0c0a16', 2); c.beginPath(); c.ellipse(0, 8, 13, 6, 0, 0, 6.283); c.fillStyle = 'rgba(120,255,170,' + (0.25 + 0.15 * Math.sin(time * 3 + p.ph)) + ')'; c.fill();
        c.beginPath(); c.rect(-3, -16, 6, 18); inked(c, '#8c8aa0', 1.8); c.beginPath(); c.rect(-9, -10, 18, 5); inked(c, '#9d9bb2', 1.8);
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
  ambient: false,
};

/* ---------- CAVERNES DE CRISTAL : amas lumineux, gemmes, lueurs ---------- */
const CRISTAL = {
  init(r) { SCENE = { props: scenePropsFrom(r, (q) => q < 0.5 ? 'cluster' : q < 0.8 ? 'geode' : 'stalag'), motes: makeMotes(14, r) }; },
  ground(c, r) {
    const g = c.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.7); g.addColorStop(0, '#2c4a7a'); g.addColorStop(1, '#101a38');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    softBlobs(c, r, 26, 'rgba(110,200,255,0.14)', 'rgba(5,8,25,0.4)');
    c.save(); c.strokeStyle = 'rgba(130,220,255,0.28)'; c.lineWidth = 3; c.lineCap = 'round';       // veines de lumière dans la roche
    for (let i = 0; i < 9; i++) { let x = r() * W, y = r() * H; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 90; y += (r() - 0.3) * 60; c.lineTo(x, y); } c.stroke(); }
    c.restore();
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
  ambient: false,
};

Object.assign(SCENES, { sky: CIEL, crypt: CRYPTE, crystal: CRISTAL });
