/* 通信できればいつも新しい方を使い、できないときだけ控えを出す */
const C = 'fnews-v10';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'style.css', 'dict.js', 'lang.js', 'articles.js', 'contes.js', 'topics.js', 'poems.js', 'app.js', 'icon.svg?v=2', 'manifest.webmanifest', 'manifest.en.webmanifest'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('fnews-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
