/* Service worker de Las cuarenta.
   Cambie VERSION cuando modifique archivos para que todos los dispositivos reciban la nueva versión. */
const VERSION = 'v2';
const CACHE = 'lascuarenta-' + VERSION;

const RECURSOS = [
  './',
  'index.html',
  'css/estilos.css',
  'js/reglas.js',
  'js/juego.js',
  'manifest.webmanifest',
  'fonts/atkinson-400.woff2',
  'fonts/atkinson-700.woff2',
  'fonts/alegreya-sc-700.woff2',
  'icons/logo.svg',
  'icons/favicon.svg',
  'icons/favicon.ico',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-192.png',
  'icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(RECURSOS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((c) => c.startsWith('lascuarenta-') && c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim())
  );
});

// Primero la copia guardada (funciona sin conexión); en segundo plano se actualiza desde la red.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const guardada = await cache.match(req, { ignoreSearch: true });

      const deRed = fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
        return res;
      }).catch(() => undefined);

      if (guardada) {
        event.waitUntil(deRed);
        return guardada;
      }
      const res = await deRed;
      if (res) return res;
      const portada = req.mode === 'navigate' ? await cache.match('index.html') : undefined;
      return portada || new Response('Sin conexión', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    })
  );
});
