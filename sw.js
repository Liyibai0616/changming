/* 长明自习室 · Service Worker
   目的：① 回访时更快 ② 断网也能打开（玩过的部分）。
   策略：
   - HTML / JS / CSS：网络优先，断网才用缓存。这样线上更新后，玩家拿到的永远是成套的新文件，
     不会出现“新 app.js + 旧 data.js”的混搭（这几个脚本共享全局变量，混搭会直接报错）。
   - 图片：先给缓存、同时后台更新（stale-while-revalidate）。
   - 只缓存同源 GET 请求。
   更新代码后不需要改这里；只有“新增了必须离线可用的核心文件”时，才把它加进 CORE。 */
const CACHE = 'changming-v1';
const CORE = [
  './', 's/', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/audio.js', 'js/data.js', 'js/state.js', 'js/notebook.js', 'js/day2.js',
  'js/app.js', 'js/vr.js', 'js/ending.js',
  'img/icon.svg', 'img/hall_a.webp'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (/\.(webp|png|jpe?g|svg)$/i.test(url.pathname)) {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }

  e.respondWith(
    fetch(req)
      .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(h => h || caches.match('index.html')))
  );
});
