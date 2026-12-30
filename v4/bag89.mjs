import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { newWorld } from './ashes.js'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const width = +(process.env.WIDTH || 393)
  const p = await browser.newPage({
    viewport: {
      width,
      height: width === 320 ? 568 : width === 412 ? 915 : 852,
    },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(90000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (e) => {
    if (e.type() === 'error') console.log(e.text().slice(0, 320))
  })
  const tap = (s) => p.tap('#' + s),
    pick = (id) => p.tap('[data-item="' + id + '"]')
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage['ringfall4.spatial.1']).ashes)
  const snap = async (s) => {
    await p.waitForTimeout(600)
    await p.screenshot({
      path: (process.env.SHOTS || '../preview89') + '/' + s + width + '.png',
    })
    console.log(s)
  }
  await p.goto(process.env.URL || 'http://localhost:3575/')
  await tap('adventure')
  await p.waitForSelector('#march')
  const w = newWorld(1)
  w.bag = [0, 5, 1, 6, 24, 17, 7, 9, 22, 11, 3, 20, 19, 4, 26]
  w.equipped = { weapon: 1, armor: 6, charm: 11 }
  w.tale = { route: 'arms', escort: 'guard', end: 'watch' }
  await p.evaluate((w) => {
    const key = 'ringfall4.spatial.1'
    localStorage[key] = JSON.stringify({
      ...JSON.parse(localStorage[key]),
      ashes: w,
    })
  }, w)
  await p.reload()
  await tap('adventure')
  await tap('bag72')
  await p.waitForFunction(
    () =>
      document.querySelector('#overlay strong')?.textContent === 'Chevalier',
  )
  await snap('sac')
  await pick(24)
  assert.match(await p.locator('.numbers89').innerText(), /45.*41/s)
  assert.deepEqual((await read()).equipped, w.equipped)
  await snap('arc')
  await pick(3)
  await tap('scrap89')
  await tap('cancel89')
  assert.deepEqual((await read()).bag, w.bag)
  for (const id of [3, 20]) {
    await pick(id)
    await tap('scrap89')
    await tap('confirm89')
  }
  assert.equal((await read()).metal, 6)
  await pick(27)
  await snap('forge')
  await tap('make89')
  await tap('confirm89')
  assert.equal((await read()).metal, 0)
  await tap('wear89')
  assert.equal((await read()).equipped.weapon, 27)
  await snap('marteau')
  await tap('close')
  const before = await read()
  if (process.env.OFFLINE) {
    await p.waitForFunction(() => navigator.serviceWorker.controller)
    await p.context().setOffline(true)
  }
  await p.reload()
  await tap('adventure')
  await p.waitForSelector('#march')
  assert.deepEqual(await read(), before)
  assert.deepEqual(errors, [])
  console.log('OK')
} finally {
  await browser.close()
}
