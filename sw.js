// Speichert die App-Dateien, damit sie ohne Internet startet. Updates werden im Hintergrund geholt und gelten ab dem nächsten Start.
const C = 'gym-v10';
const FILES = ['./', 'config.js', 'firebase.js', 'manifest.webmanifest', 'icon-365-180.png', 'icon-365-192.png', 'icon-365-512.png', 'fonts/barlow-latin-400-normal.woff2', 'fonts/barlow-latin-500-normal.woff2', 'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('gym-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? self.registration.scope : e.request;
  const net = fetch(e.request.mode === 'navigate' ? self.registration.scope : e.request, { cache: 'no-cache' })
    .then(async r => { if (r.ok) await (await caches.open(C)).put(key, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(caches.match(key).then(h => h || net));
});
