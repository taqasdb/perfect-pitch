// Đổi số phiên bản khi thêm, bớt hoặc đổi tên file trong ASSETS
const CACHE = 'ppt-v4.2.0rc6';
const ASSETS = [
  './', 'index.html', 'style.css', 'manifest.webmanifest',
  'js/data.js', 'js/audio.js', 'js/state.js', 'js/timer.js', 'js/home.js', 'js/question.js', 'js/quiz.js', 'js/result.js', 'js/chords.js', 'js/songs.js', 'js/hymns.js', 'js/mysongs.js', 'js/hand.js', 'js/accomp.js', 'js/myimport.js', 'js/settings.js', 'js/main.js', 'js/i18n.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/maskable-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('ppt-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Ưu tiên mạng để luôn có bản mới; mất mạng thì dùng bản đã lưu
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || ![location.origin, 'https://fonts.googleapis.com', 'https://fonts.gstatic.com'].includes(new URL(req.url).origin)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') e.waitUntil(cache.put(req, res.clone()));
      return res;
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: true })
        || (req.mode === 'navigate' && await cache.match('index.html'));
      if (hit) return hit;
      throw err;
    }
  })());
});
