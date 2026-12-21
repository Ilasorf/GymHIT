const PREFIX = 'gym-hit-francesco-';
const CACHE = PREFIX + 'v2';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json'])));
  self.skipWaiting();
});

// Cancella SOLO le vecchie cache di questa app, non quelle delle altre app su ilasorf.github.io
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Rete prima; ogni risposta buona aggiorna la copia offline. YouTube e altri siti passano diretti.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(CACHE).then(ca => ca.put(r, c)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }))
  );
});
