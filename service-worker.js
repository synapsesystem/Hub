/* ================================
   STUDENT HUB — Service Worker
   Phase 4: PWA Offline Mode
   ================================ */

const CACHE_NAME   = 'student-hub-v1';
const OFFLINE_PAGE = '/offline.html';

/* Core pages to cache immediately on install */
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/study.html',
  '/curriculum.html',
  '/opportunities.html',
  '/motivation.html',
  '/tools.html',
  '/resources.html',
  '/dashboard.html',
  '/profile.html',
  '/login.html',
  '/teacher-portal.html',
  '/contact.html',
  '/offline.html',
  '/style.css',
  '/script.js',
  '/manifest.json',
];

/* ── INSTALL: Cache core assets ── */
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS.filter(url => {
        // Only cache same-origin assets
        return !url.startsWith('http');
      })))
      .then(() => self.skipWaiting())
      .catch(err => console.warn('SW install cache error:', err))
  );
});

/* ── ACTIVATE: Clean old caches ── */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

/* ── FETCH: Cache-first for core, network-first for others ── */
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET and cross-origin requests
  if (request.method !== 'GET') return;
  if (url.origin !== location.origin && !url.href.includes('fonts.googleapis.com')) return;

  // For HTML pages: network first, fallback to cache, then offline page
  if (request.destination === 'document') {
    event.respondWith(
      fetch(request)
        .then(response => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
          return response;
        })
        .catch(() =>
          caches.match(request)
            .then(cached => cached || caches.match(OFFLINE_PAGE))
        )
    );
    return;
  }

  // For CSS/JS/fonts: cache first, then network
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
        }
        return response;
      }).catch(() => new Response('', { status: 408 }));
    })
  );
});

/* ── BACKGROUND SYNC placeholder ── */
self.addEventListener('sync', event => {
  if (event.tag === 'sync-progress') {
    // Future: sync student progress to a backend
    console.log('SW: Background sync triggered');
  }
});
