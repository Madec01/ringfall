import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const width = +(process.env.WIDTH || 393)
  const p = await browser.newPage({
    viewport: {
      width,
      height: width === 320 ? 568 : width === 393 ? 852 : 915,
    },
    hasTouch: true,
    isMobile: true,
    reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce',
  })
  p.setDefaultTimeout(75000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (e) => {
    if (e.type() === 'error') console.log(e.text().slice(0, 200))
  })
  const tap = (s) => p.tap(s)
  const choose = (s) => tap('[data-visit="' + s + '"]')
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage['ringfall4.spatial.1']).ashes)
  const snap = async (s) => {
    await p.waitForTimeout(500)
    await p.screenshot({
      path: (process.env.SHOTS || '../preview88') + '/' + s + width + '.png',
    })
    console.log(s)
  }
  await p.goto(process.env.URL || 'http://localhost:3575/')
  await tap('#adventure')
  await p.waitForSelector('#march')
  await snap('carte')
  await tap('#march')
  await snap('maelle')
  await choose('story-start')
  await tap('#march')
  await choose('open')
  await snap('butin')
  await tap('#continue87')
  await snap('ysee')
  await choose('story-scout')
  assert.ok((await read()).secret)
  await tap('#quests72')
  await snap('journal')
  await tap('#close')
  if (process.env.OFFLINE) {
    await p.waitForFunction(() => navigator.serviceWorker.controller)
    await p.context().setOffline(true)
  }
  const before = await read()
  await p.reload()
  await tap('#adventure')
  await p.waitForSelector('#march')
  assert.deepEqual(await read(), before)
  await tap('#bag72')
  await snap('sac')
  assert.deepEqual(errors, [])
  console.log('OK')
} finally {
  await browser.close()
}
