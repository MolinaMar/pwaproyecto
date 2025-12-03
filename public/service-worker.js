const STATIC_CACHE = 'catalogo-static-v1';
const PAGE_CACHE = 'catalogo-pages-v1';
const IMAGE_CACHE = 'catalogo-images-v1';
const ASSETS = ['/', '/index.html', '/manifest.json', '/favicon.ico', '/logo192.png', '/logo512.png'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(STATIC_CACHE).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((k) => {
          if (![STATIC_CACHE, PAGE_CACHE, IMAGE_CACHE].includes(k)) return caches.delete(k);
        })
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const clone = res.clone();
          caches.open(PAGE_CACHE).then((c) => c.put('/index.html', clone));
          return res;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  if (request.destination === 'image' && url.pathname.startsWith('/img/')) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then((cache) =>
        cache.match(request).then((cached) =>
          cached ||
          fetch(request).then((res) => {
            cache.put(request, res.clone());
            return res;
          })
        )
      )
    );
    return;
  }

  if (['script', 'style', 'font'].includes(request.destination)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          const fetchPromise = fetch(request)
            .then((res) => {
              cache.put(request, res.clone());
              return res;
            })
            .catch(() => cached);
          return cached || fetchPromise;
        })
      )
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((res) => {
          caches.open(PAGE_CACHE).then((cache) => cache.put(request, res.clone()));
          return res;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'notify') {
    const opts = { body: data.body || '', icon: '/logo192.png' };
    if (data.image) opts.image = data.image;
    self.registration.showNotification(data.title || 'Notificación', opts);
  }
});

self.addEventListener('push', (event) => {
  const payload = (() => {
    try { return event.data && event.data.json(); } catch { return { title: 'Actualización', body: 'Nueva actividad en el catálogo' }; }
  })();
  event.waitUntil(self.registration.showNotification(payload.title || 'Notificación', { body: payload.body || '', icon: '/logo192.png' }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsArr) => {
      const client = clientsArr.find((c) => c.url.includes('/') && 'focus' in c);
      if (client) return client.focus();
      return self.clients.openWindow('/');
    })
  );
});
