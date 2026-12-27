// Service Worker ringan SKeMSA PWA (Network-First, tidak mengganggu Supabase / update kode)
const SKEMSA_SW_VERSION = 'skemsa-pwa-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Selalu utamakan jaringan terbaru agar update program & Supabase selalu fresh
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url || '';
  if (url.includes('supabase.co')) return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
