// Guarda la app completa en el dispositivo. La versión nueva se activa al cerrar y volver a abrir la app,
// nunca a la mitad de una lección.
const CACHE = `maestro-${__VERSION__}`;
const FILES = __ARCHIVOS__;
// Problemas y estudios: pesan mucho para bajarlos todos al instalar. Se guardan al usarlos y pasan de una versión a otra.
const CONTENIDO = 'contenido-__CONTENIDO__';
const ES_CONTENIDO = /^\/(problemas|estudios)\//;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if ((key.startsWith('maestro-') && key !== CACHE) || (key.startsWith('contenido-') && key !== CONTENIDO)) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  if (ES_CONTENIDO.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CONTENIDO);
      const saved = await cache.match(url.pathname);
      if (saved) return saved;
      const fresh = await fetch(event.request);
      // La página de la app en lugar de un archivo que falta no debe guardarse.
      if (fresh.ok && !fresh.headers.get('content-type')?.includes('html')) await cache.put(url.pathname, fresh.clone());
      return fresh;
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(event.request.mode === 'navigate' ? '/' : url.pathname);
    return saved ?? fetch(event.request);
  })());
});
