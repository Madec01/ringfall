import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 393, height: 852 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: process.env.ANIMATE ? 'no-preference' : 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => {
    console.error(e)
    errors.push(e.message)
  })
  p.setDefaultTimeout(60000)
  const tap = (q) => p.tap(q)
  const snap = async (name) => {
    console.log(name)
    if (process.env.SHOTS) {
      await p.waitForTimeout(300)
      await p.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
    }
  }
  await p.goto(process.env.URL || 'http://localhost:3000/')
  await p.waitForFunction(() => navigator.serviceWorker.controller)
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem('ringfall4.spatial.1')))
  await snap('menu')
  const baseline = await read()
  await tap('#labMenu')
  await snap('lab')
  await tap('[data-preset=spark]')
  await tap('#tryFight')
  await snap('spark')
  await tap('#go')
  await p.waitForTimeout(1400)
  await p.waitForSelector('#fight:not(.busy)')
  await tap('#back')
  await tap('[data-preset=boss]')
  await tap('#tryFight')
  await tap('#innerRight')
  await snap('boss')
  await tap('#undo')
  await tap('#innerInfo')
  await snap('info')
  await tap('#close')
  for (const [width, height] of [
    [320, 568],
    [412, 915],
  ]) {
    await p.setViewportSize({ width, height })
    await snap('boss' + width)
  }
  await tap('#back')
  await tap('[data-tool=draw]')
  await tap('#pOpen')
  await snap('chest')
  await p.waitForTimeout(2800)
  await snap('gifts')
  await tap('#pCollect')
  await tap('#pBack')
  await tap('#leaveLab')
  assert.deepEqual(await read(), baseline)
  await tap('#runeMenu')
  await snap('runes')
  await tap('#leaveRune')
  if (await p.isVisible('#combat86')) await tap('#combat86')
  await tap('#start')
  await p.waitForSelector('#go:visible')
  await tap('#left')
  await tap('#undo')
  await tap('#back')
  const beforeReload = await read()
  assert.ok(beforeReload.run.base.rule)
  await p.context().setOffline(true)
  await p.reload()
  await tap('#resume')
  await p.waitForSelector('#go:visible')
  assert.deepEqual((await read()).run, beforeReload.run)
  console.log('Reprise hors ligne vérifiée')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
