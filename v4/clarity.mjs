import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const width = +(process.env.WIDTH || 393)
  const p = await b.newPage({
    viewport: {
      width,
      height: { 320: 568, 360: 800, 393: 852, 412: 915 }[width],
    },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(45000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  const tap = (q) => p.tap(q)
  const snap = async (n) => {
    console.log(n)
    await p.waitForTimeout(330)
    if (process.env.SHOTS)
      await p.screenshot({ path: process.env.SHOTS + '/' + n + width + '.png' })
  }
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem('ringfall4.spatial.1')))
  await p.goto(process.env.URL || 'http://localhost:3000/')
  await p.waitForFunction(() => navigator.serviceWorker.controller)
  await snap('menu')
  await tap('#firstFight')
  await snap('first')
  await tap('#right')
  await snap('ready')
  await tap('#undo')
  await tap('#right')
  await tap('#go')
  await tap('#nextLesson')
  await snap('move')
  await tap('[data-seat="3"]')
  await tap('#go')
  await tap('#nextLesson')
  await snap('weak')
  const eye = await p.locator('#eye').boundingBox()
  await p.mouse.move(eye.x + 15, eye.y + 15)
  await p.mouse.down()
  await p.waitForSelector('.rotationGrid')
  await p.mouse.up()
  await p.waitForSelector('.rotationGrid', { state: 'hidden', timeout: 3000 })
  await tap('#eye')
  await snap('compare')
  await tap('[data-rotate="1"]')
  await tap('#player .unit')
  await snap('math')
  await tap('#close')
  await tap('#help')
  await tap('#codex')
  await snap('atlas')
  await p.fill('.aSearch input', 'foudre')
  await tap('.aRow')
  await snap('fiche')
  const original = await read()
  await tap('#tryAtlas')
  await snap('lab')
  await tap('#tryFight')
  await snap('demo')
  await tap('#help')
  await tap('#settings')
  for (const mode of ['standard', 'expert', 'discovery']) {
    await p.selectOption('#assistance', mode)
    assert.equal(await p.getAttribute('#fight', 'data-assist'), mode)
  }
  await tap('#close')
  await tap('#back')
  await tap('#leaveLab')
  assert.deepEqual(await read(), original)
  await tap('#go')
  await tap('#nextLesson')
  await snap('spell')
  await tap('[data-spell="0"]')
  await tap('#cast')
  await snap('cast')
  await tap('#go')
  await p.waitForSelector('#nextLesson')
  assert.equal((await read()).profile.lessons.length, 4)
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
