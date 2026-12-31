// Guarda la app completa en el dispositivo. La versión nueva toma el control en cuanto termina de bajar.
// La página decide cuándo recargarse, para no interrumpir una lección ni una partida (ver actualiza.ts).
const CACHE = `maestro-${__VERSION__}`;
const FILES = __ARCHIVOS__;
// Problemas y estudios: pesan mucho para bajarlos todos al instalar. Se guardan al usarlos y pasan de una versión a otra.
const CONTENIDO = 'contenido-__CONTENIDO__';
const ES_CONTENIDO = /^\/(problemas|estudios)\//;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('contenido-') && key !== CONTENIDO) await caches.delete(key);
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
    const page = event.request.mode === 'navigate';
    const saved = await cache.match(page ? '/' : url.pathname);
    // Una página abierta con la versión anterior todavía puede pedir sus archivos. Se borran cuando se carga la nueva.
    if (page) event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('maestro-') && key !== CACHE).map((key) => caches.delete(key)))));
    return saved ?? await caches.match(url.pathname) ?? fetch(event.request);
  })());
});
