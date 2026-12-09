/* PBA app (was Show HQ) service worker: keeps the app itself available offline.
   Your show never passes through here; it lives on the phone and in your private GitHub repo.
   App files load from the network first (so updates arrive at once) and fall back to the cache offline. */
const CACHE = 'show-hq-v12';
const FILES = ['./', './index.html', './app.css', './app.js', './manifest.webmanifest',
  './fonts/anton.woff2', './fonts/inter.woff2', './fonts/oswald.woff2',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/favicon-64.png', './icons/pba-badge.svg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== 'hq-jimg' && k !== 'hq-rc').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './index.html' : e.request;
  const stable = /\/(fonts|icons)\//.test(url.pathname);
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(key, { ignoreSearch: true });
    if (stable && hit) return hit;
    const net = fetch(e.request, { cache: 'no-cache' }).then(res => { if (res.ok) cache.put(key, res.clone()); return res; });
    if (!hit) return net;
    return Promise.race([net.catch(() => hit), new Promise(r => setTimeout(() => r(hit), 2500))]);
  }));
});
