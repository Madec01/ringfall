const cacheName = 'ringfall-VERSION'
self.addEventListener('install', (e) =>
  e.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(FILES))),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith('ringfall-') && key !== cacheName)
          await caches.delete(key)
      await clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (e) => {
  if (e.request.method === 'GET')
    e.respondWith(
      caches
        .open(cacheName)
        .then(
          async (cache) =>
            (await cache.match(e.request, { ignoreSearch: true })) ||
            fetch(e.request),
        ),
    )
})
