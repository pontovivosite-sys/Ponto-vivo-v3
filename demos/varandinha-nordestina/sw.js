const CACHE_NAME = 'varandinha-nordestina-v1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/data.js',
  './js/store.js',
  './js/app.js',
  './assets/images/icon-192.png',
  './assets/images/icon-512.png',
  './assets/images/banner-mesa-real.jpg',
  './assets/images/petisco-carne-sol.jpg',
  './assets/images/petisco-camarao.jpg',
  './assets/images/cuscuz-real.jpg',
  './assets/images/tapioca-carne.jpg',
  './assets/images/tapioca-frango.jpg',
  './assets/images/tapioca-camarao.jpg',
  './assets/images/cuscuz-nata.jpg',
  './assets/images/mini-pizza.jpg',
  './assets/images/porcao-pastel.jpg',
  './assets/images/macaxeira-frita.jpg',
  './assets/images/batata-frita.jpg',
  './assets/images/petisco-calabresa.jpg',
  './assets/images/petisco-frango.jpg',
  './assets/images/arroz-leite-pacoca.jpg',
  './assets/images/picado-nordestino.jpg',
  './assets/images/sopa-nordestina.jpg',
  './assets/images/bebidas-geladas.jpg',
  './assets/images/cafe-nordestino.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
