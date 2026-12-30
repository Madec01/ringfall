import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 393, height: 852 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(75000)
  const tap = (q) => p.tap(q)
  const snap = async (name) => {
    console.log(name)
    if (process.env.SHOTS) {
      await p.waitForTimeout(300)
      await p.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
    }
  }
  await p.goto(process.env.URL || 'http://localhost:3000/')
  await p.waitForSelector('#combat86')
  await snap('menu')
  await tap('#book')
  await snap('library')
  await tap('[data-tab="2"]')
  await snap('codex')
  await tap('[data-tab="1"]')
  await snap('hero')
  await tap('#returnBook')
  if (await p.isVisible('#combat86')) await tap('#combat86')
  await tap('#learn')
  await snap('school')
  await tap('[data-lesson="0"]')
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem('ringfall4.spatial.1')))
  for (let i = 0; i < 4; i++) {
    if (i === 2) await p.setViewportSize({ width: 320, height: 568 })
    assert.equal(await p.locator('#overlay[open]').count(), 0)
    await snap('lesson' + i)
    if (i === 2) {
      assert.match(await p.innerText('#objective'), /2 dégâts/)
      await tap('#right')
      assert.match(await p.innerText('#objective'), /10 dégâts/)
      await snap('hammer')
      await tap('#undo')
      await tap('#right')
    }

    if (i === 0) await tap('#right')
    if (i === 1) await tap('[data-seat="3"]')
    if (i === 3) {
      const start = await read()
      await tap('[data-spell="4"]')
      await snap('inspect')
      await tap('#discard')
      await tap('#undo')
      assert.deepEqual((await read()).lesson, start.lesson)
      const box = await p.locator('[data-spell="0"]').boundingBox()
      await p.mouse.move(box.x + 22, box.y + 30)
      await p.mouse.down()
      await p.mouse.move(155, 252, { steps: 5 })
      await p.mouse.up()
      await snap('braise')
      assert.match(await p.innerText('#objective'), /13/)
      await tap('#forecast')
      await snap('total')
      await tap('#close')
      await tap('#help')
      await tap('#codex')
      await snap('guide')
      await tap('#close')
    }
    await tap('#go')
    await tap('#nextLesson')
  }
  for (const [width, height] of [
    [320, 568],
    [412, 915],
    [393, 852],
  ]) {
    await p.setViewportSize({ width, height })
    await snap('boss' + width)
    assert.ok(
      await p.evaluate(
        () =>
          document.querySelector('#go').getBoundingClientRect().bottom <=
          innerHeight + 1,
      ),
    )
  }
  await tap('#back')
  await tap('#leaveSchool')
  await tap('#vault')
  await tap('#pOpen')
  await p.waitForTimeout(1350)
  await snap('pack')
  await tap('#pCollect')
  await tap('[data-ptab="Cartes"]')
  await tap('[data-side="1"]')
  await snap('spells')
  await tap('#pBack')
  if (await p.isVisible('#combat86')) await tap('#combat86')
  await tap('#journey')
  await snap('camp')
  await tap('#longVoyage')
  await snap('long')
  assert.deepEqual(errors, [])
  console.log('OK')
} finally {
  await browser.close()
}
