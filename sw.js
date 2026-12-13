/* الشبكة أولًا: أيّ تحديث يظهر فورًا، والنسخة المحفوظة تُستعمل بدون إنترنت */
const C = 'rihla-v56';
const F = ['./', 'index.html', 'data.js?v=56', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'sky.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(F)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
const keep = (key, res) => { if (res && res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(key, cp)).catch(() => {}); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => keep('index.html', res))
      .catch(() => caches.match('index.html').then(r => r || caches.match('./')).then(r => r || Response.error())));
    return;
  }
  e.respondWith(fetch(req).then(res => keep(req, res))
    .catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || Response.error())));
});
