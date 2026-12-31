import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { newWorld } from './ashes.js'
import { order } from './company90.js'
import { victory } from './life93.js'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const width = +(process.env.WIDTH || 393),
    p = await b.newPage({
      viewport: {
        width,
        height: width === 320 ? 568 : width === 393 ? 852 : 915,
      },
      hasTouch: true,
      isMobile: true,
      reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce',
    })
  const errors = []
  p.setDefaultTimeout(75000)
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (e) => {
    if (['warning', 'error'].includes(e.type()))
      console.log(e.text().slice(0, 120))
  })
  const tap = (s) => p.tap(s),
    read = () =>
      p.evaluate(() => JSON.parse(localStorage['ringfall4.spatial.1']).ashes)
  const snap = async (n) => {
    await p.waitForTimeout(600)
    await p.screenshot({
      path: (process.env.SHOTS || '../camp93') + '/' + n + width + '.png',
    })
    console.log(n)
  }
  await p.goto(process.env.URL || 'http://localhost:3930/')
  await tap('#adventure')
  await p.waitForSelector('#march')
  const w = newWorld(1)
  order(w, 'maelle', 'take')
  victory(w, 0, false)
  victory(w, 0, false)
  w.hp = 9
  await p.evaluate((w) => {
    const key = 'ringfall4.spatial.1'
    localStorage[key] = JSON.stringify({
      ...JSON.parse(localStorage[key]),
      ashes: w,
    })
  }, w)
  await p.reload()
  await tap('#adventure')
  await tap('#camp76')
  await p.waitForSelector('#hearth93[data-ready]')
  await snap('halte')
  await tap('[data-tab="Maëlle"]')
  await snap('lien')
  await tap('[data-life=say0]')
  await tap('[data-life=say2]')
  assert.ok((await read()).life93.friends.maelle.done)
  await tap('[data-tab="Héros"]')
  await snap('niveau')
  await tap('[data-life=skill3]')
  assert.equal((await read()).hp, 12)
  await tap('[data-tab="Sorts"]')
  await tap('[data-life=spell1]')
  await tap('[data-tab="Halte"]')
  await tap('[data-life=watch]')
  const after = await read()
  assert.equal(after.day, 2)
  assert.equal(after.budget, 10)
  assert.equal(after.life93.spell, 1)
  if (process.env.OFFLINE) {
    await p.waitForFunction(() => navigator.serviceWorker.controller)
    await p.context().setOffline(true)
  }
  await p.reload()
  await tap('#adventure')
  await tap('#camp76')
  await p.waitForSelector('#hearth93[data-ready]')
  assert.deepEqual((await read()).life93, after.life93)
  assert.deepEqual(errors, [])
  console.log('OK')
} finally {
  await b.close()
}
