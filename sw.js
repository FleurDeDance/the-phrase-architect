const CACHE_NAME = 'phrase-architect-v10';
const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './presets.js',
  './audio.js',
  './app.js',
  './audio/tracks.json',
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  let reqUrl;
  try {
    reqUrl = new URL(event.request.url);
  } catch {
    return;
  }
  if (reqUrl.origin !== self.location.origin) return;
  if (reqUrl.protocol !== 'http:' && reqUrl.protocol !== 'https:') return;

  // Network-first so studio updates apply immediately online, falling back to cache offline
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' })
      .then((response) => {
        if (!response || !response.ok) {
          throw new Error(`HTTP ${response ? response.status : 'error'}`);
        }
        const clone = response.clone();
        event.waitUntil(
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {})
        );
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }))
  );
});
