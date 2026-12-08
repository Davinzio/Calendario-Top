/* Modo sin conexión: primero la red (para ver siempre lo último); si no hay red, la copia guardada */
const V = 'dvz-v1';
const BASE = ['./', 'index.html', 'habitos.js', 'vistas.js', 'hoy.js', 'buscar.js', 'datos.json', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(BASE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(V).then(c => c.match(r).then(h => h || fetch(r).then(n => { c.put(r, n.clone()); return n; }).catch(() => new Response('', { status: 504 })))));
    return;
  }
  if (u.origin !== location.origin) return;
  e.respondWith(
    fetch(r, { cache: 'no-cache' }).then(n => {
      if (n.ok) { const k = n.clone(); caches.open(V).then(c => c.put(r, k)); }
      return n;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || (r.mode === 'navigate' ? caches.match('index.html') : undefined)))
  );
});
