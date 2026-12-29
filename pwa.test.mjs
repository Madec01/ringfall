import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
const hash = (s) => createHash('sha256').update(s).digest('base64')
const index = readFileSync('dist/index.html', 'utf8')
let rev = 'a'
const server = createServer((req, res) => {
  const path = req.url.slice('/ringfall/'.length) || 'index.html'
  if (
    !req.url.startsWith('/ringfall/') ||
    path.includes('..') ||
    !existsSync('dist/' + path)
  ) {
    res.writeHead(404)
    res.end()
    return
  }
  const html = index.replace('<title>', '<title>' + rev + '-')
  const type = {
    html: 'text/html',
    js: 'application/javascript',
    css: 'text/css',
    webmanifest: 'application/manifest+json',
    png: 'image/png',
    webp: 'image/webp',
    mp3: 'audio/mpeg',
    woff2: 'font/woff2',
  }
  res.writeHead(200, {
    'Content-Type': type[path.split('.').pop()] || 'text/plain',
    'Cache-Control': 'no-cache',
  })
  if (path === 'sw.js')
    return res.end(
      readFileSync('dist/sw.js', 'utf8')
        .replace(/ringfall-[0-9a-f]{16}/, 'ringfall-test-' + rev)
        .replace(hash(index), hash(html)),
    )
  res.end(
    path === 'index.html'
      ? rev === 'broken'
        ? index
        : html
      : readFileSync('dist/' + path),
  )
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const browser = await chromium.launchPersistentContext('', {
  executablePath:
    process.env.CHROME ||
    (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  args: ['--enable-unsafe-swiftshader'],

  viewport: { width: 360, height: 800 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: 'reduce',
})
try {
  const page = browser.pages()[0]
  page.setDefaultTimeout(30000)
  const click = (id) => page.click('#' + id)
  const state = () =>
    page.evaluate(() => localStorage.getItem('ringfall1.state'))
  const version = async () =>
    page.waitForFunction((r) => document.title.startsWith(r + '-'), rev)
  await page.goto('http://127.0.0.1:' + server.address().port + '/ringfall/')
  await page.waitForFunction(
    () => navigator.serviceWorker.controller?.state === 'activated',
  )
  const cdp = await page.context().newCDPSession(page)
  assert.deepEqual(
    (await cdp.send('Page.getInstallabilityErrors')).installabilityErrors,
    [],
  )
  await page.evaluate(() => {
    let event = new Event('beforeinstallprompt', { cancelable: true })
    event.prompt = () => (window.promptSeen = true)
    event.userChoice = Promise.resolve({ outcome: 'accepted' })
    dispatchEvent(event)
  })
  await click('installHome')
  assert(await page.evaluate(() => window.promptSeen))
  await page.evaluate(() => dispatchEvent(new Event('appinstalled')))
  assert(await page.isHidden('#installHome'))
  rev = 'b'
  await page.evaluate(() => dispatchEvent(new Event('online')))
  await version()
  console.log('automatic OK')
  await click('free')
  await click('begin')
  await click('skip')
  await click('prev')
  const saved = await state()
  assert(JSON.parse(saved).history.length)
  await click('settings')
  rev = 'broken'
  await click('updateGame')
  await page.waitForFunction(() =>
    document.querySelector('#updateState').textContent.includes('interrompu'),
  )
  assert.match(await page.title(), /^b-/)
  assert(await page.evaluate(() => caches.has('ringfall-test-b')))
  console.log('incomplete update rejected')
  rev = 'c'
  await click('updateGame')
  await page.waitForFunction(() =>
    document.querySelector('#updateGame').textContent.includes('maintenant'),
  )
  assert.match(await page.title(), /^b-/)
  await click('updateGame')
  await version()
  await page.waitForSelector('#resume:visible')
  assert(await page.isHidden('main'))
  await click('resume')
  await page.waitForSelector('#settings:visible')
  assert.equal(await state(), saved)
  console.log('manual + combat OK')
  server.close()
  server.closeAllConnections()
  await page.context().setOffline(true)
  await page.reload()
  await version()
  await click('resume')
  await click('settings')
  await click('updateGame')
  await page.waitForFunction(() =>
    /Hors connexion|Vérification impossible/.test(
      document.querySelector('#updateState').textContent,
    ),
  )
  assert.equal(await state(), saved)
  console.log('offline OK')
} finally {
  await browser.close()
  if (server.listening) server.close()
}
