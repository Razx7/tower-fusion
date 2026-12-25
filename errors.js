'use strict';

/* ---------- Erreurs : affichées à l'écran plutôt qu'un jeu figé sans explication ---------- */
let errorShown = false;
function showError(e, where) {
  if (errorShown) return;
  errorShown = true;
  const d = document.getElementById('demarrage'); if (d) d.remove();
  const msg = (e && (e.message || e.reason || e)) + '' + (where ? ' (' + where + ')' : '');
  const box = document.createElement('div');
  box.id = 'error-box';
  box.innerHTML = '<b>Oups, une erreur est survenue.</b><span></span><button type="button">Recharger</button>';
  box.querySelector('span').textContent = msg.slice(0, 200);
  box.querySelector('button').addEventListener('click', () => location.reload());
  document.body.appendChild(box);
}
window.addEventListener('error', (ev) => showError(ev.error || ev.message, ev.filename ? ev.filename.split('/').pop() + ':' + ev.lineno : ''));
window.addEventListener('unhandledrejection', (ev) => { if (ev.reason && ev.reason.name === 'NotAllowedError') return; showError(ev.reason); });
