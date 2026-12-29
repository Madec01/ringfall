import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 320, height: 568 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  const url = process.env.URL || 'http://localhost:3000/v4/'
  const old = new URL('../v4classic/', url).href
  const read = () =>
    p.evaluate(() => localStorage.getItem('ringfall4.prototype.1'))
  const snap = async (n) => {
    if (process.env.SHOTS) {
      await p.waitForTimeout(1000)
      await p.screenshot({ path: process.env.SHOTS + '/' + n + '.png' })
    }
  }
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(old)
  await p.waitForFunction(() => navigator.serviceWorker.controller)
  await p.tap('#start')
  await p.tap('#right')
  const original = await read()
  assert.equal(JSON.parse(original).run.offset, 1)
  await p.context().setOffline(true)
  await p.goto(url)
  await p.waitForSelector('#start')
  assert.equal(await p.isVisible('#resume'), false)
  await p.tap('#earlier')
  await snap('menuJanus')
  await p.tap('#start')
  await snap('janus320')
  await p.tap('#forecast')
  await snap('avenir320')
  await p.tap('#go')
  await p.tap('#go')
  await p.waitForSelector('#fight:not(.busy)')
  await p.tap('#go')
  await p.waitForSelector('#fight:not(.busy)')
  await snap('gravure320')
  await p.tap('#back')
  await p.tap('#earlier')
  await p.tap('#start')
  await p.tap('#confirm')
  await snap('fort320')
  await p.tap('#forecast')
  await snap('future320')
  await p.goto(old)
  await p.tap('#resume')
  assert.equal(await read(), original)
  assert.deepEqual(errors, [])
  console.log(
    'Reprise du prototype 2 intacte après Janus et la Garde hors ligne',
  )
} finally {
  await browser.close()
}
