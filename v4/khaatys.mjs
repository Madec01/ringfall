import { chromium } from 'playwright'
import { resolve, maneuver } from './engine.js'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const width = +(process.env.WIDTH || 393)
  const p = await browser.newPage({
    viewport: {
      width,
      height: width === 320 ? 568 : width === 393 ? 852 : 915,
    },
    hasTouch: true,
    isMobile: true,
    reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce',
  })
  p.setDefaultTimeout(140000)
  const errors = []
  p.on('console', (m) => {
    if (m.type() === 'error' && m.text().includes('Shader Error'))
      errors.push(m.text())
  })
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.stack)
  })
  const tap = async (s) => {
    console.log(s)
    await p.tap(s)
  }
  const snap = async (n) => {
    await p.waitForTimeout(500)
    await p.screenshot({
      path: (process.env.SHOTS || '../../pics97') + '/' + n + width + '.png',
    })
  }
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage['ringfall4.spatial.1']))
  await p.goto(process.env.URL || 'http://127.0.0.1:3970/')
  await tap('#adventure')
  await snap('maison')
  await tap('#next97')
  await p.waitForSelector('#next97:enabled')
  await snap('coffre')
  await tap('#next97')
  await snap('ecoles')
  await tap('[data-school="2"]')
  await tap('#next97')
  await tap('[data-school="1"]')
  await tap('#next97')
  await snap('pages')
  await tap('[data-page="6"]')
  await tap('#next97')
  await snap('depart')
  await tap('#next97')
  await p.waitForSelector('#march')
  await snap('monde')
  const w = (await read()).ashes
  assert.deepEqual(w.k97.schools, [2, 1])
  assert.deepEqual(w.k97.deck, [0, 5, 8, 7, 6])
  if (process.env.FULL) {
    await tap('#astro97')
    await snap('astro')
    if (process.env.RUNES) {
      await tap('[data-op=tab][data-value="3"]')
      await snap('marchand')
      await tap('[data-gem=take][data-i="0"]')
      await tap('[data-gem=take][data-i="0"]')
      await tap('[data-gem=wear]')
      await snap('braise')
      assert.equal((await read()).ashes.k97.gems[0].on, true)
    }
    await tap('#close')
    for (const sel of [
      '#march',
      '[data-visit="story-start"]',
      '#march',
      '[data-visit="open"]',
      '#continue87',
      '[data-visit="story-scout"]',
      '#march',
      '[data-visit="fight"]',
    ])
      await tap(sel)
    await p.waitForSelector('#fight:not(.opening94) #go')
    await snap('combat')
    await tap('[data-spell]')
    await snap('sort')
    await tap('#pin97')
    await tap('#undo')
    await tap('[data-spell]')
    await tap('#cast')
    await tap('#go')
    await p.waitForSelector('#fight:not(.busy)')
    await snap('tour')
    for (let j = 0; j < 12; j++) {
      const state = (await read()).ashes.run.base
      console.log(
        state.turn,
        state.result,
        state.units.map((u) => u.hp),
      )
      if (state.result) {
        assert.equal(state.result, 'Victoire')
        await snap('victoire')
        break
      }
      let high = -Infinity,
        best
      for (const n of [0, 1, -1, 2, -2]) {
        let s = state
        for (let i = 0; i < Math.abs(n); i++)
          s = maneuver(s, { type: 'turn', n: Math.sign(n) })
        for (const spell of [null, ...s.book.hand]) {
          const { next } = resolve({ ...s, spell }, 1)
          const score =
            next.units[0].hp -
            next.units[1].hp * 3 +
            (next.result === 'Victoire' ? 500 : 0)
          if (score > high) {
            high = score
            best = { n, spell }
          }
        }
      }
      for (let i = 0; i < Math.abs(best.n); i++)
        await tap(best.n > 0 ? '#right' : '#left')
      if (best.spell != null) {
        await tap('[data-spell="' + best.spell + '"]')
        await tap('#cast')
      }
      await tap('#go')
      await p.waitForSelector('#fight:not(.busy)')
    }
    const end = await read()
    assert.equal(end.ashes.run.base.result, 'Victoire')
    await p.reload()
    await p.waitForSelector('#adventure')
    assert.deepEqual((await read()).ashes.k97, end.ashes.k97)
    console.log('Reprise OK')
    if (process.env.RUNES) {
      await tap('#adventure')
      await tap('#toMap')
      await tap('#guide72')
      await tap('#again72')
      await tap('#yes72')
      await tap('#lives99')
      await snap('registre')
      const d = await read()
      assert.equal(d.ashes, null)
      assert.equal(Object.keys(d.profile.lives99).length, 1)
      console.log('Retraite OK')
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
