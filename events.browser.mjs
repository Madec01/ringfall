import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { resolve } from './rules.js'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 360, height: 800 },
    reducedMotion: 'reduce',
    isMobile: true,
    hasTouch: true,
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const tap = (q) => p.tap(q),
    read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem('ringfall1.state')).s)
  const snap = async (n) => {
    if (process.env.SHOTS)
      await p.screenshot({ path: process.env.SHOTS + '/' + n + '.png' })
  }
  await p.goto(process.env.URL || 'http://localhost:3000/')
  await tap('#free')
  await tap('#begin')
  await tap('#skip')
  const e = (await read()).upcoming
  assert.equal(e.turn, 3)
  for (let t = 1; t <= 3; t++) {
    const s = await read()
    assert.deepEqual(s.upcoming, e)
    if (t === 3) {
      await tap('#prev')
      await tap('#undo')
      assert.deepEqual((await read()).upcoming, e)
      await snap('fracture')
      await tap('#forecast')
      assert.ok((await p.locator('#forecast').textContent()).includes('Tour 4'))
      assert.deepEqual(await read(), s)
      await snap('prediction')
      await tap('#rulesNow')
      assert.ok((await p.locator('dialog').textContent()).includes('Tour 4'))
      await tap('#close')
      await tap('#backNow')
      assert.deepEqual(await read(), s)
      await p.evaluate(async () => {
        await navigator.serviceWorker.ready
      })
      await p.context().setOffline(true)
      await p.reload()
      await tap('#resume')
      assert.deepEqual(await read(), s)
    }
    const n = resolve(s).next
    await p.evaluate(() => {
      const b = document.querySelector('#go')
      b.click()
      b.click()
    })
    await p.waitForFunction(
      () => document.querySelector('#go').textContent === 'Résoudre',
    )
    const actual = await read()
    assert.equal(actual.turn, t + 1)
    assert.deepEqual(actual.rings, n.rings)
    assert.deepEqual(actual.units, n.units)
    console.log(
      'T',
      t,
      actual.units.map((u) => u.hp),
      actual.upcoming.turn,
    )
  }
  const after = await read()
  await p.reload()
  await tap('#resume')
  assert.deepEqual(await read(), after)
  assert.equal(after.upcoming.turn, 6)
  await snap('after')
  assert.deepEqual(errors, [])
  console.log('Reprise et Fracture OK', e.label)
} finally {
  await browser.close()
}
