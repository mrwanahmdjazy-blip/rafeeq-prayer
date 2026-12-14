const CACHE = 'rafeeq salaa-df630d7d';
const SHELL = [
  "/rafeeq-prayer/app/",
  "/rafeeq-prayer/app/manifest.webmanifest",
  "/rafeeq-prayer/app/icons/icon-192.png",
  "/rafeeq-prayer/app/icons/icon-512.png",
  "/rafeeq-prayer/app/assets/assets/audio/adhan.d19654fc056f2e1726e94a9943b20ff3.mp3",
  "/rafeeq-prayer/app/assets/assets/audio/beep.a125871cbc1e6b083981981a56e11f38.wav",
  "/rafeeq-prayer/app/_expo/static/js/web/index-df630d7d0b6c2cd840ab29db0c37ccb2.js"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // One missing file must not cancel the whole installation.
      .then((cache) =>
        Promise.all(SHELL.map((url) => cache.add(url).catch(() => undefined))),
      )
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);
        // 206 partial responses cannot be stored in the Cache API.
        if (response && response.ok && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
        }
        return response;
      } catch (error) {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
          const shell = await caches.match('/rafeeq-prayer/app/');
          if (shell) return shell;
        }
        throw error;
      }
    })(),
  );
});
