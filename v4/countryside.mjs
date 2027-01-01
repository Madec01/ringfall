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
    reducedMotion:
      width === 320 || process.env.REDUCED ? 'reduce' : 'no-preference',
  })
  p.setDefaultTimeout(45000)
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
    await p.tap(sel)
  }
  const key = 'ringfall4.spatial.1'
  const read = () =>
    p.evaluate((key) => JSON.parse(localStorage[key]).ashes, key)
  const snap = async (n) => {
    if (n.endsWith('guide') || n.endsWith('choix'))
      await p.waitForSelector('canvas[data-closeup=yes]')
    await p.waitForTimeout(550)
    await p.screenshot({
      path: (process.env.SHOTS || '../../country11') + '/' + n + width + '.png',
    })
  }
  await p.goto(process.env.URL || 'http://127.0.0.1:3982/')
  await p.waitForSelector('#adventure')
  for (const place of (process.env.PLACES || 'home,river').split(',')) {
    const w = beginSaga(newWorld(21))
    w.k97 = birth(2, 1, [3, 7], starter())
    w.pos =
      place === 'river' ? 141 : w.cells.find((c) => c.site?.key === place).id
    const origin = w.cells[w.pos]
    w.seen = w.cells
      .filter(
        (c) =>
          Math.max(
            Math.abs(c.q - origin.q),
            Math.abs(c.r - origin.r),
            Math.abs(c.r + c.q - origin.r - origin.q),
          ) <= 4,
      )
      .map((c) => c.id)
    w.saga.wins = { raven: true, tomb: place !== 'tomb' }
    w.tale = { end: 'watch', escort: 'guard', route: 'arms' }
    survey(w)
    await p.evaluate(
      ([key, w]) => {
        const data = JSON.parse(localStorage[key])
        data.ashes = w
        localStorage[key] = JSON.stringify(data)
      },
      [key, w],
    )
    await p.reload()
    await tap('#adventure')

    await p.waitForSelector('#march')
    await tap('.lens72 button:first-child')
    await tap('.lens72 button:first-child')
    await p.waitForTimeout(1400)
    await snap('map' + place)
    if (place === 'river') continue
    await tap('#march')
    await tap('[data-visit=tour11]')
    await p.waitForSelector('.stage11 canvas[data-ready=true]')
    await snap(place)
    await tap('[data-pin="0"]')
    await snap(place + 'guide')
    await tap('#accept11')
    assert.deepEqual((await read()).saga.walks[place], [0])
    await tap('#leave11')
    await tap('#close')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
