import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { maneuver, resolve, cards } from './engine.js'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const width = 393
  const p = await browser.newPage({
    viewport: { width, height: 852 },
    hasTouch: true,
    isMobile: true,
  })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage['ringfall4.spatial.1']).run.base)
  await p.clock.install()
  await p.goto(process.env.URL || 'http://localhost:3575/')
  await p.tap('#combat86')
  await p.tap('#start', { timeout: 90000 })
  await p.waitForTimeout(1400)
  const s = await read()
  let event,
    d = 0,
    next
  for (const move of [0, 1, -1, 2, -2]) {
    let t = s
    for (let j = 0; j < Math.abs(move); j++)
      t = maneuver(t, { type: 'turn', n: Math.sign(move) })
    if (!t) continue
    const result = resolve(t, 1)
    const e = result.events[0]
    if (!e.actor && cards[e.card]?.kind === 'attack') {
      d = move
      event = e
      next = result.next
      break
    }
  }
  assert.ok(event)
  await p.clock.pauseAt(new Date(await p.evaluate(() => Date.now() + 5000)))
  for (let j = 0; j < Math.abs(d); j++)
    await p.locator(d > 0 ? '#right' : '#left').evaluate((b) => b.click())
  await p.clock.fastForward(800)
  await p.locator('#go').evaluate((b) => b.click())
  console.log(event.label)
  for (const [name, dt] of [
    ['elan', 205],
    ['contact', 145],
    ['retour', 347],
  ]) {
    await p.clock.fastForward(dt)
    await p.screenshot({
      path: (process.env.SHOTS || '../shots85') + '/' + name + '.png',
    })
  }
  await p.clock.resume()
  await p.waitForSelector('#fight:not(.busy)', { timeout: 100000 })
  assert.deepEqual(await read(), JSON.parse(JSON.stringify(next)))
  assert.deepEqual(errors, [])
  console.log('OK')
} finally {
  await browser.close()
}
