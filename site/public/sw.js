/* Service worker — الفيل
 *
 * Strategy, chosen for a content site on Cloudflare Pages:
 *   navigations  → network first, cached copy second, /offline/ last
 *   fonts/images → cache first (immutable, versioned by filename)
 *   everything else same-origin → stale-while-revalidate
 * Bump VERSION to invalidate. No third-party origins are cached.
 */
const VERSION = 'fe-v3';
const SHELL = [
  '/',
  '/offline/',
  '/manifest.webmanifest',
  '/fonts/readex-pro-arabic-400.woff2',
  '/fonts/readex-pro-arabic-700.woff2',
  '/icon-192.png',
  '/brand/chip-80.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const isStatic = (url) =>
  /\/fonts\/|\/images\/|\/brand\/|\/icon-|\.woff2$|\.webp$|\.png$|\.jpg$|\.css$|\.js$/.test(url.pathname);

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // the search index is small and must always be fresh; never let a stale copy win
  if (url.pathname === '/search-index.json') return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          if (res.ok) caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(async () => (await caches.match(req)) || (await caches.match('/offline/')) || Response.error())
    );
    return;
  }

  if (isStatic(url)) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const copy = res.clone();
            if (res.ok) caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
            return res;
          })
      )
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      const network = fetch(req)
        .then((res) => {
          const copy = res.clone();
          if (res.ok) caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => hit);
      return hit || network;
    })
  );
});
