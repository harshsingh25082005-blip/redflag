// RedFlag service worker: offline support + private share-target handling.
const VERSION = 'redflag-v1.0.0';
const ASSETS = [
  './', './index.html', './css/styles.css', './manifest.webmanifest',
  './js/app.js', './js/ui/dom.js', './js/ui/check.js', './js/ui/link.js', './js/ui/linkview.js', './js/ui/qr.js', './js/ui/guide.js', './js/ui/quiz.js', './js/ui/help.js',
  './js/engine/analyzer.js', './js/engine/url.js', './js/engine/brands.js', './js/engine/qr.js',
  './js/data/scams.js', './js/data/quiz.js', './js/data/help.js',
  './vendor/jsQR.js', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    // Shared text arrives as ?text=… — answer from cache so it never reaches any server log.
    if (url.search) {
      event.respondWith(caches.match('./index.html').then((r) => r || fetch(new URL('./index.html', self.location.href))));
      return;
    }
    event.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put('./index.html', copy));
        return res;
      }).catch(() => caches.match('./index.html')),
    );
    return;
  }

  // Stale-while-revalidate for static assets
  event.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => cached);
      return cached || network;
    }),
  );
});
