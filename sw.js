/* الشبكة أولًا: أيّ تحديث يظهر فورًا، والنسخة المحفوظة تُستعمل بدون إنترنت */
const C = 'rihla-v144';
const F = ['./', 'index.html', 'data.js?v=111', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'sky.jpg', 'mawlid.mp3', 'zainab.mp3'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(F)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C && x !== A).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
const A = 'rihla-audio-1', AU = 'rajab-duas.mp3';
const getAudio = () => caches.open(A).then(c => c.match(AU).then(r => r || fetch(AU, {cache: 'no-store'}).then(res => { if (res.ok && res.status === 200) return c.put(AU, res.clone()).then(() => res); return res; })));
self.addEventListener('message', e => { if (e.data === 'audio') e.waitUntil(getAudio().catch(() => {})); });
const ranged = async (req, res) => {
  const range = req.headers.get('range'), buf = await res.arrayBuffer(), n = buf.byteLength;
  if (!range) return new Response(buf, {status: 200, headers: {'Content-Type': 'audio/mpeg', 'Content-Length': n, 'Accept-Ranges': 'bytes'}});
  const m = /bytes=(\d*)-(\d*)/.exec(range) || []; let a = m[1] ? +m[1] : 0, b = m[2] ? +m[2] : n - 1;
  if (!m[1] && m[2]) { a = n - +m[2]; b = n - 1; }
  b = Math.min(b, n - 1);
  return new Response(buf.slice(a, b + 1), {status: 206, headers: {'Content-Type': 'audio/mpeg', 'Content-Length': b - a + 1, 'Content-Range': `bytes ${a}-${b}/${n}`, 'Accept-Ranges': 'bytes'}});
};
const keep = (key, res) => { if (res && res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(key, cp)).catch(() => {}); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (new URL(req.url).pathname.endsWith('/' + AU)) {
    e.respondWith(caches.open(A).then(c => c.match(AU)).then(r => r ? ranged(req, r) : fetch(req)));
    return;
  }
  const mp = new URL(req.url).pathname.match(/\/(mawlid|zainab)\.mp3$/);
  if (mp) {
    e.respondWith(caches.open(C).then(c => c.match(mp[1] + '.mp3')).then(r => r ? ranged(req, r) : fetch(req)));
    return;
  }
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req.url, {cache: 'no-cache', credentials: 'same-origin'}).then(res => keep('index.html', res))
      .catch(() => caches.match('index.html').then(r => r || caches.match('./')).then(r => r || Response.error())));
    return;
  }
  e.respondWith(fetch(req, {cache: 'no-cache'}).then(res => keep(req, res))
    .catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || Response.error())));
});
