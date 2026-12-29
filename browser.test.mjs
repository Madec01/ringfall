import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { move, aim, resolve, intent } from './rules.js'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 360, height: 800 },
    reducedMotion: 'reduce',
    isMobile: true,
    hasTouch: true,
  })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e)
  })
  page.setDefaultTimeout(15500)
  const click = (q) =>
    page.evaluate((q) => document.querySelector(q).click(), q)
  const tap = (q) => page.tap(q)
  const state = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('ringfall1.state')))
  const snap = async (id) => {
    if (process.env.SHOTS)
      await page.screenshot({ path: process.env.SHOTS + '/' + id + '.png' })
  }
  const cdp = await page.context().newCDPSession(page)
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
    await page.waitForFunction(() => !document.querySelector('#undo').disabled)
  }
  const url = process.env.URL || 'http://localhost:3000/'
  await page.goto(url)
  await page.waitForSelector('#free')
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await snap('accueil')
  await tap('#dock0')
  await snap('codex')
  await tap('[data-id="12"]')
  await tap('#swap')
  await tap('[data-out="11"]')
  assert.equal((await state()).p.decks[0][11], 12)
  await tap('#back')
  await tap('#run')
  await tap('[data-mode="0"]')
  await tap('#begin')
  await snap('expedition')
  await tap('#enter')
  await tap('#skip')
  for (let [width, height] of [
    [320, 568],
    [360, 800],
    [393, 852],
    [412, 915],
  ]) {
    await page.setViewportSize({ width, height })
    for (let r = 0; r < 3; r++)
      for (let d of [-1, 1]) {
        const { s } = await state()
        await swipe(r, d)
        assert.deepEqual((await state()).s, move(s, r, d))
        await click('#undo')
        assert.deepEqual((await state()).s, s)
      }
    console.log('Rotations OK', width, height)
  }
  await tap('.card:first-child')
  await snap('carte')
  await tap('#use')
  assert.notEqual((await state()).s.used, null)
  await click('#undo')
  function choices(s, r = 0, path = []) {
    if (r === 3) return [{ s, path }]
    const a = choices(s, r + 1, path)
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
  for (let stage = 0; stage < 4; stage++) {
    let { s } = await state()
    await snap('combat' + stage)
    while (!s.result && s.turn < 30) {
      const best = [1, 2]
        .map((t) => aim(s, t))
        .filter(Boolean)
        .flatMap((q) => choices(q))
        .sort((a, b) => score(resolve(b.s).next) - score(resolve(a.s).next))[0]
      await page.evaluate(
        ({ target, path }) => {
          if (target) document.querySelector('#u' + target).click()
          for (let [r, d] of path) {
            for (
              let j = 0;
              j < 3 &&
              document.querySelector('#ring').textContent !==
                ['Action', 'Élément', 'Propriété'][r];
              j++
            )
              document.querySelector('#ring').click()
            document.querySelector(d === 1 ? '#next' : '#prev').click()
          }
        },
        {
          target: s.target !== best.s.target ? best.s.target : 0,
          path: best.path,
        },
      )
      for (let i = 0; i < 3; i++)
        if (s.units[i].hp)
          assert.ok(
            (
              await page.locator('#u' + i + ' em').getAttribute('aria-label')
            ).startsWith(intent(best.s, i).label),
          )
      await page.evaluate(() => {
        let b = document.querySelector('#go')
        b.click()
        b.click()
      })
      await page.waitForFunction(
        () => document.querySelector('#go').textContent === 'Résoudre',
      )
      s = (await state()).s
      assert.deepEqual(s.units, resolve(best.s).next.units)
    }
    console.log(stage, s.result, s.turn, s.units[0].hp)
    assert.equal(s.result, 'Victoire')
    if (!stage) {
      const before = await state()
      await page.context().setOffline(true)
      await page.reload()
      await page.waitForSelector('#resume')
      await tap('#resume')
      await page.waitForSelector('#rest')
      assert.deepEqual((await state()).p, before.p)
      await page.context().setOffline(false)
      console.log('Reprise hors ligne OK')
    }
    if (stage < 3) {
      if (stage) await click('#continue')
      await click('#rest')
      await click('#enter')
    }
  }
  await snap('victoire')
  assert.equal((await state()).p.completed, 1)
  await click('#openPacks')
  await snap('coffret')
  await tap('#box')
  await page.waitForSelector('[data-reveal]')
  let pack = (await state()).p.pack
  assert.equal(pack.length, 3)
  for (let i = 0; i < 3; i++) {
    await click('[data-reveal="' + i + '"]')
    await click('#close')
  }
  await snap('tirage')
  await click('#done')
  assert.equal((await state()).p.pack, null)
  assert.deepEqual(errors, [])
  console.log('Ringpack OK')
} finally {
  await browser.close()
}
