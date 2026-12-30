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
  p.setDefaultTimeout(20000)
  const tap = (q) => p.tap(q)
  const key = 'ringfall4.spatial.1'
  const read = () =>
    p.evaluate((key) => JSON.parse(localStorage.getItem(key)), key)
  await p.goto(process.env.URL || 'http://localhost:3000/')
  await p.waitForFunction(() => navigator.serviceWorker.controller)
  await tap('#book')
  await tap('[data-tab="1"]')
  await tap('[data-hero="2"]')
  await tap('#returnBook')
  const before = await read()
  assert.equal(before.profile.hero, 2)
  await p.evaluate(() => localStorage.setItem('test-other', 'intact'))
  await tap('.prefs')
  await tap('#wipe')
  await tap('#keep')
  assert.deepEqual(await read(), before)
  await tap('#wipe')
  if (process.env.SHOTS)
    await p.screenshot({ path: process.env.SHOTS + '/reset.png' })
  await p.context().setOffline(true)
  await Promise.all([p.waitForEvent('load'), tap('#erase')])
  await p.waitForSelector('#combat86')
  const after = await read()
  assert.equal(after.profile.hero, 0)
  assert.equal(after.profile.xp, 0)
  assert.equal(after.run, null)
  assert.equal(
    await p.evaluate(() => localStorage.getItem('test-other')),
    'intact',
  )
  console.log('Annulation, effacement ciblé et redémarrage hors ligne OK')
} finally {
  await browser.close()
}
