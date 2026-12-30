import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { newWorld, quests, routes75 } from './ashes.js'
const width = +(process.env.WIDTH || 393)
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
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
    errors.push(e.message)
    console.error(e)
  })
  const key = 'ringfall4.spatial.1',
    tap = (s) => page.tap(s)
  const read = () =>
    page.evaluate((k) => JSON.parse(localStorage[k]).ashes, key)
  const snap = async (n) => {
    await page.waitForTimeout(600)
    if (process.env.SHOTS)
      await page.screenshot({
        path: process.env.SHOTS + '/' + n + width + '.png',
      })
  }
  await page.goto(process.env.URL || 'http://localhost:3575/')
  await tap('#adventure')
  const w = newWorld(317)
  await page.evaluate(
    ([k, w]) => {
      const data = JSON.parse(localStorage[k])
      data.ashes = w
      localStorage[k] = JSON.stringify(data)
    },
    [key, w],
  )
  await page.reload()
  await tap('#adventure')
  await tap('#rules75')
  assert.match(await page.innerText('#overlay'), /2 h en forêt/)
  await snap('rules')
  await tap('#close')
  const select = async (i) => {
    await tap('#quests72')
    await tap('[data-goal="' + quests(w)[i].goal + '"]')
  }
  await select(1)
  await snap('contact')
  await tap('#paths76 button:nth-child(2)')
  assert.match(await page.innerText('#place72'), /Arrivée/)
  assert.equal((await read()).steps, 0)
  await tap('[aria-label="Recentrer"]')
  await select(3)
  await tap('#paths76 button:nth-child(3)')
  assert.match(await page.innerText('#place72'), /Visite/)
  await snap('visit')
  await tap('#paths76 button:nth-child(2)')
  await page.waitForTimeout(600)
  await snap('plan')
  const plan = routes75(w, quests(w)[3].goal)[1]
  assert.equal(plan.taken.length, 8)
  await tap('#march')
  await page.waitForSelector('#overland:not(.marching)')
  const result = await read()
  assert.equal(result.pos, plan.stop)
  assert.equal(result.hours, plan.hours)
  assert.equal(result.steps, 8)
  console.log('Voyage', width, result.pos, result.steps, result.hours)
  await page.waitForSelector('[data-visit="rest"]')
  await tap('#close')
  await snap('arrival')
  await tap('#camp76')
  await snap('camp')
  await tap('[data-camp="night"]')
  assert.equal((await read()).overtime, true)
  await tap('#camp76')
  await tap('[data-camp="sleep"]')
  assert.equal((await read()).day, 2)
  assert.equal((await read()).food, 2)
  const saved = await read()
  if (process.env.OFFLINE) {
    await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    await page.context().setOffline(true)
  }
  await page.reload()
  await tap('#adventure')
  assert.deepEqual(await read(), saved)
  assert.deepEqual(errors, [])
  console.log('Reprise OK')
} finally {
  await browser.close()
}
