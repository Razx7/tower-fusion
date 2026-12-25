'use strict';
/* =====================================================================
   SERVICE WORKER : garde le jeu dans le navigateur (site publié en https seulement ; rien en file://).
   - index.html : toujours demandé au réseau d'abord ; s'il tarde (2,5 s) ou manque, copie gardée → le jeu marche hors ligne.
   - fichiers « nom?v=empreinte » : l'empreinte change avec le contenu, la copie gardée est donc toujours bonne.
     Après une mise à jour, seuls les fichiers modifiés sont téléchargés.
   ===================================================================== */
const CACHE = 'tower-fusion', PAGE = './';
const fichiers = (html) => [...html.matchAll(/(?:src|href)="([\w.-]+\?v=\w+)"/g)].map((m) => new URL(m[1], self.registration.scope).href);

async function garderPage(rep) {
  const c = await caches.open(CACHE), avant = await c.match(PAGE), html = await rep.clone().text(), utiles = new Set(fichiers(html));
  if (!utiles.size) return;                                                        // page inattendue (portail wifi, erreur) : on n'y touche pas
  if (avant) for (const f of fichiers(await avant.text())) utiles.add(f);          // un onglet ouvert peut encore lire la version d'avant
  await c.put(PAGE, rep);
  for (const q of await c.keys()) if (q.url.includes('?v=') && !utiles.has(q.url)) await c.delete(q);
}

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const rep = await fetch(PAGE, { cache: 'no-cache' }); if (!rep.ok) throw new Error('page absente');
    const c = await caches.open(CACHE); await c.addAll(fichiers(await rep.clone().text())); await garderPage(rep);
  })());
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin) return;
  const ici = new URL(self.registration.scope).pathname;
  if (q.mode === 'navigate' && (u.pathname === ici || u.pathname === ici + 'index.html')) {
    const reseau = fetch(q.url, { cache: 'no-cache' }).then((rep) => { if (rep.ok) e.waitUntil(garderPage(rep.clone())); return rep; });
    e.respondWith((async () => {
      const copie = await caches.match(PAGE); if (!copie) return reseau;
      const tard = new Promise((r) => setTimeout(r, 2500, copie));
      return Promise.race([reseau.then((rep) => (rep.ok ? rep : copie), () => copie), tard]);
    })());
    e.waitUntil(reseau.catch(() => {}));
  } else if (u.search.startsWith('?v=')) {
    e.respondWith(caches.match(q.url).then((r) => r || fetch(q).then((rep) => { if (rep.ok) { const k = rep.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(q.url, k))); } return rep; })));
  }
});
