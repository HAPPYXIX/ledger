// 隨口記帳本：安裝用的背景服務程式。只快取這個小外殼，帳目資料仍在 Claude 頁面裡。
const CACHE = 'ledger-shell-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './upload-94be073e287b0eff.png', './upload-d8499991149d9e56.png', './upload-f70ac8fcfaf4cbdc.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // 先用網路，連不上時用快取，讓外殼在離線時也打得開
  e.respondWith(
    fetch(req)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
