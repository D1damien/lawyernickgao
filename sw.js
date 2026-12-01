const CACHE_NAME = 'lawyer-weekgrid-v13';
const HTML_CACHE_KEY = './index.html';
const ICON_ASSETS = ['./icon-512.png', './icon-1024.png'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.add(HTML_CACHE_KEY).catch(() => {});
    await Promise.all(ICON_ASSETS.map((url) => cache.add(url).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isHtml = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  const isIcon = url.pathname.endsWith('/icon-512.png') || url.pathname.endsWith('/icon-1024.png');

  if (isHtml) {
    event.respondWith((async () => {
      try {
        const networkRes = await fetch(req);
        if (networkRes && networkRes.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(HTML_CACHE_KEY, networkRes.clone()).catch(() => {});
        }
        return networkRes;
      } catch (err) {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(HTML_CACHE_KEY);
        if (cached) return cached;
        throw err;
      }
    })());
    return;
  }

  if (isIcon) {
    event.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      const networkRes = await fetch(req);
      if (networkRes && networkRes.ok) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(req, networkRes.clone()).catch(() => {});
      }
      return networkRes;
    })());
  }
});
