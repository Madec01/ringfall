import { draft } from './tactics.js'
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
    p.evaluate(() => JSON.parse(localStorage.getItem('ringfall4.spatial.1')))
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
    const x = b.x + b.width * 0.77,
      y = b.y + b.height * 0.5
    await touch('Start', x, y)
    await touch('Move', x - b.width * 0.07, y + b.height * 0.15)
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
  const h = await center('[data-seat="4"]'),
    dest = await center('[data-seat="3"]')
  await touch('Start', ...h)
  await touch('Move', ...dest)
  await touch('End')
  assert.equal(draft(await read()).units[0].slot, 3)
  await snap('walk')
  await tap('#left')
  assert.equal(draft(await read()).points, 0)
  await tap('#undo')
  await tap('#undo')
  await tap('[data-relic=jump]')
  await tap('[data-seat="7"]')
  assert.equal(draft(await read()).units[0].slot, 7)
  await tap('#undo')
  await tap('[data-relic=swap]')
  await tap('[data-tile="7"]')
  assert.equal(draft(await read()).ids[7], init.base.ids[0])
  await tap('#undo')
  assert.deepEqual(await read(), init)
  await tap('#right')
  const pending = await read()
  await p.context().setOffline(true)
  await p.reload()
  await tap('#resume')
  assert.deepEqual(await read(), pending)
  await play(1)
  await snap('repos')
  await tap('#forecast')
  await snap('forecast')
  await tap('#go')
  for (let turn = 2; turn <= 12; turn++) {
    const state = await read()
    const d = choose(state, 1)
    const actual = await play(d)
    if (turn === 3) {
      const after = await read()
      await p.reload()
      await tap('#resume')
      assert.deepEqual(await read(), after)
    }
    if (actual.result) break
  }
  await p.context().setOffline(false)
  assert.equal((await read()).base.result, 'Victoire')
  await snap('win')
  await tap('#restart')
  assert.deepEqual((await read()).base, init.base)
  await tap('#back')
  await tap('#later')
  await tap('#options')
  await tap('[data-tool=wake]')
  await snap('gear')
  await tap('#ready')
  await tap('#start')
  await tap('#confirm')
  for (const [width, height] of [
    [320, 568],
    [393, 852],
    [412, 915],
  ]) {
    await p.setViewportSize({ width, height })
    await wait(380)
    await snap('pair' + width)
  }
  await play(-1, 2)
  await tap('[data-relic=wake]')
  await tap('[data-tile="4"]')
  assert.ok(draft(await read()).used.includes('wake'))
  await tap('#undo')
  await tap('#forecast')
  await snap('paths')
  await tap('#forecast')
  while (!(await read()).base.result) await play(choose(await read(), -1))
  assert.equal((await read()).base.result, 'Défaite')
  function choose(r, sign) {
    const choices = []
    for (let d = -2; d <= 2; d++) {
      const { next } = resolve(rotate(r.base, d), r.target)
      choices.push({
        d,
        score:
          sign *
          (next.units[0].hp -
            next.units.slice(1).reduce((a, b) => a + b.hp, 0) +
            (next.result === 'Victoire'
              ? 200
              : next.result === 'Défaite'
                ? -200
                : 0)),
      })
    }
    return choices.sort((a, b) => b.score - a.score)[0].d
  }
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
  assert.equal(await p.locator('[data-model]').count(), 14)
  await snap('models')
  await tap('#bClose')
  await tap('#bBrowse')
  await p.selectOption('#family', 'move')
  assert.equal(await p.locator('[data-choice]').count(), 5)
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
