import { chromium } from 'playwright'
import { newWorld } from './ashes.js'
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
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(75000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text().slice(0, 480))
  })
  const tap = (s) => p.tap(s)
  const snap = async (n) => {
    await p.waitForTimeout(1100)
    await p.screenshot({ path: process.env.SHOTS + '/' + n + width + '.png' })
    console.log(n, errors)
  }
  await p.goto(process.env.URL || 'http://localhost:3940/')
  await tap('#adventure')
  await p.waitForSelector('#march')
  const w = newWorld(1)
  async function load() {
    await p.evaluate((w) => {
      const key = 'ringfall4.spatial.1'
      localStorage[key] = JSON.stringify({
        ...JSON.parse(localStorage[key]),
        ashes: w,
      })
    }, w)
    await p.reload()
    await tap('#adventure')
    await p.waitForSelector('#march')
  }
  await load()
  await snap('depart')
  await tap('[aria-label="Zoom avant"]')
  await tap('[aria-label="Zoom avant"]')
  await snap('village')
  w.seen = w.cells.map((c) => c.id)
  w.pos = w.cells.find((c) => c.terrain === 'bridge').id
  w.spent = 6
  await load()
  await snap('pont')
  await tap('[aria-label="Zoom arrière"]')
  await tap('[aria-label="Zoom arrière"]')
  await snap('region')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
