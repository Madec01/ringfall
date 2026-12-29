import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { resolve, rotate, cards } from './engine.js'
const url = process.env.URL || 'http://localhost:3000/v4/'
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
  const tap = (q) => p.tap(q),
    wait = (t) => p.waitForTimeout(t)
  const snap = async (name) => {
    if (process.env.SHOTS) {
      await wait(320)
      await p.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
    }
  }
  const data = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem('ringfall4.prototype.1')))
  const read = async () => (await data()).run
  const cdp = await p.context().newCDPSession(p)
  const touch = (type, x, y) =>
    cdp.send('Input.dispatchTouchEvent', {
      type: 'touch' + type,
      touchPoints: type === 'End' ? [] : [{ x, y }],
    })
  const center = async (sel) => {
    const b = await p.locator(sel).boundingBox()
    return [b.x + b.width / 2, b.y + b.height / 2]
  }
  async function play(d, target) {
    let r = await read()
    if (target && r.target !== target) await tap('[data-unit="' + target + '"]')
    const diff = d - r.offset
    for (let i = 0; i < Math.abs(diff); i++)
      await tap(diff > 0 ? '#right' : '#left')
    r = await read()
    assert.equal(r.offset, d)
    const draft = rotate(r.base, d)
    const { next } = resolve(draft, r.target)
    const before = await p.innerText('#player')
    assert.ok(before.includes(cards[draft.ids[4]].name))
    await tap('#go')
    await p.waitForSelector('#fight:not(.busy)')
    const actual = (await read()).base
    assert.deepEqual(actual, next)
    console.log(
      'T' + r.base.turn,
      d,
      actual.units.map((u) => u.hp),
      actual.result || '',
    )
    return actual
  }
  await p.goto(new URL('../', url).href)
  await p.waitForSelector('.tryIV')
  await p.waitForFunction(() => navigator.serviceWorker.controller)
  await snap('classic')
  await tap('#free')
  await tap('#begin')
  await tap('#skip')
  await tap('#prev')
  await tap('#go')
  await p.waitForFunction(
    () =>
      document.querySelector('#turn').textContent.startsWith('2') &&
      document.querySelector('#go').textContent === 'Résoudre',
  )
  await tap('#menu')
  await p.waitForSelector('.tryIV')
  const v3 = () => p.evaluate(() => localStorage.getItem('ringfall1.state'))
  const snapshot = await v3()
  assert.ok(snapshot)
  await tap('.tryIV')
  await p.waitForSelector('#start')
  await snap('menu')
  await tap('#start')
  await wait(800)
  const init = await read()
  for (const [width, height] of [
    [320, 568],
    [393, 852],
    [412, 915],
  ]) {
    await p.setViewportSize({ width, height })
    await wait(340)
    await snap('duel' + width)
    assert.ok(
      await p.evaluate(
        () =>
          document.querySelector('#go').getBoundingClientRect().bottom <=
          innerHeight + 1,
      ),
    )
    const b = await p.locator('canvas').boundingBox()
    const x = b.x + b.width * 0.84,
      y = b.y + b.height * 0.5
    await touch('Start', x, y)
    await touch('Move', x - b.width * 0.1, y + b.height * 0.15)
    await p.waitForSelector('.ghost')
    assert.deepEqual(await read(), init)
    if (width === 393) await snap('ghost')
    await touch('End')
    assert.equal((await read()).offset, 1)
    await tap('#undo')
    assert.deepEqual(await read(), init)
    console.log('Tactile', width, height)
  }
  await tap('#right')
  await tap('#right')
  await tap('#right')
  assert.equal((await read()).offset, 2)
  await tap('#undo')
  await tap('#undo')
  await tap('#left')
  const pending = await read()
  await p.context().setOffline(true)
  await p.reload()
  await tap('#resume')
  assert.deepEqual(await read(), pending)
  await play(-1)
  assert.match(await p.innerText('#player'), /inactive/)
  await snap('repos')
  await play(2)
  const before = await read()
  const shift = before.base.upcoming.steps
  await tap('#forecast')
  await snap('forecast')
  await tap('#close')
  await play(2)
  const after = await read()
  await p.reload()
  await tap('#resume')
  assert.deepEqual(await read(), after)
  await p.context().setOffline(false)
  const fourth = await play(shift < 0 ? -shift - 2 : 3 - shift)
  const end = shift < 0 ? fourth : await play(1)
  assert.equal(end.result, 'Victoire')
  await snap('win')
  await tap('#restart')
  assert.deepEqual((await read()).base, init.base)
  await tap('#back')
  await tap('#later')
  await tap('#start')
  await tap('#confirm')
  for (const [width, height] of [
    [320, 568],
    [393, 852],
    [412, 915],
  ]) {
    await p.setViewportSize({ width, height })
    await wait(360)
    await snap('pair' + width)
  }
  await play(-1, 2)
  assert.equal((await play(0, 2)).result, 'Défaite')
  await tap('#another')
  await tap('#edit')
  await snap('builder')
  const from = await center('[data-piece="0"]'),
    to = await center('[data-piece="1"]')
  await touch('Start', ...from)
  await touch('Move', ...to)
  await touch('End')
  assert.match(
    await p.getAttribute('[data-piece="0"]', 'aria-label'),
    /Marteau/,
  )
  await tap('#bUndo')
  await tap('#bTest')
  await tap('[data-pair="1"]')
  await tap('[data-spin="1"]')
  await snap('trial')
  await tap('#bTest')
  await tap('#bModels')
  assert.equal(await p.locator('[data-model]').count(), 8)
  await snap('models')
  await tap('#bClose')
  await tap('#bBrowse')
  await p.selectOption('#family', 'move')
  assert.equal(await p.locator('[data-choice]').count(), 3)
  await snap('filter')
  await tap('[data-choice="8"]')
  await tap('#bInspect')
  await snap('card')
  await tap('#close')
  await tap('#bReplace')
  await tap('#bSave')
  assert.ok((await data()).sets[0].ids.includes(8))
  await tap('.prefs')
  await tap('#analysis')
  await snap('compare')
  await tap('#close')
  assert.equal(await v3(), snapshot)
  await tap('#menu a')
  await tap('#resume')
  assert.equal(await v3(), snapshot)
  assert.deepEqual(errors, [])
  console.log('V3 intacte, reprise hors ligne, atelier, victoire et défaite OK')
} finally {
  await browser.close()
}
