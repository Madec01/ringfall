import { resolve, maneuver } from './engine.js'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const width = Number(process.env.WIDTH || 393)
  const page = await browser.newPage({
    viewport: {
      width,
      height: width === 320 ? 568 : width === 412 ? 915 : 852,
    },
    isMobile: true,
    hasTouch: true,
    reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce',
  })
  const errors = []
  page.on('pageerror', (e) => {
    console.error(e.stack)
    errors.push(e.message)
  })
  const tap = (q) => page.tap(q)
  const snap = async (n) => {
    if (
      process.env.SHOTS &&
      (!process.env.SHORT || ['map', 'arena', 'return'].includes(n))
    )
      await page.screenshot({
        path: process.env.SHOTS + '/' + n + width + '.png',
      })
  }
  const read = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('ringfall4.spatial.1')))
  await page.goto(process.env.URL || 'http://localhost:3272/')
  page.setDefaultTimeout(35000)
  const pause = (ms) => page.waitForTimeout(ms)
  await snap('menu')
  await tap('#adventure')
  await pause(1400)
  await snap('map')
  if (width === 393) {
    await page.touchscreen.tap(285, 418)
    assert.match(await page.innerText('#place72'), /MALLE|malle/i)
  } else await tap('#track72')
  await pause(700)
  await snap('path')
  await tap('#march')
  await page.waitForSelector('[data-visit="open"]')
  await snap('chest')
  await tap('[data-visit="open"]')
  await tap('#bag72')
  await snap('bag')
  await tap('[data-equip="0"]')
  await tap('[data-equip="1"]')
  await tap('#close')
  const w = (await read()).ashes
  assert.ok(w.equipped.weapon)
  await page.reload()
  await tap('#adventure')
  assert.deepEqual((await read()).ashes, w)
  for (let i = 0; i < 6; i++) {
    await tap('#track72')
    await tap('#march')
    await page.waitForFunction(
      () => !document.querySelector('#overland').matches('.marching,.into72'),
    )
    await pause(250)
    if ((await read()).ashes.run) break
    if (await page.isVisible('[data-visit="fight"]')) {
      await tap('[data-visit="fight"]')
      break
    }
    if (await page.isVisible('#close')) await tap('#close')
  }
  await page.waitForSelector('#go')
  await pause(1300)
  await snap('arena')
  for (let n = 0; n < 12; n++) {
    const s = (await read()).ashes.run.base
    if (s.result) break
    let best = -Infinity,
      delta = 0
    for (let i = -2; i <= 2; i++) {
      let c = s
      for (let j = 0; j < Math.abs(i) && c; j++)
        c = maneuver(c, { type: 'turn', n: Math.sign(i) })
      if (!c) continue
      const { next } = resolve(c)
      const score =
        next.units[0].hp -
        next.units[1].hp * 2 +
        (next.result === 'Victoire' ? 100 : next.result ? -100 : 0)
      if (score > best) {
        best = score
        delta = i
      }
    }
    for (let j = 0; j < Math.abs(delta); j++)
      await tap(delta < 0 ? '#left' : '#right')
    await tap('#go')
    await page.waitForSelector('#fight:not(.busy)')
    const now = (await read()).ashes.run.base
    console.log(
      width,
      now.turn,
      now.units.map((u) => u.hp),
      now.result,
    )
    if (now.result) break
  }
  await page.waitForSelector('#toMap')
  await snap('result')
  const settled = await read()
  assert.equal(settled.ashes.run.base.result, 'Victoire')
  if (width === 393) {
    await page.reload()
    await tap('#adventure')
    await page.waitForSelector('#toMap')
    assert.equal((await read()).profile.xp, settled.profile.xp)
  }
  await tap('#toMap')
  await page.waitForSelector('#track72')
  await pause(850)
  await snap('return')
  assert.equal((await read()).ashes.run, null)
  await tap('#quests72')
  await snap('journal')
  await tap('#close')
  await tap('#leave72')
  assert.equal((await read()).ashes.victories, 1)
  if (process.env.OFFLINE) {
    await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    await page.context().setOffline(true)
    await page.reload()
    await tap('#adventure')
    await page.waitForSelector('#track72')
    assert.equal((await read()).ashes.victories, 1)
    assert.ok(await page.evaluate(async () =>
      (await fetch('assets/knight.glb')).ok
    ))
    console.log('Reprise hors ligne vérifiée')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
