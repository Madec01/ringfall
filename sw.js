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
      // Only the multi-version cache has a playable v4classic script.
      const legacy = await caches.match(new URL('v4classic/game.js', scope))
      await self.clients.claim()
      for (const key of await caches.keys()) {
        if (key.startsWith('ringfall-') && key !== cacheName)
          await caches.delete(key)
      }
      if (legacy) {
        const windows = await self.clients.matchAll({ type: 'window' })
        void Promise.allSettled(
          windows
            .filter((w) => w.url.startsWith(scope))
            .map((w) => w.navigate(scope)),
        )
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
  if (
    request.mode === 'navigate' &&
    /^(v4|v4classic)(\/index\.html|\/)?$/.test(relative)
  ) {
    event.respondWith(Response.redirect(scope, 302))
    return
  }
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
