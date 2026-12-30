import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { pick } from './trials.mjs'
const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({
    isMobile: true,
    reducedMotion: process.env.REDUCED ? 'reduce' : 'no-preference',
    hasTouch: true,
    viewport: { width: 393, height: 852 },
  })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  p.setDefaultTimeout(75000)
  const tap = (q) => p.tap(q)
  const read = () =>
    p.evaluate(
      () => JSON.parse(localStorage.getItem('ringfall4.spatial.1')).run,
    )
  const shot = async (n) => {
    if (process.env.SHOTS)
      await p.screenshot({ path: process.env.SHOTS + '/' + n + '.png' })
  }
  await p.goto(process.env.URL || 'http://localhost:3000/')
  await p.waitForFunction(() => navigator.serviceWorker.controller)
  for (const n of [8, 7, 6, 5, 4]) {
    if (await p.isVisible('#combat86')) await tap('#combat86')
    await tap('#earlier')
    await tap('#start')
    if (await p.locator('#confirm:visible').count()) await tap('#confirm')
    await p.waitForSelector('#fight:not([hidden])')
    let s = (await read()).base
    assert.equal(s.duel, n)
    console.log(
      n,
      s.units.map((u) => u.name),
    )
    await p.waitForTimeout(1400)
    for (const [width, height] of [
      [320, 568],
      [412, 915],
      [393, 852],
    ]) {
      await p.setViewportSize({ width, height })
      await p.waitForTimeout(340)
      await shot(n + '-' + width)
      assert.ok(
        await p.evaluate(
          () =>
            document.querySelector('#go').getBoundingClientRect().bottom <=
            innerHeight + 1,
        ),
      )
    }
    if (n === 6) {
      await tap('#help')
      await shot('guide')
      await tap('#close')
      await tap('#right')
      const before = await read()
      await p.context().setOffline(true)
      await p.reload()
      await tap('#resume')
      assert.deepEqual(await read(), before)
      await p.context().setOffline(false)
      await tap('#undo')
    }
    while (!s.result) {
      const { next, ops, spell, target } = pick(s)
      await p.evaluate(
        ({ ops, spell, target }) => {
          const tap = (q) => document.querySelector(q).click()
          const q = '[data-unit="' + target + '"]'
          if (document.querySelector(q).getAttribute('aria-pressed') !== 'true')
            tap(q)
          for (const op of ops)
            tap(
              op.type === 'move'
                ? '[data-seat="' + op.n + '"]'
                : op.n > 0
                  ? '#right'
                  : '#left',
            )
          if (spell != null) {
            tap('[data-spell="' + spell + '"]')
            tap('#cast')
          }
        },
        { ops, spell, target },
      )
      if (s.turn === 1) await shot('plan' + n)
      console.log('Tour', s.turn)
      if (s.turn === 1) await tap('#go')
      else await p.evaluate(() => document.querySelector('#go').click())
      if (s.turn === 1 && !process.env.REDUCED) {
        await p.waitForTimeout(315)
        await shot('impact' + n)
      } else if (!next.result)
        await p.evaluate(() => document.querySelector('#go').click())
      await p.waitForSelector('#fight:not(.busy)')
      s = (await read()).base
      assert.deepEqual(s, JSON.parse(JSON.stringify(next)))
    }
    console.log(n, s.turn, s.result)
    await tap('#another')
    if (process.env.ONE) break
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
