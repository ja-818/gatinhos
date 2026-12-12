const version = 'miaulua-local'
const range = (n) => Array.from({ length: n }, (_, i) => i)
const files = [
  './',
  'index.html',
  'game.js',
  'style.css',
  'archive.js',
  'paint.js',
  'worlds.js',
  'camera.js',
  'explore.js',
  'audio.js',
  'names.js',
  'fonts/cormorant-garamond.woff2',
  'fonts/dm-sans.woff2',
  'game.webmanifest',
  'icon.png',
  'small.png',
  'apple.png',
  ...range(32).map((i) => 'cats/' + i + '.webp'),
  ...range(16).map((i) => 'fur/' + i + '.webp'),
  ...range(12).map((i) => 'art/' + (i + 1) + '.webp'),
]
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(version)
      .then((cache) => cache.addAll(files.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith('miaulua-') && k !== version) await caches.delete(k)
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return
  event.respondWith(
    caches
      .open(version)
      .then(
        async (cache) => (await cache.match(event.request, { ignoreSearch: true })) || fetch(event.request),
      ),
  )
})
