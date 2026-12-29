const cacheName = 'ringfall-VERSION'
const files = FILES
const scope = self.registration.scope
self.addEventListener('install', (event) => {
  // A failed or partial deployment must leave the previous version operational.
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName)
      await cache.addAll(
        Object.entries(files).map(
          ([file, integrity]) =>
            new Request(new URL(file, scope), { cache: 'reload', integrity }),
        ),
      )
      await self.skipWaiting()
    })(),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim()
      for (const key of await caches.keys()) {
        if (key.startsWith('ringfall-') && key !== cacheName)
          await caches.delete(key)
      }
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return
  const relative =
    new URL(request.url).pathname.slice(new URL(scope).pathname.length) ||
    'index.html'
  const path = ['v4/', 'v4classic/'].includes(relative)
    ? relative + 'index.html'
    : relative
  if (!Object.hasOwn(files, path)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      return (await cache.match(new URL(path, scope))) || fetch(request)
    })(),
  )
})
