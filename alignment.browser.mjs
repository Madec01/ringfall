import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { move } from './rules.js'
const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 320, height: 568 },
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const snap = async (n) =>
    process.env.SHOTS
      ? p.screenshot({ path: process.env.SHOTS + '/' + n + '.png' })
      : null
  const click = (q) => p.evaluate((q) => document.querySelector(q).click(), q)
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem('ringfall1.state')).s)
  await p.goto(process.env.URL || 'http://localhost:3000/')
  await click('#dock0')
  await click('#libraryCombo')
  await snap('simulator')
  assert.match(await p.innerText('#combos'), /Raz-de-marée/)
  assert.match(await p.innerText('#combos'), /16 dégâts/)
  await click('[data-page="1"]')
  await snap('library')
  await click('[data-try="1"]')
  await click('[data-target="2"]')
  assert.match(await p.innerText('#combos'), /23 dégâts/)
  await click('#close')
  await click('#back')
  await click('#free')
  await click('#begin')
  await click('#skip')
  const s = await read()
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [360, 720],
    [360, 800],
    [393, 852],
    [412, 915],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width, height })
    await snap('duel' + width + 'x' + height)
    if ([320, 360, 393, 412].includes(width)) {
      await click('.card')
      const box = await p.locator('#use').boundingBox()
      assert.ok(box.y >= 0 && box.y + box.height <= height)
      await snap('card' + width)
      if (width === 320) {
        await click('.enlarge')
        const sticky = await p.locator('#use').boundingBox()
        assert.ok(sticky.y + sticky.height <= height)
        await click('#onBoard')
        await click('[data-aim="2"]')
        await snap('aim320')
        await click('#cancelPlan')
        assert.deepEqual(await read(), s)
      } else await click('#close')
    }
    const crashes = await p.evaluate(() => {
      const q = [
        '#forecast',
        '#u1',
        '#u2',
        '#controls',
        '#u0',
        '#alignment',
        '#hand',
        '#go',
        '#ap',
      ]
      const list = q.map((k) =>
        document.querySelector(k).getBoundingClientRect(),
      )
      const overlap = []
      list.forEach((v, i) => {
        if (
          v.left < -1 ||
          v.right > innerWidth + 1 ||
          v.bottom > innerHeight + 1 ||
          v.top < -1
        )
          overlap.push(q[i])
        for (let j = 0; j < i; j++) {
          const u = list[j]
          if (
            Math.min(u.right, v.right) - Math.max(u.left, v.left) > 1 &&
            Math.min(u.bottom, v.bottom) - Math.max(u.top, v.top) > 1
          )
            overlap.push(q[i] + ' x ' + q[j])
        }
      })
      return overlap
    })
    console.log(width, height, crashes)
    assert.deepEqual(crashes, [])
  }
  await p.setViewportSize({ width: 360, height: 800 })
  await p.tap('#alignment button')
  await snap('compare')
  assert.deepEqual(await read(), s)
  await click('#combosNow')
  assert.ok(await p.isVisible('#combos'))
  await click('#close')
  await p.tap('#alignment button')
  await p.tap('[data-rotate="0"]')
  assert.deepEqual(await read(), move(s, 0, -1))
  await click('#undo')
  assert.deepEqual(await read(), s)
  await click('#u1')
  await click('#seeFigure')
  await p.waitForTimeout(500)
  await snap('skull')
  await click('#poseBack')
  await click('#close')
  await click('#u0')
  await click('#seeFigure')
  await p.waitForTimeout(500)
  await snap('knight')
  await click('#poseZoom')
  await p.waitForTimeout(300)
  await snap('face')
  await click('#close')
  await click('#settings')
  await click('#assist')
  await click('#close')
  assert.equal(
    await p.evaluate(
      () => JSON.parse(localStorage.getItem('ringfall1.options')).assist,
    ),
    false,
  )
  assert.deepEqual(errors, [])
  console.log('Codex, essai, comparaison, annulation et examen 3D OK')
} finally {
  await b.close()
}
