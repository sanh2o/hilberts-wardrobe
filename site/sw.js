// Keeps a copy of the game on the device, so it opens at once and works offline. Built by build.mjs: change it there, not in web/.
const NAME = 'hilbert-wardrobe-', CACHE = NAME + '5f9100eb94', FILES = ["./","assets/style.c968c9db67.css","assets/game.870bb13372.js","assets/federo.woff2","assets/jost.woff2","assets/jost-ext.woff2","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/icon.svg","manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith(NAME) && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || !q.url.startsWith(self.registration.scope)) return;
  if (q.mode === 'navigate') { // the page itself: newest from the server, or the kept copy when there is no signal
    const kept = () => caches.match('./', { cacheName: CACHE }), late = new Promise(r => setTimeout(r, 4000)).then(kept);
    e.respondWith(Promise.race([fetch(q), late.then(r => r || fetch(q))]).then(r => r.ok ? r : kept().then(k => k || r)).catch(() => kept().then(k => k || Response.error()))); return;
  }
  e.respondWith(caches.match(q, { cacheName: CACHE, ignoreSearch: true }).then(r => r || fetch(q)));
});
