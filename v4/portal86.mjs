import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(75000)
  const errors = []
  p.on('pageerror', (e) => {
    console.log(e.message)
    errors.push(e.message)
  })
  await p.addInitScript(() => {
    window.tracks = []
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.tracks.push([Math.round(this.buffer.duration), this.loop])
      return start.apply(this, args)
    }
  })
  await p.goto(process.env.URL || 'http://localhost:3575/')
  const tap = (id) => p.tap('#' + id)
  const snap = async (n) => {
    await p.waitForTimeout(360)
    await p.screenshot({
      path: (process.env.SHOTS || '../portal86') + '/' + n + '.png',
    })
  }
  for (const [width, height] of [
    [320, 568],
    [393, 852],
    [412, 915],
  ]) {
    await p.setViewportSize({ width, height })
    await snap('accueil' + width)
    console.log(width, await p.locator('#menu').evaluate((e) => e.scrollHeight))
    await tap('combat86')
    await snap('duels' + width)
    await tap('return86')
  }
  await tap('adventure')
  await p.waitForFunction(() => tracks.some(([d, l]) => d === 72 && l))
  await tap('march')
  await p.waitForFunction(() => tracks.some(([d]) => d === 2))
  await snap('village')
  await p.tap('[data-visit="down"]')
  await p.waitForFunction(() => tracks.some(([d, l]) => d === 52 && l))
  await snap('prison')
  await tap('leave72')
  await tap('firstFight')
  await p.waitForFunction(() => tracks.some(([d, l]) => d === 65 && l))
  await snap('lecon')
  await tap('back')
  await tap('leaveSchool')
  await tap('combat86')
  await tap('start')
  await p.waitForFunction(
    () => tracks.filter(([d, l]) => d === 72 && l).length > 1,
  )
  console.log(await p.evaluate(() => tracks))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
