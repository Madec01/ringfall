import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { daily } from './daily.js'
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
  const errors = []
  p.on('pageerror', (e) => {
    console.error(e.message)
    errors.push(e.message)
  })
  const url = process.env.URL || 'http://localhost:3000/'
  const snap = async (n) => {
    if (process.env.SHOTS) {
      await p.waitForTimeout(600)
      await p.screenshot({ path: process.env.SHOTS + '/' + n + '.png' })
    }
  }
  await p.goto(new URL('v4classic/', url).href)
  await p.waitForURL(url)
  await p.waitForSelector('#combat86')
  await snap('menu')
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem('ringfall4.spatial.1')))
  if (await p.isVisible('#combat86')) await p.tap('#combat86')
  await p.tap('#start')
  await p.tap('#left')
  const regular = (await read()).run
  await p.tap('#back')
  await p.tap('#daily')
  await p.tap('#launch')
  const { day } = (await read()).challenge
  const { path } = daily(day)
  await snap('daily')
  for (const { ops, target } of path) {
    await p.evaluate(
      ({ ops, target }) => {
        const tap = (q) => document.querySelector(q).click()
        const enemy = document.querySelector('[data-unit="' + target + '"]')
        if (enemy.getAttribute('aria-pressed') !== 'true') enemy.click()
        for (const { type, n } of ops)
          tap(
            type === 'move'
              ? '[data-seat="' + n + '"]'
              : n === 1
                ? '#right'
                : '#left',
          )
        tap('#go')
        tap('#go')
      },
      { ops, target },
    )
    await p.waitForSelector('#fight:not(.busy)')
    console.log((await read()).challenge.base.units.map((u) => u.hp))
  }
  assert.equal((await read()).challenge.base.result, 'Victoire')
  assert.equal((await read()).best.turn, path.length)
  await snap('record')
  await p.tap('#another')
  await p.tap('#resume')
  assert.deepEqual((await read()).run, regular)
  assert.deepEqual(errors, [])
  console.log('Défi gagné, combat libre intact')
} finally {
  await browser.close()
}
