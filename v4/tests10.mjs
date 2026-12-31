import { chromium } from 'playwright'
import { newWorld, act, equip } from './ashes.js'
import { ashRun } from './ashCombat.js'
import { resolve } from './engine.js'
import { birth } from './khaatys.js'
import { starter } from './hand.js'
import { survey, gift } from './journey98.js'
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
      height: width === 320 ? 568 : width === 412 ? 915 : 852,
    },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(75000)
  const errors = []
  p.on('console', (m) => {
    if (m.type() === 'error' && m.text().includes('Shader Error')) {
      errors.push(m.text())
      console.log(m.text())
    }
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
    await p.waitForTimeout(1600)
    await p.screenshot({
      path: (process.env.SHOTS || '../../pics10') + '/' + n + width + '.png',
    })
  }
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage['ringfall4.spatial.1']))
  await p.goto(process.env.URL || 'http://127.0.0.1:3970/')
  await p.waitForSelector('#adventure')
  const seed = async (w) => {
    await p.evaluate((ashes) => {
      const key = 'ringfall4.spatial.1',
        d = JSON.parse(localStorage[key])
      d.ashes = ashes
      d.profile.xp = 88
      localStorage[key] = JSON.stringify(d)
    }, w)
    await p.reload()
    await tap('#adventure')
  }
  const w = beginSaga(newWorld(21))
  w.k97 = birth(2, 1, [3, 7], starter())
  survey(w)
  w.seen = w.cells.map((c) => c.id)
  const loc = (key) => {
    w.pos = w.cells.find((c) => c.site?.key === key).id
  }
  w.saga.wins = { raven: true, tomb: true }
  w.tale = { end: 'watch', escort: 'guard', route: 'arms' }
  w.k97.copper = 5
  loc('nave')
  await seed(w)
  await tap('#quests72')
  await snap('carnet')
  await tap('#close')
  await tap('#march')
  await tap('[data-visit=scene10]')
  await snap('voix')
  await tap('[data-choice="1"]')
  await tap('[data-choice="1"]')
  const mid = await read()
  assert.equal(mid.ashes.saga.choices.nave, 1)
  await p.reload()
  await tap('#adventure')
  await tap('#quests72')
  assert.equal((await read()).ashes.saga.choices.nave, 1)
  await tap('#close')
  Object.assign(w.saga.wins, { mine: true, arches: true, king: true })
  w.saga.choices = { nave: 1, wind: 1, south: 1 }
  w.k97.xp = 350
  w.k97.level = 7
  w.hp = 46
  w.bag.push(28)
  equip(w, 28)
  loc('king')
  act(w, 'fight')
  const s = ashRun({ ashes: w, profile: {} }).base
  assert.equal(s.ash.name, 'Janus')
  await seed(w)
  await p.waitForSelector('#fight:not(.opening94) #go')
  await snap('janus')
  for (let j = 0; j < 12; j++) {
    const state = (await read()).ashes.run.base
    if (state.result) break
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
    console.log(
      'Tour',
      state.turn,
      (await read()).ashes.run.base.units.map((u) => u.hp),
    )
  }
  assert.ok((await read()).ashes.saga.pending)
  await snap('choix')
  await p.reload()
  await tap('#adventure')
  await tap('[data-end="2"]')
  await tap('[data-end="2"]')
  await snap('arbres')
  const end = await read()
  assert.equal(end.ashes.saga.ending, 2)
  await p.reload()
  await tap('#adventure')
  await tap('#toMap')
  assert.equal((await read()).profile.xp, end.profile.xp)
  assert.deepEqual(errors, [])
  console.log('Dénouement OK')
} finally {
  await browser.close()
}
import { beginSaga } from './saga10.js'
import { maneuver } from './engine.js'
