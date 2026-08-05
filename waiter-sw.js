// Patel Hotel — Waiter App Service Worker v3.0
const CACHE_NAME = 'patel-waiter-v3';
const CACHE_URLS = [
  '/waiter.html',
  '/waiter-manifest.json',
  '/style.css',
  '/order-system.js',
  '/system-db.js',
  '/menu-data.js',
  '/icon-192.png',
  '/icon-512.png',
  '/screenshot-narrow.png',
  '/screenshot-wide.png'
];

// Install — cache all assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CACHE_URLS)).then(() => self.skipWaiting())
  );
});

// Activate — clean old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Fetch — network first, fallback to cache
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  if (event.request.url.includes('firebasedatabase.app')) return;
  if (event.request.url.includes('googleapis.com')) return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

// Push Notifications
self.addEventListener('push', event => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(
    self.registration.showNotification(data.title || '🔔 Patel Hotel', {
      body: data.body || 'New order update',
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      vibrate: [200, 100, 200],
      data: { url: '/waiter.html' }
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(cls => {
      if (cls.length > 0) return cls[0].focus();
      return clients.openWindow('/waiter.html');
    })
  );
});

// Background Sync capability
self.addEventListener('sync', event => {
  if (event.tag === 'sync-orders') {
    console.log('Syncing orders in background...');
    event.waitUntil(Promise.resolve());
  }
});

// Periodic Background Sync capability
self.addEventListener('periodicsync', event => {
  if (event.tag === 'update-menu') {
    console.log('Updating menu in background...');
    event.waitUntil(Promise.resolve());
  }
});
