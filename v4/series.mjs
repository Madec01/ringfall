import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { resolve, rotate, maneuver } from './engine.js'
const url = process.env.URL || 'http://localhost:3000/'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 393, height: 852 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(60000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  const wait = (t) => p.waitForTimeout(t)
  const snap = async (name) => {
    if (process.env.SHOTS) {
      await wait(2600)
      await p.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
    }
  }
  const data = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem('ringfall4.spatial.1')))
  const read = async () => (await data()).run
  await p.goto(url)
  await p.waitForSelector('#combat86')
  const click = (q) => p.evaluate((q) => document.querySelector(q).click(), q)
  for (const [enc, model] of [
    [3, 0],
    [1, 13],
    [2, 3],
    [2, 5],
    [1, 1],
    [0, 2],
  ]) {
    await click('#combat86')
    while ((await data())?.encounter !== enc) await click('#later')
    await click('#return86')
    await click('#edit')
    await click('#bModels')
    await click('[data-model="' + model + '"]')
    await click('#bSave')
    if (await p.isVisible('#combat86')) await click('#combat86')
    await click('#start')
    let r = await read()
    console.log(enc, model)
    if (enc === 2 && model === 3) await snap('elite')
    if (enc === 3) await snap('janus')
    while (!r.base.result) {
      const choices = []
      const s = r.base
      for (const [i, u] of s.units.entries())
        if (i && u.hp)
          for (const direction of [0, -1, 1]) {
            let q = s,
              walk = []
            for (let j = direction ? 1 : 0; j <= (direction ? 2 : 0); j++) {
              if (j) {
                const slot = (q.units[0].slot + direction + 8) % 8
                q = maneuver(q, { type: 'move', n: slot })
                if (!q) break
                walk.push(slot)
              }
              for (let d = -q.points; d <= q.points; d++) {
                const { next } = resolve(rotate(q, d), i)
                const score =
                  next.units[0].hp -
                  next.units
                    .slice(1)
                    .reduce(
                      (a, b) => a + b.hp + (b.hp ? 4 : 0) + 0.3 * b.shield,
                      0,
                    ) +
                  (next.result === 'Victoire'
                    ? 100
                    : next.result === 'Défaite'
                      ? -100
                      : 0) -
                  Math.abs(d) * 0.01
                choices.push({ i, d, next, score, walk: walk.slice() })
              }
            }
          }
      const { i, d, next, walk } = choices.sort((a, b) => b.score - a.score)[0]
      await p.evaluate(
        ({ i, d, change, walk }) => {
          const c = (q) => document.querySelector(q).click()
          if (change) c('[data-unit="' + i + '"]')
          for (const slot of walk) c('[data-seat="' + slot + '"]')
          for (let j = 0; j < Math.abs(d); j++) c(d > 0 ? '#right' : '#left')
          c('#go')
          c('#go')
        },
        { i, d, walk, change: r.target !== i },
      )
      await p.waitForSelector('#fight:not(.busy)')
      r = await read()
      assert.deepEqual(r.base, next)
      if (enc === 3 && next.rune != null) await snap('rune')
    }
    console.log(r.base.result, r.base.turn, r.base.units[0].hp)
    await click('#another')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
