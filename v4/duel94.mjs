import { chromium } from 'playwright'
import { newWorld } from './ashes.js'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const width = +(process.env.WIDTH || 393)
  const p = await browser.newPage({
    viewport: {
      width,
      height: width === 320 ? 568 : width === 393 ? 852 : 915,
    },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'no-preference',
  })
  p.setDefaultTimeout(75000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text().slice(0, 480))
  })
  const tap = (s) => {
    console.log(s, errors)
    return p.tap(s)
  }
  const snap = async (n) => {
    await p.screenshot({ path: process.env.SHOTS + '/' + n + width + '.png' })
    console.log(n, errors)
  }
  await p.clock.install()
  await p.goto(process.env.URL || 'http://localhost:3940/')
  await tap('#adventure')
  await p.waitForSelector('#march')
  const w = newWorld(1)
  async function load() {
    await p.evaluate((w) => {
      const key = 'ringfall4.spatial.1'
      localStorage[key] = JSON.stringify({
        ...JSON.parse(localStorage[key]),
        ashes: w,
      })
    }, w)
    await p.reload()
    await tap('#adventure')
    await p.waitForSelector('#march')
  }

  w.pos = w.cells.find((c) => c.site?.key === 'raven').id
  w.seen.push(w.pos)
  await load()
  await tap('#march')
  const freeze = async () =>
    p.clock.pauseAt(new Date(await p.evaluate(() => Date.now() + 1500)))
  const jump = async (ms) => {
    await p.clock.fastForward(ms)
    await p.clock.runFor(35)
  }
  await freeze()
  await p.locator('[data-visit="fight"]').dispatchEvent('click')
  await jump(830)
  await jump(540)
  assert.ok(await p.locator('#fight.opening94').count())
  await snap('entree')
  await jump(725)
  assert.ok(await p.isVisible('.fromHero'))
  await snap('roue')
  if (process.env.SKIP) {
    const before = await p.evaluate(() => localStorage['ringfall4.spatial.1'])
    await p.locator('#stage canvas').dispatchEvent('pointerdown')
    await jump(100)
    assert.equal(await p.locator('.opening94').count(), 0)
    assert.equal(
      await p.evaluate(() => localStorage['ringfall4.spatial.1']),
      before,
    )
    await snap('passe')
  }
  await jump(950)
  await snap('fusion')
  await jump(640)
  await snap('lieu')
  await jump(860)
  if (!process.env.SKIP) assert.ok(await p.isVisible('.outcome94'))
  await snap('partage')
  await jump(1450)
  assert.equal(await p.locator('.origins94').count(), 0)
  await snap('pret')
  for (const sel of ['#help', '#settings'])
    await p.locator(sel).dispatchEvent('click')
  assert.equal(await p.inputValue('#tempo94'), 'normal')
  await p.locator('#tempo94').evaluate((el) => {
    el.value = 'slow'
    el.dispatchEvent(new Event('change'))
  })
  await p.locator('#close').dispatchEvent('click')
  await p.locator('#go').dispatchEvent('click')
  await jump(895)
  await snap('attaque')
  await jump(240)
  await snap('impact')
  for (let i = 0; i < 14 && (await p.locator('#fight.busy').count()); i++)
    await jump(800)
  assert.equal(await p.locator('#fight.busy').count(), 0)
  await snap('suite')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
