import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 360, height: 800 },
    reducedMotion: 'reduce',
  })
  p.on('pageerror', (e) => console.log(e.message.slice(0, 200)))
  const snap = (n) =>
      process.env.SHOTS
        ? p.screenshot({ path: process.env.SHOTS + '/' + n + '.png' })
        : Promise.resolve(),
    state = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem('ringfall1.state')).s)
  await p.goto(process.env.URL || 'http://localhost:3000/')
  await p.tap('#dock3')
  await p.tap('#teach')
  await p.tap('#begin')
  await snap('tutorial')
  const step = () => p.getAttribute('main', 'data-lesson')
  assert.equal(await step(), '0')
  await p.tap('#prev')
  assert.equal(await step(), '1')
  await p.tap('#u2')
  assert.equal(await step(), '2')
  await p.tap('#undo')
  await snap('hand')
  const c = await p.context().newCDPSession(p)
  const touch = (type, x, y) =>
    c.send('Input.dispatchTouchEvent', {
      type: 'touch' + type,
      touchPoints: type === 'End' ? [] : [{ x, y }],
    })
  async function drag(i, k, name, r = 0.39) {
    const hand = await p.locator('.card').nth(i).boundingBox(),
      rect = await p.locator(k).boundingBox()
    const x = rect.x + rect.width / 2,
      y = rect.y + rect.height / 2
    await touch('Start', hand.x + 30, hand.y + 40)
    await touch('Move', k === '#board' ? x + rect.width * r : x, y)
    await p.waitForTimeout(170)
    await snap(name)
    await touch('End')
    await p.waitForTimeout(120)
    assert.equal((await state()).used, null)
    if (k !== '#ap') {
      await snap('plan-' + name)
      await p.tap('#confirmPlan')
    }
    console.log(
      name,
      (await state()).used,
      (await state()).cardTarget,
      await p.locator('dialog').isVisible(),
    )
  }
  await drag(0, '#ap', 'cancel')
  assert.equal((await state()).used, null)
  await drag(0, '#u1', 'breach')
  assert.equal((await state()).used, 0)
  assert.equal(await step(), '3')
  await p.tap('#undo')
  assert.equal((await state()).ap, 3)
  await p.tap('#skip')
  await drag(3, '#board', 'spin')
  assert.equal((await state()).used, 3)
  await p.tap('#undo')
  for (const [r, ring] of [
    [0.27, 1],
    [0.15, 2],
  ]) {
    await drag(1, '#board', 'ring' + ring, r)
    assert.equal((await state()).cardTarget, ring)
    await p.tap('#undo')
  }
  await p.setViewportSize({ width: 412, height: 915 })
  await snap('mobile')
  await p.tap('.card')
  await p.waitForSelector('#use')
  await p.tap('#use')
  await p.tap('#go')
  await p.waitForFunction(
    () => JSON.parse(localStorage.getItem('ringfall1.state')).s.turn === 2,
  )
  console.log('Tour 2 OK')
} finally {
  await b.close()
}
