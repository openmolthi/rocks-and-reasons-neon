// Rocks and Reasons service worker: keeps the whole game available offline.
// Bump VERSION whenever any cached file changes, so phones pick up the new build.
const VERSION = 'voyage-2026-12-26-v6.1.3';
const FILES = [
  './',
  './index.html',
  './neon/arcade.css',
  './neon/plus.css',
  './neon/arcade.js',
  './neon/vector.webp',
  './neon/orbit.webp',
  './neon/boss/colossus-a.webp',
  './neon/boss/colossus-b.webp',
  './neon/boss/leviathan-a.webp',
  './neon/boss/leviathan-b.webp',
  './neon/FugazOne.woff2',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(FILES.map((url) => new Request(url, { credentials: 'same-origin', cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION && /^voyage-/.test(key)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// Cache first, so the game opens instantly and without a connection. When online, refresh the
// cached copy in the background so the next launch has the latest build.
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.url.startsWith(new URL('demo/', self.registration.scope).href)) return;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(VERSION).then((cache) =>
      cache.match(request, { ignoreSearch: true }).then((cached) => {
        const refresh = fetch(request)
          .then((response) => {
            if (response && response.ok) cache.put(request, response.clone());
            return response;
          })
          .catch(() => cached);
        return cached || refresh;
      })
    )
  );
});
