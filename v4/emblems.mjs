import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 320, height: 568 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const tap = (q) => p.tap(q)
  const shot = async (n) => {
    await p.waitForTimeout(360)
    if (process.env.SHOTS)
      await p.screenshot({ path: process.env.SHOTS + '/' + n + '.png' })
  }
  await p.goto(process.env.URL || 'http://localhost:3000/')
  if (await p.isVisible('#combat86')) await tap('#combat86')
  await tap('#learn')
  await tap('[data-lesson="2"]')
  await tap('#help')
  await tap('#explain')
  assert.match(await p.innerText('.sampleTile'), /Arc/)
  await shot('intro')
  await tap('#readNext')
  assert.match(await p.innerText('.sampleTile'), /Marteau/)
  await tap('#readNext')
  for (const [width, height] of [
    [320, 568],
    [393, 852],
    [412, 915],
  ]) {
    await p.setViewportSize({ width, height })
    await shot('arc' + width)
    await tap('#right')
    assert.match(await p.textContent('#player'), /10 dégâts/)
    await shot('marteau' + width)
    await tap('#undo')
    assert.match(await p.textContent('#player'), /2 dégâts/)
    console.log(width, 'OK')
  }
  await tap('#help')
  await tap('#codex')
  await tap('[data-cat="0"]')
  assert.ok((await p.locator('.aRow svg').count()) >= 10)
  await shot('legende')
  await tap('#close')
  await tap('#go')
  await p.waitForSelector('#fight:not(.busy)')
  await shot('recharge')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
