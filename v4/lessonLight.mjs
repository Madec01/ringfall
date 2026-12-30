import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const width = Number(process.env.WIDTH || 393)
  const p = await b.newPage({
    viewport: {
      width,
      height: width === 320 ? 568 : width === 412 ? 915 : 852,
    },
    isMobile: true,
    hasTouch: true,
    reducedMotion: process.env.STILL ? 'reduce' : 'no-preference',
  })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  p.setDefaultTimeout(75000)
  const tap = (q) => {
    console.log(q)
    return p.tap(q)
  }
  const snap = async (name, kind) => {
    await p.waitForTimeout(1000)
    const running = await p
      .locator('.lessonLight')
      .evaluate((el) => el.getAnimations({ subtree: true }).length)
    if (process.env.STILL) assert.equal(running, 0)
    const cue = await p.getAttribute('#fight', 'data-light')
    console.log(name, cue)
    assert.equal(cue, kind)
    if (process.env.SHOTS)
      await p.screenshot({
        path: process.env.SHOTS + '/' + name + width + '.png',
      })
    assert.equal(await p.locator('.lessonLight').count(), 1)
  }
  await p.goto(process.env.URL || 'http://localhost:3291/')
  await p.waitForFunction(() => navigator.serviceWorker.controller)
  await tap('#firstFight')
  await snap('tourner', 'turn')
  await tap('#right')
  await snap('frappe', 'hit')
  await tap('#undo')
  await tap('#help')
  await tap('#bypass')
  assert.equal(await p.locator('.lessonLight').count(), 0)
  await tap('#help')
  await tap('#bypass')
  await tap('#right')
  async function next() {
    await tap('#go')
    await tap('#nextLesson')
  }
  await next()
  await snap('pas', 'walk')
  await tap('[data-seat="3"]')
  await next()
  await snap('marteau', 'turn')
  await tap('#right')
  await snap('faiblesse', 'hit')
  await next()
  await snap('sort', 'cast')
  await tap('[data-spell="0"]')
  await tap('#cast')
  await snap('feu', 'hit')
  await next()
  await snap('garde', 'guard')
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
