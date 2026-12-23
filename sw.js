// 이화의료원 항생제 사용 포켓북 (EUMC ASP) — Offline-First Service Worker
// 자료 수정 시 CACHE_NAME 버전을 올려주면 모든 기기에 자동으로 새 버전이 반영됩니다.

const CACHE_NAME = 'eumc-asp-pocketbook-v1.3.0';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/app.js',
  './js/tools.js',
  './js/duke.js',
  './js/data/diseases.js',
  './js/data/renal.js',
  './js/data/newdrugs.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('eumc-asp-pocketbook-v') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);

      // 오프라인에서도 즉각 응답 (Cache-First + 백그라운드 최신화)
      return cached || networkFetch;
    })
  );
});
