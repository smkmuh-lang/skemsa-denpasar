// Service Worker ringan SKeMSA PWA (Network-First + Auto-Purge Cache Lama untuk Chrome & Edge)
const SKEMSA_SW_VERSION = 'skemsa-pwa-v2-20261230';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Selalu utamakan jaringan terbaru (no-store) agar update di Edge & Chrome langsung terbaca
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url || '';
  if (url.includes('supabase.co')) return;
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' }).catch(() => caches.match(event.request))
  );
});
