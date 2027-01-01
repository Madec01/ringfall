import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { newWorld } from './ashes.js'
import { beginSaga } from './saga10.js'
import { birth } from './khaatys.js'
import { starter } from './hand.js'
import { survey } from './journey98.js'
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
    isMobile: true,
    hasTouch: true,
    reducedMotion: process.env.REDUCED ? 'reduce' : 'no-preference',
  })
  p.setDefaultTimeout(95000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.stack)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  const tap = async (sel) => {
    console.log(sel)
    await p.waitForSelector(sel)
    await p.tap(sel, { force: true })
  }
  const key = 'ringfall4.spatial.1'
  const read = () =>
    p.evaluate((key) => JSON.parse(localStorage[key]).ashes, key)
  const snap = async (n) => {
    await p.waitForTimeout(550)
    await p.screenshot({
      path: (process.env.SHOTS || '../../travel104') + '/' + n + width + '.png',
    })
  }
  await p.goto(process.env.URL || 'http://127.0.0.1:3984/')
  await p.waitForSelector('#adventure')
  const w = beginSaga(newWorld(3))
  w.k97 = birth(2, 1, [3, 7], starter())
  w.tale = { end: 'watch' }
  w.saga.wins = { raven: true, tomb: true }
  w.enemies = []
  w.flags.east = true
  survey(w)
  await p.evaluate(
    ([key, w, low]) => {
      const d = JSON.parse(localStorage[key])
      d.ashes = w
      d.opts.low = low
      localStorage[key] = JSON.stringify(d)
    },
    [key, w, !process.env.FULL],
  )
  async function resume() {
    await p.reload()
    await p.tap('#prologue.ready')
    await tap('#adventure')
    await p.waitForSelector('#march')
  }
  await resume()
  if (process.env.COACH) {
    await tap('#march')
    await tap('[data-visit=coach]')
    await resume()
    const east = await read()
    assert.equal(east.checkpoint, 'east')
    assert.equal(east.gold, w.gold - 4)
    assert.equal(east.spent, w.spent + 2)
    assert.deepEqual(errors, [])
    console.log('Diligence vérifiée')
  } else {
    await tap('#quests72')
    await tap('[data-goal="171"]')
    await snap('route')
    if (!process.env.REDUCED) {
      if (process.env.STOP) {
        await tap('#march')
        const rect = await p.locator('#stop12').boundingBox()
        console.log('Arrêt', rect)
        assert.ok(rect)
        await p.touchscreen.tap(
          rect.x + rect.width / 2,
          rect.y + rect.height / 2,
        )
        await p.waitForSelector('#overland:not(.marching) #march')
        const state = await read()
        assert.ok(state.steps >= 1 && state.steps < 4)
        assert.equal(state.continueTo, 171)
        console.log('Interruption', state.steps)
        await resume()
        assert.equal((await read()).steps, state.steps)
      }
      await tap('#speed12')
      if (!process.env.STOP) await tap('#speed12')
    }
    await tap('#march')
    await p.waitForSelector('[data-answer="0"]')
    const first = await read()
    console.log('Choix', first.road12?.pending, first.steps)
    assert.equal(first.steps, 4)
    await snap('chemin')
    await resume()
    await p.waitForSelector('[data-answer="0"]')
    assert.deepEqual((await read()).road12, first.road12)
    await tap('[data-answer="0"]')
    assert.equal((await read()).road12.done.length, 1)
    await snap('reprise')
    await tap('#march')
    await p.waitForSelector('[data-visit=tour11]')
    const end = await read()
    assert.equal(end.pos, 171)
    assert.equal(end.steps, 8)
    assert.equal(end.road12.done.length, 1)
    console.log('Temple atteint', end.spent)
    assert.deepEqual(errors, [])
  }
} finally {
  await browser.close()
}
