import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { resolve, maneuver } from './engine.js'
const width = +process.env.WIDTH || 393
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    viewport: {
      width,
      height: width === 320 ? 568 : width === 393 ? 852 : 915,
    },
    hasTouch: true,
    isMobile: true,
    reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce',
  })
  p.setDefaultTimeout(90000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e)
  })
  const tap = (q) => p.tap(q),
    read = () =>
      p.evaluate(() => JSON.parse(localStorage['ringfall4.spatial.1']))
  const snap = async (n) => {
    await p.waitForTimeout(600)
    if (process.env.SHOTS)
      await p.screenshot({ path: process.env.SHOTS + '/' + n + width + '.png' })
  }
  await p.goto(process.env.URL || 'http://localhost:3575/')
  if (!process.env.DIRECT) {
    await tap('#runeMenu')
    await tap('[data-stone="1"]')
    await tap('#equipRune')
    assert.equal((await read()).profile.secondRune, 1)
    await snap('runes')
    await tap('#leaveRune')
    await tap('#edit')
    await snap('atelier')
    await tap('#bTest')
    await snap('essai')
    await tap('#bBack')
  }
  await tap('#combat86')
  await tap('#start')
  await p.waitForSelector('#go')
  await p.waitForTimeout(2100)
  await snap('combat')
  const initial = (await read()).run.base
  if (!process.env.DIRECT) assert.equal(initial.partner.id, 1)
  assert.ok(initial.crystal)
  await tap('#stage canvas')
  if (!process.env.DIRECT)
    assert.match(await p.innerText('#overlay'), /Égide ardente/)
  await snap('cristal')
  if (process.env.STUDIO) {
    await tap('#studio81')
    await p.waitForFunction(
      () =>
        document.querySelector('#overlay strong')?.textContent === 'Chevalier',
    )
    await snap('chevalier')
    await tap('[aria-label="Suivante"]')
    await p.waitForFunction(
      () =>
        document.querySelector('#overlay strong')?.textContent === 'Gardien',
    )
    await snap('gardien')
    const slider = await p.locator('#overlay input').boundingBox()
    await p.touchscreen.tap(
      slider.x + slider.width * 0.5,
      slider.y + slider.height * 0.5,
    )
    assert.equal(await p.inputValue('#overlay input'), '0.5')
    const art = await p.locator('#effigy81').boundingBox()
    const cdp = await p.context().newCDPSession(p)
    for (const [type, x] of [
      ['touchStart', 0.33],
      ['touchMove', 0.52],
      ['touchEnd', null],
    ])
      await cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: x
          ? [{ x: art.x + art.width * x, y: art.y + art.height * 0.5 }]
          : [],
      })
    await p.selectOption('#overlay select', 'heavy')
    await tap('#play81')
    await tap('#back81')
    await p.waitForSelector('#studio81')
    assert.deepEqual((await read()).run.base, initial)
  }
  await tap('#close')
  await tap('#right')
  await tap('#undo')
  assert.deepEqual((await read()).run.base, initial)
  if (process.env.OFFLINE) {
    await p.waitForFunction(() => !!navigator.serviceWorker.controller)
    await p.context().setOffline(true)
  }
  await p.reload()
  await tap('#resume')
  assert.deepEqual((await read()).run.base, initial)
  let s = initial
  while (!s.result) {
    const score = (x) =>
      x.units[0].hp -
      2 * x.units[1].hp +
      (x.result === 'Victoire' ? 500 : x.result ? -500 : 0)
    const options = []
    for (let d = -2; d <= 2; d++) {
      let t = s
      for (let i = 0; i < Math.abs(d) && t; i++)
        t = maneuver(t, { type: 'turn', n: Math.sign(d) })
      if (t) options.push([d, resolve(t, 1).next])
    }
    const [d, next] = options.sort((a, b) => score(b[1]) - score(a[1]))[0]
    for (let i = 0; i < Math.abs(d); i++) await tap(d > 0 ? '#right' : '#left')
    await tap('#go')
    await p.waitForSelector('#fight:not(.busy)')
    s = (await read()).run.base
    assert.deepEqual(s, JSON.parse(JSON.stringify(next)))
    console.log(
      width,
      s.turn,
      s.units.map((u) => u.hp),
      s.result,
    )
  }
  await snap('fin')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
