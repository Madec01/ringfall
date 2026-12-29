import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { pick, itinerary } from './trials.mjs'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
const risk = process.env.ELITE === '1'
try {
  const p = await browser.newPage({
    viewport: { width: 393, height: 852 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  p.setDefaultTimeout(45000)
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem('ringfall4.spatial.1')))
  const snap = async (n) => {
    if (process.env.SHOTS) {
      await p.waitForTimeout(380)
      await p.screenshot({ path: process.env.SHOTS + '/' + n + '.png' })
    }
  }
  const tap = (sel) => p.tap(sel)
  await p.goto(process.env.URL || 'http://localhost:3000/')
  await p.waitForFunction(() => navigator.serviceWorker.controller)
  await snap('menu')
  await tap('#journey')
  await snap('map')
  await tap('#depart')
  const initial = await read()
  for (let n = 0; n < 5; n++) {
    let t = (await read()).trip
    if (n) {
      const [site, act] = itinerary(t, risk)
      await tap('[data-site="' + site + '"]')
      await snap('cross' + n)
      await tap('[data-kind="' + act.kind + '"]')
      if (act.kind === 'forge') {
        await tap('[data-socket="' + act.a + '"]')
        await snap('forge' + n)
        await tap('#temper')
      }
      await tap('#depart')
    }
    await p.waitForSelector('#fight:not([hidden])')
    if (n === 0) {
      await tap('#right')
      const before = await read()
      await p.context().setOffline(true)
      await p.reload()
      await tap('#journey')
      assert.deepEqual(await read(), before)
      await tap('#undo')
      await p.context().setOffline(false)
    }
    t = (await read()).trip
    if (n === 0 || n === 4) {
      for (const [width, height] of [
        [320, 568],
        [412, 915],
        [393, 852],
      ]) {
        await p.setViewportSize({ width, height })
        await snap(t.site + width)
        assert.ok(
          await p.evaluate(
            () =>
              document.querySelector('#go').getBoundingClientRect().bottom <=
              innerHeight + 1,
          ),
        )
      }
    }
    await snap(t.site)
    console.log(n, t.site, t.hp, t.marks)
    let s = t.fight.base
    while (!s.result) {
      const { target, ops, next } = pick(s)
      if (s.enraged && s.upcoming.turn === s.turn) await snap('rage')
      await p.evaluate(
        ({ target, ops }) => {
          const tap = (sel) => document.querySelector(sel).click()
          const foe = document.querySelector('[data-unit="' + target + '"]')
          if (foe.getAttribute('aria-pressed') !== 'true') foe.click()
          for (const op of ops)
            tap(
              op.type === 'move'
                ? '[data-seat="' + op.n + '"]'
                : op.n === 1
                  ? '#right'
                  : '#left',
            )
          tap('#go')
          tap('#go')
        },
        { target, ops },
      )
      await p.waitForSelector('#fight:not(.busy)')
      s = (await read()).trip.fight.base
      assert.deepEqual(s, next)
    }
    console.log(s.result, s.turn, s.units[0].hp)
    await tap('#advance')
    if (s.result !== 'Victoire') break
    if (n === 1) {
      const before = await read()
      await p.reload()
      await tap('#journey')
      assert.deepEqual(await read(), before)
    }
  }
  await snap('chest')
  const end = await read()
  assert.deepEqual(end.sets, initial.sets)
  assert.deepEqual(end.run, initial.run)
  assert.deepEqual(errors, [])
  assert.equal(end.trip.phase, 'won')
  await tap('#wear')
  await tap('#homeTrip')
  assert.equal((await read()).trip, null)
  console.log('Voyage terminé', end.travelBest)
} finally {
  await browser.close()
}
