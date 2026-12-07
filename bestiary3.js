'use strict';

/* =====================================================================
   BESTIAIRE 3 : créatures propres aux mondes Prairie, Désert, Glacier, Volcan et Le Vide
   (même style que bestiary.js / bestiary2.js : outils bz*, contour encre, relief doux ;
   on dessine tourné vers la droite, puis on retourne avec c.scale(f, 1)).
   ===================================================================== */
Object.assign(ENEMY_ART, {
  /* ---- Prairie : Lapin enragé, grandes oreilles, bonds rapides ---- */
  lapin(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), pink = p.k('#ffb3c6');
    const hop = bz2Bob(p, 0.6);
    c.save(); c.translate(0, -hop); c.scale(f, 1);
    const flap = Math.sin(T * 7 + p.ph) * 0.08;
    for (const [x, a] of [[r * 0.05, -0.25 + flap], [r * 0.5, 0.05 - flap]]) {   // oreilles
      c.save(); c.translate(x, -r * 0.5); c.rotate(a);
      c.beginPath(); c.ellipse(0, -r * 0.55, r * 0.19, r * 0.62, 0, 0, TAU); inked(c, col, lw);
      c.beginPath(); c.ellipse(0, -r * 0.5, r * 0.09, r * 0.44, 0, 0, TAU); c.fillStyle = pink; c.fill(); c.restore();
    }
    bz2Ball(c, -r * 0.78, r * 0.35, r * 0.22, '#ffffff', lw * 0.8);   // queue pompon
    leg(c, p, -r * 0.35, r * 0.55, r * 0.4, 0, shade(col, -0.2)); leg(c, p, r * 0.2, r * 0.6, r * 0.36, 2.4, shade(col, -0.2));
    const body = () => { c.beginPath(); c.ellipse(0, r * 0.2, r * 0.78, r * 0.6, 0, 0, TAU); };
    bzBody(c, body, col, 0, r * 0.2, r * 0.72, lw);
    c.beginPath(); c.ellipse(r * 0.1, r * 0.4, r * 0.45, r * 0.3, 0, 0, TAU); c.fillStyle = p.k('#fff4ea'); c.fill();
    const head = () => { c.beginPath(); c.ellipse(r * 0.45, -r * 0.18, r * 0.5, r * 0.44, 0, 0, TAU); };
    bzBody(c, head, col, r * 0.45, -r * 0.18, r * 0.5, lw);
    bzEye(c, p, r * 0.5, -r * 0.28, r * 0.17, { fx: f, iris: '#c0243a', lidCol: col, tilt: 0.35 });
    c.beginPath(); c.arc(r * 0.9, -r * 0.05, r * 0.07, 0, TAU); c.fillStyle = '#ff7a9a'; c.fill();
    for (const s of [-1, 1]) fang(c, r * (0.64 + s * 0.06), r * 0.02, r * 0.1, r * 0.2, lw * 0.5);
    c.restore();
  },

  /* ---- Prairie : Abeille guerrière, rayures et dard, vole en vibrant ---- */
  abeille(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, Math.sin(T * 6 + p.ph) * r * 0.1); c.scale(f, 1);
    const fl = p.frozen ? 0.4 : Math.sin(T * 38 + p.ph) * 0.45;
    for (const s of [-1, 1]) bz2Wing(c, -r * 0.1, -r * 0.45, r * 1.0, r * 0.5, -1.1 + s * 0.25 + fl, 'rgba(210,235,255,0.8)', lw * 0.7);
    c.beginPath(); c.moveTo(-r * 0.85, r * 0.15); c.lineTo(-r * 1.3, r * 0.2); c.lineTo(-r * 0.85, r * 0.35); c.closePath(); inked(c, '#3a2a14', lw * 0.8);   // dard
    const body = () => { c.beginPath(); c.ellipse(-r * 0.2, r * 0.2, r * 0.82, r * 0.55, 0, 0, TAU); };
    bzBody(c, body, col, -r * 0.2, r * 0.2, r * 0.8, lw);
    c.save(); body(); c.clip(); c.fillStyle = '#2b2118';
    for (const x of [-0.7, -0.25, 0.2]) c.fillRect(r * x, -r * 0.5, r * 0.22, r * 1.4);
    c.restore(); body(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
    bz2Ball(c, r * 0.55, r * 0.05, r * 0.42, col, lw);
    bzEye(c, p, r * 0.68, -r * 0.02, r * 0.17, { fx: f, iris: '#3a2a14', lidCol: col, tilt: 0.3 });
    c.beginPath(); c.moveTo(r * 0.5, -r * 0.35); c.quadraticCurveTo(r * 0.6, -r * 0.8, r * 0.85, -r * 0.8); c.lineWidth = lw * 0.7; c.strokeStyle = INK; c.stroke();
    c.restore();
  },

  /* ---- Désert : Scorpion des dunes, pinces et queue à dard ---- */
  scorpion(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.3);
    c.save(); c.translate(0, -bz2Bob(p, 0.05)); c.scale(f, 1);
    for (let i = 0; i < 3; i++) leg(c, p, -r * 0.3 + i * r * 0.28, r * 0.35, r * 0.4, i * 2.1, dark);
    const sw = Math.sin(T * 4 + p.ph) * r * 0.12;
    c.beginPath(); c.moveTo(-r * 0.6, r * 0.2);   // queue en arc
    c.bezierCurveTo(-r * 1.5, r * 0.2, -r * 1.5, -r * 0.9 + sw, -r * 0.5, -r * 1.0 + sw);
    c.lineCap = 'round'; c.lineWidth = r * 0.42; c.strokeStyle = INK; c.stroke(); c.lineWidth = r * 0.26; c.strokeStyle = col; c.stroke();
    c.beginPath(); c.moveTo(-r * 0.5, -r * 1.0 + sw); c.lineTo(-r * 0.2, -r * 0.7 + sw); c.lineTo(-r * 0.7, -r * 0.78 + sw); c.closePath(); inked(c, '#c8243a', lw * 0.7);
    const body = () => { c.beginPath(); c.ellipse(0, r * 0.2, r * 0.8, r * 0.52, 0, 0, TAU); };
    bzBody(c, body, col, 0, r * 0.2, r * 0.75, lw);
    c.save(); body(); c.clip(); c.strokeStyle = shade(col, -0.35); c.lineWidth = lw * 0.6;
    for (const x of [-0.4, 0, 0.4]) { c.beginPath(); c.moveTo(r * x, -r * 0.4); c.lineTo(r * x, r * 0.8); c.stroke(); } c.restore();
    for (const [y, a] of [[-0.05, 0.3], [0.5, -0.3]]) {   // pinces
      c.save(); c.translate(r * 0.55, r * y); c.rotate(a + Math.sin(T * 5 + y * 9) * 0.12);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 0.35, 0); c.lineWidth = r * 0.22; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.ellipse(r * 0.6, 0, r * 0.3, r * 0.2, 0, 0, TAU); inked(c, col, lw * 0.8);
      c.beginPath(); c.moveTo(r * 0.82, -r * 0.05); c.lineTo(r * 1.0, -r * 0.2); c.lineTo(r * 0.96, r * 0.0); c.closePath(); inked(c, dark, lw * 0.6); c.restore();
    }
    for (const y of [0.0, 0.3]) bzEye(c, p, r * 0.45, r * y, r * 0.11, { fx: f, iris: '#3a1a08', lidCol: col, tilt: 0.3 });
    c.restore();
  },

  /* ---- Désert : Momie ensevelie, bandelettes et œil lumineux ---- */
  momie(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, -bz2Bob(p, 0.1)); c.scale(f, 1);
    leg(c, p, -r * 0.25, r * 0.6, r * 0.4, 0, shade(col, -0.25)); leg(c, p, r * 0.2, r * 0.6, r * 0.4, 2.8, shade(col, -0.25));
    const body = () => { c.beginPath(); c.moveTo(-r * 0.6, r * 0.7); c.quadraticCurveTo(-r * 0.7, -r * 0.2, -r * 0.4, -r * 0.55); c.quadraticCurveTo(0, -r * 0.95, r * 0.4, -r * 0.55); c.quadraticCurveTo(r * 0.7, -r * 0.2, r * 0.6, r * 0.7); c.closePath(); };
    bzBody(c, body, col, 0, 0, r * 0.8, lw);
    c.save(); body(); c.clip(); c.strokeStyle = shade(col, -0.4); c.lineWidth = lw * 0.7;
    for (let i = -3; i < 6; i++) { c.beginPath(); c.moveTo(-r * 0.9, r * (i * 0.22 - 0.3)); c.lineTo(r * 0.9, r * (i * 0.22 - 0.05)); c.stroke(); }
    c.fillStyle = '#1a1325'; c.fillRect(-r * 0.1, -r * 0.45, r * 0.7, r * 0.26); c.restore();   // fente du regard
    bzEye(c, p, r * 0.2, -r * 0.32, r * 0.1, { fx: f, glow: '#7aff9a', iris: '#caffd8' });
    bzEye(c, p, r * 0.46, -r * 0.32, r * 0.1, { fx: f, glow: '#7aff9a', iris: '#caffd8' });
    c.beginPath(); c.moveTo(r * 0.5, r * 0.0); c.lineTo(r * 0.95, r * 0.05 + Math.sin(T * 3 + p.ph) * r * 0.05); c.lineWidth = r * 0.28; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * 0.16; c.strokeStyle = col; c.stroke();   // bras tendu
    c.beginPath(); c.moveTo(-r * 0.62, r * 0.25); c.quadraticCurveTo(-r * 1.0, r * 0.5 + Math.sin(T * 4) * r * 0.1, -r * 1.2, r * 0.3); c.lineWidth = r * 0.16; c.strokeStyle = col; c.stroke();   // bandelette qui flotte
    c.restore();
  },

  /* ---- Glacier : Loup des neiges, pelage givré et crocs ---- */
  loup(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.3);
    c.save(); c.translate(0, -bz2Bob(p, 0.2)); c.scale(f, 1);
    const tl = Math.sin(T * 6 + p.ph) * r * 0.12;
    c.beginPath(); c.moveTo(-r * 0.7, r * 0.1); c.quadraticCurveTo(-r * 1.4, -r * 0.2 + tl, -r * 1.3, -r * 0.7 + tl); c.quadraticCurveTo(-r * 0.95, -r * 0.2, -r * 0.5, r * 0.35); c.closePath(); inked(c, col, lw);
    leg(c, p, -r * 0.45, r * 0.4, r * 0.5, 0, dark); leg(c, p, -r * 0.1, r * 0.45, r * 0.5, 2.5, dark); leg(c, p, r * 0.3, r * 0.4, r * 0.5, 1.2, dark);
    const body = () => { c.beginPath(); c.ellipse(-r * 0.1, r * 0.1, r * 0.85, r * 0.5, 0, 0, TAU); };
    bzBody(c, body, col, -r * 0.1, r * 0.1, r * 0.8, lw);
    c.save(); body(); c.clip(); c.fillStyle = p.k('#ffffff'); c.beginPath(); c.ellipse(-r * 0.1, r * 0.55, r * 0.9, r * 0.28, 0, 0, TAU); c.fill(); c.restore();
    for (const x of [0.28, 0.62]) { c.beginPath(); c.moveTo(r * x, -r * 0.35); c.lineTo(r * (x + 0.1), -r * 0.8); c.lineTo(r * (x + 0.28), -r * 0.35); c.closePath(); inked(c, col, lw * 0.8); }   // oreilles
    const head = () => { c.beginPath(); c.moveTo(r * 0.2, -r * 0.4); c.quadraticCurveTo(r * 0.7, -r * 0.6, r * 0.95, -r * 0.1); c.lineTo(r * 1.3, r * 0.0); c.quadraticCurveTo(r * 1.35, r * 0.2, r * 1.05, r * 0.25); c.quadraticCurveTo(r * 0.5, r * 0.4, r * 0.2, r * 0.1); c.closePath(); };
    bzBody(c, head, col, r * 0.7, -r * 0.1, r * 0.6, lw);
    bz2Ball(c, r * 1.3, r * 0.03, r * 0.09, '#1a2a3a', 0);
    bzEye(c, p, r * 0.68, -r * 0.2, r * 0.13, { fx: f, iris: '#3aa8ff', lidCol: col, tilt: 0.35 });
    for (const x of [0.92, 1.12]) fang(c, r * x, r * 0.2, r * 0.1, r * 0.2, lw * 0.5);
    c.restore();
  },

  /* ---- Glacier : Bonhomme de neige, trois boules, chapeau et nez carotte ---- */
  bonhomme(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, -bz2Bob(p, 0.14)); c.scale(f, 1);
    bz2Ball(c, 0, r * 0.4, r * 0.62, col, lw); bz2Ball(c, 0, -r * 0.3, r * 0.46, col, lw);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.4, -r * 0.1); c.lineTo(s * r * 0.95, -r * 0.4 + Math.sin(T * 4 + s) * r * 0.1); c.lineWidth = r * 0.12; c.strokeStyle = '#6b4a2a'; c.lineCap = 'round'; c.stroke(); }
    c.fillStyle = '#2b3a55'; for (const y of [0.15, 0.4, 0.65]) { circle(c, 0, r * y, r * 0.06); c.fill(); }
    c.beginPath(); c.rect(-r * 0.4, -r * 0.95, r * 0.8, r * 0.26); inked(c, '#2b3a55', lw * 0.8);   // chapeau
    c.beginPath(); c.rect(-r * 0.25, -r * 1.25, r * 0.5, r * 0.34); inked(c, '#2b3a55', lw * 0.8);
    c.fillStyle = '#c8243a'; c.fillRect(-r * 0.25, -r * 0.98, r * 0.5, r * 0.09);
    bzEye(c, p, r * 0.12, -r * 0.35, r * 0.1, { fx: f, iris: '#2a1d3f', lidCol: col, tilt: 0.3 }); bzEye(c, p, r * 0.34, -r * 0.35, r * 0.1, { fx: f, iris: '#2a1d3f', lidCol: col, tilt: 0.3 });
    c.beginPath(); c.moveTo(r * 0.2, -r * 0.22); c.lineTo(r * 0.8, -r * 0.14); c.lineTo(r * 0.2, -r * 0.08); c.closePath(); inked(c, '#ff8a2a', lw * 0.7);   // carotte
    c.restore();
  },

  /* ---- Volcan : Salamandre de feu, flammes sur le dos et queue incandescente ---- */
  salamandre(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), dark = shade(col, -0.35);
    c.save(); c.translate(0, -bz2Bob(p, 0.1)); c.scale(f, 1);
    const sw = Math.sin(T * 7 + p.ph) * r * 0.2;
    c.beginPath(); c.moveTo(-r * 0.5, r * 0.25); c.quadraticCurveTo(-r * 1.1, r * 0.5 + sw, -r * 1.5, r * 0.15 + sw); c.lineCap = 'round'; c.lineWidth = r * 0.5; c.strokeStyle = INK; c.stroke(); c.lineWidth = r * 0.32; c.strokeStyle = col; c.stroke();
    bzGlow(c, -r * 1.5, r * 0.15 + sw, r * 0.6, '#ffb030', 0.9);
    c.beginPath(); c.moveTo(-r * 1.4, r * 0.3 + sw); c.quadraticCurveTo(-r * 1.9, r * 0.0 + sw, -r * 1.7, -r * 0.4 + sw); c.quadraticCurveTo(-r * 1.55, -r * 0.1 + sw, -r * 1.25, r * 0.0 + sw); c.closePath(); inked(c, '#ffb030', lw * 0.7);
    for (const [x, ph] of [[-0.35, 0], [0.35, 2.6]]) leg(c, p, r * x, r * 0.45, r * 0.4, ph, dark);
    const body = () => { c.beginPath(); c.ellipse(0, r * 0.2, r * 0.85, r * 0.45, 0, 0, TAU); };
    bzBody(c, body, col, 0, r * 0.2, r * 0.8, lw);
    c.save(); body(); c.clip(); c.fillStyle = '#ffd860'; for (const [x, y, s] of [[-0.5, 0.05, 0.12], [-0.15, 0.0, 0.14], [0.2, 0.05, 0.12], [-0.3, 0.35, 0.1], [0.05, 0.38, 0.09]]) { circle(c, r * x, r * y, r * s); c.fill(); } c.restore();
    for (let i = 0; i < 3 && !bzLite(); i++) { const fl = Math.sin(T * 9 + i * 2 + p.ph) * r * 0.06; c.beginPath(); c.moveTo(-r * (0.45 - i * 0.35), -r * 0.12); c.quadraticCurveTo(-r * (0.4 - i * 0.35), -r * (0.5 + 0.1 * i) + fl, -r * (0.25 - i * 0.35), -r * 0.12); c.closePath(); inked(c, '#ff7a1a', lw * 0.5); }
    const head = () => { c.beginPath(); c.ellipse(r * 0.8, r * 0.05, r * 0.42, r * 0.34, 0, 0, TAU); };
    bzBody(c, head, col, r * 0.8, r * 0.05, r * 0.4, lw);
    bzEye(c, p, r * 0.85, -r * 0.08, r * 0.15, { fx: f, iris: '#ffcf30', lidCol: col, tilt: 0.3 });
    if (!bzLite() && (T * 0.8 + p.ph) % 2 < 0.4) { c.beginPath(); c.moveTo(r * 1.15, r * 0.1); c.lineTo(r * 1.5, r * 0.0); c.lineTo(r * 1.4, r * 0.18); c.closePath(); c.fillStyle = '#ff3a1a'; c.fill(); }
    c.restore();
  },

  /* ---- Volcan : Golem de magma, roche noire fissurée de lave ---- */
  magmoid(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p), lava = '#ff7a1a';
    c.save(); c.translate(0, -bz2Bob(p, 0.07)); c.scale(f, 1);
    leg(c, p, -r * 0.35, r * 0.55, r * 0.42, 0, shade(col, -0.2)); leg(c, p, r * 0.3, r * 0.55, r * 0.42, 2.7, shade(col, -0.2));
    bzGlow(c, 0, r * 0.1, r * 1.3, lava, 0.35 + Math.sin(T * 3 + p.ph) * 0.1);
    const body = () => { c.beginPath(); c.moveTo(-r * 0.8, r * 0.6); c.lineTo(-r * 0.95, -r * 0.1); c.lineTo(-r * 0.55, -r * 0.7); c.lineTo(r * 0.1, -r * 0.85); c.lineTo(r * 0.7, -r * 0.55); c.lineTo(r * 0.95, r * 0.05); c.lineTo(r * 0.75, r * 0.65); c.closePath(); };
    bzBody(c, body, col, 0, 0, r * 0.95, lw * 1.1);
    c.save(); body(); c.clip(); c.strokeStyle = lava; c.lineWidth = lw * 0.9; c.lineCap = 'round';
    for (const pts of [[[-0.6, -0.3], [-0.2, 0.0], [-0.4, 0.4]], [[0.5, -0.4], [0.2, 0.0], [0.55, 0.45]], [[-0.1, 0.5], [0.0, 0.1], [0.1, -0.5]]]) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(r * x, r * y) : c.moveTo(r * x, r * y)); c.stroke(); }
    c.restore();
    for (const [x, y] of [[-0.95, 0.15], [0.85, 0.2]]) bz2Ball(c, r * x, r * y, r * 0.3, shade(col, 0.05), lw);   // poings
    bzEye(c, p, r * 0.1, -r * 0.3, r * 0.14, { fx: f, glow: '#ffb030', iris: '#fff0a0', tilt: 0.4 }); bzEye(c, p, r * 0.5, -r * 0.3, r * 0.14, { fx: f, glow: '#ffb030', iris: '#fff0a0', tilt: 0.4 });
    bzMouth(c, p, r * 0.3, r * 0.05, r * 0.28, 'frown');
    if (!bzLite() && !p.frozen) for (let i = 0; i < 3; i++) { const t = (T * 0.9 + i / 3) % 1; c.fillStyle = 'rgba(255,150,40,' + (0.8 - t * 0.8) + ')'; circle(c, r * (-0.4 + i * 0.4), -r * 0.8 - t * r * 0.7, r * 0.07); c.fill(); }
    c.restore();
  },

  /* ---- Le Vide : Spectre, drap flottant aux yeux brillants (vole) ---- */
  spectre(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, Math.sin(T * 3 + p.ph) * r * 0.12); c.scale(f, 1);
    bzGlow(c, 0, 0, r * 1.5, '#9b6bff', 0.35);
    const w = Math.sin(T * 5 + p.ph) * r * 0.12;
    const body = () => { c.beginPath(); c.moveTo(-r * 0.75, r * 0.7 + w); c.quadraticCurveTo(-r * 0.95, -r * 0.2, -r * 0.5, -r * 0.65); c.quadraticCurveTo(0, -r * 1.05, r * 0.5, -r * 0.65); c.quadraticCurveTo(r * 0.95, -r * 0.2, r * 0.75, r * 0.7 - w); for (let i = 0; i < 4; i++) c.quadraticCurveTo(r * (0.55 - i * 0.37), r * (1.0 + (i % 2 ? w : -w) / r), r * (0.37 - i * 0.37), r * 0.7); c.closePath(); };
    c.save(); c.globalAlpha *= 0.88; bzBody(c, body, col, 0, 0, r * 0.9, lw); c.restore();
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.7, r * 0.0); c.quadraticCurveTo(s * r * 1.2, r * 0.2 + w, s * r * 1.1, r * 0.55); c.lineWidth = r * 0.2; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); c.lineWidth = r * 0.1; c.strokeStyle = col; c.stroke(); }
    for (const x of [0.0, 0.42]) bzEye(c, p, r * x, -r * 0.25, r * 0.16, { fx: f, glow: '#d8b8ff', iris: '#ffffff', tilt: 0.3 });
    bzMouth(c, p, r * 0.22, r * 0.15, r * 0.2, 'frown');
    c.restore();
  },

  /* ---- Le Vide : Œil du Vide, sphère à un seul œil, anneau protecteur ---- */
  orbe(c, p) {
    const { r, f, lw } = p, col = p.k(p.col), T = bzT(p);
    c.save(); c.translate(0, Math.sin(T * 2.5 + p.ph) * r * 0.1); c.scale(f, 1);
    bzGlow(c, 0, 0, r * 1.5, '#ff4ad8', 0.3);
    for (let i = 0; i < 4; i++) { const a = T * 2 + i * 1.6 + p.ph; c.beginPath(); c.moveTo(0, r * 0.3); c.quadraticCurveTo(Math.cos(a) * r * 0.9, r * 0.9, Math.sin(a * 0.9) * r * 0.8, r * 1.15); c.lineWidth = r * 0.2; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); c.lineWidth = r * 0.1; c.strokeStyle = col; c.stroke(); }   // tentacules
    bz2Ball(c, 0, 0, r * 0.75, col, lw);
    c.beginPath(); c.ellipse(0, 0, r * 0.55, r * 0.5, 0, 0, TAU); c.fillStyle = '#fff6ff'; c.fill(); c.lineWidth = lw * 0.7; c.strokeStyle = INK; c.stroke();
    const lx = (p.dx || 0) * f * r * 0.12, ly = (p.dy || 0) * r * 0.1;
    bz2Ball(c, lx, ly, r * 0.3, '#ff2ab0', lw * 0.7); c.fillStyle = INK; circle(c, lx, ly, r * 0.13); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.9)'; circle(c, lx - r * 0.08, ly - r * 0.1, r * 0.06); c.fill();
    if (!bzLite()) { c.beginPath(); c.arc(0, 0, r * 1.05, T * 1.5, T * 1.5 + 4.2); c.lineWidth = r * 0.1; c.strokeStyle = 'rgba(255,120,230,0.85)'; c.lineCap = 'round'; c.stroke(); }
    c.restore();
  },
});
