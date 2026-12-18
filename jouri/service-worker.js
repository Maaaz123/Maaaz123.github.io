// Opens the app without a network: newest copy when online, last saved copy when not.
const CACHE = 'jouri';
const FILES = ['./', 'manifest.webmanifest', 'icon.svg', 'icon-192.png'];
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

const keep = async (request, response) => {
  if (response.ok || response.type === 'opaque') await (await caches.open(CACHE)).put(request, response.clone());
  return response;
};

self.addEventListener('fetch', e => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== 'GET') return;
  if (FONTS.includes(url.origin)) e.respondWith(caches.match(request).then(hit => hit || fetch(request).then(r => keep(request, r))));
  else if (url.href.startsWith(self.registration.scope)) e.respondWith(fetch(request).then(r => keep(request, r)).catch(() => caches.match(request, { ignoreSearch: true })));
});
