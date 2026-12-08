'use strict';
// Hook PreToolUse (Read, Bash, Grep) : empêche de charger de gros morceaux de fichiers dans le contexte.
// Bloque (code 2 + message pour Claude) :
//  - Read d'un fichier texte > LIMIT octets sans `limit`, avec `limit` > MAX_LINES,
//    ou dont la plage demandée dépasse MAX_RANGE octets (fichiers aux lignes très longues) ;
//  - Read d'une image du dépôt > IMG octets (captures du README) ;
//  - Read identique répété (même fichier, même plage, fichier inchangé) : refusé une fois, puis autorisé
//    (le contexte a pu être compacté entre-temps) ;
//  - Bash `cat|less|more|bat FICHIER` (non suivi d'un tube) sur un fichier > LIMIT octets.
// Corrige sans bloquer : Grep en mode « content » sans head_limit (ou > GREP_MAX) → head_limit = GREP_MAX.
// Toute erreur interne laisse passer (exit 0) : le garde ne doit jamais bloquer le travail.
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const LIMIT = 12000, MAX_LINES = 250, MAX_RANGE = 15000, IMG = 150000, GREP_MAX = 40;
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
      'puis Read avec offset/limit sur la plage utile (au plus ' + MAX_LINES + ' lignes ET ' + MAX_RANGE / 1000 + ' Ko par lecture : ' +
      'environ 150 lignes dans les fichiers aux lignes longues). Voir CLAUDE.md « Lecture du code ».';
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
      // Relecture identique : un seul refus, puis la lecture passe (compaction possible du contexte).
      try {
        const key = [f, inp.offset || 1, inp.limit, fs.statSync(f).mtimeMs].join('|');
        const logf = path.join(os.tmpdir(), 'tf-read-' + crypto.createHash('md5').update(String(ev.session_id || root)).digest('hex').slice(0, 10) + '.json');
        let log = {}; try { log = JSON.parse(fs.readFileSync(logf, 'utf8')); } catch (e) { /* premier appel */ }
        if (log[key] === 1) { log[key] = 2; fs.writeFileSync(logf, JSON.stringify(log));
          deny(`Plage déjà lue (${path.basename(f)} ${inp.offset || 1}+${inp.limit}, fichier inchangé) : réutiliser le contenu déjà en contexte. Si le contexte a été compacté, relancer la même lecture.`); }
        log[key] = 1; fs.writeFileSync(logf, JSON.stringify(log));
      } catch (e) { /* jamais bloquant */ }
      const lines = fs.readFileSync(f, 'utf8').split('\n');
      const from = Math.max(0, (inp.offset || 1) - 1), bytes = Buffer.byteLength(lines.slice(from, from + inp.limit).join('\n'));
      if (bytes > MAX_RANGE) deny(`Plage de ${(bytes / 1000).toFixed(1)} Ko dans ${path.basename(f)} : dépasse ${MAX_RANGE / 1000} Ko par lecture ` +
        `(lignes longues). Essayer limit=${Math.max(1, Math.floor(inp.limit * MAX_RANGE / bytes))} ou moins. ${HELP}`);
    } else if (ev.tool_name === 'Grep') {
      if (inp.output_mode === 'content' && !(inp.head_limit > 0 && inp.head_limit <= GREP_MAX)) {
        process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'allow',
          permissionDecisionReason: 'head_limit ramené à ' + GREP_MAX + ' (paginer avec offset si besoin)', updatedInput: Object.assign({}, inp, { head_limit: GREP_MAX }) } }));
      }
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
