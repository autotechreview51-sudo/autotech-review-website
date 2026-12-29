/* AutoTech Garage — offline cache.
   Bump CACHE whenever you change any file, or returning players keep the old build. */
const CACHE = 'atr-preview-underground-v1';
const FILES = [
  './', './index.html', './underground.js', './underground.css', './styles.css', './sprint.js', './cover.webp', './icon-maskable-512.png', './sponsors.js', './content.js', './game.js', './audio.js', './meta.js', './rush.js', './drive.js', './thumbs.js', './look.js', './crews.js', './career.js', './boot.js','./hooks.js', './rush3d.js',
  './manifest.webmanifest', './icon-192.png', './icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => /^atr-preview-underground-v[0-9]+$/.test(k) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Network first so a new build reaches players, cache as the offline fallback. */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if(!res.ok) return res; const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.open(CACHE).then(async c => (await c.match(e.request,{ignoreSearch:true})) || (e.request.mode==='navigate'?c.match('./index.html'):Response.error())))
  );
});

