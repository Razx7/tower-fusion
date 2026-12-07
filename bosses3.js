'use strict';
/* =====================================================================
   BOSS des mondes 3 : Griffon royal · La Faucheuse · Colosse de cristal
   Gros modèles détaillés (plumes, âmes, facettes) ; détails réduits si bzLite().
   ===================================================================== */

// Plume effilée : base en (x, y), orientée selon ang
function b3Feather(c, x, y, len, wid, ang, col, lw) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * 0.25, -wid, len * 0.8, -wid * 0.9, len, 0); c.bezierCurveTo(len * 0.8, wid * 0.7, len * 0.25, wid * 0.8, 0, 0); c.closePath();
  inked(c, volume(c, len * 0.35, -wid * 0.3, len * 0.5, col, 0.4), lw);
  c.strokeStyle = shade(col, -0.3); c.lineWidth = Math.max(0.8, lw * 0.4); c.beginPath(); c.moveTo(len * 0.05, 0); c.lineTo(len * 0.9, 0); c.stroke();
  c.restore();
}
function b3Aura(c, x, y, rad, rgb, a) {
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, rad * 0.1, x, y, rad); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
  c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); c.restore();
}

Object.assign(ENEMY_ART, {
  /* ---- Griffon royal : ailes de plumes, corps de lion, tête d'aigle couronnée ---- */
  griffon(c, p) {
    const { r, f, lw } = p, T = bzT(p), lite = bzLite(), gold = p.k('#e8a93a'), cream = p.k('#fff3d6');
    c.save(); c.translate(0, -bz2Bob(p, 0.08) - r * 0.1); c.scale(f, 1);
    if (!lite) b3Aura(c, -r * 0.1, -r * 0.3, r * 1.9, '255,214,90', 0.22 + Math.sin(T * 3) * 0.05);
    const flap = Math.sin(T * 4.2) * 0.32;
    const wing = (sd, far) => {              // far = aile du fond (plus sombre, plus haute)
      c.save(); c.translate(-r * 0.2, -r * 0.3); c.rotate(flap * (far ? 0.8 : 1) + (far ? -0.3 : 0));
      const base = far ? '#cdbf9c' : '#fff6e0';
      for (let i = 0; i < 9; i++) {           // grandes rémiges en éventail
        const a = -2.75 + i * 0.2, len = r * (1.5 - Math.abs(i - 4) * 0.07 + (i < 4 ? 0.1 : 0));
        b3Feather(c, 0, 0, len, r * 0.27, a, p.k(i % 2 ? base : shade(base, -0.09)), lw * 0.55);
      }
      for (let i = 0; i < 6; i++) b3Feather(c, r * 0.04, r * 0.02, r * (0.85 - i * 0.03), r * 0.22, -2.6 + i * 0.26, p.k(far ? '#e0d2ae' : '#ffe6a8'), lw * 0.5);   // couvertures
      c.beginPath(); c.arc(0, 0, r * 0.22, 0, TAU); inked(c, volume(c, 0, 0, r * 0.22, gold, 0.4), lw * 0.8);
      c.restore();
    };
    wing(1, true);
    // queue de lion à touffe
    c.beginPath(); c.moveTo(-r * 0.85, r * 0.15); c.bezierCurveTo(-r * 1.5, r * 0.6, -r * 1.7, -r * 0.1 + Math.sin(T * 3) * r * 0.15, -r * 1.35, -r * 0.55); c.lineWidth = r * 0.2; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.12; c.strokeStyle = gold; c.stroke();
    for (let i = 0; i < 4; i++) b3Feather(c, -r * 1.35, -r * 0.55, r * 0.45, r * 0.12, -2.4 + i * 0.3 + Math.sin(T * 3) * 0.1, p.k('#b8571a'), lw * 0.6);
    // pattes arrière (lion) et serres avant (aigle)
    for (const [x, ph] of [[-0.6, 0], [-0.25, 2.2]]) { const sw = Math.sin(T * 6 + ph) * r * 0.08; c.beginPath(); c.ellipse(x * r + sw, r * 0.72, r * 0.2, r * 0.14, 0, 0, TAU); inked(c, volume(c, x * r, r * 0.7, r * 0.2, shade(gold, -0.15), 0.4), lw); c.beginPath(); c.rect(x * r - r * 0.12 + sw, r * 0.4, r * 0.24, r * 0.3); inked(c, shade(gold, -0.15), lw); }
    for (const [x, ph] of [[0.3, Math.PI], [0.62, Math.PI + 2.2]]) {
      const sw = Math.sin(T * 6 + ph) * r * 0.09;
      c.beginPath(); c.rect(x * r - r * 0.07 + sw, r * 0.35, r * 0.14, r * 0.38); inked(c, p.k('#f0b429'), lw * 0.9);
      for (const dx of [-1, 0, 1]) { c.beginPath(); c.moveTo(x * r + dx * r * 0.1 + sw, r * 0.7); c.quadraticCurveTo(x * r + dx * r * 0.14 + sw, r * 0.88, x * r + dx * r * 0.04 + sw + r * 0.06, r * 0.93); c.lineTo(x * r + dx * r * 0.1 + sw + r * 0.05, r * 0.72); c.closePath(); inked(c, '#fff6e0', lw * 0.7); }
    }
    // corps
    const body = () => { c.beginPath(); c.ellipse(-r * 0.15, r * 0.1, r * 1.0, r * 0.62, 0, 0, TAU); };
    bzBody(c, body, gold, -r * 0.15, r * 0.1, r * 0.95, lw * 1.2);
    c.save(); body(); c.clip(); c.fillStyle = 'rgba(255,240,200,0.55)'; c.beginPath(); c.ellipse(-r * 0.1, r * 0.45, r * 0.8, r * 0.25, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(150,80,20,0.4)'; c.lineWidth = 1.4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-r * 0.7 + i * r * 0.25, -r * 0.3); c.quadraticCurveTo(-r * 0.6 + i * r * 0.25, -r * 0.05, -r * 0.75 + i * r * 0.25, r * 0.15); c.stroke(); } c.restore();
    // collerette de plumes
    for (let i = 0; i < 9; i++) b3Feather(c, r * 0.5, -r * 0.1, r * 0.6, r * 0.14, -2.3 + i * 0.5 + Math.sin(T * 2 + i) * 0.04, p.k(i % 2 ? '#ffffff' : '#fff0cf'), lw * 0.7);
    wing(-1, false);
    // tête d'aigle
    c.save(); c.translate(r * 0.78, -r * 0.5);
    for (let i = 0; i < 5; i++) b3Feather(c, -r * 0.1, -r * 0.3, r * 0.5, r * 0.1, -2.0 + i * 0.28 + Math.sin(T * 5 + i) * 0.05, p.k(i % 2 ? '#ffd23f' : '#f0a020'), lw * 0.6);   // huppe
    const head = () => { c.beginPath(); c.ellipse(0, 0, r * 0.5, r * 0.46, 0, 0, TAU); };
    bzBody(c, head, cream, 0, 0, r * 0.5, lw);
    c.beginPath(); c.moveTo(r * 0.28, -r * 0.16); c.bezierCurveTo(r * 0.85, -r * 0.2, r * 1.0, r * 0.15, r * 0.7, r * 0.42); c.quadraticCurveTo(r * 0.55, r * 0.22, r * 0.3, r * 0.2); c.closePath(); inked(c, volume(c, r * 0.5, 0, r * 0.4, p.k('#ffc12e'), 0.5), lw);
    c.beginPath(); c.moveTo(r * 0.36, r * 0.1); c.quadraticCurveTo(r * 0.6, r * 0.2, r * 0.74, r * 0.34); c.strokeStyle = INK; c.lineWidth = lw * 0.8; c.stroke();
    bz2Eye(c, p, r * 0.12, -r * 0.1, r * 0.17, '#ff9a1f', 1);
    c.beginPath(); c.moveTo(-r * 0.12, -r * 0.3); c.lineTo(r * 0.38, -r * 0.14); c.lineWidth = lw * 1.4; c.strokeStyle = INK; c.stroke();   // sourcil sévère
    // couronne
    c.beginPath(); c.moveTo(-r * 0.28, -r * 0.4); c.lineTo(-r * 0.32, -r * 0.82); c.lineTo(-r * 0.14, -r * 0.6); c.lineTo(r * 0.02, -r * 0.92); c.lineTo(r * 0.18, -r * 0.6); c.lineTo(r * 0.34, -r * 0.8); c.lineTo(r * 0.3, -r * 0.4); c.closePath(); inked(c, '#ffd23f', lw * 0.9);
    for (const [x, y, gc] of [[-0.3, -0.8, '#4dd0ff'], [0.02, -0.92, '#ff4d6d'], [0.34, -0.8, '#7dff8a']]) { c.fillStyle = gc; circle(c, x * r, y * r, r * 0.06); c.fill(); }
    c.restore();
    if (!lite) bz3Sparks(c, p, T, 5, -r * 0.2, -r * 0.2, r * 1.4, r * 1.0, '#ffe27a', 2.2);
    c.restore();
  },

  /* ---- La Faucheuse : cape en lambeaux, crâne, âmes captives, faux spectrale ---- */
  faucheuse(c, p) {
    const { r, f, lw } = p, T = bzT(p), lite = bzLite();
    c.save(); c.translate(0, -bz2Bob(p, 0.1) - r * 0.15); c.scale(f, 1);
    if (!lite) b3Aura(c, 0, r * 0.1, r * 1.8, '120,255,190', 0.16 + Math.sin(T * 2.4) * 0.04);
    // âmes captives qui tournent autour
    if (!lite) for (let i = 0; i < 3; i++) {
      const a = T * 1.4 + i * 2.094, x = Math.cos(a) * r * 1.05, y = Math.sin(a) * r * 0.35 - r * 0.1 + Math.sin(T * 2 + i) * r * 0.1;
      c.save(); c.translate(x, y); c.globalAlpha = 0.55 + 0.2 * Math.sin(T * 3 + i);
      c.beginPath(); c.moveTo(-r * 0.12, r * 0.14); c.quadraticCurveTo(-r * 0.16, -r * 0.18, 0, -r * 0.2); c.quadraticCurveTo(r * 0.16, -r * 0.18, r * 0.12, r * 0.14); c.quadraticCurveTo(r * 0.04, r * 0.08, 0, r * 0.2); c.quadraticCurveTo(-r * 0.04, r * 0.08, -r * 0.12, r * 0.14); c.closePath(); c.fillStyle = '#b8ffe0'; c.fill();
      c.fillStyle = '#1a3a30'; circle(c, -r * 0.05, -r * 0.06, r * 0.025); c.fill(); circle(c, r * 0.05, -r * 0.06, r * 0.025); c.fill(); c.restore();
    }
    // faux (derrière), lame lumineuse
    c.save(); c.translate(r * 0.95, -r * 0.1); c.rotate(-0.18 + Math.sin(T * 1.6) * 0.05);
    c.beginPath(); c.moveTo(0, r * 1.25); c.lineTo(0, -r * 1.4); c.lineWidth = r * 0.14; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.08; c.strokeStyle = '#7a6248'; c.stroke();
    c.beginPath(); c.moveTo(0, -r * 1.42); c.bezierCurveTo(r * 0.7, -r * 1.75, r * 1.45, -r * 1.2, r * 1.35, -r * 0.45); c.bezierCurveTo(r * 1.1, -r * 1.0, r * 0.6, -r * 1.2, 0, -r * 1.12); c.closePath();
    const bl = c.createLinearGradient(0, -r * 1.4, r * 1.3, -r * 0.5); bl.addColorStop(0, '#f2fcff'); bl.addColorStop(0.6, '#9fd8f0'); bl.addColorStop(1, '#4a6a9a'); inked(c, bl, lw * 1.1);
    if (!lite) b3Aura(c, r * 0.8, -r * 1.0, r * 0.9, '150,230,255', 0.35);
    c.restore();
    // cape : couches déchirées
    const cloak = (col, w, bot, wob) => () => {
      c.beginPath(); c.moveTo(-w * 0.45, -r * 0.75); c.quadraticCurveTo(-w, -r * 0.1, -w, bot);
      for (let i = 0; i <= 8; i++) { const x = -w + i * (w * 2 / 8); c.lineTo(x, bot + (i % 2 ? r * 0.28 : 0) + Math.sin(T * 3 + i * 1.3 + wob) * r * 0.07); }
      c.quadraticCurveTo(w, -r * 0.1, w * 0.45, -r * 0.75); c.closePath();
    };
    bzBody(c, cloak('#241d3c', r * 0.95, r * 0.95, 0), p.k('#1d1733'), 0, 0, r * 0.95, lw * 1.2);
    bzBody(c, cloak('#2f2650', r * 0.7, r * 0.85, 2), p.k('#2f2650'), 0, 0, r * 0.7, lw);
    c.save(); cloak('', r * 0.95, r * 0.95, 0)(); c.clip();
    c.strokeStyle = 'rgba(140,255,200,0.35)'; c.lineWidth = 1.6; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * r * 0.2, -r * 0.2); c.quadraticCurveTo(i * r * 0.3, r * 0.4, i * r * 0.26, r * 1.1); c.stroke(); }
    c.restore();
    // sablier à la ceinture
    c.save(); c.translate(-r * 0.4, r * 0.25); c.beginPath(); c.moveTo(-r * 0.1, -r * 0.16); c.lineTo(r * 0.1, -r * 0.16); c.lineTo(0, 0); c.lineTo(r * 0.1, r * 0.16); c.lineTo(-r * 0.1, r * 0.16); c.lineTo(0, 0); c.closePath(); inked(c, '#d8f0ff', lw * 0.7);
    c.fillStyle = '#ffd23f'; c.fillRect(-r * 0.03, r * 0.06 + ((T * 0.5) % 1) * r * 0.06, r * 0.06, r * 0.08); c.restore();
    // capuche
    const hood = () => { c.beginPath(); c.moveTo(-r * 0.62, -r * 0.35); c.quadraticCurveTo(-r * 0.7, -r * 1.2, 0, -r * 1.3); c.quadraticCurveTo(r * 0.7, -r * 1.2, r * 0.62, -r * 0.35); c.quadraticCurveTo(r * 0.3, -r * 0.2, 0, -r * 0.3); c.quadraticCurveTo(-r * 0.3, -r * 0.2, -r * 0.62, -r * 0.35); c.closePath(); };
    bzBody(c, hood, p.k('#241d3c'), 0, -r * 0.8, r * 0.7, lw * 1.1);
    c.beginPath(); c.ellipse(0, -r * 0.72, r * 0.42, r * 0.44, 0, 0, TAU); c.fillStyle = '#07050f'; c.fill();
    // crâne
    c.beginPath(); c.ellipse(0, -r * 0.74, r * 0.3, r * 0.32, 0, 0, TAU); inked(c, volume(c, -r * 0.05, -r * 0.8, r * 0.3, p.k('#f1ecd8'), 0.45), lw * 0.8);
    c.beginPath(); c.rect(-r * 0.16, -r * 0.5, r * 0.32, r * 0.14); inked(c, '#e6dfc6', lw * 0.7);
    c.strokeStyle = INK; c.lineWidth = lw * 0.55; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(i * r * 0.065, -r * 0.5); c.lineTo(i * r * 0.065, -r * 0.37); } c.stroke();
    for (const sd of [-1, 1]) { c.fillStyle = '#05030c'; c.beginPath(); c.ellipse(sd * r * 0.12, -r * 0.78, r * 0.09, r * 0.11, sd * 0.2, 0, TAU); c.fill(); b3Aura(c, sd * r * 0.12, -r * 0.78, r * 0.3, '120,255,190', 0.9); c.fillStyle = '#c8ffe4'; circle(c, sd * r * 0.12, -r * 0.78, r * 0.035); c.fill(); }
    c.beginPath(); c.moveTo(-r * 0.04, -r * 0.62); c.lineTo(0, -r * 0.55); c.lineTo(r * 0.04, -r * 0.62); c.closePath(); c.fillStyle = '#0a0612'; c.fill();
    // mains squelettiques sur le manche
    for (const [x, y] of [[r * 0.82, r * 0.2], [r * 0.9, -r * 0.18]]) { c.save(); c.translate(x, y); c.rotate(-0.18); c.beginPath(); c.ellipse(0, 0, r * 0.15, r * 0.1, 0, 0, TAU); inked(c, '#efe8d0', lw * 0.7); c.strokeStyle = INK; c.lineWidth = lw * 0.5; c.beginPath(); for (const dx of [-1, 0, 1]) { c.moveTo(dx * r * 0.06, -r * 0.08); c.lineTo(dx * r * 0.06, r * 0.09); } c.stroke(); c.restore(); }
    // brume au sol
    if (!lite) { c.save(); c.globalAlpha = 0.5; for (let i = 0; i < 5; i++) { const x = (i - 2) * r * 0.4 + Math.sin(T * 1.2 + i) * r * 0.1; c.fillStyle = 'rgba(160,255,210,0.28)'; c.beginPath(); c.ellipse(x, r * 1.05, r * 0.3, r * 0.1, 0, 0, TAU); c.fill(); } c.restore(); }
    c.restore();
  },

  /* ---- Colosse de cristal : facettes, poings flottants, cœur rayonnant ---- */
  colosse(c, p) {
    const { r, f, lw } = p, T = bzT(p), lite = bzLite(), pulse = 0.65 + Math.sin(T * 3) * 0.3;
    c.save(); c.translate(0, -bz2Bob(p, 0.05)); c.scale(f, 1);
    if (!lite) b3Aura(c, 0, -r * 0.1, r * 2.0, '120,200,255', 0.2 + pulse * 0.08);
    // éclats en orbite
    if (!lite) for (let i = 0; i < 6; i++) {
      const a = T * 0.9 + i * 1.047, x = Math.cos(a) * r * 1.35, y = Math.sin(a) * r * 0.5 - r * 0.2, s = r * (0.1 + (i % 3) * 0.04);
      c.save(); c.translate(x, y); c.rotate(T * 1.5 + i); c.beginPath(); c.moveTo(0, -s * 1.6); c.lineTo(s, 0); c.lineTo(0, s * 1.6); c.lineTo(-s, 0); c.closePath(); inked(c, volume(c, 0, -s * 0.5, s * 1.4, ['#6fd0ff', '#c070ff', '#5fe8b0'][i % 3], 0.5), lw * 0.7); c.restore();
    }
    // jambes massives
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * r * 0.25, r * 0.35); c.lineTo(sx * r * 0.62, r * 0.35); c.lineTo(sx * r * 0.7, r * 1.0); c.lineTo(sx * r * 0.18, r * 1.0); c.closePath(); inked(c, volume(c, sx * r * 0.4, r * 0.6, r * 0.5, p.k('#4a68a8'), 0.4), lw); }
    // poings flottants (le bras ne touche pas le corps : énergie entre les deux)
    for (const sx of [-1, 1]) {
      const bob = Math.sin(T * 2 + sx) * r * 0.06, hx = sx * r * 1.15, hy = r * 0.15 + bob;
      if (!lite) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(160,230,255,0.55)'; c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(sx * r * 0.75, -r * 0.3); c.lineTo(hx - sx * r * 0.2, hy - r * 0.05); c.stroke(); c.restore(); }
      c.beginPath(); c.moveTo(hx - r * 0.28, hy - r * 0.15); c.lineTo(hx - r * 0.1, hy - r * 0.38); c.lineTo(hx + r * 0.22, hy - r * 0.28); c.lineTo(hx + r * 0.32, hy + r * 0.12); c.lineTo(hx + r * 0.08, hy + r * 0.36); c.lineTo(hx - r * 0.24, hy + r * 0.26); c.closePath(); inked(c, volume(c, hx - r * 0.05, hy - r * 0.1, r * 0.4, p.k('#7cc4ff'), 0.55), lw * 1.1);
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.moveTo(hx - r * 0.2, hy - r * 0.12); c.lineTo(hx - r * 0.06, hy - r * 0.3); c.lineTo(hx + r * 0.02, hy - r * 0.1); c.closePath(); c.fill();
    }
    // torse à facettes
    const torso = () => { c.beginPath(); c.moveTo(-r * 0.72, r * 0.45); c.lineTo(-r * 0.92, -r * 0.2); c.lineTo(-r * 0.55, -r * 0.7); c.lineTo(r * 0.55, -r * 0.7); c.lineTo(r * 0.92, -r * 0.2); c.lineTo(r * 0.72, r * 0.45); c.closePath(); };
    bzBody(c, torso, p.k('#5aa8ec'), 0, -r * 0.1, r * 0.95, lw * 1.2);
    c.save(); torso(); c.clip();
    const facets = [[-0.92, -0.2, -0.55, -0.7, 0, 0.0, 0.18], [-0.55, -0.7, 0.55, -0.7, 0, 0.0, 0.3], [0.92, -0.2, 0.55, -0.7, 0, 0.0, -0.18], [-0.72, 0.45, -0.92, -0.2, 0, 0.0, -0.2], [0.72, 0.45, 0.92, -0.2, 0, 0.0, 0.12], [-0.72, 0.45, 0.72, 0.45, 0, 0.0, -0.3]];
    for (const [x1, y1, x2, y2, cx, cy, sh] of facets) { c.beginPath(); c.moveTo(x1 * r, y1 * r); c.lineTo(x2 * r, y2 * r); c.lineTo(cx * r, cy * r); c.closePath(); c.fillStyle = sh > 0 ? 'rgba(255,255,255,' + sh + ')' : 'rgba(10,20,80,' + (-sh) + ')'; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.2; c.stroke(); }
    c.restore();
    // cœur rayonnant
    if (!lite) { c.save(); c.translate(0, -r * 0.05); c.rotate(T * 0.8); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.fillStyle = 'rgba(255,255,255,' + 0.25 * pulse + ')'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-r * 0.05, r * 0.6); c.lineTo(r * 0.05, r * 0.6); c.closePath(); c.fill(); } c.restore(); }
    b3Aura(c, 0, -r * 0.05, r * 0.7, '255,255,255', pulse);
    c.beginPath(); c.moveTo(0, -r * 0.38); c.lineTo(r * 0.2, -r * 0.05); c.lineTo(0, r * 0.28); c.lineTo(-r * 0.2, -r * 0.05); c.closePath(); inked(c, '#f4ffff', lw * 0.9);
    c.strokeStyle = 'rgba(255,120,220,0.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-r * 0.6, r * 0.3); c.lineTo(-r * 0.35, r * 0.1); c.lineTo(-r * 0.45, -r * 0.1); c.moveTo(r * 0.65, -r * 0.05); c.lineTo(r * 0.4, r * 0.12); c.lineTo(r * 0.5, r * 0.3); c.stroke();   // failles lumineuses
    // épaules en cristaux
    for (const sx of [-1, 1]) for (const [dx, h, a] of [[0.55, 0.62, 0.35], [0.82, 0.45, 0.65]]) { c.save(); c.translate(sx * dx * r, -r * 0.55 + (dx > 0.7 ? r * 0.2 : 0)); c.rotate(sx * a); c.beginPath(); c.moveTo(-r * 0.11, 0); c.lineTo(0, -h * r); c.lineTo(r * 0.11, 0); c.closePath(); inked(c, volume(c, 0, -h * r * 0.5, r * 0.3, p.k(sx > 0 ? '#c070ff' : '#7a9cff'), 0.5), lw * 0.8); c.restore(); }
    // tête
    c.save(); c.translate(0, -r * 0.98);
    for (const [x, h, a] of [[-0.22, 0.4, -0.3], [0, 0.55, 0], [0.22, 0.4, 0.3]]) { c.save(); c.translate(x * r, -r * 0.2); c.rotate(a); c.beginPath(); c.moveTo(-r * 0.07, 0); c.lineTo(0, -h * r); c.lineTo(r * 0.07, 0); c.closePath(); inked(c, p.k('#ff9ad8'), lw * 0.7); c.restore(); }
    const head = () => { c.beginPath(); c.moveTo(-r * 0.36, r * 0.05); c.lineTo(-r * 0.3, -r * 0.3); c.lineTo(0, -r * 0.4); c.lineTo(r * 0.3, -r * 0.3); c.lineTo(r * 0.36, r * 0.05); c.lineTo(r * 0.18, r * 0.3); c.lineTo(-r * 0.18, r * 0.3); c.closePath(); };
    bzBody(c, head, p.k('#8ad0ff'), 0, 0, r * 0.4, lw);
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * r * 0.06, -r * 0.06); c.lineTo(sd * r * 0.28, -r * 0.12); c.lineTo(sd * r * 0.22, r * 0.02); c.closePath(); c.fillStyle = '#ff4fa8'; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.6; c.stroke(); b3Aura(c, sd * r * 0.2, -r * 0.06, r * 0.28, '255,100,200', 0.8); }
    c.strokeStyle = INK; c.lineWidth = lw * 0.7; c.beginPath(); c.moveTo(-r * 0.14, r * 0.17); c.lineTo(r * 0.14, r * 0.17); c.stroke();
    c.restore();
    c.restore();
  },
});
