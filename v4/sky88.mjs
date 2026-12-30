import { chromium } from 'playwright'
import { newWorld } from './ashes.js'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 393, height: 852 },
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  p.setDefaultTimeout(75000)
  await p.goto(process.env.URL || 'http://localhost:3575/')
  await p.tap('#adventure')
  await p.waitForSelector('#march')
  for (const [hour, name] of [
    [6, 'jour'],
    [10, 'pluie'],
    [13, 'nuit'],
  ]) {
    const w = newWorld(4)
    w.spent = w.hours = hour
    w.overtime = hour > 12
    w.tale = { route: 'arms', escort: 'guard', end: 'watch' }
    w.seen = w.cells.map((c) => c.id)
    await p.evaluate((w) => {
      const key = 'ringfall4.spatial.1'
      localStorage[key] = JSON.stringify({
        ...JSON.parse(localStorage[key]),
        ashes: w,
      })
    }, w)
    await p.reload()
    await p.tap('#adventure')
    await p.waitForSelector('#march')
    await p.tap('[aria-label="Tourner"]')
    await p.tap('[aria-label="Zoom arrière"]')
    await p.waitForTimeout(1700)
    await p.screenshot({
      path: (process.env.SHOTS || '../sky88') + '/' + name + '.png',
    })
    console.log(name, await p.innerText('#region73'))
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
