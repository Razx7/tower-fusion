'use strict';
// Hook PreToolUse (Read, Bash) : empêche de charger un gros fichier entier dans le contexte.
// Bloque (code 2 + message pour Claude) :
//  - Read d'un fichier texte > LIMIT octets sans `limit`, ou avec `limit` > MAX_LINES ;
//  - Read d'une image du dépôt > IMG octets (captures du README) ;
//  - Bash `cat|less|more|bat FICHIER` (non suivi d'un tube) sur un fichier > LIMIT octets.
// Toute erreur interne laisse passer (exit 0) : le garde ne doit jamais bloquer le travail.
const fs = require('fs');
const path = require('path');
const LIMIT = 12000, MAX_LINES = 250, IMG = 150000;
const deny = msg => { process.stderr.write(msg + '\n'); process.exit(2); };
const size = f => { try { const s = fs.statSync(f); return s.isFile() ? s.size : 0; } catch (e) { return 0; } };
let raw = '';
process.stdin.on('data', d => raw += d);
process.stdin.on('end', () => {
  try {
    const ev = JSON.parse(raw || '{}');
    const inp = ev.tool_input || {};
    const root = process.env.CLAUDE_PROJECT_DIR || ev.cwd || process.cwd();
    const HELP = 'Lecture ciblée : `tools/map.sh FICHIER` (carte des fonctions), `grep -n MOT *.js`, ' +
      'puis Read avec offset/limit (≤ ' + MAX_LINES + ' lignes) sur la plage utile. Voir CLAUDE.md « Lecture du code ».';
    if (ev.tool_name === 'Read') {
      const f = path.resolve(root, inp.file_path || '');
      const n = size(f);
      if (/\.(png|jpe?g|gif|webp)$/i.test(f)) {
        if (n > IMG && f.startsWith(root)) deny(`Image de ${Math.round(n / 1024)} Ko : inutile de la charger (capture du README). Faites une capture réduite si besoin.`);
        return process.exit(0);
      }
      if (/\.(pdf|ipynb)$/i.test(f) || n <= LIMIT) return process.exit(0);
      if (!inp.limit) deny(`${path.basename(f)} fait ${Math.round(n / 1024)} Ko : lecture intégrale refusée. ${HELP}`);
      if (inp.limit > MAX_LINES) deny(`limit=${inp.limit} trop grand pour ${path.basename(f)} (max ${MAX_LINES} lignes par lecture). ${HELP}`);
    } else if (ev.tool_name === 'Bash') {
      const cmd = String(inp.command || '');
      const re = /(?:^|[;&|(]\s*|\s&&\s*)(cat|less|more|bat)\s+((?:[^\s|;&<>]+\s*)+?)(?=$|[;&)]|\|\|)/g;
      let m;
      while ((m = re.exec(cmd))) {
        const after = cmd.slice(m.index + m[0].length);
        if (/^\s*\|(?!\|)/.test(after)) continue; // sortie envoyée dans un tube (head, grep…)
        for (const a of m[2].trim().split(/\s+/)) {
          if (a.startsWith('-')) continue;
          const n = size(path.resolve(root, a));
          if (n > LIMIT) deny(`\`${m[1]} ${a}\` afficherait ${Math.round(n / 1024)} Ko. ${HELP} En shell : sed -n 'A,Bp' FICHIER.`);
        }
      }
    }
  } catch (e) { /* jamais bloquant en cas de bug */ }
  process.exit(0);
});
