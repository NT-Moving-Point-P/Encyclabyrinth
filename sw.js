const VERSION = "605b5efda178";
const CACHE = `encyclabyrinth-${VERSION}`;
const PRECACHE = ["./","index.html","manifest.webmanifest","favicon.svg","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/apple-touch-icon.png","assets/index-nkga4dci.js","assets/RoomScene-ki6lE7S2.js","assets/backup-CjpqArQT.js","assets/pageids-BklP63uq.js","assets/phaser-lite-BdmxBOiX.js","assets/reads-CzBJfBox.js","assets/reads-ui-3l5s_8QM.js","assets/shiritori-ui-DHvQ0rL7.js","assets/trivia-Bcf-WG6X.js","assets/index-BDXjIX7_.css"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('encyclabyrinth-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    const cached = () => caches.match('./', { ignoreVary: true }).then((r) => r || caches.match('index.html', { ignoreVary: true }));
    const scope = new URL(self.registration.scope);
    const isApp = url.pathname === scope.pathname || url.pathname === scope.pathname + 'index.html';
    e.respondWith(
      fetch(req)
        .then((res) => {
          const html = (res.headers.get('content-type') || '').includes('text/html');
          if (res.ok && html && isApp) {
            const copy = res.clone();
            e.waitUntil(caches.open(CACHE).then((c) => c.put('./', copy)));
            return res;
          }
          if (res.status >= 500) return cached().then((r) => r || res);
          return res;
        })
        .catch(() => cached()),
    );
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreVary: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy)));
          }
          return res;
        }),
    ),
  );
});
