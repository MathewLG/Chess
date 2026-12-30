// Guarda la app completa en el dispositivo. La versión nueva se activa al cerrar y volver a abrir la app,
// nunca a la mitad de una lección.
const CACHE = `maestro-${__VERSION__}`;
const FILES = __ARCHIVOS__;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('maestro-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(event.request.mode === 'navigate' ? '/' : url.pathname);
    return saved ?? fetch(event.request);
  })());
});
