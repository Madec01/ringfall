import { chromium } from 'playwright'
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
      height: width === 320 ? 568 : width === 412 ? 915 : 852,
    },
    isMobile: true,
    hasTouch: true,
  })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 200))
  })
  await p.addInitScript(() => {
    window.AudioContext = class extends AudioContext {
      constructor(...a) {
        super(...a)
        window.ctx = this
      }
    }
  })
  const snap = async (n) =>
    p.screenshot({
      path: (process.env.SHOTS || '/tmp') + '/' + n + width + '.png',
    })
  await p.goto(process.env.URL || 'http://127.0.0.1:3985/', {
    waitUntil: 'domcontentloaded',
  })
  await p.waitForTimeout(1780)
  await snap('studio')
  await p.tap('#prologue')
  await p.waitForSelector('.preparing')
  await p.waitForTimeout(670)
  await snap('loading')
  await p.waitForSelector('#prologue.ready', { timeout: 65000 })
  console.log(
    await p.innerText('#phase'),
    await p.evaluate(() => window.ctx?.state),
  )
  await snap('enter')
  await p.tap('#prologue')
  await p.waitForTimeout(450)
  await snap('menu')
  await p.tap('#more105')
  await p.waitForSelector('#labMenu:visible')
  await p.tap('#combat86')
  await p.waitForSelector('#start:visible')
  assert.equal(await p.evaluate(() => window.ctx.state), 'running')
  assert.deepEqual(errors, [])
  console.log('OK')
} finally {
  await browser.close()
}
