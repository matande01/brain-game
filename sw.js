// Network first (so a new version shows up right away), cached copy when offline.
const CACHE = 'gtb-v3';
const FILES = ['./', 'index.html', 'art.js', 'clips.js', 'game.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gtb-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const keep = r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)).catch(() => {}); } return r; };
  // sounds never change under the same name inside one version: cached copy first
  if (e.request.url.includes('/audio/')) e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(keep)));
  else e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(keep).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
