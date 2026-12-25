const CACHE_NAME = 'abolfazl-pwa-v48';
const CORE_ASSETS = [
  './',
  './index.html',
  './gameroom.html',
  './chat.html',
  './style.css?v=25',
  './gameroom.css?v=3',
  './chat.css?v=3',
  './script.js?v=16',
  './gameroom.js?v=5',
  './chat.js?v=1',
  './auth.js?v=12',
  './assistant.css?v=1',
  './assistant.js?v=5',
  './tools.css?v=2',
  './tools.js?v=2',
  './desktop.css?v=5',
  './desktop.js?v=4',
  './tour.css?v=5',
  './tour.js?v=4',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(CORE_ASSETS.map((asset) => cache.add(asset).catch(() => undefined)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache: 'no-cache' });
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, response.clone());
        }
        return response;
      } catch (_) {
        return (await caches.match(request)) || (await caches.match('./index.html')) || Response.error();
      }
    })());
    return;
  }

  const isCodeAsset = /\.(?:html|js|css|json)$/.test(url.pathname) ||
    ['document', 'script', 'style'].includes(request.destination);

  if (isCodeAsset) {
    // Network-first for code so visitors always get the latest version;
    // the cache is only an offline fallback.
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request, { cache: 'no-cache' });
        if (response && response.ok) {
          cache.put(request, response.clone());
        }
        return response;
      } catch (_) {
        return (await cache.match(request)) ||
          (await cache.match(request, { ignoreSearch: true })) ||
          Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    const fetchPromise = fetch(request, { cache: 'no-cache' }).then((response) => {
      if (response && response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    }).catch(() => undefined);

    return cached || (await fetchPromise) || Response.error();
  })());
});
