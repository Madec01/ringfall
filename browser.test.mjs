import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { create, move, card, resolve, aim, intent } from './rules.js'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const ctx = await browser.newContext({
    reducedMotion: 'reduce',
    hasTouch: true,
    isMobile: true,
    viewport: { width: 360, height: 800 },
  })
  await ctx.addInitScript(() => {
    let Original = Audio
    window.Audio = class extends Original {
      constructor(src) {
        super(src)
        window.track = this
      }
    }
  })
  const page = await ctx.newPage(),
    errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e)
  })
  page.on('response', (r) => {
    if (r.status() >= 400) console.log(r.status(), r.url())
  })
  const base = process.env.URL || 'http://localhost:3000/'
  await page.goto(base)
  await page.waitForSelector('#skip', { timeout: 10000 })
  const tap = async (sel) => {
    await page.locator(sel).tap({ timeout: 15000 })
    await page.waitForTimeout(140)
  }
  await tap('#skip')
  console.log(
    'worker',
    await page.evaluate(async () => [
      navigator.serviceWorker?.controller?.state,
      (await navigator.serviceWorker?.getRegistrations())?.length,
    ]),
  )
  await page.waitForFunction(
    () => navigator.serviceWorker.controller,
    {},
    { timeout: 12000 },
  )
  await tap('#settings')
  await tap('#fast')
  await tap('#low')
  await tap('#close')
  const state = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('ringfall1.state'))?.s)
  const cdp = await ctx.newCDPSession(page)
  async function swipe(r, dir) {
    let { x, y, width: w } = await page.locator('#board').boundingBox()
    const fire = (type, d) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints:
          type === 'touchEnd'
            ? []
            : [
                {
                  x: x + w * (0.5 + [0.39, 0.27, 0.15][r]),
                  y: y + w * (0.5 + d),
                },
              ],
      })
    await fire('touchStart', 0)
    await fire('touchMove', dir * 0.054)
    await fire('touchMove', dir * 0.09)
    await fire('touchEnd', 0)
    await page.waitForTimeout(360)
  }
  for (let [width, height] of [
    [360, 800],
    [412, 915],
  ]) {
    await page.setViewportSize({ width, height })
    for (let r = 0; r < 3; r++)
      for (let d of [-1, 1]) {
        console.log('swipe', r, d)
        await swipe(r, d)
        assert.deepEqual(await state(), move(create(), r, d))
        await tap('#undo')
        await page.waitForFunction(
          () => document.querySelector('#undo').disabled,
          null,
          { timeout: 3500 },
        )
        assert.deepEqual(await state(), create())
      }
    console.log('touch', width, height)
  }
  for (let i = 0; i < 4; i++) {
    await tap('.card:nth-child(' + (i + 1) + ')')
    await tap('#pick1')
    await tap('#use')
    assert.deepEqual(await state(), card(create(), i, 1))
    await tap('#undo')
  }
  console.log(
    'music',
    await page.evaluate(() => [track.currentTime, track.readyState]),
    'cards OK',
  )
  await swipe(0, -1)
  await swipe(2, 1)
  await page.waitForTimeout(600)
  await page.screenshot({ path: process.env.SHOTS || 'captures/combo.png' })
  await tap('#go')
  let next = resolve(move(move(create(), 0, -1), 2, 1)).next
  await ctx.setOffline(true)
  await page.reload()
  await page.waitForSelector('#go')
  assert.deepEqual(await state(), next)
  assert.equal(await page.locator('#turn').innerText(), '2')
  console.log('offline reload OK')
  await ctx.setOffline(false)
  await tap('#settings')
  await tap('#again')
  function choices(s, r = 0, path = []) {
    if (r === 3) return [{ s, path }]
    let a = choices(s, r + 1, path)
    for (let d of [-1, 1]) {
      let q = s,
        p = path
      while ((q = move(q, r, d))) {
        p = [...p, [r, d]]
        a.push(...choices(q, r + 1, p))
      }
    }
    return a
  }
  const score = ({ units: [h, a, b], result }) =>
    h.hp -
    a.hp -
    b.hp -
    (a.shield + b.shield) / 4 -
    (result === 'Défaite' ? 1000 : 0)
  for (let game = 0; game < 2; game++) {
    let q = await state()
    while (!q.result && q.turn < 25) {
      if (game) {
        let best = [1, 2]
          .map((t) => aim(q, t))
          .filter(Boolean)
          .flatMap((s) => choices(s))
          .sort(
            (a, b) => score(resolve(b.s).next) - score(resolve(a.s).next),
          )[0]
        if (q.target !== best.s.target) await tap('#u' + best.s.target)
        for (let [r, d] of best.path) await swipe(r, d)
        assert.deepEqual(await state(), best.s)
        q = best.s
      }
      for (let i = 0; i < 3; i++)
        if (q.units[i].hp)
          assert.ok(
            (await page.locator('#u' + i + ' em').textContent()).startsWith(
              intent(q, i).label,
            ),
          )
      await page.evaluate(() => {
        let b = document.querySelector('#go')
        b.click()
        b.click()
      })
      await page.waitForFunction(
        () => document.querySelector('#go').textContent === 'Résoudre',
      )
      q = resolve(q).next
      assert.deepEqual(await state(), q)
      console.log(
        game,
        q.turn,
        q.units.map((u) => u.hp),
        q.result,
      )
    }
    assert.equal(q.result, game ? 'Victoire' : 'Défaite')
    await tap('#variant')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
