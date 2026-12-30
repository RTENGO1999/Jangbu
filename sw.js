/* 장부 앱의 화면 파일만 보관합니다. 장부 자료는 보관하지 않습니다. */
var C = 'jangbu-65e3489c', F = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-180.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(F.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('jangbu-') === 0 && x !== C; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    /* 새 화면이 있으면 받아 쓰고, 4초 안에 못 받으면 보관해 둔 화면을 엽니다 */
    e.respondWith(caches.open(C).then(function (c) {
      return c.match('./').then(function (old) {
        var net = fetch('./', { cache: 'no-cache' }).then(function (r) { if (r.ok) c.put('./', r.clone()); return r.ok || !old ? r : old; });
        return old ? Promise.race([net.catch(function () { return old; }), new Promise(function (ok) { setTimeout(function () { ok(old); }, 4000); })]) : net;
      });
    }));
  } else e.respondWith(caches.match(e.request).then(function (r) { return r || fetch(e.request); }));
});
