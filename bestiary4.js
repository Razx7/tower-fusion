'use strict';
/* =====================================================================
   BESTIAIRE 4 — créatures dédiées aux 3 nouveaux mondes (style « vinyle » de bestiary3.js)
   Cité des Nuages : harpie, nuage d'orage, gargouille, sylphe
   Cimetière       : squelette, zombie, vampire, citrouille
   Cavernes        : mineur, ver de roche, prisme, araignée de cristal
   Chaque créature a un caractère : expressions, accessoires et petits gestes animés.
   ===================================================================== */
// Crocs / dents pointues (x, y, taille, nombre)
function b4Fangs(c, x, y, s, n, lw) { for (let i = 0; i < n; i++) { const dx = (i - (n - 1) / 2) * s * 1.1; c.beginPath(); c.moveTo(x + dx - s * 0.4, y); c.lineTo(x + dx, y + s); c.lineTo(x + dx + s * 0.4, y); c.closePath(); inked(c, '#ffffff', lw * 0.5); } }
// Touffe de plumes / poils pointus
function b4Tuft(c, x, y, ang, len, w, n, col, lw, sway) {
  for (let i = 0; i < n; i++) { c.save(); c.translate(x, y); c.rotate(ang + (i - (n - 1) / 2) * 0.32 + (sway || 0) * (i % 2 ? 1 : -1)); c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, -len * 1.1, w * 0.2, -len); c.quadraticCurveTo(w * 1.1, -len * 0.4, w, 0); c.closePath(); inked(c, shade(col, (i % 2) * 0.12), lw * 0.7); c.restore(); }
}
// Reflet brillant en forme de goutte
function b4Shine(c, x, y, s) { if (bzLite()) return; c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(x, y, s * 0.5, s, -0.5, 0, TAU); c.fill(); }

Object.assign(ENEMY_ART, {
  /* ---- Nuages : Harpie — vilaine moqueuse : crête flamboyante, ailes en lambeaux, cri strident (vole) ---- */
  harpie(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), fl = Math.sin(T * 9 + p.ph), mean = p.k('#ffd23f');
    c.save(); c.translate(0, -bz2Bob(p, 0.1)); c.scale(f, 1);
    bzGlow(c, 0, 0, r * 1.5, p.k('#c070ff'), 0.18);
    for (const far of [1, 0]) for (let i = 0; i < 6; i++) {            // ailes : rémiges dépareillées
      c.save(); c.translate(-r * 0.12, -r * 0.1); c.rotate(-1.75 + i * 0.27 + fl * 0.34 * (far ? 0.7 : 1));
      const len = r * (1.3 - i * 0.06 - (i === 3 ? 0.25 : 0));              // une plume cassée
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -r * 0.22, len, i === 3 ? -r * 0.05 : 0); c.quadraticCurveTo(len * 0.5, r * 0.14, 0, 0);
      inked(c, far ? shade(col, -0.35) : (i % 2 ? col : shade(col, 0.2)), lw * 0.8);
      if (!far && !bzLite()) { c.strokeStyle = shade(col, -0.4); c.lineWidth = lw * 0.4; c.beginPath(); c.moveTo(len * 0.1, 0); c.lineTo(len * 0.9, 0); c.stroke(); }
      c.restore();
    }
    for (const [x, sw] of [[-r * 0.12, 0], [r * 0.2, 2]]) {            // serres crochues
      const k = Math.sin(T * 7 + sw) * r * 0.06; bz3Limb(c, x, r * 0.4, x - r * 0.04 + k, r * 0.78, r * 0.11, mean, lw);
      for (const d of [-1, 0, 1]) { c.beginPath(); c.moveTo(x + k + d * r * 0.08, r * 0.76); c.quadraticCurveTo(x + k + d * r * 0.16, r * 0.96, x + k + d * r * 0.05 + r * 0.06, r * 1.0); c.lineTo(x + k + d * r * 0.08 + r * 0.04, r * 0.78); c.closePath(); inked(c, '#fff6dc', lw * 0.5); }
    }
    bz3Fur(c, 0, r * 0.12, r * 0.55, r * 0.5, col, lw, 10, 0.08);
    c.beginPath(); c.ellipse(r * 0.1, r * 0.28, r * 0.34, r * 0.3, 0, 0, TAU); c.fillStyle = p.k('#f7dcff'); c.fill();
    c.strokeStyle = shade('#f7dcff', -0.3); c.lineWidth = lw * 0.4; for (const y of [0.18, 0.3, 0.42]) { c.beginPath(); c.moveTo(r * -0.04, r * y); c.lineTo(r * 0.1, r * (y + 0.06)); c.lineTo(r * 0.24, r * y); c.stroke(); }
    bzBody(c, () => { c.beginPath(); c.arc(r * 0.52, -r * 0.3, r * 0.4, 0, TAU); }, p.k('#fde8d8'), r * 0.52, -r * 0.3, r * 0.4, lw);
    b4Tuft(c, r * 0.42, -r * 0.6, -0.5 + Math.sin(T * 5) * 0.06, r * 0.62, r * 0.12, 5, p.k('#ff5aa8'), lw, Math.sin(T * 6) * 0.05);   // crête rose
    bzBlush(c, r * 0.42, -r * 0.12, r * 0.2);
    c.beginPath(); c.moveTo(r * 0.78, -r * 0.4); c.quadraticCurveTo(r * 1.15, -r * 0.3, r * 1.05, -r * 0.05); c.lineTo(r * 0.78, -r * 0.2); c.closePath(); inked(c, mean, lw * 0.8);   // bec de rapace
    c.beginPath(); c.moveTo(r * 0.78, -r * 0.2); c.quadraticCurveTo(r * 1.0, -r * 0.02, r * 0.95, r * 0.1); c.lineTo(r * 0.76, -r * 0.1); c.closePath(); inked(c, shade(mean, -0.15), lw * 0.7);
    bz3Eye(c, p, r * 0.58, -r * 0.46, r * 0.19, '#ff2a6a', 0.55, col); bz3Eye(c, p, r * 0.34, -r * 0.42, r * 0.14, '#ff2a6a', 0.55, col);
    bzBrow(c, r * 0.6, -r * 0.7, r * 0.18, 0.4, lw);
    c.restore();
  },
  /* ---- Nuages : Nuage d'orage — boudeur qui crache des éclairs, pluie, arc-en-ciel renversé (vole) ---- */
  nuage(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), zap = Math.sin(T * 5 + p.ph) > 0.65;
    c.save(); c.translate(0, -bz2Bob(p, 0.08)); c.scale(f, 1);
    bzGlow(c, 0, 0, r * 1.7, zap ? '#ffe14a' : p.k('#6a7ac0'), zap ? 0.4 : 0.15);
    const puff = [[-0.75, 0.22, 0.42], [-0.4, -0.22, 0.52], [0.05, -0.38, 0.58], [0.5, -0.2, 0.5], [0.78, 0.2, 0.4], [-0.1, 0.3, 0.55], [0.4, 0.3, 0.45]];
    for (const [x, y, s] of puff) bzBody(c, () => { c.beginPath(); c.arc(x * r, y * r, s * r, 0, TAU); }, shade(col, y > 0.1 ? -0.14 : 0.02), x * r, y * r, s * r, lw);
    bzBody(c, () => { c.beginPath(); c.ellipse(0, r * 0.08, r * 0.95, r * 0.55, 0, 0, TAU); }, col, 0, r * 0.1, r * 0.8, 0);
    if (!bzLite()) { c.save(); c.globalAlpha = 0.45; for (const [x, y, s] of [[-0.5, -0.1, 0.17], [0.45, 0.15, 0.2], [0.0, 0.5, 0.15]]) { c.fillStyle = zap ? '#ffe9a0' : '#c8d2ee'; circle(c, x * r, y * r, s * r); c.fill(); } c.restore(); }
    bz3Eye(c, p, -r * 0.28, -r * 0.02, r * 0.22, zap ? '#ffe14a' : '#4aa8ff', 0.5, col); bz3Eye(c, p, r * 0.3, -r * 0.02, r * 0.22, zap ? '#ffe14a' : '#4aa8ff', 0.5, col);
    bzBrow(c, -r * 0.28, -r * 0.3, r * 0.2, 0.35, lw); bzBrow(c, r * 0.3, -r * 0.3, r * 0.2, -0.35, lw);
    bzMouth(c, p, 0, r * 0.3, r * 0.2, zap ? 'teeth' : 'frown'); bzBlush(c, -r * 0.55, r * 0.15, r * 0.2); bzBlush(c, r * 0.58, r * 0.15, r * 0.2);
    if (zap) { c.beginPath(); c.moveTo(r * 0.1, r * 0.55); c.lineTo(-r * 0.12, r * 1.0); c.lineTo(r * 0.04, r * 1.0); c.lineTo(-r * 0.16, r * 1.55); c.lineTo(r * 0.3, r * 0.92); c.lineTo(r * 0.12, r * 0.92); c.closePath(); inked(c, '#fff27a', lw * 0.8); bzGlow(c, 0, r * 1.0, r * 0.8, '#ffe14a', 0.5); }
    if (!bzLite()) for (let i = 0; i < 6; i++) { const t = (T * 1.7 + i * 0.17) % 1; c.fillStyle = 'rgba(150,205,255,' + (1 - t) + ')'; c.beginPath(); c.ellipse((i - 2.5) * r * 0.3, r * 0.65 + t * r * 0.9, r * 0.04, r * 0.1, 0, 0, TAU); c.fill(); }
    c.restore();
  },
  /* ---- Nuages : Gargouille — statue réveillée, mousse, fissures, yeux de braise, queue en fer de lance ---- */
  gargouille(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), sw = Math.sin(T * 5 + p.ph), wf = Math.sin(T * 3 + p.ph) * 0.12;
    c.save(); c.translate(0, -bz2Bob(p, 0.04)); c.scale(f, 1);
    c.beginPath(); c.moveTo(-r * 0.6, r * 0.3); c.bezierCurveTo(-r * 1.3, r * 0.6, -r * 1.4, -r * 0.2 + sw * r * 0.1, -r * 1.1, -r * 0.35); c.lineWidth = r * 0.2; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.12; c.strokeStyle = shade(col, -0.1); c.stroke();
    c.beginPath(); c.moveTo(-r * 1.1, -r * 0.35); c.lineTo(-r * 1.4, -r * 0.4); c.lineTo(-r * 1.2, -r * 0.6); c.lineTo(-r * 1.05, -r * 0.5); c.closePath(); inked(c, shade(col, -0.2), lw * 0.7);
    for (const [a, sh] of [[-1.0 + wf, -0.25], [-0.6 + wf, 0]]) { c.save(); c.translate(-r * 0.2, -r * 0.25); c.rotate(a);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 0.3, -r * 1.0); c.lineTo(r * 0.55, -r * 0.55); c.lineTo(r * 0.85, -r * 0.85); c.lineTo(r * 0.95, -r * 0.2); c.lineTo(r * 1.15, -r * 0.35); c.lineTo(r * 0.95, r * 0.15); c.closePath(); inked(c, shade(col, sh), lw);
      c.strokeStyle = shade(col, -0.45); c.lineWidth = lw * 0.5; c.beginPath(); c.moveTo(r * 0.05, 0); c.lineTo(r * 0.3, -r * 0.95); c.moveTo(r * 0.1, 0); c.lineTo(r * 0.85, -r * 0.8); c.stroke(); c.restore(); }
    bz3Limb(c, -r * 0.35, r * 0.4, -r * 0.42 + sw * r * 0.15, r * 0.9, r * 0.3, shade(col, -0.15), lw); bz3Limb(c, r * 0.2, r * 0.4, r * 0.28 - sw * r * 0.15, r * 0.9, r * 0.3, shade(col, -0.15), lw);
    for (const x of [-0.42 + sw * 0.15, 0.28 - sw * 0.15]) for (const d of [-1, 0, 1]) { c.beginPath(); c.moveTo(r * (x + d * 0.1), r * 0.88); c.lineTo(r * (x + d * 0.14 + 0.05), r * 1.02); c.lineTo(r * (x + d * 0.04), r * 0.95); c.closePath(); inked(c, '#e8dfc8', lw * 0.4); }
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.7, r * 0.55); c.lineTo(-r * 0.62, -r * 0.4); c.lineTo(r * 0.45, -r * 0.5); c.lineTo(r * 0.72, r * 0.55); c.closePath(); }, col, 0, 0, r * 0.85, lw * 1.1);
    if (!bzLite()) { c.save(); c.beginPath(); c.moveTo(-r * 0.7, r * 0.55); c.lineTo(-r * 0.62, -r * 0.4); c.lineTo(r * 0.45, -r * 0.5); c.lineTo(r * 0.72, r * 0.55); c.closePath(); c.clip(); c.fillStyle = 'rgba(90,160,70,0.55)'; for (const [x, y, s] of [[-0.55, 0.45, 0.25], [-0.2, 0.55, 0.22], [0.5, -0.45, 0.2]]) { c.beginPath(); c.ellipse(r * x, r * y, r * s, r * s * 0.5, 0, 0, TAU); c.fill(); } c.restore(); }
    c.strokeStyle = 'rgba(30,25,45,0.55)'; c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(-r * 0.3, -r * 0.3); c.lineTo(-r * 0.12, 0); c.lineTo(-r * 0.35, r * 0.2); c.lineTo(-r * 0.2, r * 0.45); c.stroke();
    bzBody(c, () => { c.beginPath(); c.moveTo(r * 0.12, -r * 0.3); c.lineTo(r * 0.55, -r * 0.62); c.lineTo(r * 1.05, -r * 0.3); c.lineTo(r * 1.1, r * 0.1); c.lineTo(r * 0.7, r * 0.35); c.lineTo(r * 0.2, r * 0.2); c.closePath(); }, shade(col, 0.1), r * 0.62, -r * 0.1, r * 0.55, lw);
    for (const [x, h, w2] of [[0.22, 0.95, 0.1], [0.5, 0.78, 0.09]]) { c.beginPath(); c.moveTo(r * x, -r * 0.55); c.quadraticCurveTo(r * (x - 0.04), -r * h, r * (x + 0.12), -r * (h + 0.1)); c.lineTo(r * (x + w2 + 0.1), -r * 0.52); c.closePath(); inked(c, p.k('#e8dfc8'), lw * 0.7); }
    bz3Eye(c, p, r * 0.5, -r * 0.2, r * 0.17, '#ff6a1a', 0.65, col); bzGlow(c, r * 0.5, -r * 0.2, r * 0.35, '#ff7a2a', 0.5);
    bzBrow(c, r * 0.52, -r * 0.45, r * 0.2, 0.5, lw);
    c.beginPath(); c.arc(r * 1.0, r * 0.0, r * 0.07, 0, TAU); c.fillStyle = '#1a1020'; c.fill();
    c.beginPath(); c.moveTo(r * 0.55, r * 0.12); c.lineTo(r * 1.0, r * 0.18); c.lineWidth = lw * 0.7; c.strokeStyle = INK; c.stroke(); b4Fangs(c, r * 0.72, r * 0.15, r * 0.1, 3, lw);
    if (!bzLite() && Math.abs(sw) > 0.9) { c.fillStyle = 'rgba(200,190,170,0.5)'; for (let i = 0; i < 3; i++) circle(c, -r * 0.4 + i * r * 0.3, r * 1.0, r * 0.1), c.fill(); }   // poussière de pierre
    c.restore();
  },
  /* ---- Nuages : Sylphe — petit esprit timide du vent : couronne de fleurs, rubans, rire cristallin (vole) ---- */
  sylphe(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, -bz2Bob(p, 0.16)); c.scale(f, 1);
    bzGlow(c, 0, 0, r * 1.4, '#bff0ff', 0.35);
    if (!bzLite()) for (let i = 0; i < 3; i++) { c.save(); c.globalAlpha = 0.7; c.strokeStyle = ['#ffffff', '#ffd0f0', '#c8f0ff'][i]; c.lineWidth = r * 0.07; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k <= 14; k++) { const t = k / 14, a = t * 7 + T * 6 + i * 2.1; c.lineTo(-r * (0.2 + t * 1.5), Math.sin(a) * r * 0.22 * (0.3 + t) + (i - 1) * r * 0.22); } c.stroke(); c.restore(); }   // rubans de vent
    for (const sd of [-1, 1]) { c.save(); c.translate(-r * 0.05, -r * 0.05); c.rotate(sd * (0.6 + Math.sin(T * 16) * 0.35) - 1.3); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * 0.5, -r * 0.7, r * 1.05, -r * 0.1); c.quadraticCurveTo(r * 0.55, r * 0.2, 0, 0); c.globalAlpha = 0.88; inked(c, '#eefaff', lw * 0.7); c.globalAlpha = 1; c.strokeStyle = 'rgba(120,170,230,0.7)'; c.lineWidth = lw * 0.4; c.beginPath(); c.moveTo(r * 0.1, 0); c.quadraticCurveTo(r * 0.5, -r * 0.3, r * 0.9, -r * 0.1); c.stroke(); c.restore(); }
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.32, r * 0.7); c.quadraticCurveTo(-r * 0.45, -r * 0.05, 0, -r * 0.18); c.quadraticCurveTo(r * 0.45, -r * 0.05, r * 0.32, r * 0.7); c.quadraticCurveTo(r * 0.1, r * 0.5, 0, r * 0.75); c.quadraticCurveTo(-r * 0.1, r * 0.5, -r * 0.32, r * 0.7); c.closePath(); }, col, 0, r * 0.25, r * 0.5, lw);
    bzBody(c, () => { c.beginPath(); c.arc(r * 0.04, -r * 0.4, r * 0.38, 0, TAU); }, p.k('#ffeccf'), r * 0.04, -r * 0.4, r * 0.38, lw);
    c.beginPath(); c.arc(r * 0.04, -r * 0.55, r * 0.4, Math.PI * 1.05, Math.PI * 1.95); c.lineWidth = r * 0.12 + lw; c.strokeStyle = INK; c.stroke(); c.lineWidth = r * 0.12; c.strokeStyle = p.k('#8ad8ff'); c.stroke();   // chevelure
    for (let i = 0; i < 5; i++) { const a = Math.PI * (1.15 + i * 0.18), x = r * 0.04 + Math.cos(a) * r * 0.4, y = -r * 0.52 + Math.sin(a) * r * 0.4; c.fillStyle = ['#ff8ac8', '#ffe27a', '#ff8ac8', '#b8a0ff', '#ffe27a'][i]; star(c, x, y, r * 0.09); c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.4; c.stroke(); }   // couronne de fleurs
    bz3Eye(c, p, r * 0.16, -r * 0.4, r * 0.18, '#28b0ff', 0, p.k('#ffeccf')); bzBlush(c, r * 0.28, -r * 0.24, r * 0.16); bzMouth(c, p, r * 0.13, -r * 0.2, r * 0.09, 'smile');
    if (!bzLite()) for (let i = 0; i < 4; i++) { const t = (T * 1.2 + i * 0.25) % 1; c.fillStyle = 'rgba(255,255,255,' + (1 - t) + ')'; star(c, -r * 0.3 - i * r * 0.2 - t * r * 0.4, r * 0.4 - t * r * 0.6 + Math.sin(i * 3) * r * 0.2, r * 0.07); c.fill(); }
    c.restore();
  },
  /* ---- Cimetière : Squelette — frondeur : mâchoire qui claque, casque rouillé, bouclier troué, os qui se détache ---- */
  squelette(c, p) {
    const { r, f, lw } = p, T = bzT(p), sw = Math.sin(T * 8 + p.ph), bone = p.k('#f1ead0'), clack = Math.max(0, Math.sin(T * 6 + p.ph)) * r * 0.08;
    c.save(); c.translate(0, -Math.abs(sw) * r * 0.07); c.scale(f, 1);
    bz3Limb(c, -r * 0.15, r * 0.3, -r * 0.22 + sw * r * 0.3, r * 0.92, r * 0.13, bone, lw); bz3Limb(c, r * 0.15, r * 0.3, r * 0.22 - sw * r * 0.3, r * 0.92, r * 0.13, bone, lw);
    for (const x of [-0.22 + sw * 0.3, 0.22 - sw * 0.3]) { c.beginPath(); c.ellipse(r * x + r * 0.08, r * 0.95, r * 0.18, r * 0.08, 0, 0, TAU); inked(c, bone, lw * 0.7); }
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.4, -r * 0.3); c.quadraticCurveTo(-r * 0.45, r * 0.45, 0, r * 0.45); c.quadraticCurveTo(r * 0.45, r * 0.45, r * 0.4, -r * 0.3); c.closePath(); }, bone, 0, 0, r * 0.5, lw);
    c.save(); c.clip(); c.fillStyle = 'rgba(20,12,35,0.55)'; c.fillRect(-r * 0.4, -r * 0.3, r * 0.8, r * 0.75); c.restore();
    c.strokeStyle = INK; for (const [i, y] of [-0.16, 0.0, 0.16, 0.32].entries()) { const w = 0.38 - i * 0.03; c.lineWidth = r * 0.1 + lw * 0.6; c.beginPath(); c.moveTo(-r * w, r * y); c.quadraticCurveTo(0, r * (y + 0.07), r * w, r * y); c.stroke(); c.lineWidth = r * 0.1; c.strokeStyle = bone; c.stroke(); c.strokeStyle = INK; }
    c.beginPath(); c.moveTo(0, -r * 0.3); c.lineTo(0, r * 0.4); c.lineWidth = r * 0.07; c.strokeStyle = bone; c.stroke();
    c.save(); c.translate(-r * 0.5, r * 0.1); c.rotate(0.1 - sw * 0.15); c.beginPath(); c.moveTo(-r * 0.3, -r * 0.5); c.lineTo(r * 0.3, -r * 0.5); c.lineTo(r * 0.3, r * 0.1); c.quadraticCurveTo(0, r * 0.7, -r * 0.3, r * 0.1); c.closePath(); inked(c, p.k('#7a5a3a'), lw); c.fillStyle = '#1a1020'; circle(c, -r * 0.05, -r * 0.15, r * 0.08); c.fill(); c.strokeStyle = '#c8a050'; c.lineWidth = lw * 0.8; c.beginPath(); c.moveTo(-r * 0.3, -r * 0.5); c.lineTo(r * 0.3, -r * 0.5); c.stroke(); c.restore();   // bouclier de bois troué
    c.save(); c.translate(r * 0.5, r * 0.12); c.rotate(-1.0 + sw * 0.4); bz3Limb(c, 0, 0, r * 0.12, -r * 0.25, r * 0.12, bone, lw);
    c.beginPath(); c.moveTo(r * 0.04, -r * 0.25); c.lineTo(r * 0.14, -r * 1.05); c.lineTo(r * 0.24, -r * 0.98); c.lineTo(r * 0.26, -r * 0.3); c.closePath(); inked(c, p.k('#a8b4c0'), lw * 0.7);
    c.beginPath(); c.rect(-r * 0.08, -r * 0.3, r * 0.4, r * 0.07); inked(c, '#8a6a2a', lw * 0.6); c.restore();
    bzBody(c, () => { c.beginPath(); c.arc(r * 0.04, -r * 0.62, r * 0.4, 0, TAU); }, bone, r * 0.04, -r * 0.62, r * 0.4, lw);
    c.beginPath(); c.rect(-r * 0.15, -r * 0.35 + clack, r * 0.38, r * 0.17); inked(c, bone, lw * 0.8);
    c.strokeStyle = INK; c.lineWidth = lw * 0.5; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-r * 0.09 + i * r * 0.1, -r * 0.35 + clack); c.lineTo(-r * 0.09 + i * r * 0.1, -r * 0.18 + clack); } c.stroke();
    c.beginPath(); c.moveTo(-r * 0.4, -r * 0.7); c.quadraticCurveTo(r * 0.04, -r * 1.35, r * 0.48, -r * 0.7); c.lineTo(r * 0.44, -r * 0.62); c.lineTo(-r * 0.36, -r * 0.62); c.closePath(); inked(c, p.k('#8a6a52'), lw * 0.8);
    c.strokeStyle = '#c8683a'; c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(-r * 0.15, -r * 1.0); c.lineTo(-r * 0.05, -r * 0.85); c.stroke();
    for (const [x, y, k] of [[-0.1, -0.56, 1], [0.24, -0.58, 0.8]]) { c.beginPath(); c.arc(r * x, r * y, r * 0.11 * k, 0, TAU); c.fillStyle = '#0a0612'; c.fill(); bzGlow(c, r * x, r * y, r * 0.3, '#5dffaa', 0.6 + Math.sin(T * 9) * 0.2); c.fillStyle = '#c8ffe0'; circle(c, r * x + (p.dx || 0) * r * 0.03, r * y, r * 0.04); c.fill(); }
    c.beginPath(); c.moveTo(r * 0.08, -r * 0.46); c.lineTo(r * 0.14, -r * 0.38); c.lineTo(r * 0.02, -r * 0.38); c.closePath(); c.fillStyle = INK; c.fill();
    c.restore();
  },
  /* ---- Cimetière : Zombie — benêt baveux : œil pendant, points de suture, bras traînant, cerveau apparent ---- */
  zombie(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), sw = Math.sin(T * 4 + p.ph), bob = Math.sin(T * 4 + p.ph + 1) * r * 0.06;
    c.save(); c.translate(0, -Math.abs(sw) * r * 0.06); c.scale(f, 1);
    bz3Limb(c, -r * 0.2, r * 0.35, -r * 0.28 + sw * r * 0.22, r * 0.95, r * 0.3, p.k('#4a4a7a'), lw); bz3Limb(c, r * 0.15, r * 0.35, r * 0.22 - sw * r * 0.22, r * 0.95, r * 0.3, p.k('#3a3a68'), lw);
    for (const x of [-0.28 + sw * 0.22, 0.22 - sw * 0.22]) { c.beginPath(); c.ellipse(r * x + r * 0.08, r * 0.97, r * 0.2, r * 0.09, 0, 0, TAU); inked(c, p.k('#2a2540'), lw * 0.7); }
    bz3Limb(c, -r * 0.3, -r * 0.05, -r * 0.62, r * 0.55 + sw * r * 0.05, r * 0.2, shade(col, -0.15), lw);    // bras qui traîne
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.5, r * 0.55); c.quadraticCurveTo(-r * 0.62, -r * 0.2, -r * 0.2, -r * 0.4); c.lineTo(r * 0.35, -r * 0.35); c.quadraticCurveTo(r * 0.55, r * 0.1, r * 0.4, r * 0.55); for (let i = 0; i < 5; i++) c.lineTo(r * (0.35 - i * 0.2), r * (0.55 + (i % 2) * 0.12)); c.closePath(); }, p.k('#7a5a8a'), 0, 0, r * 0.6, lw);   // chemise déchirée
    c.fillStyle = col; c.beginPath(); c.moveTo(-r * 0.1, -r * 0.1); c.lineTo(r * 0.3, 0); c.lineTo(r * 0.1, r * 0.3); c.lineTo(-r * 0.15, r * 0.2); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.5; c.stroke();   // ventre à l'air
    c.strokeStyle = INK; c.lineWidth = lw * 0.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-r * 0.05 + i * r * 0.1, r * 0.0); c.lineTo(-r * 0.02 + i * r * 0.1, r * 0.1); c.stroke(); }
    bz3Limb(c, r * 0.3, -r * 0.2, r * 0.95, -r * 0.25 + sw * r * 0.1, r * 0.22, col, lw); bz3Limb(c, r * 0.2, -r * 0.02, r * 0.9, r * 0.02 - sw * r * 0.1, r * 0.2, shade(col, -0.1), lw);
    for (const [x, y] of [[0.98, -0.25 + sw * 0.1], [0.93, 0.02 - sw * 0.1]]) { circle(c, r * x, r * y, r * 0.13); inked(c, col, lw * 0.7); }
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.2, -r * 0.7 + bob, r * 0.42, r * 0.4, 0.15, 0, TAU); }, col, r * 0.2, -r * 0.7, r * 0.4, lw);
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.08, -r * 1.0 + bob, r * 0.28, r * 0.15, -0.2, 0, TAU); }, p.k('#ff9fb8'), r * 0.08, -r * 1.0, r * 0.25, lw * 0.8);
    c.strokeStyle = shade('#ff9fb8', -0.4); c.lineWidth = lw * 0.5; c.beginPath(); c.moveTo(-r * 0.05, -r * 1.0 + bob); c.quadraticCurveTo(r * 0.08, -r * 0.92 + bob, r * 0.2, -r * 1.02 + bob); c.stroke();
    c.save(); c.translate(0, bob); c.strokeStyle = INK; c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(r * 0.0, -r * 0.88); c.lineTo(r * 0.14, -r * 0.7); c.moveTo(r * 0.04, -r * 0.7); c.lineTo(r * 0.16, -r * 0.86); c.stroke(); c.restore();   // point de suture
    bz3Eye(c, p, r * 0.1, -r * 0.7 + bob, r * 0.14, '#3a3a3a', 0.1, col);
    c.strokeStyle = INK; c.lineWidth = lw * 0.5; c.beginPath(); c.moveTo(r * 0.4, -r * 0.62 + bob); c.lineTo(r * 0.38, -r * 0.35 + bob + Math.sin(T * 6) * r * 0.03); c.stroke(); circle(c, r * 0.38, -r * 0.32 + bob + Math.sin(T * 6) * r * 0.03, r * 0.13); inked(c, '#ffffff', lw * 0.6); c.fillStyle = '#2a2a2a'; circle(c, r * 0.4, -r * 0.31 + bob, r * 0.05); c.fill();   // œil pendant
    c.beginPath(); c.ellipse(r * 0.28, -r * 0.45 + bob, r * 0.17, r * 0.1, 0.1, 0, TAU); c.fillStyle = '#52142c'; c.fill(); c.lineWidth = lw * 0.7; c.stroke();
    c.fillStyle = '#e8e0c0'; c.fillRect(r * 0.2, -r * 0.54 + bob, r * 0.05, r * 0.07);
    if (!bzLite()) { c.fillStyle = 'rgba(160,220,120,0.85)'; const d = (T * 1.2) % 1; c.beginPath(); c.ellipse(r * 0.3, -r * 0.34 + bob + d * r * 0.5, r * 0.04, r * 0.07, 0, 0, TAU); c.fill(); }   // bave
    c.restore();
  },
  /* ---- Cimetière : Vampire — dandy hautain : cape qui claque, col relevé, monocle, crocs, chauve-souris amie ---- */
  vampire(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), sw = Math.sin(T * 6 + p.ph), bil = Math.sin(T * 3 + p.ph);
    c.save(); c.translate(0, -bz2Bob(p, 0.06)); c.scale(f, 1);
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.2, -r * 0.5); c.quadraticCurveTo(-r * 1.0 - bil * r * 0.1, -r * 0.2, -r * 1.15 - bil * r * 0.15, r * 0.9); for (let i = 0; i <= 4; i++) c.lineTo(-r * 1.15 + i * r * 0.32 - bil * r * 0.1, r * (0.9 + (i % 2) * 0.16)); c.quadraticCurveTo(r * 0.3, r * 0.3, r * 0.3, -r * 0.45); c.closePath(); }, p.k('#b8182e'), -r * 0.4, 0.1, r * 1.0, lw * 1.1);   // cape
    c.beginPath(); c.moveTo(-r * 0.9, r * 0.15); c.quadraticCurveTo(-r * 0.5, r * 0.5, 0, r * 0.2); c.lineWidth = lw * 0.5; c.strokeStyle = 'rgba(40,0,10,0.5)'; c.stroke();
    bz3Limb(c, -r * 0.05, r * 0.3, -r * 0.1 + sw * r * 0.2, r * 0.95, r * 0.2, p.k('#1e1a30'), lw); bz3Limb(c, r * 0.15, r * 0.3, r * 0.22 - sw * r * 0.2, r * 0.95, r * 0.2, p.k('#1e1a30'), lw);
    for (const x of [-0.1 + sw * 0.2, 0.22 - sw * 0.2]) { c.beginPath(); c.ellipse(r * x + r * 0.07, r * 0.97, r * 0.17, r * 0.08, 0, 0, TAU); inked(c, '#0c0a16', lw * 0.6); }
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.3, r * 0.55); c.lineTo(-r * 0.28, -r * 0.35); c.lineTo(r * 0.28, -r * 0.35); c.lineTo(r * 0.33, r * 0.55); c.closePath(); }, p.k('#28223e'), 0, 0, r * 0.55, lw);
    c.beginPath(); c.moveTo(-r * 0.12, -r * 0.3); c.lineTo(r * 0.0, r * 0.45); c.lineTo(r * 0.12, -r * 0.3); c.closePath(); inked(c, '#f4eef0', lw * 0.6);
    for (const y of [0.0, 0.2]) { circle(c, 0, r * y, r * 0.045); c.fillStyle = '#ffd23f'; c.fill(); }
    c.beginPath(); c.moveTo(-r * 0.1, -r * 0.3); c.lineTo(r * 0.02, -r * 0.18); c.lineTo(-r * 0.12, -r * 0.1); c.lineTo(r * 0.14, -r * 0.1); c.lineTo(r * 0.02, -r * 0.18); c.lineTo(r * 0.16, -r * 0.3); c.closePath(); inked(c, '#ff2a4a', lw * 0.5);   // nœud papillon
    bz3Limb(c, r * 0.2, -r * 0.1, r * 0.55, r * 0.15 + sw * r * 0.05, r * 0.16, p.k('#28223e'), lw); circle(c, r * 0.6, r * 0.17, r * 0.1); inked(c, col, lw * 0.6);
    c.beginPath(); c.moveTo(-r * 0.32, -r * 0.62); c.lineTo(-r * 0.4, -r * 1.1); c.lineTo(-r * 0.1, -r * 0.7); c.closePath(); inked(c, '#b8182e', lw * 0.7); c.beginPath(); c.moveTo(r * 0.5, -r * 0.62); c.lineTo(r * 0.6, -r * 1.05); c.lineTo(r * 0.3, -r * 0.7); c.closePath(); inked(c, '#b8182e', lw * 0.7);   // col relevé
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.1, -r * 0.66, r * 0.32, r * 0.4, 0, 0, TAU); }, col, r * 0.1, -r * 0.66, r * 0.36, lw);
    c.beginPath(); c.moveTo(-r * 0.22, -r * 0.8); c.quadraticCurveTo(r * 0.0, -r * 0.82, r * 0.08, -r * 0.62); c.quadraticCurveTo(r * 0.2, -r * 0.84, r * 0.4, -r * 0.8); c.quadraticCurveTo(r * 0.38, -r * 1.2, r * 0.1, -r * 1.12); c.quadraticCurveTo(-r * 0.25, -r * 1.12, -r * 0.22, -r * 0.8); c.closePath(); inked(c, p.k('#14101e'), lw * 0.8);   // cheveux gominés, pointe
    bz3Eye(c, p, -r * 0.02, -r * 0.64, r * 0.12, '#ff1a3a', 0.35, col); bz3Eye(c, p, r * 0.26, -r * 0.64, r * 0.13, '#ff1a3a', 0.35, col);
    c.beginPath(); c.arc(r * 0.26, -r * 0.64, r * 0.18, 0, TAU); c.lineWidth = lw * 0.7; c.strokeStyle = '#ffd23f'; c.stroke(); c.beginPath(); c.moveTo(r * 0.38, -r * 0.54); c.lineTo(r * 0.45, -r * 0.2); c.lineWidth = lw * 0.4; c.stroke();   // monocle
    bzBrow(c, -r * 0.02, -r * 0.82, r * 0.12, 0.25, lw); bzBlush(c, r * 0.0, -r * 0.45, r * 0.14);
    c.beginPath(); c.moveTo(-r * 0.05, -r * 0.46); c.quadraticCurveTo(r * 0.14, -r * 0.4, r * 0.3, -r * 0.48); c.lineWidth = lw * 0.7; c.strokeStyle = INK; c.stroke(); b4Fangs(c, r * 0.07, -r * 0.44, r * 0.07, 2, lw);
    const bx = r * 0.85 + Math.cos(T * 4) * r * 0.15, by = -r * 1.0 + Math.sin(T * 5) * r * 0.1, bf = Math.sin(T * 18) * r * 0.08;   // petite chauve-souris
    c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx - r * 0.12, by - r * 0.15 - bf, bx - r * 0.28, by - r * 0.02); c.quadraticCurveTo(bx - r * 0.14, by + r * 0.02, bx - r * 0.1, by + r * 0.06); c.quadraticCurveTo(bx, by + r * 0.02, bx + r * 0.1, by + r * 0.06); c.quadraticCurveTo(bx + r * 0.14, by + r * 0.02, bx + r * 0.28, by - r * 0.02); c.quadraticCurveTo(bx + r * 0.12, by - r * 0.15 - bf, bx, by); inked(c, '#2a2440', lw * 0.6);
    c.restore();
  },
  /* ---- Cimetière : Citrouille hantée — farceuse : visage changeant, flamme de bougie, tige-chapeau, bras de lianes ---- */
  citrouille(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), sw = Math.sin(T * 6 + p.ph), fl = 0.8 + Math.sin(T * 12 + p.ph) * 0.2, wink = Math.sin(T * 1.3 + p.ph) > 0.85;
    c.save(); c.translate(0, -Math.abs(sw) * r * 0.08); c.scale(f, 1);
    bz3Limb(c, -r * 0.3, r * 0.5, -r * 0.34 + sw * r * 0.28, r * 0.95, r * 0.2, p.k('#4a6a2a'), lw); bz3Limb(c, r * 0.3, r * 0.5, r * 0.34 - sw * r * 0.28, r * 0.95, r * 0.2, p.k('#4a6a2a'), lw);
    for (const sd of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = r * 0.12 + lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(sd * r * 0.8, 0); c.quadraticCurveTo(sd * r * 1.1, r * 0.2 + sw * r * 0.1 * sd, sd * r * 1.2, r * 0.5 - sw * r * 0.15 * sd); c.stroke(); c.strokeStyle = '#5a8a2a'; c.lineWidth = r * 0.12; c.stroke(); }
    bzBody(c, () => { c.beginPath(); c.ellipse(0, 0, r * 0.95, r * 0.8, 0, 0, TAU); }, col, 0, 0, r * 0.9, lw * 1.1);
    c.save(); c.strokeStyle = 'rgba(130,50,0,0.5)'; c.lineWidth = lw * 0.9; for (const x of [-0.65, -0.42, 0.42, 0.65]) { c.beginPath(); c.moveTo(r * x * 0.7, -r * 0.72); c.quadraticCurveTo(r * x * 1.35, 0, r * x * 0.7, r * 0.72); c.stroke(); } c.restore();
    c.beginPath(); c.moveTo(-r * 0.14, -r * 0.75); c.quadraticCurveTo(-r * 0.2, -r * 1.05, -r * 0.02, -r * 1.2); c.lineTo(r * 0.22, -r * 1.12); c.quadraticCurveTo(r * 0.1, -r * 1.0, r * 0.15, -r * 0.75); c.closePath(); inked(c, p.k('#4a6a2a'), lw * 0.8);
    c.strokeStyle = '#6aa83a'; c.lineWidth = lw * 0.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(r * 0.2, -r * 1.1); c.quadraticCurveTo(r * 0.55, -r * 1.3, r * 0.5, -r * 0.95); c.quadraticCurveTo(r * 0.4, -r * 0.8, r * 0.58, -r * 0.82); c.stroke();
    const eyeY = -r * 0.2;
    for (const sd of [-1, 1]) { if (wink && sd > 0) { c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); c.moveTo(r * 0.2, eyeY); c.lineTo(r * 0.5, eyeY - r * 0.05); c.stroke(); continue; }
      c.beginPath(); c.moveTo(sd * r * 0.38, eyeY - r * 0.22); c.lineTo(sd * r * 0.62, eyeY + r * 0.2); c.lineTo(sd * r * 0.14, eyeY + r * 0.2); c.closePath(); c.fillStyle = 'rgba(255,225,80,' + fl + ')'; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.8; c.stroke();
      c.fillStyle = '#7a2a00'; circle(c, sd * r * 0.38 + (p.dx || 0) * r * 0.04, eyeY + r * 0.08, r * 0.05); c.fill(); }
    c.beginPath(); c.moveTo(-r * 0.58, r * 0.2); c.quadraticCurveTo(0, r * 0.45, r * 0.58, r * 0.2); for (let i = 0; i <= 8; i++) c.lineTo(r * (0.58 - i * 0.145), r * (0.3 + (i % 2) * 0.22)); c.closePath(); c.fillStyle = 'rgba(255,200,60,' + fl + ')'; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.8; c.stroke();
    c.beginPath(); c.moveTo(-r * 0.05, r * 0.02); c.lineTo(r * 0.0, r * 0.12); c.lineTo(r * 0.08, r * 0.02); c.closePath(); c.fillStyle = INK; c.fill();
    if (!bzLite()) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, r * 0.1, 2, 0, r * 0.1, r * 1.2); g.addColorStop(0, 'rgba(255,170,40,' + 0.4 * fl + ')'); g.addColorStop(1, 'rgba(255,170,40,0)'); c.fillStyle = g; c.fillRect(-r * 1.3, -r * 1.1, r * 2.6, r * 2.4); c.restore();
      for (let i = 0; i < 3; i++) { const t = (T * 0.7 + i * 0.33) % 1; c.fillStyle = 'rgba(190,255,220,' + (0.55 * (1 - t)) + ')'; circle(c, (i - 1) * r * 0.5 + Math.sin(T * 3 + i) * r * 0.1, -r * 1.1 - t * r * 0.7, r * (0.1 + t * 0.08)); c.fill(); } }   // volutes d'âmes
    c.restore();
  },
  /* ---- Cristal : Mineur — nain joyeux : casque-lampe, barbe tressée, pioche, sac de gemmes qui brillent ---- */
  mineur(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), sw = Math.sin(T * 9 + p.ph), pick = Math.sin(T * 5 + p.ph);
    c.save(); c.translate(0, -Math.abs(sw) * r * 0.09); c.scale(f, 1);
    bz3Limb(c, -r * 0.15, r * 0.38, -r * 0.2 + sw * r * 0.32, r * 0.95, r * 0.24, p.k('#5a4a3a'), lw); bz3Limb(c, r * 0.15, r * 0.38, r * 0.2 - sw * r * 0.32, r * 0.95, r * 0.24, p.k('#4a3a2a'), lw);
    for (const x of [-0.22 + sw * 0.32, 0.2 - sw * 0.32]) { c.beginPath(); c.ellipse(r * x + r * 0.08, r * 0.98, r * 0.2, r * 0.1, 0, 0, TAU); inked(c, p.k('#2a2018'), lw * 0.7); }
    c.save(); c.translate(-r * 0.55, r * 0.1); c.rotate(0.25 + sw * 0.08); bzBody(c, () => { c.beginPath(); c.ellipse(0, 0, r * 0.3, r * 0.34, 0, 0, TAU); }, p.k('#8a6a3a'), 0, 0, r * 0.3, lw * 0.8);   // sac de gemmes
    for (const [x, y, cl] of [[-0.08, -0.32, '#6fd0ff'], [0.1, -0.36, '#ff7ac8'], [0.0, -0.4, '#7affc0']]) { c.beginPath(); c.moveTo(r * x - r * 0.07, r * y + r * 0.05); c.lineTo(r * x, r * y - r * 0.1); c.lineTo(r * x + r * 0.07, r * y + r * 0.05); c.closePath(); inked(c, cl, lw * 0.5); } bzGlow(c, 0, -r * 0.35, r * 0.4, '#bff0ff', 0.5 + Math.sin(T * 5) * 0.2); c.restore();
    bzBody(c, () => { c.beginPath(); c.ellipse(0, r * 0.06, r * 0.5, r * 0.55, 0, 0, TAU); }, p.k('#c0702a'), 0, 0, r * 0.55, lw);
    c.fillStyle = p.k('#6a4a2a'); c.fillRect(-r * 0.5, r * 0.22, r * 1.0, r * 0.1); circle(c, 0, r * 0.27, r * 0.07); c.fillStyle = '#ffd23f'; c.fill();
    c.save(); c.translate(r * 0.38, -r * 0.02); c.rotate(-1.15 + pick * 0.7);
    bz3Limb(c, 0, 0, r * 0.08, -r * 0.18, r * 0.16, col, lw); c.beginPath(); c.moveTo(r * 0.06, r * 0.25); c.lineTo(r * 0.06, -r * 1.0); c.lineWidth = r * 0.13; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.08; c.strokeStyle = '#9a6a30'; c.stroke();
    c.beginPath(); c.moveTo(-r * 0.6, -r * 0.75); c.quadraticCurveTo(r * 0.06, -r * 1.3, r * 0.72, -r * 0.75); c.quadraticCurveTo(r * 0.06, -r * 0.98, -r * 0.6, -r * 0.75); c.closePath(); inked(c, p.k('#b8c4d8'), lw * 0.8); c.restore();
    if (!bzLite() && pick > 0.8) { c.fillStyle = '#ffe27a'; for (let i = 0; i < 4; i++) { star(c, r * (0.9 + i * 0.1), -r * (0.85 + (i % 2) * 0.2), r * 0.06); c.fill(); } }
    bzBody(c, () => { c.beginPath(); c.arc(r * 0.04, -r * 0.5, r * 0.4, 0, TAU); }, col, r * 0.04, -r * 0.5, r * 0.4, lw);
    bzBlush(c, r * 0.3, -r * 0.32, r * 0.14);
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 0.34, -r * 0.3); c.quadraticCurveTo(-r * 0.4, r * 0.4, r * 0.04, r * 0.5); c.quadraticCurveTo(r * 0.42, r * 0.4, r * 0.4, -r * 0.3); c.quadraticCurveTo(r * 0.05, -r * 0.05, -r * 0.34, -r * 0.3); c.closePath(); }, p.k('#e8e0d0'), 0, 0, r * 0.4, lw * 0.8);
    c.strokeStyle = INK; c.lineWidth = lw * 0.5; c.beginPath(); c.moveTo(-r * 0.15, r * 0.25); c.lineTo(-r * 0.15, r * 0.52); c.moveTo(r * 0.22, r * 0.25); c.lineTo(r * 0.22, r * 0.52); c.stroke(); for (const x of [-0.15, 0.22]) { circle(c, r * x, r * 0.56, r * 0.06); inked(c, '#ffd23f', lw * 0.4); }   // tresses
    bz3Eye(c, p, -r * 0.04, -r * 0.5, r * 0.13, '#5a3a1a', 0.2, col); bz3Eye(c, p, r * 0.26, -r * 0.5, r * 0.11, '#5a3a1a', 0.2, col);
    c.beginPath(); c.ellipse(r * 0.14, -r * 0.28, r * 0.09, r * 0.07, 0, 0, TAU); inked(c, '#e8a090', lw * 0.5);
    bzMouth(c, p, r * 0.12, -r * 0.14, r * 0.12, 'smile');
    c.beginPath(); c.moveTo(-r * 0.44, -r * 0.62); c.quadraticCurveTo(r * 0.04, -r * 1.3, r * 0.52, -r * 0.62); c.lineTo(r * 0.5, -r * 0.55); c.lineTo(-r * 0.42, -r * 0.55); c.closePath(); inked(c, p.k('#f0c040'), lw * 0.9);
    c.beginPath(); c.arc(r * 0.16, -r * 0.92, r * 0.12, 0, TAU); inked(c, '#ffffff', lw * 0.6); bzGlow(c, r * 0.16, -r * 0.92, r * 0.45, '#fff0a0', 0.7);
    if (!bzLite()) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(r * 0.16, -r * 0.92, r * 1.6, -r * 0.4); g.addColorStop(0, 'rgba(255,240,150,0.4)'); g.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(r * 0.16, -r * 0.98); c.lineTo(r * 1.7, -r * 0.8); c.lineTo(r * 1.7, -r * 0.1); c.lineTo(r * 0.16, -r * 0.86); c.closePath(); c.fill(); c.restore(); }
    c.restore();
  },
  /* ---- Cristal : Ver de roche — grognon : plaques de pierre, cristaux dorsaux, langue, nuage de poussière ---- */
  ver(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), hy = Math.sin(T * 5 + p.ph) * r * 0.2 + r * 0.15;
    c.save(); c.scale(f, 1);
    if (!bzLite()) { c.fillStyle = 'rgba(190,175,150,0.4)'; for (let i = 0; i < 4; i++) { const t = (T * 0.8 + i * 0.25) % 1; circle(c, -r * (1.5 + t * 1.2), r * 0.8 - t * r * 0.5, r * (0.12 + t * 0.14)); c.fill(); } }
    for (let i = 5; i >= 0; i--) {
      const x = -r * (0.15 + i * 0.5), y = Math.sin(T * 5 - i * 0.9 + p.ph) * r * 0.2 + r * 0.15, s = r * (0.56 - i * 0.04), cl = ['#6fd0ff', '#c070ff', '#5fe8b0'][i % 3];
      bzBody(c, () => { c.beginPath(); c.arc(x, y, s, 0, TAU); }, shade(col, i % 2 ? -0.1 : 0.02), x, y, s, lw);
      c.strokeStyle = 'rgba(30,25,50,0.5)'; c.lineWidth = lw * 0.6; c.beginPath(); c.arc(x, y, s * 0.7, Math.PI * 0.9, Math.PI * 1.9); c.stroke();
      for (const [dx, h] of [[-0.3, 0.6], [0.2, 0.85]]) { c.beginPath(); c.moveTo(x + s * dx - s * 0.16, y - s * 0.8); c.lineTo(x + s * dx, y - s * (0.8 + h)); c.lineTo(x + s * dx + s * 0.16, y - s * 0.8); c.closePath(); inked(c, volume(c, x + s * dx, y - s, s * 0.4, cl, 0.5), lw * 0.6); bzGlow(c, x + s * dx, y - s * 1.2, s * 0.5, cl, 0.3); }
    }
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.3, hy - r * 0.1, r * 0.72, r * 0.62, 0, 0, TAU); }, col, r * 0.3, hy, r * 0.68, lw * 1.1);
    for (const [x, y, s] of [[0.0, -0.45, 0.18], [0.5, -0.5, 0.16], [0.7, 0.2, 0.14]]) { c.beginPath(); c.moveTo(r * x - r * s, hy + r * y + r * 0.05); c.lineTo(r * x, hy + r * y - r * s * 1.4); c.lineTo(r * x + r * s, hy + r * y + r * 0.05); c.closePath(); inked(c, shade(col, 0.25), lw * 0.6); }
    c.beginPath(); c.ellipse(r * 0.75, hy - r * 0.02, r * 0.34, r * 0.38, 0, -1.25, 1.25); c.closePath(); inked(c, '#2a0a1a', lw * 0.8);
    c.beginPath(); c.moveTo(r * 0.7, hy + r * 0.06); c.quadraticCurveTo(r * 1.0, hy + r * 0.12 + Math.sin(T * 8) * r * 0.05, r * 1.15, hy + r * 0.05 + Math.sin(T * 8) * r * 0.08); c.lineWidth = r * 0.1; c.strokeStyle = '#ff6a8e'; c.lineCap = 'round'; c.stroke();
    for (let i = 0; i < 5; i++) { const a = -1.1 + i * 0.55, ox = r * 0.75, oy = hy - r * 0.02; c.beginPath(); c.moveTo(ox + Math.cos(a) * r * 0.33, oy + Math.sin(a) * r * 0.36); c.lineTo(ox + Math.cos(a) * r * 0.12, oy + Math.sin(a) * r * 0.12); c.lineTo(ox + Math.cos(a + 0.28) * r * 0.33, oy + Math.sin(a + 0.28) * r * 0.36); c.closePath(); inked(c, '#f4ffff', lw * 0.45); }
    bz3Eye(c, p, r * 0.22, hy - r * 0.42, r * 0.17, '#ff4fa8', 0.55, col); bz3Eye(c, p, r * 0.5, hy - r * 0.42, r * 0.12, '#ff4fa8', 0.55, col); bzBrow(c, r * 0.25, hy - r * 0.64, r * 0.18, 0.4, lw);
    c.restore();
  },
  /* ---- Cristal : Prisme — curieux : projette un arc-en-ciel animé, gros yeux, étincelles (vole) ---- */
  prisme(c, p) {
    const { r, f, lw } = p, T = bzT(p);
    c.save(); c.translate(0, -bz2Bob(p, 0.12)); c.scale(f, 1);
    bzGlow(c, 0, -r * 0.1, r * 1.5, '#bff0ff', 0.35);
    if (!bzLite()) { c.save(); c.globalCompositeOperation = 'lighter'; ['#ff4a6a', '#ffb02e', '#ffe14a', '#4aff9a', '#4aa8ff', '#a06aff'].forEach((cl, i) => { const w = Math.sin(T * 2 + i * 0.4) * r * 0.05; c.strokeStyle = cl; c.globalAlpha = 0.55; c.lineWidth = r * 0.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(r * 0.5, -r * 0.05); c.lineTo(r * 2.0, -r * 0.5 + i * r * 0.14 + w); c.stroke(); }); c.restore(); }
    c.save(); c.rotate(Math.sin(T * 2 + p.ph) * 0.12);
    const dia = () => { c.beginPath(); c.moveTo(0, -r * 1.05); c.lineTo(r * 0.68, -r * 0.1); c.lineTo(0, r * 0.85); c.lineTo(-r * 0.68, -r * 0.1); c.closePath(); };
    bzBody(c, dia, p.k('#bff0ff'), 0, -r * 0.1, r * 0.85, lw * 1.1);
    c.save(); dia(); c.clip();
    ['rgba(255,80,120,0.5)', 'rgba(255,220,80,0.5)', 'rgba(80,255,170,0.5)', 'rgba(90,150,255,0.5)'].forEach((cl, i) => { c.fillStyle = cl; c.beginPath(); c.moveTo(0, -r * 0.1); c.lineTo(-r * 0.7 + i * r * 0.46, r * 0.85); c.lineTo(-r * 0.24 + i * r * 0.46, r * 0.85); c.closePath(); c.fill(); });
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.moveTo(-r * 0.5, -r * 0.2); c.lineTo(-r * 0.15, -r * 0.8); c.lineTo(-r * 0.05, -r * 0.3); c.closePath(); c.fill(); c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(-r * 0.68, -r * 0.1); c.lineTo(r * 0.68, -r * 0.1); c.moveTo(0, -r * 1.05); c.lineTo(0, r * 0.85); c.stroke();
    bz3Eye(c, p, -r * 0.2, -r * 0.17, r * 0.17, '#5a2aa8', 0, p.k('#e8ffff')); bz3Eye(c, p, r * 0.22, -r * 0.17, r * 0.17, '#5a2aa8', 0, p.k('#e8ffff'));
    bzMouth(c, p, 0, r * 0.1, r * 0.1, 'smile'); bzBlush(c, -r * 0.4, r * 0.0, r * 0.13); bzBlush(c, r * 0.42, r * 0.0, r * 0.13);
    c.restore();
    if (!bzLite()) for (let i = 0; i < 4; i++) { const a = T * 2.2 + i * 1.57; c.fillStyle = ['#ff7aa0', '#ffe27a', '#7affc0', '#7ab8ff'][i]; star(c, Math.cos(a) * r * 1.05, Math.sin(a) * r * 0.5 - r * 0.1, r * (0.08 + 0.04 * Math.sin(T * 6 + i))); c.fill(); }
    c.restore();
  },
  /* ---- Cristal : Araignée de cristal — huit yeux, abdomen sertis de gemmes, fil de lumière, crocs perlés ---- */
  araignee(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), glow = 0.6 + Math.sin(T * 3 + p.ph) * 0.3;
    c.save(); c.scale(f, 1);
    if (!bzLite()) { c.strokeStyle = 'rgba(200,240,255,0.5)'; c.lineWidth = lw * 0.5; c.beginPath(); c.moveTo(-r * 0.7, -r * 0.4); c.lineTo(-r * 0.7, -r * 2.2); c.stroke(); }
    for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) {
      const ph = Math.sin(T * 10 + i * 1.3 + (sd > 0 ? 1.5 : 0)) * r * 0.12, bx = (-0.45 + i * 0.3) * r, k = (i - 1.5);
      const pts = [[bx, -sd * r * 0.05], [bx + k * r * 0.3 + ph, sd * r * 0.75 - r * 0.15], [bx + k * r * 0.6 + ph, sd * r * 0.55 + r * 0.55]];
      c.strokeStyle = INK; c.lineWidth = r * 0.15 + lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], j) => c[j ? 'lineTo' : 'moveTo'](x, y)); c.stroke();
      c.strokeStyle = shade(col, i % 2 ? -0.2 : 0); c.lineWidth = r * 0.15; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = r * 0.04; c.stroke();
      circle(c, pts[1][0], pts[1][1], r * 0.08); c.fillStyle = '#c070ff'; c.fill();
    }
    bzBody(c, () => { c.beginPath(); c.moveTo(-r * 1.05, 0); c.lineTo(-r * 0.7, -r * 0.75); c.lineTo(-r * 0.15, -r * 0.5); c.lineTo(-r * 0.15, r * 0.5); c.lineTo(-r * 0.7, r * 0.75); c.closePath(); }, p.k('#8a6aff'), -r * 0.55, 0, r * 0.75, lw * 1.1);
    c.save(); c.beginPath(); c.moveTo(-r * 1.05, 0); c.lineTo(-r * 0.7, -r * 0.75); c.lineTo(-r * 0.15, -r * 0.5); c.lineTo(-r * 0.15, r * 0.5); c.lineTo(-r * 0.7, r * 0.75); c.closePath(); c.clip(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(-r * 1.0, 0); c.lineTo(-r * 0.7, -r * 0.7); c.lineTo(-r * 0.45, 0); c.closePath(); c.fill(); c.fillStyle = 'rgba(20,10,80,0.35)'; c.beginPath(); c.moveTo(-r * 0.45, 0); c.lineTo(-r * 0.7, r * 0.75); c.lineTo(-r * 0.15, r * 0.5); c.closePath(); c.fill(); c.restore();
    for (const [x, y] of [[-0.55, 0.0], [-0.35, -0.22], [-0.35, 0.22]]) { c.beginPath(); c.moveTo(r * x, r * y - r * 0.12); c.lineTo(r * x + r * 0.09, r * y); c.lineTo(r * x, r * y + r * 0.12); c.lineTo(r * x - r * 0.09, r * y); c.closePath(); inked(c, '#ff7ad0', lw * 0.5); bzGlow(c, r * x, r * y, r * 0.3, '#ff7ad0', glow * 0.7); }
    bzBody(c, () => { c.beginPath(); c.ellipse(r * 0.28, 0, r * 0.48, r * 0.43, 0, 0, TAU); }, col, r * 0.28, 0, r * 0.48, lw);
    for (const [x, y, s] of [[0.52, -0.2, 0.12], [0.58, 0.02, 0.1], [0.34, -0.26, 0.08], [0.4, 0.2, 0.09]]) { c.fillStyle = '#fff'; circle(c, r * x, r * y, r * s); c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.5; c.stroke(); c.fillStyle = '#ff2a8a'; circle(c, r * x + (p.dx || 0) * r * 0.02, r * y, r * s * 0.55); c.fill(); }
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(r * 0.64, sd * r * 0.1); c.quadraticCurveTo(r * 0.95, sd * r * 0.32, r * 0.75, sd * r * 0.04); c.closePath(); inked(c, '#f4ffff', lw * 0.5); if (!bzLite()) { const d = (T * 1.5 + (sd > 0 ? 0.5 : 0)) % 1; c.fillStyle = 'rgba(190,255,230,' + (1 - d) + ')'; c.beginPath(); c.ellipse(r * 0.9, sd * r * 0.3 + d * r * 0.4, r * 0.03, r * 0.06, 0, 0, TAU); c.fill(); } }
    c.restore();
  },
});
['harpie', 'nuage', 'gargouille', 'sylphe', 'squelette', 'zombie', 'vampire', 'citrouille', 'mineur', 'ver', 'prisme', 'araignee'].forEach(wrap3);
