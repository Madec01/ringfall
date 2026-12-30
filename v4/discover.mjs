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
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(45000)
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
  if (await p.isVisible('#combat86')) await tap('#combat86')
  await tap('#learn')
  await tap('[data-chapter="1"]')
  await tap('[data-lesson="6"]')
  await tap('[data-spell="6"]')
  await tap('#cast')
  await tap('#go')
  await p.waitForSelector('#fight:not(.busy)')
  assert.ok((await read()).lesson.base.units[1].wet)
  await tap('#left')
  await tap('[data-spell="7"]')
  await tap('#cast')
  assert.match(await p.innerText('#resonance'), /Décharge/)
  await tap('#undo')
  assert.equal((await read()).profile.discoveries?.shock, undefined)
  await tap('[data-spell="7"]')
  await tap('#cast')
  for (const [width, height] of [
    [320, 568],
    [393, 852],
    [412, 915],
  ]) {
    await p.setViewportSize({ width, height })
    await snap('shock' + width)
    assert.ok(
      await p.evaluate(() =>
        ['#go', '#resonance', '#left', '#player', '#hand'].every((sel) => {
          const b = document.querySelector(sel).getBoundingClientRect()
          return b.top >= 0 && b.bottom <= innerHeight + 1 && b.width > 0
        }),
      ),
    )
  }
  await tap('#resonance')
  await snap('formula')
  await tap('#close')
  await tap('#go')
  await p.waitForSelector('#fight:not(.busy)')
  assert.equal((await read()).profile.discoveries.shock, 1)
  await p.context().setOffline(true)
  await p.reload()
  await tap('#book')
  await tap('[data-tab="3"]')
  await tap('.recipes details:first-of-type summary')
  assert.match(await p.innerText('.recipes'), /1 \/ 8/)
  await snap('journal')
  assert.equal((await read()).profile.discoveries.shock, 1)
  assert.deepEqual(errors, [])
  console.log('Décharge confirmée, journal hors ligne OK')
} finally {
  await browser.close()
}
