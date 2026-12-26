/* SUIVANT — jeu hors ligne. Le nom de la réserve change à chaque version (test/edition.js). */
const EDITION = '2.0', RESERVE = 'suivant-' + EDITION;
const FICHIERS = [
  "./",
  "manifest.webmanifest",
  "icones/icone-180.png",
  "icones/icone-192.png",
  "polices/b612-700.woff2",
  "polices/b612-400.woff2",
  "css/style.css?v=2.0",
  "js/util.js?v=2.0",
  "js/doigts.js?v=2.0",
  "js/etat.js?v=2.0",
  "js/textes1.js?v=2.0",
  "js/textes2.js?v=2.0",
  "js/acte1.js?v=2.0",
  "js/acte2.js?v=2.0",
  "js/inventaire.js?v=2.0",
  "js/acte3.js?v=2.0",
  "js/acte4.js?v=2.0",
  "js/acte5.js?v=2.0",
  "js/scene.js?v=2.0",
  "js/son.js?v=2.0",
  "js/sauvegarde.js?v=2.0",
  "js/ui.js?v=2.0",
  "js/main.js?v=2.0",
  "js/edition.js?v=2.0",
  "polices/b612-mono-400.woff2",
  "polices/b612-mono-700.woff2"
];
/* Le contenu est lu en entier avant de passer au suivant : des réponses laissées ouvertes bloqueraient les autres. */
const chercher = u => fetch(new Request(u === './' ? './?v=' + EDITION : u, { cache: 'reload' })).then(async r => {
  if (!r.ok) throw new Error(u + ' ' + r.status); const t = r.headers.get('content-type') || '', b = await r.blob();
  if (u === './' && !(await b.text()).includes('js/main.js?v=' + EDITION + '"')) throw new Error('page d’une autre version');      // copie périmée chez l'hébergeur
  return new Response(b, { headers: { 'content-type': t } });
});
self.addEventListener('install', e => {
  /* Tout ou rien : une version incomplète n'est jamais installée. */
  e.waitUntil(Promise.all(FICHIERS.map(u => chercher(u).then(r => [u, r]))).then(L => caches.open(RESERVE).then(c => Promise.all(L.map(([u, r]) => c.put(u, r))))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k.startsWith('suivant-') && k !== RESERVE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'passer') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  e.respondWith(caches.open(RESERVE).then(c => c.match(q.mode === 'navigate' ? './' : q)).catch(() => null).then(r => r || fetch(q)));
});
