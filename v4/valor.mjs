import { chromium } from 'playwright'
import { pick } from './trials.mjs'
import { resolve } from './engine.js'
import { draft } from './tactics.js'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 393, height: 852 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: process.env.ANIMATE ? 'no-preference' : 'reduce',
  })
  p.setDefaultTimeout(45000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  const tap = (q) => p.tap(q)
  const read = () =>
    p.evaluate(
      () => JSON.parse(localStorage.getItem('ringfall4.spatial.1')).run,
    )
  const snap = async (n) => {
    console.log(n)
    if (process.env.SHOTS) {
      await p.waitForTimeout(300)
      await p.screenshot({ path: process.env.SHOTS + '/' + n + '.png' })
    }
  }
  await p.goto(process.env.URL || 'http://localhost:3000/')
  await p.waitForFunction(() => navigator.serviceWorker.controller)
  await tap('#book')
  await tap('[data-tab="1"]')
  await snap('knight')
  await tap('[data-hero="1"]')
  await p.locator('.libScroll').evaluate((el) => (el.scrollTop = 0))
  await snap('assassin')
  await tap('#returnBook')
  if (await p.isVisible('#combat86')) await tap('#combat86')
  await tap('#journey')
  await tap('#longVoyage')
  await tap('#greatMap')
  await snap('atlas')
  await tap('#close')
  await tap('#leave')
  if (await p.isVisible('#combat86')) await tap('#combat86')
  await tap('#earlier')
  await tap('#start')
  await p.waitForSelector('#ultimate')
  let s = (await read()).base
  assert.equal(s.heroClass, 1)
  let activated = false
  for (const [width, height] of [
    [320, 568],
    [412, 915],
    [393, 852],
  ]) {
    await p.setViewportSize({ width, height })
    await snap('battle' + width)
    assert.ok(
      await p.evaluate(() =>
        ['#go', '#ultimate', '#left', '#player', '#hand'].every((sel) => {
          const b = document.querySelector(sel).getBoundingClientRect()
          return b.top >= 0 && b.bottom <= innerHeight + 1 && b.width > 0
        }),
      ),
    )
  }
  while (!s.result) {
    const { ops, target, spell } = pick(s)
    if (
      (await p.getAttribute('[data-unit="' + target + '"]', 'aria-pressed')) !==
      'true'
    )
      await tap('[data-unit="' + target + '"]')
    for (const op of ops)
      await tap(
        op.type === 'move'
          ? '[data-seat="' + op.n + '"]'
          : op.n === 1
            ? '#right'
            : '#left',
      )
    if (spell != null) {
      await tap('[data-spell="' + spell + '"]')
      await tap('#cast')
    }
    if (s.valor === 4) {
      await tap('#ultimate')
      if (await p.locator('#prime').count()) {
        await snap('ultimate')
        const original = await read()
        await tap('#prime')
        await tap('#undo')
        assert.deepEqual((await read()).history, original.history)
        await tap('#ultimate')
        await tap('#prime')
        assert.equal(resolve(draft(await read()), target).events[0].ultimate, 1)
        activated = true
      } else await tap('#close')
    }
    const expected = resolve(draft(await read()), target).next
    await tap('#go')
    await p.waitForSelector('#fight:not(.busy)')
    s = (await read()).base
    assert.deepEqual(s, expected)
    console.log('Tour', s.turn, s.valor, s.result)
  }
  assert.deepEqual(errors, [])
  console.log('Ultime joué', activated)
} finally {
  await browser.close()
}
