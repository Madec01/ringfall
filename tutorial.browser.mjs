import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 320, height: 568 },
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(60000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  const tap = (q) => p.tap(q),
    read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem('ringfall1.state')).s)
  const snap = async (name) => {
    if (process.env.SHOTS)
      await p.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
  }
  const step = async (n) => {
    await p.waitForSelector('main[data-lesson="' + n + '"]')
    console.log(n, await p.locator('#lesson').innerText())
    assert.ok(
      await p
        .locator('#lesson')
        .evaluate(
          (el) =>
            el.scrollHeight <= el.clientHeight + 1 &&
            el.getBoundingClientRect().bottom <=
              document.querySelector('#u1').getBoundingClientRect().top + 1,
        ),
    )
    await snap('step' + n)
  }
  await p.goto(process.env.URL || 'http://localhost:3000/')
  await tap('#dock0')
  await tap('#bookLegend')
  assert.equal(await p.locator('[data-symbol]').count(), 18)
  assert.ok(
    await p
      .locator('[data-symbol] img')
      .evaluateAll((a) => a.every((i) => i.naturalWidth)),
  )
  await tap('[data-symbol=Force]')
  assert.match(await p.innerText('#meaning'), /moitié/)
  await tap('#signs')
  assert.match(await p.innerText('#legendBody'), /Malédiction/)
  await tap('#close')
  await tap('#back')
  await tap('#dock3')
  await tap('#teach')
  await snap('intro')
  await tap('#begin')
  await step(0)
  await tap('#learn')
  assert.match(await p.innerText('#meaning'), /Épée · Feu · Simple/)
  await snap('miniLegend')
  await tap('#close')
  await tap('#prev')
  await step(1)
  await tap('#u2')
  await step(2)
  assert.match(await p.innerText('#lesson'), /Entrave/)
  await tap('[data-card="2"]')
  await tap('#pick2')
  await tap('#use')
  await step(3)
  assert.equal((await read()).ap, 0)
  await tap('#go')
  await step(4)
  const s = await read()
  assert.equal(s.turn, 2)
  assert.equal(s.units[0].hp, 65)
  await tap('#learn')
  await tap('#backNow')
  assert.deepEqual(await read(), s)
  await p.setViewportSize({ width: 393, height: 852 })
  await tap('#info')
  await tap('#combatLegend')
  await snap('symbols')
  await tap('#signs')
  await snap('marks')
  await tap('#close')
  await tap('#info')
  await tap('#guide')
  await step(0)
  await tap('#skip')
  assert.deepEqual(await read(), s)
  assert.deepEqual(errors, [])
  console.log('Tutoriel, codex et reprise OK')
} finally {
  await browser.close()
}
