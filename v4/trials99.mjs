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
    viewport: { width, height: width === 320 ? 568 : 852 },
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
    await p.waitForTimeout(600)
    await p.screenshot({
      path: (process.env.SHOTS || '../../pics99') + '/' + n + width + '.png',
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
  const w = newWorld(101)
  w.k97 = birth(2, 1, [3, 7], starter())
  survey(w)
  w.tale = { end: 'watch', escort: 'guard', route: 'arms' }
  w.gold = 140
  for (const i of [28, 22, 23, 29]) {
    act(w, 'buy' + i)
    equip(w, i)
  }
  for (const id of [0, 1]) {
    gift(w, id, 'r' + id)
    w.k97.gems[id].on = true
  }
  await seed(w)
  await tap('#bag72')
  await tap('#rank98')
  await tap('#confirm89')
  await snap('fanal')
  assert.equal((await read()).ashes.k97.improved[28], 1)
  await tap('[data-slot=boots]')
  await snap('bottes')
  w.seen = w.cells.map((c) => c.id)
  w.pos = w.cells.find((c) => c.site?.key === 'raven').id
  w.hp = 1
  w.k97.xp = 75
  w.k97.level = 2
  act(w, 'fight')
  const s = ashRun({ ashes: w, profile: {} }).base
  for (let n = 0; n < 8; n++) {
    if (resolve(s, 1).next.units[0].hp === 0) break
    s.ids.push(s.ids.shift())
  }
  assert.equal(resolve(s, 1).next.units[0].hp, 0)
  await seed(w)
  await p.waitForSelector('#fight:not(.opening94) #go')
  await tap('#go')
  await p.waitForSelector('#toMap')
  await snap('mort')
  const d = await read()
  assert.equal(d.profile.seals99, 1)
  await p.reload()
  await tap('#adventure')
  await tap('#toMap')
  assert.equal((await read()).profile.xp, d.profile.xp)
  await tap('#vault')
  await tap('#pOpen')
  await p.waitForSelector('#pCollect')
  await snap('coffret')
  const end = await read()
  assert.equal(end.ashes, null)
  assert.ok(end.profile.last.every((d) => d.id >= 60))
  assert.equal(end.profile.seals99, 0)
  assert.deepEqual(errors, [])
  console.log('Forge, mort, reprise et Ringpack OK')
} finally {
  await browser.close()
}
