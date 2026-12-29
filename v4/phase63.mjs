import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({
    viewport: { width: 393, height: 852 },
    isMobile: true,
    hasTouch: true,
  })
  const errors = [],
    tracks = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  p.on('response', (r) => {
    if (/\.mp3$/.test(r.url()) && r.ok()) tracks.push(r.url().split('/').pop())
  })
  p.on('console', (m) => {
    if (m.text().includes('Lecture musicale impossible')) errors.push(m.text())
  })
  p.setDefaultTimeout(75000)
  const tap = (q) => p.tap(q)
  const snap = async (name) => {
    console.log(name)
    if (process.env.SHOTS)
      await p.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
  }
  await p.goto(process.env.URL || 'http://localhost:3000/')
  await p.waitForFunction(() => navigator.serviceWorker.controller)
  await tap('#labMenu')
  await tap('[data-preset=phase]')
  await tap('#tryFight')
  await p.waitForSelector('#go:visible')
  await p.waitForTimeout(1400)
  await snap('janus')
  assert.match(await p.locator('#forecast').textContent(), /Scission/)
  await tap('#go')
  await p.waitForSelector('#innerRight:visible')
  await p.waitForTimeout(700)
  await snap('phase')
  console.log(tracks)
  assert.ok(tracks.includes('scission.mp3'))
  await tap('#innerRight')
  assert.match(await p.locator('#budget').textContent(), /1 PM/)
  await tap('#undo')
  await tap('#back')
  await tap('[data-preset=spark]')
  await tap('#tryFight')
  await tap('[data-unit="1"]')
  await p.waitForSelector('.nextEnemy')
  await snap('intent')
  await tap('#close')
  await tap('#go')
  await p.waitForSelector('#fight:not(.busy)')
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
