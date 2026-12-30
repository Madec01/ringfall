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
      height: width === 320 ? 568 : width === 393 ? 852 : 915,
    },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(75000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (e) => {
    if (e.type() === 'error') console.log(e.text().slice(0, 320))
  })
  const tap = (s) => p.tap(s)
  const snap = async (n) => {
    await p.waitForTimeout(380)
    await p.screenshot({
      path: (process.env.SHOTS || '../effigies83') + '/' + n + width + '.png',
    })
  }
  await p.goto(process.env.URL || 'http://localhost:3575/')
  await tap('#combat86')
  await tap('#start')
  await tap('#stage canvas')
  await tap('#studio81')
  for (const [i, name] of [
    'Chevalier',
    'Gardien',
    'Squelette',
    'Gobelin',
    'Nox',
  ].entries()) {
    if (i) await tap('#overlay [aria-label="Suivante"]')
    await p.waitForFunction(
      (n) => document.querySelector('#overlay strong')?.textContent === n,
      name,
    )
    await snap(name)
    if (!i) {
      await tap('#zoom83')
      await snap('portrait')
      await tap('#zoom83')
    }
    console.log(name)
    if (process.env.ONE) break
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
